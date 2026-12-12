import { beforeAll, describe, expect, it } from 'vitest'
import type { Pergunta } from '@/lib/api/tipos'
import { erroDaApi, json, semConteudo, usarApiFalsa } from '@/test/api-falsa'
import type { DadosPergunta } from './api'

const PESQUISA_GERAL = 'GET /api/v1/publico/pesquisa'
const falsa = usarApiFalsa({ semSessao: [PESQUISA_GERAL] })
let perguntas: typeof import('./api')
beforeAll(async () => {
  perguntas = await import('./api')
})

const PERGUNTA: Pergunta = {
  id: 9,
  setorId: 3,
  categoriaId: 2,
  texto: 'Como foi o atendimento na recepção?',
  tipo: 'ESCALA_1_5',
  opcoes: null,
  sugestoes: ['Esperei muito tempo', 'Faltou informação'],
  ordem: 1,
  ativa: true,
  temRespostas: false,
}
const DADOS: DadosPergunta = {
  texto: PERGUNTA.texto,
  categoriaId: 2,
  tipo: 'ESCALA_1_5',
  opcoes: null,
  sugestoes: ['Esperei muito tempo', 'Faltou informação'],
}

describe('perguntas do setor na API', () => {
  it('lista as do setor pedido', async () => {
    falsa.rotas.set('GET /api/v1/setores/3/perguntas', () => json(200, { data: [PERGUNTA] }))
    await expect(perguntas.listarPerguntas(3)).resolves.toEqual([PERGUNTA])
  })

  it('cria no setor pedido, com as sugestões do motivo', async () => {
    falsa.rotas.set('POST /api/v1/setores/3/perguntas', () => json(201, { data: PERGUNTA }))
    await expect(perguntas.criarPergunta(3, DADOS)).resolves.toEqual(PERGUNTA)
    await falsa.conferirChamada('POST /api/v1/setores/3/perguntas', DADOS)
  })

  it('edita levando as sugestões, também a lista vazia, que tira as que a pergunta tinha', async () => {
    falsa.rotas.set('PATCH /api/v1/perguntas/9', () => json(200, { data: { ...PERGUNTA, sugestoes: [] } }))
    await perguntas.editarPergunta(9, { ...DADOS, sugestoes: [] })
    await falsa.conferirChamada('PATCH /api/v1/perguntas/9', { ...DADOS, sugestoes: [] })
  })

  it('o erro das sugestões chega no campo `sugestoes`, para o formulário mostrar embaixo delas', async () => {
    const detalhes = [{ campo: 'sugestoes', mensagem: 'As sugestões não podem se repetir' }]
    falsa.rotas.set('POST /api/v1/setores/3/perguntas', () =>
      erroDaApi(400, 'VALIDACAO', 'Dados inválidos', detalhes),
    )
    await expect(perguntas.criarPergunta(3, DADOS)).rejects.toMatchObject({ status: 400, detalhes })
  })

  it('salva a ordem com os IDs de todas as perguntas', async () => {
    falsa.rotas.set('PUT /api/v1/setores/3/perguntas/ordem', semConteudo)
    await expect(perguntas.salvarOrdem(3, [11, 9, 10])).resolves.toBeUndefined()
    await falsa.conferirChamada('PUT /api/v1/setores/3/perguntas/ordem', { ids: [11, 9, 10] })
  })

  it('ativa e desativa', async () => {
    falsa.rotas.set('PATCH /api/v1/perguntas/9/status', semConteudo)
    await expect(perguntas.alterarStatusPergunta(9, false)).resolves.toBeUndefined()
    await falsa.conferirChamada('PATCH /api/v1/perguntas/9/status', { ativa: false })
  })

  it('o tipo da pergunta com respostas chega com o conflito e a mensagem da API', async () => {
    const mensagem = 'Esta pergunta já tem respostas, então o tipo não pode mudar.'
    falsa.rotas.set('PATCH /api/v1/perguntas/9', () => erroDaApi(409, 'CONFLITO', mensagem))
    await expect(perguntas.editarPergunta(9, { ...DADOS, tipo: 'SIM_NAO' })).rejects.toMatchObject({
      status: 409,
      message: mensagem,
    })
  })

  it('o setor de fora chega como o 403 da API, sem renovar a sessão', async () => {
    const mensagem = 'Você não tem acesso a este setor.'
    falsa.rotas.set('GET /api/v1/setores/4/perguntas', () => erroDaApi(403, 'SEM_PERMISSAO', mensagem))
    await expect(perguntas.listarPerguntas(4)).rejects.toMatchObject({ status: 403, message: mensagem })
    await falsa.conferirChamada('GET /api/v1/setores/4/perguntas')
  })
})

describe('perguntas gerais, de todos os setores, na API', () => {
  const GERAL: Pergunta = { ...PERGUNTA, id: 20, setorId: null }

  it('lista as gerais, com o setor `null`', async () => {
    falsa.rotas.set('GET /api/v1/perguntas-gerais', () => json(200, { data: [GERAL] }))
    await expect(perguntas.listarPerguntas(null)).resolves.toEqual([GERAL])
  })

  it('cria uma geral', async () => {
    falsa.rotas.set('POST /api/v1/perguntas-gerais', () => json(201, { data: GERAL }))
    await expect(perguntas.criarPergunta(null, DADOS)).resolves.toEqual(GERAL)
    await falsa.conferirChamada('POST /api/v1/perguntas-gerais', DADOS)
  })

  it('salva a ordem das gerais', async () => {
    falsa.rotas.set('PUT /api/v1/perguntas-gerais/ordem', semConteudo)
    await expect(perguntas.salvarOrdem(null, [21, 20])).resolves.toBeUndefined()
    await falsa.conferirChamada('PUT /api/v1/perguntas-gerais/ordem', { ids: [21, 20] })
  })

  it('o gestor que tenta mudar uma geral recebe o 403 da API', async () => {
    const mensagem = 'Isto vale para todos os setores: só quem cuida de todos eles pode mudar.'
    falsa.rotas.set('POST /api/v1/perguntas-gerais', () => erroDaApi(403, 'SEM_PERMISSAO', mensagem))
    await expect(perguntas.criarPergunta(null, DADOS)).rejects.toMatchObject({
      status: 403,
      message: mensagem,
    })
  })
})

