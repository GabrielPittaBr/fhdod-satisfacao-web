import { beforeAll, describe, expect, it } from 'vitest'
import type { PassoDoRetorno, PedidoRetorno, PedidoRetornoDetalhe } from '@/lib/api/tipos'
import { erroDaApi, json, usarApiFalsa } from '@/test/api-falsa'
import { ABAS, dadosDaAba, type Aba } from './abas'

const falsa = usarApiFalsa()
let contatos: typeof import('./api')
beforeAll(async () => {
  contatos = await import('./api')
})

const MARIA = { id: 4, nome: 'Maria Souza' }

const NA_FILA: PedidoRetorno = {
  id: 31,
  respostaId: 845,
  setor: 'Pronto Atendimento',
  dataAtendimento: '2026-12-06',
  nps: 3,
  classificacao: 'BAIXA',
  comentario: null,
  telefoneMascarado: '•••• 0042',
  consentimentoEm: '2026-12-06T17:20:00.000Z',
  status: 'NOVO',
  responsavel: null,
  assumidoEm: null,
  ligacoes: 0,
  ultimaLigacao: null,
  encerramento: null,
}
const COM_A_MARIA: PedidoRetorno = {
  ...NA_FILA,
  status: 'EM_ATENDIMENTO',
  responsavel: MARIA,
  assumidoEm: '2026-12-07T12:10:00.000Z',
}

describe('a lista dos pedidos de retorno', () => {
  it('pede a página com 20 pedidos e devolve o total de todas', async () => {
    const lista = { data: [NA_FILA], meta: { pagina: 2, porPagina: 20, total: 21 } }
    falsa.rotas.set('GET /api/v1/contatos', () => json(200, lista))
    await expect(contatos.listarContatos({}, 2)).resolves.toEqual(lista)
    expect(falsa.consultaEnviada()).toEqual({ pagina: '2', porPagina: '20' })
  })

  const FILTROS: Record<Aba, Record<string, string>> = {
    fila: { status: 'NOVO,PENDENTE' },
    comigo: { meus: 'true' },
    atendimento: { status: 'EM_ATENDIMENTO' },
    encerrados: { status: 'RESOLVIDO' },
    todos: {},
  }
  it.each(ABAS.map(({ id }) => id))('a aba "%s" manda só o filtro dela', async (aba) => {
    falsa.rotas.set('GET /api/v1/contatos', () =>
      json(200, { data: [], meta: { pagina: 1, porPagina: 20, total: 0 } }),
    )
    await contatos.listarContatos(dadosDaAba(aba).filtros, 1)
    expect(falsa.consultaEnviada()).toEqual({ ...FILTROS[aba], pagina: '1', porPagina: '20' })
  })
})

