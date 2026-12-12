import { describe, expect, it } from 'vitest'
import {
  mudancasDaSecao,
  mudancasDoTotem,
  mudaLimite,
  notasSchema,
  textosSchema,
  totemSchema,
  valoresDaSecao,
  valoresDoTotem,
  type DadosDasNotas,
  type NotasDasConfiguracoes,
  type TemposDoTotem,
  type TextosDasConfiguracoes,
} from './schemas'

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

// limites e faixas diferentes dos padrões de hoje (6, 2, 3, 1 e 2)
const NOTAS: NotasDasConfiguracoes = {
  npsLimiteBaixa: { valor: 5, padrao: 6, minimo: 1, maximo: 8 },
  npsLimiteBaixissima: { valor: 1, padrao: 2, minimo: 0, maximo: 7 },
  escalaLimiteBaixa: { valor: 3, padrao: 3, minimo: 2, maximo: 4 },
  escalaLimiteBaixissima: { valor: 2, padrao: 1, minimo: 1, maximo: 3 },
  escalaMotivoAteNota: { valor: 3, padrao: 2, minimo: 1, maximo: 4 },
}
const NOTAS_ATUAIS: DadosDasNotas = {
  npsLimiteBaixa: 5,
  npsLimiteBaixissima: 1,
  escalaLimiteBaixa: 3,
  escalaLimiteBaixissima: 2,
  escalaMotivoAteNota: 3,
}

function errosDasNotas(dados: Partial<DadosDasNotas>) {
  const resultado = notasSchema(NOTAS).safeParse({ ...NOTAS_ATUAIS, ...dados })
  return resultado.success ? [] : resultado.error.issues.map((e) => [e.path.join('.'), e.message])
}

describe('a validação das notas', () => {
  it('aceita as pontas da faixa de cada nota, com a baixíssima abaixo da baixa', () => {
    expect(errosDasNotas({ npsLimiteBaixa: 1, npsLimiteBaixissima: 0 })).toEqual([])
    expect(errosDasNotas({ npsLimiteBaixa: 8, npsLimiteBaixissima: 7 })).toEqual([])
    expect(errosDasNotas({ escalaLimiteBaixa: 4, escalaLimiteBaixissima: 3 })).toEqual([])
    expect(errosDasNotas({ escalaMotivoAteNota: 1 })).toEqual([])
    expect(errosDasNotas({ escalaMotivoAteNota: 4 })).toEqual([])
  })

  it('a baixíssima igual à baixa ou acima dela é avisada na baixíssima, com o limite da baixa', () => {
    expect(errosDasNotas({ npsLimiteBaixissima: 5 })).toEqual([
      ['npsLimiteBaixissima', 'Escolha uma nota abaixo da nota baixa, que vai até 5'],
    ])
    expect(errosDasNotas({ npsLimiteBaixa: 1 })).toEqual([
      ['npsLimiteBaixissima', 'Escolha uma nota abaixo da nota baixa, que vai até 1'],
    ])
    // na de 1 a 5, com o nome do rostinho
    expect(errosDasNotas({ escalaLimiteBaixa: 2 })).toEqual([
      ['escalaLimiteBaixissima', 'Escolha uma nota abaixo da nota baixa, que vai até 2 (Ruim)'],
    ])
  })

  it('as duas escalas são conferidas cada uma com o seu par', () => {
    expect(errosDasNotas({ npsLimiteBaixissima: 7, escalaLimiteBaixissima: 3 })).toEqual([
      ['npsLimiteBaixissima', 'Escolha uma nota abaixo da nota baixa, que vai até 5'],
      ['escalaLimiteBaixissima', 'Escolha uma nota abaixo da nota baixa, que vai até 3 (Regular)'],
    ])
  })

  it('até qual nota perguntar o motivo não depende dos limites', () => {
    expect(
      errosDasNotas({ escalaMotivoAteNota: 4, escalaLimiteBaixa: 2, escalaLimiteBaixissima: 1 }),
    ).toEqual([])
  })

  it('a nota fora da faixa que a API mandou é avisada no campo, sem repetir o aviso da ordem', () => {
    expect(errosDasNotas({ npsLimiteBaixa: 9 })).toEqual([['npsLimiteBaixa', 'Escolha uma nota de 1 a 8']])
    expect(errosDasNotas({ escalaMotivoAteNota: 5 })).toEqual([
      ['escalaMotivoAteNota', 'Escolha uma nota de 1 a 4'],
    ])
  })
})

describe('o que vai no envio das notas', () => {
  it('o formulário começa com os valores de agora', () => {
    expect(valoresDaSecao(NOTAS)).toEqual(NOTAS_ATUAIS)
  })

  it('só o que mudou, e nada quando nada mudou', () => {
    expect(mudancasDaSecao({ ...NOTAS_ATUAIS, npsLimiteBaixa: 6 }, NOTAS)).toEqual({ npsLimiteBaixa: 6 })
    expect(mudancasDaSecao(NOTAS_ATUAIS, NOTAS)).toBeNull()
  })

  it('só um dos quatro limites pede a confirmação; o motivo sozinho, não', () => {
    expect(mudaLimite({ npsLimiteBaixissima: 0 })).toBe(true)
    expect(mudaLimite({ escalaLimiteBaixa: 4 })).toBe(true)
    expect(mudaLimite({ escalaMotivoAteNota: 1 })).toBe(false)
    expect(mudaLimite({ escalaMotivoAteNota: 1, escalaLimiteBaixissima: 1 })).toBe(true)
  })
})

describe('a validação do tamanho dos textos', () => {
  const TEXTOS: TextosDasConfiguracoes = {
    limiteCaracteres: { valor: 1200, padrao: 500, minimo: 300, maximo: 1500 },
  }
  const erro = (limiteCaracteres: number) => {
    const resultado = textosSchema(TEXTOS).safeParse({ limiteCaracteres })
    return resultado.success ? null : resultado.error.issues[0]?.message
  }

  it('aceita as pontas da faixa da API e avisa o resto, com a faixa', () => {
    expect(erro(300)).toBeNull()
    expect(erro(1500)).toBeNull()
    for (const valor of [299, 1501, 450.5, NaN])
      expect(erro(valor)).toBe('Use um número inteiro de letras, de 300 a 1.500')
  })

  it('só vai no envio quando muda', () => {
    expect(mudancasDaSecao({ limiteCaracteres: 500 }, TEXTOS)).toEqual({ limiteCaracteres: 500 })
    expect(mudancasDaSecao({ limiteCaracteres: 1200 }, TEXTOS)).toBeNull()
  })
})
