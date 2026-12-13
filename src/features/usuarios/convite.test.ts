import { describe, expect, it } from 'vitest'
import type { Usuario } from '@/lib/api/tipos'
import {
  linkDoEmail,
  linkDoWhatsApp,
  mensagemDoConvite,
  podeGerarConvite,
  primeiroNome,
  seloDaSenha,
} from './convite'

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

describe('linkDoWhatsApp e linkDoEmail', () => {
  const texto = mensagemDoConvite(dados, agora)

  it('o WhatsApp recebe a mensagem inteira, com o # do link e as quebras de linha', () => {
    const link = new URL(linkDoWhatsApp(texto))
    expect(link.origin).toBe('https://wa.me')
    expect(link.hash).toBe('')
    expect(link.searchParams.get('text')).toBe(texto)
  })

  it('o e-mail sai sem destinatário, com o assunto e a mensagem inteira no corpo', () => {
    const link = linkDoEmail(texto)
    expect(link).toMatch(/^mailto:\?subject=/)
    expect(link).not.toContain('#')
    expect(decodeURIComponent(/body=(.*)$/.exec(link)![1])).toBe(texto)
  })
})

describe('primeiroNome', () => {
  it('pega o primeiro nome, sem os espaços em volta', () => {
    expect(primeiroNome('  Ana   Souza Lima ')).toBe('Ana')
    expect(primeiroNome('Ana')).toBe('Ana')
  })
})

const ANA: Usuario = {
  id: 7,
  nome: 'Ana Souza',
  email: 'ana@exemplo.com.br',
  perfil: 'GESTOR',
  ativo: true,
  trocarSenha: true,
  setorIds: [],
  ultimoLoginEm: null,
  convite: { situacao: 'PENDENTE', expiraEm: '2026-12-13T21:40:00.000Z' },
}

describe('seloDaSenha', () => {
  it('o convite pendente diz até quando vale, no horário de Brasília', () => {
    expect(seloDaSenha(ANA, agora)).toEqual({
      texto: 'Convite pendente, vale até 13/12 às 18:40',
      aviso: false,
    })
  })

  it('o vencido e o bloqueado ganham o selo de aviso', () => {
    const vencido = { ...ANA, convite: { ...ANA.convite!, situacao: 'VENCIDO' as const } }
    const bloqueado = { ...ANA, convite: { ...ANA.convite!, situacao: 'BLOQUEADO' as const } }
    expect(seloDaSenha(vencido, agora)).toEqual({ texto: 'Convite vencido', aviso: true })
    expect(seloDaSenha(bloqueado, agora)).toEqual({
      texto: 'Convite bloqueado por códigos errados',
      aviso: true,
    })
  })

  it('sem convite e com a troca obrigatória, está com a senha provisória', () => {
    expect(seloDaSenha({ ...ANA, convite: null }, agora)).toEqual({
      texto: 'Com senha provisória',
      aviso: false,
    })
  })

  it('quem já criou a senha e a conta desativada ficam sem selo', () => {
    expect(seloDaSenha({ ...ANA, trocarSenha: false, convite: null }, agora)).toBeNull()
    expect(seloDaSenha({ ...ANA, ativo: false, convite: null }, agora)).toBeNull()
  })
})

describe('podeGerarConvite', () => {
  it('só para a conta ativa que ainda não criou a senha', () => {
    expect(podeGerarConvite(ANA)).toBe(true)
    expect(podeGerarConvite({ ...ANA, convite: null })).toBe(true)
    expect(podeGerarConvite({ ...ANA, trocarSenha: false, convite: null })).toBe(false)
    expect(podeGerarConvite({ ...ANA, ativo: false })).toBe(false)
  })
})
