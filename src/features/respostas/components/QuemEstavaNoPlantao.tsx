import { UsersRound } from 'lucide-react'
import { horario } from '@/features/escalas/textos'
import type { EquipeDoPlantao } from '@/lib/api/tipos'

/**
 * Quem estava escalado no setor, no dia e no turno do atendimento, pela escala importada em Escalas. A avaliação
 * fica ligada à equipe do plantão, nunca a um profissional sozinho: a pesquisa é anônima e não pergunta quem
 * atendeu. Na noite, vêm também os da noite anterior, que pegam a madrugada do dia (a API manda estes primeiro).
 */
export function QuemEstavaNoPlantao({ equipe }: { equipe: EquipeDoPlantao | undefined }) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <UsersRound aria-hidden className="size-4 text-muted-foreground" />
        Quem estava no plantão
      </h3>
      {!equipe ? (
        <p className="mt-1 text-sm text-muted-foreground">Sem escala importada para este dia.</p>
      ) : equipe.profissionais.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">
          A escala deste dia não tinha ninguém neste setor e turno.
        </p>
      ) : (
        <>
          <ul className="mt-2 grid gap-2">
            {equipe.profissionais.map((pessoa) => (
              <li key={`${pessoa.nome}-${pessoa.inicio}-${pessoa.daVespera}`}>
                <span className="font-medium">{pessoa.nome}</span>
                <span className="numeros block text-sm text-muted-foreground">
                  {[
                    pessoa.funcao,
                    `${pessoa.daVespera ? 'Plantão da noite anterior, ' : ''}${horario(pessoa)}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted-foreground">
            A avaliação é da equipe do plantão, e não de um profissional: a pesquisa não pergunta quem
            atendeu.
          </p>
        </>
      )}
    </section>
  )
}
