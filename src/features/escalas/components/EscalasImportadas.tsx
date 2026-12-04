import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Bloco, Consulta } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import type { Escala } from '@/lib/api/tipos'
import { dataHoraDeBrasilia, listaPorExtenso, numero } from '@/lib/format'
import { cn } from '@/lib/utils'
import { listarEscalas } from '../api'
import { contagem, periodoDaEscala } from '../textos'

const POR_PAGINA = 10

/**
 * Uma importação: o arquivo, se vale, quando vale, os setores, quem enviou e quando. O rascunho, a prévia que
 * ninguém confirmou, ocupa uma linha só: cada envio sem confirmar deixa um, e ele não vale para nada.
 */
function LinhaDaEscala({ escala }: { escala: Escala }) {
  const rascunho = escala.status === 'RASCUNHO'
  const enviada = `Enviada por ${escala.importadoPor.nome} em ${dataHoraDeBrasilia(escala.importadoEm)}`
  return (
    <li className={cn('grid gap-1 rounded-lg border p-4', rascunho && 'bg-muted py-3')}>
      <h3 className="flex flex-wrap items-center gap-2 font-semibold">
        <span className="min-w-0 wrap-anywhere">{escala.arquivoNome}</span>
        <span
          className={cn(
            'rounded-md border px-1.5 text-xs leading-6 font-medium',
            rascunho ? 'border-aviso-borda bg-aviso-fundo text-aviso' : 'border-input/50',
          )}
        >
          {rascunho ? 'Rascunho: não vale' : 'Confirmada'}
        </span>
      </h3>
      {rascunho ? (
        <p className="numeros text-sm text-muted-foreground">
          {enviada}, sem confirmar. Para gravar esta escala, envie a planilha de novo e confirme.
        </p>
      ) : (
        <>
          <p>{periodoDaEscala(escala)}</p>
          <p className="text-sm text-muted-foreground">
            {contagem(escala.plantoes, 'plantão', 'plantões')}
            {escala.setores.length > 0 && ` em ${listaPorExtenso(escala.setores.map((setor) => setor.nome))}`}
            .
          </p>
          <p className="numeros text-sm text-muted-foreground">
            {enviada}
            {escala.confirmadoEm && `, confirmada em ${dataHoraDeBrasilia(escala.confirmadoEm)}`}.
          </p>
        </>
      )}
    </li>
  )
}

/**
 * As escalas importadas, da mais recente para a mais antiga: as confirmadas que têm algum setor da pessoa, só com
 * esses setores, e os rascunhos que ela mesma enviou. Quem decide o que cada um vê é a API.
 */
export function EscalasImportadas() {
  const [pagina, setPagina] = useState(1)
  const consulta = useQuery({
    queryKey: ['escalas', pagina],
    queryFn: () => listarEscalas(pagina, POR_PAGINA),
    placeholderData: keepPreviousData,
  })
  const total = consulta.data?.meta.total ?? 0
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA))
  return (
    <Bloco
      titulo="Escalas importadas"
      descricao="Importar de novo não apaga a escala anterior. Para cada setor e dia, vale a escala confirmada mais recente que cobre aquele dia; as avaliações de antes continuam com a escala da época."
    >
      <Consulta
        consulta={consulta}
        altura="h-40"
        vazio={(lista) => lista.data.length === 0}
        textoVazio="Nenhuma escala importada ainda. Envie a planilha acima para começar."
      >
        {(lista) => (
          <div className="grid gap-4">
            <p className="text-sm text-muted-foreground" role="status">
              {contagem(total, 'escala importada', 'escalas importadas')}
            </p>
            <ul className="grid gap-3">
              {lista.data.map((escala) => (
                <LinhaDaEscala key={escala.id} escala={escala} />
              ))}
            </ul>
            {paginas > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="numeros text-sm text-muted-foreground">
                  Página {numero(pagina)} de {numero(paginas)}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    disabled={pagina >= paginas}
                    onClick={() => setPagina(pagina + 1)}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Consulta>
    </Bloco>
  )
}
