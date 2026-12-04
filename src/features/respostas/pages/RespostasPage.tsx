import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { MessageSquareText, MonitorSmartphone, PhoneCall, Tablet, type LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { classeDaSelecao } from '@/components/formulario'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { SeloClassificacao, SeloComentario, SeloInterrompida } from '@/components/Selos'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Filtro, Filtros } from '@/features/dashboard/components/Filtros'
import { useFiltros } from '@/features/dashboard/filtros'
import type { Canal, Classificacao, FiltrosRespostas, RespostaDetalhe, RespostaResumo } from '@/lib/api/tipos'
import { NIVEIS } from '@/lib/escala'
import { useVoltaDoFoco } from '@/lib/foco'
import { dataCurta, dataHora, numero } from '@/lib/format'
import { ROTULO_CANAL } from '@/lib/rotulos'
import { usePode } from '@/stores/sessao'
import { buscarResposta, listarRespostas } from '../api'
import { QuemEstavaNoPlantao } from '../components/QuemEstavaNoPlantao'
import { ORDENACOES, ordenacaoPedida } from '../ordenacao'

const POR_PAGINA = 20

const ICONE_DO_CANAL: Record<Canal, LucideIcon> = { WEB: MonitorSmartphone, TOTEM: Tablet }

/** A pessoa parou antes da nota de 0 a 10: a avaliação tem só as respostas dadas até ali, e a nota fica vazia. */
const interrompida = (r: Pick<RespostaResumo, 'concluida' | 'nps'>) => r.concluida === false || r.nps === null

/** A nota de 0 a 10, ou o traço da avaliação interrompida, com o "sem nota" para o leitor de tela. */
function Nota({ nps }: { nps: number | null }) {
  if (nps !== null) return <>{nps}</>
  return (
    <>
      <span aria-hidden>–</span>
      <span className="sr-only">sem nota</span>
    </>
  )
}

/**
 * Uma resposta da lista. O cartão inteiro é o botão que abre o detalhe (toque, clique, Enter ou espaço). Para o
 * leitor de tela, ele se chama "Ver a resposta 234", e o resto do cartão é a descrição do botão.
 */
function CartaoDaResposta({ resposta, aoAbrir }: { resposta: RespostaResumo; aoAbrir: () => void }) {
  const idDoResumo = useId()
  const IconeDoCanal = ICONE_DO_CANAL[resposta.canal]
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={aoAbrir}
        aria-label={`Ver a resposta ${resposta.id}`}
        aria-describedby={idDoResumo}
        className="h-full w-full cursor-pointer rounded-lg border bg-card p-4 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span id={idDoResumo} className="flex h-full flex-col gap-3">
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-semibold break-words">{resposta.setor}</span>
              <span className="numeros block text-sm text-muted-foreground">
                Atendimento em {dataCurta(resposta.dataAtendimento)}, {resposta.turno.toLowerCase()}.
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end">
              <span className="text-xs text-muted-foreground">
                Nota<span className="sr-only"> de 0 a 10:</span>
              </span>
              <span className="numeros text-3xl leading-tight font-bold">
                <Nota nps={resposta.nps} />
              </span>
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            {interrompida(resposta) && <SeloInterrompida />}
            <SeloClassificacao valor={resposta.classificacao} />
            <span className="flex items-center gap-1.5">
              <IconeDoCanal aria-hidden className="size-4 text-muted-foreground" />
              {ROTULO_CANAL[resposta.canal]}
            </span>
          </span>
          {(resposta.temComentario || resposta.pediuRetorno) && (
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {resposta.temComentario && (
                <span className="flex items-center gap-1.5">
                  <MessageSquareText aria-hidden className="size-4" /> Comentou
                </span>
              )}
              {resposta.pediuRetorno && (
                <span className="flex items-center gap-1.5">
                  <PhoneCall aria-hidden className="size-4" /> Pediu retorno
                </span>
              )}
            </span>
          )}
          <span className="numeros mt-auto text-xs text-muted-foreground">
            Enviada em {dataHora(resposta.enviadoEm)}
          </span>
        </span>
      </button>
    </li>
  )
}

