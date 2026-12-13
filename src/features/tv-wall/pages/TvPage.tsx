import { useQuery } from '@tanstack/react-query'
import { WifiOff } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ErroApi } from '@/lib/api/erro'
import type { IndicadoresTv } from '@/lib/api/tipos'
import { nivelDaMedia } from '@/lib/escala'
import { decimal, hora, npsComSinal, numero } from '@/lib/format'
import { cn } from '@/lib/utils'
import { digitarOutroCodigo, guardarAcesso, lerAcessoGuardado, TELA_RECUSADA, tokenDaTela } from '../acesso'
import { buscarIndicadoresTv } from '../api'
import { LogoDaTv, MensagemDaTv } from '../components/MensagemDaTv'
import { QrDaPesquisaGeral } from '../components/QrDaPesquisaGeral'
import { TelaDoCodigo } from '../components/TelaDoCodigo'
import { entrarEmTelaCheia } from '../tela-cheia'
import { setoresDaParte, tituloDaVisao, visoesDaTv, type Visao } from '../visoes'

const SEGUNDOS_POR_VISAO = 15
/** A visão que sai some neste tempo antes de a próxima entrar (globals.css, em "TV Wall"). */
const MS_DA_SAIDA = 450

// Par divergente escolhido para o fundo escuro e conferido para daltonismo (validador da skill dataviz).
const PARTES = [
  { chave: 'detratores', rotulo: 'Detratores', cor: '#e2634f' },
  { chave: 'neutros', rotulo: 'Neutros', cor: '#516a72' },
  { chave: 'promotores', rotulo: 'Promotores', cor: '#22a699' },
] as const

/** O número que acompanha o NPS: quem deu a nota de 0 a 10. As avaliações que pararam antes não entram nele. */
const notas = (total: number) => `${numero(total)} ${total === 1 ? 'nota' : 'notas'}`
/** A ordem de um item na entrada da visão: um depois do outro, de cima para baixo. */
const naOrdem = (ordem: number) => ({ '--ordem': ordem }) as CSSProperties

/**
 * As três visões contam os últimos 30 dias até hoje, e não o mês corrente: assim a TV tem números também nos
 * primeiros dias do mês, quando o mês ainda não tem nenhuma resposta.
 */
const PERIODO = 'Últimos 30 dias'

function subtituloDaVisao(visao: Visao) {
  if (visao.tipo === 'destaques') return `${PERIODO} · o ponto mais bem avaliado de cada setor`
  return visao.tipo === 'geral' ? `${PERIODO} · todos os setores` : `${PERIODO} · do maior para o menor`
}

const SEM_RESPOSTAS = 'Ainda não há notas de 0 a 10 nos últimos 30 dias.'

