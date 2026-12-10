// Pedidos de retorno, na API. Ler exige `contatos:ver`, e atender, `contatos:gerenciar`: o Super Admin e a Ouvidoria.
// Quem pode agir em cada pedido é a API que decide: ela recusa com o 409 e a mensagem para quem está na tela.
import { pedirComToken } from '@/features/auth/api'
import { api } from '@/lib/api/cliente'
import type { DevolucaoDoRetorno, FiltrosContatos, NovaLigacao, NovoEncerramento } from '@/lib/api/tipos'

/**
 * Pedidos por página, os mesmos 20 das respostas. Com mais que isso, a tela mostra "Anterior" e "Próxima":
 * sem pedir a página, a lista pararia nos 20 mais recentes sem avisar ninguém.
 */
export const PEDIDOS_POR_PAGINA = 20

/** Os filtros da lista que uma aba usa: os status, separados por vírgula, e os da própria pessoa. */
export type FiltrosDaLista = Pick<FiltrosContatos, 'status' | 'meus'>

/** GET /contatos (do pedido mais recente para o mais antigo, com o telefone mascarado) */
export const listarContatos = (filtros: FiltrosDaLista, pagina: number) =>
  pedirComToken((headers) =>
    api.GET('/api/v1/contatos', {
      params: { query: { ...filtros, pagina, porPagina: PEDIDOS_POR_PAGINA } },
      headers,
    }),
  )

/** GET /contatos/:id (o pedido com o histórico, do passo mais antigo para o mais recente) */
export const buscarContato = async (id: number) =>
  (await pedirComToken((headers) => api.GET('/api/v1/contatos/{id}', { params: { path: { id } }, headers })))
    .data

/** POST /contatos/:id/assumir (o pedido da fila fica com quem chama; 409 se outra pessoa chegou antes) */
export const assumirPedido = async (id: number) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/contatos/{id}/assumir', { params: { path: { id } }, headers }),
    )
  ).data

/** POST /contatos/:id/ligacoes (uma tentativa de ligação, só de quem está com o pedido) */
export const registrarLigacao = async (id: number, ligacao: NovaLigacao) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/contatos/{id}/ligacoes', { params: { path: { id } }, body: ligacao, headers }),
    )
  ).data

/** POST /contatos/:id/devolver (volta para a fila: quem está com o pedido, ou o Super Admin no de outra pessoa) */
export const devolverPedido = async (id: number, devolucao: DevolucaoDoRetorno) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/contatos/{id}/devolver', { params: { path: { id } }, body: devolucao, headers }),
    )
  ).data

/** POST /contatos/:id/encerrar (o desfecho e a mensagem; depois dele, o pedido fica só para consulta) */
export const encerrarPedido = async (id: number, encerramento: NovoEncerramento) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/contatos/{id}/encerrar', { params: { path: { id } }, body: encerramento, headers }),
    )
  ).data

/** POST /contatos/:id/revelar-telefone (a API registra quem revelou e quando, a cada chamada) */
export const revelarTelefone = async (id: number) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/contatos/{id}/revelar-telefone', { params: { path: { id } }, headers }),
    )
  ).data.telefone