/**
 * Até onde foi a pessoa que parou antes da nota de 0 a 10: quantas perguntas ela respondeu e a última delas, que é a
 * mais adiante, porque as respostas vêm na ordem em que as perguntas apareceram.
 */
function AteOndeFoi({ itens }: { itens: RespostaDetalhe['itens'] }) {
  const ultima = itens.at(-1)
  return (
    <div className="grid justify-items-start gap-2 rounded-lg border border-dashed p-3 text-sm">
      <SeloInterrompida />
      <p>
        A pessoa respondeu{' '}
        <strong className="numeros">
          {itens.length} {itens.length === 1 ? 'pergunta' : 'perguntas'}
        </strong>{' '}
        e não chegou à nota de 0 a 10.
        {ultima && <> A última que ela respondeu foi &quot;{ultima.perguntaTexto}&quot;.</>}
      </p>
      <p className="text-muted-foreground">
        As notas de 1 a 5 dela contam nas médias e nas notas baixas; o NPS conta só quem deu a nota de 0 a 10.
      </p>
    </div>
  )
}

/**
 * Detalhe de uma resposta: as perguntas e notas como o paciente viu, o comentário, o telefone mascarado e quem estava
 * no plantão, pela escala importada. Na avaliação interrompida, a nota fica vazia e o detalhe diz até onde a pessoa
 * foi.
 */
