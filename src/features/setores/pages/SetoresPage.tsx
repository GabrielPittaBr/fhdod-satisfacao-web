import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { ListChecks, Pencil, Plus, QrCode } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { CampoCopiavel, DialogoFormulario } from '@/components/crud'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { enderecoDasPerguntas } from '@/features/perguntas/setor'
import type { Setor } from '@/lib/api/tipos'
import { linkDaPesquisaGeral, linkDoTotemGeral } from '@/lib/links'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { usePode } from '@/stores/sessao'
import { alterarStatusSetor, criarSetor, editarSetor, listarSetores } from '../api'
import { LinksDaPesquisa, LinksDoSetor } from '../components/LinksDaPesquisa'

const esquema = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do setor'),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use só letras minúsculas, números e hífen, sem espaços'),
  descricao: z.string().trim().max(120, 'Use no máximo 120 caracteres'),
})
type Dados = z.infer<typeof esquema>

/** "Raio-X e Imagem" vira "raio-x-e-imagem". */
const paraEndereco = (nome: string) =>
  nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function Formulario({ setor, aoFechar }: { setor: Setor | null; aoFechar: () => void }) {
  const form = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: { nome: setor?.nome ?? '', slug: setor?.slug ?? '', descricao: setor?.descricao ?? '' },
  })
  const erros = form.formState.errors
  const salvar = useSalvar((dados: Dados) => (setor ? editarSetor(setor.id, dados) : criarSetor(dados)), {
    recarregar: ['setores'],
    sucesso: setor ? 'Setor atualizado' : 'Setor criado',
    aoConcluir: aoFechar,
    // endereço repetido volta como conflito (409) e aparece acima do botão
    aoFalhar: (erro) => aplicarErroDaApi(form, erro),
  })
  const nome = form.register('nome')
  const endereco = useWatch({ control: form.control, name: 'slug' })

  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo={setor ? `Editar ${setor.nome}` : 'Novo setor'}
      descricao={
        setor
          ? 'Mudar o endereço invalida os QR Codes já impressos deste setor.'
          : 'Cada setor tem a sua pesquisa, com link e QR Code próprios.'
      }
      rotuloSalvar={setor ? 'Salvar setor' : 'Criar setor'}
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((dados) => salvar.mutate(dados))}
    >
      <CampoTexto
        rotulo="Nome do setor"
        erro={erros.nome?.message}
        {...nome}
        onChange={(evento) => {
          void nome.onChange(evento)
          // ao criar, o endereço acompanha o nome até a pessoa mexer nele
          if (!setor && !form.formState.dirtyFields.slug)
            form.setValue('slug', paraEndereco(evento.target.value))
        }}
      />
      <CampoTexto
        rotulo="Endereço da pesquisa"
        dica={`O link fica ${window.location.host}/s/${endereco || 'nome-do-setor'}`}
        spellCheck={false}
        autoCapitalize="none"
        erro={erros.slug?.message}
        {...form.register('slug')}
      />
      <CampoTexto
        rotulo="Descrição (opcional)"
        erro={erros.descricao?.message}
        {...form.register('descricao')}
      />
      <ErroDoFormulario mensagem={erros.root?.message} />
    </DialogoFormulario>
  )
}

/**
 * O link geral (`/avaliar`), em que a pessoa escolhe os setores: o que o hospital divulga no WhatsApp, no site e
 * em cartazes fora dos setores, no lugar do link antigo do formulário. E o do totem geral (`/totem`), para o aparelho
 * do hospital que atende todos os setores.
 */
