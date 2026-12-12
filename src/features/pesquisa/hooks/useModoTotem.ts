import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { aoVoltar, vigiarInatividade } from '../inatividade'

/** Contagem regressiva que começa quando o componente aparece. */
export function useContagem(segundos: number, aoZerar: () => void) {
  const [restam, setRestam] = useState(segundos)
  const zerou = useEffectEvent(aoZerar)

  useEffect(() => {
    const fim = Date.now() + segundos * 1000
    const conferir = () => {
      const faltam = Math.max(0, Math.ceil((fim - Date.now()) / 1000))
      setRestam(faltam)
      if (faltam === 0) {
        parar()
        zerou()
      }
    }
    const relogio = window.setInterval(conferir, 250)
    // a tela apagou no meio da contagem: ao acender, confere na hora
    const pararDeOuvir = aoVoltar(conferir)
    const parar = () => {
      window.clearInterval(relogio)
      pararDeOuvir()
    }
    return parar
  }, [segundos])

  return restam
}

/**
 * Comportamento do aparelho no modo totem: tela cheia ao primeiro toque, tela sempre acesa,
 * sem zoom nem menu de contexto. O bloqueio de zoom vale só aqui: na pesquisa pelo celular
 * o zoom do navegador continua funcionando.
 */
export function useModoTotem() {
  useEffect(() => {
    const html = document.documentElement
    const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
    const original = viewport?.content
    html.classList.add('totem')
    if (viewport) viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'

    const telaCheia = () => {
      if (!document.fullscreenElement) html.requestFullscreen?.().catch(() => undefined)
    }
    const semMenu = (evento: Event) => evento.preventDefault()

    // Screen Wake Lock, quando o navegador permitir. A trava cai ao trocar de aba: pede de novo ao voltar.
    let trava: WakeLockSentinel | undefined
    const manterAcesa = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock
        ?.request('screen')
        .then((nova) => (trava = nova))
        .catch(() => undefined)
    }
    manterAcesa()

    document.addEventListener('pointerdown', telaCheia)
    document.addEventListener('contextmenu', semMenu)
    document.addEventListener('visibilitychange', manterAcesa)
    return () => {
      document.removeEventListener('pointerdown', telaCheia)
      document.removeEventListener('contextmenu', semMenu)
      document.removeEventListener('visibilitychange', manterAcesa)
      html.classList.remove('totem')
      if (viewport && original) viewport.content = original
      void trava?.release()
    }
  }, [])
}

/**
 * O limite de tempo de uma avaliação em andamento (`vigiarInatividade`). `restam` são os segundos do "Ainda está
 * aí?", ou `null` sem o aviso na tela.
 */
export function useInatividade(emAndamento: boolean, segundos: number, aoRecomecar: () => void) {
  const [restam, setRestam] = useState<number | null>(null)
  const vigia = useRef<ReturnType<typeof vigiarInatividade> | null>(null)
  const recomecar = useEffectEvent(() => {
    // desenha na hora: quando a tela acende, a primeira imagem já é a abertura, sem as respostas da pessoa anterior
    flushSync(() => {
      setRestam(null)
      aoRecomecar()
    })
  })

  useEffect(() => {
    if (!emAndamento) return
    const atual = vigiarInatividade({ segundos, aoAvisar: setRestam, aoRecomecar: () => recomecar() })
    vigia.current = atual
    return () => {
      atual.parar()
      vigia.current = null
      setRestam(null)
    }
  }, [emAndamento, segundos])

  return { restam: emAndamento ? restam : null, continuar: () => vigia.current?.continuar() }
}
