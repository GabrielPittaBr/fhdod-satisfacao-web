import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { LoaderCircle, TriangleAlert } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, type ReactNode } from 'react'
import { useForm, useWatch, type UseFormReturn } from 'react-hook-form'
import { CampoSelecao, CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Bloco } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { listarSetores } from '@/features/setores/api'
import type { EscalaConfirmada, PreviaDaEscala, PropostaDeSetor, Setor } from '@/lib/api/tipos'
import { isoDoDia, numero } from '@/lib/format'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { confirmarEscala } from '../api'
import {
  corpoDaConfirmacao,
  escolhasIniciais,
  esquemaDasEscolhas,
  lerDestino,
  setoresDesativados,
  type EscolhasDaPrevia,
} from '../escolhas'
import { contagem, periodoDaEscala, textoDaPropostaDeTurno } from '../textos'

/** Quantos problemas a lista mostra: uma planilha com centenas deles costuma ter um erro só, numa coluna. */
const PROBLEMAS_NA_TELA = 100

/** Uma escolha da prévia (caixa de marcar ou opção), com a área de toque do texto inteiro. */
const classeDaEscolha =
  'flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 has-checked:border-primary has-checked:bg-secondary has-disabled:cursor-not-allowed has-disabled:opacity-70'
const classeDaMarca = 'mt-0.5 size-5 shrink-0 accent-primary'

function Numero({ termo, valor, detalhe }: { termo: string; valor: string; detalhe: ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <dt className="text-sm text-muted-foreground">{termo}</dt>
      <dd>
        <span className="numeros block text-2xl font-bold">{valor}</span>
        <span className="block text-sm text-muted-foreground">{detalhe}</span>
      </dd>
    </div>
  )
}

/**
 * O destino das linhas de um setor da planilha que o sistema não tem, numa seleção só: criar o setor, juntar a um
 * setor que existe ou deixar de fora. Enquanto a lista dos setores não chega, o setor sugerido já está entre as
 * opções, e a seleção nasce com a sugestão da API.
 */
function EscolhaDoSetorNovo({
  proposta,
  indice,
  form,
  setores,
  desativados,
}: {
  proposta: PropostaDeSetor
  indice: number
  form: UseFormReturn<EscolhasDaPrevia>
  setores: UseQueryResult<Setor[]>
  desativados: number[]
}) {
  const { sugestao } = proposta
  const linhas = contagem(proposta.linhas, 'linha', 'linhas')
  const sugerido =
    sugestao.acao === 'JUNTAR' && sugestao.setorId !== null && sugestao.nome
      ? [{ id: sugestao.setorId, nome: sugestao.nome, ativo: true }]
      : []
  // o setor que vai ser desativado não recebe linhas
  const paraJuntar = (setores.data ?? sugerido).filter((setor) => !desativados.includes(setor.id))
  return (
    <CampoSelecao
      rotulo={proposta.nome}
      dica={
        `${linhas} na planilha${proposta.unidade ? `, na unidade ${proposta.unidade}` : ''}.` +
        (sugerido[0] ? ` Sugestão: juntar ao setor ${sugerido[0].nome}, pelo nome da unidade.` : '')
      }
      erro={form.formState.errors.setoresNovos?.[indice]?.message}
      {...form.register(`setoresNovos.${indice}`)}
    >
      <option value="CRIAR">{`Criar o setor ${proposta.nome}, desativado`}</option>
      {paraJuntar.length > 0 && (
        <optgroup label="Juntar a um setor que já existe">
          {paraJuntar.map((setor) => (
            <option key={setor.id} value={`JUNTAR:${setor.id}`}>
              {`Juntar ao setor ${setor.nome}${setor.ativo ? '' : ' (desativado)'}`}
            </option>
          ))}
        </optgroup>
      )}
      <option value="DEIXAR_DE_FORA">
        {proposta.linhas === 1 ? 'Deixar a linha de fora' : `Deixar as ${linhas} de fora`}
      </option>
    </CampoSelecao>
  )
}

/**
 * A prévia da planilha enviada: o que ela vai gravar, os problemas das linhas e as mudanças que a API propõe nos
 * turnos e nos setores, cada uma com a escolha de aplicar ou não. Nada muda até a confirmação, que grava tudo de uma
 * vez. As linhas com problema ficam de fora, e o resto pode ser gravado: um erro de digitação não trava a escala.
 */
