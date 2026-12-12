import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, QrCode, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { z } from 'zod'
import { DialogoFormulario } from '@/components/crud'
import { CampoSelecao, CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { listarCategorias } from '@/features/cadastros/api'
import { EtapaMotivo, PERGUNTA_DO_MOTIVO } from '@/features/pesquisa/components/EtapaMotivo'
import { Pergunta as PerguntaDaPesquisa } from '@/features/pesquisa/components/Pergunta'
import { listarSetores } from '@/features/setores/api'
import { LinksDoSetor } from '@/features/setores/components/LinksDaPesquisa'
import { ErroApi } from '@/lib/api/erro'
import type { Pergunta, Setor, TipoPergunta } from '@/lib/api/tipos'
import { ROTULO_TIPO_PERGUNTA } from '@/lib/rotulos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { cn } from '@/lib/utils'
import { usePode, useSessao } from '@/stores/sessao'
import {
  alterarStatusPergunta,
  buscarLimitesDaPesquisa,
  criarPergunta,
  editarPergunta,
  listarPerguntas,
  salvarOrdem,
  type SetorDasPerguntas,
} from '../api'
import { ComentarioNoFim } from '../components/ComentarioNoFim'
import { EscolhaDeSugestoes } from '../components/EscolhaDeSugestoes'
import { PerguntaNps } from '../components/PerguntaNps'
import { enderecoDasPerguntas, GERAIS, setorDaPagina } from '../setor'
import { CATALOGO_DO_MOTIVO } from '../sugestoes'

const LIMITE_RECOMENDADO = 8
const TIPOS = Object.keys(ROTULO_TIPO_PERGUNTA) as TipoPergunta[]
const linhas = (texto: string) =>
  texto
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

const esquema = z
  .object({
    texto: z
      .string()
      .trim()
      .min(5, 'Escreva a pergunta')
      .max(140, 'Use no máximo 140 caracteres: perguntas curtas são mais respondidas'),
    categoriaId: z.string().min(1, 'Escolha uma categoria'),
    tipo: z.enum(['ESCALA_1_5', 'SIM_NAO', 'MULTIPLA_ESCOLHA', 'TEXTO']),
    opcoes: z.string(),
    /** só na de rostinhos: "Sugerir motivos para a nota ruim" */
    sugerir: z.boolean(),
    /** as frases do motivo, na ordem em que foram marcadas; as regras da lista ficam na `EscolhaDeSugestoes` */
    sugestoes: z.array(z.string()),
  })
  .refine(
    (d) => d.tipo !== 'MULTIPLA_ESCOLHA' || (linhas(d.opcoes).length >= 2 && linhas(d.opcoes).length <= 5),
    {
      path: ['opcoes'],
      message: 'Escreva de 2 a 5 opções, uma por linha',
    },
  )
  .refine((d) => d.tipo !== 'ESCALA_1_5' || !d.sugerir || d.sugestoes.length > 0, {
    path: ['sugestoes'],
    message: 'Marque ou escreva ao menos uma frase, ou desligue as sugestões',
  })
type Dados = z.infer<typeof esquema>

/** As sugestões que vão para a API: as marcadas, só na pergunta de rostinhos com a opção ligada. */
const sugestoesDoEnvio = (d: Pick<Dados, 'tipo' | 'sugerir' | 'sugestoes'>) =>
  d.tipo === 'ESCALA_1_5' && d.sugerir ? d.sugestoes : []

/** O que vale para todos os setores (as perguntas gerais) só muda por quem cuida de todos eles. */
const useCuidaDeTodos = () => useSessao((s) => s.sessao?.todosSetores ?? false)

function Formulario({
  setorId,
  pergunta,
  aoFechar,
}: {
  setorId: SetorDasPerguntas
  pergunta: Pergunta | null
  aoFechar: () => void
}) {
  const geral = setorId === null
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias })
  const form = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: {
      texto: pergunta?.texto ?? '',
      categoriaId: pergunta ? String(pergunta.categoriaId) : '',
      tipo: pergunta?.tipo ?? 'ESCALA_1_5',
      opcoes: pergunta?.opcoes?.join('\n') ?? '',
      // desligado por padrão; a pergunta que já tem sugestões abre com elas marcadas
      sugerir: (pergunta?.sugestoes?.length ?? 0) > 0,
      sugestoes: pergunta?.sugestoes ?? [],
    },
  })
  const erros = form.formState.errors
  const tipo = useWatch({ control: form.control, name: 'tipo' })
  const sugerir = useWatch({ control: form.control, name: 'sugerir' })
  const sugestoes = useWatch({ control: form.control, name: 'sugestoes' })
  const tipoTravado = pergunta?.temRespostas ?? false

  const salvar = useSalvar(
    (d: Dados) => {
      const corpo = {
        texto: d.texto,
        categoriaId: Number(d.categoriaId),
        tipo: d.tipo,
        opcoes: d.tipo === 'MULTIPLA_ESCOLHA' ? linhas(d.opcoes) : null,
        // sempre vai: sem o campo, a edição manteria as sugestões que a pergunta já tem
        sugestoes: sugestoesDoEnvio(d),
      }
      return pergunta ? editarPergunta(pergunta.id, corpo) : criarPergunta(setorId, corpo)
    },
    {
      recarregar: ['perguntas'],
      sucesso: pergunta ? 'Pergunta atualizada' : 'Pergunta criada',
      aoConcluir: aoFechar,
      aoFalhar: (erro) => aplicarErroDaApi(form, erro),
    },
  )

  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo={`${pergunta ? 'Editar' : 'Nova'} pergunta${geral ? ' geral' : ''}`}
      descricao={`Pergunte uma coisa só, com palavras do dia a dia. Quem responde pode pular qualquer pergunta.${geral ? ' A pergunta geral aparece na pesquisa de todos os setores.' : ''}`}
      rotuloSalvar={pergunta ? 'Salvar pergunta' : 'Criar pergunta'}
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((d) => salvar.mutate(d))}
    >
      <CampoTexto
        rotulo="Pergunta"
        dica="Exemplo: Como foi o atendimento na recepção?"
        erro={erros.texto?.message}
        {...form.register('texto')}
      />
      <CampoSelecao
        rotulo="Categoria"
        dica="Permite comparar a mesma etapa entre setores."
        erro={erros.categoriaId?.message}
        {...form.register('categoriaId')}
      >
        <option value="">Escolha…</option>
        {categorias.data
          ?.filter((c) => c.ativa || c.id === pergunta?.categoriaId)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
      </CampoSelecao>
      <CampoSelecao
        rotulo="Tipo de resposta"
        disabled={tipoTravado}
        dica={
          tipoTravado
            ? 'Esta pergunta já tem respostas, então o tipo não muda mais. Para outro tipo, crie uma pergunta nova e desative esta.'
            : undefined
        }
        erro={erros.tipo?.message}
        {...form.register('tipo')}
      >
        {TIPOS.map((t) => (
          <option key={t} value={t}>
            {ROTULO_TIPO_PERGUNTA[t]}
          </option>
        ))}
      </CampoSelecao>
      {tipo === 'MULTIPLA_ESCOLHA' && (
        <div className="grid gap-1.5">
          <Label htmlFor="opcoes">Opções, uma por linha</Label>
          <Textarea
            id="opcoes"
            rows={4}
            aria-invalid={erros.opcoes ? true : undefined}
            aria-describedby={erros.opcoes ? 'opcoes-erro' : undefined}
            className="bg-card"
            {...form.register('opcoes')}
          />
          {erros.opcoes && (
            <p id="opcoes-erro" className="text-sm font-medium text-destructive">
              {erros.opcoes.message}
            </p>
          )}
        </div>
      )}
      {tipo === 'ESCALA_1_5' && (
        <div className="grid gap-3 rounded-lg border p-3">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              aria-describedby="sugerir-dica"
              className="mt-1 size-4 shrink-0 accent-primary"
              {...form.register('sugerir', { onChange: () => form.clearErrors('sugestoes') })}
            />
            <span className="grid gap-0.5">
              <span className="font-medium">Sugerir motivos para a nota ruim</span>
              <span id="sugerir-dica" className="text-sm text-muted-foreground">
                Na pergunta &quot;Quer contar o que não foi bom?&quot;, a pessoa toca numa frase pronta e ela
                vai para a caixa de texto, onde dá para mudar.
              </span>
            </span>
          </label>
          {sugerir && (
            <EscolhaDeSugestoes
              legenda="Frases para o motivo"
              catalogo={CATALOGO_DO_MOTIVO}
              valor={sugestoes}
              erro={erros.sugestoes?.message}
              aoMudar={(lista) => {
                form.setValue('sugestoes', lista, { shouldDirty: true })
                form.clearErrors('sugestoes')
              }}
            />
          )}
          {!sugerir && erros.sugestoes?.message && (
            <p className="text-sm font-medium text-destructive">{erros.sugestoes.message}</p>
          )}
        </div>
      )}
      <ErroDoFormulario mensagem={erros.root?.message} />
    </DialogoFormulario>
  )
}

