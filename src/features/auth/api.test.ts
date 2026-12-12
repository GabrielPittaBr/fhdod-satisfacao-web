import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErroApi } from '@/lib/api/erro'
import type { Sessao } from '@/lib/api/tipos'
import { queryClient } from '@/lib/query-client'
import { useSessao } from '@/stores/sessao'

// O cliente da API guarda o fetch e a origem da página ao ser criado: os dois são trocados antes de importar.
type Rota = (pedido: Request) => Response | Promise<Response>
const rotas = new Map<string, Rota>()
const pedidos: Request[] = []
const fetchFalso = vi.fn(async (pedido: Request) => {
  pedidos.push(pedido)
  const caminho = `${pedido.method} ${new URL(pedido.url).pathname}`
  const rota = rotas.get(caminho)
  if (!rota) throw new Error(`rota não prevista no teste: ${caminho}`)
  return rota(pedido)
})

let auth: typeof import('./api')
let cliente: typeof import('@/lib/api/cliente')
beforeAll(async () => {
  vi.stubGlobal('location', { origin: 'http://site.teste' })
  vi.stubGlobal('fetch', fetchFalso)
  auth = await import('./api')
  cliente = await import('@/lib/api/cliente')
})
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => {
  rotas.clear()
  pedidos.length = 0
  useSessao.setState({ token: null, sessao: null })
  queryClient.clear()
})

const json = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
const naoAutenticado = () =>
  json(401, {
    erro: { codigo: 'NAO_AUTENTICADO', mensagem: 'Sua sessão terminou.', detalhes: [], requestId: 'R' },
  })
const semConteudo = () => new Response(null, { status: 204 })

const SESSAO: Sessao = {
  usuario: {
    id: 7,
    nome: 'Renata Lima',
    email: 'renata@exemplo.com.br',
    perfil: 'OUVIDORIA',
    trocarSenha: false,
  },
  permissoes: ['dashboard:ver', 'contatos:ver'],
  setores: [],
  todosSetores: true,
}
const bearer = (pedido: Request) => pedido.headers.get('Authorization')
const chamadasA = (caminho: string) => pedidos.filter((p) => new URL(p.url).pathname === caminho)

/** Uma chamada do painel à API (aqui, o /auth/me), que só aceita o token pedido. */
const ROTA = 'GET /api/v1/auth/me'
const rotaQueAceita = (token: string) => (pedido: Request) =>
  bearer(pedido) === `Bearer ${token}` ? json(200, { data: SESSAO }) : naoAutenticado()
const chamarMe = () => auth.pedirComToken((headers) => cliente.api.GET('/api/v1/auth/me', { headers }))

describe('login e sessão', () => {
  it('entra com e-mail e senha e guarda o token e a sessão do /auth/me só em memória', async () => {
    rotas.set('POST /api/v1/auth/login', () => json(200, { data: { tokenAcesso: 'acesso-1' } }))
    rotas.set('GET /api/v1/auth/me', (p) =>
      bearer(p) === 'Bearer acesso-1' ? json(200, { data: SESSAO }) : naoAutenticado(),
    )

    await expect(auth.entrar('renata@exemplo.com.br', 'senha-de-teste-1')).resolves.toEqual(SESSAO)
    expect(await chamadasA('/api/v1/auth/login')[0]!.json()).toEqual({
      email: 'renata@exemplo.com.br',
      senha: 'senha-de-teste-1',
    })
    expect(useSessao.getState()).toMatchObject({ token: 'acesso-1', sessao: SESSAO })
  })

  it('e-mail ou senha errados chegam como o 401 da API, sem tentar renovar', async () => {
    rotas.set('POST /api/v1/auth/login', () =>
      json(401, {
        erro: {
          codigo: 'NAO_AUTENTICADO',
          mensagem: 'E-mail ou senha incorretos.',
          detalhes: [],
          requestId: 'R',
        },
      }),
    )
    await expect(auth.entrar('x@exemplo.com.br', 'errada')).rejects.toMatchObject({
      status: 401,
      message: 'E-mail ou senha incorretos.',
    })
    expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(0)
  })

  it('ao recarregar, a sessão volta pelo cookie de refresh', async () => {
    rotas.set('POST /api/v1/auth/refresh', () => json(200, { data: { tokenAcesso: 'acesso-2' } }))
    rotas.set('GET /api/v1/auth/me', () => json(200, { data: SESSAO }))
    await expect(auth.recuperarSessao()).resolves.toEqual(SESSAO)
    expect(useSessao.getState().token).toBe('acesso-2')
    expect(bearer(chamadasA('/api/v1/auth/me')[0]!)).toBe('Bearer acesso-2')
  })

  it('sem cookie válido, não há sessão para recuperar', async () => {
    rotas.set('POST /api/v1/auth/refresh', naoAutenticado)
    await expect(auth.recuperarSessao()).resolves.toBeNull()
  })
})

