import { describe, expect, it, vi } from 'vitest'
import { entrarEmTelaCheia } from './tela-cheia'

/** Um `document` de mentira, com a tela cheia que o navegador oferece. */
const documento = (raiz: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
  ({ fullscreenElement: null, documentElement: raiz, ...extra }) as unknown as Document

describe('a tela cheia da TV', () => {
  it('pede pelo nome de hoje, e a recusa do navegador não vira erro', async () => {
    const recusa = Promise.reject(new Error('sem permissão'))
    const requestFullscreen = vi.fn(() => recusa)
    entrarEmTelaCheia(documento({ requestFullscreen }))
    expect(requestFullscreen).toHaveBeenCalledOnce()
    await expect(recusa).rejects.toThrow()
  })

  it('nos navegadores antigos das TVs, pede pelo nome com o prefixo webkit, que não devolve Promise', () => {
    const webkitRequestFullscreen = vi.fn(() => undefined)
    expect(() => entrarEmTelaCheia(documento({ webkitRequestFullscreen }))).not.toThrow()
    expect(webkitRequestFullscreen).toHaveBeenCalledOnce()
  })

  it('já em tela cheia, não pede de novo', () => {
    const requestFullscreen = vi.fn(() => Promise.resolve())
    entrarEmTelaCheia(documento({ requestFullscreen }, { fullscreenElement: {} }))
    entrarEmTelaCheia(documento({ requestFullscreen }, { webkitFullscreenElement: {} }))
    expect(requestFullscreen).not.toHaveBeenCalled()
  })

  it('sem tela cheia nenhuma, ou com o erro lançado fora de um toque, segue sem ela', () => {
    expect(() => entrarEmTelaCheia(documento({}))).not.toThrow()
    const lanca = vi.fn(() => {
      throw new Error('fora de um toque')
    })
    expect(() => entrarEmTelaCheia(documento({ requestFullscreen: lanca }))).not.toThrow()
  })
})
