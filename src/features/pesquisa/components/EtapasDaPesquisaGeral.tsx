import type { ComponentProps, ReactNode } from 'react'
import type { PesquisaGeral } from '@/lib/api/tipos'
import type { FluxoPesquisaGeral } from '../hooks/useFluxoPesquisaGeral'
import { Etapas } from './Etapas'
import { SetorDoComentario } from './setores'

/** As etapas da pesquisa geral, iguais no `/avaliar` e no `/totem`: o setor de cada pergunta e o do comentário. */
export function EtapasDaPesquisaGeral({
  pesquisa,
  fluxo,
  abertura,
  reinicio,
}: {
  pesquisa: PesquisaGeral
  fluxo: FluxoPesquisaGeral
  /** a escolha dos setores */
  abertura: ReactNode
  /** só no totem: contagem para a próxima avaliação */
  reinicio?: ComponentProps<typeof Etapas>['reinicio']
}) {
  const nomes = new Map(pesquisa.setores.map(({ slug, nome }) => [slug, nome]))
  const nomeDo = (slug: string) => nomes.get(slug) ?? slug
  const varios = fluxo.setores.length > 1
  const daVez = fluxo.setorDaPergunta

  return (
    <Etapas
      pesquisa={pesquisa}
      fluxo={fluxo}
      abertura={abertura}
      reinicio={reinicio}
      // com um setor só, o número não diz nada: fica só o nome
      setorDaPergunta={
        daVez
          ? { nome: nomeDo(daVez.slug), ordem: varios ? daVez.ordem : undefined, primeira: daVez.primeira }
          : undefined
      }
      escolhaDoSetor={
        fluxo.enviadas.length > 1 ? (
          <SetorDoComentario
            setores={fluxo.enviadas.map(({ slug }, indice) => ({
              slug,
              nome: nomeDo(slug),
              ordem: indice + 1,
            }))}
            alvo={fluxo.alvo}
            aoEscolher={fluxo.escolherAlvo}
          />
        ) : undefined
      }
      avaliacaoBaixa={fluxo.algumaBaixa}
      avaliados={fluxo.enviadas.map(({ slug }) => nomeDo(slug))}
    />
  )
}