describe('entrada de demonstração', () => {
  const CONTAS = [
    { perfil: 'SUPER_ADMIN', nome: 'Paulo Klein', email: 'admin@fhdod.example', setores: [] },
    {
      perfil: 'VISUALIZADOR',
      nome: 'Diego Fontana',
      email: 'diego@fhdod.example',
      setores: [{ id: 3, nome: 'Raio-X' }],
    },
  ]

  it('lista as contas que a API devolve, sem sessão', async () => {
    rotas.set('GET /api/v1/auth/demonstracao', () => json(200, { data: CONTAS }))

    await expect(auth.buscarContasDeDemonstracao()).resolves.toEqual(CONTAS)
    expect(bearer(chamadasA('/api/v1/auth/demonstracao')[0]!)).toBeNull()
  })

  it('sem a entrada ligada na API (404), não há contas, e o login fica só com o formulário', async () => {
    rotas.set('GET /api/v1/auth/demonstracao', () =>
      json(404, {
        erro: {
          codigo: 'NAO_ENCONTRADO',
          mensagem: 'A entrada de demonstração não está ligada neste servidor.',
          detalhes: [],
          requestId: 'R',
        },
      }),
    )

    await expect(auth.buscarContasDeDemonstracao()).resolves.toBeNull()
  })

  it('outro erro da lista chega à tela como o erro da API', async () => {
    rotas.set('GET /api/v1/auth/demonstracao', () =>
      json(500, {
        erro: { codigo: 'ERRO_INTERNO', mensagem: 'Erro inesperado.', detalhes: [], requestId: 'R' },
      }),
    )

    await expect(auth.buscarContasDeDemonstracao()).rejects.toMatchObject({ status: 500 })
  })

  it('entra no perfil escolhido sem a senha e guarda o token e a sessão do /auth/me só em memória', async () => {
    rotas.set('POST /api/v1/auth/demonstracao', () => json(200, { data: { tokenAcesso: 'acesso-1' } }))
    rotas.set('GET /api/v1/auth/me', rotaQueAceita('acesso-1'))

    await expect(auth.entrarNaDemonstracao('OUVIDORIA')).resolves.toEqual(SESSAO)
    expect(await chamadasA('/api/v1/auth/demonstracao')[0]!.json()).toEqual({ perfil: 'OUVIDORIA' })
    expect(useSessao.getState()).toMatchObject({ token: 'acesso-1', sessao: SESSAO })
  })

  it('a conta indisponível chega como o 404 da API, sem sessão', async () => {
    rotas.set('POST /api/v1/auth/demonstracao', () =>
      json(404, {
        erro: {
          codigo: 'NAO_ENCONTRADO',
          mensagem: 'A conta de demonstração deste perfil não está disponível.',
          detalhes: [],
          requestId: 'R',
        },
      }),
    )

    await expect(auth.entrarNaDemonstracao('GESTOR')).rejects.toMatchObject({
      status: 404,
      message: 'A conta de demonstração deste perfil não está disponível.',
    })
    expect(useSessao.getState().sessao).toBeNull()
  })
})

