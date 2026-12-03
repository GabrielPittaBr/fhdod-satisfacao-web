import { zodResolver } from '@hookform/resolvers/zod'
import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { senhaDoPrimeiroAcessoSchema, senhaSchema } from './schemas'

const NOVA = 'senha-nova-de-teste-2'

/** As mensagens de erro de cada campo, como o formulário mostra embaixo de cada um. */
function errosPorCampo(schema: z.ZodType, dados: unknown) {
  const resultado = schema.safeParse(dados)
  if (resultado.success) return {}
  return Object.fromEntries(resultado.error.issues.map((erro) => [erro.path.join('.'), erro.message]))
}

describe('a troca no primeiro acesso, com a senha provisória', () => {
  it('sai como o corpo da troca, só com a nova senha: sem a senhaAtual e sem a confirmação', () => {
    expect(senhaDoPrimeiroAcessoSchema.parse({ novaSenha: NOVA, confirmacao: NOVA })).toStrictEqual({
      novaSenha: NOVA,
    })
  })

  it('não deixa passar uma senhaAtual que venha junto', () => {
    const dados = { senhaAtual: 'provisoria-1', novaSenha: NOVA, confirmacao: NOVA }
    expect(senhaDoPrimeiroAcessoSchema.parse(dados)).not.toHaveProperty('senhaAtual')
  })

  it('o formulário recebe do resolver o corpo pronto para o envio', async () => {
    const resolver = zodResolver(senhaDoPrimeiroAcessoSchema)
    const resultado = await resolver({ novaSenha: NOVA, confirmacao: NOVA }, undefined, {
      fields: {},
      shouldUseNativeValidation: false,
    })
    expect(resultado).toStrictEqual({ values: { novaSenha: NOVA }, errors: {} })
  })

  it('a nova senha segue a mesma regra da troca pelo menu', () => {
    expect(
      errosPorCampo(senhaDoPrimeiroAcessoSchema, { novaSenha: 'curta1', confirmacao: 'curta1' }),
    ).toEqual({
      novaSenha: 'Use pelo menos 10 caracteres',
    })
    expect(
      errosPorCampo(senhaDoPrimeiroAcessoSchema, {
        novaSenha: 'sem-numero-aqui',
        confirmacao: 'sem-numero-aqui',
      }),
    ).toEqual({
      novaSenha: 'Inclua pelo menos um número',
    })
  })

  it('a confirmação diferente fica no campo da confirmação', () => {
    expect(
      errosPorCampo(senhaDoPrimeiroAcessoSchema, { novaSenha: NOVA, confirmacao: 'outra-senha-3' }),
    ).toEqual({
      confirmacao: 'A confirmação precisa ser igual à nova senha',
    })
  })
})

describe('a troca pelo menu "Trocar senha"', () => {
  it('sai como o corpo da troca, com a senha atual e sem a confirmação', () => {
    expect(
      senhaSchema.parse({ senhaAtual: 'senha-atual-1', novaSenha: NOVA, confirmacao: NOVA }),
    ).toStrictEqual({
      senhaAtual: 'senha-atual-1',
      novaSenha: NOVA,
    })
  })

  it('continua pedindo a senha atual', () => {
    expect(errosPorCampo(senhaSchema, { senhaAtual: '', novaSenha: NOVA, confirmacao: NOVA })).toEqual({
      senhaAtual: 'Digite a senha atual',
    })
  })

  it('a nova senha igual à atual fica no campo da nova senha', () => {
    expect(errosPorCampo(senhaSchema, { senhaAtual: NOVA, novaSenha: NOVA, confirmacao: NOVA })).toEqual({
      novaSenha: 'A nova senha precisa ser diferente da atual',
    })
  })
})
