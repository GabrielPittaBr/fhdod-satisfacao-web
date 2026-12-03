import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FormularioDaTroca, FormularioDoPrimeiroAcesso } from './FormulariosDaSenha'

const EMAIL = 'renata@exemplo.com.br'
const nada = () => undefined

const desenhar = (formulario: ReactNode) =>
  renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}>{formulario}</QueryClientProvider>)

/** Cada campo do formulário: o nome e o autocomplete dele. */
function campos(html: string) {
  return [...html.matchAll(/<input\b[^>]*>/g)].map(([tag]) => ({
    nome: /\bname="([^"]*)"/.exec(tag)?.[1],
    autocomplete: /\bautoComplete="([^"]*)"/i.exec(tag)?.[1],
    escondido: /\shidden=""/.test(tag),
  }))
}

describe('o formulário do primeiro acesso', () => {
  const html = desenhar(<FormularioDoPrimeiroAcesso email={EMAIL} aoTrocar={nada} />)

  it('não tem o campo da senha atual: só a nova senha e a confirmação', () => {
    expect(campos(html).filter((campo) => !campo.escondido)).toEqual([
      { nome: 'novaSenha', autocomplete: 'new-password', escondido: false },
      { nome: 'confirmacao', autocomplete: 'new-password', escondido: false },
    ])
    expect(html).not.toContain('senhaAtual')
    expect(html).not.toContain('current-password')
    expect(html).toContain('>Nova senha</label>')
    expect(html).toContain('>Repita a nova senha</label>')
  })

  it('leva o e-mail escondido, para o gerenciador de senhas guardar a nova senha na conta certa', () => {
    expect(campos(html).filter((campo) => campo.escondido)).toEqual([
      { nome: 'usuario', autocomplete: 'username', escondido: true },
    ])
    expect(html).toContain(`value="${EMAIL}"`)
  })
})

describe('o formulário da troca pelo menu', () => {
  const html = desenhar(<FormularioDaTroca email={EMAIL} aoTrocar={nada} />)

  it('continua com a senha atual, antes da nova senha e da confirmação', () => {
    expect(campos(html).filter((campo) => !campo.escondido)).toEqual([
      { nome: 'senhaAtual', autocomplete: 'current-password', escondido: false },
      { nome: 'novaSenha', autocomplete: 'new-password', escondido: false },
      { nome: 'confirmacao', autocomplete: 'new-password', escondido: false },
    ])
    expect(html).toContain('>Senha atual</label>')
  })
})

describe('os dois formulários', () => {
  it('mostram a ação de cada página embaixo do "Salvar nova senha"', () => {
    const html = desenhar(
      <FormularioDoPrimeiroAcesso email={EMAIL} aoTrocar={nada}>
        <button type="button">Sair</button>
      </FormularioDoPrimeiroAcesso>,
    )
    expect(html.indexOf('Salvar nova senha')).toBeLessThan(html.indexOf('>Sair<'))
  })
})
