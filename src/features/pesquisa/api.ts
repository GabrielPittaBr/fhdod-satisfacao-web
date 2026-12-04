// Rotas públicas da pesquisa, sem login. Só este arquivo conversa com a API.
import { api, pedir } from '@/lib/api/cliente'
import type {
  AvaliacaoGravada,
  Complemento,
  EnvioGeral,
  EnvioResposta,
  ItemEnvio,
  PesquisaGeral,
  PesquisaPublica,
  RespostaCriada,
  RespostaCriadaDoSetor,
} from '@/lib/api/tipos'

/**
 * As gravações do meio da pesquisa podem ser canceladas (`sinal`), quando a nota sai antes delas, e vão com
 * `keepalive`: a última resposta chega à API mesmo se a pessoa fechar a página logo depois de tocar.
 */
export interface OpcoesDaGravacao {
  sinal?: AbortSignal
}

/** GET /publico/setores/:slug/pesquisa */
export const buscarPesquisa = async (slug: string): Promise<PesquisaPublica> =>
  (await pedir(api.GET('/api/v1/publico/setores/{slug}/pesquisa', { params: { path: { slug } } }))).data

/** GET /publico/pesquisa: a pesquisa geral, com os setores ativos e as perguntas de cada um. */
export const buscarPesquisaGeral = async (): Promise<PesquisaGeral> =>
  (await pedir(api.GET('/api/v1/publico/pesquisa'))).data

/**
 * POST /publico/setores/:slug/respostas: cria a avaliação na primeira resposta (sem a nota) ou manda tudo de uma
 * vez, com a nota. A mesma chave devolve a mesma avaliação, com um token novo.
 */
export const enviarResposta = async (
  slug: string,
  corpo: EnvioResposta,
  { sinal }: OpcoesDaGravacao = {},
): Promise<RespostaCriada> =>
  (
    await pedir(
      api.POST('/api/v1/publico/setores/{slug}/respostas', {
        params: { path: { slug } },
        body: corpo,
        ...(sinal && { signal: sinal, keepalive: true }),
      }),
    )
  ).data

/** PUT /publico/respostas/:id/itens/:perguntaId, com o token da avaliação: grava ou troca uma resposta. */
export const gravarResposta = async (
  respostaId: number,
  token: string,
  { perguntaId, ...corpo }: ItemEnvio,
  { sinal }: OpcoesDaGravacao = {},
): Promise<AvaliacaoGravada> =>
  (
    await pedir(
      api.PUT('/api/v1/publico/respostas/{id}/itens/{perguntaId}', {
        params: { path: { id: respostaId, perguntaId } },
        headers: { 'X-Complemento-Token': token },
        body: corpo,
        signal: sinal,
        keepalive: true,
      }),
    )
  ).data

/** DELETE /publico/respostas/:id/itens/:perguntaId, com o token da avaliação: a pessoa voltou e pulou. */
export const apagarResposta = async (
  respostaId: number,
  token: string,
  perguntaId: number,
  { sinal }: OpcoesDaGravacao = {},
): Promise<AvaliacaoGravada> =>
  (
    await pedir(
      api.DELETE('/api/v1/publico/respostas/{id}/itens/{perguntaId}', {
        params: { path: { id: respostaId, perguntaId } },
        headers: { 'X-Complemento-Token': token },
        signal: sinal,
        keepalive: true,
      }),
    )
  ).data

/** PUT /publico/respostas/:id/nps, com o token da avaliação: grava a nota e conclui a avaliação. */
export const gravarNota = async (respostaId: number, token: string, nps: number): Promise<AvaliacaoGravada> =>
  (
    await pedir(
      api.PUT('/api/v1/publico/respostas/{id}/nps', {
        params: { path: { id: respostaId } },
        headers: { 'X-Complemento-Token': token },
        body: { nps },
      }),
    )
  ).data

/**
 * POST /publico/respostas: a nota da pesquisa geral, com as respostas de cada setor escolhido. Conclui pela chave as
 * avaliações que já nasceram e cria as outras; devolve uma por setor, na ordem do pedido.
 */
export const enviarRespostasGerais = async (corpo: EnvioGeral): Promise<RespostaCriadaDoSetor[]> =>
  (await pedir(api.POST('/api/v1/publico/respostas', { body: corpo }))).data

/**
 * POST /publico/respostas/:id/complemento, com o token da avaliação no cabeçalho X-Complemento-Token.
 * `keepalive`: o navegador termina a requisição mesmo se a página fechar. É o caso do comentário que
 * vai sozinho quando a pessoa sai da tela do telefone sem decidir (`pagehide`, no useFluxoPesquisa).
 */
export async function enviarComplemento(
  respostaId: number,
  token: string,
  corpo: Complemento,
): Promise<void> {
  await pedir(
    api.POST('/api/v1/publico/respostas/{id}/complemento', {
      params: { path: { id: respostaId } },
      headers: { 'X-Complemento-Token': token },
      body: corpo,
      keepalive: true,
    }),
  )
}
