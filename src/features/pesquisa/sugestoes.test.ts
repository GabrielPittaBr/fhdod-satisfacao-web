import { describe, expect, it } from 'vitest'
import type { SugestoesDoComentario } from '@/lib/api/tipos'
import { cabeNaCaixa, colocarSugestao, jaNaCaixa, sugestoesDoSetor, sugestoesDoTipo } from './sugestoes'

describe('tocar numa sugestão', () => {
  it('com a caixa vazia, a frase vira o texto', () => {
    expect(colocarSugestao('', 'Esperei muito tempo', 500)).toBe('Esperei muito tempo')
    expect(colocarSugestao('  \n', 'Esperei muito tempo', 500)).toBe('Esperei muito tempo')
  })

  it('põe a frase no fim do que já está escrito, como uma frase nova', () => {
    expect(colocarSugestao('Esperei muito tempo', 'Faltou informação', 500)).toBe(
      'Esperei muito tempo. Faltou informação',
    )
    expect(colocarSugestao('A recepção demorou!  ', 'Faltou informação', 500)).toBe(
      'A recepção demorou! Faltou informação',
    )
    expect(colocarSugestao('Na recepção,', 'Faltou informação', 500)).toBe('Na recepção, faltou informação')
  })

  it('tocar de novo numa frase que já está na caixa não a repete, nem com maiúsculas diferentes', () => {
    const texto = colocarSugestao('', 'Esperei muito tempo', 500)
    expect(colocarSugestao(texto, 'Esperei muito tempo', 500)).toBe(texto)
    expect(colocarSugestao('esperei MUITO tempo', 'Esperei muito tempo', 500)).toBe('esperei MUITO tempo')
  })

  it('a frase que a pessoa já mudou continua valendo como estando na caixa', () => {
    const editado = 'Esperei muito tempo, quase duas horas'
    expect(jaNaCaixa(editado, 'Esperei muito tempo')).toBe(true)
    expect(colocarSugestao(editado, 'Esperei muito tempo', 500)).toBe(editado)
  })

  it('só conta a frase inteira: um pedaço de palavra não é a frase', () => {
    expect(jaNaCaixa('Faltou informações', 'Faltou informação')).toBe(false)
    expect(jaNaCaixa('Na sala: faltou informação.', 'Faltou informação')).toBe(true)
  })

  it('não passa do limite de letras: a frase que não cabe não entra, e o texto fica como estava', () => {
    const texto = 'a'.repeat(480)
    expect(cabeNaCaixa(texto, 'Esperei muito tempo', 500)).toBe(false)
    expect(colocarSugestao(texto, 'Esperei muito tempo', 500)).toBe(texto)
    // no limite exato, cabe
    const quase = 'a'.repeat(500 - 'Esperei muito tempo'.length - 2)
    expect(colocarSugestao(quase, 'Esperei muito tempo', 500)).toHaveLength(500)
  })

  it('a frase que já está na caixa conta como cabendo, mesmo com a caixa cheia', () => {
    const cheia = `Esperei muito tempo. ${'a'.repeat(479)}`
    expect(cheia).toHaveLength(500)
    expect(cabeNaCaixa(cheia, 'Esperei muito tempo', 500)).toBe(true)
  })
})

const DO_PRONTO_ATENDIMENTO: SugestoesDoComentario = {
  ELOGIO: ['A equipe foi muito atenciosa'],
  RECLAMACAO: ['Esperei muito tempo', 'A sala de espera estava cheia'],
  SUGESTAO: ['Mais cadeiras na sala de espera'],
  OUTRO: [],
}
const DO_LABORATORIO: SugestoesDoComentario = {
  ELOGIO: ['A coleta foi rápida'],
  RECLAMACAO: ['O resultado demorou'],
  SUGESTAO: [],
  OUTRO: [],
}

describe('as sugestões do comentário', () => {
  it('mudam com o tipo escolhido', () => {
    expect(sugestoesDoTipo(DO_PRONTO_ATENDIMENTO, 'RECLAMACAO')).toEqual([
      'Esperei muito tempo',
      'A sala de espera estava cheia',
    ])
    expect(sugestoesDoTipo(DO_PRONTO_ATENDIMENTO, 'ELOGIO')).toEqual(['A equipe foi muito atenciosa'])
  })

  it('sem sugestões no tipo, ou no setor, a lista vem vazia e a tela fica sem os botões', () => {
    expect(sugestoesDoTipo(DO_PRONTO_ATENDIMENTO, 'OUTRO')).toEqual([])
    expect(sugestoesDoTipo(undefined, 'ELOGIO')).toEqual([])
  })

  it('na pesquisa geral, mudam com o setor de "Sobre qual setor?"', () => {
    const setores = [
      { slug: 'laboratorio', sugestoesDoComentario: DO_LABORATORIO },
      { slug: 'pronto-atendimento', sugestoesDoComentario: DO_PRONTO_ATENDIMENTO },
      { slug: 'raio-x' },
    ]
    expect(sugestoesDoTipo(sugestoesDoSetor(setores, 'laboratorio'), 'RECLAMACAO')).toEqual([
      'O resultado demorou',
    ])
    expect(sugestoesDoTipo(sugestoesDoSetor(setores, 'pronto-atendimento'), 'RECLAMACAO')).toEqual([
      'Esperei muito tempo',
      'A sala de espera estava cheia',
    ])
    expect(sugestoesDoSetor(setores, 'raio-x')).toBeUndefined()
    expect(sugestoesDoSetor(setores, null)).toBeUndefined()
  })
})
