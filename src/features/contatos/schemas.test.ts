import { describe, expect, it } from 'vitest'
import contrato from '@/lib/api/schema.d.ts?raw'
import { devolucaoSchema, encerramentoSchema, LETRAS_DO_TEXTO, ligacaoSchema, textoOpcional } from './schemas'

/** A primeira mensagem de cada campo recusado. */
function erros(resultado: ReturnType<(typeof ligacaoSchema | typeof encerramentoSchema)['safeParse']>) {
  return Object.fromEntries((resultado.error?.issues ?? []).map((i) => [i.path.join('.'), i.message]))
}
const CHEIO = 'a'.repeat(LETRAS_DO_TEXTO)

describe('a ligação', () => {
  it('pede o resultado', () => {
    expect(erros(ligacaoSchema.safeParse({ resultado: null, observacao: '' }))).toEqual({
      resultado: 'Escolha o resultado da ligação',
    })
  })

  it('pede a conversa só quando a pessoa atendeu, e espaço em branco não conta', () => {
    expect(erros(ligacaoSchema.safeParse({ resultado: 'ATENDEU', observacao: ' \n ' }))).toEqual({
      observacao: 'Conte como foi a conversa',
    })
    for (const resultado of ['NAO_ATENDEU', 'CAIXA_POSTAL', 'NUMERO_ERRADO']) {
      expect(ligacaoSchema.safeParse({ resultado, observacao: '' }).success).toBe(true)
    }
  })

  it('tira os espaços das pontas e aceita até o limite da API', () => {
    const lida = ligacaoSchema.parse({ resultado: 'ATENDEU', observacao: `  ${CHEIO} ` })
    expect(lida.observacao).toBe(CHEIO)
    expect(erros(ligacaoSchema.safeParse({ resultado: 'ATENDEU', observacao: `${CHEIO}a` }))).toEqual({
      observacao: 'Use no máximo 2.000 letras',
    })
  })
})

describe('o encerramento e a devolução', () => {
  it('o encerramento pede o desfecho e a mensagem', () => {
    expect(erros(encerramentoSchema.safeParse({ desfecho: null, mensagem: '  ' }))).toEqual({
      desfecho: 'Escolha como o pedido terminou',
      mensagem: 'Escreva a mensagem do encerramento',
    })
  })

  it('o motivo da devolução é opcional, e vazio não vai no corpo', () => {
    expect(textoOpcional(devolucaoSchema.parse({ observacao: '  ' }).observacao)).toBeUndefined()
    expect(textoOpcional(devolucaoSchema.parse({ observacao: ' Férias ' }).observacao)).toBe('Férias')
  })
})

it('o limite das letras é o que o contrato diz nos três textos', () => {
  const limites = [...contrato.matchAll(/Até (\d+) caracteres, não vazio; os espaços das pontas saem/g)]
  expect(limites.length).toBeGreaterThanOrEqual(3)
  expect(new Set(limites.map(([, limite]) => Number(limite)))).toEqual(new Set([LETRAS_DO_TEXTO]))
})
