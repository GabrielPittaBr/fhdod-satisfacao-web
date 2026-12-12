import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TelaDoCodigo } from './TelaDoCodigo'

// As teclas, as setas e os números do controle estão nos testes de `codigo.ts` e `teclado.ts`, que guardam as
// regras da tela; aqui, o que ela desenha.
const desenhar = () =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <TelaDoCodigo aoAtivar={() => undefined} />
    </QueryClientProvider>,
  )

describe('a tela do código, na TV', () => {
  it('tem o logo, o título, onde achar o código e as seis casas, em dois grupos de três', () => {
    const html = desenhar()
    expect(html).toContain('alt="FHDOD, Fundação Hospitalar Dr. Oswaldo Diesel"')
    expect(html).toContain('<h1')
    expect(html).toContain('Digite o código de 6 números')
    expect(html).toContain('O código aparece no painel do sistema, em Telas de TV')
    expect(html.match(/class="tv-casa\b/g)).toHaveLength(6)
    expect(html.match(/class="tv-grupo\b/g)).toHaveLength(2)
  })

  it('tem o teclado próprio, de 0 a 9 e "Apagar", com o canto vazio fora do leitor de tela', () => {
    const html = desenhar()
    const teclas = [...html.matchAll(/<button[^>]*class="tv-tecla[^"]*"[^>]*>([^<]*)<\/button>/g)].map(
      ([, rotulo]) => rotulo,
    )
    expect(teclas).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Apagar'])
    expect(html).toContain('role="group" aria-label="Teclado de números"')
    expect(html).toMatch(/<span aria-hidden="true" class="tv-tecla tv-tecla-vazia">/)
  })

  it('não tem campo de texto: o teclado do sistema da TV não abre por cima', () => {
    const html = desenhar()
    expect(html).not.toContain('<input')
    expect(html).not.toContain('contenteditable')
  })

  it('os erros e a contagem dos números são anunciados ao leitor de tela', () => {
    const html = desenhar()
    expect(html).toContain('role="alert"')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('0 de 6 números digitados.')
  })
})
