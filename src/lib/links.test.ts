import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  linkDaPesquisaGeral,
  linkDaTelaDeTv,
  linkDaTv,
  linkDoConvite,
  linkDoTotemGeral,
  linkParaLer,
} from './links'

afterEach(() => vi.unstubAllGlobals())

describe('linkDaPesquisaGeral', () => {
  it('é o /avaliar do endereço em que o site está aberto', () => {
    vi.stubGlobal('window', { location: { origin: 'https://fhdod.org.br' } })
    expect(linkDaPesquisaGeral()).toBe('https://fhdod.org.br/avaliar')
  })

  it('monta o link sobre outro endereço', () => {
    expect(linkDaPesquisaGeral('http://localhost:5173')).toBe('http://localhost:5173/avaliar')
  })
})

describe('linkDoTotemGeral', () => {
  it('é o /totem, sem setor, do endereço em que o site está aberto', () => {
    vi.stubGlobal('window', { location: { origin: 'https://fhdod.org.br' } })
    expect(linkDoTotemGeral()).toBe('https://fhdod.org.br/totem')
  })
})

describe('linkParaLer', () => {
  it('tira o https:// ou o http:// da frente', () => {
    expect(linkParaLer('https://fhdod.org.br/avaliar')).toBe('fhdod.org.br/avaliar')
    expect(linkParaLer('http://localhost:5173/avaliar')).toBe('localhost:5173/avaliar')
  })

  it('não mexe no resto do endereço', () => {
    expect(linkParaLer('fhdod.org.br/s/https-e-http')).toBe('fhdod.org.br/s/https-e-http')
  })
})

describe('linkDoConvite', () => {
  it.each(['https://fhdod.org.br', 'https://demonstracao.vercel.app'])(
    'é o /convite do endereço em que o site está aberto (%s), com o token depois do #',
    (origin) => {
      vi.stubGlobal('window', { location: { origin } })
      expect(linkDoConvite('aBc-123_x')).toBe(`${origin}/convite#aBc-123_x`)
    },
  )

  it('monta o link sobre outro endereço', () => {
    expect(linkDoConvite('aBc', 'http://localhost:5173')).toBe('http://localhost:5173/convite#aBc')
  })
})

describe('linkDaTv e linkDaTelaDeTv', () => {
  it('o endereço curto da TV é o /tv do endereço em que o painel está aberto, sem token', () => {
    vi.stubGlobal('window', { location: { origin: 'https://fhdod.org.br' } })
    expect(linkDaTv()).toBe('https://fhdod.org.br/tv')
    expect(linkParaLer(linkDaTv())).toBe('fhdod.org.br/tv')
  })

  it('o link da tela leva o token depois do #', () => {
    expect(linkDaTelaDeTv('jIWDi92T', 'http://localhost:5173')).toBe('http://localhost:5173/tv#jIWDi92T')
  })
})
