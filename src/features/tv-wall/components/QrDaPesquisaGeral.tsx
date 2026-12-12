import { QRCodeSVG } from 'qrcode.react'
import { linkDaPesquisaGeral, linkParaLer } from '@/lib/links'

/**
 * O convite para avaliar, numa coluna parada ao lado das visões: o QR Code da pesquisa geral, o mesmo link de
 * Setores, e o endereço escrito, para quem não consegue ler o código.
 *
 * O cartão é branco, a exceção ao tema escuro da TV: QR Code claro sobre fundo escuro falha em muitos leitores. O
 * código tem 30 rem com a margem branca de 4 módulos, então a parte com os módulos passa de um terço da altura da
 * tela (`html.tv` dá 67 rem de altura numa TV 16:9): uns 20 cm numa TV de 50", para o celular ler a 2 metros.
 */
export function QrDaPesquisaGeral() {
  const link = linkDaPesquisaGeral()
  return (
    // a coluna tem a largura do código: a margem branca dele já separa os módulos da borda do cartão. Os espaços vêm
    // da margem, e não do gap, para abrir também nos navegadores das TVs mais antigas
    <aside
      aria-labelledby="tv-qr-titulo"
      className="tv-qr ml-[3rem] flex w-[30rem] shrink-0 flex-col items-center justify-center rounded-[1.5rem] py-[2rem] text-center [&>*+*]:mt-[1.5rem]"
    >
      <h2 id="tv-qr-titulo" className="px-[1.5rem] text-[2.75rem]/[1.15] font-bold text-balance">
        Avalie o seu atendimento
      </h2>
      <QRCodeSVG
        value={link}
        level="M"
        marginSize={4}
        title="QR Code da pesquisa de satisfação"
        className="size-[30rem]"
      />
      <p className="px-[1.5rem] text-[2.25rem]/[1.2] font-semibold text-balance">
        Aponte a câmera do celular
      </p>
      <p translate="no" className="tv-qr-endereco px-[1.5rem] text-[1.75rem]/[1.3] wrap-anywhere">
        {linkParaLer(link)}
      </p>
    </aside>
  )
}
