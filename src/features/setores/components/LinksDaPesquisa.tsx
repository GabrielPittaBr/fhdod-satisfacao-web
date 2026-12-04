import { Printer } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import logo from '@/assets/logo.png'
import { CampoCopiavel } from '@/components/crud'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Setor } from '@/lib/api/tipos'
import { useVoltaDoFoco } from '@/lib/foco'
import { linkParaLer } from '@/lib/links'

/**
 * Links e QR Code de uma pesquisa (a de um setor ou a geral), com a folha pronta para imprimir e colar na
 * parede. A folha fica fora da tela e é a única coisa que sai na impressão.
 */
export function LinksDaPesquisa({
  titulo,
  descricao,
  link,
  totem,
  rotuloDoQr,
  convite,
  duracao,
  aoFechar,
}: {
  titulo: string
  descricao: string
  link: string
  /** só nos setores: o link do aparelho fixo */
  totem?: string
  rotuloDoQr: string
  /** a frase acima do QR Code, na folha impressa */
  convite: ReactNode
  /** "leva menos de 2 minutos", na folha impressa */
  duracao: string
  aoFechar: () => void
}) {
  // ao fechar, o foco volta ao botão que abriu o diálogo, como nos formulários
  const voltaDoFoco = useVoltaDoFoco()
  return (
    <Dialog open onOpenChange={(abrir) => !abrir && aoFechar()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-md"
        {...voltaDoFoco}
      >
        {/* o título não passa por baixo do X, que fica no canto, com o nome de setor comprido no celular */}
        <DialogHeader className="pr-8">
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descricao}</DialogDescription>
        </DialogHeader>
        <CampoCopiavel rotulo="Link da pesquisa" valor={link} />
        {totem && <CampoCopiavel rotulo="Link do totem" valor={totem} />}
        <div className="flex flex-col items-center gap-3 rounded-lg border p-4">
          <QRCodeSVG value={link} size={176} marginSize={2} title={rotuloDoQr} />
          <Button onClick={() => window.print()}>
            <Printer aria-hidden />
            Imprimir folha com o QR Code
          </Button>
        </div>
      </DialogContent>

      {createPortal(
        <div className="folha-qr">
          <img src={logo} alt="FHDOD" width={450} height={150} style={{ height: '22mm', width: 'auto' }} />
          <h1>Como foi o seu atendimento?</h1>
          <p>{convite}</p>
          <QRCodeSVG value={link} size={340} marginSize={2} />
          <p>É anônimo e {duracao}.</p>
          <small>{linkParaLer(link)}</small>
        </div>,
        document.body,
      )}
    </Dialog>
  )
}

/** Links e QR Code do setor: o mesmo em Setores e em Perguntas. */
export function LinksDoSetor({ setor, aoFechar }: { setor: Setor; aoFechar: () => void }) {
  return (
    <LinksDaPesquisa
      titulo={`Links e QR Code: ${setor.nome}`}
      descricao="O QR Code leva direto à pesquisa deste setor, sem cadastro nem senha."
      link={`${window.location.origin}/s/${setor.slug}`}
      totem={`${window.location.origin}/totem/${setor.slug}`}
      rotuloDoQr={`QR Code da pesquisa do setor ${setor.nome}`}
      convite={
        <>
          Aponte a câmera do celular para o código e avalie o setor <strong>{setor.nome}</strong>.
        </>
      }
      duracao="leva menos de 2 minutos"
      aoFechar={aoFechar}
    />
  )
}
