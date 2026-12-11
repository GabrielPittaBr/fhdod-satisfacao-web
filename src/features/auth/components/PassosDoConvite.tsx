// Os passos da página /convite (ticket 29): o código, a senha e os avisos de quando o convite não serve. Cada
// passo tem o próprio título; quando a página muda de passo, o foco vai para ele, e o leitor de tela anuncia a
// mudança. O token, o código e a senha vivem só no estado da página: nada vai para o navegador nem para o console.
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Button } from '@/components/ui/button'
import type { ConviteConferido } from '@/lib/api/tipos'
import { diaEHoraDeBrasilia } from '@/lib/format'
import { aplicarErroDaApi } from '@/lib/salvar'
import { aceitarConvite, conferirConvite } from '../api'
import {
  codigoCompleto,
  codigoDigitado,
  DIGITOS_DO_CODIGO,
  erroDoConvite,
  type ErroDoConvite,
} from '../convite'
import { primeiroNome } from '@/features/usuarios/convite'
import { senhaDoPrimeiroAcessoSchema, type CorpoDaTroca, type DadosSenhaDoPrimeiroAcesso } from '../schemas'
import { CamposDaNovaSenha, EmailParaOGerenciador } from './FormulariosDaSenha'

/** "Já criei a minha senha": para quem abriu o link de novo depois de criar a senha. Em todos os passos. */
export function JaCrieiASenha() {
  return (
    <Button asChild variant="ghost">
      <Link to="/login">Já criei a minha senha</Link>
    </Button>
  )
}

/** O título de cada passo. `focar`: o foco vai para ele ao aparecer, quando a página acabou de mudar de passo. */
function Titulo({ focar, children }: { focar: boolean; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (focar) ref.current?.focus()
  }, [focar])
  return (
    <h1 ref={ref} tabIndex={-1} className="mt-8 text-2xl font-bold outline-none">
      {children}
    </h1>
  )
}

/** O aviso que fica no lugar do formulário: o link incompleto ou o convite que não serve mais. */
export function AvisoDoConvite({
  titulo,
  mensagem,
  focar,
}: {
  titulo: string
  mensagem: string
  focar: boolean
}) {
  return (
    <>
      <Titulo focar={focar}>{titulo}</Titulo>
      <p className="mt-1 text-muted-foreground">{mensagem}</p>
      <div className="mt-6 grid">
        <JaCrieiASenha />
      </div>
    </>
  )
}

/**
 * Passo 1: o código de 6 números, que veio separado do link. Um campo só, com o teclado de números no celular e
 * o preenchimento do código que chega por mensagem; colar "123 456" funciona. Abrir a página não chama a API: só
 * o "Continuar" confere o código.
 */
export function EtapaDoCodigo({
  token,
  aoConferir,
  aoAcabar,
}: {
  token: string
  aoConferir: (codigo: string, conferido: ConviteConferido) => void
  aoAcabar: (erro: ErroDoConvite) => void
}) {
  const [codigo, setCodigo] = useState('')
  const [erro, setErro] = useState<{ noCampo?: string; geral?: string }>({})
  const campo = useRef<HTMLInputElement>(null)
  const conferencia = useMutation({
    mutationFn: (digitado: string) => conferirConvite(token, digitado),
    // sem rede, o aviso aparece na hora, em vez de o botão ficar em "Conferindo…" até a conexão voltar
    networkMode: 'always',
    onSuccess: (conferido, digitado) => aoConferir(digitado, conferido),
    onError: (falha) => {
      const qual = erroDoConvite(falha, { etapa: 'codigo' })
      if (qual.onde === 'fim') return aoAcabar(qual)
      setErro(qual.onde === 'campo' ? { noCampo: qual.mensagem } : { geral: qual.mensagem })
      // o leitor de tela lê o erro do campo ao chegar nele: aria-describedby
      if (qual.onde === 'campo') campo.current?.focus()
    },
  })

  return (
    <>
      <Titulo focar={false}>Crie a sua senha do painel</Titulo>
      <p className="mt-1 text-muted-foreground">
        Digite o código de {DIGITOS_DO_CODIGO} números que a pessoa que convidou você passou. Ele não vem na
        mesma mensagem do link.
      </p>
      <form
        noValidate
        className="mt-6 grid gap-4"
        onSubmit={(evento) => {
          evento.preventDefault()
          if (!codigoCompleto(codigo)) {
            setErro({ noCampo: `Digite os ${DIGITOS_DO_CODIGO} números do código.` })
            campo.current?.focus()
            return
          }
          setErro({})
          conferencia.mutate(codigo)
        }}
      >
        {/* com Enter, o foco já está no campo e não muda: a região viva é que anuncia o erro */}
        <div aria-live="polite">
          <CampoTexto
            ref={campo}
            rotulo="Código"
            name="codigo"
            inputMode="numeric"
            autoComplete="one-time-code"
            spellCheck={false}
            className="h-14 text-2xl font-semibold tracking-[0.3em] tabular-nums"
            value={codigo}
            onChange={(evento) => setCodigo(codigoDigitado(evento.target.value))}
            erro={erro.noCampo}
          />
        </div>
        <ErroDoFormulario mensagem={erro.geral} />
        <Button type="submit" size="lg" disabled={conferencia.isPending}>
          {conferencia.isPending ? 'Conferindo…' : 'Continuar'}
        </Button>
        <JaCrieiASenha />
      </form>
    </>
  )
}

