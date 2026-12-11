import { describe, expect, it } from 'vitest'
import { mensagemDoConvite, primeiroNome } from './convite'

const agora = new Date('2026-12-11T12:00:00Z')
const dados = {
  nome: 'Ana Souza',
  quemConvida: 'Carlos Lima',
  link: 'https://fhdod.org.br/convite#aBc-123_x',
  // 21:40 em UTC são 18:40 em Brasília
  validoAte: '2026-12-13T21:40:00.000Z',
}

describe('mensagemDoConvite', () => {
  it('é o texto do ticket, com o primeiro nome, quem convida, o link sozinho na linha e o prazo de Brasília', () => {
    expect(mensagemDoConvite(dados, agora)).toBe(
      [
        'Olá, Ana! Aqui é Carlos Lima, da FHDOD.',
        '',
        'Seu acesso ao painel da pesquisa de satisfação está pronto. Abra o link, digite o código que eu vou te passar e crie a sua senha:',
        '',
        'https://fhdod.org.br/convite#aBc-123_x',
        '',
        'O link vale até 13/12 às 18:40 e só funciona uma vez. Não encaminhe esta mensagem.',
      ].join('\n'),
    )
  })

  it('tem um link só', () => {
    expect(mensagemDoConvite(dados, agora).match(/https?:\/\//g)).toHaveLength(1)
  })

  it('não leva o código, o e-mail, o perfil nem os setores, que nem chegam a ela', () => {
    const texto = mensagemDoConvite({ ...dados, ...{ codigo: '123456', email: 'ana@fhdod.org.br' } }, agora)
    expect(texto).not.toContain('123456')
    expect(texto).not.toContain('@')
  })

  it('põe o ano no prazo quando ele não é o de agora', () => {
    const texto = mensagemDoConvite(
      { ...dados, validoAte: '2027-01-02T12:00:00.000Z' },
      new Date('2026-12-31T12:00:00Z'),
    )
    expect(texto).toContain('O link vale até 02/01/2027 às 09:00')
  })

  it('sem nome, cumprimenta sem a vírgula', () => {
    expect(mensagemDoConvite({ ...dados, nome: '  ' }, agora)).toMatch(/^Olá! Aqui é Carlos Lima, da FHDOD\./)
  })
})

describe('primeiroNome', () => {
  it('pega o primeiro nome, sem os espaços em volta', () => {
    expect(primeiroNome('  Ana   Souza Lima ')).toBe('Ana')
    expect(primeiroNome('Ana')).toBe('Ana')
  })
})