describe('token em cada chamada do painel', () => {
  beforeEach(() => useSessao.setState({ token: 'acesso-velho', sessao: SESSAO }))

  it('manda o token no cabeçalho Authorization', async () => {
    rotas.set(ROTA, rotaQueAceita('acesso-velho'))
    await chamarMe()
    expect(bearer(pedidos[0]!)).toBe('Bearer acesso-velho')
  })

  it('num 401, renova uma vez e repete a chamada com o token novo', async () => {
    rotas.set(ROTA, rotaQueAceita('acesso-novo'))
    rotas.set('POST /api/v1/auth/refresh', () => json(200, { data: { tokenAcesso: 'acesso-novo' } }))
    await expect(chamarMe()).resolves.toEqual({ data: SESSAO })
    expect(chamadasA('/api/v1/auth/me').map(bearer)).toEqual(['Bearer acesso-velho', 'Bearer acesso-novo'])
    expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(1)
    expect(useSessao.getState().token).toBe('acesso-novo')
  })

  it('várias chamadas com 401 ao mesmo tempo dividem uma renovação só', async () => {
    rotas.set(ROTA, rotaQueAceita('acesso-novo'))
    let liberar = () => {}
    rotas.set(
      'POST /api/v1/auth/refresh',
      () =>
        new Promise<Response>(
          (r) => (liberar = () => r(json(200, { data: { tokenAcesso: 'acesso-novo' } }))),
        ),
    )
    const tres = Promise.all([chamarMe(), chamarMe(), chamarMe()])
    await vi.waitFor(() => expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(1))
    liberar()
    await tres
    // o refresh é trocado a cada uso: uma segunda renovação iria com o cookie velho e derrubaria a sessão
    expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(1)
    expect(chamadasA('/api/v1/auth/me')).toHaveLength(6)
  })

  it('se a renovação falha, a sessão acaba nesta aba, com o que estava carregado', async () => {
    queryClient.setQueryData(['respostas'], ['dados de quem saiu'])
    rotas.set(ROTA, naoAutenticado)
    rotas.set('POST /api/v1/auth/refresh', naoAutenticado)
    await expect(chamarMe()).rejects.toBeInstanceOf(ErroApi)
    expect(useSessao.getState()).toMatchObject({ token: null, sessao: null })
    expect(queryClient.getQueryData(['respostas'])).toBeUndefined()
  })

  it('se a chamada repetida também leva 401, não renova de novo e a sessão acaba', async () => {
    rotas.set(ROTA, naoAutenticado)
    rotas.set('POST /api/v1/auth/refresh', () => json(200, { data: { tokenAcesso: 'acesso-novo' } }))
    await expect(chamarMe()).rejects.toMatchObject({ status: 401 })
    expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(1)
    expect(useSessao.getState().sessao).toBeNull()
  })

  it('outros erros passam direto, sem renovar', async () => {
    rotas.set(ROTA, () =>
      json(403, {
        erro: {
          codigo: 'SEM_PERMISSAO',
          mensagem: 'Você não tem permissão para isso.',
          detalhes: [],
          requestId: 'R',
        },
      }),
    )
    await expect(chamarMe()).rejects.toMatchObject({ status: 403 })
    expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(0)
    expect(useSessao.getState().sessao).toEqual(SESSAO)
  })

  it('o download de um arquivo também renova num 401 e chega com o nome que a API deu', async () => {
    const PLANILHA = '/api/v1/exportacoes/resumo.xlsx'
    rotas.set(`GET ${PLANILHA}`, (pedido) =>
      bearer(pedido) === 'Bearer acesso-novo'
        ? new Response('planilha', {
            headers: { 'Content-Disposition': 'attachment; filename="resumo.xlsx"' },
          })
        : naoAutenticado(),
    )
    rotas.set('POST /api/v1/auth/refresh', () => json(200, { data: { tokenAcesso: 'acesso-novo' } }))
    const query = { inicio: '2026-11-01', fim: '2026-11-30', base: 'ATENDIMENTO' } as const
    const arquivo = await auth.pedirArquivoComToken(
      (headers) => cliente.api.GET(PLANILHA, { params: { query }, headers, parseAs: 'blob' }),
      'padrao.xlsx',
    )
    expect(arquivo.nome).toBe('resumo.xlsx')
    expect(await arquivo.conteudo.text()).toBe('planilha')
    expect(chamadasA(PLANILHA).map(bearer)).toEqual(['Bearer acesso-velho', 'Bearer acesso-novo'])
  })
})