describe('o atendimento de um pedido', () => {
  it('lê o pedido com o histórico', async () => {
    const assumiu: PassoDoRetorno = {
      evento: 'ASSUMIU',
      statusAnterior: 'NOVO',
      statusNovo: 'EM_ATENDIMENTO',
      resultado: null,
      observacao: null,
      usuario: MARIA,
      em: '2026-12-07T12:10:00.000Z',
    }
    const detalhe: PedidoRetornoDetalhe = { ...COM_A_MARIA, historico: [assumiu] }
    falsa.rotas.set('GET /api/v1/contatos/31', () => json(200, { data: detalhe }))
    await expect(contatos.buscarContato(31)).resolves.toEqual(detalhe)
    await falsa.conferirChamada('GET /api/v1/contatos/31')
  })

  it('assume com um POST sem corpo e devolve o pedido com quem o assumiu', async () => {
    falsa.rotas.set('POST /api/v1/contatos/31/assumir', () => json(200, { data: COM_A_MARIA }))
    await expect(contatos.assumirPedido(31)).resolves.toEqual(COM_A_MARIA)
    await falsa.conferirChamada('POST /api/v1/contatos/31/assumir')
  })

  it('se outra pessoa assumiu antes, o 409 chega com a mensagem da API', async () => {
    const mensagem = 'Maria Souza já assumiu este pedido.'
    falsa.rotas.set('POST /api/v1/contatos/31/assumir', () => erroDaApi(409, 'CONFLITO', mensagem))
    await expect(contatos.assumirPedido(31)).rejects.toMatchObject({
      status: 409,
      codigo: 'CONFLITO',
      message: mensagem,
    })
  })

  it('registra a ligação com o resultado e a conversa', async () => {
    const corpo = { resultado: 'ATENDEU', observacao: 'Perguntou do horário de visitas.' } as const
    falsa.rotas.set('POST /api/v1/contatos/31/ligacoes', () => json(201, { data: COM_A_MARIA }))
    await expect(contatos.registrarLigacao(31, corpo)).resolves.toEqual(COM_A_MARIA)
    await falsa.conferirChamada('POST /api/v1/contatos/31/ligacoes', corpo)
  })

  it('sem nada a contar, a ligação vai só com o resultado, sem o texto vazio que a API recusa', async () => {
    falsa.rotas.set('POST /api/v1/contatos/31/ligacoes', () => json(201, { data: COM_A_MARIA }))
    await contatos.registrarLigacao(31, { resultado: 'CAIXA_POSTAL', observacao: undefined })
    await falsa.conferirChamada('POST /api/v1/contatos/31/ligacoes', { resultado: 'CAIXA_POSTAL' })
  })

  it('devolve para a fila, com e sem o motivo', async () => {
    falsa.rotas.set('POST /api/v1/contatos/31/devolver', () => json(200, { data: NA_FILA }))
    await expect(contatos.devolverPedido(31, { observacao: 'Entro de férias amanhã.' })).resolves.toEqual(
      NA_FILA,
    )
    await falsa.conferirChamada('POST /api/v1/contatos/31/devolver', {
      observacao: 'Entro de férias amanhã.',
    })
  })

  it('devolve sem motivo com o corpo vazio', async () => {
    falsa.rotas.set('POST /api/v1/contatos/31/devolver', () => json(200, { data: NA_FILA }))
    await contatos.devolverPedido(31, { observacao: undefined })
    await falsa.conferirChamada('POST /api/v1/contatos/31/devolver', {})
  })

  it('encerra com o desfecho e a mensagem', async () => {
    const corpo = { desfecho: 'CONTATO_FEITO', mensagem: 'Explicamos o horário de visitas.' } as const
    const encerrado: PedidoRetorno = {
      ...COM_A_MARIA,
      status: 'RESOLVIDO',
      encerramento: { ...corpo, em: '2026-12-07T18:10:00.000Z', por: MARIA },
    }
    falsa.rotas.set('POST /api/v1/contatos/31/encerrar', () => json(200, { data: encerrado }))
    await expect(contatos.encerrarPedido(31, corpo)).resolves.toEqual(encerrado)
    await falsa.conferirChamada('POST /api/v1/contatos/31/encerrar', corpo)
  })

  it('o desfecho que as ligações não sustentam volta com o erro no campo, para o diálogo mostrar', async () => {
    const detalhe = { campo: 'desfecho', mensagem: 'Registre antes a ligação em que a pessoa atendeu' }
    falsa.rotas.set('POST /api/v1/contatos/31/encerrar', () =>
      erroDaApi(400, 'VALIDACAO', 'Dados inválidos', [detalhe]),
    )
    await expect(
      contatos.encerrarPedido(31, { desfecho: 'CONTATO_FEITO', mensagem: 'Tudo certo.' }),
    ).rejects.toMatchObject({ status: 400, detalhes: [detalhe] })
  })
})

describe('o telefone de um pedido', () => {
  it('revela o telefone com um POST sem corpo e devolve só o número', async () => {
    // telefone claramente fictício
    falsa.rotas.set('POST /api/v1/contatos/31/revelar-telefone', () =>
      json(200, { data: { telefone: '51900000042' } }),
    )
    await expect(contatos.revelarTelefone(31)).resolves.toBe('51900000042')
    await falsa.conferirChamada('POST /api/v1/contatos/31/revelar-telefone')
  })

  it('sem contatos:ver, a revelação chega com o 403 da API', async () => {
    const mensagem = 'Você não tem permissão para isso.'
    falsa.rotas.set('POST /api/v1/contatos/31/revelar-telefone', () =>
      erroDaApi(403, 'SEM_PERMISSAO', mensagem),
    )
    await expect(contatos.revelarTelefone(31)).rejects.toMatchObject({ status: 403, message: mensagem })
  })
})