/**
 * Uma pergunta na prévia. Na de rostinhos, a nota até o limite da API mostra a etapa do motivo, como na pesquisa;
 * "Continuar" volta à pergunta. As caixas de texto têm o tamanho máximo da API. Nada é enviado.
 */
function PreviaDaPergunta({
  pergunta,
  limiteDoMotivo,
  limiteDeLetras,
}: {
  pergunta: Pergunta
  limiteDoMotivo: number | null
  limiteDeLetras: number
}) {
  const [nota, setNota] = useState<number | null>(null)
  const [motivo, setMotivo] = useState('')
  const pedeMotivo = (valor: number | undefined) =>
    pergunta.tipo === 'ESCALA_1_5' &&
    limiteDoMotivo !== null &&
    valor !== undefined &&
    valor <= limiteDoMotivo

  return (
    <div className="@container flex min-h-[26rem] flex-col text-lg">
      {nota === null ? (
        <>
          <p className="text-[1.375rem]/[1.2] font-bold text-balance">{pergunta.texto}</p>
          <div className="mt-5">
            <PerguntaDaPesquisa
              pergunta={pergunta}
              limiteTexto={limiteDeLetras}
              aoResponder={({ valorNumero }) => {
                if (pedeMotivo(valorNumero)) setNota(valorNumero ?? null)
              }}
            />
          </div>
        </>
      ) : (
        <>
          <p className="text-[1.375rem]/[1.2] font-bold text-balance">{PERGUNTA_DO_MOTIVO}</p>
          <EtapaMotivo
            pergunta={pergunta.texto}
            nota={nota}
            valor={motivo}
            limite={limiteDeLetras}
            sugestoes={pergunta.sugestoes}
            aoEscrever={setMotivo}
            aoContinuar={() => setNota(null)}
          />
        </>
      )}
      <p className="mt-auto flex justify-between pt-5 font-semibold text-primary" aria-hidden>
        <span>Voltar</span>
        <span>Pular</span>
      </p>
    </div>
  )
}

