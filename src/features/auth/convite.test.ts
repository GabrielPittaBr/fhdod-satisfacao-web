import { describe, expect, it } from 'vitest'
import { ErroApi } from '@/lib/api/erro'
import { codigoCompleto, codigoDigitado, erroDoConvite, tokenDoConvite } from './convite'

describe('codigoDigitado', () => {
  it('aceita colar com espaço, hífen ou espaços em volta', () => {
    expect(codigoDigitado('123 456')).toBe('123456')
    expect(codigoDigitado('123-456')).toBe('123456')
    expect(codigoDigitado(' 123456 \n')).toBe('123456')
  })

  it('guarda só os números, até 6', () => {
    expect(codigoDigitado('Código: 123456.')).toBe('123456')
    expect(codigoDigitado('1234567')).toBe('123456')
    expect(codigoDigitado('12a')).toBe('12')
  })
})

describe('codigoCompleto', () => {
  it('só com os 6 números', () => {
    expect(codigoCompleto('123456')).toBe(true)
    expect(codigoCompleto('12345')).toBe(false)
    expect(codigoCompleto('')).toBe(false)
    expect(codigoCompleto('1234567')).toBe(false)
  })
})

describe('tokenDoConvite', () => {
  it('é o que vem depois do #', () => {
    expect(tokenDoConvite('#aBc-123_x')).toBe('aBc-123_x')
  })

  it('fica vazio quando o link veio sem o token', () => {
    expect(tokenDoConvite('')).toBe('')
    expect(tokenDoConvite('#')).toBe('')
  })
})

describe('erroDoConvite', () => {
  const agora = new Date('2026-12-13T21:00:00Z')
  const expiraEm = '2026-12-13T21:40:00.000Z'
  const codigoErrado = new ErroApi(400, 'VALIDACAO', 'Dados inválidos.', [
    { campo: 'codigoDeAcesso', mensagem: 'Código incorreto. Restam 3 tentativas.' },
  ])
  const naoVale = new ErroApi(404, 'NAO_ENCONTRADO', 'Este convite não vale mais. Peça outro a quem enviou.')
  const limite = new ErroApi(429, 'LIMITE_ATINGIDO', 'Muitas tentativas. Espere 15 minutos e tente de novo.')

  it('o código errado vai para o campo, com as tentativas que restam', () => {
    expect(erroDoConvite(codigoErrado, { etapa: 'codigo' })).toEqual({
      onde: 'campo',
      mensagem: 'Código incorreto. Restam 3 tentativas.',
    })
  })

  it('o convite que não vale troca o formulário pelo aviso, com a mensagem da API', () => {
    expect(erroDoConvite(naoVale, { etapa: 'codigo' })).toEqual({
      onde: 'fim',
      titulo: 'Este convite não vale mais',
      mensagem: 'Este convite não vale mais. Peça outro a quem enviou.',
    })
    expect(erroDoConvite(naoVale, { etapa: 'senha', expiraEm, agora })).toMatchObject({
      titulo: 'Este convite não vale mais',
    })
  })

  it('o convite que venceu entre o código e a senha ganha a explicação, com o prazo de Brasília', () => {
    expect(
      erroDoConvite(naoVale, { etapa: 'senha', expiraEm, agora: new Date('2026-12-13T21:41:00Z') }),
    ).toEqual({
      onde: 'fim',
      titulo: 'O convite venceu',
      mensagem:
        'Ele valia até 13/12 às 18:40, e o prazo passou enquanto você criava a senha. Peça outro convite a quem enviou.',
    })
  })

  it('o limite de tentativas, a falta de internet e a API fora do ar deixam tentar de novo', () => {
    expect(erroDoConvite(limite, { etapa: 'codigo' })).toEqual({
      onde: 'geral',
      mensagem: 'Muitas tentativas. Espere 15 minutos e tente de novo.',
    })
    expect(erroDoConvite(new ErroApi(0, 'SEM_CONEXAO', 'Sem conexão.'), { etapa: 'senha' })).toEqual({
      onde: 'geral',
      mensagem: 'Sem conexão. Confira a internet e tente de novo.',
    })
    expect(erroDoConvite(new ErroApi(500, 'ERRO_INTERNO', 'Erro interno.'), { etapa: 'codigo' })).toEqual({
      onde: 'geral',
      mensagem: 'Não deu para continuar agora. Tente de novo em alguns minutos.',
    })
  })

  it('no passo da senha, o erro do código não tem campo e vira aviso', () => {
    expect(erroDoConvite(codigoErrado, { etapa: 'senha', expiraEm, agora })).toEqual({
      onde: 'geral',
      mensagem: 'Código incorreto. Restam 3 tentativas.',
    })
  })
})
