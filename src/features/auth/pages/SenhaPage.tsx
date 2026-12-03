import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import logo from '@/assets/logo.png'
import { Button } from '@/components/ui/button'
import { useSessao } from '@/stores/sessao'
import { sair } from '../api'
import { FormularioDaTroca, FormularioDoPrimeiroAcesso } from '../components/FormulariosDaSenha'

/**
 * /painel/senha: troca de senha. Obrigatória no primeiro acesso, com a senha provisória, e aí só com a nova senha:
 * a provisória a pessoa acabou de digitar no login.
 */
export default function SenhaPage() {
  const navegar = useNavigate()
  // A página fica como abriu. Depois da troca, o /auth/me novo chega sem o trocarSenha antes de ela sair, e a
  // tela não pode virar a troca pelo menu, com a senha atual, no meio do caminho.
  const [primeiroAcesso] = useState(() => useSessao.getState().sessao?.usuario.trocarSenha ?? false)
  const email = useSessao((s) => s.sessao?.usuario.email ?? '')
  const irAoPainel = () => navegar('/painel', { replace: true })
  const titulo = primeiroAcesso ? 'Crie a sua senha' : 'Trocar senha'

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <title>{`${titulo} | FHDOD`}</title>
      <img
        src={logo}
        alt="FHDOD, Fundação Hospitalar Dr. Oswaldo Diesel"
        width={450}
        height={150}
        className="h-12 w-auto self-start"
      />
      <h1 className="mt-8 text-2xl font-bold">{titulo}</h1>
      <p className="mt-1 text-muted-foreground">
        {primeiroAcesso
          ? 'Você entrou com uma senha provisória. Antes de continuar, escolha uma senha que só você saiba.'
          : 'Depois da troca, os outros aparelhos em que você entrou pedem a senha de novo.'}
      </p>

      {primeiroAcesso ? (
        <FormularioDoPrimeiroAcesso email={email} aoTrocar={irAoPainel}>
          <Button type="button" variant="ghost" onClick={() => void sair().then(() => navegar('/login'))}>
            Sair
          </Button>
        </FormularioDoPrimeiroAcesso>
      ) : (
        <FormularioDaTroca email={email} aoTrocar={irAoPainel}>
          <Button asChild variant="ghost">
            <Link to="/painel">Voltar ao painel</Link>
          </Button>
        </FormularioDaTroca>
      )}
    </main>
  )
}
