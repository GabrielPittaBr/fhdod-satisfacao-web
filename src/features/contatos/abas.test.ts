import { describe, expect, it } from 'vitest'
import { abaDeEntrada, abaDoEndereco, contagemDaAba } from './abas'

describe('a aba dos pedidos de retorno', () => {
  it.each(['fila', 'comigo', 'atendimento', 'encerrados', 'todos'])('lê "%s" do endereço', (aba) => {
    expect(abaDoEndereco(aba)).toBe(aba)
  })

  it.each([null, '', 'Fila', 'novo', 'toString'])('%j não é uma aba: a página escolhe', (valor) => {
    expect(abaDoEndereco(valor)).toBeNull()
  })

  it('sem aba no endereço, abre em "Comigo" só para quem tem algum pedido', () => {
    expect(abaDeEntrada(0)).toBe('fila')
    expect(abaDeEntrada(1)).toBe('comigo')
    expect(abaDeEntrada(21)).toBe('comigo')
  })
})

describe('a contagem da aba', () => {
  it('concorda com um, com vários e com nenhum', () => {
    expect(contagemDaAba('comigo', 0)).toBe('Nenhum pedido com você')
    expect(contagemDaAba('encerrados', 0)).toBe('Nenhum pedido encerrado')
    expect(contagemDaAba('fila', 1)).toBe('1 pedido na fila')
    expect(contagemDaAba('encerrados', 1200)).toBe(
      '1.200 pedidos encerrados, do mais recente para o mais antigo',
    )
  })
})
