// Tela cheia na TV. Os navegadores só deixam entrar nela durante um toque ou uma tecla, e os das TVs mais antigas
// (antes do Chromium 71) só conhecem o nome com o prefixo `webkit`, que não devolve uma Promise.

type RaizComPrefixo = HTMLElement & { webkitRequestFullscreen?: () => void }
type DocumentoComPrefixo = Document & { webkitFullscreenElement?: Element | null }

/** Pede a tela cheia, se ainda não está nela. Se o navegador recusar, a TV segue sem tela cheia, sem erro. */
export function entrarEmTelaCheia(documento: Document = document) {
  const doc = documento as DocumentoComPrefixo
  if (doc.fullscreenElement || doc.webkitFullscreenElement) return
  const raiz = doc.documentElement as RaizComPrefixo
  try {
    const pedido = raiz.requestFullscreen ? raiz.requestFullscreen() : raiz.webkitRequestFullscreen?.()
    if (pedido && typeof pedido.catch === 'function') pedido.catch(() => undefined)
  } catch {
    // fora de um toque ou de uma tecla, alguns navegadores lançam o erro em vez de recusar a Promise
  }
}
