import { describe, expect, it } from 'vitest'
import { avisoDoCodigoPendente, codigoEmGrupos, instrucoesDaTv, podeGerarCodigo } from './instrucoes'

// código de mentira, só para o teste; 21:40 em UTC são 18:40 em Brasília
const DADOS = {
  nome: 'Recepção principal',
  endereco: 'fhdod.org.br/tv',
  codigoDeAcesso: '048213',
  expiraEm: '2026-11-24T21:40:00.000Z',
}

describe('o código na janela', () => {
  it('aparece em dois grupos de três, com os zeros da esquerda', () => {
    expect(codigoEmGrupos('048213')).toBe('048 213')
    expect(codigoEmGrupos('000001')).toBe('000 001')
  })
})

describe('"Copiar instruções"', () => {
  it('é o texto pronto para quem instala a TV, com o endereço, o código e o prazo de Brasília', () => {
    expect(instrucoesDaTv(DADOS)).toBe(
      [
        'Como colocar a TV no ar (tela "Recepção principal"):',
        '',
        '1. No navegador da TV, abra o endereço fhdod.org.br/tv',
        '2. Digite o código 048 213 com o controle remoto.',
        '',
        'O código vale até 18:40 (horário de Brasília) e só funciona uma vez. No sexto número, a TV entra no ar sozinha e não pede o código de novo. Se ele vencer, peça outro.',
      ].join('\n'),
    )
  })

  it('não leva o link com o token nem o https://', () => {
    const texto = instrucoesDaTv(DADOS)
    expect(texto).not.toContain('#')
    expect(texto).not.toContain('https://')
  })
})

describe('o código pendente na lista', () => {
  const agora = new Date('2026-11-24T21:00:00.000Z')

  it('mostra até que horas o código vale, no horário de Brasília', () => {
    expect(avisoDoCodigoPendente({ ativa: true, codigoExpiraEm: DADOS.expiraEm }, agora)).toBe(
      'Código gerado, vale até 18:40',
    )
  })

  it('some quando a TV entra (a API manda null), quando o prazo passa ou com a tela desativada', () => {
    expect(avisoDoCodigoPendente({ ativa: true, codigoExpiraEm: null }, agora)).toBeNull()
    expect(
      avisoDoCodigoPendente({ ativa: true, codigoExpiraEm: DADOS.expiraEm }, new Date(DADOS.expiraEm)),
    ).toBeNull()
    expect(avisoDoCodigoPendente({ ativa: false, codigoExpiraEm: DADOS.expiraEm }, agora)).toBeNull()
  })

  it('"Gerar código" só nas telas ativas', () => {
    expect(podeGerarCodigo({ ativa: true })).toBe(true)
    expect(podeGerarCodigo({ ativa: false })).toBe(false)
  })
})
