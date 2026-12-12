// Os limites de nota e o do motivo em palavras, para a pessoa entender um número sem conhecer a regra. Estas frases
// só descrevem os limites que a API mandou (ou que a pessoa está escolhendo em Configurações): a classificação de
// cada avaliação continua vindo pronta da API, e nada aqui decide se uma nota é baixa.
import { NIVEIS } from './escala'

/** "3 (Regular)": a nota de 1 a 5 com o nome do rostinho; uma nota fora da escala aparece só com o número. */
export function notaComRostinho(nota: number) {
  const nivel = NIVEIS.find((n) => n.valor === nota)
  return nivel ? `${nota} (${nivel.rotulo})` : String(nota)
}

/** Uma das duas escalas da pesquisa: de onde até onde vai e como cada nota se escreve. */
export interface EscalaDasNotas {
  de: number
  ate: number
  nome: (nota: number) => string
}

export const ESCALA_0_A_10: EscalaDasNotas = { de: 0, ate: 10, nome: String }
export const ESCALA_1_A_5: EscalaDasNotas = { de: 1, ate: 5, nome: notaComRostinho }

/** "de 3 a 6" ou, quando a faixa tem uma nota só, "nota 0". */
function trecho(escala: EscalaDasNotas, de: number, ate: number) {
  return de === ate ? `nota ${escala.nome(de)}` : `de ${escala.nome(de)} a ${escala.nome(ate)}`
}

const comMaiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/**
 * As três faixas de uma escala, de baixo para cima: "De 0 a 2, baixíssima; de 3 a 6, baixa; de 7 a 10, normal."
 * Os dois limites são "até qual nota", com ela incluída. A faixa que fica vazia não aparece.
 */
export function faixasEmPalavras(escala: EscalaDasNotas, limites: { baixa: number; baixissima: number }) {
  const faixas = [
    [escala.de, limites.baixissima, 'baixíssima'],
    [limites.baixissima + 1, limites.baixa, 'baixa'],
    [limites.baixa + 1, escala.ate, 'normal'],
  ] as const
  const frase = faixas
    .filter(([de, ate]) => de <= ate)
    .map(([de, ate, nome]) => `${trecho(escala, de, ate)}, ${nome}`)
    .join('; ')
  return `${comMaiuscula(frase)}.`
}

/**
 * As notas de 1 a 5 que abrem a pergunta do motivo, para entrar no meio de uma frase: "a nota 1 (Muito ruim)",
 * "as notas 1 (Muito ruim) e 2 (Ruim)" ou "as notas de 1 (Muito ruim) a 3 (Regular)". O `plural` diz se o verbo
 * que vem depois concorda com uma nota ou com várias.
 */
export function notasDoMotivo(ateNota: number): { texto: string; plural: boolean } {
  const { de, nome } = ESCALA_1_A_5
  if (ateNota <= de) return { texto: `a nota ${nome(de)}`, plural: false }
  if (ateNota === de + 1) return { texto: `as notas ${nome(de)} e ${nome(ateNota)}`, plural: true }
  return { texto: `as notas de ${nome(de)} a ${nome(ateNota)}`, plural: true }
}

/** "As notas 1 (Muito ruim) e 2 (Ruim) abrem a pergunta "Quer contar o que não foi bom?"." */
export function motivoEmPalavras(ateNota: number) {
  const { texto, plural } = notasDoMotivo(ateNota)
  return `${comMaiuscula(texto)} ${plural ? 'abrem' : 'abre'} a pergunta "Quer contar o que não foi bom?".`
}
