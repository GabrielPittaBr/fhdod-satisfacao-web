// A mensagem do convite: o texto que quem cria a conta copia e cola no WhatsApp (ticket 29).
//
// Ela leva só o nome de quem recebe, o de quem convida, o link e o prazo. O código, o e-mail, o perfil e os
// setores ficam de fora: o código é passado por outro caminho, para quem receber só o link não entrar, e o resto
// não precisa passar pela conversa.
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
