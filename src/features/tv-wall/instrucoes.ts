// O que o painel diz do código da TV (ticket 31): o código em dois grupos, o texto de "Copiar instruções" e o aviso
// do código pendente na lista de Telas de TV.
import type { TelaTv } from '@/lib/api/tipos'
import { horaDeBrasilia } from '@/lib/format'

/** "048 213": os 6 números em dois grupos de três, para ler na tela e ditar por telefone sem se perder. */
export const codigoEmGrupos = (codigo: string) => `${codigo.slice(0, 3)} ${codigo.slice(3)}`

export interface DadosDasInstrucoes {
  /** O nome da tela, onde a TV fica. */
  nome: string
  /** O endereço da TV para digitar, sem o `https://` (`linkParaLer(linkDaTv())`). */
  endereco: string
  codigoDeAcesso: string
  /** Até quando o código vale, em ISO, como a API manda. */
  expiraEm: string
}

/**
 * O texto pronto para mandar a quem vai instalar a TV, como a TI: o endereço, o código e o prazo, no horário de
 * Brasília. Não leva o link com o token: quem instala não precisa dele nem do painel.
 */
export function instrucoesDaTv({ nome, endereco, codigoDeAcesso, expiraEm }: DadosDasInstrucoes) {
  return [
    `Como colocar a TV no ar (tela "${nome.trim()}"):`,
    '',
    `1. No navegador da TV, abra o endereço ${endereco}`,
    `2. Digite o código ${codigoEmGrupos(codigoDeAcesso)} com o controle remoto.`,
    '',
    `O código vale até ${horaDeBrasilia(expiraEm)} (horário de Brasília) e só funciona uma vez. No sexto número, a TV entra no ar sozinha e não pede o código de novo. Se ele vencer, peça outro.`,
  ].join('\n')
}

/** "Gerar código" aparece nas telas ativas: a API recusa o código de uma tela desativada. */
export const podeGerarCodigo = (tela: Pick<TelaTv, 'ativa'>) => tela.ativa

/**
 * O aviso do código que ainda pode ser digitado, na lista: "Código gerado, vale até 18:40". A API manda `null`
 * quando a TV já entrou, quando ele venceu ou foi trocado; o relógio do painel o tira também quando o prazo passa
 * entre duas atualizações da lista.
 */
export function avisoDoCodigoPendente(tela: Pick<TelaTv, 'ativa' | 'codigoExpiraEm'>, agora = new Date()) {
  if (!tela.ativa || !tela.codigoExpiraEm || new Date(tela.codigoExpiraEm) <= agora) return null
  return `Código gerado, vale até ${horaDeBrasilia(tela.codigoExpiraEm)}`
}
