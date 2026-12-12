import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { PedidoRetorno, PedidoRetornoDetalhe } from '@/lib/api/tipos'
import type { QuemAtende } from '../atendimento'
import { CartaoDoPedido } from './CartaoDoPedido'
import { ListaDoHistorico } from './Historico'

const MARIA = { id: 4, nome: 'Maria Souza' }
const maria: QuemAtende = { id: 4, gerencia: true, superAdmin: false }
const renata: QuemAtende = { id: 7, gerencia: true, superAdmin: false }
const nada = () => undefined

const COM_A_MARIA: PedidoRetorno = {
  id: 31,
  respostaId: 845,
  setor: 'Pronto Atendimento',
  dataAtendimento: '2026-12-06',
  nps: 3,
  classificacao: 'BAIXA',
  comentario: null,
  telefoneMascarado: '•••• 0042',
  consentimentoEm: '2026-12-06T17:20:00.000Z',
  status: 'EM_ATENDIMENTO',
  responsavel: MARIA,
  assumidoEm: '2026-12-07T12:10:00.000Z',
  ligacoes: 1,
  ultimaLigacao: { resultado: 'ATENDEU', em: '2026-12-07T18:02:00.000Z' },
  encerramento: null,
}
const ENCERRADO: PedidoRetorno = {
  ...COM_A_MARIA,
  status: 'RESOLVIDO',
  encerramento: {
    desfecho: 'CONTATO_FEITO',
    mensagem: 'Paciente atendido.\nExplicamos o horário de visitas.',
    em: '2026-12-07T18:10:00.000Z',
    por: MARIA,
  },
}

/** O cartão com o número já revelado na memória da tela (telefone claramente fictício). */
const desenhar = (pedido: PedidoRetorno, quem: QuemAtende) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CartaoDoPedido
          pedido={pedido}
          quem={quem}
          telefone="51900000042"
          revelando={false}
          aoRevelar={nada}
          aoAbrir={nada}
          aoAgir={nada}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  )

describe('o cartão de um pedido', () => {
  it('mostra o número revelado só enquanto a pessoa pode vê-lo', () => {
    expect(desenhar(COM_A_MARIA, maria)).toContain('tel:+5551900000042')
    for (const html of [desenhar(COM_A_MARIA, renata), desenhar(ENCERRADO, maria)]) {
      expect(html).not.toContain('51900000042')
      expect(html).not.toContain('90000-0042')
      expect(html).toContain('•••• 0042')
    }
  })

  it('no encerrado, o desfecho, a mensagem, quem encerrou e quando, para todos', () => {
    const html = desenhar(ENCERRADO, renata)
    expect(html).toContain('Conversamos com a pessoa')
    expect(html).toContain('Paciente atendido.\nExplicamos o horário de visitas.')
    expect(html).toMatch(/Encerrado por Maria Souza em 07\/12(\/2026)? às 15:10/)
  })
})

describe('o histórico', () => {
  it('vai do passo mais antigo para o mais recente, com o nome, a hora, o resultado e o texto', () => {
    const passo = { statusAnterior: 'EM_ATENDIMENTO', statusNovo: 'EM_ATENDIMENTO', usuario: MARIA } as const
    const pedido: PedidoRetornoDetalhe = {
      ...ENCERRADO,
      historico: [
        { ...passo, evento: 'ASSUMIU', resultado: null, observacao: null, em: '2026-12-07T12:10:00.000Z' },
        {
          ...passo,
          evento: 'LIGACAO',
          resultado: 'ATENDEU',
          observacao: 'Perguntou do horário de visitas.',
          em: '2026-12-07T18:02:00.000Z',
        },
        {
          ...passo,
          evento: 'ENCERROU',
          resultado: null,
          observacao: 'Paciente atendido.',
          em: '2026-12-07T18:10:00.000Z',
        },
      ],
    }
    const passos = renderToStaticMarkup(<ListaDoHistorico pedido={pedido} />)
      .split('</li>')
      .map((html) => html.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|'))
    expect(passos[0]).toMatch(/Maria Souza\| assumiu o pedido\|07\/12.* às 09:10/)
    expect(passos[1]).toMatch(
      /Maria Souza\| ligou, e a pessoa atendeu\|Perguntou do horário de visitas\.\|07\/12.* às 15:02/,
    )
    expect(passos[2]).toMatch(/encerrou o pedido: Conversamos com a pessoa\|Paciente atendido\.\|/)
  })
})
