import { describe, expect, it } from 'vitest'
import { dataHoraDeBrasilia, diaEHoraDeBrasilia, horaDeBrasilia, listaPorExtenso } from './format'

describe('formatos brasileiros', () => {
  it('o dia e a hora de Brasília, qualquer que seja o fuso do aparelho', () => {
    expect(dataHoraDeBrasilia('2026-11-28T13:42:00.000Z')).toBe('28/11/2026 às 10:42')
    // 2h30 em UTC ainda é o dia anterior em Brasília
    expect(dataHoraDeBrasilia('2026-12-01T02:30:00.000Z')).toBe('30/11/2026 às 23:30')
    expect(dataHoraDeBrasilia('2026-01-05T03:05:00.000Z')).toBe('05/01/2026 às 00:05')
  })

  it('só a hora de Brasília, para o prazo do código da TV', () => {
    expect(horaDeBrasilia('2026-11-24T21:40:00.000Z')).toBe('18:40')
    expect(horaDeBrasilia('2026-12-01T03:05:00.000Z')).toBe('00:05')
  })

  it('a lista por extenso, com "e" antes do último nome', () => {
    expect(listaPorExtenso(['Raio-X'])).toBe('Raio-X')
    expect(listaPorExtenso(['Raio-X', 'Laboratório', 'Internação'])).toBe('Raio-X, Laboratório e Internação')
  })
})

describe('dia e hora de Brasília, sem o ano', () => {
  it('o ano só aparece quando não é o de agora, também em Brasília', () => {
    const agora = new Date('2026-12-08T12:00:00.000Z')
    expect(diaEHoraDeBrasilia('2026-12-06T17:20:00.000Z', agora)).toBe('06/12 às 14:20')
    expect(diaEHoraDeBrasilia('2025-12-28T17:20:00.000Z', agora)).toBe('28/12/2025 às 14:20')
    // ainda é 31/12/2026 em Brasília
    expect(diaEHoraDeBrasilia('2027-01-01T02:00:00.000Z', agora)).toBe('31/12 às 23:00')
  })
})
