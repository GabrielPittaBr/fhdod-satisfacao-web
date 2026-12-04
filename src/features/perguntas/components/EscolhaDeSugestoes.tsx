import { Plus } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  LIMITE_DA_SUGESTAO,
  MAXIMO_DE_SUGESTOES,
  adicionarSugestao,
  alternarSugestao,
  frasesProprias,
  temAFrase,
} from '../sugestoes'

/**
 * A escolha das frases prontas de uma lista: as do catálogo, para marcar e desmarcar, e um campo para escrever
 * outra. Vale para o motivo da pergunta de rostinhos e para cada tipo de comentário do setor. No máximo 5 frases,
 * sem repetir: com a lista cheia, as outras frases do catálogo ficam desabilitadas. As frases escritas aqui
 * aparecem marcadas depois das do catálogo, para dar para desmarcá-las. A pesquisa mostra as frases na ordem em
 * que foram marcadas. `erro` é o da API para a lista (`aplicarErroDaApi`).
 */
export function EscolhaDeSugestoes({
  legenda,
  catalogo,
  valor,
  erro,
  aoMudar,
}: {
  legenda: string
  catalogo: readonly string[]
  valor: string[]
  erro?: string
  aoMudar: (lista: string[]) => void
}) {
  const id = useId()
  const [nova, setNova] = useState('')
  const [erroDaNova, setErroDaNova] = useState<string | null>(null)
  const cheia = valor.length >= MAXIMO_DE_SUGESTOES
  const frases = [...catalogo, ...frasesProprias(valor, catalogo)]

  function adicionar() {
    const resultado = adicionarSugestao(valor, nova)
    if ('erro' in resultado) return setErroDaNova(resultado.erro)
    aoMudar(resultado.lista)
    setNova('')
    setErroDaNova(null)
  }

  // Enter no campo põe a frase, e não envia o formulário da pergunta
  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key !== 'Enter') return
    evento.preventDefault()
    adicionar()
  }

  return (
    <fieldset className="grid min-w-0 gap-3" aria-describedby={erro ? `${id}-erro` : undefined}>
      <legend className="mb-1 text-sm font-medium">{legenda}</legend>
      <p id={`${id}-contagem`} aria-live="polite" className="text-sm text-muted-foreground">
        <span className="numeros font-semibold text-foreground">
          {valor.length} de {MAXIMO_DE_SUGESTOES}
        </span>{' '}
        {cheia
          ? 'frases. Para marcar outra, desmarque uma.'
          : 'frases. A pesquisa mostra na ordem em que forem marcadas.'}
      </p>

      <ul className="grid gap-0.5">
        {frases.map((frase) => {
          const marcada = temAFrase(valor, frase)
          const propria = !temAFrase(catalogo, frase)
          return (
            <li key={frase}>
              <label
                className={
                  'flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted ' +
                  'has-disabled:cursor-not-allowed has-disabled:text-muted-foreground has-disabled:hover:bg-transparent'
                }
              >
                <input
                  type="checkbox"
                  checked={marcada}
                  disabled={!marcada && cheia}
                  onChange={() => aoMudar(alternarSugestao(valor, frase))}
                  className="size-4 shrink-0 cursor-[inherit] accent-primary"
                />
                <span className="min-w-0 break-words">
                  {frase}
                  {propria && <span className="text-muted-foreground"> (escrita aqui)</span>}
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-nova`}>Escrever outra frase</Label>
        {/* no celular, o botão vai para baixo do campo: lado a lado, o campo ficava estreito demais */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={`${id}-nova`}
            name="sugestao-nova"
            autoComplete="off"
            maxLength={LIMITE_DA_SUGESTAO}
            value={nova}
            aria-invalid={erroDaNova ? true : undefined}
            aria-describedby={erroDaNova ? `${id}-erro-da-nova` : `${id}-dica-da-nova`}
            onChange={(evento) => {
              setNova(evento.target.value)
              setErroDaNova(null)
            }}
            onKeyDown={aoTeclar}
          />
          <Button type="button" variant="outline" onClick={adicionar}>
            <Plus aria-hidden />
            Pôr na lista
          </Button>
        </div>
        {erroDaNova ? (
          // o Enter não sai do campo: o leitor de tela anuncia o erro assim que ele aparece
          <p id={`${id}-erro-da-nova`} role="alert" className="text-sm font-medium text-destructive">
            {erroDaNova}
          </p>
        ) : (
          <p id={`${id}-dica-da-nova`} className="text-sm text-muted-foreground">
            Na voz de quem responde e sem marcar gênero, como &quot;Esperei muito tempo&quot;.{' '}
            <span className="numeros">
              {nova.length} de {LIMITE_DA_SUGESTAO} letras.
            </span>
          </p>
        )}
      </div>

      {erro && (
        <p id={`${id}-erro`} className="text-sm font-medium text-destructive">
          {erro}
        </p>
      )}
    </fieldset>
  )
}
