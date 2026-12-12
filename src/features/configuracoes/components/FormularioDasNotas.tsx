import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useForm, useWatch, type UseFormReturn } from 'react-hook-form'
import { toast } from 'sonner'
import { Confirmacao } from '@/components/crud'
import { CampoSelecao, ErroDoFormulario } from '@/components/formulario'
import { faixasEmPalavras, motivoEmPalavras, type EscalaDasNotas } from '@/lib/limites'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { cn } from '@/lib/utils'
import { LEITURAS_DOS_LIMITES, mudarConfiguracoes } from '../api'
import {
  ateANota,
  CAMPOS_DAS_NOTAS,
  EFEITOS_DA_MUDANCA,
  mudancasEmPalavras,
  opcoesDoCampo,
  type CampoDasNotas,
} from '../notas'
import {
  limitesEmOrdem,
  mudancasDaSecao,
  mudaLimite,
  notasSchema,
  valoresDaSecao,
  type DadosDasNotas,
  type NotasDasConfiguracoes,
} from '../schemas'
import { BotaoSalvar, QuandoVale, VoltarAoPadrao } from './partes'

type Formulario = UseFormReturn<DadosDasNotas>

/**
 * Os limites de nota de cada escala e até qual nota perguntar o motivo. O "Salvar" grava a seção, só com o que
 * mudou; quando muda um limite, pergunta antes, dizendo o que muda e o que acontece depois.
 */
export function FormularioDasNotas({ notas }: { notas: NotasDasConfiguracoes }) {
  const clienteDeDados = useQueryClient()
  const form = useForm<DadosDasNotas>({
    resolver: zodResolver(notasSchema(notas)),
    // a escolha numa lista já mostra o aviso da ordem, sem esperar o "Salvar"
    mode: 'onChange',
    values: valoresDaSecao(notas),
    resetOptions: { keepDirtyValues: true, keepErrors: true },
  })
  const erros = form.formState.errors
  // a confirmação guarda o que vai ser gravado; ao fechar, a lista continua lá até a janela sumir
  const [confirmando, setConfirmando] = useState(false)
  const [pendentes, setPendentes] = useState<Partial<DadosDasNotas>>({})
  // Se a API recusar antes de a confirmação terminar de fechar, o foco vai para o campo com o aviso dela, e não de
  // volta para o "Salvar". Se recusar depois, o próprio aviso leva o foco ao campo (`aplicarErroDaApi`).
  const formulario = useRef<HTMLFormElement>(null)
  const campoComAviso = useMemo(
    () => ({
      get current() {
        return formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? null
      },
    }),
    [],
  )

  const salvar = useSalvar((mudancas: Partial<DadosDasNotas>) => mudarConfiguracoes({ notas: mudancas }), {
    recarregar: ['configuracoes', 'auditoria', ...LEITURAS_DOS_LIMITES],
    sucesso: 'Configurações salvas',
    aoConcluir: (configuracoes) => {
      clienteDeDados.setQueryData(['configuracoes'], configuracoes)
      form.reset(valoresDaSecao(configuracoes.notas ?? notas))
    },
    aoFalhar: (erro) => aplicarErroDaApi(form, erro, 'notas'),
  })

  function enviar(dados: DadosDasNotas) {
    if (salvar.isPending) return
    const mudancas = mudancasDaSecao(dados, notas)
    if (!mudancas) return void toast.info('Nada mudou: as notas já são estas.')
    if (!mudaLimite(mudancas)) return salvar.mutate(mudancas)
    setPendentes(mudancas)
    setConfirmando(true)
  }

  return (
    <>
      <form
        ref={formulario}
        noValidate
        className="grid max-w-[70ch] gap-6"
        onSubmit={form.handleSubmit(enviar)}
      >
        <GrupoDaEscala
          titulo="Nota de 0 a 10"
          descricao="A última pergunta: o quanto a pessoa recomendaria o hospital."
        >
          <ParDeLimites form={form} notas={notas} baixa="npsLimiteBaixa" baixissima="npsLimiteBaixissima" />
        </GrupoDaEscala>

        <GrupoDaEscala
          titulo="Notas de 1 a 5"
          descricao="As perguntas de rostinhos, de Muito ruim a Muito bom."
        >
          <ParDeLimites
            form={form}
            notas={notas}
            baixa="escalaLimiteBaixa"
            baixissima="escalaLimiteBaixissima"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <CampoDaNota
              form={form}
              notas={notas}
              campo="escalaMotivoAteNota"
              dica={`Até esta nota, a pesquisa pergunta o que não foi bom. Não muda quais notas são baixas. O padrão é ${ateANota('escalaMotivoAteNota', notas.escalaMotivoAteNota.padrao)}.`}
            />
            <ComoFica className="sm:col-span-2">
              <FraseDoMotivo form={form} />
            </ComoFica>
          </div>
        </GrupoDaEscala>

        <QuandoVale>
          <p>
            Os limites novos valem para as avaliações que começarem depois de salvar; as que já existem
            continuam com os de antes. A pergunta do que não foi bom muda na próxima vez que a pesquisa abrir:
            no celular, quando a pessoa abre o link; no totem, quando ele recomeça.
          </p>
        </QuandoVale>

        <ErroDoFormulario mensagem={erros.root?.message} />
        <BotaoSalvar salvando={salvar.isPending} />
      </form>

      <Confirmacao
        aberta={confirmando}
        aoFechar={() => setConfirmando(false)}
        titulo="Mudar os limites de nota?"
        descricao="Confira o que muda e o que acontece depois de salvar."
        rotuloConfirmar="Salvar os limites"
        aoConfirmar={() => salvar.mutate(pendentes)}
        focoAoConfirmar={campoComAviso}
      >
        <div className="grid gap-4 text-sm">
          <ListaDaConfirmacao titulo="O que muda" itens={mudancasEmPalavras(pendentes, notas)} />
          <ListaDaConfirmacao titulo="O que acontece depois" itens={EFEITOS_DA_MUDANCA} />
        </div>
      </Confirmacao>
    </>
  )
}

