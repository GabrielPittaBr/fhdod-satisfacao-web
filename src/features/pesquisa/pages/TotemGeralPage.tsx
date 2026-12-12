import { useState } from 'react'
import type { PesquisaGeral, PesquisaPublica } from '@/lib/api/tipos'
import { CarregaPesquisaGeral } from '../components/CarregaPesquisaGeral'
import { EscolhaDosSetores } from '../components/EscolhaDosSetores'
import { EtapasDaPesquisaGeral } from '../components/EtapasDaPesquisaGeral'
import { Totem } from '../components/Totem'
import { emAndamento } from '../fluxo'
import { useFluxoPesquisaGeral } from '../hooks/useFluxoPesquisaGeral'
import { useModoTotem } from '../hooks/useModoTotem'

/** /totem: a pesquisa geral (a do `/avaliar`) no aparelho do hospital que atende todos os setores. */
export default function TotemGeralPage() {
  useModoTotem()
  return (
    <CarregaPesquisaGeral totem>
      {(pesquisa, atualizar, versao) =>
        // se os setores ou as perguntas mudaram, a pesquisa recomeça com eles
        pesquisa.totem && (
          <TotemGeral key={versao} pesquisa={pesquisa} tempos={pesquisa.totem} aoReiniciar={atualizar} />
        )
      }
    </CarregaPesquisaGeral>
  )
}

function TotemGeral({
  pesquisa,
  tempos,
  aoReiniciar,
}: {
  pesquisa: PesquisaGeral
  tempos: PesquisaPublica['totem']
  aoReiniciar: () => void
}) {
  const fluxo = useFluxoPesquisaGeral(pesquisa, 'TOTEM')
  // os setores marcados na abertura já são da pessoa que está ali: se ela for embora, eles também somem
  const [marcou, setMarcou] = useState(false)
  const [reinicios, setReinicios] = useState(0)

  function reiniciar() {
    setMarcou(false)
    setReinicios((n) => n + 1)
    fluxo.reiniciar()
    aoReiniciar()
  }

  return (
    <Totem
      tempos={tempos}
      emAndamento={emAndamento(fluxo.estado) || (fluxo.estado.etapa === 'abertura' && marcou)}
      aoReiniciar={reiniciar}
    >
      {(reinicio) => (
        <EtapasDaPesquisaGeral
          pesquisa={pesquisa}
          fluxo={fluxo}
          abertura={
            <EscolhaDosSetores
              key={reinicios}
              setores={pesquisa.setores}
              iniciais={fluxo.setores.map(({ slug }) => slug)}
              aoMarcar={(slugs) => setMarcou(slugs.length > 0)}
              aoComecar={fluxo.escolherSetores}
            />
          }
          reinicio={reinicio}
        />
      )}
    </Totem>
  )
}
