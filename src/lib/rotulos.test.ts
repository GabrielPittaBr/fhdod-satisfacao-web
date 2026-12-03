import { describe, expect, it } from 'vitest'
import contrato from '@/lib/api/schema.d.ts?raw'
import { ROTULO_ACAO, ROTULO_CAMPO } from './rotulos'

/** Os valores de um enum do contrato, lidos do `schema.d.ts` gerado: `Nome: "a" | "b";`. */
function valoresDoEnum(nome: string) {
  const tipo = contrato.match(new RegExp(`\\b${nome}: ("[^;\\n]+);`))
  if (!tipo) throw new Error(`O enum ${nome} não está no schema.d.ts`)
  return [...tipo[1].matchAll(/"([^"]+)"/g)].map((valor) => valor[1])
}

describe('nomes do registro de ações', () => {
  it('cada ação do contrato tem um nome, e nenhum nome sobra', () => {
    const acoes = valoresDoEnum('AcaoDaAuditoria')
    expect(acoes.length).toBeGreaterThan(20)
    expect(Object.keys(ROTULO_ACAO).sort()).toEqual(acoes.sort())
  })

  it('cada campo de "O que mudou" do contrato tem um nome', () => {
    expect(Object.keys(ROTULO_CAMPO).sort()).toEqual(valoresDoEnum('CampoDaMudanca').sort())
  })

  it('os nomes das ações são frases curtas, com maiúscula e sem ponto final', () => {
    for (const nome of Object.values(ROTULO_ACAO)) expect(nome).toMatch(/^[A-ZÀ-Ú][^.]+[^.\s]$/)
  })
})
