import { Copy, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { CampoCopiavel } from '@/components/crud'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { CodigoDaTelaTv } from '@/lib/api/tipos'
import { useVoltaDoFoco } from '@/lib/foco'
import { horaDeBrasilia } from '@/lib/format'
import { linkDaTelaDeTv, linkDaTv, linkParaLer } from '@/lib/links'
import { copiar } from '@/lib/salvar'
import { codigoEmGrupos, instrucoesDaTv } from '../instrucoes'

export interface DadosDoCodigo {
  /** O nome da tela, onde a TV fica. */
  nome: string
  codigo: CodigoDaTelaTv
  /** O token do link, só na tela que acabou de ser criada: com ele, a janela oferece o link como alternativa. */
  token?: string
  /** A tela já abriu numa TV (tem "Último acesso"): o código novo, quando digitado, tira essa TV do ar. */
  jaAberta: boolean
}

/**
 * O código que acabou de ser gerado, numa tela nova ou em "Gerar código" (ticket 31). Os dois passos de pôr a TV no
 * ar: abrir o endereço curto e digitar o código. O código e o token só existem nesta janela: fechada, eles somem da
 * memória, e a API não os devolve de novo. Ela abre quando o formulário acabou de fechar, ou com o "Gerar código"
 * ainda na tela: o `focoReserva` diz para onde o foco volta quando o botão que a abriu já não existe.
 */
export function JanelaDoCodigo({
  dados,
  aoFechar,
  focoReserva,
}: {
  dados: DadosDoCodigo
  aoFechar: () => void
  focoReserva: () => HTMLElement | null
}) {
  const voltaDoFoco = useVoltaDoFoco(focoReserva)
  return (
    <Dialog open onOpenChange={(abrir) => !abrir && aoFechar()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-lg"
        {...voltaDoFoco}
      >
        {/* o título não passa por baixo do X, que fica no canto, com o nome comprido no celular */}
        <DialogHeader className="pr-8">
          <DialogTitle>Colocar no ar a tela {dados.nome}</DialogTitle>
          <DialogDescription>
            O código vale uma vez só e não aparece de novo. Se ele vencer ou se perder, use &quot;Gerar
            código&quot; na lista.
          </DialogDescription>
        </DialogHeader>
        <CorpoDoCodigo dados={dados} />
        <DialogFooter>
          <Button onClick={aoFechar}>Pronto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Os passos, o aviso e o link da janela, fora do `Dialog` para o teste desenhar sem o portal. */
export function CorpoDoCodigo({ dados }: { dados: DadosDoCodigo }) {
  const endereco = linkParaLer(linkDaTv())
  const { codigoDeAcesso, expiraEm } = dados.codigo
  const instrucoes = instrucoesDaTv({ nome: dados.nome, endereco, codigoDeAcesso, expiraEm })
  return (
    <>
      {dados.jaAberta && (
        <p className="flex items-start gap-2 rounded-lg border border-aviso-borda bg-aviso-fundo px-3 py-2 text-sm text-aviso">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            Esta tela já foi aberta numa TV. Quando o código for digitado, a TV que usa esta tela hoje para de
            mostrar os números, em até 30 segundos.
          </span>
        </p>
      )}

      <section aria-labelledby="tv-passo-1" className="grid gap-2">
        <h3 id="tv-passo-1" className="font-semibold">
          1. Abra na TV
        </h3>
        <p className="text-sm text-muted-foreground">No navegador da TV, digite o endereço:</p>
        <p
          translate="no"
          className="justify-self-start rounded-lg border bg-muted px-3 py-2 text-lg font-semibold wrap-anywhere select-all"
        >
          {endereco}
        </p>
      </section>

      <section aria-labelledby="tv-passo-2" className="grid gap-2">
        <h3 id="tv-passo-2" className="font-semibold">
          2. Digite o código
        </h3>
        <p className="text-sm text-muted-foreground">
          Com as teclas de número do controle ou com o teclado que aparece na TV. No sexto número, ela entra
          no ar sozinha.
        </p>
        <p
          translate="no"
          className="justify-self-start rounded-lg border bg-secondary px-4 py-2 text-3xl font-semibold tracking-[0.2em] tabular-nums select-all"
        >
          {codigoEmGrupos(codigoDeAcesso)}
        </p>
        <p className="text-sm text-muted-foreground">
          Vale até <strong className="text-foreground">{horaDeBrasilia(expiraEm)}</strong> (horário de
          Brasília), uma vez só.
        </p>
      </section>

      <div className="grid gap-2 text-sm">
        <p className="text-muted-foreground">
          Quem vai instalar a TV é outra pessoa, como a TI? Mande as instruções por e-mail ou pelo chat
          interno: ela não precisa entrar no painel.
        </p>
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => void copiar(instrucoes, 'Instruções')}
        >
          <Copy aria-hidden />
          Copiar instruções
        </Button>
        <p className="text-muted-foreground">
          Depois, confira na lista o &quot;Último acesso&quot; da tela: ele aparece em instantes e mostra que
          a TV entrou.{' '}
          <Link
            to="/painel/ajuda#tv"
            className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
          >
            Passo a passo e dicas, na Ajuda
          </Link>
        </p>
      </div>

      {dados.token && (
        <details className="group rounded-lg border px-3 py-2 text-sm">
          <summary className="cursor-pointer font-semibold">Prefere o link?</summary>
          <div className="mt-2 grid gap-2">
            <p className="text-muted-foreground">
              Para abrir direto num computador ligado à TV. Use o link ou o código, não os dois: depois que o
              código for digitado, este link deixa de abrir.
            </p>
            <CampoCopiavel rotulo="Link da tela" valor={linkDaTelaDeTv(dados.token)} />
          </div>
        </details>
      )}
    </>
  )
}