function VisaoGeral({ mes }: { mes: IndicadoresTv['mes'] }) {
  if (mes.total === 0 || mes.nps === null)
    return <p className="text-[3rem] text-muted-foreground">{SEM_RESPOSTAS}</p>
  const nivel = mes.mediaEscala === null ? null : nivelDaMedia(mes.mediaEscala)
  return (
    // flex e margens, e não grid e gap: a TV abre também nos navegadores das TVs de 2018 (globals.css, "TV")
    <div className="flex w-full items-center">
      <div className="tv-item mr-[4rem] shrink-0" style={naOrdem(0)}>
        <p className="text-[2.5rem] text-muted-foreground">NPS dos últimos 30 dias</p>
        <p className="numeros text-[17rem]/[1] font-bold tracking-tight">{npsComSinal(mes.nps)}</p>
        {/* a nota vem sempre com o tamanho da amostra */}
        <p className="mt-[1rem] text-[3rem]">em {notas(mes.total)} de 0 a 10</p>
        <p className="mt-[0.5rem] text-[1.75rem] text-muted-foreground">
          Índice de recomendação, de −100 a +100
        </p>
      </div>
      <div className="min-w-0 flex-1 [&>*+*]:mt-[3.5rem]">
        {nivel && mes.mediaEscala !== null && (
          <div className="tv-item flex items-center" style={naOrdem(1)}>
            <img
              src={nivel.imagem}
              alt=""
              width={96}
              height={96}
              className="mr-[2.5rem] size-[11rem] shrink-0"
            />
            <div>
              <p className="text-[2.5rem]/[1.2] text-balance text-muted-foreground">
                Média das notas de 1 a 5
              </p>
              <p className="text-[5.5rem]/[1.1] font-bold">
                {/* sem espaço para os dois, "Muito bom" desce inteiro para a linha de baixo */}
                {decimal(mes.mediaEscala)}{' '}
                <span className="text-[3rem] font-semibold whitespace-nowrap">{nivel.rotulo}</span>
              </p>
            </div>
          </div>
        )}
        <div className="tv-item" style={naOrdem(2)}>
          <div className="tv-barra flex h-[3.5rem] [&>*+*]:ml-[0.25rem]" style={naOrdem(2)}>
            {PARTES.map((parte) => (
              <span
                key={parte.chave}
                className="rounded-[0.5rem]"
                style={{ width: `${(mes[parte.chave] / mes.total) * 100}%`, backgroundColor: parte.cor }}
              />
            ))}
          </div>
          <ul className="mt-[0.75rem] flex flex-wrap text-[2rem]">
            {PARTES.map((parte) => (
              <li key={parte.chave} className="mt-[0.5rem] mr-[3rem] flex items-center">
                <span
                  className="mr-[0.75rem] size-[1.5rem] rounded-[0.25rem]"
                  style={{ backgroundColor: parte.cor }}
                />
                {/* num span, para o espaço entre o nome e o número não sumir entre os itens do flex */}
                <span>
                  {parte.rotulo} <strong>{Math.round((mes[parte.chave] / mes.total) * 100)}%</strong>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function PorSetor({ setores, minimo }: { setores: IndicadoresTv['npsPorSetor']; minimo: number }) {
  if (setores.length === 0) return <p className="text-[3rem] text-muted-foreground">{SEM_RESPOSTAS}</p>
  return (
    // As colunas têm largura fixa, a mesma em todas as partes, para as barras continuarem comparáveis entre elas. O
    // nome tem 26 rem: "Pronto Atendimento" cabe numa linha, e sete nomes de duas linhas ainda cabem na altura. Os
    // números têm o espaço do pior caso, "−100 em 1.234 notas": as notas de 0 a 10, como a visão geral diz antes.
    <ul className="w-full [&>*+*]:mt-[1.25rem]">
      {setores.map((s, i) => {
        const nps = s.nps ?? 0
        const largura = (Math.abs(nps) / (100 - minimo)) * 100
        const zero = ((0 - minimo) / (100 - minimo)) * 100
        return (
          <li key={s.setor} className="tv-item flex items-center text-[2.5rem]/[1.15]" style={naOrdem(i)}>
            {/* nome longo quebra em mais linhas, em vez de ser cortado: na TV ninguém passa o mouse para ler */}
            <span className="w-[26rem] shrink-0 font-semibold text-balance wrap-break-word">{s.setor}</span>
            <span className="tv-zero relative mx-[2rem] h-[2.5rem] min-w-0 flex-1">
              <span
                className="tv-barra absolute inset-y-0"
                style={{
                  ...naOrdem(i),
                  left: `${nps < 0 ? zero - largura : zero}%`,
                  width: `${Math.max(largura, 0.5)}%`,
                  backgroundColor: nps < 0 ? '#e2634f' : 'var(--primary)',
                  borderRadius: nps < 0 ? '0.5rem 0 0 0.5rem' : '0 0.5rem 0.5rem 0',
                  transformOrigin: nps < 0 ? 'right' : 'left',
                }}
              />
            </span>
            <span className="numeros w-[26rem] shrink-0 text-right">
              <strong className="text-[3.5rem]">{npsComSinal(nps)}</strong>{' '}
              <span className="text-[1.75rem] text-muted-foreground">em {notas(s.total)}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Destaques({ destaques }: { destaques: IndicadoresTv['destaques'] }) {
  if (destaques.length === 0)
    return (
      <p className="text-[3rem] text-muted-foreground">Ainda não há notas suficientes para os destaques.</p>
    )
  return (
    // três colunas da mesma largura, também com um ou dois destaques
    <ul className="flex w-full items-start [&>*+*]:ml-[2rem]">
      {destaques.map((d, i) => {
        const nivel = nivelDaMedia(d.media)
        return (
          <li
            key={`${d.setor}-${d.categoria}`}
            className="tv-item w-[calc((100%-4rem)/3)] shrink-0 rounded-[1.5rem] bg-card p-[2rem] wrap-break-word"
            style={naOrdem(i)}
          >
            <img src={nivel.imagem} alt="" width={96} height={96} className="size-[8rem]" />
            {/* em 2,75 rem, palavras como "Enfermagem" e "Infraestrutura" cabem no cartão; só uma maior quebra */}
            <p className="mt-[1.75rem] text-[2.75rem]/[1.15] font-bold text-balance">{d.categoria}</p>
            <p className="text-[2.25rem]/[1.25] text-balance text-muted-foreground">{d.setor}</p>
            <p className="mt-[1.75rem] text-[2.25rem]">
              Média <strong className="text-[3rem]">{decimal(d.media)}</strong> de 5
            </p>
            <p className="text-[2.25rem]/[1.25] text-balance">
              <strong className="text-[3rem]">{d.percentual45}%</strong> de notas boas
            </p>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Passa para a próxima visão a cada `SEGUNDOS_POR_VISAO`: a atual some em `MS_DA_SAIDA` e a próxima entra. Com
 * "reduzir movimento" ligado no aparelho, a troca é direta. `passo` só cresce; a visão é `passo % quantas`.
 */
function useRotacao() {
  const [passo, setPasso] = useState(0)
  const [saindo, setSaindo] = useState(false)
  useEffect(() => {
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let saida: number | undefined
    const troca = window.setInterval(() => {
      if (semMovimento) return setPasso((atual) => atual + 1)
      setSaindo(true)
      saida = window.setTimeout(() => {
        setPasso((atual) => atual + 1)
        setSaindo(false)
      }, MS_DA_SAIDA)
    }, SEGUNDOS_POR_VISAO * 1000)
    return () => {
      window.clearInterval(troca)
      window.clearTimeout(saida)
    }
  }, [])
  return { passo, saindo }
}

/**
 * /tv: tela pública para corredores e recepções. Só números gerais, nunca dado pessoal (ticket 16).
 *
 * O token da tela vem, nesta ordem: do link `/tv#<token>`, que vale mais e não apaga o acesso guardado; do acesso
 * guardado pela ativação (`acesso.ts`); ou da tela do código, que o troca pelos 6 números do painel (ticket 31). O
 * endereço continua `/tv`, sem o token.
 */
export default function TvPage() {
  const navegar = useNavigate()
  // o token do link vem depois do "#": essa parte do endereço não é enviada ao servidor
  const tokenDoLink = useLocation().hash.slice(1)
  // o acesso guardado; se o navegador não deixou gravar, ele fica só aqui, até a TV ser fechada
  const [guardado, setGuardado] = useState(lerAcessoGuardado)
  const token = tokenDaTela(tokenDoLink, guardado)

  useEffect(() => {
    document.documentElement.classList.add('tv')
    // quem toca na tela (ou aperta o ponteiro do controle) põe a TV em tela cheia
    const telaCheia = () => entrarEmTelaCheia()
    document.addEventListener('click', telaCheia)
    return () => {
      document.documentElement.classList.remove('tv')
      document.removeEventListener('click', telaCheia)
    }
  }, [])

  if (token === '')
    return (
      <TelaDoCodigo
        aoAtivar={(novo) => {
          guardarAcesso(novo)
          setGuardado(novo)
        }}
      />
    )
  return (
    <Indicadores
      // outro token, outra tela: a rotação e a consulta recomeçam
      key={token}
      token={token}
      aoDigitarOutroCodigo={() => {
        const { tirarOLinkDoEndereco } = digitarOutroCodigo(tokenDoLink)
        setGuardado(null)
        if (tirarOLinkDoEndereco) void navegar('/tv', { replace: true })
      }}
    />
  )
}

/**
 * Os números, com o token da tela. A consulta se repete a cada 30 segundos também depois da recusa: se a tela for
 * ativada de novo no painel, a TV volta sozinha, sem ninguém tocar.
 */
function Indicadores({ token, aoDigitarOutroCodigo }: { token: string; aoDigitarOutroCodigo: () => void }) {
  const { passo, saindo } = useRotacao()
  const consulta = useQuery({
    queryKey: ['tv', token],
    queryFn: () => buscarIndicadoresTv(token),
    refetchInterval: 30_000,
    refetchIntervalInBackground: true,
    staleTime: 0,
    retry: false,
    // tenta mesmo com o navegador dizendo que está offline: a falha mostra "Sem conexão" no rodapé, com os
    // últimos números na tela; pausada, a consulta deixaria o rodapé dizendo "Atualizado às" sem atualizar
    networkMode: 'always',
  })

  const telaRecusada = consulta.error instanceof ErroApi && consulta.error.status === 401
  if (telaRecusada) {
    return (
      <MensagemDaTv
        titulo={TELA_RECUSADA.titulo}
        texto={TELA_RECUSADA.texto}
        acao={{ rotulo: TELA_RECUSADA.rotulo, aoApertar: aoDigitarOutroCodigo }}
      />
    )
  }
  const dados = consulta.data
  if (!dados) {
    return consulta.isError ? (
      <MensagemDaTv titulo="Sem conexão" texto="A tela tenta de novo sozinha em instantes." />
    ) : (
      <MensagemDaTv titulo="Carregando os indicadores" texto="Só um instante." />
    )
  }

  const visoes = visoesDaTv(dados.npsPorSetor.length)
  const atual = passo % visoes.length
  const visao = visoes[atual]!
  // a mesma escala em todas as partes do "NPS por setor", para as barras serem comparáveis entre elas
  const minimo = dados.npsPorSetor.some((s) => (s.nps ?? 0) < 0) ? -100 : 0

  return (
    <div className="dark fixed inset-0 flex bg-background px-[4rem] py-[3rem] text-foreground">
      <title>TV Wall | FHDOD</title>
      {/* o cabeçalho, as visões e o rodapé à esquerda; o QR Code, parado à direita, fora da troca animada */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between">
          <LogoDaTv altura="h-[4rem]" />
          <div key={passo} className={cn('tv-titulo ml-[2rem] text-right', saindo && 'tv-saindo')}>
            <h1 className="text-[3rem]/[1.2] font-bold">{tituloDaVisao(visao)}</h1>
            <p className="text-[1.75rem] text-muted-foreground">{subtituloDaVisao(visao)}</p>
          </div>
        </header>

        <main
          key={passo}
          className={cn('tv-visao flex min-h-0 flex-1 items-center py-[2rem]', saindo && 'tv-saindo')}
        >
          {visao.tipo === 'geral' && <VisaoGeral mes={dados.mes} />}
          {visao.tipo === 'setores' && (
            <PorSetor setores={setoresDaParte(dados.npsPorSetor, visao.parte)} minimo={minimo} />
          )}
          {visao.tipo === 'destaques' && <Destaques destaques={dados.destaques} />}
        </main>

        <footer className="flex items-center text-[1.75rem] text-muted-foreground">
          {/* qual visão está na tela e quanto falta para a próxima */}
          <ol className="flex flex-1 [&>*+*]:ml-[0.75rem]" aria-label="Visões da tela">
            {visoes.map((v, i) => (
              <li
                key={tituloDaVisao(v)}
                aria-current={i === atual ? 'step' : undefined}
                className="h-[0.5rem] flex-1 overflow-hidden rounded-full bg-card"
              >
                <span className="sr-only">{tituloDaVisao(v)}</span>
                {i === atual && (
                  <span
                    key={passo}
                    className="block h-full origin-left bg-primary"
                    style={{
                      animation: `tv-progresso ${SEGUNDOS_POR_VISAO * 1000 - MS_DA_SAIDA}ms linear both`,
                    }}
                  />
                )}
                {i < atual && <span className="block h-full bg-input" />}
              </li>
            ))}
          </ol>
          <p className={cn('ml-[2rem] flex items-center', consulta.isError && 'text-foreground')}>
            {consulta.isError && <WifiOff aria-hidden className="mr-[0.75rem] size-[2rem]" />}
            {/* num span: no flex dos navegadores antigos das TVs, o espaço entre os dois textos sumia */}
            <span>
              {consulta.isError ? 'Sem conexão. Números das' : 'Atualizado às'}{' '}
              {hora(new Date(consulta.dataUpdatedAt))}
            </span>
          </p>
        </footer>
      </div>
      <QrDaPesquisaGeral />
    </div>
  )
}
