import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { PesquisaPublica } from '@/lib/api/tipos'
import { useAcessibilidade } from '@/stores/acessibilidade'
import { useInatividade } from '../hooks/useModoTotem'
import { BotaoDiscreto, BotaoPrincipal } from './botoes'

/**
 * O comportamento dos dois totens, o de um setor (`/totem/:setor`) e o geral (`/totem`): o limite de tempo, o
 * "Ainda está aí?" e o reinício. O que é do aparelho (tela cheia, tela acesa, sem zoom) fica no `useModoTotem`.
 */
export function Totem({
  tempos,
  emAndamento,
  aoReiniciar,
  children,
}: {
  tempos: PesquisaPublica['totem']
  /** há algo da pessoa na tela ou na memória: sem toque, a avaliação recomeça */
  emAndamento: boolean
  /** apaga a avaliação e busca a pesquisa de novo */
  aoReiniciar: () => void
  children: (reinicio: { segundos: number; aoReiniciar: () => void }) => ReactNode
}) {
  // Reiniciar apaga todo o estado: o próximo paciente não vê nada do anterior, nem o tamanho do texto que ele
  // escolheu em "Acessibilidade", nem a rolagem da lista de setores.
  function reiniciar() {
    useAcessibilidade.getState().mudarTamanhoDoTexto('normal')
    window.scrollTo(0, 0)
    aoReiniciar()
  }

  const inatividade = useInatividade(emAndamento, tempos.inatividadeSegundos, reiniciar)

  return (
    <>
      {children({ segundos: tempos.reinicioSegundos, aoReiniciar: reiniciar })}
      {inatividade.restam !== null && (
        <AindaEstaAi
          restam={inatividade.restam}
          aoContinuar={inatividade.continuar}
          aoReiniciar={reiniciar}
        />
      )}
    </>
  )
}

/**
 * O `<dialog>` do navegador fica por cima de tudo, até do menu "Acessibilidade" aberto, prende o foco nos dois botões
 * e, ao continuar, devolve o foco para onde a pessoa estava. Fica direto no `body` porque o menu aberto esconde o resto
 * da página do leitor de tela.
 */
function AindaEstaAi({
  restam,
  aoContinuar,
  aoReiniciar,
}: {
  restam: number
  aoContinuar: () => void
  aoReiniciar: () => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [noComeco] = useState(restam)

  useLayoutEffect(() => {
    const aberto = dialogo.current
    aberto?.showModal()
    return () => aberto?.close()
  }, [])

  return createPortal(
    <dialog
      ref={dialogo}
      role="alertdialog"
      aria-labelledby="ainda-esta-ai"
      aria-describedby="ainda-esta-ai-prazo"
      // quem aperta Esc está ali: a avaliação continua
      onCancel={(evento) => {
        evento.preventDefault()
        aoContinuar()
      }}
      // com o menu "Acessibilidade" aberto, a página não recebe toques: aqui eles continuam valendo
      className="pointer-events-auto fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-foreground/70 p-6 text-lg text-foreground"
    >
      <div className="m-auto w-full max-w-md rounded-3xl bg-card p-8">
        <h2 id="ainda-esta-ai" className="text-[2rem]/[1.15] font-bold">
          Ainda está aí?
        </h2>
        {/* lido uma vez pelo leitor de tela, com o título; o número que muda fica só visível */}
        <p id="ainda-esta-ai-prazo" className="sr-only">
          Sem resposta, a avaliação recomeça em {noComeco} segundos.
        </p>
        <p aria-hidden className="numeros mt-3">
          Sem resposta, a avaliação recomeça em {restam}&nbsp;s.
        </p>
        <BotaoPrincipal className="mt-6" onClick={aoContinuar}>
          Sim, continuar
        </BotaoPrincipal>
        <BotaoDiscreto className="mt-2 w-full" onClick={aoReiniciar}>
          Começar do início
        </BotaoDiscreto>
      </div>
    </dialog>,
    document.body,
  )
}
