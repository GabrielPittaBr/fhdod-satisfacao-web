import { describe, expect, it } from 'vitest'
import { dataHoraDeBrasilia, listaPorExtenso } from './format'

describe('formatos brasileiros', () => {
  it('o dia e a hora de Brasília, qualquer que seja o fuso do aparelho', () => {
    expect(dataHoraDeBrasilia('2026-11-28T13:42:00.000Z')).toBe('28/11/2026 às 10:42')
    // 2h30 em UTC ainda é o dia anterior em Brasília
    expect(dataHoraDeBrasilia('2026-12-01T02:30:00.000Z')).toBe('30/11/2026 às 23:30')
    expect(dataHoraDeBrasilia('2026-01-05T03:05:00.000Z')).toBe('05/01/2026 às 00:05')
  })

  it('a lista por extenso, com "e" antes do último nome', () => {
    expect(listaPorExtenso(['Raio-X'])).toBe('Raio-X')
    expect(listaPorExtenso(['Raio-X', 'Laboratório', 'Internação'])).toBe('Raio-X, Laboratório e Internação')
  })
})
