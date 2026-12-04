import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router'
import logo from '@/assets/logo.png'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { MenuAcessibilidade } from '@/components/MenuAcessibilidade'
import { aplicarErroDaApi } from '@/lib/salvar'
import { Button } from '@/components/ui/button'
import { useSessao } from '@/stores/sessao'
import { entrar } from '../api'
import { EntradaDeDemonstracao } from '../components/EntradaDeDemonstracao'
import { loginSchema, type DadosLogin } from '../schemas'

/** /login: entrada do painel da gestão. */
export default function LoginPage() {
  const navegar = useNavigate()
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/painel'
  const logado = useSessao((s) => s.sessao !== null)
  const form = useForm<DadosLogin>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', senha: '' },
  })

  const login = useMutation({
    mutationFn: (dados: DadosLogin) => entrar(dados.email, dados.senha),
    onSuccess: () => navegar(destino, { replace: true }),
    onError: (erro) => aplicarErroDaApi(form, erro),
  })

  if (logado && !login.isSuccess) return <Navigate to={destino} replace />

  return (
    /*
     * No celular, uma coluna: o topo, a demonstração (quando a API a oferece) e o formulário. Do xl em diante, três
     * colunas: o login fica na do meio, centralizado na tela como no servidor do hospital, e a demonstração vira
     * uma coluna ao lado. As linhas 1fr de cima e de baixo absorvem a altura da demonstração, para ela não afastar
     * o topo do formulário.
     */
    <main
      className={
        'mx-auto grid min-h-dvh w-full max-w-md content-center px-5 py-10 xl:py-6 ' +
        'xl:max-w-none xl:grid-cols-[1fr_minmax(0,28rem)_1fr] xl:grid-rows-[1fr_auto_auto_1fr] xl:content-stretch xl:gap-x-10'
      }
    >
      <title>Entrar no painel | FHDOD</title>
      <div className="xl:col-start-2 xl:row-start-2">
        <div className="@container flex items-center justify-between gap-4">
          <img
            src={logo}
            alt="FHDOD, Fundação Hospitalar Dr. Oswaldo Diesel"
            width={450}
            height={150}
            className="h-12 w-auto"
          />
          <MenuAcessibilidade rotulo="se-couber" className="-mr-2.5" />
        </div>
        <h1 className="mt-8 text-2xl font-bold">Painel da pesquisa de satisfação</h1>
        <p className="mt-1 text-muted-foreground">
          Entre com o e-mail e a senha que o hospital criou para você.
        </p>
      </div>

      <EntradaDeDemonstracao className="xl:col-start-3 xl:row-span-full xl:mt-0 xl:max-w-md xl:self-center" />

      <form
        noValidate
        className="mt-6 grid gap-4 xl:col-start-2 xl:row-start-3"
        onSubmit={form.handleSubmit((dados) => login.mutate(dados))}
      >
        <CampoTexto
          rotulo="E-mail"
          type="email"
          autoComplete="username"
          spellCheck={false}
          erro={form.formState.errors.email?.message}
          {...form.register('email')}
        />
        <CampoTexto
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          erro={form.formState.errors.senha?.message}
          {...form.register('senha')}
        />
        <ErroDoFormulario mensagem={form.formState.errors.root?.message} />
        <Button type="submit" size="lg" disabled={login.isPending}>
          {login.isPending ? 'Entrando…' : 'Entrar no painel'}
        </Button>
      </form>
    </main>
  )
}
