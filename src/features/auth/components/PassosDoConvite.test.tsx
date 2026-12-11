import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import ConvitePage from '../pages/ConvitePage'
import { AvisoDoConvite, EtapaDaSenha, EtapaDoCodigo } from './PassosDoConvite'

const nada = () => undefined
// token e código de mentira, só para o teste
const TOKEN = 'tokendeteste123'
const CONFERIDO = { nome: 'Ana Souza', email: 'ana@exemplo.com.br', expiraEm: '2026-12-13T21:40:00.000Z' }

const desenhar = (tela: ReactNode, endereco = '/convite') =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[endereco]}>{tela}</MemoryRouter>
    </QueryClientProvider>,
  )

/** Cada campo do formulário: o nome e os atributos que importam no celular e no gerenciador de senhas. */
function campos(html: string) {
  return [...html.matchAll(/<input\b[^>]*>/g)].map(([tag]) => ({
    nome: /\bname="([^"]*)"/.exec(tag)?.[1],
    autocomplete: /\bautoComplete="([^"]*)"/i.exec(tag)?.[1],
    teclado: /\binputMode="([^"]*)"/i.exec(tag)?.[1],
    escondido: /\shidden=""/.test(tag),
  }))
}

const LINK_DO_LOGIN = /<a[^>]*href="\/login"[^>]*>Já criei a minha senha<\/a>/

describe('a página do convite', () => {
  it('sem o token, diz que o link chegou incompleto e pede o link inteiro', () => {
    const html = desenhar(<ConvitePage />, '/convite')
    expect(html).toContain('O link chegou incompleto')
    expect(html).toContain('copie o link inteiro')
    expect(html).not.toContain('<form')
    expect(html).toMatch(LINK_DO_LOGIN)
  })

  it('com o token, abre no passo do código', () => {
    const html = desenhar(<ConvitePage />, `/convite#${TOKEN}`)
    expect(html).toContain('Crie a sua senha do painel')
    expect(html).toContain('>Código</label>')
  })
})

describe('o passo do código', () => {
  const html = desenhar(<EtapaDoCodigo token={TOKEN} aoConferir={nada} aoAcabar={nada} />)

  it('é um campo só, com o teclado de números e o preenchimento do código que chega por mensagem', () => {
    expect(campos(html)).toEqual([
      { nome: 'codigo', autocomplete: 'one-time-code', teclado: 'numeric', escondido: false },
    ])
  })

  it('não mostra o token, e tem o "Já criei a minha senha"', () => {
    expect(html).not.toContain(TOKEN)
    expect(html).toMatch(LINK_DO_LOGIN)
  })
})

describe('o passo da senha', () => {
  const html = desenhar(
    <EtapaDaSenha token={TOKEN} codigo="048213" conferido={CONFERIDO} aoEntrar={nada} aoAcabar={nada} />,
  )

  it('cumprimenta pelo primeiro nome e mostra o e-mail que será o login', () => {
    expect(html).toContain('Olá, Ana')
    expect(html).toContain('ana@exemplo.com.br')
  })

  it('tem os campos do primeiro acesso e o e-mail escondido para o gerenciador de senhas', () => {
    expect(campos(html)).toEqual([
      { nome: 'usuario', autocomplete: 'username', teclado: undefined, escondido: true },
      { nome: 'novaSenha', autocomplete: 'new-password', teclado: undefined, escondido: false },
      { nome: 'confirmacao', autocomplete: 'new-password', teclado: undefined, escondido: false },
    ])
    expect(html).toContain('Criar senha e entrar')
  })

  it('não mostra o token nem o código, e tem o "Já criei a minha senha"', () => {
    expect(html).not.toContain(TOKEN)
    expect(html).not.toContain('048213')
    expect(html).toMatch(LINK_DO_LOGIN)
  })
})

describe('o aviso do convite que não serve mais', () => {
  it('troca o formulário pelo aviso, com o que fazer e o "Já criei a minha senha"', () => {
    const html = desenhar(
      <AvisoDoConvite
        titulo="Este convite não vale mais"
        mensagem="Este convite não vale mais. Peça outro a quem enviou."
        focar
      />,
    )
    expect(html).toContain('<h1')
    expect(html).toContain('Peça outro a quem enviou.')
    expect(html).not.toContain('<form')
    expect(html).toMatch(LINK_DO_LOGIN)
  })
})
