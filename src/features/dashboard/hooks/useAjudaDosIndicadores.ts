import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { buscarLimitesDeNota } from '@/features/configuracoes/api'
import { textosDaAjuda } from '../ajuda'

/**
 * Os textos da ajuda dos indicadores, com os limites de nota que valem agora. Enquanto eles carregam, ou se a busca
 * falhar, a ajuda explica a regra sem números. Os "?" do dashboard, o guia e a Ajuda do painel dividem a mesma
 * busca, que só se repete depois de 5 minutos ou quando o Super Admin salva as notas.
 */
export function useAjudaDosIndicadores() {
  const { data } = useQuery({
    queryKey: ['limites-de-nota'],
    queryFn: buscarLimitesDeNota,
    staleTime: 5 * 60_000,
  })
  return useMemo(() => textosDaAjuda(data ?? null), [data])
}
