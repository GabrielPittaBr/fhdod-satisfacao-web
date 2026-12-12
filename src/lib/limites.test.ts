import { describe, expect, it } from 'vitest'
import { PERGUNTA_DO_MOTIVO } from '@/features/pesquisa/components/EtapaMotivo'
import {
  ESCALA_0_A_10,
  ESCALA_1_A_5,
  faixasEmPalavras,
  motivoEmPalavras,
  notaComRostinho,
  notasDoMotivo,
} from './limites'

describe('as faixas em palavras', () => {
  it('na nota de 0 a 10, com os padrões de hoje', () => {
    expect(faixasEmPalavras(ESCALA_0_A_10, { baixa: 6, baixissima: 2 })).toBe(
      'De 0 a 2, baixíssima; de 3 a 6, baixa; de 7 a 10, normal.',
    )
  })

  it('nas notas de 1 a 5, com os nomes dos rostinhos', () => {
    expect(faixasEmPalavras(ESCALA_1_A_5, { baixa: 3, baixissima: 1 })).toBe(
      'Nota 1 (Muito ruim), baixíssima; de 2 (Ruim) a 3 (Regular), baixa; de 4 (Bom) a 5 (Muito bom), normal.',
    )
  })

  it('nas pontas: a faixa de uma nota só vira "nota", e a que fica vazia some', () => {
    // as menores escolhas: só o 0 é baixíssimo, e só o 1 é baixo
    expect(faixasEmPalavras(ESCALA_0_A_10, { baixa: 1, baixissima: 0 })).toBe(
      'Nota 0, baixíssima; nota 1, baixa; de 2 a 10, normal.',
    )
    // as maiores da faixa da API: de 8 para baixo é baixa, e só 9 e 10 ficam normais
    expect(faixasEmPalavras(ESCALA_0_A_10, { baixa: 8, baixissima: 7 })).toBe(
      'De 0 a 7, baixíssima; nota 8, baixa; de 9 a 10, normal.',
    )
    expect(faixasEmPalavras(ESCALA_1_A_5, { baixa: 4, baixissima: 3 })).toBe(
      'De 1 (Muito ruim) a 3 (Regular), baixíssima; nota 4 (Bom), baixa; nota 5 (Muito bom), normal.',
    )
    // uma faixa que a API não aceita hoje não quebra a frase: a parte vazia sai
    expect(faixasEmPalavras(ESCALA_1_A_5, { baixa: 5, baixissima: 2 })).toBe(
      'De 1 (Muito ruim) a 2 (Ruim), baixíssima; de 3 (Regular) a 5 (Muito bom), baixa.',
    )
  })
})

describe('as notas que abrem a pergunta do motivo', () => {
  it.each([
    [1, 'A nota 1 (Muito ruim) abre'],
    [2, 'As notas 1 (Muito ruim) e 2 (Ruim) abrem'],
    [3, 'As notas de 1 (Muito ruim) a 3 (Regular) abrem'],
    [4, 'As notas de 1 (Muito ruim) a 4 (Bom) abrem'],
  ])('até a nota %i: "%s a pergunta..."', (ateNota, comeco) => {
    expect(motivoEmPalavras(ateNota)).toBe(`${comeco} a pergunta "${PERGUNTA_DO_MOTIVO}".`)
  })

  it('o verbo concorda com uma nota ou com várias', () => {
    expect(notasDoMotivo(1)).toEqual({ texto: 'a nota 1 (Muito ruim)', plural: false })
    expect(notasDoMotivo(2).plural).toBe(true)
  })
})

describe('a nota com o rostinho', () => {
  it('cada nota de 1 a 5 com o nome dela; fora da escala, só o número', () => {
    expect([1, 2, 3, 4, 5].map(notaComRostinho)).toEqual([
      '1 (Muito ruim)',
      '2 (Ruim)',
      '3 (Regular)',
      '4 (Bom)',
      '5 (Muito bom)',
    ])
    expect(notaComRostinho(7)).toBe('7')
  })
})
