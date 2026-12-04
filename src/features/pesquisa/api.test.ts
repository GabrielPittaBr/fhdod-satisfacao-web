import { beforeAll, describe, expect, it } from 'vitest'
import type { AvaliacaoGravada, RespostaCriada, RespostaCriadaDoSetor } from '@/lib/api/tipos'
import { erroDaApi, json, semConteudo, usarApiFalsa } from '@/test/api-falsa'

// As rotas da pesquisa não têm login: nenhuma usa a sessão do painel. As do token da avaliação levam o token no
// cabeçalho X-Complemento-Token.
const PESQUISA = 'GET /api/v1/publico/setores/pronto-atendimento/pesquisa'
const PESQUISA_GERAL = 'GET /api/v1/publico/pesquisa'
const CRIAR = 'POST /api/v1/publico/setores/pronto-atendimento/respostas'
const ENVIO_GERAL = 'POST /api/v1/publico/respostas'
const GRAVAR = 'PUT /api/v1/publico/respostas/845/itens/11'
const APAGAR = 'DELETE /api/v1/publico/respostas/845/itens/11'
const NOTA = 'PUT /api/v1/publico/respostas/845/nps'
const COMPLEMENTO = 'POST /api/v1/publico/respostas/845/complemento'

const falsa = usarApiFalsa({
  semSessao: [PESQUISA, PESQUISA_GERAL, CRIAR, ENVIO_GERAL, GRAVAR, APAGAR, NOTA, COMPLEMENTO],
})
let api: typeof import('./api')
beforeAll(async () => {
  api = await import('./api')
})

const TOKEN_DA_AVALIACAO = 'kZ3pX9qT2vLm8RwYc4Nf6Hb1Jd7Ks0Ga5Ue3Oi9Py2'
const ABERTA: AvaliacaoGravada = {
  id: 845,
  classificacao: 'BAIXA',
  concluida: false,
  expiraEm: '2026-11-10T14:55:00.000Z',
}

/** Guarda o pedido que chegou à rota, para conferir o cabeçalho e o keepalive, e responde. */
function rota(metodoECaminho: string, resposta: () => Response) {
  const recebido: { pedido?: Request } = {}
  falsa.rotas.set(metodoECaminho, (pedido) => {
    recebido.pedido = pedido
    return resposta()
  })
  return recebido
}

describe('rotas públicas da pesquisa', () => {
  it('abre a pesquisa do setor e a geral, sem a sessão do painel', async () => {
    const recebido = rota(PESQUISA, () =>
      json(200, { data: { setor: { nome: 'Pronto Atendimento', slug: 'pronto-atendimento' } } }),
    )
    const pesquisa = await api.buscarPesquisa('pronto-atendimento')
    expect(pesquisa.setor.nome).toBe('Pronto Atendimento')
    await falsa.conferirChamada(PESQUISA)
    expect(recebido.pedido?.headers.get('Authorization')).toBeNull()
  })

  it('abre a pesquisa geral, com os setores ativos', async () => {
    rota(PESQUISA_GERAL, () =>
      json(200, { data: { setores: [{ nome: 'Raio-X', slug: 'raio-x', descricao: null, perguntas: [] }] } }),
    )
    const pesquisa = await api.buscarPesquisaGeral()
    expect(pesquisa.setores.map(({ slug }) => slug)).toEqual(['raio-x'])
    await falsa.conferirChamada(PESQUISA_GERAL)
  })
})

