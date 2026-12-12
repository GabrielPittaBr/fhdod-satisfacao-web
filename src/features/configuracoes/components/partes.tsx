// Peças que as seções das configurações repetem: o aviso de cuidado, o "Voltar ao padrão", o "Quando a mudança
// vale" e o "Salvar".
import { TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

/**
 * O aviso em destaque das seções que mexem nas avaliações, antes de qualquer campo: só mude com certeza. Fica no
 * âmbar dos avisos, nunca no vermelho, e não interrompe o leitor de tela ao abrir a página.
 */
export function AvisoDeCuidado({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 flex max-w-[70ch] gap-3 rounded-lg border border-aviso-borda bg-aviso-fundo p-3 text-aviso sm:p-4">
      <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="grid gap-1">
        <p className="font-semibold">Só mude se tiver certeza do que está fazendo</p>
        <p className="text-sm">{children}</p>
      </div>
    </div>
  )
}

/** Preenche o padrão no campo. Some quando o campo já está nele, e o foco vai para o campo. */
export function VoltarAoPadrao({ nome, aoVoltar }: { nome: string; aoVoltar: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={`Voltar ao padrão: ${nome}`}
      onClick={aoVoltar}
    >
      Voltar ao padrão
    </Button>
  )
}

/** Quando o que a pessoa salva passa a valer, embaixo dos campos da seção. */
export function QuandoVale({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-1.5 text-sm text-muted-foreground">
      <h3 className="font-semibold text-foreground">Quando a mudança vale</h3>
      {children}
    </div>
  )
}

/** O "Salvar" da seção, sem o `disabled`, que tiraria o foco do botão: quem salva pelo teclado continua nele. */
export function BotaoSalvar({ salvando }: { salvando: boolean }) {
  return (
    <Button
      type="submit"
      className="justify-self-start aria-disabled:opacity-50"
      aria-disabled={salvando || undefined}
    >
      {salvando ? 'Salvando…' : 'Salvar'}
    </Button>
  )
}
