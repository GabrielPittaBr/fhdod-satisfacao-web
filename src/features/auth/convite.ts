// O código do convite, na página /convite (ticket 29). Quem recebe digita os 6 números que quem convidou passou
// por ligação, pessoalmente ou em outra mensagem. Nada disto fica salvo no navegador: o código vive no estado da
// página, como o token do link.
import { ErroApi, mensagemGeral } from '@/lib/api/erro'
import { diaEHoraDeBrasilia } from '@/lib/format'

/** Quantos números o código tem. */
export const DIGITOS_DO_CODIGO = 6

/**
 * O que a pessoa digitou ou colou, só com os números e no máximo 6: "123 456", "123-456" e " 123456 " viram
 * "123456". Assim colar da conversa funciona, com o espaço que o WhatsApp ou a pessoa puseram no meio.
 */
export const codigoDigitado = (texto: string) => texto.replace(/\D/g, '').slice(0, DIGITOS_DO_CODIGO)

/** O código tem os 6 números e pode ser conferido. */
export const codigoCompleto = (codigo: string) => new RegExp(`^\\d{${DIGITOS_DO_CODIGO}}$`).test(codigo)

/**
 * O token do convite, do que vem depois do `#` no endereço (`useLocation().hash`), como na TV. Vazio quando o
 * link chegou cortado: a página então pede para copiar o link inteiro, sem chamar a API.
 */
export const tokenDoConvite = (hash: string) => hash.replace(/^#/, '').trim()

/** O link sem o token: a página mostra este aviso e nem chama a API. */
export const LINK_INCOMPLETO = {
  titulo: 'O link chegou incompleto',
  mensagem: 'Volte à mensagem, copie o link inteiro, com tudo o que vem depois do "#", e abra de novo.',
}

/**
 * Onde cada erro do convite aparece na página. `campo`: embaixo do campo do código, como o código errado com as
 * tentativas que restam. `geral`: um aviso no formulário, que deixa tentar de novo (sem internet, o limite de
 * tentativas, a API fora do ar). `fim`: o convite não serve mais, e a página troca o formulário pelo aviso, com o
 * que fazer.
 */
export interface ErroDoConvite {
  onde: 'campo' | 'geral' | 'fim'
  /** O título da página, só no `fim`. */
  titulo?: string
  mensagem: string
}

/** Para o aviso do fim: "Este convite não vale mais" é o título, e a mensagem da API diz o que fazer. */
const TITULO_DO_FIM = 'Este convite não vale mais'

/**
 * O erro da API em cada passo da página /convite. As mensagens são as da API, já escritas para quem está na tela;
 * só o convite que venceu entre o código e a senha ganha a explicação daqui, porque a API responde o mesmo 404 de
 * qualquer convite que não vale.
 */
export function erroDoConvite(
  erro: unknown,
  { etapa, expiraEm, agora = new Date() }: { etapa: 'codigo' | 'senha'; expiraEm?: string; agora?: Date },
): ErroDoConvite {
  if (erro instanceof ErroApi && erro.status === 404) {
    if (etapa === 'senha' && expiraEm && new Date(expiraEm) <= agora)
      return {
        onde: 'fim',
        titulo: 'O convite venceu',
        mensagem: `Ele valia até ${diaEHoraDeBrasilia(expiraEm, agora)}, e o prazo passou enquanto você criava a senha. Peça outro convite a quem enviou.`,
      }
    return { onde: 'fim', titulo: TITULO_DO_FIM, mensagem: erro.message }
  }
  const doCodigo =
    erro instanceof ErroApi ? erro.detalhes.find((d) => d.campo === 'codigoDeAcesso') : undefined
  if (etapa === 'codigo' && doCodigo) return { onde: 'campo', mensagem: doCodigo.mensagem }
  return {
    onde: 'geral',
    mensagem: mensagemGeral(erro, 'Não deu para continuar agora. Tente de novo em alguns minutos.'),
  }
}
