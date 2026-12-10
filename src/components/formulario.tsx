// Campos de formulário do painel: rótulo sempre visível, erro embaixo do próprio campo.
import { useId, type ComponentProps, type ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { numero } from '@/lib/format'
import { cn } from '@/lib/utils'

interface BaseDoCampo {
  rotulo: string
  erro?: string
  dica?: ReactNode
}

function Moldura({ id, rotulo, erro, dica, children }: BaseDoCampo & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{rotulo}</Label>
      {children}
      {dica && !erro && (
        <p id={`${id}-dica`} className="text-sm text-muted-foreground">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="text-sm font-medium text-destructive">
          {erro}
        </p>
      )}
    </div>
  )
}

const descricao = (id: string, { erro, dica }: Partial<BaseDoCampo>) =>
  erro ? `${id}-erro` : dica ? `${id}-dica` : undefined

export function CampoTexto({ rotulo, erro, dica, ...input }: BaseDoCampo & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Moldura id={id} rotulo={rotulo} erro={erro} dica={dica}>
      <Input
        id={id}
        autoComplete="off"
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(id, { erro, dica })}
        {...input}
      />
    </Moldura>
  )
}

/** Caixa de texto livre, com o contador embaixo: "120 de 2.000 letras". `letras` é o tamanho do texto de agora. */
export function CampoTextoLongo({
  rotulo,
  erro,
  dica,
  letras,
  limite,
  className,
  ...textarea
}: BaseDoCampo & { letras: number; limite: number } & Omit<ComponentProps<'textarea'>, 'maxLength'>) {
  const id = useId()
  return (
    <Moldura id={id} rotulo={rotulo} erro={erro} dica={dica}>
      <Textarea
        id={id}
        autoComplete="off"
        maxLength={limite}
        aria-invalid={erro ? true : undefined}
        aria-describedby={[descricao(id, { erro, dica }), `${id}-letras`].filter(Boolean).join(' ')}
        className={cn('max-h-60 min-h-24', className)}
        {...textarea}
      />
      <p id={`${id}-letras`} className="numeros text-right text-xs text-muted-foreground">
        {numero(letras)} de {numero(limite)} letras
      </p>
    </Moldura>
  )
}

/**
 * Escolha de um arquivo pelo seletor do próprio navegador, que funciona com teclado, toque e leitor de tela sem
 * código extra. O botão do seletor ganha a borda dos botões do painel, para não parecer só um texto.
 */
export function CampoArquivo({
  rotulo,
  erro,
  dica,
  className,
  ...input
}: BaseDoCampo & Omit<ComponentProps<'input'>, 'type'>) {
  const id = useId()
  return (
    <Moldura id={id} rotulo={rotulo} erro={erro} dica={dica}>
      <Input
        id={id}
        type="file"
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(id, { erro, dica })}
        className={cn(
          'h-auto min-h-11 cursor-pointer py-1.5 file:mr-3 file:h-8 file:cursor-pointer file:rounded-md file:border file:border-input file:bg-muted file:px-3 file:font-semibold hover:file:bg-secondary',
          className,
        )}
        {...input}
      />
    </Moldura>
  )
}

export const classeDaSelecao =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm'

/** Seleção nativa do navegador: acessível por teclado e toque sem código extra. */
export function CampoSelecao({
  rotulo,
  erro,
  dica,
  className,
  children,
  ...select
}: BaseDoCampo & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Moldura id={id} rotulo={rotulo} erro={erro} dica={dica}>
      <select
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(id, { erro, dica })}
        className={cn(classeDaSelecao, className)}
        {...select}
      >
        {children}
      </select>
    </Moldura>
  )
}

/** Mensagem geral do formulário (conflito, falha de rede). Fica acima do botão de salvar. */
export function ErroDoFormulario({ mensagem }: { mensagem?: string }) {
  if (!mensagem) return null
  return (
    <p
      role="alert"
      className="rounded-lg border border-aviso-borda bg-aviso-fundo px-3 py-2 text-sm font-medium text-aviso"
    >
      {mensagem}
    </p>
  )
}