/** Uma escala, com o nome dela como título do grupo: o leitor de tela lê "Nota baixa" dentro de "Nota de 0 a 10". */
function GrupoDaEscala({
  titulo,
  descricao,
  children,
}: {
  titulo: string
  descricao: string
  children: ReactNode
}) {
  return (
    <fieldset className="grid min-w-0 gap-4 rounded-lg border p-4">
      <legend className="px-1 font-semibold">{titulo}</legend>
      <p className="-mt-2 text-sm text-muted-foreground">{descricao}</p>
      {children}
    </fieldset>
  )
}

/** A baixa e a baixíssima de uma escala, lado a lado quando cabem, com as três faixas em palavras embaixo. */
function ParDeLimites({
  form,
  notas,
  baixa,
  baixissima,
}: {
  form: Formulario
  notas: NotasDasConfiguracoes
  baixa: CampoDasNotas
  baixissima: CampoDasNotas
}) {
  const padrao = (campo: CampoDasNotas) => ateANota(campo, notas[campo].padrao)
  return (
    <div className="grid gap-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoDaNota
          form={form}
          notas={notas}
          campo={baixa}
          dependente={baixissima}
          dica={`Até esta nota, a avaliação conta como nota baixa. O padrão é ${padrao(baixa)}.`}
        />
        <CampoDaNota
          form={form}
          notas={notas}
          campo={baixissima}
          dica={`Precisa ficar abaixo da nota baixa. O padrão é ${padrao(baixissima)}.`}
        />
      </div>
      <ComoFica>
        <FraseDasFaixas
          form={form}
          escala={CAMPOS_DAS_NOTAS[baixa].escala}
          baixa={baixa}
          baixissima={baixissima}
        />
      </ComoFica>
    </div>
  )
}

/**
 * Uma nota, escolhida numa lista com a faixa da API: não dá para digitar um número quebrado nem fora dela. O
 * `dependente` é o campo conferido de novo quando este muda (a baixíssima, que depende da baixa).
 */
function CampoDaNota({
  form,
  notas,
  campo,
  dependente,
  dica,
}: {
  form: Formulario
  notas: NotasDasConfiguracoes
  campo: CampoDasNotas
  dependente?: CampoDasNotas
  dica: string
}) {
  const { rotulo, nome } = CAMPOS_DAS_NOTAS[campo]
  const configuracao = notas[campo]
  const valor = useWatch({ control: form.control, name: campo })
  return (
    <div className="grid content-start justify-items-start gap-1.5">
      <CampoSelecao
        rotulo={rotulo}
        className="w-auto min-w-44"
        dica={dica}
        erro={form.formState.errors[campo]?.message}
        {...form.register(campo, { valueAsNumber: true, deps: dependente ? [dependente] : undefined })}
      >
        {opcoesDoCampo(configuracao).map((nota) => (
          <option key={nota} value={nota}>
            {ateANota(campo, nota)}
          </option>
        ))}
      </CampoSelecao>
      {valor !== configuracao.padrao && (
        <VoltarAoPadrao
          nome={nome}
          aoVoltar={() => {
            form.setValue(campo, configuracao.padrao, { shouldDirty: true, shouldValidate: true })
            if (dependente) void form.trigger(dependente)
            // o botão some: o foco vai para o campo que ele mudou
            form.setFocus(campo)
          }}
        />
      )}
    </div>
  )
}

/** O resultado da escolha em palavras, atualizado a cada mudança e anunciado ao leitor de tela sem interromper. */
function ComoFica({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p aria-live="polite" className={cn('rounded-md bg-muted px-3 py-2 text-sm', className)}>
      <span className="font-semibold">Como fica: </span>
      {children}
    </p>
  )
}

function FraseDasFaixas({
  form,
  escala,
  baixa,
  baixissima,
}: {
  form: Formulario
  escala: EscalaDasNotas
  baixa: CampoDasNotas
  baixissima: CampoDasNotas
}) {
  const [limiteDaBaixa, limiteDaBaixissima] = useWatch({ control: form.control, name: [baixa, baixissima] })
  if (!limitesEmOrdem(limiteDaBaixa, limiteDaBaixissima))
    return <>escolha uma nota baixíssima abaixo da nota baixa para ver as faixas.</>
  return <>{faixasEmPalavras(escala, { baixa: limiteDaBaixa, baixissima: limiteDaBaixissima })}</>
}

function FraseDoMotivo({ form }: { form: Formulario }) {
  const ateNota = useWatch({ control: form.control, name: 'escalaMotivoAteNota' })
  return <>{Number.isInteger(ateNota) ? motivoEmPalavras(ateNota) : null}</>
}

function ListaDaConfirmacao({ titulo, itens }: { titulo: string; itens: readonly string[] }) {
  return (
    <div className="grid gap-1.5">
      <h3 className="font-semibold">{titulo}</h3>
      <ul className="grid list-disc gap-1 pl-5 text-muted-foreground">
        {itens.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
