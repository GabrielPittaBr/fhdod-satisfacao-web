import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { escalaDoTexto, TAMANHOS_DO_TEXTO, useAcessibilidade } from './acessibilidade'

const css = readFileSync(path.resolve(import.meta.dirname, '../styles/globals.css'), 'utf-8')

describe('tamanho do texto', () => {
  afterEach(() => useAcessibilidade.setState({ tamanhoDoTexto: 'normal' }))

  it('oferece quatro níveis, do pequeno ao muito grande, sempre crescendo', () => {
    expect(TAMANHOS_DO_TEXTO.map((t) => t.rotulo)).toEqual(['Pequeno', 'Normal', 'Grande', 'Muito grande'])
    const escalas = TAMANHOS_DO_TEXTO.map((t) => t.escala)
    expect(escalas).toEqual([...escalas].sort((a, b) => a - b))
    expect(escalaDoTexto('normal')).toBe(1)
  })

  it('diminui o texto assim como aumenta', () => {
    expect(escalaDoTexto('pequeno')).toBeLessThan(1)
    expect(escalaDoTexto('muito-grande')).toBeGreaterThan(1)
  })

  it('começa no normal e guarda a escolha enquanto a pessoa navega (só em memória)', () => {
    expect(useAcessibilidade.getState().tamanhoDoTexto).toBe('normal')
    useAcessibilidade.getState().mudarTamanhoDoTexto('muito-grande')
    expect(useAcessibilidade.getState().tamanhoDoTexto).toBe('muito-grande')
    expect(escalaDoTexto(useAcessibilidade.getState().tamanhoDoTexto)).toBe(1.3)
    useAcessibilidade.getState().mudarTamanhoDoTexto('pequeno')
    expect(useAcessibilidade.getState().tamanhoDoTexto).toBe('pequeno')
    expect(escalaDoTexto(useAcessibilidade.getState().tamanhoDoTexto)).toBe(0.9)
  })

  // O Raiz.tsx põe o nível no data-texto do <html>, e o globals.css aplica a escala: um nível sem a regra no CSS
  // apareceria no menu sem mudar nada na tela.
  it.each(TAMANHOS_DO_TEXTO.filter((t) => t.valor !== 'normal'))(
    'o globals.css aplica o nível $rotulo ($escala) fora da TV e do totem',
    ({ valor, escala }) => {
      const regra = new RegExp(
        `html\\[data-texto='${valor}'\\]:not\\(\\.tv, \\.totem\\) \\{\\s*font-size: ${Math.round(escala * 100)}%;`,
      )
      expect(css).toMatch(regra)
    },
  )
})