/**
 * Passo 2: a senha, depois do código certo. Os mesmos campos e regras do primeiro acesso, com o e-mail escondido
 * para o gerenciador de senhas. Ao salvar, a pessoa já entra: a página leva ao /painel trocando o endereço do
 * convite no histórico, e o "Voltar" não cai de novo nele.
 */
export function EtapaDaSenha({
  token,
  codigo,
  conferido,
  aoEntrar,
  aoAcabar,
}: {
  token: string
  codigo: string
  conferido: ConviteConferido
  aoEntrar: () => void
  aoAcabar: (erro: ErroDoConvite) => void
}) {
  const form = useForm<DadosSenhaDoPrimeiroAcesso, unknown, CorpoDaTroca>({
    resolver: zodResolver(senhaDoPrimeiroAcessoSchema),
    defaultValues: { novaSenha: '', confirmacao: '' },
  })
  const aceite = useMutation({
    mutationFn: ({ novaSenha }: CorpoDaTroca) => aceitarConvite({ token, codigoDeAcesso: codigo, novaSenha }),
    // como no código: sem rede, o aviso aparece na hora
    networkMode: 'always',
    onSuccess: aoEntrar,
    onError: (falha) => {
      const qual = erroDoConvite(falha, { etapa: 'senha', expiraEm: conferido.expiraEm })
      if (qual.onde === 'fim') return aoAcabar(qual)
      aplicarErroDaApi(form, falha)
    },
  })
  const nome = primeiroNome(conferido.nome)

  return (
    <>
      <Titulo focar>{nome ? `Olá, ${nome}` : 'Olá'}</Titulo>
      <p className="mt-1 text-muted-foreground">
        Agora crie a sua senha. Você vai entrar no painel com o e-mail{' '}
        <strong className="font-semibold break-all text-foreground">{conferido.email}</strong>. O convite vale
        até {diaEHoraDeBrasilia(conferido.expiraEm)}.
      </p>
      <form
        noValidate
        className="mt-6 grid gap-4"
        onSubmit={form.handleSubmit((corpo) => aceite.mutate(corpo))}
      >
        <EmailParaOGerenciador email={conferido.email} />
        <div aria-live="polite" className="grid gap-4">
          <CamposDaNovaSenha
            novaSenha={form.register('novaSenha')}
            confirmacao={form.register('confirmacao')}
            erros={form.formState.errors}
          />
        </div>
        <ErroDoFormulario mensagem={form.formState.errors.root?.message} />
        <Button type="submit" size="lg" disabled={aceite.isPending}>
          {aceite.isPending ? 'Salvando…' : 'Criar senha e entrar'}
        </Button>
        <JaCrieiASenha />
      </form>
    </>
  )
}