describe('gravação de cada resposta', () => {
  it('a primeira resposta cria a avaliação, sem a nota, num pedido que sobrevive ao fechar a página', async () => {
    const criada: RespostaCriada = { ...ABERTA, tokenComplemento: TOKEN_DA_AVALIACAO }
    const recebido = rota(CRIAR, () => json(201, { data: criada }))
    const corpo = {
      chaveIdempotencia: '4b7e0c1a-9d2f-4c11-8a35-1f0e6b2d7c90',
      canal: 'WEB' as const,
      dataAtendimento: '2026-11-10',
      turnoId: 1,
      itens: [{ perguntaId: 11, valorNumero: 2, motivo: 'Esperei muito para ser chamado.' }],
    }
    const controle = new AbortController()

    await expect(
      api.enviarResposta('pronto-atendimento', corpo, { sinal: controle.signal }),
    ).resolves.toEqual(criada)
    await falsa.conferirChamada(CRIAR, corpo)
    expect(recebido.pedido?.keepalive).toBe(true)
  })

  it('a pesquisa geral manda a chave dela em cada criação', async () => {
    rota(CRIAR, () => json(201, { data: { ...ABERTA, tokenComplemento: TOKEN_DA_AVALIACAO } }))
    const corpo = {
      chaveIdempotencia: '4b7e0c1a-9d2f-4c11-8a35-1f0e6b2d7c90',
      chaveDaPesquisaGeral: '0c5d8f3e-2b71-4a96-9e08-7d1f4a6c3b25',
      canal: 'WEB' as const,
      dataAtendimento: '2026-11-10',
      turnoId: 1,
      itens: [{ perguntaId: 11, valorNumero: 4 }],
    }
    await api.enviarResposta('pronto-atendimento', corpo, { sinal: new AbortController().signal })
    await falsa.conferirChamada(CRIAR, corpo)
  })

  it('a resposta seguinte vai pelo PUT do item, com o token da avaliação e sem o id da pergunta no corpo', async () => {
    const recebido = rota(GRAVAR, () => json(200, { data: ABERTA }))

    await expect(
      api.gravarResposta(845, TOKEN_DA_AVALIACAO, { perguntaId: 11, valorNumero: 2, motivo: 'Demorou.' }),
    ).resolves.toEqual(ABERTA)
    await falsa.conferirChamada(GRAVAR, { valorNumero: 2, motivo: 'Demorou.' })
    expect(recebido.pedido?.headers.get('X-Complemento-Token')).toBe(TOKEN_DA_AVALIACAO)
    expect(recebido.pedido?.keepalive).toBe(true)
  })

  it('"Pular" numa pergunta respondida apaga a resposta pelo DELETE do item', async () => {
    const recebido = rota(APAGAR, () => json(200, { data: { ...ABERTA, classificacao: 'NORMAL' } }))

    await expect(api.apagarResposta(845, TOKEN_DA_AVALIACAO, 11)).resolves.toMatchObject({
      classificacao: 'NORMAL',
    })
    await falsa.conferirChamada(APAGAR)
    expect(recebido.pedido?.headers.get('X-Complemento-Token')).toBe(TOKEN_DA_AVALIACAO)
  })

  it('a gravação leva o sinal com que a nota a cancela, se ainda estiver a caminho', async () => {
    const recebido = rota(GRAVAR, () => json(200, { data: ABERTA }))
    const controle = new AbortController()

    await api.gravarResposta(
      845,
      TOKEN_DA_AVALIACAO,
      { perguntaId: 11, valorNumero: 4 },
      { sinal: controle.signal },
    )
    expect(recebido.pedido?.signal.aborted).toBe(false)
    controle.abort()
    expect(recebido.pedido?.signal.aborted).toBe(true)
  })

  it('o token vencido chega como o 401 da API, e a avaliação concluída, como o 409', async () => {
    rota(GRAVAR, () => erroDaApi(401, 'NAO_AUTENTICADO', 'O prazo para responder esta avaliação terminou.'))
    await expect(
      api.gravarResposta(845, 'vencido', { perguntaId: 11, valorNumero: 4 }),
    ).rejects.toMatchObject({ status: 401, codigo: 'NAO_AUTENTICADO' })

    rota(APAGAR, () => erroDaApi(409, 'CONFLITO', 'Esta avaliação já foi enviada. Obrigado por responder!'))
    await expect(api.apagarResposta(845, TOKEN_DA_AVALIACAO, 11)).rejects.toMatchObject({
      status: 409,
      codigo: 'CONFLITO',
    })
  })
})

