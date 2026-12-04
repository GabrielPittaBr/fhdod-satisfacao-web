// Escalas, na API: a lista das importações, o modelo da planilha, o envio da planilha, que devolve a prévia, e a
// confirmação. Exigem `escalas:gerenciar` (o Super Admin e o Gestor), e o Gestor vê e importa só os seus setores.
import { pedirArquivoComToken, pedirComToken } from '@/features/auth/api'
import { api } from '@/lib/api/cliente'
import type { ConfirmacaoDaEscala } from '@/lib/api/tipos'

/** O tipo que o Excel dá à planilha `.xlsx`, o que a API espera no corpo da importação. */
export const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** GET /escalas: a página pedida, da importação mais recente para a mais antiga, e o total em `meta.total`. */
export const listarEscalas = (pagina: number, porPagina: number) =>
  pedirComToken((headers) =>
    api.GET('/api/v1/escalas', { params: { query: { pagina, porPagina } }, headers }),
  )

/** GET /escalas/modelo.xlsx: o modelo da planilha, sem as linhas do exemplo, com o nome que a API deu. */
export const baixarModelo = () =>
  pedirArquivoComToken(
    (headers) => api.GET('/api/v1/escalas/modelo.xlsx', { headers, parseAs: 'blob' }),
    'modelo-de-escala.xlsx',
  )

/**
 * POST /escalas/importar: a planilha vai no corpo como veio, com o tipo do Excel, e o nome dela, na query, para a
 * lista das escalas. A API lê o arquivo, guarda só a prévia como rascunho e a devolve: nada muda antes de confirmar.
 */
export const importarPlanilha = async (arquivo: File) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/escalas/importar', {
        params: { query: { arquivo: arquivo.name } },
        headers: { ...headers, 'Content-Type': TIPO_XLSX },
        body: arquivo,
        // sem isto, o openapi-fetch mandaria o arquivo como JSON
        bodySerializer: (corpo) => corpo,
      }),
    )
  ).data

/** POST /escalas/:id/confirmar: aplica as escolhas da prévia e grava a escala, tudo numa transação só. */
export const confirmarEscala = async (id: number, escolhas: ConfirmacaoDaEscala) =>
  (
    await pedirComToken((headers) =>
      api.POST('/api/v1/escalas/{id}/confirmar', { params: { path: { id } }, body: escolhas, headers }),
    )
  ).data
