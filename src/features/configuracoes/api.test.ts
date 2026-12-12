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
  notas: {
    npsLimiteBaixa: { valor: 6, padrao: 6, minimo: 1, maximo: 8 },
    npsLimiteBaixissima: { valor: 2, padrao: 2, minimo: 0, maximo: 7 },
    escalaLimiteBaixa: { valor: 3, padrao: 3, minimo: 2, maximo: 4 },
    escalaLimiteBaixissima: { valor: 1, padrao: 1, minimo: 1, maximo: 3 },
    escalaMotivoAteNota: { valor: 2, padrao: 2, minimo: 1, maximo: 4 },
  },
  textos: { limiteCaracteres: { valor: 500, padrao: 500, minimo: 200, maximo: 1000 } },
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

  it('a baixíssima fora de ordem chega no campo dela, com a mensagem da API', async () => {
    const detalhes = [
      { campo: 'notas.npsLimiteBaixissima', mensagem: 'Use um número menor que o limite da nota baixa (6)' },
    ]
    falsa.rotas.set('PATCH /api/v1/configuracoes', () =>
      erroDaApi(400, 'VALIDACAO', 'Dados inválidos', detalhes),
    )
    const mudanca = { notas: { npsLimiteBaixissima: 6 } }
    await expect(configuracoes.mudarConfiguracoes(mudanca)).rejects.toMatchObject({ status: 400, detalhes })
    await falsa.conferirChamada('PATCH /api/v1/configuracoes', mudanca)
  })
})

describe('limites de nota, para a ajuda dos indicadores', () => {
  it('lê só os quatro limites de agora, com o token', async () => {
    const limites = {
      npsLimiteBaixa: 5,
      npsLimiteBaixissima: 1,
      escalaLimiteBaixa: 2,
      escalaLimiteBaixissima: 1,
    }
    falsa.rotas.set('GET /api/v1/configuracoes/limites-de-nota', () => json(200, { data: limites }))
    await expect(configuracoes.buscarLimitesDeNota()).resolves.toEqual(limites)
    await falsa.conferirChamada('GET /api/v1/configuracoes/limites-de-nota')
  })
})