/** Prévia no formato do celular, com os mesmos componentes que o paciente vê. */
function Previa({ pergunta }: { pergunta: Pergunta | undefined }) {
  // até qual nota a pesquisa pergunta o motivo e o tamanho dos textos: são da API, e mudam pouco
  const limites = useQuery({
    queryKey: ['limites-da-pesquisa'],
    queryFn: buscarLimitesDaPesquisa,
    staleTime: 5 * 60_000,
  })
  return (
    <Bloco
      titulo="Prévia no celular"
      descricao="Toque em uma pergunta da lista para vê-la aqui."
      className="@min-[58rem]:sticky @min-[58rem]:top-20 @min-[58rem]:self-start"
    >
      <div
        className="mx-auto w-full max-w-[21rem] rounded-[2rem] border-8 border-foreground bg-background p-4"
        aria-label="Prévia da pergunta"
      >
        {pergunta ? (
          // sem o tamanho dos textos, a prévia espera: nenhum número fica fixo aqui
          <Consulta consulta={limites} altura="h-[26rem]">
            {({ motivoAteNota, limiteDeLetras }) => (
              // a chave recria a prévia quando a pergunta muda de texto, tipo, opções ou sugestões
              <PreviaDaPergunta
                key={`${pergunta.id}-${pergunta.tipo}-${pergunta.opcoes?.join('|')}-${pergunta.sugestoes?.join('|')}`}
                pergunta={pergunta}
                limiteDoMotivo={motivoAteNota}
                limiteDeLetras={limiteDeLetras}
              />
            )}
          </Consulta>
        ) : (
          <p className="flex min-h-[26rem] items-center text-center text-muted-foreground">
            Crie a primeira pergunta para ver a prévia.
          </p>
        )}
      </div>
    </Bloco>
  )
}

