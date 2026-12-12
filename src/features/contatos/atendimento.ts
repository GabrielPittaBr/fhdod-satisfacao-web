// O atendimento de um pedido de retorno na tela: os botões que cada pessoa vê em cada pedido e a frase da situação.
// Quem decide é a API, que recusa com a mensagem certa; aqui só se esconde o que ela recusaria.
import type { PassoDoRetorno, PedidoRetorno, ResultadoDaLigacao, Sessao } from '@/lib/api/tipos'
import { diaEHoraDeBrasilia, numero } from '@/lib/format'

/** Quem está na tela: a pessoa, se atende pedidos (`contatos:gerenciar`) e se é o Super Admin. */
export interface QuemAtende {
  id: number
  gerencia: boolean
  /**
   * Pelo perfil, e não por uma permissão: revelar o telefone e liberar o pedido de outra pessoa são do Super Admin
   * na API, e nenhuma permissão da lista do /auth/me separa o Super Admin da Ouvidoria nos pedidos de retorno.
   */
  superAdmin: boolean
}

export const quemAtende = ({ usuario, permissoes }: Sessao): QuemAtende => ({
  id: usuario.id,
  gerencia: permissoes.includes('contatos:gerenciar'),
  superAdmin: usuario.perfil === 'SUPER_ADMIN',
})

export interface AcoesDoPedido {
  assumir: boolean
  revelar: boolean
  registrarLigacao: boolean
  encerrar: boolean
  devolver: boolean
  /** devolver para a fila o pedido de outra pessoa, que saiu de férias ou deixou o hospital */
  liberar: boolean
}

/** O `id` do título do cartão: para onde o foco vai quando o botão que a pessoa usou sai da tela. */
export const idDoPedido = (id: number) => `pedido-${id}`
/** O `id` do número revelado, que entra no lugar do botão "Revelar telefone". */
export const idDoTelefone = (id: number) => `telefone-${id}`

type Situacao = Pick<PedidoRetorno, 'status' | 'responsavel'>

const naFila = ({ status }: Situacao) => status === 'NOVO' || status === 'PENDENTE'

/** O pedido está com esta pessoa, em atendimento. O encerrado guarda quem o encerrou, mas não está com ninguém. */
export const estaCom = ({ status, responsavel }: Situacao, pessoaId: number) =>
  status === 'EM_ATENDIMENTO' && responsavel?.id === pessoaId

/** O que esta pessoa pode fazer neste pedido, pelo status, por quem está com ele e pelo perfil dela. */
export function acoesDoPedido(pedido: Situacao, { id, gerencia, superAdmin }: QuemAtende): AcoesDoPedido {
  const comigo = estaCom(pedido, id)
  return {
    assumir: gerencia && naFila(pedido),
    revelar: comigo || superAdmin,
    registrarLigacao: gerencia && comigo,
    encerrar: gerencia && comigo,
    devolver: gerencia && comigo,
    liberar: gerencia && superAdmin && pedido.status === 'EM_ATENDIMENTO' && !comigo,
  }
}

/**
 * O que aparece no lugar do "Revelar telefone" para quem não pode ver o número. "Assuma o pedido" só onde dá para
 * assumir: no pedido que está com outra pessoa e no encerrado, a API também responde outra coisa.
 */
export function semTelefone(pedido: Situacao, { gerencia }: QuemAtende) {
  if (pedido.status === 'RESOLVIDO') return 'Pedido encerrado: o telefone não aparece mais'
  if (gerencia && naFila(pedido)) return 'Assuma o pedido para ver o telefone'
  return 'Só quem está com o pedido vê o telefone'
}

/** "1 ligação", "2 ligações" */
const ligacoesPorExtenso = (total: number) => (total === 1 ? '1 ligação' : `${numero(total)} ligações`)

/** Como terminou a última ligação, no fim da frase da situação. */
const FIM_DA_LIGACAO: Record<ResultadoDaLigacao, string> = {
  ATENDEU: 'e a pessoa atendeu',
  NAO_ATENDEU: 'sem resposta',
  CAIXA_POSTAL: 'na caixa postal',
  NUMERO_ERRADO: 'com o número errado',
}

/**
 * A situação do pedido numa linha: desde quando ele espera, com quem está ou quem o encerrou. O `agora` só serve
 * para tirar o ano das datas deste ano.
 */
export function situacaoDoPedido(pedido: PedidoRetorno, pessoaId: number, agora = new Date()): string {
  const { status, responsavel, assumidoEm, ultimaLigacao, encerramento, consentimentoEm } = pedido
  const ligacoes = pedido.ligacoes ?? 0
  const quando = (iso: string) => diaEHoraDeBrasilia(iso, agora)

  if (status === 'RESOLVIDO') {
    if (!encerramento) return 'Encerrado'
    return `Encerrado por ${encerramento.por.nome} em ${quando(encerramento.em)}`
  }
  if (status === 'EM_ATENDIMENTO') {
    const nome = responsavel ? responsavel.nome + (responsavel.id === pessoaId ? ' (você)' : '') : 'alguém'
    const desde = assumidoEm ? ` desde ${quando(assumidoEm)}` : ''
    return `Com ${nome}${desde} · ${ligacoes === 0 ? 'nenhuma ligação ainda' : ligacoesPorExtenso(ligacoes)}`
  }
  if (status === 'PENDENTE' && ultimaLigacao) {
    const ultima = `${quando(ultimaLigacao.em)}, ${FIM_DA_LIGACAO[ultimaLigacao.resultado]}`
    return `De volta à fila: ${ligacoesPorExtenso(ligacoes)}, ${ligacoes === 1 ? 'em' : 'a última em'} ${ultima}`
  }
  return `Na fila desde ${quando(consentimentoEm)}`
}

/** O que a linha do histórico diz depois do nome de quem fez: "ligou, e a pessoa atendeu". */
export function oQueFoiFeito({ evento, resultado }: Pick<PassoDoRetorno, 'evento' | 'resultado'>): string {
  switch (evento) {
    case 'ASSUMIU':
      return 'assumiu o pedido'
    case 'DEVOLVEU':
      return 'devolveu o pedido para a fila'
    case 'ENCERROU':
      return 'encerrou o pedido'
    case 'LIGACAO':
      return resultado ? LIGACAO_NO_HISTORICO[resultado] : 'ligou'
  }
}

const LIGACAO_NO_HISTORICO: Record<ResultadoDaLigacao, string> = {
  ATENDEU: 'ligou, e a pessoa atendeu',
  NAO_ATENDEU: 'ligou, e ninguém atendeu',
  CAIXA_POSTAL: 'ligou, e caiu na caixa postal',
  NUMERO_ERRADO: 'ligou, e o número estava errado',
}
