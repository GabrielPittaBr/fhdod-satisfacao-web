// TV Wall, na API. A TV não tem login: vale o token da tela, no cabeçalho X-Tv-Token. Ele chega à TV pelo código de
// 6 números (`ativarTela`) ou pelo link `/tv#<token>`. A gestão das telas é do painel, com a sessão de quem tem
// `tvwall:gerenciar`.
import { pedirComToken } from '@/features/auth/api'
import { api, pedir } from '@/lib/api/cliente'

/**
 * GET /tv/indicadores, com o token da tela (o da ativação pelo código ou o que vem depois do # no link) no cabeçalho
 * X-Tv-Token. Vai pelo `pedir`, sem a sessão do painel: o 401 aqui quer dizer que a tela foi desativada ou excluída,
 * ou que outra TV passou a usá-la com um código novo, e não que a sessão acabou.
 */
export const buscarIndicadoresTv = async (tokenDaTela: string) =>
  (await pedir(api.GET('/api/v1/tv/indicadores', { headers: { 'X-Tv-Token': tokenDaTela } }))).data

/**
 * POST /tv/ativacao: a TV troca o código de 6 números pelo token dela, que passa a mandar no X-Tv-Token. Sem login,
 * pelo `pedir`: o 404 é o código errado, vencido ou já usado, e o 429, o limite de códigos errados.
 */
export const ativarTela = async (codigoDeAcesso: string) =>
  (await pedir(api.POST('/api/v1/tv/ativacao', { body: { codigoDeAcesso } }))).data

/** GET /tv-telas (ativas e desativadas, em ordem alfabética, com a validade do código pendente) */
export const listarTelas = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/tv-telas', { headers }))).data

/** POST /tv-telas: o código de 6 números e o token do link só vêm nesta resposta. */
export const criarTela = async (nome: string) =>
  (await pedirComToken((headers) => api.POST('/api/v1/tv-telas', { body: { nome }, headers }))).data

/**
 * POST /tv-telas/:id/codigo: outro código para a tela, que vale 1 hora e uma vez só. O anterior deixa de valer na
 * hora, e a TV que está no ar continua até o código novo ser digitado. Tela desativada dá 409.
 */
export const gerarCodigo = async (id: number) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/tv-telas/{id}/codigo', { params: { path: { id } }, headers }),
    )
  ).data

/** PATCH /tv-telas/:id/status: desativada, a tela para de abrir na consulta seguinte da TV. */
export const alterarStatusTela = async (id: number, ativa: boolean) => {
  await pedirComToken((headers) =>
    api.PATCH('/api/v1/tv-telas/{id}/status', { params: { path: { id } }, body: { ativa }, headers }),
  )
}

/**
 * DELETE /tv-telas/:id: apaga a tela, ativa ou desativada, e ela sai da lista. A TV para na consulta seguinte e
 * nunca mais abre, nem pelo link nem pelo código; a exclusão não se desfaz.
 */
export const excluirTela = async (id: number) => {
  await pedirComToken((headers) => api.DELETE('/api/v1/tv-telas/{id}', { params: { path: { id } }, headers }))
}
