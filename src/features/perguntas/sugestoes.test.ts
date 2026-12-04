import { describe, expect, it } from 'vitest'
import {
  CATALOGO_DO_COMENTARIO,
  CATALOGO_DO_MOTIVO,
  LIMITE_DA_SUGESTAO,
  MAXIMO_DE_SUGESTOES,
  adicionarSugestao,
  alternarSugestao,
  frasesProprias,
  mesmaFrase,
} from './sugestoes'

const CINCO = [
  'Esperei muito tempo',
  'Faltou informação',
  'Faltou cordialidade',
  'Tinha muito barulho',
  'Frio',
]

describe('o catálogo', () => {
  const listas = { motivo: CATALOGO_DO_MOTIVO, ...CATALOGO_DO_COMENTARIO }

  it.each(Object.entries(listas))(
    '%s: frases que a API aceita, sem repetir e com espaço para escolher',
    (_, lista) => {
      expect(lista.length).toBeGreaterThanOrEqual(4)
      for (const frase of lista) {
        expect(frase).toBe(frase.trim())
        expect(frase.length).toBeGreaterThan(0)
        expect(frase.length).toBeLessThanOrEqual(LIMITE_DA_SUGESTAO)
      }
      const semMaiusculas = new Set(lista.map((frase) => frase.toLocaleLowerCase('pt-BR')))
      expect(semMaiusculas.size).toBe(lista.length)
    },
  )

  it('não marca o gênero de quem responde', () => {
    // a primeira pessoa com uma palavra que concorda com quem fala ("Fui mal atendido", "Fiquei preocupada") fica
    // de fora; "Me senti em boas mãos" e "O lugar estava sujo" valem, porque não dizem o gênero de quem responde
    const marcado =
      /(^|\s)(fui|fiquei|sou|estou|estive|me senti)\s+((muito|bem|mal|tão)\s+)?\p{L}+[oa]s?(\s|$)/iu
    for (const frase of [...CATALOGO_DO_MOTIVO, ...Object.values(CATALOGO_DO_COMENTARIO).flat()]) {
      expect(frase).not.toMatch(marcado)
    }
    // a conferência pega o que deveria pegar
    expect('Fui mal atendido').toMatch(marcado)
    expect('Fiquei preocupada').toMatch(marcado)
    expect('Me senti em boas mãos').not.toMatch(marcado)
  })
})

describe('marcar e desmarcar uma frase do catálogo', () => {
  it('marcar põe a frase no fim, na ordem em que foi marcada', () => {
    expect(alternarSugestao(['Faltou informação'], 'Esperei muito tempo')).toEqual([
      'Faltou informação',
      'Esperei muito tempo',
    ])
  })

  it('desmarcar tira a frase, também com maiúsculas diferentes', () => {
    expect(alternarSugestao(['esperei muito tempo', 'Faltou informação'], 'Esperei muito tempo')).toEqual([
      'Faltou informação',
    ])
  })

  it(`não passa de ${MAXIMO_DE_SUGESTOES}: com a lista cheia, marcar não muda nada, e desmarcar abre espaço`, () => {
    expect(CINCO).toHaveLength(MAXIMO_DE_SUGESTOES)
    expect(alternarSugestao(CINCO, 'O lugar estava sujo')).toEqual(CINCO)
    const quatro = alternarSugestao(CINCO, 'Frio')
    expect(quatro).toHaveLength(4)
    expect(alternarSugestao(quatro, 'O lugar estava sujo')).toHaveLength(5)
  })
})

describe('escrever uma frase própria', () => {
  it('entra no fim, sem os espaços das pontas', () => {
    expect(adicionarSugestao(['Faltou informação'], '  O estacionamento estava lotado ')).toEqual({
      lista: ['Faltou informação', 'O estacionamento estava lotado'],
    })
  })

  it('vazia ou só com espaços, não entra', () => {
    expect(adicionarSugestao([], '   ')).toEqual({ erro: 'Escreva a frase' })
  })

  it(`com mais de ${LIMITE_DA_SUGESTAO} caracteres, não entra; com ${LIMITE_DA_SUGESTAO}, entra`, () => {
    expect(adicionarSugestao([], 'a'.repeat(LIMITE_DA_SUGESTAO + 1))).toEqual({
      erro: `Use no máximo ${LIMITE_DA_SUGESTAO} caracteres`,
    })
    expect(adicionarSugestao([], 'a'.repeat(LIMITE_DA_SUGESTAO))).toEqual({
      lista: ['a'.repeat(LIMITE_DA_SUGESTAO)],
    })
  })

  it('não repete uma frase da lista, nem com maiúsculas diferentes', () => {
    expect(adicionarSugestao(['Esperei muito tempo'], 'ESPEREI MUITO TEMPO')).toEqual({
      erro: 'Esta frase já está na lista',
    })
  })

  it(`com ${MAXIMO_DE_SUGESTOES} frases, não entra e diz o que fazer`, () => {
    expect(adicionarSugestao(CINCO, 'O estacionamento estava lotado')).toEqual({
      erro: `Já são ${MAXIMO_DE_SUGESTOES} frases. Desmarque uma para pôr outra.`,
    })
  })

  it('fica marcada depois das do catálogo, para dar para desmarcá-la', () => {
    const lista = ['O estacionamento estava lotado', 'esperei muito tempo']
    expect(frasesProprias(lista, CATALOGO_DO_MOTIVO)).toEqual(['O estacionamento estava lotado'])
    expect(alternarSugestao(lista, 'O estacionamento estava lotado')).toEqual(['esperei muito tempo'])
  })
})

describe('a mesma frase', () => {
  it('não olha as maiúsculas nem os espaços das pontas, como a API', () => {
    expect(mesmaFrase(' Água ', 'água')).toBe(true)
    expect(mesmaFrase('Água', 'Agua')).toBe(false)
  })
})
