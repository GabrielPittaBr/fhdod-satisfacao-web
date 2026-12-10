import { describe, expect, it } from 'vitest'
import type { PedidoRetorno, Perfil, ResultadoDaLigacao, Sessao } from '@/lib/api/tipos'
import { PERMISSOES_DOS_PERFIS } from '@/test/permissoes-dos-perfis'
import {
  acoesDoPedido,
  oQueFoiFeito,
  quemAtende,
  semTelefone,
  situacaoDoPedido,
  type AcoesDoPedido,
} from './atendimento'

const MARIA = { id: 4, nome: 'Maria Souza' }
const RENATA = { id: 7, nome: 'Renata Alves' }

const sessaoDe = (perfil: Perfil, { id, nome }: { id: number; nome: string }): Sessao => ({
  usuario: { id, nome, email: 'pessoa@fhdod.example', perfil, trocarSenha: false },
  permissoes: PERMISSOES_DOS_PERFIS[perfil],
  setores: [],
  todosSetores: perfil === 'SUPER_ADMIN' || perfil === 'OUVIDORIA',
})
const ouvidoria = quemAtende(sessaoDe('OUVIDORIA', RENATA))
const superAdmin = quemAtende(sessaoDe('SUPER_ADMIN', RENATA))
/** Um perfil que só visse os pedidos, sem `contatos:gerenciar`: hoje não existe, mas a lista da API pode mudar. */
const soVe = { ...ouvidoria, gerencia: false }

const NOVO = { status: 'NOVO', responsavel: null } as const
const PENDENTE = { status: 'PENDENTE', responsavel: null } as const
const COMIGO = { status: 'EM_ATENDIMENTO', responsavel: RENATA } as const
const COM_OUTRA = { status: 'EM_ATENDIMENTO', responsavel: MARIA } as const
const ENCERRADO_POR_MIM = { status: 'RESOLVIDO', responsavel: RENATA } as const
const ENCERRADO = { status: 'RESOLVIDO', responsavel: MARIA } as const

/** Os nomes das ações que aparecem no cartão. */
const visiveis = (acoes: AcoesDoPedido) =>
  Object.entries(acoes)
    .filter(([, aparece]) => aparece)
    .map(([acao]) => acao)

describe('as ações de cada cartão', () => {
  it.each([
    ['novo', NOVO, ['assumir']],
    ['de volta à fila', PENDENTE, ['assumir']],
    ['com a própria pessoa', COMIGO, ['revelar', 'registrarLigacao', 'encerrar', 'devolver']],
    ['com outra pessoa', COM_OUTRA, []],
    ['encerrado pela própria pessoa', ENCERRADO_POR_MIM, []],
    ['encerrado por outra', ENCERRADO, []],
  ])('Ouvidoria, pedido %s', (_nome, pedido, esperadas) => {
    expect(visiveis(acoesDoPedido(pedido, ouvidoria))).toEqual(esperadas)
  })

  it.each([
    ['novo', NOVO, ['assumir', 'revelar']],
    ['de volta à fila', PENDENTE, ['assumir', 'revelar']],
    // o próprio pedido se devolve: "Liberar" é só para o das outras pessoas
    ['com a própria pessoa', COMIGO, ['revelar', 'registrarLigacao', 'encerrar', 'devolver']],
    ['com outra pessoa', COM_OUTRA, ['revelar', 'liberar']],
    ['encerrado', ENCERRADO, ['revelar']],
  ])('Super Admin, pedido %s', (_nome, pedido, esperadas) => {
    expect(visiveis(acoesDoPedido(pedido, superAdmin))).toEqual(esperadas)
  })

  it('sem contatos:gerenciar, nenhum botão de ação', () => {
    for (const pedido of [NOVO, PENDENTE, COM_OUTRA, ENCERRADO]) {
      expect(visiveis(acoesDoPedido(pedido, soVe))).toEqual([])
    }
  })

  it('quem gerencia vem da lista de permissões, e o Super Admin, do perfil', () => {
    expect(ouvidoria).toEqual({ id: 7, gerencia: true, superAdmin: false })
    expect(superAdmin).toEqual({ id: 7, gerencia: true, superAdmin: true })
    expect(quemAtende(sessaoDe('GESTOR', RENATA)).gerencia).toBe(false)
  })
})

