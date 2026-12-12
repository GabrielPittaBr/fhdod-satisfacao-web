import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CHAVE_DO_ACESSO, TELA_RECUSADA } from '../acesso'
import { MensagemDaTv } from '../components/MensagemDaTv'
import TvPage from './TvPage'

// tokens de mentira, só para o teste
const GUARDADO = 'token-guardado-na-tv'
const DO_LINK = 'token-do-link-antigo'

afterEach(() => vi.unstubAllGlobals())

/** Um navegador de mentira, com o `localStorage` que a TV lê ao abrir. */
function comAcessoGuardado(token: string | null) {
  const dados = new Map<string, string>(token ? [[CHAVE_DO_ACESSO, token]] : [])
  vi.stubGlobal('window', {
    location: { origin: 'https://fhdod.org.br' },
    localStorage: {
      getItem: (chave: string) => dados.get(chave) ?? null,
      setItem: (chave: string, valor: string) => void dados.set(chave, valor),
      removeItem: (chave: string) => void dados.delete(chave),
    },
  })
  return dados
}

/** Abre /tv (com o que vier depois do #) e diz o que a TV desenhou e qual token ela pediu à API. */
function abrir(endereco: string) {
  const cliente = new QueryClient()
  const html = renderToStaticMarkup(
    <QueryClientProvider client={cliente}>
      <MemoryRouter initialEntries={[endereco]}>
        <TvPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  const tokens = cliente
    .getQueryCache()
    .findAll({ queryKey: ['tv'] })
    .map((consulta) => consulta.queryKey[1])
  return { html, tokens }
}

describe('a TV em /tv', () => {
  it('sem token no endereço e sem acesso guardado, mostra a tela do código, e não "Esta tela não está ativa"', () => {
    comAcessoGuardado(null)
    const { html, tokens } = abrir('/tv')
    expect(html).toContain('Digite o código de 6 números')
    expect(html).toContain('em Telas de TV')
    expect(html).not.toContain('Esta tela não está ativa')
    expect(tokens).toEqual([])
  })

  it('com o acesso guardado, abre os números direto, sem pedir o código de novo', () => {
    comAcessoGuardado(GUARDADO)
    const { html, tokens } = abrir('/tv')
    expect(html).not.toContain('Digite o código')
    expect(html).toContain('Carregando os indicadores')
    expect(tokens).toEqual([GUARDADO])
  })

  it('o link /tv#<token> abre como antes e vale mais que o acesso guardado, sem apagá-lo', () => {
    const guardados = comAcessoGuardado(GUARDADO)
    const { tokens } = abrir(`/tv#${DO_LINK}`)
    expect(tokens).toEqual([DO_LINK])
    expect(guardados.get(CHAVE_DO_ACESSO)).toBe(GUARDADO)
  })

  it('o link abre também numa TV sem nada guardado', () => {
    comAcessoGuardado(null)
    expect(abrir(`/tv#${DO_LINK}`).tokens).toEqual([DO_LINK])
  })

  it('o navegador que não deixa usar o localStorage não quebra a TV: ela mostra a tela do código', () => {
    vi.stubGlobal('window', {
      location: { origin: 'https://fhdod.org.br' },
      get localStorage(): Storage {
        throw new Error('SecurityError')
      },
    })
    expect(abrir('/tv').html).toContain('Digite o código de 6 números')
  })

  it('o token nunca aparece na tela', () => {
    comAcessoGuardado(GUARDADO)
    expect(abrir('/tv').html).not.toContain(GUARDADO)
    expect(abrir(`/tv#${DO_LINK}`).html).not.toContain(DO_LINK)
  })
})

describe('a tela recusada pela API', () => {
  it('diz o motivo provável e tem o botão "Digitar outro código"', () => {
    const html = renderToStaticMarkup(
      <MensagemDaTv
        titulo={TELA_RECUSADA.titulo}
        texto={TELA_RECUSADA.texto}
        acao={{ rotulo: TELA_RECUSADA.rotulo, aoApertar: () => undefined }}
      />,
    )
    expect(html).toContain('Esta tela não está ativa')
    expect(html).toContain('desativada ou excluída no painel, ou outra TV passou a usá-la com um código novo')
    expect(html).toContain('volta sozinha se a tela for ativada de novo')
    expect(html).toMatch(/<button[^>]*>Digitar outro código<\/button>/)
  })
})
