import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

/**
 * Busca a definição da pesquisa, a de um setor ou a geral. O totem fica ligado o dia todo, sem ninguém para
 * recarregar a página: enquanto a pesquisa não pode abrir (a rede caiu ou ela está pausada), tenta de novo sozinho.
 */
export function useConsultaDaPesquisa<T>({
  chave,
  buscar,
  totem,
  podeAbrir = () => true,
}: {
  chave: string[]
  buscar: () => Promise<T>
  totem: boolean
  podeAbrir?: (pesquisa: T) => boolean
}) {
  const consulta = useQuery<T>({
    queryKey: chave,
    queryFn: buscar,
    staleTime: Infinity,
    refetchInterval: ({ state }) => {
      const parada = state.status === 'error' || (state.data !== undefined && !podeAbrir(state.data))
      return totem && parada ? 30_000 : false
    },
  })

  // A cada reinício o totem busca a pesquisa de novo, e só a que mudou ganha outra versão (o TanStack Query devolve
  // o mesmo objeto quando nada mudou). Recomeçar sempre apagaria os setores que o próximo paciente já marcou.
  const [versao, setVersao] = useState({ pesquisa: consulta.data, numero: 0 })
  if (versao.pesquisa !== consulta.data) {
    setVersao({ pesquisa: consulta.data, numero: versao.numero + 1 })
  }

  return { consulta, versao: versao.numero }
}
