import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { DadosDoConvite } from './JanelaDoConvite'

let CorpoDoConvite: typeof import('./JanelaDoConvite').CorpoDoConvite
beforeAll(async () => {
  // o link do convite usa o endereço de onde o painel está aberto
  vi.stubGlobal('window', { location: { origin: 'https://site.teste' } })
  ;({ CorpoDoConvite } = await import('./JanelaDoConvite'))
})
afterAll(() => vi.unstubAllGlobals())

// token e código de mentira, só para o teste
const DADOS: DadosDoConvite = {
  nome: 'Ana Souza',
  convite: { token: 'tokendeteste123', codigoDeAcesso: '048213', expiraEm: '2026-12-13T21:40:00.000Z' },
}
const desenhar = (dados = DADOS) =>
  renderToStaticMarkup(<CorpoDoConvite dados={dados} quemConvida="Carlos Lima" />)
const mensagem = (html: string) => /<p[^>]*whitespace-pre-wrap[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? ''

describe('a janela do convite', () => {
  it('tem os dois passos: compartilhar a mensagem e copiar o código', () => {
    const html = desenhar()
    expect(html).toContain('1. Mande a mensagem')
    expect(html).toContain('Compartilhar mensagem')
    expect(html).toContain('2. Passe o código')
    expect(html).toContain('Copiar código')
  })

  it('a mensagem leva o link do convite, e o código aparece fora dela', () => {
    const html = desenhar()
    expect(mensagem(html)).toContain('https://site.teste/convite#tokendeteste123')
    expect(mensagem(html)).toContain('Olá, Ana! Aqui é Carlos Lima, da FHDOD.')
    expect(mensagem(html)).not.toContain('048213')
    expect(html.match(/048213/g)).toHaveLength(1)
  })

  it('diz por que o código vai separado', () => {
    expect(desenhar()).toContain(
      'Passe o código por ligação ou pessoalmente. Se não der, mande em outra mensagem. Assim, quem receber só o link não entra.',
    )
  })

  it('o aviso dos setores que não foram salvos só aparece quando eles falharam', () => {
    expect(desenhar()).not.toContain('os setores não foram salvos')
    expect(desenhar({ ...DADOS, erroNosSetores: 'Sem conexão.' })).toContain(
      'A conta foi criada, mas os setores não foram salvos (Sem conexão.)',
    )
  })
})
