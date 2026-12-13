import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  dataHoraDeBrasilia,
  diaEHoraDeBrasilia,
  horaDeBrasilia,
  listaPorExtenso,
  partesDaLista,
} from './format'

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

describe('a lista por extenso nos navegadores sem o Intl.ListFormat (antes do Chromium 72)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('monta a mesma lista e as mesmas partes à mão, sem quebrar ao carregar', async () => {
    // o Intl de verdade, sem o ListFormat: as outras partes do Intl continuam valendo
    vi.stubGlobal('Intl', Object.create(Intl, { ListFormat: { value: undefined } }))
    vi.resetModules()
    const sem = await import('./format')
    expect(sem.listaPorExtenso([])).toBe('')
    expect(sem.listaPorExtenso(['Raio-X'])).toBe('Raio-X')
    expect(sem.listaPorExtenso(['Raio-X', 'Laboratório'])).toBe('Raio-X e Laboratório')
    expect(sem.listaPorExtenso(['Raio-X', 'Laboratório', 'Internação'])).toBe(
      'Raio-X, Laboratório e Internação',
    )
    const nomes = ['Raio-X', 'Laboratório', 'Internação', 'Pediatria']
    expect(sem.partesDaLista(nomes)).toEqual(partesDaLista(nomes))
    expect(sem.listaPorExtenso(nomes)).toBe(listaPorExtenso(nomes))
  })
})
