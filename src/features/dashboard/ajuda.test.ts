import { describe, expect, it } from 'vitest'
import { AJUDA, ajudaDasNotasBaixas, SECOES_DO_GUIA, textosDaAjuda } from './ajuda'

describe('ajuda do dashboard', () => {
  it('o guia "Como ler os indicadores" traz cada assunto da ajuda uma vez só', () => {
    const noGuia = SECOES_DO_GUIA.flatMap((secao) => secao.assuntos)
    expect([...noGuia].sort()).toEqual(Object.keys(AJUDA).sort())
  })

  it('cada assunto tem título e pelo menos uma explicação', () => {
    for (const { titulo, paragrafos } of Object.values(AJUDA)) {
      expect(titulo).not.toBe('')
      expect(paragrafos.length).toBeGreaterThan(0)
    }
  })

  it('as regras fixas citadas são as da API: promotor, detrator e o mínimo do ranking', () => {
    expect(AJUDA.nps.paragrafos.join(' ')).toContain('9 ou 10 é promotor; 7 ou 8, neutro; de 0 a 6, detrator')
    expect(AJUDA.ranking.paragrafos.join(' ')).toContain('5 notas ou mais')
  })

  it('o NPS conta só quem deu a nota de 0 a 10, e as notas de 1 a 5 contam mesmo sem ela', () => {
    expect(AJUDA.nps.paragrafos.join(' ')).toContain('só quem chegou à nota de 0 a 10')
    expect(AJUDA.media.paragrafos.join(' ')).toContain('quem parou antes da nota de 0 a 10')
    expect(AJUDA.notasBaixas.paragrafos.join(' ')).toContain('parou antes da nota de 0 a 10 também conta')
  })
})

describe('a ajuda das notas baixas', () => {
  // limites diferentes dos padrões (6, 2, 3 e 1), nas pontas das faixas
  const LIMITES = {
    npsLimiteBaixa: 8,
    npsLimiteBaixissima: 0,
    escalaLimiteBaixa: 2,
    escalaLimiteBaixissima: 1,
  }

  it('mostra os limites que a API mandou', () => {
    const texto = ajudaDasNotasBaixas(LIMITES).paragrafos.join(' ')
    expect(texto).toContain(
      'Hoje, é baixa quando a nota de 0 a 10 é 8 ou menos ou quando alguma nota de 1 a 5 é 2 ou menos.',
    )
    expect(texto).toContain('É baixíssima quando a nota de 0 a 10 é 0 ou quando alguma nota de 1 a 5 é 1.')
  })

  it('com outros limites, outros números: nada fica fixo', () => {
    const texto = ajudaDasNotasBaixas({
      npsLimiteBaixa: 5,
      npsLimiteBaixissima: 3,
      escalaLimiteBaixa: 4,
      escalaLimiteBaixissima: 2,
    }).paragrafos.join(' ')
    expect(texto).toContain('a nota de 0 a 10 é 5 ou menos ou quando alguma nota de 1 a 5 é 4 ou menos')
    expect(texto).toContain('a nota de 0 a 10 é 3 ou menos ou quando alguma nota de 1 a 5 é 2 ou menos')
  })

  it('sem resposta da API (carregando ou com falha), explica a regra sem números', () => {
    const texto = ajudaDasNotasBaixas(null).paragrafos.join(' ')
    expect(texto).toContain('fica no limite da nota baixa ou abaixo dele')
    expect(texto).not.toMatch(/ou menos|\bé \d/)
    expect(textosDaAjuda(null).notasBaixas).toEqual(AJUDA.notasBaixas)
  })

  it('diz que as avaliações antigas seguem os limites da época, com ou sem os números', () => {
    for (const limites of [LIMITES, null])
      expect(ajudaDasNotasBaixas(limites).paragrafos.join(' ')).toContain(
        'se eles mudarem, as avaliações antigas continuam com os de antes',
      )
  })

  it('só a ajuda das notas baixas muda com os limites; o resto é o mesmo texto', () => {
    const comLimites = textosDaAjuda(LIMITES)
    expect(comLimites.nps).toBe(AJUDA.nps)
    expect(comLimites.notasBaixas).not.toEqual(AJUDA.notasBaixas)
  })
})
