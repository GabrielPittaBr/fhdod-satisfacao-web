import { describe, expect, it } from 'vitest'
import { ateANota, EFEITOS_DA_MUDANCA, mudancasEmPalavras, opcoesDoCampo } from './notas'
import type { NotasDasConfiguracoes } from './schemas'

const NOTAS: NotasDasConfiguracoes = {
  npsLimiteBaixa: { valor: 6, padrao: 6, minimo: 1, maximo: 8 },
  npsLimiteBaixissima: { valor: 2, padrao: 2, minimo: 0, maximo: 7 },
  escalaLimiteBaixa: { valor: 3, padrao: 3, minimo: 2, maximo: 4 },
  escalaLimiteBaixissima: { valor: 1, padrao: 1, minimo: 1, maximo: 3 },
  escalaMotivoAteNota: { valor: 2, padrao: 2, minimo: 1, maximo: 4 },
}

describe('as escolhas de cada nota', () => {
  it('oferecem a faixa da API, com as duas pontas', () => {
    expect(opcoesDoCampo(NOTAS.npsLimiteBaixissima)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(opcoesDoCampo({ valor: 3, padrao: 3, minimo: 3, maximo: 3 })).toEqual([3])
  })

  it('cada uma se lê "até a nota": na de 1 a 5, com o nome do rostinho', () => {
    expect(ateANota('npsLimiteBaixa', 6)).toBe('até 6')
    expect(ateANota('escalaLimiteBaixa', 3)).toBe('até 3 (Regular)')
    expect(ateANota('escalaMotivoAteNota', 2)).toBe('até 2 (Ruim)')
  })
})

describe('a confirmação dos limites', () => {
  it('diz cada mudança de um valor para o outro, na ordem da tela', () => {
    expect(
      mudancasEmPalavras({ escalaLimiteBaixissima: 2, escalaMotivoAteNota: 3, npsLimiteBaixa: 5 }, NOTAS),
    ).toEqual([
      'Nota baixa de 0 a 10: era até 6; passa a ser até 5.',
      'Nota baixíssima de 1 a 5: era até 1 (Muito ruim); passa a ser até 2 (Ruim).',
      'Perguntar o que não foi bom: era até 2 (Ruim); passa a ser até 3 (Regular).',
    ])
  })

  it('diz os efeitos que a vistoria pediu', () => {
    const efeitos = EFEITOS_DA_MUDANCA.join(' ')
    expect(efeitos).toContain('avaliações que começarem depois de salvar')
    expect(efeitos).toContain('As avaliações que já existem não mudam')
    expect(efeitos).toContain('deixam de ser comparáveis')
    expect(efeitos).toContain('No totem, o telefone para retorno só é pedido na avaliação baixa')
  })
})
