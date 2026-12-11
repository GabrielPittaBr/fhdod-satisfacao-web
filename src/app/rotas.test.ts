import { isValidElement } from 'react'
import { createMemoryRouter, type RouteObject } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { MENU } from '@/components/layout/menu'
import type { Permissao } from '@/lib/api/tipos'
import { PERMISSOES_DOS_PERFIS } from '@/test/permissoes-dos-perfis'
import { rotas } from './rotas'

type Roteador = ReturnType<typeof createMemoryRouter>

let roteador: Roteador | undefined
afterEach(() => roteador?.dispose())

const pronto = (r: Roteador) => r.state.initialized && r.state.navigation.state === 'idle'

/** Abre o endereço num roteador em memória, sem desenhar a tela, e espera os redirecionamentos terminarem. */
async function abrir(endereco: string) {
  const r = createMemoryRouter(rotas, { initialEntries: [endereco] })
  roteador = r
  if (!pronto(r)) {
    await new Promise<void>((resolve) => {
      const parar = r.subscribe(() => {
        if (!pronto(r)) return
        parar()
        resolve()
      })
    })
  }
  return r.state
}

/** A rota da página que abriu (a última do caminho). */
const pagina = (estado: Awaited<ReturnType<typeof abrir>>): RouteObject => estado.matches.at(-1)!.route

/** As permissões que a página pede (`ExigePermissao`), ou `undefined` para a página aberta a qualquer sessão. */
function permissoesDa(rota: RouteObject): Permissao[] | undefined {
  if (!isValidElement<{ permissoes?: Permissao[] }>(rota.element)) return undefined
  return rota.element.props.permissoes
}

describe('rotas da pesquisa', () => {
  it.each([
    ['/avaliar', '/avaliar', {}],
    ['/s/raio-x', '/s/:setor', { setor: 'raio-x' }],
    ['/totem', '/totem', {}],
    ['/totem/raio-x', '/totem/:setor', { setor: 'raio-x' }],
  ])('%s abre a pesquisa dele', async (endereco, caminho, params) => {
    const estado = await abrir(endereco)
    expect(pagina(estado).path).toBe(caminho)
    expect(estado.matches.at(-1)!.params).toEqual(params)
  })
})

describe('rotas do painel', () => {
  it.each([
    ['/painel/setores', 'setores', ['setores:gerenciar']],
    ['/painel/perguntas', 'perguntas', ['perguntas:gerenciar']],
    ['/painel/categorias', 'categorias', ['categorias:gerenciar']],
    ['/painel/turnos', 'turnos', ['turnos:gerenciar']],
    ['/painel/configuracoes', 'configuracoes', ['configuracoes:gerenciar']],
  ])('%s abre a página própria, só para quem tem a permissão', async (endereco, caminho, permissoes) => {
    const estado = await abrir(endereco)
    expect(estado.location.pathname).toBe(endereco)
    expect(pagina(estado).path).toBe(caminho)
    expect(permissoesDa(pagina(estado))).toEqual(permissoes)
  })

  it('/painel/configuracoes só abre para o Super Admin', async () => {
    const pedidas = permissoesDa(pagina(await abrir('/painel/configuracoes')))!
    const quemAbre = Object.entries(PERMISSOES_DOS_PERFIS).filter(([, permissoes]) =>
      pedidas.some((p) => permissoes.includes(p)),
    )
    expect(quemAbre.map(([perfil]) => perfil)).toEqual(['SUPER_ADMIN'])
  })

  it('/painel/cadastros, o endereço antigo, leva a /painel/categorias e sai do histórico', async () => {
    const estado = await abrir('/painel/cadastros')
    expect(estado.location.pathname).toBe('/painel/categorias')
    expect(estado.historyAction).toBe('REPLACE')
    expect(pagina(estado).path).toBe('categorias')
    expect(permissoesDa(pagina(estado))).toEqual(['categorias:gerenciar'])
  })

  it('/painel/setores/:id/perguntas, o endereço antigo, leva às perguntas com o setor escolhido', async () => {
    const estado = await abrir('/painel/setores/7/perguntas')
    expect(estado.location.pathname).toBe('/painel/perguntas')
    expect(estado.location.search).toBe('?setor=7')
    expect(estado.historyAction).toBe('REPLACE')
    expect(pagina(estado).path).toBe('perguntas')
    expect(permissoesDa(pagina(estado))).toEqual(['perguntas:gerenciar'])
  })

  it('/painel/perguntas?setor= abre a página das perguntas com o setor no endereço', async () => {
    const estado = await abrir('/painel/perguntas?setor=3')
    expect(estado.location.search).toBe('?setor=3')
    expect(pagina(estado).path).toBe('perguntas')
  })

  it.each(MENU.flatMap((grupo) => grupo.itens).map((item) => [item.rotulo, item] as const))(
    'o item "%s" do menu abre uma página do painel com as mesmas permissões',
    async (_, item) => {
      const estado = await abrir(item.para)
      expect(estado.location.pathname).toBe(item.para)
      expect(pagina(estado).path).not.toBe('*')
      expect(estado.matches.some((m) => m.route.path === '/painel')).toBe(true)
      expect(permissoesDa(pagina(estado))).toEqual(item.permissoes)
    },
  )

  it('um endereço que não existe no painel continua na página de não encontrada', async () => {
    const estado = await abrir('/painel/nao-existe')
    expect(pagina(estado).path).toBe('*')
  })
})
