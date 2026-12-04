// Registro de ações, na API: as ações com os filtros e a página, e quem aparece nelas. Exigem `auditoria:ver`
// (Super Admin e Gestor). Quem decide o que cada um vê é a API: o Gestor recebe só as ações das pessoas dos seus
// setores, e o IP só vem para o Super Admin.
import { pedirComToken } from '@/features/auth/api'
import { api } from '@/lib/api/cliente'
import type { FiltrosAuditoria } from '@/lib/api/tipos'

/** GET /auditoria (a página pedida, da ação mais recente para a mais antiga, e o total em `meta.total`) */
export const listarAcoes = (filtros: FiltrosAuditoria) =>
  pedirComToken((headers) => api.GET('/api/v1/auditoria', { params: { query: filtros }, headers }))

/** GET /auditoria/pessoas (quem aparece nas ações que a pessoa pode ver, em ordem alfabética) */
export const listarPessoasDoRegistro = async () =>
  (await pedirComToken((headers) => api.GET('/api/v1/auditoria/pessoas', { headers }))).data
