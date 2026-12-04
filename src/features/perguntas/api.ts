// Perguntas do setor, na API. O Super Admin mexe nas de qualquer setor; o Gestor, só nas dos seus.
import { pedirComToken } from '@/features/auth/api'
import { api, pedir } from '@/lib/api/cliente'
import type { CorpoDe } from '@/lib/api/tipos'

/** A pergunta inteira, na criação e na edição, com as sugestões do motivo (só na de rostinhos). */
export type DadosPergunta = CorpoDe<'/api/v1/setores/{setorId}/perguntas', 'post'>

/** As quatro listas das sugestões do comentário, uma por tipo; a lista vazia tira as sugestões daquele tipo. */
export type DadosSugestoesDoComentario = CorpoDe<'/api/v1/setores/{setorId}/sugestoes-do-comentario', 'put'>

/** GET /setores/:setorId/perguntas (ativas e inativas, na ordem da pesquisa) */
export const listarPerguntas = async (setorId: number) =>
  (
    await pedirComToken((headers) =>
      api.GET('/api/v1/setores/{setorId}/perguntas', { params: { path: { setorId } }, headers }),
    )
  ).data

/** POST /setores/:setorId/perguntas */
export const criarPergunta = async (setorId: number, dados: DadosPergunta) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/setores/{setorId}/perguntas', {
        params: { path: { setorId } },
        body: dados,
        headers,
      }),
    )
  ).data

/** PATCH /perguntas/:id (com respostas gravadas, o tipo não muda: 409) */
export const editarPergunta = async (id: number, dados: DadosPergunta) =>
  (
    await pedirComToken((headers) =>
      api.PATCH('/api/v1/perguntas/{id}', { params: { path: { id } }, body: dados, headers }),
    )
  ).data

/** PUT /setores/:setorId/perguntas/ordem (os IDs de todas as perguntas do setor, na ordem nova) */
export const salvarOrdem = async (setorId: number, ids: number[]) => {
  await pedirComToken((headers) =>
    api.PUT('/api/v1/setores/{setorId}/perguntas/ordem', {
      params: { path: { setorId } },
      body: { ids },
      headers,
    }),
  )
}

/**
 * Até qual nota a pesquisa pergunta o motivo, para a prévia. É uma configuração da API que o painel não recebe: ela
 * vem em cada pergunta de 1 a 5 da pesquisa (`motivo.ateNota`), e a pesquisa geral (GET /publico/pesquisa, sem
 * login) traz as de todos os setores abertos. `null` sem nenhuma pergunta de 1 a 5 aberta: a prévia não mostra a
 * etapa do motivo.
 */
export async function buscarLimiteDoMotivo(): Promise<number | null> {
  const { setores } = (await pedir(api.GET('/api/v1/publico/pesquisa'))).data
  const comMotivo = setores.flatMap(({ perguntas }) => perguntas).find(({ motivo }) => motivo)
  return comMotivo?.motivo?.ateNota ?? null
}

/** GET /setores/:setorId/sugestoes-do-comentario (o setor que nunca as escolheu vem com as quatro listas vazias) */
export const buscarSugestoesDoComentario = async (setorId: number) =>
  (
    await pedirComToken((headers) =>
      api.GET('/api/v1/setores/{setorId}/sugestoes-do-comentario', {
        params: { path: { setorId } },
        headers,
      }),
    )
  ).data

/** PUT /setores/:setorId/sugestoes-do-comentario (as quatro listas juntas; devolve como ficaram) */
export const salvarSugestoesDoComentario = async (setorId: number, dados: DadosSugestoesDoComentario) =>
  (
    await pedirComToken((headers) =>
      api.PUT('/api/v1/setores/{setorId}/sugestoes-do-comentario', {
        params: { path: { setorId } },
        body: dados,
        headers,
      }),
    )
  ).data

/** PATCH /perguntas/:id/status */
export const alterarStatusPergunta = async (id: number, ativa: boolean) => {
  await pedirComToken((headers) =>
    api.PATCH('/api/v1/perguntas/{id}/status', { params: { path: { id } }, body: { ativa }, headers }),
  )
}
