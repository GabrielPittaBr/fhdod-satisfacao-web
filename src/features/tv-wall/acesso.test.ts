import { describe, expect, it } from 'vitest'
import {
  CHAVE_DO_ACESSO,
  digitarOutroCodigo,
  esquecerAcesso,
  guardarAcesso,
  lerAcessoGuardado,
  tokenDaTela,
  type Armazenamento,
} from './acesso'

// token de mentira, só para o teste
const TOKEN = 'Qm3v8Yd0hT2rN6kLp1sWc9zXa4bE7fGj5uI0oR2yT8w'

/** Um `localStorage` de mentira, que também conta o que foi gravado. */
function armazenamentoFalso() {
  const dados = new Map<string, string>()
  const falso: Armazenamento & { dados: Map<string, string> } = {
    dados,
    getItem: (chave) => dados.get(chave) ?? null,
    setItem: (chave, valor) => void dados.set(chave, valor),
    removeItem: (chave) => void dados.delete(chave),
  }
  return falso
}

/** O navegador que não deixa usar o `localStorage`: cada chamada lança o erro. */
const bloqueado: Armazenamento = {
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('QuotaExceededError')
  },
  removeItem: () => {
    throw new Error('SecurityError')
  },
}

describe('o acesso guardado da TV', () => {
  it('guarda o token numa chave só e o lê de volta, como a TV faz ao recarregar', () => {
    const armazenamento = armazenamentoFalso()
    expect(guardarAcesso(TOKEN, armazenamento)).toBe(true)
    expect([...armazenamento.dados.keys()]).toEqual([CHAVE_DO_ACESSO])
    expect(lerAcessoGuardado(armazenamento)).toBe(TOKEN)
  })

  it('sem nada guardado, a TV mostra a tela do código', () => {
    expect(lerAcessoGuardado(armazenamentoFalso())).toBeNull()
    expect(lerAcessoGuardado(null)).toBeNull()
  })

  it('"Digitar outro código" esquece o acesso', () => {
    const armazenamento = armazenamentoFalso()
    guardarAcesso(TOKEN, armazenamento)
    esquecerAcesso(armazenamento)
    expect(lerAcessoGuardado(armazenamento)).toBeNull()
    expect(armazenamento.dados.size).toBe(0)
  })

  it('a ativação nova toma o lugar da anterior', () => {
    const armazenamento = armazenamentoFalso()
    guardarAcesso('token-antigo', armazenamento)
    guardarAcesso(TOKEN, armazenamento)
    expect(lerAcessoGuardado(armazenamento)).toBe(TOKEN)
  })

  it('o navegador que não deixa gravar não quebra a TV: ela segue com o token só na memória', () => {
    expect(guardarAcesso(TOKEN, bloqueado)).toBe(false)
    expect(guardarAcesso(TOKEN, null)).toBe(false)
    expect(lerAcessoGuardado(bloqueado)).toBeNull()
    expect(() => esquecerAcesso(bloqueado)).not.toThrow()
  })
})

describe('qual token a TV usa', () => {
  it('o link /tv#<token> vale mais que o acesso guardado', () => {
    expect(tokenDaTela('token-do-link', TOKEN)).toBe('token-do-link')
  })

  it('sem link, vale o acesso guardado; sem nenhum dos dois, a tela do código', () => {
    expect(tokenDaTela('', TOKEN)).toBe(TOKEN)
    expect(tokenDaTela('', null)).toBe('')
  })
})

describe('"Digitar outro código"', () => {
  it('esquece o acesso guardado, e o endereço continua /tv', () => {
    const armazenamento = armazenamentoFalso()
    guardarAcesso(TOKEN, armazenamento)
    expect(digitarOutroCodigo('', armazenamento)).toEqual({ tirarOLinkDoEndereco: false })
    expect(lerAcessoGuardado(armazenamento)).toBeNull()
  })

  it('aberta pelo link, a TV tira o token do endereço, senão a tela do código não abriria', () => {
    const armazenamento = armazenamentoFalso()
    expect(digitarOutroCodigo('token-do-link', armazenamento)).toEqual({ tirarOLinkDoEndereco: true })
  })
})
