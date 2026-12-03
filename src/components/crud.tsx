// Peças repetidas nas telas de cadastro: diálogo de formulário e campo com botão de copiar.
import { type ReactNode, type RefObject, useRef } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useVoltaDoFoco } from '@/lib/foco'
import { copiar } from '@/lib/salvar'

/** Diálogo com um formulário: título, campos e os botões Cancelar e salvar. */
export function DialogoFormulario({
  aberto,
  aoFechar,
  titulo,
  descricao,
  rotuloSalvar,
  salvando,
  aoEnviar,
  children,
}: {
  aberto: boolean
  aoFechar: () => void
  titulo: string
  descricao?: ReactNode
  rotuloSalvar: string
  salvando: boolean
  aoEnviar: React.FormEventHandler<HTMLFormElement>
  children: ReactNode
}) {
  // ao fechar, o foco volta ao botão que abriu o formulário (o "Novo..." ou o lápis da linha)
  const voltaDoFoco = useVoltaDoFoco()
  return (
    <Dialog open={aberto} onOpenChange={(abrir) => !abrir && aoFechar()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-md"
        {...voltaDoFoco}
      >
        <form noValidate onSubmit={aoEnviar} className="grid gap-4">
          {/* o título não passa por baixo do X, que fica no canto */}
          <DialogHeader className="pr-8">
            <DialogTitle>{titulo}</DialogTitle>
            {/* sem descrição visível, o leitor de tela ainda recebe o título como contexto */}
            <DialogDescription className={descricao ? undefined : 'sr-only'}>
              {descricao ?? titulo}
            </DialogDescription>
          </DialogHeader>
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={aoFechar}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando ? 'Salvando…' : rotuloSalvar}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Texto que precisa ser copiado (link, senha provisória), com o botão ao lado. */
export function CampoCopiavel({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-medium">{rotulo}</span>
      <div className="flex gap-2">
        <code
          translate="no"
          className="min-w-0 flex-1 rounded-lg border bg-muted px-3 py-2 text-sm break-all select-all"
        >
          {valor}
        </code>
        <Button type="button" variant="outline" onClick={() => void copiar(valor, rotulo)}>
          Copiar
        </Button>
      </div>
    </div>
  )
}

/**
 * Pergunta antes de uma ação que não dá para desfazer. Com `perigosa`, o botão de confirmar vai na cor de erro
 * (ferrugem, nunca vermelho), para quem confirma ver que algo some, como na exclusão de uma tela de TV.
 * Ao fechar, o foco volta ao botão que abriu a confirmação (`useVoltaDoFoco`). Quando confirmar tira esse botão da
 * tela, como o "Excluir" da tela excluída, o `focoAoConfirmar` diz para onde o foco vai depois da confirmação.
 */
export function Confirmacao({
  aberta,
  aoFechar,
  titulo,
  descricao,
  rotuloConfirmar,
  aoConfirmar,
  perigosa = false,
  focoAoConfirmar,
}: {
  aberta: boolean
  aoFechar: () => void
  titulo: string
  descricao: string
  rotuloConfirmar: string
  aoConfirmar: () => void
  perigosa?: boolean
  focoAoConfirmar?: RefObject<HTMLElement | null>
}) {
  const voltaDoFoco = useVoltaDoFoco()
  const confirmou = useRef(false)
  return (
    <AlertDialog open={aberta} onOpenChange={(abrir) => !abrir && aoFechar()}>
      <AlertDialogContent
        onOpenAutoFocus={() => {
          confirmou.current = false
          voltaDoFoco.onOpenAutoFocus()
        }}
        onCloseAutoFocus={(evento) => {
          const destino = confirmou.current ? focoAoConfirmar?.current : null
          if (!destino) return voltaDoFoco.onCloseAutoFocus(evento)
          evento.preventDefault()
          destino.focus()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          <AlertDialogDescription>{descricao}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={perigosa ? 'destructive' : 'default'}
            onClick={() => {
              confirmou.current = true
              aoConfirmar()
            }}
          >
            {rotuloConfirmar}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
