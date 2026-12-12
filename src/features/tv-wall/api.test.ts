import { beforeAll, describe, expect, it } from 'vitest'
import type { IndicadoresTv, TelaTv } from '@/lib/api/tipos'
import { useSessao } from '@/stores/sessao'
import { erroDaApi, json, semConteudo, TOKEN, usarApiFalsa } from '@/test/api-falsa'

const INDICADORES = 'GET /api/v1/tv/indicadores'
const ATIVACAO = 'POST /api/v1/tv/ativacao'
const falsa = usarApiFalsa({ semSessao: [INDICADORES, ATIVACAO] })
let tv: typeof import('./api')
beforeAll(async () => {
  tv = await import('./api')
})

const TOKEN_DA_TELA = 'jIWDi92T12y8w3ZdkfQFXBxKOtO28BLzEKAK84UyMNs'
const RECEPCAO: TelaTv = {
  id: 3,
  nome: 'Recepção principal',
  ativa: true,
  ultimoAcessoEm: null,
  codigoExpiraEm: '2026-11-24T15:52:40.511Z',
}
// código de mentira, só para o teste, com o zero da esquerda que não pode se perder
const CODIGO = { codigoDeAcesso: '048213', expiraEm: '2026-11-24T15:52:40.511Z' }
const NUMEROS: IndicadoresTv = {
  tela: 'Recepção principal',
  geradoEm: '2026-11-25T15:00:00.000Z',
  mes: { nps: 42, total: 134, promotores: 78, neutros: 34, detratores: 22, mediaEscala: 4.3 },
  npsPorSetor: [{ setor: 'Pediatria', nps: 71, total: 28 }],
  evolucao: [{ periodo: '2026-11-23', nps: 40, total: 12 }],
  destaques: [{ setor: 'Pediatria', categoria: 'Enfermagem', media: 4.8, percentual45: 96 }],
}

/** Como a API: só o token de uma tela ativa abre os números. */
const indicadores = (pedido: Request) =>
  pedido.headers.get('X-Tv-Token') === TOKEN_DA_TELA
    ? json(200, { data: NUMEROS })
    : erroDaApi(401, 'NAO_AUTENTICADO', 'Esta tela não está ativa.')

describe('tela da TV na API', () => {
  it('busca os números com o token do link no X-Tv-Token, sem a sessão do painel', async () => {
    let autorizacao: string | null = 'não conferida'
    falsa.rotas.set(INDICADORES, (pedido) => {
      autorizacao = pedido.headers.get('Authorization')
      return indicadores(pedido)
    })
    await expect(tv.buscarIndicadoresTv(TOKEN_DA_TELA)).resolves.toEqual(NUMEROS)
    await falsa.conferirChamada(INDICADORES)
    expect(autorizacao).toBeNull()
  })

  it('o token de uma tela desativada chega como 401, sem renovar nem encerrar a sessão do painel', async () => {
    falsa.rotas.set(INDICADORES, indicadores)
    await expect(tv.buscarIndicadoresTv('token-de-tela-desativada')).rejects.toMatchObject({
      status: 401,
      codigo: 'NAO_AUTENTICADO',
      message: 'Esta tela não está ativa.',
    })
    // uma chamada só: nenhum POST /auth/refresh
    await falsa.conferirChamada(INDICADORES)
    expect(useSessao.getState().token).toBe(TOKEN)
  })
})

describe('ativação da TV pelo código', () => {
  it('manda só os 6 números, sem a sessão do painel, e devolve o token novo da tela', async () => {
    let autorizacao: string | null = 'não conferida'
    falsa.rotas.set(ATIVACAO, (pedido) => {
      autorizacao = pedido.headers.get('Authorization')
      return json(200, { data: { token: TOKEN_DA_TELA } })
    })
    await expect(tv.ativarTela('048213')).resolves.toEqual({ token: TOKEN_DA_TELA })
    await falsa.conferirChamada(ATIVACAO, { codigoDeAcesso: '048213' })
    expect(autorizacao).toBeNull()
  })

  it('o código errado ou vencido chega como 404, com a mensagem da API e sem renovar a sessão', async () => {
    falsa.rotas.set(ATIVACAO, () =>
      erroDaApi(404, 'NAO_ENCONTRADO', 'Código errado ou vencido. Confira os números ou peça outro código.'),
    )
    await expect(tv.ativarTela('111111')).rejects.toMatchObject({
      status: 404,
      codigo: 'NAO_ENCONTRADO',
      message: 'Código errado ou vencido. Confira os números ou peça outro código.',
    })
    await falsa.conferirChamada(ATIVACAO, { codigoDeAcesso: '111111' })
    expect(useSessao.getState().token).toBe(TOKEN)
  })

  it('o limite de códigos errados chega como 429', async () => {
    falsa.rotas.set(ATIVACAO, () =>
      erroDaApi(
        429,
        'LIMITE_ATINGIDO',
        'Muitos códigos errados. Espere 15 minutos e digite o código de novo.',
      ),
    )
    await expect(tv.ativarTela('222222')).rejects.toMatchObject({ status: 429, codigo: 'LIMITE_ATINGIDO' })
  })
})

