import type { PesquisaGeral as Pesquisa } from '@/lib/api/tipos'
import { CarregaPesquisaGeral } from '../components/CarregaPesquisaGeral'
import { EscolhaDosSetores } from '../components/EscolhaDosSetores'
import { EtapasDaPesquisaGeral } from '../components/EtapasDaPesquisaGeral'
import { useFluxoPesquisaGeral } from '../hooks/useFluxoPesquisaGeral'

/**
 * /avaliar: a pesquisa geral, o link que substitui o Google Forms. A pessoa escolhe os setores por onde passou
 * e responde só as perguntas deles; a nota de 0 a 10, no fim, vale para todos.
 */
export default function PesquisaGeralPage() {
  return <CarregaPesquisaGeral>{(pesquisa) => <PesquisaGeral pesquisa={pesquisa} />}</CarregaPesquisaGeral>
}

function PesquisaGeral({ pesquisa }: { pesquisa: Pesquisa }) {
  const fluxo = useFluxoPesquisaGeral(pesquisa, 'WEB')
  return (
    <EtapasDaPesquisaGeral
      pesquisa={pesquisa}
      fluxo={fluxo}
      abertura={
        <EscolhaDosSetores
          setores={pesquisa.setores}
          iniciais={fluxo.setores.map(({ slug }) => slug)}
          aoComecar={fluxo.escolherSetores}
        />
      }
    />
  )
}
