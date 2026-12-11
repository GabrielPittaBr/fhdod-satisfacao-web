import { describe, expect, it } from 'vitest'
import { codigoCompleto, codigoDigitado, tokenDoConvite } from './convite'

describe('codigoDigitado', () => {
  it('aceita colar com espaço, hífen ou espaços em volta', () => {
    expect(codigoDigitado('123 456')).toBe('123456')
    expect(codigoDigitado('123-456')).toBe('123456')
    expect(codigoDigitado(' 123456 \n')).toBe('123456')
  })

  it('guarda só os números, até 6', () => {
    expect(codigoDigitado('Código: 123456.')).toBe('123456')
    expect(codigoDigitado('1234567')).toBe('123456')
    expect(codigoDigitado('12a')).toBe('12')
  })
})

describe('codigoCompleto', () => {
  it('só com os 6 números', () => {
    expect(codigoCompleto('123456')).toBe(true)
    expect(codigoCompleto('12345')).toBe(false)
    expect(codigoCompleto('')).toBe(false)
    expect(codigoCompleto('1234567')).toBe(false)
  })
})

describe('tokenDoConvite', () => {
  it('é o que vem depois do #', () => {
    expect(tokenDoConvite('#aBc-123_x')).toBe('aBc-123_x')
  })

  it('fica vazio quando o link veio sem o token', () => {
    expect(tokenDoConvite('')).toBe('')
    expect(tokenDoConvite('#')).toBe('')
  })
})
