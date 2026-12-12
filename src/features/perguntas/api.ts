// Perguntas, na API: as de cada setor e as gerais, que valem para todos. O Super Admin mexe em todas; o Gestor, só
// nas dos seus setores, e lê as gerais.
import { pedirComToken } from '@/features/auth/api'
import { api, pedir } from '@/lib/api/cliente'
import type { CorpoDe } from '@/lib/api/tipos'

/** O setor das perguntas: `null` nas gerais, que a pesquisa de todos os setores mostra depois das do setor. */
export type SetorDasPerguntas = number | null

/** A pergunta inteira, na criação e na edição, com as sugestões do motivo (só na de rostinhos). */
export type DadosPergunta = CorpoDe<'/api/v1/setores/{setorId}/perguntas', 'post'>

/** As quatro listas das sugestões do comentário, uma por tipo; a lista vazia tira as sugestões daquele tipo. */
export type DadosSugestoesDoComentario = CorpoDe<'/api/v1/sugestoes-do-comentario', 'put'>

/** GET /setores/:setorId/perguntas ou GET /perguntas-gerais (ativas e inativas, na ordem da pesquisa) */
export async function listarPerguntas(setorId: SetorDasPerguntas) {
  if (setorId === null) {
    return (await pedirComToken((headers) => api.GET('/api/v1/perguntas-gerais', { headers }))).data
  }
  return (
    await pedirComToken((headers) =>
      api.GET('/api/v1/setores/{setorId}/perguntas', { params: { path: { setorId } }, headers }),
    )
  ).data
}

/** POST /setores/:setorId/perguntas ou POST /perguntas-gerais */
export async function criarPergunta(setorId: SetorDasPerguntas, dados: DadosPergunta) {
  if (setorId === null) {
    return (await pedirComToken((headers) => api.POST('/api/v1/perguntas-gerais', { body: dados, headers })))
      .data
  }
  return (
    await pedirComToken((headers) =>
      api.POST('/api/v1/setores/{setorId}/perguntas', {
        params: { path: { setorId } },
        body: dados,
        headers,
      }),
    )
  ).data
}

/** PATCH /perguntas/:id (com respostas gravadas, o tipo não muda: 409) */
export const editarPergunta = async (id: number, dados: DadosPergunta) =>
  (
    await pedirComToken((headers) =>
      api.PATCH('/api/v1/perguntas/{id}', { params: { path: { id } }, body: dados, headers }),
    )
  ).data

/**
 * PUT /setores/:setorId/perguntas/ordem ou PUT /perguntas-gerais/ordem (os IDs de todas as perguntas da lista, na
 * ordem nova)
 */
export async function salvarOrdem(setorId: SetorDasPerguntas, ids: number[]) {
  if (setorId === null) {
    await pedirComToken((headers) => api.PUT('/api/v1/perguntas-gerais/ordem', { body: { ids }, headers }))
    return
  }
  await pedirComToken((headers) =>
    api.PUT('/api/v1/setores/{setorId}/perguntas/ordem', {
      params: { path: { setorId } },
      body: { ids },
      headers,
    }),
  )
}

/**
 * Até qual nota a pesquisa pergunta o motivo e o tamanho máximo dos textos, para a prévia de Perguntas e a Ajuda da
 * pesquisa. São configurações que só o Super Admin lê no painel, e o Gestor também precisa delas: a pesquisa geral
 * (GET /publico/pesquisa, sem login) traz as duas como o paciente as vê. O limite do motivo vem em cada pergunta de
 * 1 a 5 (`motivo.ateNota`) e fica `null` sem nenhuma aberta: a prévia não mostra a etapa do motivo.
 */
export async function buscarLimitesDaPesquisa(): Promise<{
  motivoAteNota: number | null
  limiteDeLetras: number
}> {
  const { setores, textoLimiteCaracteres } = (await pedir(api.GET('/api/v1/publico/pesquisa'))).data
  const comMotivo = setores.flatMap(({ perguntas }) => perguntas).find(({ motivo }) => motivo)
  return { motivoAteNota: comMotivo?.motivo?.ateNota ?? null, limiteDeLetras: textoLimiteCaracteres }
}

/** GET /sugestoes-do-comentario (as mesmas em todos os setores; enquanto ninguém as escolhe, as quatro vazias) */
export const buscarSugestoesDoComentario = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/sugestoes-do-comentario', { headers }))).data

/** PUT /sugestoes-do-comentario (as quatro listas juntas, para todos os setores; devolve como ficaram) */
export const salvarSugestoesDoComentario = async (dados: DadosSugestoesDoComentario) =>
  (await pedirComToken((headers) => api.PUT('/api/v1/sugestoes-do-comentario', { body: dados, headers })))
    .data

/** GET /pergunta-nps (a nota de 0 a 10, a última da pesquisa, a mesma em todos os setores) */
export const buscarPerguntaNps = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/pergunta-nps', { headers }))).data

/** PUT /pergunta-nps (o texto, para todos os setores; só quem cuida de todos eles muda) */
export const salvarPerguntaNps = async (dados: CorpoDe<'/api/v1/pergunta-nps', 'put'>) =>
  (await pedirComToken((headers) => api.PUT('/api/v1/pergunta-nps', { body: dados, headers }))).data

/** PATCH /perguntas/:id/status */
export const alterarStatusPergunta = async (id: number, ativa: boolean) => {
  await pedirComToken((headers) =>
    api.PATCH('/api/v1/perguntas/{id}/status', { params: { path: { id } }, body: { ativa }, headers }),
  )
}
