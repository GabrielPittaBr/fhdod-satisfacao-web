// Configurações do sistema, na API. As duas rotas exigem `configuracoes:gerenciar`, só do Super Admin. O totem não
// passa por aqui: recebe os tempos junto com a pesquisa.
import { pedirComToken } from '@/features/auth/api'
import { api } from '@/lib/api/cliente'
import type { MudancaDasConfiguracoes } from '@/lib/api/tipos'

/** GET /configuracoes (cada uma com o valor de agora, o padrão e a faixa aceita) */
export const buscarConfiguracoes = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/configuracoes', { headers }))).data

/** PATCH /configuracoes (só o que muda; devolve todas, como ficaram) */
export const mudarConfiguracoes = async (dados: MudancaDasConfiguracoes) =>
  (await pedirComToken((headers) => api.PATCH('/api/v1/configuracoes', { body: dados, headers }))).data
