import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { NotasDasConfiguracoes } from '../schemas'
import { FormularioDasNotas } from './FormularioDasNotas'

const desenhar = (notas: NotasDasConfiguracoes) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <FormularioDasNotas notas={notas} />
    </QueryClientProvider>,
  )

// valores, faixas e padrões diferentes dos de hoje: a tela mostra os que a API mandou
const NOTAS: NotasDasConfiguracoes = {
  npsLimiteBaixa: { valor: 5, padrao: 6, minimo: 3, maximo: 7 },
  npsLimiteBaixissima: { valor: 2, padrao: 2, minimo: 0, maximo: 4 },
  escalaLimiteBaixa: { valor: 3, padrao: 3, minimo: 2, maximo: 4 },
  escalaLimiteBaixissima: { valor: 1, padrao: 1, minimo: 1, maximo: 3 },
  escalaMotivoAteNota: { valor: 3, padrao: 2, minimo: 1, maximo: 4 },
}

/** O texto da tela, sem as tags, para ler as frases como a pessoa as lê. */
const texto = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

describe('as notas na tela', () => {
  it('cada escolha oferece só a faixa que a API mandou', () => {
    const tela = desenhar(NOTAS)
    const opcoes = [...tela.matchAll(/<option value="(\d+)"[^>]*>([^<]+)<\/option>/g)].map(
      ([, , rotulo]) => rotulo,
    )
    // a baixa de 0 a 10, de 3 a 7; a baixíssima, de 0 a 4; e as três de 1 a 5, com os rostinhos
    expect(opcoes.slice(0, 5)).toEqual(['até 3', 'até 4', 'até 5', 'até 6', 'até 7'])
    expect(opcoes.slice(5, 10)).toEqual(['até 0', 'até 1', 'até 2', 'até 3', 'até 4'])
    expect(opcoes.slice(10, 13)).toEqual(['até 2 (Ruim)', 'até 3 (Regular)', 'até 4 (Bom)'])
  })

  it('mostra o resultado em palavras, com os valores de agora', () => {
    const tela = texto(desenhar(NOTAS))
    expect(tela).toContain('Como fica: De 0 a 2, baixíssima; de 3 a 5, baixa; de 6 a 10, normal.')
    expect(tela).toContain(
      'Como fica: Nota 1 (Muito ruim), baixíssima; de 2 (Ruim) a 3 (Regular), baixa; de 4 (Bom) a 5 (Muito bom), normal.',
    )
    expect(tela).toContain('Como fica: As notas de 1 (Muito ruim) a 3 (Regular) abrem a pergunta')
  })

  it('cada nota diz o padrão que a API mandou', () => {
    const tela = texto(desenhar(NOTAS))
    expect(tela).toContain('O padrão é até 6.')
    expect(tela).toContain('O padrão é até 2 (Ruim).')
  })

  it('"Voltar ao padrão" só aparece na nota que está diferente dele, com o nome completo', () => {
    const botoes = desenhar(NOTAS).match(/aria-label="Voltar ao padrão[^"]*"/g)
    expect(botoes).toEqual([
      'aria-label="Voltar ao padrão: Nota baixa de 0 a 10"',
      'aria-label="Voltar ao padrão: Perguntar o que não foi bom"',
    ])
  })
})
