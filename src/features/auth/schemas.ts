// Validação dos formulários de acesso, só para avisar na tela: quem decide é a API.
import { z } from 'zod'
import type { CorpoDe } from '@/lib/api/tipos'

export const loginSchema = z.object({
  email: z.email('Digite um e-mail válido, como nome@hospital.com.br'),
  senha: z.string().min(1, 'Digite a senha'),
})
export type DadosLogin = z.infer<typeof loginSchema>

/** A nova senha e a confirmação, iguais nas duas versões da troca. */
const camposDaNovaSenha = {
  novaSenha: z
    .string()
    .min(10, 'Use pelo menos 10 caracteres')
    .regex(/[a-z]/i, 'Inclua pelo menos uma letra')
    .regex(/\d/, 'Inclua pelo menos um número'),
  confirmacao: z.string(),
}

const confirmacaoIgual = (dados: { novaSenha: string; confirmacao: string }) =>
  dados.novaSenha === dados.confirmacao
const naConfirmacao = { path: ['confirmacao'], message: 'A confirmação precisa ser igual à nova senha' }

/** O corpo do PATCH /auth/senha, como o contrato diz. */
export type CorpoDaTroca = CorpoDe<'/api/v1/auth/senha', 'patch'>

/**
 * A troca pelo menu "Trocar senha": com a senha atual, para quem achar um painel aberto não trocar a senha de
 * outro. Sai como o corpo da troca, sem a confirmação.
 */
export const senhaSchema = z
  .object({ senhaAtual: z.string().min(1, 'Digite a senha atual'), ...camposDaNovaSenha })
  .refine(confirmacaoIgual, naConfirmacao)
  .refine((dados) => dados.novaSenha !== dados.senhaAtual, {
    path: ['novaSenha'],
    message: 'A nova senha precisa ser diferente da atual',
  })
  .transform(({ senhaAtual, novaSenha }): CorpoDaTroca => ({ senhaAtual, novaSenha }))
export type DadosSenha = z.input<typeof senhaSchema>

/**
 * O primeiro acesso, com a senha provisória: só a nova senha, e o corpo sai sem `senhaAtual`. A pessoa acabou de
 * digitar a provisória no login, e quem confere se a nova é diferente dela é a API: o front não guarda a provisória.
 */
export const senhaDoPrimeiroAcessoSchema = z
  .object(camposDaNovaSenha)
  .refine(confirmacaoIgual, naConfirmacao)
  .transform(({ novaSenha }): CorpoDaTroca => ({ novaSenha }))
export type DadosSenhaDoPrimeiroAcesso = z.input<typeof senhaDoPrimeiroAcessoSchema>
