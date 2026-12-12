// Os dois formulários de /painel/senha. O do primeiro acesso pede só a nova senha: a pessoa acabou de digitar a
// provisória no login, e a API aceita a troca sem ela enquanto a conta está com a senha provisória. O da troca
// pelo menu continua pedindo a senha atual.
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import type { FormEventHandler, ReactNode } from 'react'
import {
  useForm,
  type FieldError,
  type FieldValues,
  type UseFormRegisterReturn,
  type UseFormReturn,
} from 'react-hook-form'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Button } from '@/components/ui/button'
import { aplicarErroDaApi } from '@/lib/salvar'
import { trocarSenha } from '../api'
import {
  senhaDoPrimeiroAcessoSchema,
  senhaSchema,
  type CorpoDaTroca,
  type DadosSenha,
  type DadosSenhaDoPrimeiroAcesso,
} from '../schemas'

interface PropsDoFormulario {
  /** O e-mail de quem troca, para o gerenciador de senhas guardar a nova senha na conta certa. */
  email: string
  aoTrocar: () => void
  /** A ação embaixo do "Salvar nova senha": "Sair" no primeiro acesso, "Voltar ao painel" na troca pelo menu. */
  children?: ReactNode
}

/** Primeiro acesso: só "Nova senha" e "Repita a nova senha", e o envio vai sem `senhaAtual`. */
export function FormularioDoPrimeiroAcesso({ email, aoTrocar, children }: PropsDoFormulario) {
  const form = useForm<DadosSenhaDoPrimeiroAcesso, unknown, CorpoDaTroca>({
    resolver: zodResolver(senhaDoPrimeiroAcessoSchema),
    defaultValues: { novaSenha: '', confirmacao: '' },
  })
  const troca = useTroca(form, aoTrocar)
  return (
    <Formulario
      email={email}
      erro={form.formState.errors.root?.message}
      enviando={troca.isPending}
      aoEnviar={form.handleSubmit((corpo) => troca.mutate(corpo))}
      acao={children}
    >
      <CamposDaNovaSenha
        novaSenha={form.register('novaSenha')}
        confirmacao={form.register('confirmacao')}
        erros={form.formState.errors}
      />
    </Formulario>
  )
}

/** Troca pelo menu "Trocar senha": com a senha atual, para quem achar um painel aberto não trocar a senha de outro. */
export function FormularioDaTroca({ email, aoTrocar, children }: PropsDoFormulario) {
  const form = useForm<DadosSenha, unknown, CorpoDaTroca>({
    resolver: zodResolver(senhaSchema),
    defaultValues: { senhaAtual: '', novaSenha: '', confirmacao: '' },
  })
  const troca = useTroca(form, aoTrocar)
  return (
    <Formulario
      email={email}
      erro={form.formState.errors.root?.message}
      enviando={troca.isPending}
      aoEnviar={form.handleSubmit((corpo) => troca.mutate(corpo))}
      acao={children}
    >
      <CampoTexto
        rotulo="Senha atual"
        type="password"
        autoComplete="current-password"
        erro={form.formState.errors.senhaAtual?.message}
        {...form.register('senhaAtual')}
      />
      <CamposDaNovaSenha
        novaSenha={form.register('novaSenha')}
        confirmacao={form.register('confirmacao')}
        erros={form.formState.errors}
      />
    </Formulario>
  )
}

/** Os erros da API por campo voltam ao campo: "A nova senha precisa ser diferente da provisória." em "Nova senha". */
function useTroca<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'getValues' | 'setError'>,
  aoTrocar: () => void,
) {
  return useMutation({
    mutationFn: trocarSenha,
    onSuccess: aoTrocar,
    onError: (erro) => aplicarErroDaApi(form, erro),
  })
}

/** O e-mail escondido: sem ele, o gerenciador de senhas não sabe de qual conta é a senha nova. */
export function EmailParaOGerenciador({ email }: { email: string }) {
  return <input type="email" name="usuario" autoComplete="username" value={email} readOnly hidden />
}

function Formulario({
  email,
  erro,
  enviando,
  aoEnviar,
  acao,
  children,
}: {
  email: string
  erro?: string
  enviando: boolean
  aoEnviar: FormEventHandler<HTMLFormElement>
  acao: ReactNode
  children: ReactNode
}) {
  return (
    <form noValidate className="mt-6 grid gap-4" onSubmit={aoEnviar}>
      <EmailParaOGerenciador email={email} />
      {children}
      <ErroDoFormulario mensagem={erro} />
      <Button type="submit" size="lg" disabled={enviando}>
        {enviando ? 'Salvando…' : 'Salvar nova senha'}
      </Button>
      {acao}
    </form>
  )
}

/**
 * "Nova senha" e "Repita a nova senha", com o `new-password`: o gerenciador de senhas oferece uma senha nova.
 * Os mesmos nos dois formulários e na criação da senha pelo convite (/convite).
 */
export function CamposDaNovaSenha({
  novaSenha,
  confirmacao,
  erros,
}: {
  novaSenha: UseFormRegisterReturn<'novaSenha'>
  confirmacao: UseFormRegisterReturn<'confirmacao'>
  erros: { novaSenha?: FieldError; confirmacao?: FieldError }
}) {
  return (
    <>
      <CampoTexto
        rotulo="Nova senha"
        type="password"
        autoComplete="new-password"
        dica="Pelo menos 10 caracteres, com letras e números."
        erro={erros.novaSenha?.message}
        {...novaSenha}
      />
      <CampoTexto
        rotulo="Repita a nova senha"
        type="password"
        autoComplete="new-password"
        erro={erros.confirmacao?.message}
        {...confirmacao}
      />
    </>
  )
}
