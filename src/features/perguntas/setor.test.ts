import { describe, expect, it } from 'vitest'
import { enderecoDasPerguntas, setorDaPagina } from './setor'

// na ordem do GET /setores, que é a alfabética
const setores = [{ id: 4 }, { id: 2 }, { id: 9 }]

describe('setor da página de perguntas', () => {
  it('é o do endereço, quando o endereço traz um', () => {
    expect(setorDaPagina('2', setores)).toBe(2)
    expect(setorDaPagina('9', setores)).toBe(9)
  })

  it('sem ?setor=, é o primeiro da lista, na ordem do GET /setores', () => {
    expect(setorDaPagina(null, setores)).toBe(4)
    expect(setorDaPagina('', setores)).toBe(4)
  })

  it('um setor fora da lista continua escolhido: quem diz se a pessoa pode vê-lo é a API', () => {
    expect(setorDaPagina('31', setores)).toBe(31)
  })

  it.each(['abc', '0', '-2', '2.5', '02', ' 2', '1e3', '99999999999999999999'])(
    'um endereço que não traz um ID (%j) cai no primeiro setor, como os filtros do dashboard',
    (noEndereco) => {
      expect(setorDaPagina(noEndereco, setores)).toBe(4)
    },
  )

  it('as perguntas gerais são o `null`, mesmo sem setor nenhum na lista', () => {
    expect(setorDaPagina('gerais', setores)).toBeNull()
    expect(setorDaPagina('gerais', [])).toBeNull()
    expect(enderecoDasPerguntas(null)).toBe('/painel/perguntas?setor=gerais')
  })

  it('sem setor nenhum na lista, não há o que mostrar, nem com o setor no endereço', () => {
    expect(setorDaPagina(null, [])).toBeUndefined()
    expect(setorDaPagina('2', [])).toBeUndefined()
  })

  it('o endereço da página leva o setor escolhido', () => {
    expect(enderecoDasPerguntas(7)).toBe('/painel/perguntas?setor=7')
    expect(enderecoDasPerguntas('a&b')).toBe('/painel/perguntas?setor=a%26b')
  })
})
