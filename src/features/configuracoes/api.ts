// Configurações do sistema, na API. O `GET` e o `PATCH /configuracoes` exigem `configuracoes:gerenciar`, só do Super
// Admin; os limites de nota, para a ajuda dos indicadores, são de quem vê o dashboard. O totem não passa por aqui:
// recebe os tempos junto com a pesquisa.
import { pedirComToken } from '@/features/auth/api'
import { api } from '@/lib/api/cliente'
import type { MudancaDasConfiguracoes } from '@/lib/api/tipos'

/** GET /configuracoes (cada uma com o valor de agora, o padrão e a faixa aceita) */
export const buscarConfiguracoes = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/configuracoes', { headers }))).data

/** PATCH /configuracoes (só o que muda; devolve todas, como ficaram) */
export const mudarConfiguracoes = async (dados: MudancaDasConfiguracoes) =>
  (await pedirComToken((headers) => api.PATCH('/api/v1/configuracoes', { body: dados, headers }))).data

/** GET /configuracoes/limites-de-nota (só os quatro limites de agora, para quem tem `dashboard:ver`) */
export const buscarLimitesDeNota = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/configuracoes/limites-de-nota', { headers }))).data

/**
 * As buscas que mostram os limites de nota e o tamanho dos textos em outras telas: a ajuda dos indicadores
 * (`limites-de-nota`) e a Ajuda da pesquisa com a prévia de Perguntas (`limites-da-pesquisa`). Salvar as notas ou os
 * textos as recarrega.
 */
export const LEITURAS_DOS_LIMITES = ['limites-de-nota', 'limites-da-pesquisa']
