import { beforeAll, describe, expect, it } from 'vitest'
import type { ConfirmacaoDaEscala, Escala, EscalaConfirmada, PreviaDaEscala } from '@/lib/api/tipos'
import { useSessao } from '@/stores/sessao'
import { erroDaApi, json, TOKEN, usarApiFalsa } from '@/test/api-falsa'

const falsa = usarApiFalsa({ semSessao: ['POST /api/v1/auth/refresh'] })
let escalas: typeof import('./api')
beforeAll(async () => {
  escalas = await import('./api')
})

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** Uma planilha de mentira: os bytes de um zip, que não são texto nem JSON e precisam chegar como saíram. */
const BYTES = [0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0xff, 0xfe, 0x00, 0x7b]
const planilha = (nome = 'escala-dezembro.xlsx') => new File([new Uint8Array(BYTES)], nome, { type: XLSX })

const ESCALA: Escala = {
  id: 3,
  tipo: 'SEMANAL',
  status: 'CONFIRMADA',
  vigenteDesde: '2026-12-07',
  vigenteAte: null,
  arquivoNome: 'escala-dezembro.xlsx',
  setores: [
    { id: 1, nome: 'Internação' },
    { id: 2, nome: 'Pronto Atendimento' },
  ],
  plantoes: 12,
  importadoPor: { id: 1, nome: 'Administração' },
  importadoEm: '2026-12-03T18:20:00.000Z',
  confirmadoEm: '2026-12-03T18:22:00.000Z',
}

const PREVIA: PreviaDaEscala = {
  id: 4,
  arquivoNome: 'escala-dezembro.xlsx',
  tipo: 'SEMANAL',
  importadoEm: '2026-12-03T18:20:00.000Z',
  periodo: { vigenteDesde: null, vigenteAte: null },
  resumo: {
    linhas: 10,
    linhasComProblema: 1,
    plantoes: 11,
    profissionaisNovos: 1,
    profissionaisExistentes: 0,
    setores: [{ id: 1, nome: 'Internação', plantoes: 5, turnos: [{ id: 1, nome: 'Manhã', plantoes: 5 }] }],
  },
  propostas: { turnos: [], setoresNovos: [], setoresAusentes: [] },
  profissionais: {
    novos: [{ id: null, nome: 'Carla Menezes', funcao: 'Enfermeira', registro: 'COREN-RS 000101' }],
    existentes: [],
  },
  problemas: [{ linha: 7, mensagem: 'Sem o profissional.' }],
  avisos: [],
}

