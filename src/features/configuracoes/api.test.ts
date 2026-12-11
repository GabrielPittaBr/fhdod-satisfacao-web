import { beforeAll, describe, expect, it } from 'vitest'
import type { Configuracoes } from '@/lib/api/tipos'
import { erroDaApi, json, usarApiFalsa } from '@/test/api-falsa'

const falsa = usarApiFalsa()
let configuracoes: typeof import('./api')
beforeAll(async () => {
  configuracoes = await import('./api')
})

const ATUAIS: Configuracoes = {
  totem: {
    reinicioSegundos: { valor: 15, padrao: 15, minimo: 10, maximo: 15 },
    inatividadeSegundos: { valor: 60, padrao: 60, minimo: 30, maximo: 300 },
  },
}

describe('configurações na API', () => {
  it('lê o valor, o padrão e a faixa de cada uma, com o token', async () => {
    falsa.rotas.set('GET /api/v1/configuracoes', () => json(200, { data: ATUAIS }))
    await expect(configuracoes.buscarConfiguracoes()).resolves.toEqual(ATUAIS)
    await falsa.conferirChamada('GET /api/v1/configuracoes')
  })

  it('manda só o que mudou e devolve todas, como ficaram', async () => {
    const depois = {
      totem: { ...ATUAIS.totem, reinicioSegundos: { ...ATUAIS.totem.reinicioSegundos, valor: 12 } },
    }
    falsa.rotas.set('PATCH /api/v1/configuracoes', () => json(200, { data: depois }))
    const mudanca = { totem: { reinicioSegundos: 12 } }
    await expect(configuracoes.mudarConfiguracoes(mudanca)).resolves.toEqual(depois)
    await falsa.conferirChamada('PATCH /api/v1/configuracoes', mudanca)
  })

  it('o valor fora da faixa chega com o campo e a mensagem da API', async () => {
    const detalhes = [
      { campo: 'totem.reinicioSegundos', mensagem: 'Use um número inteiro de segundos, de 10 a 15' },
    ]
    falsa.rotas.set('PATCH /api/v1/configuracoes', () =>
      erroDaApi(400, 'VALIDACAO', 'Dados inválidos', detalhes),
    )
    await expect(configuracoes.mudarConfiguracoes({ totem: { reinicioSegundos: 99 } })).rejects.toMatchObject(
      { status: 400, codigo: 'VALIDACAO', detalhes },
    )
  })
})