/** Um aviso dentro da página, no lugar das perguntas: o que aconteceu e o que a pessoa pode fazer. */
function Aviso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Bloco>
      <div className="grid max-w-[70ch] gap-2 py-2">
        <h2 className="text-lg font-semibold text-balance">{titulo}</h2>
        <div className="grid gap-2 text-muted-foreground">{children}</div>
      </div>
    </Bloco>
  )
}

/** Faixa âmbar acima da lista, para o que não impede o trabalho, mas a pessoa precisa saber. */
function Faixa({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-aviso-borda bg-aviso-fundo px-3 py-2 text-sm text-aviso">
      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

/**
 * O setor que o endereço pede e a API recusou: 403 quando o setor não é da pessoa, 404 quando ele não existe.
 * Quem decide é a API; a página só explica. Nos dois casos o setor não está na lista, então a escolha aparece
 * logo acima.
 */
function SetorIndisponivel({ erro }: { erro: ErroApi }) {
  if (erro.codigo === 'SEM_PERMISSAO') {
    return (
      <Aviso titulo="Você não tem acesso a este setor">
        <p>
          O endereço aponta para um setor que não está ligado a você. Escolha um dos seus setores acima. Se
          precisar deste, peça ao Super Admin do hospital para ligá-lo a você, em Usuários.
        </p>
      </Aviso>
    )
  }
  return (
    <Aviso titulo="Setor não encontrado">
      <p>O endereço aponta para um setor que não existe. Escolha um setor acima.</p>
    </Aviso>
  )
}

/** Sem nenhum setor na lista: o gestor ainda não foi ligado a um setor, ou o hospital ainda não tem setores. */
function SemSetores() {
  const podeCadastrar = usePode('setores:gerenciar')
  if (podeCadastrar) {
    return (
      <Aviso titulo="Ainda não há setores">
        <p>
          Cada setor tem as suas perguntas. Cadastre o primeiro em{' '}
          <Link
            to="/painel/setores"
            className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
          >
            Setores
          </Link>
          .
        </p>
      </Aviso>
    )
  }
  return (
    <Aviso titulo="Nenhum setor está ligado a você">
      <p>
        As perguntas aparecem aqui para os setores ligados a você. Quem liga os setores a cada pessoa é o
        Super Admin do hospital, em Usuários.
      </p>
    </Aviso>
  )
}

/**
 * A escolha do setor, no topo, com as perguntas gerais (de todos os setores) em primeiro. Fica fora da lista, que
 * recomeça a cada setor: o foco não se perde na troca.
 */
function EscolhaDoSetor({
  setores,
  escolhido,
  aoEscolher,
}: {
  setores: Setor[]
  /** `null` nas gerais; `undefined` quando o endereço pede um setor que não está na lista */
  escolhido: SetorDasPerguntas | undefined
  aoEscolher: (id: string) => void
}) {
  const soOsSeus = !usePode('setores:gerenciar')
  return (
    <div className="w-full sm:max-w-sm">
      <CampoSelecao
        rotulo="Setor"
        name="setor"
        dica={soOsSeus ? 'Aparecem só os setores ligados a você.' : undefined}
        value={escolhido === null ? GERAIS : (escolhido ?? '')}
        onChange={(evento) => aoEscolher(evento.target.value)}
      >
        {escolhido === undefined && (
          <option value="" disabled>
            Escolha um setor
          </option>
        )}
        <option value={GERAIS}>Todos os setores (perguntas gerais)</option>
        {setores.map((setor) => (
          <option key={setor.id} value={setor.id}>
            {setor.ativo ? setor.nome : `${setor.nome} (inativo)`}
          </option>
        ))}
      </CampoSelecao>
    </div>
  )
}

/**
 * As perguntas de um setor, ou as gerais (`null`), com a ordem e a prévia. Recomeça do zero a cada setor (a página
 * usa o ID como `key`). As gerais só mudam por quem cuida de todos os setores: para os outros, a lista é só leitura.
 */
function PerguntasDoSetor({
  setorId,
  aoEditar,
}: {
  setorId: SetorDasPerguntas
  aoEditar: (pergunta: Pergunta) => void
}) {
  const clienteDeDados = useQueryClient()
  const chave = ['perguntas', setorId]
  const consulta = useQuery({ queryKey: chave, queryFn: () => listarPerguntas(setorId) })
  // no setor, as gerais entram na conta das perguntas da pesquisa
  const gerais = useQuery({
    queryKey: ['perguntas', null],
    queryFn: () => listarPerguntas(null),
    enabled: setorId !== null,
  })
  const geraisAtivas = setorId === null ? 0 : (gerais.data?.filter((p) => p.ativa).length ?? 0)
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias })
  const editavel = useCuidaDeTodos() || setorId !== null

  const [naPrevia, setNaPrevia] = useState<number | null>(null)
  const [arrastando, setArrastando] = useState<number | null>(null)

  const ordem = useSalvar((ids: number[]) => salvarOrdem(setorId, ids), { recarregar: ['perguntas'] })
  const status = useSalvar(
    ({ id, ativa }: { id: number; ativa: boolean }) => alterarStatusPergunta(id, ativa),
    { recarregar: ['perguntas'] },
  )

  // ponytail: arrastar nativo do navegador (funciona com mouse). Toque e teclado usam as setas.
  // Se o arrastar por toque fizer falta, trocar por @dnd-kit.
  /** Move a pergunta e grava a nova ordem; a lista muda na hora, sem esperar a resposta. */
  function mover(de: number, para: number) {
    const lista = consulta.data
    if (!editavel || !lista || para < 0 || para >= lista.length || de === para) return
    const nova = [...lista]
    nova.splice(para, 0, ...nova.splice(de, 1))
    clienteDeDados.setQueryData(chave, nova)
    ordem.mutate(nova.map((p) => p.id))
  }

  const erro = consulta.error
  if (erro instanceof ErroApi && (erro.codigo === 'SEM_PERMISSAO' || erro.codigo === 'NAO_ENCONTRADO')) {
    return <SetorIndisponivel erro={erro} />
  }

  const previa = consulta.data?.find((p) => p.id === naPrevia) ?? consulta.data?.[0]
  return (
    // A grade mede a própria largura (`@container`, em rem), e não a da tela: com o texto em 130% num notebook de
    // 1366 px, a lista ao lado da prévia ficava com uma letra por linha. A prévia só vai para o lado com espaço.
    // Embaixo, as sugestões do comentário no fim da pesquisa, que são de todos os setores, e não de uma pergunta.
    <div className="@container grid gap-5">
      <div className="grid gap-5 @min-[58rem]:grid-cols-[1fr_24rem]">
        <Bloco>
          {!editavel && (
            <div className="mb-4">
              <Faixa>
                As perguntas gerais aparecem na pesquisa de todos os setores, depois das perguntas de cada um.
                Quem as muda é o Super Admin.
              </Faixa>
            </div>
          )}
          <Consulta
            consulta={consulta}
            altura="h-96"
            vazio={(lista) => lista.length === 0 && setorId !== null}
            textoVazio={
              'Este setor ainda não tem perguntas. A pesquisa mostra só as perguntas gerais e a nota de recomendação.'
            }
          >
            {(lista) => {
              const ativas = lista.filter((p) => p.ativa).length + geraisAtivas
              return (
                <>
                  {ativas > LIMITE_RECOMENDADO && (
                    <div className="mb-4">
                      <Faixa>
                        {setorId === null
                          ? `Há ${ativas} perguntas gerais ativas, e elas entram na pesquisa de todos os setores.`
                          : `A pesquisa deste setor tem ${ativas} perguntas ativas${geraisAtivas > 0 ? ', contando as gerais' : ''}.`}{' '}
                        Acima de {LIMITE_RECOMENDADO}, mais gente desiste antes de chegar à nota final. Vale
                        desativar as menos importantes.
                      </Faixa>
                    </div>
                  )}
                  {editavel && lista.length > 1 && (
                    <p className="mb-3 text-sm text-muted-foreground">
                      Para mudar a ordem, arraste a pergunta ou use as setas.
                    </p>
                  )}
                  <ol className="@container grid gap-2">
                    {lista.map((pergunta, i) => (
                      <li
                        key={pergunta.id}
                        draggable={editavel}
                        onDragStart={() => setArrastando(i)}
                        onDragEnd={() => setArrastando(null)}
                        onDragOver={(evento) => evento.preventDefault()}
                        onDrop={() => arrastando !== null && mover(arrastando, i)}
                        className={cn(
                          // numa lista estreita (o celular, ou o texto maior), os botões vão para uma linha só
                          // deles: lado a lado com o texto, a pergunta ficava com uma palavra por linha
                          'flex flex-wrap items-start gap-2 rounded-lg border bg-card p-2 @lg:flex-nowrap @lg:items-center',
                          arrastando === i && 'opacity-50',
                          previa?.id === pergunta.id && 'border-primary',
                          !pergunta.ativa && 'bg-muted',
                        )}
                      >
                        {editavel && (
                          <GripVertical
                            aria-hidden
                            className="mt-2.5 size-5 shrink-0 cursor-grab text-muted-foreground @lg:mt-0"
                          />
                        )}
                        <button
                          type="button"
                          className="min-h-10 min-w-0 flex-1 rounded-md px-1 text-left"
                          onClick={() => setNaPrevia(pergunta.id)}
                        >
                          <span
                            className={cn(
                              'block font-medium wrap-break-word',
                              !pergunta.ativa && 'text-muted-foreground',
                            )}
                          >
                            {i + 1}. {pergunta.texto}
                          </span>
                          <span className="block text-sm text-muted-foreground">
                            {categorias.data?.find((c) => c.id === pergunta.categoriaId)?.nome ??
                              'Sem categoria'}
                            , {ROTULO_TIPO_PERGUNTA[pergunta.tipo].toLowerCase()}
                            {!pergunta.ativa && ' (inativa: não aparece na pesquisa)'}
                          </span>
                        </button>
                        {editavel && (
                          <div className="flex w-full shrink-0 flex-wrap justify-end gap-1 @lg:w-auto">
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={i === 0}
                              aria-label={`Subir a pergunta ${i + 1}`}
                              onClick={() => mover(i, i - 1)}
                            >
                              <ArrowUp aria-hidden />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={i === lista.length - 1}
                              aria-label={`Descer a pergunta ${i + 1}`}
                              onClick={() => mover(i, i + 1)}
                            >
                              <ArrowDown aria-hidden />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Editar a pergunta ${i + 1}`}
                              onClick={() => aoEditar(pergunta)}
                            >
                              <Pencil aria-hidden />
                            </Button>
                            <Button
                              variant="outline"
                              disabled={status.isPending}
                              onClick={() => status.mutate({ id: pergunta.id, ativa: !pergunta.ativa })}
                            >
                              {pergunta.ativa ? 'Desativar' : 'Ativar'}
                            </Button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                  {/* a nota de 0 a 10 fecha a pesquisa de todos os setores: entra no fim das gerais */}
                  {setorId === null && <PerguntaNps numero={lista.length + 1} />}
                </>
              )
            }}
          </Consulta>
          {geraisAtivas > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              Depois destas, a pesquisa mostra{' '}
              {geraisAtivas === 1
                ? 'a pergunta geral, que vale'
                : `as ${geraisAtivas} perguntas gerais, que valem`}{' '}
              para todos os setores.{' '}
              <Link
                to={enderecoDasPerguntas(null)}
                className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
              >
                Ver as perguntas gerais
              </Link>
            </p>
          )}
        </Bloco>
        <Previa pergunta={previa} />
      </div>
      <ComentarioNoFim />
    </div>
  )
}

/**
 * /painel/perguntas?setor=3: a escolha do setor no topo e as perguntas dele, na ordem da jornada do paciente. O
 * Super Admin escolhe entre todos os setores; o gestor, entre os seus (o `GET /setores` já devolve só esses). Na
 * escolha, primeiro, as perguntas gerais (?setor=gerais), que a pesquisa de todos os setores mostra depois das do
 * setor: só quem cuida de todos os setores as muda.
 */
export default function PerguntasPage() {
  const [parametros, setParametros] = useSearchParams()
  const setores = useQuery({ queryKey: ['setores'], queryFn: listarSetores })
  const setorId = setores.data ? setorDaPagina(parametros.get('setor'), setores.data) : undefined
  const setor = setores.data?.find((s) => s.id === setorId)
  const gerais = setorId === null
  // onde a pergunta nova entra: no setor da página, ou nas gerais, para quem pode mudá-las
  const cuidaDeTodos = useCuidaDeTodos()
  const daNova = setor ? setor.id : gerais && cuidaDeTodos ? null : undefined

  const [editando, setEditando] = useState<Pergunta | 'nova' | null>(null)
  const [links, setLinks] = useState(false)

  return (
    <Pagina
      titulo={setor ? `Perguntas: ${setor.nome}` : gerais ? 'Perguntas gerais' : 'Perguntas'}
      descricao={
        gerais
          ? 'Valem para todos os setores: a pesquisa de cada setor mostra as ativas nesta ordem, depois das perguntas dele, e termina com a nota de recomendação de 0 a 10, que é a única obrigatória.'
          : 'A pesquisa mostra as perguntas ativas nesta ordem, uma por tela, depois as perguntas gerais, e termina com a nota de recomendação de 0 a 10, que é a única obrigatória.'
      }
      acoes={
        daNova !== undefined && (
          <>
            {setor && (
              <Button variant="outline" onClick={() => setLinks(true)}>
                <QrCode aria-hidden />
                Links e QR Code
              </Button>
            )}
            <Button onClick={() => setEditando('nova')}>
              <Plus aria-hidden />
              {gerais ? 'Nova pergunta geral' : 'Nova pergunta'}
            </Button>
          </>
        )
      }
    >
      <Consulta consulta={setores} altura="h-96">
        {(lista) => (
          <div className="grid gap-5">
            <EscolhaDoSetor
              setores={lista}
              escolhido={gerais ? null : setor?.id}
              // troca o endereço sem empilhar: o "Voltar" sai da página, como nos filtros do dashboard
              aoEscolher={(id) => setParametros({ setor: id }, { replace: true })}
            />
            {setorId === undefined ? (
              <SemSetores />
            ) : (
              <>
                {setor && !setor.ativo && (
                  <Faixa>
                    Este setor está inativo: a pesquisa dele está pausada e não recebe respostas. As perguntas
                    continuam guardadas para quando ele voltar.
                  </Faixa>
                )}
                <PerguntasDoSetor key={setorId ?? GERAIS} setorId={setorId} aoEditar={setEditando} />
              </>
            )}
          </div>
        )}
      </Consulta>

      {daNova !== undefined && editando && (
        <Formulario
          setorId={daNova}
          pergunta={editando === 'nova' ? null : editando}
          aoFechar={() => setEditando(null)}
        />
      )}
      {setor && links && <LinksDoSetor setor={setor} aoFechar={() => setLinks(false)} />}
    </Pagina>
  )
}
