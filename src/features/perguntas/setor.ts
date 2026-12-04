// O setor da página de perguntas mora no endereço (/painel/perguntas?setor=3): o link pode ser compartilhado, e
// quem sai da página e volta encontra o mesmo setor.

/** O ID do setor como a API aceita: um inteiro positivo, sem sinal, zeros à esquerda nem casas decimais. */
const ID = /^[1-9]\d*$/

/**
 * O setor que a página mostra: o do `?setor=` ou, sem ele, o primeiro da lista, na ordem do `GET /setores`.
 * Um endereço digitado ou cortado à mão, que não traz um ID, cai no primeiro setor, como os filtros do
 * dashboard. Um ID fora da lista não é trocado: quem diz se a pessoa pode ver o setor é a API, com o 403.
 * Sem setor nenhum na lista, não há o que mostrar.
 */
export function setorDaPagina(
  noEndereco: string | null,
  setores: readonly { id: number }[],
): number | undefined {
  if (setores.length === 0) return undefined
  if (noEndereco !== null && ID.test(noEndereco)) {
    const id = Number(noEndereco)
    if (Number.isSafeInteger(id)) return id
  }
  return setores[0].id
}

/** O endereço da página com o setor escolhido. */
export const enderecoDasPerguntas = (setorId: number | string) =>
  `/painel/perguntas?setor=${encodeURIComponent(setorId)}`
