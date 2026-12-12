import { Copy, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { ConviteGerado } from '@/lib/api/tipos'
import { useVoltaDoFoco } from '@/lib/foco'
import { linkDoConvite } from '@/lib/links'
import { copiar } from '@/lib/salvar'
import { useSessao } from '@/stores/sessao'
import { mensagemDoConvite } from '../convite'

export interface DadosDoConvite {
  /** O nome de quem recebe o convite, como ficou no cadastro. */
  nome: string
  convite: ConviteGerado
  /** A conta foi criada, mas os setores não foram gravados. */
  erroNosSetores?: string
}

/**
 * O convite que acabou de ser gerado, numa conta nova ou em "Gerar novo convite" (ticket 29). Dois passos: a
 * mensagem pronta para o WhatsApp, com o link, e o código, que vai por outro caminho. O token e o código só
 * existem nesta janela: fechada, eles somem da memória, e a API não os devolve de novo. Ela abre quando o formulário
 * ou a confirmação acabou de fechar, sem foco em botão nenhum: o `focoReserva` diz para onde ele volta.
 */
export function JanelaDoConvite({
  dados,
  aoFechar,
  focoReserva,
}: {
  dados: DadosDoConvite
  aoFechar: () => void
  focoReserva: () => HTMLElement | null
}) {
  const voltaDoFoco = useVoltaDoFoco(focoReserva)
  const quemConvida = useSessao((s) => s.sessao?.usuario.nome ?? '')
  return (
    <Dialog open onOpenChange={(abrir) => !abrir && aoFechar()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-lg"
        {...voltaDoFoco}
      >
        {/* o título não passa por baixo do X, que fica no canto, com o nome comprido no celular */}
        <DialogHeader className="pr-8">
          <DialogTitle>Convite de {dados.nome}</DialogTitle>
          <DialogDescription>
            Com o link e o código, a pessoa cria a própria senha. Eles não aparecem de novo: se perder algum,
            use &quot;Gerar novo convite&quot; na lista.
          </DialogDescription>
        </DialogHeader>
        <CorpoDoConvite dados={dados} quemConvida={quemConvida} />
        <DialogFooter>
          <Button onClick={aoFechar}>Pronto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Os dois passos e os avisos da janela, fora do `Dialog` para o teste desenhar sem o portal. */
export function CorpoDoConvite({ dados, quemConvida }: { dados: DadosDoConvite; quemConvida: string }) {
  const mensagem = mensagemDoConvite({
    nome: dados.nome,
    quemConvida,
    link: linkDoConvite(dados.convite.token),
    validoAte: dados.convite.expiraEm,
  })
  const codigo = dados.convite.codigoDeAcesso
  return (
    <>
      {dados.erroNosSetores && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-aviso-borda bg-aviso-fundo px-3 py-2 text-sm text-aviso"
        >
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            A conta foi criada, mas os setores não foram salvos ({dados.erroNosSetores}). Depois de mandar o
            convite, use &quot;Editar&quot; para escolher os setores de novo.
          </span>
        </p>
      )}

      <section aria-labelledby="convite-passo-1" className="grid gap-2">
        <h3 id="convite-passo-1" className="font-semibold">
          1. Mande a mensagem
        </h3>
        <p className="text-sm text-muted-foreground">Copie e cole no WhatsApp de {dados.nome}.</p>
        <p className="rounded-lg border bg-muted px-3 py-2 text-sm wrap-anywhere whitespace-pre-wrap select-all">
          {mensagem}
        </p>
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => void copiar(mensagem, 'Mensagem')}
        >
          <Copy aria-hidden />
          Copiar mensagem
        </Button>
      </section>

      <section aria-labelledby="convite-passo-2" className="grid gap-2">
        <h3 id="convite-passo-2" className="font-semibold">
          2. Passe o código
        </h3>
        <p className="text-sm text-muted-foreground">
          Passe o código por ligação ou pessoalmente. Se não der, mande em outra mensagem. Assim, quem receber
          só o link não entra.
        </p>
        <p
          translate="no"
          className="justify-self-start rounded-lg border bg-secondary px-4 py-2 text-3xl font-semibold tracking-[0.3em] tabular-nums select-all"
        >
          {codigo}
        </p>
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => void copiar(codigo, 'Código')}
        >
          <Copy aria-hidden />
          Copiar código
        </Button>
      </section>
    </>
  )
}
