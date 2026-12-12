import { describe, expect, it } from 'vitest'
import {
  comandoDaTecla,
  mover,
  POSICAO_INICIAL,
  posicaoDa,
  teclaEm,
  type Direcao,
  type Posicao,
} from './teclado'

/** Aperta as setas em sequência e diz em que tecla o destaque parou. */
const depoisDe = (direcoes: Direcao[], de: Posicao = POSICAO_INICIAL) => teclaEm(direcoes.reduce(mover, de))

describe('as setas no teclado da tela', () => {
  it('o destaque começa no 1 e anda pelas teclas como no teclado do telefone', () => {
    expect(teclaEm(POSICAO_INICIAL)).toBe('1')
    expect(depoisDe(['direita'])).toBe('2')
    expect(depoisDe(['baixo'])).toBe('4')
    expect(depoisDe(['baixo', 'direita', 'direita'])).toBe('6')
    expect(depoisDe(['baixo', 'baixo', 'direita', 'baixo'])).toBe('0')
    expect(depoisDe(['baixo', 'baixo', 'baixo', 'direita', 'direita'])).toBe('apagar')
  })

  it('nas bordas, o destaque fica onde está, sem dar a volta', () => {
    expect(depoisDe(['cima'])).toBe('1')
    expect(depoisDe(['esquerda'])).toBe('1')
    expect(depoisDe(['direita', 'direita', 'direita', 'direita'])).toBe('3')
    expect(depoisDe(['baixo', 'baixo', 'baixo', 'baixo', 'baixo'])).toBe('0')
  })

  it('o canto vazio ao lado do 0 é pulado', () => {
    // descendo do 7, vai para o 0, a tecla mais perto
    expect(depoisDe(['baixo', 'baixo', 'baixo'])).toBe('0')
    // do 0 para a esquerda não há tecla: fica no 0
    expect(depoisDe(['esquerda'], posicaoDa('0'))).toBe('0')
    expect(depoisDe(['cima'], posicaoDa('0'))).toBe('8')
    expect(depoisDe(['cima'], posicaoDa('apagar'))).toBe('9')
    expect(depoisDe(['esquerda'], posicaoDa('apagar'))).toBe('0')
  })
})

describe('as teclas do controle e do teclado', () => {
  it('os números valem pelo key ou, nos navegadores antigos das TVs, só pelo keyCode', () => {
    expect(comandoDaTecla({ key: '7' })).toEqual({ tipo: 'numero', tecla: '7' })
    expect(comandoDaTecla({ key: 'Unidentified', keyCode: 48 })).toEqual({ tipo: 'numero', tecla: '0' })
    expect(comandoDaTecla({ keyCode: 57 })).toEqual({ tipo: 'numero', tecla: '9' })
    // teclado numérico de um teclado ligado à TV
    expect(comandoDaTecla({ keyCode: 101 })).toEqual({ tipo: 'numero', tecla: '5' })
  })

  it('as setas, o OK, o apagar e o voltar do controle', () => {
    expect(comandoDaTecla({ key: 'ArrowUp', keyCode: 38 })).toEqual({ tipo: 'mover', direcao: 'cima' })
    expect(comandoDaTecla({ key: 'Down' })).toEqual({ tipo: 'mover', direcao: 'baixo' })
    expect(comandoDaTecla({ keyCode: 37 })).toEqual({ tipo: 'mover', direcao: 'esquerda' })
    expect(comandoDaTecla({ keyCode: 39 })).toEqual({ tipo: 'mover', direcao: 'direita' })
    expect(comandoDaTecla({ key: 'Enter', keyCode: 13 })).toEqual({ tipo: 'ok' })
    expect(comandoDaTecla({ key: 'Backspace' })).toEqual({ tipo: 'apagar' })
    expect(comandoDaTecla({ keyCode: 46 })).toEqual({ tipo: 'apagar' })
    // o "Voltar" da LG e o da Samsung
    expect(comandoDaTecla({ keyCode: 461 })).toEqual({ tipo: 'voltar' })
    expect(comandoDaTecla({ keyCode: 10009 })).toEqual({ tipo: 'voltar' })
  })

  it('os atalhos do navegador e as outras teclas ficam com ele', () => {
    expect(comandoDaTecla({ key: 'r', ctrlKey: true, keyCode: 82 })).toBeNull()
    expect(comandoDaTecla({ key: 'ArrowLeft', altKey: true })).toBeNull()
    expect(comandoDaTecla({ key: '1', metaKey: true })).toBeNull()
    expect(comandoDaTecla({ key: 'a', keyCode: 65 })).toBeNull()
    expect(comandoDaTecla({ key: 'Tab', keyCode: 9 })).toBeNull()
  })
})
