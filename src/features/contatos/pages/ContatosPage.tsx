import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Confirmacao } from '@/components/crud'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { mensagemGeral } from '@/lib/api/erro'
import type { PedidoRetorno } from '@/lib/api/tipos'
import { useSalvar } from '@/lib/salvar'
import { useSessao } from '@/stores/sessao'
import { contagemDaAba, dadosDaAba } from '../abas'
import { PEDIDOS_POR_PAGINA, revelarTelefone } from '../api'
import { idDoPedido, idDoTelefone, quemAtende } from '../atendimento'
import { AbasDosPedidos } from '../components/AbasDosPedidos'
import { CartaoDoPedido } from '../components/CartaoDoPedido'
import { DialogoDoAtendimento, type AcaoComDialogo } from '../components/DialogoDoAtendimento'
import { useAba, usePedidos } from '../hooks/usePedidos'

/**
 * /painel/contatos: a fila de trabalho da Ouvidoria. Quem vai ligar assume o pedido, revela o telefone, registra
 * cada ligação e encerra com uma mensagem. Quem pode fazer o quê é a API que decide.
 */
export default function ContatosPage() {
  const aba = useAba()
  // a página vale só para a aba em que foi escolhida: trocar de aba volta para a primeira
  const [escolhida, setEscolhida] = useState({ aba, pagina: 1 })
  if (escolhida.aba !== aba) setEscolhida({ aba, pagina: 1 })
  const pagina = escolhida.aba === aba ? escolhida.pagina : 1

  const consulta = usePedidos(aba, pagina)
  const total = consulta.data?.meta.total ?? 0
  const paginas = Math.max(1, Math.ceil(total / PEDIDOS_POR_PAGINA))
  // o último pedido da última página saiu da aba (foi assumido ou encerrado): a página de antes vira a última
  if (consulta.data && !consulta.isPlaceholderData && pagina > paginas) setEscolhida({ aba, pagina: paginas })

  const sessao = useSessao((s) => s.sessao)
  const quem = sessao && quemAtende(sessao)

  const [revelando, setRevelando] = useState<PedidoRetorno | null>(null)
  const [dialogo, setDialogo] = useState<{ acao: AcaoComDialogo; pedido: PedidoRetorno } | null>(null)
  // números revelados ficam só na memória desta tela: ao sair, voltam a ficar mascarados
  const [revelados, setRevelados] = useState<Record<number, string>>({})

  const revelacao = useSalvar(async (id: number) => ({ id, telefone: await revelarTelefone(id) }), {
    recarregar: ['contatos'],
    dadoDoPaciente: true,
    aoConcluir: ({ id, telefone }) => setRevelados((atuais) => ({ ...atuais, [id]: telefone })),
    aoFalhar: (erro) => toast.error(mensagemGeral(erro, 'Não deu para revelar o telefone agora.')),
  })

  const contagem = useRef<HTMLParagraphElement>(null)
  /** O cartão do pedido, se ele continua na lista, ou a contagem, no começo dela. */
  const lugarDoPedido = (id: number) => document.getElementById(idDoPedido(id)) ?? contagem.current

  /** Quando a API responde antes de a confirmação fechar, o número já entrou no lugar do "Revelar telefone". */
  const lugarDoTelefone = () => {
    const id = revelacao.variables
    return id === undefined ? null : (document.getElementById(idDoTelefone(id)) ?? lugarDoPedido(id))
  }

  // Depois de uma ação, o botão usado pode sair da tela com o cartão (o pedido assumido sai da fila) ou sozinho (o
  // "Assumir" dá lugar ao "Registrar ligação"), e o foco cairia no começo da página. Quando a lista nova chega e o
  // foco se perdeu, ele vai para o lugar do pedido.
  const pedidoDaAcao = useRef<number | null>(null)
  const aoAgir = (id: number) => {
    pedidoDaAcao.current = id
  }
  useEffect(() => {
    const id = pedidoDaAcao.current
    if (id === null) return
    pedidoDaAcao.current = null
    if (document.activeElement === document.body) lugarDoPedido(id)?.focus()
  }, [consulta.data])

  /** Troca de página e leva o foco para o começo da lista, que é onde a página nova começa a ser lida. */
  function irPara(nova: number) {
    setEscolhida({ aba, pagina: nova })
    contagem.current?.focus()
  }

  return (
    <Pagina
      titulo="Pedidos de retorno"
      descricao="Pessoas que deixaram o telefone e autorizaram o contato do hospital. Assuma um pedido para ver o número, registre cada ligação e encerre no fim. Cada telefone revelado fica registrado."
    >
      <AbasDosPedidos atual={aba} />
      <Bloco>
        {/* sempre na tela, para o leitor de tela anunciar a contagem nova ao trocar de aba ou agir num pedido */}
        <p
          ref={contagem}
          tabIndex={-1}
          role="status"
          className="mb-3 min-h-5 scroll-mt-24 text-sm text-muted-foreground"
        >
          {aba && consulta.data && contagemDaAba(aba, total)}
        </p>
        {aba === null || !quem ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <Consulta
            consulta={consulta}
            altura="h-72"
            vazio={(lista) => lista.meta.total === 0}
            textoVazio={dadosDaAba(aba).vazia}
          >
            {({ data: pedidos }) => (
              <>
                <ul className="grid gap-3">
                  {pedidos.map((pedido) => (
                    <CartaoDoPedido
                      key={pedido.id}
                      pedido={pedido}
                      quem={quem}
                      telefone={revelados[pedido.id]}
                      revelando={revelacao.isPending && revelacao.variables === pedido.id}
                      aoRevelar={() => setRevelando(pedido)}
                      aoAbrir={(acao) => setDialogo({ acao, pedido })}
                      aoAgir={aoAgir}
                    />
                  ))}
                </ul>
                {paginas > 1 && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="numeros text-sm text-muted-foreground">
                      Página {pagina} de {paginas}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" disabled={pagina <= 1} onClick={() => irPara(pagina - 1)}>
                        Anterior
                      </Button>
                      <Button
                        variant="outline"
                        disabled={pagina >= paginas}
                        onClick={() => irPara(pagina + 1)}
                      >
                        Próxima
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </Consulta>
        )}
      </Bloco>

      <Confirmacao
        aberta={revelando !== null}
        aoFechar={() => setRevelando(null)}
        titulo="Revelar o telefone desta pessoa?"
        descricao="A consulta fica registrada com o seu nome, a data e a hora. Use o número só para dar o retorno que a pessoa pediu."
        rotuloConfirmar="Revelar telefone"
        aoConfirmar={() => revelando && revelacao.mutate(revelando.id)}
        focoReserva={lugarDoTelefone}
      />
      {dialogo && (
        <DialogoDoAtendimento
          acao={dialogo.acao}
          pedido={dialogo.pedido}
          aoAgir={aoAgir}
          aoFechar={() => setDialogo(null)}
          focoReserva={() => lugarDoPedido(dialogo.pedido.id)}
        />
      )}
    </Pagina>
  )
}
