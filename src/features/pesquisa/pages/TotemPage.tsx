import type { PesquisaPublica } from '@/lib/api/tipos'
import { AberturaDoSetor } from '../components/AberturaDoSetor'
import { CarregaPesquisa } from '../components/CarregaPesquisa'
import { Etapas } from '../components/Etapas'
import { Totem } from '../components/Totem'
import { emAndamento } from '../fluxo'
import { useFluxoPesquisa } from '../hooks/useFluxoPesquisa'
import { useModoTotem } from '../hooks/useModoTotem'

/** /totem/:setor: a mesma pesquisa, no aparelho fixo do setor. */
export default function TotemPage() {
  useModoTotem()
  return (
    <CarregaPesquisa totem>
      {(pesquisa, atualizar, versao) => (
        // a cada reinício a definição é buscada de novo; se as perguntas mudaram, a pesquisa recomeça com elas
        <TotemDoSetor key={versao} pesquisa={pesquisa} aoReiniciar={atualizar} />
      )}
    </CarregaPesquisa>
  )
}

function TotemDoSetor({ pesquisa, aoReiniciar }: { pesquisa: PesquisaPublica; aoReiniciar: () => void }) {
  const fluxo = useFluxoPesquisa(pesquisa, 'TOTEM')

  function reiniciar() {
    fluxo.reiniciar()
    aoReiniciar()
  }

  return (
    <Totem tempos={pesquisa.totem} emAndamento={emAndamento(fluxo.estado)} aoReiniciar={reiniciar}>
      {(reinicio) => (
        <Etapas
          pesquisa={pesquisa}
          fluxo={fluxo}
          abertura={<AberturaDoSetor setor={pesquisa.setor.nome} aoComecar={fluxo.comecar} />}
          reinicio={reinicio}
        />
      )}
    </Totem>
  )
}
