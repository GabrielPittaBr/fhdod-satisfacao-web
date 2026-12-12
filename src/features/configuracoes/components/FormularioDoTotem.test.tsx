import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { TemposDoTotem } from '../schemas'
import { FormularioDoTotem } from './FormularioDoTotem'

const desenhar = (totem: TemposDoTotem) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <FormularioDoTotem totem={totem} />
    </QueryClientProvider>,
  )

// faixas e padrões diferentes dos de hoje: a tela mostra os que a API mandou
const TOTEM: TemposDoTotem = {
  reinicioSegundos: { valor: 21, padrao: 25, minimo: 20, maximo: 40 },
  inatividadeSegundos: { valor: 80, padrao: 80, minimo: 70, maximo: 500 },
}

describe('os tempos do totem na tela', () => {
  it('cada campo mostra a faixa e o padrão que a API mandou', () => {
    const tela = desenhar(TOTEM)
    expect(tela).toContain('De 20 a 40; o padrão é 25.')
    expect(tela).toContain('De 70 a 500; o padrão é 80.')
  })

  it('"Voltar ao padrão" só aparece no campo que está diferente dele', () => {
    const botoes = desenhar(TOTEM).match(/aria-label="Voltar ao padrão[^"]*"/g)
    expect(botoes).toEqual(['aria-label="Voltar ao padrão: Tempo do agradecimento, em segundos"'])
  })
})
