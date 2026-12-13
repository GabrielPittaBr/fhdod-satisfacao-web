import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { ErroDoFormulario } from '@/components/formulario'
import { mensagemDeErro } from '@/lib/api/erro'
import type { ContaDeDemonstracao } from '@/lib/api/tipos'
import { listaPorExtenso } from '@/lib/format'
import { O_QUE_O_PERFIL_FAZ, ROTULO_PERFIL } from '@/lib/rotulos'
import { cn } from '@/lib/utils'
import { buscarContasDeDemonstracao, entrarNaDemonstracao } from '../api'

/** Quem é a conta: o nome e, para quem enxerga só alguns setores, quais. */
function quemEntra({ nome, setores }: ContaDeDemonstracao) {
  if (setores.length === 0) return `Entra como ${nome}, com todos os setores`
  return `Entra como ${nome}, com ${listaPorExtenso(setores.map((s) => s.nome))}`
}

/**
 * A entrada sem senha da demonstração pública: um botão por perfil, com as contas que a API devolve. Nos
 * servidores sem a entrada ligada (o do hospital), a API responde 404 e nada aparece. Depois de entrar, quem leva
 * ao painel é a própria página de login, que sai de cena quando há sessão. No celular ela fica entre o título e o
 * formulário; no computador, a página de login a põe numa coluna ao lado (pelo `className`), como um aside.
 */
export function EntradaDeDemonstracao({ className }: { className?: string }) {
  const contas = useQuery({
    queryKey: ['auth', 'demonstracao'],
    queryFn: buscarContasDeDemonstracao,
    staleTime: Infinity,
    retry: false,
  })
  const entrada = useMutation({ mutationFn: entrarNaDemonstracao })

  if (!contas.data?.length) return null
  const ocupado = entrada.isPending || entrada.isSuccess

  return (
    <aside
      aria-labelledby="titulo-demonstracao"
      className={cn('mt-6 rounded-xl border bg-card p-4 sm:p-5 xl:p-4', className)}
    >
      <h2 id="titulo-demonstracao" className="text-lg font-bold">
        Testar sem senha
      </h2>
      <p className="mt-1 text-muted-foreground">
        Esta é uma demonstração, com dados inventados. Escolha um perfil para entrar no painel:
      </p>
      <ul className="mt-4 grid gap-2 xl:mt-3 xl:gap-1.5">
        {contas.data.map((conta) => {
          const esta = entrada.variables === conta.perfil && ocupado
          return (
            <li key={conta.perfil}>
              <button
                type="button"
                disabled={ocupado}
                aria-labelledby={`perfil-${conta.perfil}`}
                aria-describedby={`perfil-${conta.perfil}-descricao`}
                onClick={() => entrada.mutate(conta.perfil)}
                className={cn(
                  'block min-h-12 w-full rounded-lg border border-border bg-background px-4 py-3 text-left xl:py-2.5 transition-colors outline-none',
                  'hover:border-primary hover:bg-secondary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
                  'disabled:cursor-default disabled:opacity-60',
                  esta && 'border-primary bg-secondary disabled:opacity-100',
                )}
              >
                <span id={`perfil-${conta.perfil}`} className="block font-semibold text-primary">
                  {esta ? `Entrando como ${ROTULO_PERFIL[conta.perfil]}…` : ROTULO_PERFIL[conta.perfil]}
                </span>
                <span id={`perfil-${conta.perfil}-descricao`} className="mt-0.5 block text-sm">
                  {O_QUE_O_PERFIL_FAZ[conta.perfil]}
                  <span className="mt-0.5 block text-muted-foreground">{quemEntra(conta)}.</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {entrada.isError && (
        <div className="mt-3">
          <ErroDoFormulario mensagem={mensagemDeErro(entrada.error)} />
        </div>
      )}
      <p className="mt-4 text-sm text-muted-foreground xl:mt-3">
        Quer ver o lado do paciente?{' '}
        <Link to="/avaliar" className="font-medium text-primary underline underline-offset-4">
          Responda a pesquisa
        </Link>
        . O totem e a TV ficam nos links de Setores e de Telas de TV, no Super Admin.
      </p>
      {/* No computador o formulário fica ao lado, não abaixo: a frase só aparece com uma coluna. */}
      <p className="mt-5 -mb-1 border-t pt-4 text-sm text-muted-foreground xl:hidden">
        Tem uma conta? Entre com o e-mail e a senha abaixo.
      </p>
    </aside>
  )
}