describe('escalas na API', () => {
  it('lista as escalas da página pedida, com o total', async () => {
    const pagina = { data: [ESCALA], meta: { pagina: 2, porPagina: 10, total: 11 } }
    falsa.rotas.set('GET /api/v1/escalas', () => json(200, pagina))
    await expect(escalas.listarEscalas(2, 10)).resolves.toEqual(pagina)
    expect(falsa.consultaEnviada()).toEqual({ pagina: '2', porPagina: '10' })
  })

  it('baixa o modelo da planilha com o nome que a API deu', async () => {
    falsa.rotas.set(
      'GET /api/v1/escalas/modelo.xlsx',
      () =>
        new Response(new TextEncoder().encode('PK modelo'), {
          headers: {
            'Content-Type': XLSX,
            'Content-Disposition': 'attachment; filename=modelo-de-escala.xlsx',
            'Cache-Control': 'no-store',
          },
        }),
    )
    const { nome, conteudo } = await escalas.baixarModelo()
    expect([nome, conteudo.type, await conteudo.text()]).toEqual(['modelo-de-escala.xlsx', XLSX, 'PK modelo'])
    await falsa.conferirChamada('GET /api/v1/escalas/modelo.xlsx')
  })

  it('envia a planilha como veio, com o tipo do Excel e o nome na query, e devolve a prévia', async () => {
    let recebido: { tipo: string | null; bytes: number[] } | undefined
    falsa.rotas.set('POST /api/v1/escalas/importar', async (pedido) => {
      recebido = {
        tipo: pedido.headers.get('Content-Type'),
        bytes: [...new Uint8Array(await pedido.arrayBuffer())],
      }
      return json(201, { data: PREVIA })
    })
    await expect(escalas.importarPlanilha(planilha())).resolves.toEqual(PREVIA)
    expect(recebido).toEqual({ tipo: XLSX, bytes: BYTES })
    expect(falsa.consultaEnviada()).toEqual({ arquivo: 'escala-dezembro.xlsx' })
  })

  it('o nome do arquivo com acentos e espaços vai inteiro na query', async () => {
    falsa.rotas.set('POST /api/v1/escalas/importar', () => json(201, { data: PREVIA }))
    await escalas.importarPlanilha(planilha('Escala Médica – dezembro.xlsx'))
    expect(falsa.consultaEnviada()).toEqual({ arquivo: 'Escala Médica – dezembro.xlsx' })
  })

  it('num 401, renova a sessão e manda a planilha inteira de novo', async () => {
    useSessao.setState({ token: 'acesso-velho' })
    falsa.rotas.set('POST /api/v1/auth/refresh', () => json(200, { data: { tokenAcesso: TOKEN } }))
    let bytes: number[] | undefined
    falsa.rotas.set('POST /api/v1/escalas/importar', async (pedido) => {
      bytes = [...new Uint8Array(await pedido.arrayBuffer())]
      return json(201, { data: PREVIA })
    })
    await expect(escalas.importarPlanilha(planilha())).resolves.toEqual(PREVIA)
    expect(bytes).toEqual(BYTES)
  })

  it('a planilha que não serve chega com a mensagem da API no campo do arquivo', async () => {
    const detalhe = { campo: 'arquivo', mensagem: 'Envie a planilha em .xlsx, como o modelo.' }
    falsa.rotas.set('POST /api/v1/escalas/importar', () =>
      erroDaApi(400, 'VALIDACAO', detalhe.mensagem, [detalhe]),
    )
    await expect(escalas.importarPlanilha(planilha('escala.pdf'))).rejects.toMatchObject({
      status: 400,
      codigo: 'VALIDACAO',
      message: detalhe.mensagem,
      detalhes: [detalhe],
    })
  })

  it('confirma o rascunho com as escolhas da prévia e devolve a escala gravada', async () => {
    const escolhas: ConfirmacaoDaEscala = {
      vigenteDesde: '2026-12-07',
      turnos: [{ chave: 'turno-1', aplicar: false }],
      setoresNovos: [
        { chave: 'utiadulto', acao: 'CRIAR' },
        { chave: 'cardiologia', acao: 'JUNTAR', setorId: 5 },
      ],
      desativarSetores: [4],
    }
    const gravada: EscalaConfirmada = { ...ESCALA, id: 4, linhasDeFora: 1, avaliacoesVinculadas: 48 }
    falsa.rotas.set('POST /api/v1/escalas/4/confirmar', () => json(200, { data: gravada }))
    await expect(escalas.confirmarEscala(4, escolhas)).resolves.toEqual(gravada)
    await falsa.conferirChamada('POST /api/v1/escalas/4/confirmar', escolhas)
  })

  it('a prévia que envelheceu chega com o 409 e a mensagem da API', async () => {
    const mensagem =
      'Os turnos ou os setores mudaram depois da prévia. Envie a planilha de novo para ver a prévia atualizada.'
    falsa.rotas.set('POST /api/v1/escalas/4/confirmar', () => erroDaApi(409, 'CONFLITO', mensagem))
    await expect(escalas.confirmarEscala(4, { vigenteDesde: '2026-12-07' })).rejects.toMatchObject({
      status: 409,
      codigo: 'CONFLITO',
      message: mensagem,
    })
  })

  it('o rascunho de outra pessoa chega como não encontrado', async () => {
    falsa.rotas.set('POST /api/v1/escalas/9/confirmar', () =>
      erroDaApi(404, 'NAO_ENCONTRADO', 'Escala não encontrada.'),
    )
    await expect(escalas.confirmarEscala(9, {})).rejects.toMatchObject({
      status: 404,
      codigo: 'NAO_ENCONTRADO',
    })
  })
})
