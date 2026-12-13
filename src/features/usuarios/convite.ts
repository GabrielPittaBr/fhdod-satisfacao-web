// A mensagem do convite: o texto que quem cria a conta manda no WhatsApp, ou por outro meio (ticket 29).
//
// Ela leva só o nome de quem recebe, o de quem convida, o link e o prazo. O código, o e-mail, o perfil e os
// setores ficam de fora: o código é passado por outro caminho, para quem receber só o link não entrar, e o resto
// não precisa passar pela conversa.
import type { Usuario } from '@/lib/api/tipos'
import { diaEHoraDeBrasilia } from '@/lib/format'

export interface DadosDaMensagem {
  /** O nome de quem recebe, como está no cadastro. A mensagem usa só o primeiro. */
  nome: string
  /** O nome de quem está convidando: quem está logado. */
  quemConvida: string
  /** O link do convite, montado pelo `linkDoConvite`. */
  link: string
  /** Até quando o convite vale, em ISO, como a API manda. */
  validoAte: string
}

/** "Ana", de "Ana Souza", sem os espaços em volta. */
export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0] ?? ''

/**
 * O texto pronto para colar no WhatsApp. O link fica sozinho na linha, e é o único do texto, para o WhatsApp o
 * deixar inteiro clicável. O prazo sai no horário de Brasília, qualquer que seja o fuso do aparelho.
 */
export function mensagemDoConvite(
  { nome, quemConvida, link, validoAte }: DadosDaMensagem,
  agora = new Date(),
) {
  const quem = primeiroNome(nome)
  return [
    `Olá${quem ? `, ${quem}` : ''}! Aqui é ${quemConvida.trim()}, da FHDOD.`,
    '',
    'Seu acesso ao painel da pesquisa de satisfação está pronto. Abra o link, digite o código que eu vou te passar e crie a sua senha:',
    '',
    link,
    '',
    `O link vale até ${diaEHoraDeBrasilia(validoAte, agora)} e só funciona uma vez. Não encaminhe esta mensagem.`,
  ].join('\n')
}

/**
 * Abre o WhatsApp com a mensagem pronta, e a pessoa só escolhe a conversa. O texto vai inteiro codificado: o `#` do
 * link do convite, solto, cortaria a mensagem ali.
 */
export const linkDoWhatsApp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`

/** Abre o e-mail com a mensagem no corpo, sem destinatário: quem convida escolhe para quem vai. */
export const linkDoEmail = (texto: string) =>
  `mailto:?subject=${encodeURIComponent('Seu acesso ao painel da FHDOD')}&body=${encodeURIComponent(texto)}`

/** O selo de quem ainda não criou a senha, na lista de usuários. `aviso` pinta o selo de âmbar. */
export interface SeloDaSenha {
  texto: string
  aviso: boolean
}

/**
 * O que a lista diz da senha de cada conta ativa, pela situação que a API mandou: o convite pendente com o prazo
 * de Brasília, o vencido, o bloqueado por códigos errados, ou a senha provisória (quem tem `trocarSenha` e nenhum
 * convite). Sem nada disso, ou com a conta desativada, a lista não mostra selo.
 */
export function seloDaSenha(usuario: Usuario, agora = new Date()): SeloDaSenha | null {
  if (!usuario.ativo) return null
  const { convite } = usuario
  if (convite?.situacao === 'PENDENTE')
    return {
      texto: `Convite pendente, vale até ${diaEHoraDeBrasilia(convite.expiraEm, agora)}`,
      aviso: false,
    }
  if (convite?.situacao === 'VENCIDO') return { texto: 'Convite vencido', aviso: true }
  if (convite?.situacao === 'BLOQUEADO')
    return { texto: 'Convite bloqueado por códigos errados', aviso: true }
  return usuario.trocarSenha ? { texto: 'Com senha provisória', aviso: false } : null
}

/** "Gerar novo convite" aparece para as contas ativas que ainda não criaram a própria senha. */
export const podeGerarConvite = (usuario: Usuario) => usuario.ativo && usuario.trocarSenha
