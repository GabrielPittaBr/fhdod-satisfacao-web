import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { DadosDoCodigo } from './JanelaDoCodigo'

let CorpoDoCodigo: typeof import('./JanelaDoCodigo').CorpoDoCodigo
beforeAll(async () => {
  // o endereço da TV usa o de onde o painel está aberto
  vi.stubGlobal('window', { location: { origin: 'https://fhdod.org.br' } })
  ;({ CorpoDoCodigo } = await import('./JanelaDoCodigo'))
})
afterAll(() => vi.unstubAllGlobals())

// código e token de mentira, só para o teste; 21:40 em UTC são 18:40 em Brasília
const CODIGO = { codigoDeAcesso: '048213', expiraEm: '2026-11-24T21:40:00.000Z' }
const NOVA: DadosDoCodigo = {
  nome: 'Recepção principal',
  codigo: CODIGO,
  token: 'tokendeteste123',
  jaAberta: false,
}
const desenhar = (dados: DadosDoCodigo) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <CorpoDoCodigo dados={dados} />
    </MemoryRouter>,
  )

describe('a janela do código, em Telas de TV', () => {
  it('tem os dois passos: o endereço sem o https:// e o código em dois grupos, com o prazo de Brasília', () => {
    const html = desenhar(NOVA)
    expect(html).toContain('1. Abra na TV')
    expect(html).toContain('>fhdod.org.br/tv</p>')
    expect(html).not.toContain('https://fhdod.org.br/tv<')
    expect(html).toContain('2. Digite o código')
    expect(html).toContain('>048 213</p>')
    expect(html).toContain('Vale até <strong class="text-foreground">18:40</strong> (horário de Brasília)')
    expect(html).toContain('Copiar instruções')
  })

  it('na tela nova, o link fica em segundo plano, com o aviso de usar um ou outro', () => {
    const html = desenhar(NOVA)
    expect(html).toContain('<details')
    expect(html).toContain('Prefere o link?')
    expect(html).toContain('https://fhdod.org.br/tv#tokendeteste123')
    expect(html).toContain(
      'Use o link ou o código, não os dois: depois que o código for digitado, este link deixa de abrir.',
    )
    // o código vem antes do link
    expect(html.indexOf('2. Digite o código')).toBeLessThan(html.indexOf('Prefere o link?'))
  })

  it('em "Gerar código", a janela vem sem o link', () => {
    const html = desenhar({ nome: 'Recepção principal', codigo: CODIGO, jaAberta: false })
    expect(html).not.toContain('Prefere o link?')
    expect(html).not.toContain('/tv#')
  })

  it('avisa que a TV de hoje sai do ar quando a tela já foi aberta', () => {
    const aviso = 'Quando o código for digitado, a TV que usa esta tela hoje para de mostrar os números'
    expect(desenhar({ nome: 'Recepção principal', codigo: CODIGO, jaAberta: true })).toContain(aviso)
    expect(desenhar(NOVA)).not.toContain(aviso)
  })

  it('o código aparece uma vez só e não vai no link', () => {
    const html = desenhar(NOVA)
    expect(html.match(/048 213/g)).toHaveLength(1)
    expect(html).not.toContain('048213</')
  })
})
