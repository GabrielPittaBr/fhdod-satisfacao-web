import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ROTULO_ACAO } from '@/lib/rotulos'
import { GRUPOS_DE_ACOES, lerFiltrosDoRegistro } from './filtros'

const ler = (endereco: string) => lerFiltrosDoRegistro(new URLSearchParams(endereco))

describe('filtros do registro lidos da URL', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 3, 10))
  })
  afterEach(() => vi.useRealTimers())

  it('sem nada na URL, todo o período, sem datas e sem filtros', () => {
    expect(ler('')).toEqual({ periodo: 'tudo', filtros: {} })
  })

  it('os períodos do dashboard viram as datas do pedido', () => {
    expect(ler('periodo=7d').filtros).toEqual({ inicio: '2026-11-27', fim: '2026-12-03' })
    expect(ler('periodo=mes').filtros).toEqual({ inicio: '2026-12-01', fim: '2026-12-03' })
    expect(ler('periodo=datas&inicio=2026-11-30&fim=2026-11-01').filtros).toEqual({
      inicio: '2026-11-01',
      fim: '2026-11-30',
    })
  })

  it('lê quem fez, a ação e o setor', () => {
    expect(ler('pessoa=4&acao=revelacao_de_telefone&setor=3')).toEqual({
      periodo: 'tudo',
      filtros: { usuarioId: 4, acao: 'revelacao_de_telefone', setorId: 3 },
    })
  })

  it('um valor que a API não conhece vale como "todos", em vez de virar erro', () => {
    expect(ler('periodo=sempre&pessoa=abc&acao=apagou_tudo&setor=-1')).toEqual({
      periodo: 'tudo',
      filtros: {},
    })
  })

  it('o filtro "Ação" traz cada ação do contrato uma vez, num dos grupos', () => {
    const acoes = GRUPOS_DE_ACOES.flatMap((grupo) => grupo.acoes)
    expect(new Set(acoes).size).toBe(acoes.length)
    expect([...acoes].sort()).toEqual(Object.keys(ROTULO_ACAO).sort())
  })
})