describe('nota de 0 a 10', () => {
  it('conclui a avaliação pelo PUT da nota, com o token dela', async () => {
    const concluida = { ...ABERTA, concluida: true }
    const recebido = rota(NOTA, () => json(200, { data: concluida }))

    await expect(api.gravarNota(845, TOKEN_DA_AVALIACAO, 6)).resolves.toEqual(concluida)
    await falsa.conferirChamada(NOTA, { nps: 6 })
    expect(recebido.pedido?.headers.get('X-Complemento-Token')).toBe(TOKEN_DA_AVALIACAO)
  })

  it('o envio com tudo de uma vez leva a nota, o campo isca e as respostas, com o motivo', async () => {
    const criada: RespostaCriada = {
      id: 845,
      classificacao: 'BAIXA',
      concluida: true,
      tokenComplemento: 'tk',
      expiraEm: '2026-11-10T14:52:00Z',
    }
    const recebido = rota(CRIAR, () => json(201, { data: criada }))
    const corpo = {
      chaveIdempotencia: '4b7e0c1a-9d2f-4c11-8a35-1f0e6b2d7c90',
      canal: 'WEB' as const,
      dataAtendimento: '2026-11-10',
      turnoId: 1,
      itens: [
        { perguntaId: 11, valorNumero: 2, motivo: 'Esperei muito para ser chamado.' },
        { perguntaId: 12, valorNumero: 1 },
      ],
      nps: 6,
      site: '',
    }
    await expect(api.enviarResposta('pronto-atendimento', corpo)).resolves.toEqual(criada)
    await falsa.conferirChamada(CRIAR, corpo)
    expect(recebido.pedido?.headers.get('Content-Type')).toBe('application/json')
  })

  it('na pesquisa geral, a nota vai para todos os setores de uma vez, com a chave da pesquisa geral', async () => {
    const criadas: RespostaCriadaDoSetor[] = [
      {
        slug: 'raio-x',
        id: 846,
        classificacao: 'BAIXA',
        concluida: true,
        tokenComplemento: 'a',
        expiraEm: '2026-11-10T14:52:00Z',
      },
      {
        slug: 'laboratorio',
        id: 847,
        classificacao: 'NORMAL',
        concluida: true,
        tokenComplemento: 'b',
        expiraEm: '2026-11-10T14:52:00Z',
      },
    ]
    rota(ENVIO_GERAL, () => json(201, { data: criadas }))
    const corpo = {
      canal: 'WEB' as const,
      dataAtendimento: '2026-11-10',
      turnoId: 1,
      nps: 8,
      chaveDaPesquisaGeral: '0c5d8f3e-2b71-4a96-9e08-7d1f4a6c3b25',
      site: '',
      setores: [
        { slug: 'raio-x', chaveIdempotencia: '4b7e0c1a-9d2f-4c11-8a35-1f0e6b2d7c90', itens: [] },
        {
          slug: 'laboratorio',
          chaveIdempotencia: '9c1d2e3f-4a5b-4c6d-8e7f-0a1b2c3d4e5f',
          itens: [
            { perguntaId: 21, valorNumero: 5 },
            { perguntaId: 22, valorNumero: 1, motivo: 'O resultado atrasou.' },
          ],
        },
      ],
    }
    await expect(api.enviarRespostasGerais(corpo)).resolves.toEqual(criadas)
    await falsa.conferirChamada(ENVIO_GERAL, corpo)
  })
})

describe('complemento', () => {
  it('manda o comentário com o token da avaliação, numa requisição que sobrevive ao fechar a página', async () => {
    const recebido = rota(COMPLEMENTO, semConteudo)
    const corpo = { comentario: { tipo: 'RECLAMACAO' as const, texto: 'Esperei muito na triagem.' } }

    await expect(api.enviarComplemento(845, TOKEN_DA_AVALIACAO, corpo)).resolves.toBeUndefined()
    await falsa.conferirChamada(COMPLEMENTO, corpo)
    expect(recebido.pedido?.headers.get('X-Complemento-Token')).toBe(TOKEN_DA_AVALIACAO)
    expect(recebido.pedido?.keepalive).toBe(true)
  })

  it('o prazo vencido do complemento chega como o 401 da API', async () => {
    rota(COMPLEMENTO, () =>
      erroDaApi(401, 'NAO_AUTENTICADO', 'O prazo para complementar esta avaliação terminou.'),
    )
    await expect(
      api.enviarComplemento(845, 'vencido', { comentario: { tipo: 'OUTRO', texto: 'x' } }),
    ).rejects.toMatchObject({ status: 401, codigo: 'NAO_AUTENTICADO', requestId: 'R' })
  })
})
