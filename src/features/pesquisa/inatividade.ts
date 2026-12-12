// O limite de tempo dos dois totens, fora do React para os testes simularem o relógio. A conta é pela hora do último
// toque, e não só pelo `setTimeout`, que para quando a tela apaga ou o navegador pausa a página.

/** Quanto tempo o "Ainda está aí?" fica na tela antes de a avaliação recomeçar. */
export const SEGUNDOS_DO_AVISO = 10

const TOQUES = ['pointerdown', 'keydown', 'input'] as const

/**
 * Chama `conferir` quando a página pode ter voltado de uma pausa: a tela acendeu, a aba voltou à frente ou o
 * navegador a tirou da memória. Devolve a função que para de ouvir.
 */
export function aoVoltar(conferir: () => void): () => void {
  document.addEventListener('visibilitychange', conferir)
  window.addEventListener('pageshow', conferir)
  window.addEventListener('focus', conferir)
  return () => {
    document.removeEventListener('visibilitychange', conferir)
    window.removeEventListener('pageshow', conferir)
    window.removeEventListener('focus', conferir)
  }
}

/**
 * Vigia uma avaliação em andamento: depois de `segundos` sem toque, avisa; sem resposta ao aviso, recomeça. Se a
 * página volta de uma pausa com os dois prazos vencidos, recomeça direto, sem o aviso: quem está ali já é outra
 * pessoa. Durante o aviso, só o `continuar` conta como toque.
 */
export function vigiarInatividade({
  segundos,
  aoAvisar,
  aoRecomecar,
}: {
  segundos: number
  /** os segundos que restam do aviso, a cada segundo; `null` quando a pessoa continua */
  aoAvisar: (restam: number | null) => void
  aoRecomecar: () => void
}) {
  const limite = segundos * 1000
  const fim = limite + SEGUNDOS_DO_AVISO * 1000
  let ultimoToque = Date.now()
  let avisando = false
  let relogio: ReturnType<typeof setTimeout> | undefined

  /** Age conforme o tempo sem toque e marca a próxima conferência. Devolve `false` se a avaliação recomeçou. */
  function conferir(): boolean {
    clearTimeout(relogio)
    const agora = Date.now()
    // o relógio do aparelho foi acertado para trás: a contagem segue da hora nova
    ultimoToque = Math.min(ultimoToque, agora)
    const parado = agora - ultimoToque
    if (parado >= fim) {
      parar()
      aoRecomecar()
      return false
    }
    avisando ||= parado >= limite
    if (avisando) {
      const faltam = fim - parado
      aoAvisar(Math.ceil(faltam / 1000))
      relogio = setTimeout(conferir, faltam % 1000 || 1000)
    } else {
      relogio = setTimeout(conferir, limite - parado)
    }
    return true
  }

  // confere antes de contar o toque: o primeiro depois da pausa pode chegar antes do aviso de que a página voltou
  function tocar() {
    if (!conferir() || avisando) return
    ultimoToque = Date.now()
    conferir()
  }

  function parar() {
    clearTimeout(relogio)
    pararDeOuvir()
    TOQUES.forEach((evento) => document.removeEventListener(evento, tocar))
  }

  const pararDeOuvir = aoVoltar(conferir)
  TOQUES.forEach((evento) => document.addEventListener(evento, tocar))
  conferir()

  return {
    /** "Sim, continuar": a contagem recomeça do zero, a não ser que o tempo do aviso já tenha acabado. */
    continuar() {
      if (!conferir()) return
      ultimoToque = Date.now()
      avisando = false
      aoAvisar(null)
      conferir()
    },
    parar,
  }
}
