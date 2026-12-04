import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type * as QrCodeReact from 'qrcode.react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { linkDaPesquisaGeral } from '@/lib/links'
import { QrDaPesquisaGeral } from './QrDaPesquisaGeral'

// Guarda o que a TV pede ao QRCodeSVG e desenha o código de verdade, para conferir o link e as cores.
const pedidos = vi.hoisted(() => [] as ComponentProps<typeof QrCodeReact.QRCodeSVG>[])
vi.mock('qrcode.react', async (original) => {
  const real = await original<typeof QrCodeReact>()
  const { createElement } = await import('react')
  return {
    ...real,
    QRCodeSVG: (props: ComponentProps<typeof real.QRCodeSVG>) => {
      pedidos.push(props)
      return createElement(real.QRCodeSVG, props)
    },
  }
})

beforeEach(() => {
  pedidos.length = 0
  // os testes rodam no Node: o window é de mentira, só com o endereço do site
  vi.stubGlobal('window', { location: { origin: 'https://fhdod.org.br' } })
})
afterEach(() => vi.unstubAllGlobals())

describe('QrDaPesquisaGeral', () => {
  it('leva à pesquisa geral, o mesmo link que Setores imprime', () => {
    renderToStaticMarkup(<QrDaPesquisaGeral />)
    expect(pedidos.map((p) => p.value)).toEqual(['https://fhdod.org.br/avaliar'])
    expect(pedidos.map((p) => p.value)).toEqual([linkDaPesquisaGeral()])
  })

  it('desenha os módulos escuros sobre o fundo branco, com 4 módulos de margem', () => {
    const html = renderToStaticMarkup(<QrDaPesquisaGeral />)
    expect(pedidos.map((p) => p.marginSize)).toEqual([4])
    expect(html).toContain('fill="#FFFFFF"')
    expect(html).toContain('fill="#000000"')
  })

  it('escreve o endereço sem o https://, para quem não consegue ler o código', () => {
    const html = renderToStaticMarkup(<QrDaPesquisaGeral />)
    expect(html).toContain('>fhdod.org.br/avaliar</p>')
    expect(html).not.toContain('https://')
  })

  it('fala com o paciente, sem "NPS"', () => {
    expect(renderToStaticMarkup(<QrDaPesquisaGeral />)).not.toMatch(/NPS/)
  })
})
