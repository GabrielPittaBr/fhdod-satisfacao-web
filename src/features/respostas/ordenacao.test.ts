import { beforeAll, describe, expect, it } from 'vitest'
import { json, usarApiFalsa } from '@/test/api-falsa'
import { ORDENACOES, ordenacaoPedida } from './ordenacao'

const falsa = usarApiFalsa()
let respostas: typeof import('./api')
beforeAll(async () => {
  respostas = await import('./api')
})

const VAZIA = { data: [], meta: { pagina: 1, porPagina: 20, total: 0 } }

describe('o "Ordenar por" da lista de respostas', () => {
  it.each([
    ['envio-recente', 'enviadoEm', 'desc'],
    ['envio-antigo', 'enviadoEm', 'asc'],
    ['atendimento-recente', 'dataAtendimento', 'desc'],
    ['atendimento-antigo', 'dataAtendimento', 'asc'],
    ['nota-menor', 'nps', 'asc'],
    ['nota-maior', 'nps', 'desc'],
  ])('"%s" pede à API ordenarPor=%s e ordem=%s', async (valor, ordenarPor, ordem) => {
    falsa.rotas.set('GET /api/v1/respostas', () => json(200, VAZIA))
    const opcao = ordenacaoPedida(valor)

    await respostas.listarRespostas({
      pagina: 1,
      porPagina: 20,
      ordenarPor: opcao.ordenarPor,
      ordem: opcao.ordem,
    })

    expect(falsa.consultaEnviada()).toMatchObject({ ordenarPor, ordem })
  })

  it('sem escolha, ou com um valor que não existe, vale o envio mais recente primeiro', () => {
    for (const valor of [null, '', 'nota', 'ENVIO-RECENTE']) {
      expect(ordenacaoPedida(valor), String(valor)).toBe(ORDENACOES[0])
    }
    expect(ORDENACOES[0]).toMatchObject({ ordenarPor: 'enviadoEm', ordem: 'desc' })
  })

  it('cada opção tem um valor e um rótulo próprios', () => {
    expect(new Set(ORDENACOES.map((o) => o.valor)).size).toBe(ORDENACOES.length)
    expect(new Set(ORDENACOES.map((o) => o.rotulo)).size).toBe(ORDENACOES.length)
  })
})