function LinkGeral() {
  const [aberto, setAberto] = useState(false)
  const link = linkDaPesquisaGeral()
  return (
    <Bloco
      titulo="Link geral da pesquisa"
      descricao="A pessoa escolhe os setores por onde passou e responde só as perguntas deles. Para divulgar no WhatsApp, no site e em cartazes fora dos setores."
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <CampoCopiavel rotulo="Link da pesquisa geral" valor={link} />
        <Button variant="outline" onClick={() => setAberto(true)}>
          <QrCode aria-hidden />
          QR Code para imprimir
        </Button>
        <div className="grid gap-1.5">
          <CampoCopiavel rotulo="Link do totem geral" valor={linkDoTotemGeral()} />
          <p className="text-sm text-muted-foreground">
            Para abrir no tablet ou totem que atende todos os setores, como o da recepção. Recomeça sozinho
            para o próximo paciente.
          </p>
        </div>
      </div>
      {aberto && (
        <LinksDaPesquisa
          titulo="Link geral e QR Code"
          descricao="O QR Code leva à pesquisa geral, sem cadastro nem senha: a pessoa escolhe os setores que quer avaliar."
          link={link}
          rotuloDoQr="QR Code da pesquisa geral"
          convite="Aponte a câmera do celular para o código, escolha os setores por onde você passou e conte como foi."
          duracao="leva poucos minutos"
          aoFechar={() => setAberto(false)}
        />
      )}
    </Bloco>
  )
}

/**
 * /painel/setores: o cadastro dos setores, os links e QR Codes de cada um e o link geral. É de quem gerencia os
 * setores (o Super Admin); as perguntas de cada setor ficam em /painel/perguntas, que o gestor também abre.
 */
export default function SetoresPage() {
  const consulta = useQuery({ queryKey: ['setores'], queryFn: listarSetores })
  const podePerguntas = usePode('perguntas:gerenciar')
  const [editando, setEditando] = useState<Setor | 'novo' | null>(null)
  const [links, setLinks] = useState<Setor | null>(null)
  const status = useSalvar(({ id, ativo }: { id: number; ativo: boolean }) => alterarStatusSetor(id, ativo), {
    recarregar: ['setores'],
    sucesso: 'Situação do setor atualizada',
  })

  return (
    <Pagina
      titulo="Setores"
      descricao="Cada setor tem a sua pesquisa. Setor inativo não aceita novas respostas, mas o histórico continua nos indicadores."
      acoes={
        <Button onClick={() => setEditando('novo')}>
          <Plus aria-hidden />
          Novo setor
        </Button>
      }
    >
      <LinkGeral />
      <Bloco>
        <Consulta
          consulta={consulta}
          altura="h-72"
          vazio={(setores) => setores.length === 0}
          textoVazio="Nenhum setor cadastrado."
        >
          {(setores) => (
            <ul className="grid gap-3">
              {setores.map((setor) => (
                <li
                  key={setor.id}
                  className="grid gap-3 rounded-lg border p-4 lg:grid-cols-[1fr_auto] lg:items-center"
                >
                  <div className="min-w-0">
                    <h2 className="flex flex-wrap items-center gap-2 font-semibold">
                      {setor.nome}
                      <span
                        className={`rounded-md border px-1.5 text-xs leading-6 font-medium ${setor.ativo ? 'border-input/50' : 'border-aviso-borda bg-aviso-fundo text-aviso'}`}
                      >
                        {setor.ativo ? 'Ativo' : 'Inativo: pesquisa pausada'}
                      </span>
                    </h2>
                    {setor.descricao && <p className="text-sm text-muted-foreground">{setor.descricao}</p>}
                    <p className="mt-1 text-sm break-all text-muted-foreground">/s/{setor.slug}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {podePerguntas && (
                      <Button asChild variant="outline">
                        <Link to={enderecoDasPerguntas(setor.id)}>
                          <ListChecks aria-hidden />
                          Perguntas
                        </Link>
                      </Button>
                    )}
                    <Button variant="outline" onClick={() => setLinks(setor)}>
                      <QrCode aria-hidden />
                      Links e QR Code
                    </Button>
                    <Button variant="outline" onClick={() => setEditando(setor)}>
                      <Pencil aria-hidden />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      disabled={status.isPending}
                      onClick={() => status.mutate({ id: setor.id, ativo: !setor.ativo })}
                    >
                      {setor.ativo ? 'Desativar' : 'Ativar'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Consulta>
      </Bloco>

      {editando && (
        <Formulario setor={editando === 'novo' ? null : editando} aoFechar={() => setEditando(null)} />
      )}
      {links && <LinksDoSetor setor={links} aoFechar={() => setLinks(null)} />}
    </Pagina>
  )
}
