import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EscolhaDeSugestoes } from './EscolhaDeSugestoes'

const CATALOGO = ['Esperei muito tempo', 'Faltou informação', 'Faltou cordialidade', 'Tinha muito barulho']
const nada = () => undefined

const desenhar = (valor: string[], erro?: string) =>
  renderToStaticMarkup(
    <EscolhaDeSugestoes
      legenda="Frases para o motivo"
      catalogo={CATALOGO}
      valor={valor}
      erro={erro}
      aoMudar={nada}
    />,
  )

/** Cada caixa de marcar, com a frase do rótulo dela. */
function caixas(html: string) {
  return [...html.matchAll(/<label[^>]*>(<input[^>]*>)<span[^>]*>(.*?)<\/span><\/label>/g)].map(
    ([, input, frase]) => ({
      frase: frase!.replace(/<[^>]+>/g, ''),
      marcada: /\schecked=""/.test(input!),
      desabilitada: /\sdisabled=""/.test(input!),
    }),
  )
}

describe('a escolha das sugestões', () => {
  it('mostra quantas foram escolhidas, de 5, e as frases do catálogo para marcar', () => {
    const html = desenhar(['Faltou informação'])
    expect(html).toContain('1 de 5')
    expect(caixas(html)).toEqual([
      { frase: 'Esperei muito tempo', marcada: false, desabilitada: false },
      { frase: 'Faltou informação', marcada: true, desabilitada: false },
      { frase: 'Faltou cordialidade', marcada: false, desabilitada: false },
      { frase: 'Tinha muito barulho', marcada: false, desabilitada: false },
    ])
  })

  it('com 5 escolhidas, as outras frases ficam desabilitadas e a tela diz para desmarcar uma', () => {
    const html = desenhar([
      'Esperei muito tempo',
      'Faltou informação',
      'Faltou cordialidade',
      'O estacionamento estava lotado',
      'Frio na sala de espera',
    ])
    expect(html).toContain('5 de 5')
    expect(html).toContain('Para marcar outra, desmarque uma.')
    expect(caixas(html).filter(({ desabilitada }) => desabilitada)).toEqual([
      { frase: 'Tinha muito barulho', marcada: false, desabilitada: true },
    ])
  })

  it('a frase própria aparece marcada depois das do catálogo, para dar para desmarcar', () => {
    const lista = caixas(desenhar(['O estacionamento estava lotado', 'esperei muito tempo']))
    expect(lista.at(-1)).toEqual({
      frase: 'O estacionamento estava lotado (escrita aqui)',
      marcada: true,
      desabilitada: false,
    })
    // a mesma frase do catálogo com outras maiúsculas é a do catálogo, marcada, e não uma frase própria
    expect(lista[0]).toEqual({ frase: 'Esperei muito tempo', marcada: true, desabilitada: false })
    expect(lista).toHaveLength(CATALOGO.length + 1)
  })

  it('o campo da frase própria aceita até 80 caracteres', () => {
    const campo = /<input[^>]*name="sugestao-nova"[^>]*>/.exec(desenhar([]))?.[0]
    expect(campo).toContain('maxLength="80"')
  })

  it('mostra o erro que a API mandou para a lista, ligado ao grupo', () => {
    const html = desenhar(['Esperei muito tempo'], 'As sugestões não podem se repetir')
    const id = /<fieldset[^>]*aria-describedby="([^"]+)"/.exec(html)?.[1]
    expect(html).toMatch(new RegExp(`<p id="${id}"[^>]*>As sugestões não podem se repetir</p>`))
  })
})
