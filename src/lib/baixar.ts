// Salvar no aparelho um arquivo que a API gerou, como as exportações e o modelo da planilha de escala.
import type { Arquivo } from '@/lib/api/cliente'

/** Salva o arquivo com o nome que a API deu, pelo download do próprio navegador. */
export function baixar({ nome, conteudo }: Arquivo) {
  const url = URL.createObjectURL(conteudo)
  const link = Object.assign(document.createElement('a'), { href: url, download: nome })
  document.body.append(link)
  link.click()
  link.remove()
  // o navegador lê o arquivo depois do clique: liberado na hora, o download pode não sair em alguns navegadores
  setTimeout(() => URL.revokeObjectURL(url), 40_000)
}
