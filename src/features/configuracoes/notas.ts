// Os campos da seção "Notas" em palavras: o nome de cada um, como cada nota aparece na escolha e o que a confirmação
// diz antes de mudar um limite. Os números vêm sempre da API (o valor, o padrão e a faixa).
import type { ConfiguracaoNumerica } from '@/lib/api/tipos'
import { ESCALA_0_A_10, ESCALA_1_A_5, type EscalaDasNotas } from '@/lib/limites'
import type { DadosDasNotas, NotasDasConfiguracoes } from './schemas'

export type CampoDasNotas = keyof NotasDasConfiguracoes

/**
 * Cada campo, na ordem da tela: o `rotulo`, curto, fica dentro do grupo da escala; o `nome`, completo, vai no
 * "Voltar ao padrão" e na confirmação, onde o grupo não aparece.
 */
export const CAMPOS_DAS_NOTAS: Record<
  CampoDasNotas,
  { rotulo: string; nome: string; escala: EscalaDasNotas }
> = {
  npsLimiteBaixa: { rotulo: 'Nota baixa', nome: 'Nota baixa de 0 a 10', escala: ESCALA_0_A_10 },
  npsLimiteBaixissima: {
    rotulo: 'Nota baixíssima',
    nome: 'Nota baixíssima de 0 a 10',
    escala: ESCALA_0_A_10,
  },
  escalaLimiteBaixa: { rotulo: 'Nota baixa', nome: 'Nota baixa de 1 a 5', escala: ESCALA_1_A_5 },
  escalaLimiteBaixissima: {
    rotulo: 'Nota baixíssima',
    nome: 'Nota baixíssima de 1 a 5',
    escala: ESCALA_1_A_5,
  },
  escalaMotivoAteNota: {
    rotulo: 'Perguntar o que não foi bom',
    nome: 'Perguntar o que não foi bom',
    escala: ESCALA_1_A_5,
  },
}

/** Uma nota do campo, como aparece na escolha e na confirmação: "até 6" ou "até 3 (Regular)". */
export const ateANota = (campo: CampoDasNotas, nota: number) =>
  `até ${CAMPOS_DAS_NOTAS[campo].escala.nome(nota)}`

/** As notas que a escolha oferece: a faixa que a API aceita, de baixo para cima, com as duas pontas. */
export const opcoesDoCampo = ({ minimo, maximo }: ConfiguracaoNumerica) =>
  Array.from({ length: Math.max(maximo - minimo + 1, 0) }, (_, i) => minimo + i)

/** O que a confirmação lista, na ordem da tela: "Nota baixa de 0 a 10: era até 6; passa a ser até 5." */
export function mudancasEmPalavras(mudancas: Partial<DadosDasNotas>, notas: NotasDasConfiguracoes) {
  return (Object.keys(CAMPOS_DAS_NOTAS) as CampoDasNotas[]).flatMap((campo) => {
    const depois = mudancas[campo]
    if (depois === undefined) return []
    const antes = notas[campo].valor
    return [
      `${CAMPOS_DAS_NOTAS[campo].nome}: era ${ateANota(campo, antes)}; passa a ser ${ateANota(campo, depois)}.`,
    ]
  })
}

/** O que acontece depois de mudar um limite de nota, como a vistoria da API 35 decidiu. */
export const EFEITOS_DA_MUDANCA = [
  'Vale só para as avaliações que começarem depois de salvar.',
  'As avaliações que já existem não mudam: continuam com os limites de antes.',
  'O número de notas baixas de antes e o de depois da mudança deixam de ser comparáveis.',
  'No totem, o telefone para retorno só é pedido na avaliação baixa: com a nota baixa mais alta, mais pessoas recebem o pedido.',
  'Voltar ao número de antes, depois, não muda as avaliações feitas nesse meio-tempo.',
] as const
