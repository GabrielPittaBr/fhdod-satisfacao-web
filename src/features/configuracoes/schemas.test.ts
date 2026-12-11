import { describe, expect, it } from 'vitest'
import { mudancasDoTotem, totemSchema, valoresDoTotem, type TemposDoTotem } from './schemas'

// faixas diferentes das de hoje: se um número estivesse fixo no front, estes testes quebrariam
const TOTEM: TemposDoTotem = {
  reinicioSegundos: { valor: 21, padrao: 25, minimo: 20, maximo: 40 },
  inatividadeSegundos: { valor: 90, padrao: 80, minimo: 70, maximo: 500 },
}
const ATUAIS = { reinicioSegundos: 21, inatividadeSegundos: 90 }

/** As mensagens de cada campo, como o formulário as recebe. */
function erros(dados: Partial<typeof ATUAIS>) {
  const resultado = totemSchema(TOTEM).safeParse({ ...ATUAIS, ...dados })
  return resultado.success ? [] : resultado.error.issues.map((e) => [e.path.join('.'), e.message])
}

describe('a validação dos tempos do totem', () => {
  it('aceita as duas pontas da faixa que a API mandou', () => {
    expect(erros({ reinicioSegundos: 20, inatividadeSegundos: 70 })).toEqual([])
    expect(erros({ reinicioSegundos: 40, inatividadeSegundos: 500 })).toEqual([])
  })

  it.each([
    ['abaixo da faixa', 19],
    ['acima da faixa', 41],
    ['quebrado', 20.5],
    ['vazio', NaN],
  ])('avisa no campo o valor %s, com a faixa na mensagem', (_, reinicioSegundos) => {
    expect(erros({ reinicioSegundos })).toEqual([
      ['reinicioSegundos', 'Use um número inteiro de segundos, de 20 a 40'],
    ])
  })

  it('cada campo tem a sua faixa', () => {
    expect(erros({ inatividadeSegundos: 30 })).toEqual([
      ['inatividadeSegundos', 'Use um número inteiro de segundos, de 70 a 500'],
    ])
  })
})

describe('o que vai no envio', () => {
  it('o formulário começa com os valores que valem agora, e não com os padrões', () => {
    expect(valoresDoTotem(TOTEM)).toEqual(ATUAIS)
  })

  it('só o campo que mudou', () => {
    expect(mudancasDoTotem({ ...ATUAIS, reinicioSegundos: 25 }, TOTEM)).toEqual({ reinicioSegundos: 25 })
    expect(mudancasDoTotem({ ...ATUAIS, inatividadeSegundos: 80 }, TOTEM)).toEqual({
      inatividadeSegundos: 80,
    })
    expect(mudancasDoTotem({ reinicioSegundos: 25, inatividadeSegundos: 80 }, TOTEM)).toEqual({
      reinicioSegundos: 25,
      inatividadeSegundos: 80,
    })
  })

  it('nada, quando nenhum mudou', () => {
    expect(mudancasDoTotem(ATUAIS, TOTEM)).toBeNull()
  })
})
