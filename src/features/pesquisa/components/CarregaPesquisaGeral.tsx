import type { ReactNode } from 'react'
import { Carregando, TelaMensagem } from '@/components/TelaMensagem'
import type { PesquisaGeral } from '@/lib/api/tipos'
import { buscarPesquisaGeral } from '../api'
import { useConsultaDaPesquisa } from '../hooks/useConsultaDaPesquisa'
import { BotaoPrincipal } from './botoes'

/** Busca a pesquisa geral (`/avaliar` e `/totem`) e cuida de carregar, de falhar e de não haver setor aberto. */
export function CarregaPesquisaGeral({
  totem = false,
  children,
}: {
  totem?: boolean
  children: (pesquisa: PesquisaGeral, atualizar: () => void, versao: number) => ReactNode
}) {
  const { consulta, versao } = useConsultaDaPesquisa({
    chave: ['pesquisa-geral'],
    buscar: buscarPesquisaGeral,
    totem,
    podeAbrir: (pesquisa) => pesquisa.setores.length > 0 && pesquisa.totem !== undefined,
  })

  if (consulta.isPending) return <Carregando texto="Abrindo a pesquisa…" />

  // sem os tempos (o contrato os deixa opcionais), o totem não abre: as respostas ficariam na tela para sempre
  if (consulta.isError || (totem && !consulta.data.totem)) {
    return (
      <TelaMensagem
        titulo="Não deu para abrir a pesquisa"
        acao={<BotaoPrincipal onClick={() => consulta.refetch()}>Tentar de novo</BotaoPrincipal>}
      >
        <p>Confira a internet do aparelho e tente de novo.</p>
      </TelaMensagem>
    )
  }

  if (consulta.data.setores.length === 0) {
    return (
      <TelaMensagem titulo="A pesquisa está pausada">
        <p>
          Nenhum setor está recebendo avaliações agora. Tente de novo mais tarde ou peça ajuda na recepção.
        </p>
      </TelaMensagem>
    )
  }

  return (
    <>
      <title>Avaliação do atendimento | FHDOD</title>
      {children(consulta.data, () => void consulta.refetch(), versao)}
    </>
  )
}
