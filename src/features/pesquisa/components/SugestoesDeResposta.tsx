import { Check, Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '@/lib/utils'
import { cabeNaCaixa, colocarSugestao, jaNaCaixa } from '../sugestoes'

/**
 * As frases prontas acima da caixa de texto, na etapa do motivo e no comentário. Tocar numa põe a frase no fim do
 * que já está escrito, e a pessoa muda o texto como quiser antes de enviar. A frase que já está na caixa ganha o
 * sinal de marcada e não se repete; a que não cabe no limite de letras fica desabilitada. Sem frases, nada aparece:
 * a tela fica como antes das sugestões.
 */
export function SugestoesDeResposta({
  frases,
  texto,
  limite,
  aoColocar,
}: {
  frases: readonly string[]
  texto: string
  limite: number
  aoColocar: (texto: string) => void
}) {
  const id = useId()
  // o leitor de tela ouve a frase que entrou na caixa; o foco fica no botão, para tocar em outra
  const [anuncio, setAnuncio] = useState('')
  if (frases.length === 0) return null

  return (
    <div className="mt-5">
      <p id={id} className="font-semibold">
        Toque numa frase para pôr na caixa abaixo
      </p>
      <div role="group" aria-labelledby={id} className="mt-2 flex flex-wrap gap-2">
        {frases.map((frase) => {
          const naCaixa = jaNaCaixa(texto, frase)
          return (
            <button
              key={frase}
              type="button"
              disabled={!cabeNaCaixa(texto, frase, limite)}
              onClick={() => {
                const novo = colocarSugestao(texto, frase, limite)
                if (novo !== texto) aoColocar(novo)
                setAnuncio(`Na caixa de texto: ${frase}`)
              }}
              className={cn(
                'flex min-h-12 max-w-full items-center gap-2 rounded-xl border-2 py-2 pr-4 pl-3 text-left text-lg font-medium',
                'transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] disabled:opacity-50',
                naCaixa ? 'border-primary bg-secondary' : 'border-input bg-card hover:border-primary',
              )}
            >
              {naCaixa ? (
                <Check aria-hidden className="size-5 shrink-0 text-primary" strokeWidth={3} />
              ) : (
                <Plus aria-hidden className="size-5 shrink-0 text-primary" strokeWidth={2.5} />
              )}
              <span className="min-w-0 break-words">{frase}</span>
              <span className="sr-only">
                {naCaixa ? ', já está na caixa de texto' : ', pôr na caixa de texto'}
              </span>
            </button>
          )
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>
    </div>
  )
}