function Detalhe({ id, aoFechar }: { id: number | null; aoFechar: () => void }) {
  const consulta = useQuery({
    queryKey: ['respostas', 'detalhe', id],
    queryFn: () => buscarResposta(id!),
    enabled: id !== null,
  })
  const veContatos = usePode('contatos:ver')
  // ao fechar, o foco volta ao cartão que abriu o detalhe
  const voltaDoFoco = useVoltaDoFoco()
  return (
    <Sheet open={id !== null} onOpenChange={(abrir) => !abrir && aoFechar()}>
      <SheetContent
        {...voltaDoFoco}
        className="w-full gap-0 overflow-y-auto overscroll-contain p-5 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="p-0 pr-8">
          <SheetTitle className="text-lg">Resposta {id}</SheetTitle>
          <SheetDescription>
            O que a pessoa respondeu, na ordem em que as perguntas apareceram.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-5 text-base">
          <Consulta consulta={consulta} altura="h-80">
            {(r) => (
              <div className="grid gap-5">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  {[
                    ['Setor', r.setor],
                    ['Atendimento', `${dataCurta(r.dataAtendimento)}, ${r.turno.toLowerCase()}`],
                    ['Canal', ROTULO_CANAL[r.canal]],
                    ['Enviada em', dataHora(r.enviadoEm)],
                  ].map(([termo, valor]) => (
                    <div key={termo}>
                      <dt className="text-muted-foreground">{termo}</dt>
                      <dd className="font-medium">{valor}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Recomendaria o hospital (0 a 10)</p>
                    <p className="numeros text-3xl font-bold">
                      <Nota nps={r.nps} />
                    </p>
                  </div>
                  <SeloClassificacao valor={r.classificacao} />
                </div>

                {interrompida(r) && <AteOndeFoi itens={r.itens} />}

                <section>
                  <h3 className="text-sm font-semibold">Perguntas respondidas</h3>
                  {r.itens.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      A pessoa pulou as perguntas do setor e deu só a nota de recomendação.
                    </p>
                  ) : (
                    <ul className="mt-2 grid gap-3">
                      {r.itens.map((item) => {
                        const nivel = NIVEIS.find((n) => n.valor === item.valorNumero)
                        return (
                          <li key={item.perguntaId} className="border-t pt-3 first:border-t-0 first:pt-0">
                            <p className="text-sm text-muted-foreground">{item.categoria}</p>
                            <p>{item.perguntaTexto}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-2 font-semibold">
                              {nivel ? (
                                <>
                                  <img src={nivel.imagem} alt="" width={24} height={24} className="size-6" />
                                  {nivel.valor}, {nivel.rotulo}
                                  {item.classificacao && item.classificacao !== 'NORMAL' && (
                                    <SeloClassificacao valor={item.classificacao} />
                                  )}
                                </>
                              ) : item.tipo === 'SIM_NAO' ? (
                                item.valorTexto === 'SIM' ? (
                                  'Sim'
                                ) : (
                                  'Não'
                                )
                              ) : (
                                item.valorTexto
                              )}
                            </p>
                            {item.motivo && (
                              <p className="mt-2 rounded-lg border bg-muted p-3">
                                <span className="block text-sm font-semibold">O que não foi bom</span>
                                {item.motivo}
                              </p>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>

                {r.comentario && (
                  <section>
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      Comentário <SeloComentario tipo={r.comentario.tipo} />
                    </h3>
                    <p className="mt-2 rounded-lg border bg-muted p-3">{r.comentario.texto}</p>
                  </section>
                )}

                {r.contato && (
                  <section>
                    <h3 className="text-sm font-semibold">Pedido de retorno</h3>
                    <p className="numeros mt-1">Telefone {r.contato.telefoneMascarado}</p>
                    {veContatos ? (
                      <Button asChild variant="outline" className="mt-2">
                        <Link to="/painel/contatos">Abrir os pedidos de retorno</Link>
                      </Button>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        O número completo fica visível só para a Ouvidoria.
                      </p>
                    )}
                  </section>
                )}

                <QuemEstavaNoPlantao equipe={r.equipe} />
              </div>
            )}
          </Consulta>
        </div>
      </SheetContent>
    </Sheet>
  )
}

const SIM_NAO = { sim: true, nao: false } as const
const CLASSIFICACOES: readonly string[] = ['NORMAL', 'BAIXA', 'BAIXISSIMA'] satisfies Classificacao[]
/** O filtro "Situação" no endereço (`?situacao=interrompidas`) e o valor que vai para a API. */
const SITUACOES = {
  concluidas: 'CONCLUIDA',
  interrompidas: 'INTERROMPIDA',
} as const satisfies Record<string, NonNullable<FiltrosRespostas['situacao']>>

/** /painel/respostas: cada resposta num cartão, com filtros, ordenação e paginação, todos feitos pela API. */
export default function RespostasPage() {
  const estado = useFiltros()
  const { filtros, alterar, params } = estado
  const [pagina, setPagina] = useState(1)
  // estes filtros e a ordem também moram na URL, junto com os do dashboard
  // um valor que a API não conhece (endereço digitado à mão) vale como "Todas", em vez de virar erro
  const pedida = params.get('classificacao') ?? ''
  const classificacao = CLASSIFICACOES.includes(pedida) ? (pedida as Classificacao) : undefined
  const comComentario = SIM_NAO[params.get('comentario') as keyof typeof SIM_NAO]
  const comRetorno = SIM_NAO[params.get('retorno') as keyof typeof SIM_NAO]
  const situacao = SITUACOES[params.get('situacao') as keyof typeof SITUACOES]
  const ordenacao = ordenacaoPedida(params.get('ordenar'))
  const id = Number(params.get('resposta'))
  const aberta = Number.isSafeInteger(id) && id > 0 ? id : null

  const pedido: FiltrosRespostas = {
    ...filtros,
    classificacao,
    situacao,
    comComentario,
    comRetorno,
    pagina,
    porPagina: POR_PAGINA,
    ordenarPor: ordenacao.ordenarPor,
    ordem: ordenacao.ordem,
  }
  const consulta = useQuery({
    queryKey: ['respostas', 'lista', pedido],
    queryFn: () => listarRespostas(pedido),
    placeholderData: keepPreviousData,
  })
  const total = consulta.data?.meta.total ?? 0
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA))

  /** Mudar um filtro ou a ordem volta para a primeira página. */
  function filtrar(mudancas: Record<string, string | null>) {
    setPagina(1)
    alterar(mudancas)
  }

  return (
    <Pagina
      titulo="Respostas"
      descricao="Cada cartão é uma avaliação, também as que pararam antes da nota de 0 a 10. Toque em um cartão para ver as perguntas, as notas e o comentário."
    >
      <Filtros {...estado} alterar={filtrar}>
        <Filtro rotulo="Classificação" id="f-classificacao">
          <select
            id="f-classificacao"
            name="classificacao"
            className={classeDaSelecao}
            value={classificacao ?? ''}
            onChange={(e) => filtrar({ classificacao: e.target.value })}
          >
            <option value="">Todas</option>
            <option value="NORMAL">Normal</option>
            <option value="BAIXA">Baixa</option>
            <option value="BAIXISSIMA">Baixíssima</option>
          </select>
        </Filtro>
        <Filtro rotulo="Situação" id="f-situacao">
          <select
            id="f-situacao"
            name="situacao"
            className={classeDaSelecao}
            value={situacao ? (params.get('situacao') ?? '') : ''}
            onChange={(e) => filtrar({ situacao: e.target.value })}
          >
            <option value="">Todas</option>
            <option value="concluidas">Concluídas</option>
            <option value="interrompidas">Interrompidas</option>
          </select>
        </Filtro>
        <Filtro rotulo="Comentário" id="f-comentario">
          <select
            id="f-comentario"
            name="comentario"
            className={classeDaSelecao}
            value={params.get('comentario') ?? ''}
            onChange={(e) => filtrar({ comentario: e.target.value })}
          >
            <option value="">Com ou sem comentário</option>
            <option value="sim">Só com comentário</option>
            <option value="nao">Só sem comentário</option>
          </select>
        </Filtro>
        <Filtro rotulo="Pedido de retorno" id="f-retorno">
          <select
            id="f-retorno"
            name="retorno"
            className={classeDaSelecao}
            value={params.get('retorno') ?? ''}
            onChange={(e) => filtrar({ retorno: e.target.value })}
          >
            <option value="">Com ou sem pedido</option>
            <option value="sim">Só quem pediu retorno</option>
            <option value="nao">Só quem não pediu</option>
          </select>
        </Filtro>
      </Filtros>

      <Bloco>
        <Consulta
          consulta={consulta}
          altura="h-96"
          vazio={(lista) => lista.data.length === 0}
          textoVazio="Nenhuma resposta com estes filtros. Tente um período maior ou tire algum filtro."
        >
          {(lista) => (
            // a lista mede a própria largura: com o texto em 115% ou 130%, cabem menos cartões por linha
            <div className="@container">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <p className="text-sm text-muted-foreground" role="status">
                  {numero(total)} {total === 1 ? 'resposta encontrada' : 'respostas encontradas'}
                </p>
                <div className="w-full @md:w-72">
                  <Filtro rotulo="Ordenar por" id="f-ordenar">
                    <select
                      id="f-ordenar"
                      name="ordenar"
                      className={classeDaSelecao}
                      value={ordenacao.valor}
                      onChange={(e) =>
                        filtrar({ ordenar: e.target.value === ORDENACOES[0].valor ? null : e.target.value })
                      }
                    >
                      {ORDENACOES.map(({ valor, rotulo }) => (
                        <option key={valor} value={valor}>
                          {rotulo}
                        </option>
                      ))}
                    </select>
                  </Filtro>
                </div>
              </div>
              <ul className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
                {lista.data.map((resposta) => (
                  <CartaoDaResposta
                    key={resposta.id}
                    resposta={resposta}
                    aoAbrir={() => alterar({ resposta: String(resposta.id) })}
                  />
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="numeros text-sm text-muted-foreground">
                  Página {pagina} de {paginas}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    disabled={pagina >= paginas}
                    onClick={() => setPagina(pagina + 1)}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Consulta>
      </Bloco>

      <Detalhe id={aberta} aoFechar={() => alterar({ resposta: null })} />
    </Pagina>
  )
}
