import { useId } from 'react'
import { NIVEIS } from '@/lib/escala'
import { BotaoPrincipal } from './botoes'
import { SugestoesDeResposta } from './SugestoesDeResposta'

/** O título da etapa do motivo, na pesquisa e na prévia do painel. Sem termos internos, como "nota baixa". */
export const PERGUNTA_DO_MOTIVO = 'Quer contar o que não foi bom?'

/**
 * A etapa do motivo, depois de uma nota até o limite que a API manda numa pergunta de rostinhos. Mostra a pergunta
 * e o rostinho escolhido, para a pessoa ver o que marcou, as sugestões que quem cadastrou a pergunta escolheu e a
 * caixa de texto. Escrever é opcional: "Continuar" com a caixa vazia segue sem motivo. O título fica com quem usa:
 * na pesquisa, o `Titulo`, que recebe o foco.
 */
export function EtapaMotivo({
  pergunta,
  setor,
  nota,
  valor,
  limite,
  sugestoes = [],
  aoEscrever,
  aoContinuar,
}: {
  pergunta: string
  /** pesquisa geral: o setor da pergunta, para o leitor de tela (o marcador do setor é só visual) */
  setor?: string
  nota: number | undefined
  valor: string
  limite: number
  /** as frases prontas da pergunta (`motivo.sugestoes`); sem elas, só a caixa de texto */
  sugestoes?: readonly string[]
  aoEscrever: (texto: string) => void
  aoContinuar: () => void
}) {
  const nivel = NIVEIS.find((n) => n.valor === nota)
  const idTexto = useId()
  const idContador = useId()

  return (
    <>
      <p className="mt-2 text-muted-foreground">Escrever é opcional.</p>

      {nivel && (
        <div
          className="mt-5 flex items-center gap-4 rounded-2xl border-2 px-4 py-3"
          style={{ backgroundColor: nivel.fundo, borderColor: nivel.borda }}
        >
          <img
            src={nivel.imagem}
            alt=""
            width={96}
            height={96}
            draggable={false}
            className="size-12 shrink-0"
          />
          <p className="min-w-0 text-lg">
            <span className="block break-words">
              {setor && <span className="sr-only">{setor}: </span>}
              {pergunta}
            </span>
            <span className="block text-xl font-semibold">Você marcou: {nivel.rotulo}</span>
          </p>
        </div>
      )}

      <SugestoesDeResposta frases={sugestoes} texto={valor} limite={limite} aoColocar={aoEscrever} />

      <label htmlFor={idTexto} className="mt-5 block font-semibold">
        Conte com suas palavras
      </label>
      <textarea
        id={idTexto}
        name="motivo"
        autoComplete="off"
        aria-describedby={idContador}
        value={valor}
        maxLength={limite}
        rows={3}
        onChange={(evento) => aoEscrever(evento.target.value)}
        className="mt-2 w-full rounded-2xl border-2 border-input bg-card px-4 py-3 text-xl outline-none focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_var(--secondary)]"
      />
      <p id={idContador} className="numeros mt-1 text-right text-lg text-muted-foreground">
        {valor.length} de {limite} letras
      </p>

      <BotaoPrincipal className="mt-4" onClick={aoContinuar}>
        Continuar
      </BotaoPrincipal>
    </>
  )
}
