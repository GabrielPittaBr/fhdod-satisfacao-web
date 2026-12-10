import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { ABAS, type Aba } from '../abas'

/**
 * O filtro da página, em abas. Cada uma é um link para o próprio endereço (`?aba=fila`): dá para abrir em outra
 * guia, mandar a alguém e voltar com o botão do navegador. No celular, quebram em linhas, sem esconder nenhuma.
 */
export function AbasDosPedidos({ atual }: { atual: Aba | null }) {
  return (
    <nav aria-label="Situação dos pedidos">
      <ul className="flex flex-wrap gap-2">
        {ABAS.map(({ id, rotulo }) => (
          <li key={id}>
            <Link
              to={`?aba=${id}`}
              aria-current={id === atual ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-10 items-center rounded-lg border px-3.5 text-sm font-semibold transition-colors',
                id === atual
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input/60 bg-card hover:bg-muted',
              )}
            >
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
