// Os campos dos diálogos do atendimento: as opções grandes e o texto com o contador.
import { useId, type ComponentProps, type Ref } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { CampoTextoLongo } from '@/components/formulario'
import { cn } from '@/lib/utils'
import { LETRAS_DO_TEXTO } from '../schemas'

/**
 * Uma escolha entre poucas opções, em botões grandes com o rádio do próprio navegador: toque, clique e as setas do
 * teclado funcionam sem código extra, e a marcada não depende só da cor.
 */
export function OpcoesGrandes<T extends string>({
  legenda,
  opcoes,
  rotulos,
  erro,
  className,
  registro,
  grupo,
}: {
  legenda: string
  opcoes: readonly T[]
  rotulos: Record<T, string>
  erro?: string
  className?: string
  registro: UseFormRegisterReturn
  grupo?: Ref<HTMLFieldSetElement>
}) {
  const id = useId()
  return (
    <fieldset ref={grupo} aria-describedby={erro ? `${id}-erro` : undefined} className="grid min-w-0 gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">{legenda}</legend>
      <div className={cn('grid gap-2', className)}>
        {opcoes.map((opcao) => (
          <label
            key={opcao}
            className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-card px-3 py-2 text-base font-medium transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              value={opcao}
              aria-invalid={erro ? true : undefined}
              className="size-4 shrink-0 accent-primary outline-none"
              {...registro}
            />
            <span className="min-w-0">{rotulos[opcao]}</span>
          </label>
        ))}
      </div>
      {erro && (
        <p id={`${id}-erro`} className="text-sm font-medium text-destructive">
          {erro}
        </p>
      )}
    </fieldset>
  )
}

/** O texto de um passo do atendimento, com o limite da API e o lembrete de escrever só o necessário. */
export function TextoDoAtendimento(
  campo: Omit<ComponentProps<typeof CampoTextoLongo>, 'limite' | 'dica' | 'className'>,
) {
  return (
    <CampoTextoLongo
      dica="Escreva só o necessário para o atendimento: o texto é dado do paciente."
      limite={LETRAS_DO_TEXTO}
      {...campo}
    />
  )
}