describe('o lugar do telefone para quem não pode revelar', () => {
  it('manda assumir só onde dá para assumir', () => {
    expect(semTelefone(NOVO, ouvidoria)).toBe('Assuma o pedido para ver o telefone')
    expect(semTelefone(PENDENTE, ouvidoria)).toBe('Assuma o pedido para ver o telefone')
    expect(semTelefone(COM_OUTRA, ouvidoria)).toBe('Só quem está com o pedido vê o telefone')
    expect(semTelefone(NOVO, soVe)).toBe('Só quem está com o pedido vê o telefone')
    expect(semTelefone(ENCERRADO_POR_MIM, ouvidoria)).toBe('Pedido encerrado: o telefone não aparece mais')
  })
})

describe('a situação numa linha', () => {
  const AGORA = new Date('2026-12-08T12:00:00.000Z')
  const PEDIDO: PedidoRetorno = {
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
  const situacao = (mudancas: Partial<PedidoRetorno>, pessoaId = RENATA.id, agora = AGORA) =>
    situacaoDoPedido({ ...PEDIDO, ...mudancas }, pessoaId, agora)
  const ligou = (resultado: ResultadoDaLigacao) => ({ resultado, em: '2026-12-06T19:05:00.000Z' })

  it('na fila, desde a hora em que a pessoa pediu, no horário de Brasília', () => {
    expect(situacao({})).toBe('Na fila desde 06/12 às 14:20')
  })

  it('de volta à fila, com as ligações e como terminou a última', () => {
    const dois = { status: 'PENDENTE', ligacoes: 2 } as const
    expect(situacao({ ...dois, ultimaLigacao: ligou('NAO_ATENDEU') })).toBe(
      'De volta à fila: 2 ligações, a última em 06/12 às 16:05, sem resposta',
    )
    expect(situacao({ ...dois, ligacoes: 1, ultimaLigacao: ligou('ATENDEU') })).toBe(
      'De volta à fila: 1 ligação, em 06/12 às 16:05, e a pessoa atendeu',
    )
  })

  it('em atendimento, com quem está, desde quando e as ligações', () => {
    const comMaria = {
      status: 'EM_ATENDIMENTO',
      responsavel: MARIA,
      assumidoEm: '2026-12-07T12:10:00.000Z',
    } as const
    expect(situacao({ ...comMaria, ligacoes: 1 })).toBe('Com Maria Souza desde 07/12 às 09:10 · 1 ligação')
    expect(situacao(comMaria, MARIA.id)).toBe(
      'Com Maria Souza (você) desde 07/12 às 09:10 · nenhuma ligação ainda',
    )
  })

  it('encerrado, por quem e quando; de outro ano, com o ano', () => {
    const encerrado: Partial<PedidoRetorno> = {
      status: 'RESOLVIDO',
      responsavel: MARIA,
      encerramento: {
        desfecho: 'CONTATO_FEITO',
        mensagem: 'Explicamos o horário de visitas.',
        em: '2026-12-07T18:10:00.000Z',
        por: MARIA,
      },
    }
    expect(situacao(encerrado)).toBe('Encerrado por Maria Souza em 07/12 às 15:10')
    expect(situacao(encerrado, RENATA.id, new Date('2027-01-04T12:00:00.000Z'))).toBe(
      'Encerrado por Maria Souza em 07/12/2026 às 15:10',
    )
  })
})

describe('os passos do histórico', () => {
  it('cada evento vira uma frase depois do nome de quem fez', () => {
    expect(oQueFoiFeito({ evento: 'ASSUMIU', resultado: null })).toBe('assumiu o pedido')
    expect(oQueFoiFeito({ evento: 'LIGACAO', resultado: 'NAO_ATENDEU' })).toBe('ligou, e ninguém atendeu')
    expect(oQueFoiFeito({ evento: 'DEVOLVEU', resultado: null })).toBe('devolveu o pedido para a fila')
    expect(oQueFoiFeito({ evento: 'ENCERROU', resultado: null })).toBe('encerrou o pedido')
  })
})
