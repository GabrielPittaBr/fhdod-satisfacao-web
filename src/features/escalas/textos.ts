// Os textos das escalas, na lista, na prévia e no detalhe da resposta: o período de cada escala, os horários, as
// contagens e as propostas de turno. Os números e as propostas vêm prontos da API; aqui eles só viram frases.
import type { Escala, PropostaDeTurno } from '@/lib/api/tipos'
import { dataCurta, numero } from '@/lib/format'

/** "1 plantão", "12 plantões" */
export const contagem = (total: number, singular: string, plural: string) =>
  `${numero(total)} ${total === 1 ? singular : plural}`

/** "das 07:00 às 13:00"; o fim antes do início passa da meia-noite, como o da noite. */
export const horario = ({ inicio, fim }: { inicio: string; fim: string }) => `das ${inicio} às ${fim}`

/**
 * Quando a escala vale: a semana da planilha, que se repete a partir da data de início, ou os dias da escala com
 * datas. O rascunho semanal ainda não tem a data, que se escolhe ao confirmar.
 */
export function periodoDaEscala({
  tipo,
  vigenteDesde,
  vigenteAte,
}: Pick<Escala, 'tipo' | 'vigenteDesde' | 'vigenteAte'>) {
  if (tipo === 'DATAS') {
    if (!vigenteDesde || !vigenteAte) return 'Nos dias da planilha'
    if (vigenteDesde === vigenteAte) return `Só em ${dataCurta(vigenteDesde)}`
    return `De ${dataCurta(vigenteDesde)} a ${dataCurta(vigenteAte)}`
  }
  if (!vigenteDesde) return 'Toda semana, a partir da data escolhida ao confirmar'
  return `Toda semana, a partir de ${dataCurta(vigenteDesde)}`
}

/** A proposta de turno em duas partes: o que muda, para o rótulo da escolha, e o que acontece se não mudar. */
export function textoDaPropostaDeTurno(proposta: PropostaDeTurno): { titulo: string; detalhe: string } {
  const linhas = contagem(proposta.linhas, 'linha', 'linhas')
  if (proposta.tipo === 'CRIAR' || !proposta.sistema) {
    return {
      titulo: `Criar o turno ${proposta.nome}, ${horario(proposta.planilha)}`,
      detalhe: `O sistema não tem este turno, que aparece em ${linhas} da planilha. Criado, ele entra na pesquisa, para o paciente escolher. Sem ele, essas linhas ficam de fora.`,
    }
  }
  return {
    titulo: `Ajustar o turno ${proposta.nome} ao horário da planilha, ${horario(proposta.planilha)}`,
    detalhe: `Hoje, no sistema, ele vai ${horario(proposta.sistema)}; na planilha, ${horario(proposta.planilha)}, em ${linhas}. Sem o ajuste, o turno fica como está.`,
  }
}
