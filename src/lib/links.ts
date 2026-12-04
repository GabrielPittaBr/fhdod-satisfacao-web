// Os links públicos da pesquisa, montados sobre o endereço em que o site está aberto: o mesmo QR Code funciona na
// máquina de quem desenvolve, na demonstração e no hospital.

/**
 * O link geral (`/avaliar`), em que a pessoa escolhe os setores por onde passou: o que Setores imprime e o que a
 * TV da recepção mostra.
 */
export const linkDaPesquisaGeral = (origem = window.location.origin) => `${origem}/avaliar`

/** "fhdod.org.br/avaliar": o link para ler e digitar, sem o `https://`. */
export const linkParaLer = (link: string) => link.replace(/^https?:\/\//, '')
