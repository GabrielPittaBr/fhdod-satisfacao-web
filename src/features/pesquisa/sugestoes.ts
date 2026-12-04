// Sugestões de resposta na pesquisa: as frases prontas que a API manda, para a pessoa tocar e pôr na caixa de
// texto, onde dá para mudar antes de enviar. O texto continua livre: a frase é texto como outro qualquer.
import type { SetorDaPesquisa, SugestoesDoComentario, TipoComentario } from '@/lib/api/tipos'

const minusculas = (texto: string) => texto.toLocaleLowerCase('pt-BR')
const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * A frase já está na caixa, como palavra inteira, sem olhar as maiúsculas? "Esperei muito tempo, uns 40 minutos"
 * já tem "Esperei muito tempo", e tocar nela de novo não a repete.
 */
export function jaNaCaixa(texto: string, frase: string): boolean {
  const procurada = minusculas(frase.trim())
  if (!procurada) return true
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escapar(procurada)}($|[^\\p{L}\\p{N}])`, 'u').test(
    minusculas(texto),
  )
}

/**
 * O texto com a frase no fim, como uma frase nova: depois de um ponto, só um espaço; sem pontuação, um ponto antes.
 * Depois de uma vírgula, a frase continua a do texto, com a primeira letra minúscula.
 */
const juntar = (texto: string, frase: string) => {
  const antes = texto.trimEnd()
  const nova = frase.trim()
  if (!antes) return nova
  if (/[.!?…]$/.test(antes)) return `${antes} ${nova}`
  if (/[,;:]$/.test(antes)) return `${antes} ${nova.charAt(0).toLocaleLowerCase('pt-BR')}${nova.slice(1)}`
  return `${antes}. ${nova}`
}

/** A frase ainda cabe na caixa, sem passar do limite de letras? A que já está lá não precisa caber de novo. */
export const cabeNaCaixa = (texto: string, frase: string, limite: number) =>
  jaNaCaixa(texto, frase) || juntar(texto, frase).length <= limite

/**
 * O texto depois do toque numa sugestão: a frase vai para o fim do que já está escrito. A que já está na caixa não
 * se repete, e a que não cabe no limite não entra: o texto fica como estava.
 */
export function colocarSugestao(texto: string, frase: string, limite: number): string {
  if (jaNaCaixa(texto, frase)) return texto
  const junto = juntar(texto, frase)
  return junto.length <= limite ? junto : texto
}

/** As sugestões do tipo de comentário escolhido. Sem sugestões, a lista vazia: a tela fica sem os botões. */
export const sugestoesDoTipo = (sugestoes: SugestoesDoComentario | undefined, tipo: TipoComentario) =>
  sugestoes?.[tipo] ?? []

/**
 * Pesquisa geral: as sugestões do comentário do setor que recebe o comentário (o de "Sobre qual setor?"). Hoje a
 * API manda as mesmas em todos os setores, mas cada setor as traz.
 */
export const sugestoesDoSetor = (
  setores: Pick<SetorDaPesquisa, 'slug' | 'sugestoesDoComentario'>[],
  slug: string | null,
): SugestoesDoComentario | undefined => setores.find((setor) => setor.slug === slug)?.sugestoesDoComentario
