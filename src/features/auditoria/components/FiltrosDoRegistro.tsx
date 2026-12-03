import { useQuery } from '@tanstack/react-query'
import { classeDaSelecao } from '@/components/formulario'
import { Input } from '@/components/ui/input'
import { Filtro } from '@/features/dashboard/components/Filtros'
import { datasDoPeriodo } from '@/features/dashboard/filtros'
import { listarSetores } from '@/features/setores/api'
import { isoDoDia } from '@/lib/format'
import { ROTULO_ACAO } from '@/lib/rotulos'
import { listarPessoasDoRegistro } from '../api'
import {
  GRUPOS_DE_ACOES,
  PERIODOS_DO_REGISTRO,
  type PeriodoDoRegistro,
  type useFiltrosDoRegistro,
} from '../filtros'

/**
 * Os filtros do registro, num painel acima da lista, como os do dashboard: o período, quem fez, a ação e o
 * setor. As pessoas e os setores das listas são os que a API deixa a pessoa ver.
 */
export function FiltrosDoRegistro({ periodo, filtros, alterar }: ReturnType<typeof useFiltrosDoRegistro>) {
  const pessoas = useQuery({ queryKey: ['auditoria', 'pessoas'], queryFn: listarPessoasDoRegistro })
  const setores = useQuery({ queryKey: ['setores'], queryFn: listarSetores })

  function escolherPeriodo(valor: PeriodoDoRegistro) {
    if (valor !== 'datas')
      return alterar({ periodo: valor === 'tudo' ? null : valor, inicio: null, fim: null })
    // "Escolher datas" começa com as datas do período de antes; vindo de "Todo o período", com os últimos 30 dias
    const { inicio, fim } =
      filtros.inicio && filtros.fim
        ? { inicio: filtros.inicio, fim: filtros.fim }
        : datasDoPeriodo('30d', new URLSearchParams())
    alterar({ periodo: 'datas', inicio, fim })
  }

  return (
    <form
      aria-label="Filtros do registro"
      className="@container rounded-lg border bg-card p-4"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="grid gap-3 @md:grid-cols-2 @4xl:grid-cols-4">
        <Filtro rotulo="Período" id="f-periodo">
          <select
            id="f-periodo"
            name="periodo"
            className={classeDaSelecao}
            value={periodo}
            onChange={(e) => escolherPeriodo(e.target.value as PeriodoDoRegistro)}
          >
            {(Object.keys(PERIODOS_DO_REGISTRO) as PeriodoDoRegistro[]).map((p) => (
              <option key={p} value={p}>
                {PERIODOS_DO_REGISTRO[p]}
              </option>
            ))}
          </select>
        </Filtro>
        <Filtro rotulo="Quem fez" id="f-pessoa">
          <select
            id="f-pessoa"
            name="pessoa"
            className={classeDaSelecao}
            value={filtros.usuarioId ?? ''}
            onChange={(e) => alterar({ pessoa: e.target.value })}
          >
            <option value="">Todas as pessoas</option>
            {pessoas.data?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </Filtro>
        <Filtro rotulo="Ação" id="f-acao">
          <select
            id="f-acao"
            name="acao"
            className={classeDaSelecao}
            value={filtros.acao ?? ''}
            onChange={(e) => alterar({ acao: e.target.value })}
          >
            <option value="">Todas as ações</option>
            {GRUPOS_DE_ACOES.map((grupo) => (
              <optgroup key={grupo.titulo} label={grupo.titulo}>
                {grupo.acoes.map((acao) => (
                  <option key={acao} value={acao}>
                    {ROTULO_ACAO[acao]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Filtro>
        <Filtro rotulo="Setor" id="f-setor">
          <select
            id="f-setor"
            name="setor"
            className={classeDaSelecao}
            value={filtros.setorId ?? ''}
            onChange={(e) => alterar({ setor: e.target.value })}
          >
            <option value="">Todos os setores</option>
            {setores.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
                {s.ativo ? '' : ' (inativo)'}
              </option>
            ))}
          </select>
        </Filtro>
        {periodo === 'datas' && (
          <>
            <Filtro rotulo="De" id="f-inicio">
              <Input
                id="f-inicio"
                name="inicio"
                type="date"
                max={filtros.fim}
                value={filtros.inicio}
                onChange={(e) => alterar({ inicio: e.target.value })}
              />
            </Filtro>
            <Filtro rotulo="Até" id="f-fim">
              <Input
                id="f-fim"
                name="fim"
                type="date"
                min={filtros.inicio}
                max={isoDoDia()}
                value={filtros.fim}
                onChange={(e) => alterar({ fim: e.target.value })}
              />
            </Filtro>
          </>
        )}
      </div>
    </form>
  )
}