describe('sugestões do comentário no fim da pesquisa, de todos os setores', () => {
  const SUGESTOES = {
    ELOGIO: ['A equipe foi muito atenciosa'],
    RECLAMACAO: ['Esperei muito tempo', 'A sala de espera estava cheia'],
    SUGESTAO: [],
    OUTRO: [],
  }
  const CAMINHO = '/api/v1/sugestoes-do-comentario'

  it('lê as de todos os setores', async () => {
    falsa.rotas.set(`GET ${CAMINHO}`, () => json(200, { data: SUGESTOES }))
    await expect(perguntas.buscarSugestoesDoComentario()).resolves.toEqual(SUGESTOES)
    await falsa.conferirChamada(`GET ${CAMINHO}`)
  })

  it('grava as quatro listas juntas e devolve como ficaram', async () => {
    const novas = { ...SUGESTOES, SUGESTAO: ['Mais cadeiras na sala de espera'] }
    falsa.rotas.set(`PUT ${CAMINHO}`, () => json(200, { data: novas }))
    await expect(perguntas.salvarSugestoesDoComentario(novas)).resolves.toEqual(novas)
    await falsa.conferirChamada(`PUT ${CAMINHO}`, novas)
  })

  it('o erro de uma lista chega no campo do tipo do comentário', async () => {
    const detalhes = [{ campo: 'RECLAMACAO', mensagem: 'Escolha no máximo 5 sugestões' }]
    falsa.rotas.set(`PUT ${CAMINHO}`, () => erroDaApi(400, 'VALIDACAO', 'Dados inválidos', detalhes))
    await expect(perguntas.salvarSugestoesDoComentario(SUGESTOES)).rejects.toMatchObject({ detalhes })
  })

  it('o gestor, que não cuida de todos os setores, recebe o 403 da API ao trocar', async () => {
    const mensagem = 'Isto vale para todos os setores: só quem cuida de todos eles pode mudar.'
    falsa.rotas.set(`PUT ${CAMINHO}`, () => erroDaApi(403, 'SEM_PERMISSAO', mensagem))
    await expect(perguntas.salvarSugestoesDoComentario(SUGESTOES)).rejects.toMatchObject({
      status: 403,
      message: mensagem,
    })
  })
})

describe('limites da pesquisa, para a prévia e a Ajuda', () => {
  const setor = (
    perguntas: { id: number; tipo: 'ESCALA_1_5' | 'SIM_NAO'; motivo: { ateNota: number } | null }[],
  ) => ({
    nome: 'Raio-X',
    slug: 'raio-x',
    descricao: null,
    perguntas: perguntas.map((p) => ({ ...p, texto: 'Pergunta', opcoes: null })),
  })

  it('vêm da pesquisa geral, sem a sessão do painel: o motivo, da pergunta de 1 a 5, e o tamanho dos textos', async () => {
    falsa.rotas.set(PESQUISA_GERAL, (pedido) => {
      expect(pedido.headers.get('Authorization')).toBeNull()
      return json(200, {
        data: {
          setores: [
            setor([{ id: 1, tipo: 'SIM_NAO', motivo: null }]),
            setor([{ id: 2, tipo: 'ESCALA_1_5', motivo: { ateNota: 3 } }]),
          ],
          textoLimiteCaracteres: 750,
        },
      })
    })
    await expect(perguntas.buscarLimitesDaPesquisa()).resolves.toEqual({
      motivoAteNota: 3,
      limiteDeLetras: 750,
    })
    await falsa.conferirChamada(PESQUISA_GERAL)
  })

  it('sem nenhuma pergunta de 1 a 5 aberta, não há limite do motivo, e o tamanho dos textos vem do mesmo jeito', async () => {
    falsa.rotas.set(PESQUISA_GERAL, () =>
      json(200, {
        data: { setores: [setor([{ id: 1, tipo: 'SIM_NAO', motivo: null }])], textoLimiteCaracteres: 200 },
      }),
    )
    await expect(perguntas.buscarLimitesDaPesquisa()).resolves.toEqual({
      motivoAteNota: null,
      limiteDeLetras: 200,
    })
  })
})

describe('pergunta de 0 a 10', () => {
  const CAMINHO = '/api/v1/pergunta-nps'
  const NPS = { texto: 'De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?' }

  it('lê o texto, o mesmo em todos os setores', async () => {
    falsa.rotas.set(`GET ${CAMINHO}`, () => json(200, { data: NPS }))
    await expect(perguntas.buscarPerguntaNps()).resolves.toEqual(NPS)
    await falsa.conferirChamada(`GET ${CAMINHO}`)
  })

  it('grava o texto novo e devolve como ficou', async () => {
    const novo = { texto: 'De 0 a 10, quanto você indicaria o hospital a um amigo?' }
    falsa.rotas.set(`PUT ${CAMINHO}`, () => json(200, { data: novo }))
    await expect(perguntas.salvarPerguntaNps(novo)).resolves.toEqual(novo)
    await falsa.conferirChamada(`PUT ${CAMINHO}`, novo)
  })
})
