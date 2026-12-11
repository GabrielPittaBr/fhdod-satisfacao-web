// O código do convite, na página /convite (ticket 29). Quem recebe digita os 6 números que quem convidou passou
// por ligação, pessoalmente ou em outra mensagem. Nada disto fica salvo no navegador: o código vive no estado da
// página, como o token do link.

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
