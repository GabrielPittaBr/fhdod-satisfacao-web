// O que os diálogos do atendimento conferem antes de enviar. A API valida de novo, e a resposta dela é a que vale.
import { z } from 'zod'
import type { DesfechoDoRetorno, ResultadoDaLigacao } from '@/lib/api/tipos'
import { numero } from '@/lib/format'

/** O limite da API para cada texto do atendimento. */
export const LETRAS_DO_TEXTO = 2000

/** As opções, na ordem em que aparecem nos diálogos. */
export const RESULTADOS = [
  'ATENDEU',
  'NAO_ATENDEU',
  'CAIXA_POSTAL',
  'NUMERO_ERRADO',
] as const satisfies readonly ResultadoDaLigacao[]
export const DESFECHOS = [
  'CONTATO_FEITO',
  'SEM_CONTATO',
  'NUMERO_ERRADO',
] as const satisfies readonly DesfechoDoRetorno[]

const texto = z
  .string()
  .trim()
  .max(LETRAS_DO_TEXTO, `Use no máximo ${numero(LETRAS_DO_TEXTO)} letras`)

export const ligacaoSchema = z
  .object({
    resultado: z.enum(RESULTADOS, { error: 'Escolha o resultado da ligação' }),
    observacao: texto,
  })
  .refine(({ resultado, observacao }) => resultado !== 'ATENDEU' || observacao !== '', {
    path: ['observacao'],
    message: 'Conte como foi a conversa',
  })

export const encerramentoSchema = z.object({
  desfecho: z.enum(DESFECHOS, { error: 'Escolha como o pedido terminou' }),
  mensagem: texto.min(1, 'Escreva a mensagem do encerramento'),
})

export const devolucaoSchema = z.object({ observacao: texto })

/** Um texto opcional que ficou vazio não vai no corpo: a API recusa o texto vazio. */
export const textoOpcional = (valor: string) => valor || undefined