describe('saída e troca de senha', () => {
  beforeEach(() => useSessao.setState({ token: 'acesso-1', sessao: SESSAO }))

  it('sair avisa a API com o token e esquece a sessão e os dados carregados', async () => {
    queryClient.setQueryData(['contatos'], ['telefones'])
    rotas.set('POST /api/v1/auth/logout', semConteudo)
    await auth.sair()
    expect(bearer(chamadasA('/api/v1/auth/logout')[0]!)).toBe('Bearer acesso-1')
    expect(useSessao.getState()).toMatchObject({ token: null, sessao: null })
    expect(queryClient.getQueryData(['contatos'])).toBeUndefined()
  })

  it('sair sem rede também encerra a sessão nesta aba', async () => {
    rotas.set('POST /api/v1/auth/logout', () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(auth.sair()).resolves.toBeUndefined()
    expect(useSessao.getState().sessao).toBeNull()
  })

  it('no primeiro acesso, troca sem a senha atual: o corpo vai só com a nova senha', async () => {
    useSessao.setState({ sessao: { ...SESSAO, usuario: { ...SESSAO.usuario, trocarSenha: true } } })
    rotas.set('PATCH /api/v1/auth/senha', (p) =>
      bearer(p) === 'Bearer acesso-1' ? semConteudo() : naoAutenticado(),
    )
    rotas.set('GET /api/v1/auth/me', () => json(200, { data: SESSAO }))
    await auth.trocarSenha({ novaSenha: 'senha-nova-de-teste-2' })
    expect(await chamadasA('/api/v1/auth/senha')[0]!.json()).toStrictEqual({
      novaSenha: 'senha-nova-de-teste-2',
    })
    expect(useSessao.getState().sessao?.usuario.trocarSenha).toBe(false)
  })

  it('a troca pelo menu continua indo com a senha atual', async () => {
    rotas.set('PATCH /api/v1/auth/senha', semConteudo)
    rotas.set('GET /api/v1/auth/me', () => json(200, { data: SESSAO }))
    await auth.trocarSenha({ senhaAtual: 'senha-atual-1', novaSenha: 'senha-nova-de-teste-2' })
    expect(await chamadasA('/api/v1/auth/senha')[0]!.json()).toStrictEqual({
      senhaAtual: 'senha-atual-1',
      novaSenha: 'senha-nova-de-teste-2',
    })
  })

  it('a nova senha igual à provisória volta da API no campo da nova senha', async () => {
    useSessao.setState({ sessao: { ...SESSAO, usuario: { ...SESSAO.usuario, trocarSenha: true } } })
    const detalhe = { campo: 'novaSenha', mensagem: 'A nova senha precisa ser diferente da provisória.' }
    rotas.set('PATCH /api/v1/auth/senha', () =>
      json(400, {
        erro: { codigo: 'VALIDACAO', mensagem: 'Dados inválidos', detalhes: [detalhe], requestId: 'R' },
      }),
    )
    await expect(auth.trocarSenha({ novaSenha: 'provisoria-de-teste-1' })).rejects.toMatchObject({
      status: 400,
      detalhes: [detalhe],
    })
    expect(useSessao.getState().sessao?.usuario.trocarSenha).toBe(true)
  })

  it('se a sessão da senha provisória já acabou, a troca encerra a sessão nesta aba, como qualquer sessão que acaba', async () => {
    useSessao.setState({ sessao: { ...SESSAO, usuario: { ...SESSAO.usuario, trocarSenha: true } } })
    rotas.set('PATCH /api/v1/auth/senha', naoAutenticado)
    rotas.set('POST /api/v1/auth/refresh', naoAutenticado)
    await expect(auth.trocarSenha({ novaSenha: 'senha-nova-de-teste-2' })).rejects.toMatchObject({
      status: 401,
    })
    expect(chamadasA('/api/v1/auth/refresh')).toHaveLength(1)
    expect(useSessao.getState()).toMatchObject({ token: null, sessao: null })
  })
})

describe('convite', () => {
  // token e código de mentira, só para o teste
  const CONVITE = { token: 'tokendeteste123', codigoDeAcesso: '048213' }
  const CONFERIDO = { nome: 'Ana Souza', email: 'ana@exemplo.com.br', expiraEm: '2026-12-13T21:40:00.000Z' }
  const erro = (status: number, codigo: string, mensagem: string, detalhes: unknown[] = []) =>
    json(status, { erro: { codigo, mensagem, detalhes, requestId: 'R' } })

  it('confere o código sem o token do painel e devolve o nome e o e-mail', async () => {
    useSessao.setState({ token: 'de-outra-pessoa', sessao: SESSAO })
    rotas.set('POST /api/v1/auth/convite/conferir', () => json(200, { data: CONFERIDO }))

    await expect(auth.conferirConvite(CONVITE.token, CONVITE.codigoDeAcesso)).resolves.toEqual(CONFERIDO)
    const [pedido] = chamadasA('/api/v1/auth/convite/conferir')
    expect(bearer(pedido!)).toBeNull()
    expect(await pedido!.json()).toEqual(CONVITE)
  })

  it('o código errado, o convite que não vale e o limite chegam com a mensagem e os detalhes da API', async () => {
    rotas.set('POST /api/v1/auth/convite/conferir', () =>
      erro(400, 'VALIDACAO', 'Dados inválidos.', [
        { campo: 'codigoDeAcesso', mensagem: 'Código incorreto. Restam 3 tentativas.' },
      ]),
    )
    await expect(auth.conferirConvite(CONVITE.token, '000000')).rejects.toMatchObject({
      status: 400,
      detalhes: [{ campo: 'codigoDeAcesso', mensagem: 'Código incorreto. Restam 3 tentativas.' }],
    })

    rotas.set('POST /api/v1/auth/convite/conferir', () =>
      erro(404, 'NAO_ENCONTRADO', 'Este convite não vale mais. Peça outro a quem enviou.'),
    )
    await expect(auth.conferirConvite(CONVITE.token, '000000')).rejects.toMatchObject({ status: 404 })

    rotas.set('POST /api/v1/auth/convite/conferir', () =>
      erro(429, 'LIMITE_ATINGIDO', 'Muitas tentativas. Espere 15 minutos e tente de novo.'),
    )
    await expect(auth.conferirConvite(CONVITE.token, '000000')).rejects.toMatchObject({ status: 429 })
  })

  it('aceita, entra e esquece a sessão e o cache que estavam abertos nesta aba', async () => {
    useSessao.setState({
      token: 'de-outra-pessoa',
      sessao: { ...SESSAO, usuario: { ...SESSAO.usuario, id: 1 } },
    })
    queryClient.setQueryData(['usuarios'], ['dado de quem estava antes'])
    rotas.set('POST /api/v1/auth/convite/aceitar', () => json(200, { data: { tokenAcesso: 'acesso-ana' } }))
    rotas.set('GET /api/v1/auth/me', rotaQueAceita('acesso-ana'))

    await auth.aceitarConvite({ ...CONVITE, novaSenha: 'senha-de-teste-1' })

    const [pedido] = chamadasA('/api/v1/auth/convite/aceitar')
    expect(bearer(pedido!)).toBeNull()
    expect(await pedido!.json()).toEqual({ ...CONVITE, novaSenha: 'senha-de-teste-1' })
    expect(useSessao.getState()).toMatchObject({ token: 'acesso-ana', sessao: SESSAO })
    expect(queryClient.getQueryData(['usuarios'])).toBeUndefined()
  })

  it('a senha fora da regra chega no campo e nada muda na sessão', async () => {
    useSessao.setState({ token: 'de-outra-pessoa', sessao: SESSAO })
    rotas.set('POST /api/v1/auth/convite/aceitar', () =>
      erro(400, 'VALIDACAO', 'Dados inválidos.', [
        { campo: 'novaSenha', mensagem: 'A senha precisa ter pelo menos 10 caracteres.' },
      ]),
    )
    await expect(auth.aceitarConvite({ ...CONVITE, novaSenha: 'curta' })).rejects.toBeInstanceOf(ErroApi)
    expect(useSessao.getState()).toMatchObject({ token: 'de-outra-pessoa', sessao: SESSAO })
  })

  it('se o /auth/me falhar depois do aceite, não acusa erro: o painel recupera a sessão pelo cookie', async () => {
    rotas.set('POST /api/v1/auth/convite/aceitar', () => json(200, { data: { tokenAcesso: 'acesso-ana' } }))
    rotas.set('GET /api/v1/auth/me', () => erro(500, 'ERRO_INTERNO', 'Erro interno.'))
    await expect(auth.aceitarConvite({ ...CONVITE, novaSenha: 'senha-de-teste-1' })).resolves.toBeUndefined()
    expect(useSessao.getState()).toMatchObject({ token: null, sessao: null })
  })
})
