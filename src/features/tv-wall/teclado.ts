// O teclado da tela do código da TV (ticket 31). Quem está na frente da TV quase sempre só tem o controle remoto:
// as setas andam pelas teclas da tela, o OK aperta a que está em destaque, e as teclas de número do controle (ou de
// um teclado ligado à TV) digitam direto. Não há campo de texto, para o teclado do sistema da TV não abrir por cima.
//
// Os navegadores das TVs mais antigas nem sempre preenchem o `key` do evento, por isso o `keyCode` vale junto.

/** Uma tecla da tela: um algarismo ou "Apagar". */
export type Tecla = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'apagar'

/**
 * As teclas, linha a linha, como no teclado de números do telefone: o 0 embaixo do 8 e o "Apagar" à direita dele.
 * O canto de baixo, à esquerda, fica vazio.
 */
export const LINHAS_DO_TECLADO: readonly (readonly (Tecla | null)[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  [null, '0', 'apagar'],
]

export interface Posicao {
  linha: number
  coluna: number
}

export type Direcao = 'cima' | 'baixo' | 'esquerda' | 'direita'

/** A tecla que fica no destaque ao abrir a tela: o 1, onde a leitura começa. */
export const POSICAO_INICIAL: Posicao = { linha: 0, coluna: 0 }

export const teclaEm = ({ linha, coluna }: Posicao): Tecla | null =>
  LINHAS_DO_TECLADO[linha]?.[coluna] ?? null

export function posicaoDa(tecla: Tecla): Posicao {
  const linha = LINHAS_DO_TECLADO.findIndex((teclas) => teclas.includes(tecla))
  return { linha, coluna: LINHAS_DO_TECLADO[linha]!.indexOf(tecla) }
}

/**
 * Para onde o destaque vai com uma seta. Nas bordas ele fica onde está, sem dar a volta, para quem aperta a seta
 * várias vezes não se perder. Descendo do 7 para o canto vazio, ele vai para o 0, a tecla mais perto.
 */
export function mover(posicao: Posicao, direcao: Direcao): Posicao {
  const passo = { cima: [-1, 0], baixo: [1, 0], esquerda: [0, -1], direita: [0, 1] } as const
  const [dl, dc] = passo[direcao]
  let { linha, coluna } = posicao
  for (;;) {
    linha += dl
    coluna += dc
    const teclas = LINHAS_DO_TECLADO[linha]
    if (!teclas || coluna < 0 || coluna >= teclas.length) return posicao
    if (teclas[coluna]) return { linha, coluna }
    // casa vazia: subindo ou descendo, vai para a tecla mais perto na mesma linha; de lado, pula a casa
    if (dl !== 0) {
      const perto = teclas.findIndex((tecla, i) => tecla !== null && Math.abs(i - coluna) === 1)
      return perto === -1 ? posicao : { linha, coluna: perto }
    }
  }
}

/** O que uma tecla do controle ou do teclado quer dizer na tela do código. */
export type Comando =
  | { tipo: 'numero'; tecla: Tecla }
  | { tipo: 'apagar' }
  | { tipo: 'mover'; direcao: Direcao }
  | { tipo: 'ok' }
  /** O "Voltar" do controle: apaga um número, quando há algum, e senão fica com o navegador. */
  | { tipo: 'voltar' }

/** O pedaço do `KeyboardEvent` que a tela lê. */
export interface EventoDeTecla {
  key?: string
  keyCode?: number
  ctrlKey?: boolean
  altKey?: boolean
  metaKey?: boolean
}

const SETAS: Record<string, Direcao> = {
  ArrowUp: 'cima',
  Up: 'cima',
  ArrowDown: 'baixo',
  Down: 'baixo',
  ArrowLeft: 'esquerda',
  Left: 'esquerda',
  ArrowRight: 'direita',
  Right: 'direita',
}
const SETAS_POR_CODIGO: Record<number, Direcao> = { 37: 'esquerda', 38: 'cima', 39: 'direita', 40: 'baixo' }
/** O "Voltar" do controle: 461 nas LG (webOS) e 10009 nas Samsung (Tizen). */
const VOLTAR_DO_CONTROLE = [461, 10009]

export function comandoDaTecla(evento: EventoDeTecla): Comando | null {
  // atalhos do navegador (Ctrl+R, Alt+←) continuam com ele
  if (evento.ctrlKey || evento.altKey || evento.metaKey) return null
  const { key = '', keyCode = 0 } = evento
  if (/^[0-9]$/.test(key)) return { tipo: 'numero', tecla: key as Tecla }
  // números da fileira de cima (48 a 57) e do teclado numérico (96 a 105), quando o `key` não vem
  if (keyCode >= 48 && keyCode <= 57) return { tipo: 'numero', tecla: String(keyCode - 48) as Tecla }
  if (keyCode >= 96 && keyCode <= 105) return { tipo: 'numero', tecla: String(keyCode - 96) as Tecla }
  if (key === 'Backspace' || key === 'Delete' || keyCode === 8 || keyCode === 46) return { tipo: 'apagar' }
  const direcao = SETAS[key] ?? SETAS_POR_CODIGO[keyCode]
  if (direcao) return { tipo: 'mover', direcao }
  if (key === 'Enter' || keyCode === 13) return { tipo: 'ok' }
  if (key === 'GoBack' || key === 'BrowserBack' || VOLTAR_DO_CONTROLE.includes(keyCode))
    return { tipo: 'voltar' }
  return null
}
