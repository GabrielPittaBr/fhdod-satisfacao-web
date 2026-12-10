import { queryOptions, useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { abaDeEntrada, abaDoEndereco, dadosDaAba, type Aba } from '../abas'
import { buscarContato, listarContatos } from '../api'

/** Uma página de uma aba. Toda chave começa com `contatos`: cada ação recarrega a lista e os históricos abertos. */
const consultaDaAba = (aba: Aba, pagina: number) =>
  queryOptions({
    queryKey: ['contatos', 'lista', aba, pagina],
    queryFn: () => listarContatos(dadosDaAba(aba).filtros, pagina),
  })

/**
 * A aba do endereço. Sem ela, abre em "Comigo" se a pessoa tem algum pedido, e em "Na fila" se não tem. A escolha
 * vai para o endereço, no lugar do que estava lá: assumir o primeiro pedido não troca a aba sozinho, e o "voltar"
 * sai da página. `null` enquanto a API não diz se a pessoa tem algum pedido.
 */
export function useAba(): Aba | null {
  const [params, setParams] = useSearchParams()
  const pedida = abaDoEndereco(params.get('aba'))
  const meus = useQuery({ ...consultaDaAba('comigo', 1), enabled: pedida === null })
  // com a resposta guardada e já velha, espera a nova: a pessoa pode ter acabado de assumir um pedido. Se a
  // consulta falha, abre a fila, que mostra o erro e o "Tentar de novo"
  const respondeu = !meus.isFetching && (meus.isSuccess || meus.isError)
  const aba = pedida ?? (respondeu ? abaDeEntrada(meus.data?.meta.total ?? 0) : null)

  useEffect(() => {
    if (pedida !== null || aba === null) return
    setParams(
      (atuais) => {
        const novos = new URLSearchParams(atuais)
        novos.set('aba', aba)
        return novos
      },
      { replace: true },
    )
  }, [pedida, aba, setParams])

  return aba
}

/** Os pedidos de uma página da aba. Ao trocar de página, os de antes ficam na tela; ao trocar de aba, não. */
export function usePedidos(aba: Aba | null, pagina: number) {
  return useQuery({
    ...consultaDaAba(aba ?? 'fila', pagina),
    enabled: aba !== null,
    placeholderData: (anteriores, consulta) => (consulta?.queryKey[2] === aba ? anteriores : undefined),
  })
}

/** O histórico de um pedido. Traz o que foi conversado com o paciente: ao fechar, some também da memória. */
export const useHistorico = (id: number) =>
  useQuery({ queryKey: ['contatos', 'historico', id], queryFn: () => buscarContato(id), gcTime: 0 })
