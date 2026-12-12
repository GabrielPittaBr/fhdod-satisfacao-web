// Os links públicos da pesquisa, montados sobre o endereço em que o site está aberto: o mesmo QR Code funciona na
// máquina de quem desenvolve, na demonstração e no hospital.

/**
 * O link geral (`/avaliar`), em que a pessoa escolhe os setores por onde passou: o que Setores imprime e o que a
 * TV da recepção mostra.
 */
export const linkDaPesquisaGeral = (origem = window.location.origin) => `${origem}/avaliar`

/**
 * O link do totem geral (`/totem`): a mesma pesquisa, para o aparelho do hospital que atende todos os setores. Ao
 * contrário do `/avaliar`, ela recomeça sozinha para o próximo paciente.
 */
export const linkDoTotemGeral = (origem = window.location.origin) => `${origem}/totem`

/** "fhdod.org.br/avaliar": o link para ler e digitar, sem o `https://`. */
export const linkParaLer = (link: string) => link.replace(/^https?:\/\//, '')

/**
 * O link do convite (`/convite#<token>`), que vai na mensagem para quem vai entrar no painel. O token fica depois
 * do `#`, como o da TV: essa parte do endereço o navegador não manda ao servidor, e ela não vai para os registros
 * de acesso.
 */
export const linkDoConvite = (token: string, origem = window.location.origin) => `${origem}/convite#${token}`

/**
 * O endereço da TV (`/tv`), sem token: abre a tela do código de 6 números, e a TV que já entrou abre os números
 * direto (ticket 31). É o que a janela do código e a Ajuda mandam digitar no navegador da TV.
 */
export const linkDaTv = (origem = window.location.origin) => `${origem}/tv`

/**
 * O link da tela com o token (`/tv#<token>`), a alternativa ao código para abrir direto num computador ligado à TV.
 * O token fica depois do `#`, a parte do endereço que o navegador não manda ao servidor.
 */
export const linkDaTelaDeTv = (token: string, origem = window.location.origin) =>
  `${linkDaTv(origem)}#${token}`