describe('gestão das telas na API', () => {
  it('lista as telas com o token da sessão', async () => {
    falsa.rotas.set('GET /api/v1/tv-telas', () => json(200, { data: [RECEPCAO] }))
    await expect(tv.listarTelas()).resolves.toEqual([RECEPCAO])
    await falsa.conferirChamada('GET /api/v1/tv-telas')
  })

  it('cria a tela pelo nome e devolve o código e o token do link, que só vêm nesta resposta', async () => {
    falsa.rotas.set('POST /api/v1/tv-telas', () =>
      json(201, { data: { tela: RECEPCAO, token: TOKEN_DA_TELA, codigo: CODIGO } }),
    )
    await expect(tv.criarTela('Recepção principal')).resolves.toEqual({
      tela: RECEPCAO,
      token: TOKEN_DA_TELA,
      codigo: CODIGO,
    })
    await falsa.conferirChamada('POST /api/v1/tv-telas', { nome: 'Recepção principal' })
  })

  it('o nome recusado chega com o campo e a mensagem da API', async () => {
    const detalhes = [{ campo: 'nome', mensagem: 'Informe onde a tela fica' }]
    falsa.rotas.set('POST /api/v1/tv-telas', () => erroDaApi(400, 'VALIDACAO', 'Dados inválidos', detalhes))
    await expect(tv.criarTela(' ')).rejects.toMatchObject({ status: 400, codigo: 'VALIDACAO', detalhes })
  })

  it('gera outro código para a tela pelo ID, com a sessão e sem corpo', async () => {
    falsa.rotas.set('POST /api/v1/tv-telas/3/codigo', () => json(200, { data: { codigo: CODIGO } }))
    await expect(tv.gerarCodigo(3)).resolves.toEqual({ codigo: CODIGO })
    await falsa.conferirChamada('POST /api/v1/tv-telas/3/codigo')
  })

  it('a tela desativada não ganha código: chega o 409 com a explicação da API', async () => {
    falsa.rotas.set('POST /api/v1/tv-telas/3/codigo', () =>
      erroDaApi(409, 'CONFLITO', 'Esta tela está desativada. Ative a tela antes de gerar um código.'),
    )
    await expect(tv.gerarCodigo(3)).rejects.toMatchObject({
      status: 409,
      codigo: 'CONFLITO',
      message: 'Esta tela está desativada. Ative a tela antes de gerar um código.',
    })
  })

  it('desativa e ativa de novo com o 204 da API', async () => {
    falsa.rotas.set('PATCH /api/v1/tv-telas/3/status', semConteudo)
    await expect(tv.alterarStatusTela(3, false)).resolves.toBeUndefined()
    await falsa.conferirChamada('PATCH /api/v1/tv-telas/3/status', { ativa: false })
  })

  it('exclui a tela pelo ID, com o 204 da API e sem corpo', async () => {
    falsa.rotas.set('DELETE /api/v1/tv-telas/3', semConteudo)
    await expect(tv.excluirTela(3)).resolves.toBeUndefined()
    await falsa.conferirChamada('DELETE /api/v1/tv-telas/3')
  })

  it('a tela que já foi excluída chega com o 404 e a mensagem da API', async () => {
    falsa.rotas.set('DELETE /api/v1/tv-telas/3', () =>
      erroDaApi(404, 'NAO_ENCONTRADO', 'Tela não encontrada.'),
    )
    await expect(tv.excluirTela(3)).rejects.toMatchObject({
      status: 404,
      codigo: 'NAO_ENCONTRADO',
      message: 'Tela não encontrada.',
    })
  })
})