export function PreviaDaImportacao({
  previa,
  aoVoltar,
  aoGravar,
}: {
  previa: PreviaDaEscala
  /** desistir desta prévia, para enviar outra planilha; o rascunho fica na lista, sem valer */
  aoVoltar: () => void
  aoGravar: (escala: EscalaConfirmada) => void
}) {
  const idDoTitulo = useId()
  const titulo = useRef<HTMLHeadingElement>(null)
  const esquema = useMemo(() => esquemaDasEscolhas(previa), [previa])
  const form = useForm<EscolhasDaPrevia>({
    resolver: zodResolver(esquema),
    defaultValues: escolhasIniciais(previa, isoDoDia()),
  })
  const { resumo, propostas, profissionais, problemas, avisos } = previa
  const desativar = useWatch({ control: form.control, name: 'desativar' })
  const setoresNovos = useWatch({ control: form.control, name: 'setoresNovos' })
  const desativados = setoresDesativados(previa, { desativar })
  // os setores que recebem as linhas de um setor novo não podem ser desativados na mesma confirmação
  const recebem = new Map<number, string[]>()
  propostas.setoresNovos.forEach((proposta, i) => {
    const { setorId } = lerDestino(setoresNovos[i] ?? 'CRIAR')
    if (setorId !== undefined) recebem.set(setorId, [...(recebem.get(setorId) ?? []), proposta.nome])
  })
  // só o Super Admin recebe propostas de setor: a lista para juntar é a dele, com todos os setores
  const setores = useQuery({
    queryKey: ['setores'],
    queryFn: listarSetores,
    enabled: propostas.setoresNovos.length > 0,
  })
  const confirmacao = useSalvar(
    (dados: EscolhasDaPrevia) => confirmarEscala(previa.id, corpoDaConfirmacao(previa, dados)),
    {
      // a confirmação muda os turnos e os setores, liga as avaliações à equipe e entra no registro de ações
      recarregar: ['escalas', 'setores', 'turnos', 'respostas', 'auditoria'],
      sucesso: 'Escala gravada',
      aoConcluir: aoGravar,
      aoFalhar: (erro) => aplicarErroDaApi(form, erro),
    },
  )

  // a prévia substitui o envio: o foco vai para o título dela, e o leitor de tela começa por ali
  useEffect(() => titulo.current?.focus(), [])

  const temPropostas =
    propostas.turnos.length + propostas.setoresNovos.length + propostas.setoresAusentes.length > 0
  const comProblema = resumo.linhasComProblema
  const rotuloConfirmar =
    comProblema === 0
      ? 'Confirmar a escala'
      : comProblema === 1
        ? 'Confirmar sem a linha com problema'
        : `Confirmar sem as ${numero(comProblema)} linhas com problema`
  const semPlantoes = resumo.plantoes === 0

  return (
    <form
      noValidate
      aria-labelledby={idDoTitulo}
      onSubmit={form.handleSubmit((dados) => confirmacao.mutate(dados))}
      className="grid gap-5"
    >
      <Bloco>
        <h2
          ref={titulo}
          id={idDoTitulo}
          tabIndex={-1}
          className="scroll-mt-24 text-lg font-semibold wrap-anywhere outline-none"
        >
          Prévia de {previa.arquivoNome}
        </h2>
        <p className="mt-1 max-w-[70ch] text-muted-foreground">
          Nada mudou ainda. Confira o que a planilha vai gravar
          {temPropostas ? ', escolha as mudanças que valem' : ''} e confirme no fim da página.
        </p>
        <div className="@container mt-4">
          <dl className="grid gap-3 @lg:grid-cols-3">
            <Numero
              termo="Plantões"
              valor={numero(resumo.plantoes)}
              detalhe={`em ${contagem(resumo.setores.length, 'setor', 'setores')}`}
            />
            <Numero
              termo="Profissionais novos"
              valor={numero(resumo.profissionaisNovos)}
              detalhe={`e ${contagem(resumo.profissionaisExistentes, 'que já estava', 'que já estavam')} no sistema`}
            />
            <Numero
              termo="Linhas da planilha"
              valor={numero(resumo.linhas)}
              detalhe={
                comProblema === 0 ? (
                  'nenhuma com problema'
                ) : (
                  <span className="font-medium text-aviso">
                    {contagem(comProblema, 'com problema, que fica', 'com problema, que ficam')} de fora
                  </span>
                )
              }
            />
          </dl>
        </div>
      </Bloco>

      {(problemas.length > 0 || avisos.length > 0) && (
        <Bloco
          titulo={problemas.length > 0 ? 'Linhas com problema' : 'Avisos'}
          descricao={
            problemas.length > 0
              ? 'Corrija na planilha e envie de novo, ou confirme sem estas linhas: o resto da escala é gravado. O número é o da linha na planilha, com o cabeçalho na linha 1.'
              : 'Os avisos não deixam nada de fora, mas valem uma conferida.'
          }
        >
          <div className="grid gap-4">
            {problemas.length > 0 && (
              <div className="rounded-lg border border-aviso-borda bg-aviso-fundo p-3 text-aviso">
                <p className="flex items-center gap-2 font-semibold">
                  <TriangleAlert aria-hidden className="size-4 shrink-0" />
                  {contagem(comProblema, 'linha fica', 'linhas ficam')} de fora
                </p>
                <ul className="mt-2 grid gap-1 text-sm">
                  {problemas.slice(0, PROBLEMAS_NA_TELA).map((problema, i) => (
                    <li key={`${problema.linha}-${i}`}>
                      <span className="numeros font-semibold">Linha {problema.linha}:</span>{' '}
                      {problema.mensagem}
                    </li>
                  ))}
                </ul>
                {problemas.length > PROBLEMAS_NA_TELA && (
                  <p className="mt-2 text-sm">
                    E mais {numero(problemas.length - PROBLEMAS_NA_TELA)}. Corrija estes e envie de novo para
                    ver os outros.
                  </p>
                )}
              </div>
            )}
            {avisos.length > 0 && (
              <div className="grid gap-1">
                {problemas.length > 0 && (
                  <h3 className="text-sm font-semibold">Avisos, que não deixam nada de fora</h3>
                )}
                <ul className="grid gap-1 text-sm">
                  {avisos.map((aviso, i) => (
                    <li key={`${aviso.linha}-${i}`}>
                      {aviso.linha !== null && (
                        <span className="numeros font-semibold">Linha {aviso.linha}: </span>
                      )}
                      {aviso.mensagem}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Bloco>
      )}

      {temPropostas && (
        <Bloco
          titulo="Mudanças nos turnos e nos setores"
          descricao="Os turnos e os setores do sistema acompanham a planilha, mas só mudam com a sua confirmação, e cada mudança fica no registro de ações. Os números da prévia contam com as sugestões; com outras escolhas, a conta é refeita ao confirmar."
        >
          <div className="grid gap-5">
            {propostas.turnos.length > 0 && (
              <fieldset className="grid min-w-0 gap-2">
                <legend className="mb-2 font-semibold">Turnos</legend>
                {propostas.turnos.map((proposta, i) => {
                  const texto = textoDaPropostaDeTurno(proposta)
                  return (
                    <label key={proposta.chave} className={classeDaEscolha}>
                      <input type="checkbox" className={classeDaMarca} {...form.register(`turnos.${i}`)} />
                      <span>
                        <span className="font-medium">{texto.titulo}</span>
                        <span className="block text-sm text-muted-foreground">{texto.detalhe}</span>
                      </span>
                    </label>
                  )
                })}
              </fieldset>
            )}
            {propostas.setoresNovos.length > 0 && (
              <div className="@container grid min-w-0 gap-3">
                <div>
                  <h3 className="font-semibold">Setores da planilha que o sistema não tem</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Escolha o destino das linhas de cada um. O setor criado nasce desativado e entra na
                    pesquisa quando alguém cadastrar as perguntas dele e o ativar, em Setores. Juntar põe as
                    linhas num setor que já existe.
                  </p>
                </div>
                <div className="grid gap-4 @3xl:grid-cols-2">
                  {propostas.setoresNovos.map((proposta, i) => (
                    <EscolhaDoSetorNovo
                      key={proposta.chave}
                      proposta={proposta}
                      indice={i}
                      form={form}
                      setores={setores}
                      desativados={desativados}
                    />
                  ))}
                </div>
                {setores.isError && (
                  <p role="alert" className="flex flex-wrap items-center gap-2 text-sm">
                    Não deu para carregar os outros setores, para juntar as linhas a eles.
                    <Button type="button" variant="outline" size="sm" onClick={() => setores.refetch()}>
                      Tentar de novo
                    </Button>
                  </p>
                )}
              </div>
            )}
            {propostas.setoresAusentes.length > 0 && (
              <fieldset className="grid min-w-0 gap-2">
                <legend className="mb-1 font-semibold">Setores que não aparecem na planilha</legend>
                <p className="mb-1 text-sm text-muted-foreground">
                  Eles continuam com a escala que já tinham, ou sem escala. Desativar tira o setor da pesquisa
                  dos pacientes, e o histórico dele continua nos indicadores. Na dúvida, deixe como está.
                </p>
                {propostas.setoresAusentes.map((setor, i) => {
                  const juntados = recebem.get(setor.setorId)
                  const marcado = desativar[i] ?? false
                  return (
                    <label key={setor.setorId} className={classeDaEscolha}>
                      <input
                        type="checkbox"
                        className={classeDaMarca}
                        // quem recebe as linhas de um setor novo não pode ser desativado junto
                        disabled={!!juntados && !marcado}
                        {...form.register(`desativar.${i}`)}
                      />
                      <span>
                        <span className="font-medium">Desativar o setor {setor.nome}</span>
                        {juntados && !marcado && (
                          <span className="block text-sm text-muted-foreground">
                            Vai receber as linhas de {juntados.join(', ')}.
                          </span>
                        )}
                      </span>
                    </label>
                  )
                })}
              </fieldset>
            )}
          </div>
        </Bloco>
      )}

      <Bloco
        titulo="Plantões por setor e turno"
        descricao="O que a escala grava em cada setor. O plantão que cobre mais de um turno, como o de 12 horas, conta em cada um deles."
      >
        {resumo.setores.length === 0 ? (
          <p className="text-muted-foreground">Nenhum plantão para gravar: todas as linhas têm problema.</p>
        ) : (
          <ul className="divide-y">
            {resumo.setores.map((setor) => (
              <li
                key={setor.id ?? `novo-${setor.nome}`}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="font-medium">
                  {setor.nome}
                  {setor.id === null && (
                    <span className="text-sm font-normal text-muted-foreground"> (setor novo)</span>
                  )}
                </span>
                <span className="text-sm text-muted-foreground">
                  {contagem(setor.plantoes, 'plantão', 'plantões')}:{' '}
                  {setor.turnos
                    .map(
                      (turno) =>
                        `${turno.nome}${turno.id === null ? ' (turno novo)' : ''}, ${numero(turno.plantoes)}`,
                    )
                    .join('; ')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Bloco>

      <Bloco
        titulo="Profissionais"
        descricao="Quem está na escala, com a função e o registro no conselho. Quem já estava no sistema é achado pelo registro ou pelo nome."
      >
        <div className="grid gap-2">
          {(
            [
              ['novo', 'novos', profissionais.novos],
              ['que já estava no sistema', 'que já estavam no sistema', profissionais.existentes],
            ] as const
          ).map(([singular, plural, lista]) =>
            lista.length === 0 ? (
              <p key={plural} className="text-sm text-muted-foreground">
                Nenhum profissional {singular}.
              </p>
            ) : (
              <details key={plural} className="text-sm">
                <summary className="min-h-9 w-fit cursor-pointer py-1.5 font-semibold text-primary underline underline-offset-4 hover:no-underline">
                  {contagem(lista.length, `profissional ${singular}`, `profissionais ${plural}`)}
                </summary>
                <ul className="mt-1 grid gap-1.5">
                  {lista.map((pessoa, i) => (
                    <li key={`${pessoa.nome}-${i}`}>
                      <span className="font-medium">{pessoa.nome}</span>
                      {(pessoa.funcao || pessoa.registro) && (
                        <span className="text-muted-foreground">
                          {' '}
                          · {[pessoa.funcao, pessoa.registro].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            ),
          )}
        </div>
      </Bloco>

      <Bloco titulo="Confirmar a escala">
        <div className="grid gap-4">
          {previa.tipo === 'SEMANAL' ? (
            <div className="max-w-md">
              <CampoTexto
                type="date"
                rotulo="A escala vale a partir de"
                dica="A semana da planilha se repete a partir deste dia, até a próxima importação dos mesmos setores. As avaliações desde este dia ficam ligadas a esta escala."
                erro={form.formState.errors.vigenteDesde?.message}
                {...form.register('vigenteDesde')}
              />
            </div>
          ) : (
            <p className="max-w-[70ch]">
              {periodoDaEscala({ tipo: previa.tipo, ...previa.periodo })}. Esta planilha tem a data de cada
              plantão, e a escala vale só nesses dias.
            </p>
          )}
          {semPlantoes && (
            <p className="text-sm font-medium text-aviso">
              Nenhuma linha pode ser gravada. Corrija a planilha e envie de novo.
            </p>
          )}
          <ErroDoFormulario mensagem={form.formState.errors.root?.message} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={aoVoltar}>
              Enviar outra planilha
            </Button>
            <Button type="submit" disabled={confirmacao.isPending || semPlantoes}>
              {confirmacao.isPending && <LoaderCircle aria-hidden className="animate-spin" />}
              {confirmacao.isPending ? 'Gravando a escala…' : rotuloConfirmar}
            </Button>
          </div>
        </div>
      </Bloco>
    </form>
  )
}
