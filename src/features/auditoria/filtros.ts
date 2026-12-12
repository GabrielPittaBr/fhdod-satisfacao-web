// Os filtros do registro de ações moram na URL, como os do dashboard e os das respostas: a busca pode ser mandada
// a outra pessoa com acesso e volta igual ao recarregar a página.
import { useMemo } from 'react'
import { datasDoPeriodo, lerId, PERIODOS, useParametros, type Periodo } from '@/features/dashboard/filtros'
import type { AcaoDaAuditoria, FiltrosAuditoria } from '@/lib/api/tipos'
import { ROTULO_ACAO } from '@/lib/rotulos'

/** Os períodos do dashboard e, antes deles, "Todo o período": sem as datas, a API manda desde a primeira ação. */
export const PERIODOS_DO_REGISTRO = { tudo: 'Todo o período', ...PERIODOS } as const
export type PeriodoDoRegistro = keyof typeof PERIODOS_DO_REGISTRO

/** Os filtros que vão à API, menos a página. */
export type FiltrosDoRegistro = Omit<FiltrosAuditoria, 'pagina' | 'porPagina'>

/** As ações no filtro "Ação", em grupos pelo assunto, com os nomes de `ROTULO_ACAO`. */
export const GRUPOS_DE_ACOES: readonly { titulo: string; acoes: readonly AcaoDaAuditoria[] }[] = [
  { titulo: 'Acesso ao painel', acoes: ['login', 'troca_de_senha', 'aceite_de_convite'] },
  {
    titulo: 'Perguntas',
    acoes: [
      'criacao_de_pergunta',
      'edicao_de_pergunta',
      'reordenacao_de_perguntas',
      'alteracao_de_status_de_pergunta',
      'edicao_de_sugestoes_do_comentario',
      'edicao_da_pergunta_nps',
    ],
  },
  {
    titulo: 'Exportações',
    acoes: ['exportacao_de_resumo', 'exportacao_de_resumo_em_pdf', 'exportacao_de_respostas'],
  },
  {
    titulo: 'Pedidos de retorno',
    acoes: [
      'assumiu_pedido_de_retorno',
      'revelacao_de_telefone',
      'registrou_ligacao',
      'devolveu_pedido_de_retorno',
      'encerrou_pedido_de_retorno',
    ],
  },
  {
    titulo: 'Usuários',
    acoes: [
      'criacao_de_usuario',
      'geracao_de_convite',
      'alteracao_de_nome_do_usuario',
      'alteracao_de_perfil',
      'alteracao_de_setores_do_usuario',
      'alteracao_de_status_de_usuario',
      'redefinicao_de_senha',
    ],
  },
  { titulo: 'Setores', acoes: ['criacao_de_setor', 'edicao_de_setor', 'alteracao_de_status_de_setor'] },
  {
    titulo: 'Categorias e turnos',
    acoes: ['criacao_de_categoria', 'edicao_de_categoria', 'criacao_de_turno', 'edicao_de_turno'],
  },
  {
    titulo: 'Telas de TV',
    acoes: [
      'criacao_de_tela_de_tv',
      'geracao_de_codigo_de_tela_de_tv',
      'alteracao_de_status_de_tela_de_tv',
      'exclusao_de_tela_de_tv',
    ],
  },
  { titulo: 'Escalas', acoes: ['importacao_de_escala', 'confirmacao_de_escala'] },
  { titulo: 'Configurações', acoes: ['edicao_de_configuracoes'] },
]

// Um valor que a API não conhece (endereço digitado ou cortado à mão) vale como "todos", em vez de virar erro.
const ehPeriodo = (valor: string): valor is PeriodoDoRegistro =>
  Object.keys(PERIODOS_DO_REGISTRO).includes(valor)
const ehAcao = (valor: string | null): valor is AcaoDaAuditoria =>
  valor !== null && Object.keys(ROTULO_ACAO).includes(valor)

/**
 * Os filtros da URL: `periodo` (com `inicio` e `fim` em "Escolher datas"), `pessoa`, `acao` e `setor`. Sem
 * período, todo o registro, da ação mais recente para a mais antiga.
 */
export function lerFiltrosDoRegistro(params: URLSearchParams): {
  periodo: PeriodoDoRegistro
  filtros: FiltrosDoRegistro
} {
  const pedido = params.get('periodo') ?? 'tudo'
  const periodo = ehPeriodo(pedido) ? pedido : 'tudo'
  const acao = params.get('acao')
  return {
    periodo,
    filtros: {
      ...(periodo === 'tudo' ? {} : datasDoPeriodo(periodo as Periodo, params)),
      usuarioId: lerId(params.get('pessoa')),
      acao: ehAcao(acao) ? acao : undefined,
      setorId: lerId(params.get('setor')),
    },
  }
}

export function useFiltrosDoRegistro() {
  const { params, alterar } = useParametros()
  const texto = params.toString()
  const lidos = useMemo(() => lerFiltrosDoRegistro(new URLSearchParams(texto)), [texto])
  return { ...lidos, alterar }
}
