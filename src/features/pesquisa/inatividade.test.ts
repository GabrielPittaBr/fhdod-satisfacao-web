import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { vigiarInatividade } from './inatividade'

// O relógio é simulado e a página é de mentira: só os eventos que o totem ouve.
const SEGUNDOS = 60

let documento: EventTarget
let janela: EventTarget
let avisos: (number | null)[]
let reinicios: number

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-10T14:00:00') })
  documento = new EventTarget()
  janela = new EventTarget()
  vi.stubGlobal('document', documento)
  vi.stubGlobal('window', janela)
  avisos = []
  reinicios = 0
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const vigiar = () =>
  vigiarInatividade({
    segundos: SEGUNDOS,
    aoAvisar: (restam) => avisos.push(restam),
    aoRecomecar: () => (reinicios += 1),
  })

const passar = (segundos: number) => vi.advanceTimersByTime(segundos * 1000)
/** A tela apagou ou o navegador pausou a página: a hora anda, e nenhum `setTimeout` roda. */
const pausar = (segundos: number) => vi.setSystemTime(Date.now() + segundos * 1000)
const tocar = (evento = 'pointerdown') => documento.dispatchEvent(new Event(evento))

describe('limite de tempo do totem', () => {
  it('avisa depois dos segundos sem toque, conta o aviso e recomeça uma vez só quando ele acaba', () => {
    vigiar()
    passar(59.9)
    expect(avisos).toEqual([])

    passar(0.1)
    expect(avisos).toEqual([10])

    passar(9.9)
    expect(avisos).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
    expect(reinicios).toBe(0)

    passar(0.1)
    expect(reinicios).toBe(1)

    passar(600)
    tocar()
    expect(reinicios).toBe(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it.each(['pointerdown', 'keydown', 'input'])('o toque (%s) reinicia a contagem', (evento) => {
    vigiar()
    passar(50)
    tocar(evento)
    passar(59.9)
    expect(avisos).toEqual([])

    passar(0.1)
    expect(avisos).toEqual([10])
  })

  it('durante o aviso, um toque fora do botão não conta; "Sim, continuar" recomeça a contagem do zero', () => {
    const vigia = vigiar()
    passar(62)
    tocar()
    expect(avisos.at(-1)).toBe(8)
    passar(1)
    expect(avisos.at(-1)).toBe(7)

    vigia.continuar()
    expect(avisos.at(-1)).toBeNull()
    passar(59.9)
    expect(avisos.at(-1)).toBeNull()
    passar(0.1)
    expect(avisos.at(-1)).toBe(10)
    expect(reinicios).toBe(0)
  })

  it('parado, não avisa, não recomeça e não ouve mais nada', () => {
    vigiar().parar()
    pausar(600)
    tocar()
    janela.dispatchEvent(new Event('focus'))
    passar(600)
    expect([avisos, reinicios, vi.getTimerCount()]).toEqual([[], 0, 0])
  })
})

describe('volta de uma pausa (a tela apagou ou o navegador pausou a página)', () => {
  const VOLTAS: [string, () => void][] = [
    ['visibilitychange', () => documento.dispatchEvent(new Event('visibilitychange'))],
    ['pageshow', () => janela.dispatchEvent(new Event('pageshow'))],
    ['focus', () => janela.dispatchEvent(new Event('focus'))],
  ]

  it.each(VOLTAS)('%s depois do limite mais o aviso recomeça direto, sem o aviso', (_, voltar) => {
    vigiar()
    passar(20)
    pausar(50)
    voltar()
    expect([avisos, reinicios]).toEqual([[], 1])
  })

  it.each(VOLTAS)('%s no meio do aviso mostra só o que falta dele', (_, voltar) => {
    vigiar()
    pausar(66)
    voltar()
    expect([avisos, reinicios]).toEqual([[4], 0])
    passar(4)
    expect(reinicios).toBe(1)
  })

  it.each(VOLTAS)('%s antes do limite não conta como toque', (_, voltar) => {
    vigiar()
    pausar(30)
    voltar()
    expect([avisos, reinicios]).toEqual([[], 0])
    passar(30)
    expect(avisos).toEqual([10])
  })

  it('o toque que chega antes do aviso da volta recomeça, em vez de continuar a avaliação da pessoa anterior', () => {
    vigiar()
    pausar(3600)
    tocar()
    expect([avisos, reinicios]).toEqual([[], 1])
  })

  it('"Sim, continuar" tocado depois da pausa com o aviso na tela também recomeça', () => {
    const vigia = vigiar()
    passar(61)
    pausar(3600)
    vigia.continuar()
    expect(reinicios).toBe(1)
    expect(avisos).not.toContain(null)
  })

  it('um toque qualquer depois da pausa com o aviso na tela também recomeça', () => {
    vigiar()
    passar(61)
    pausar(3600)
    tocar()
    expect(reinicios).toBe(1)
  })

  it('o relógio do aparelho acertado para trás não deixa a avaliação parada para sempre', () => {
    vigiar()
    pausar(-3600)
    janela.dispatchEvent(new Event('focus'))
    passar(70)
    expect(reinicios).toBe(1)
  })
})
