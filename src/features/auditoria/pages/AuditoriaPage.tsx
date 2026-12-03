import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { numero } from '@/lib/format'
import { listarAcoes } from '../api'
import { FiltrosDoRegistro } from '../components/FiltrosDoRegistro'
import { LinhaDaAcao } from '../components/LinhaDaAcao'
import { useFiltrosDoRegistro } from '../filtros'

const POR_PAGINA = 20

/** /painel/auditoria: quem fez o quê no painel e quando, da ação mais recente para a mais antiga. */
export default function AuditoriaPage() {
  const estado = useFiltrosDoRegistro()
  const { filtros } = estado
  // a página vale só para os filtros com que foi escolhida: mudar um filtro (pela tela ou pelo endereço) volta
  // para a primeira
  const chave = JSON.stringify(filtros)
  const [escolhida, setEscolhida] = useState({ chave, pagina: 1 })
  const pagina = escolhida.chave === chave ? escolhida.pagina : 1
  const contagem = useRef<HTMLParagraphElement>(null)

  const pedido = { ...filtros, pagina, porPagina: POR_PAGINA }
  const consulta = useQuery({
    queryKey: ['auditoria', 'acoes', pedido],
    queryFn: () => listarAcoes(pedido),
    placeholderData: keepPreviousData,
  })
  const total = consulta.data?.meta.total ?? 0
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA))

  /** Troca de página e leva o foco para o começo da lista, que é onde a página nova começa a ser lida. */
  function irPara(nova: number) {
    setEscolhida({ chave, pagina: nova })
    contagem.current?.focus()
  }

  return (
    <Pagina
      titulo="Registro de ações"
      descricao="Quem fez o quê no painel e quando, da ação mais recente para a mais antiga, no horário de Brasília. Aparecem as ações que o seu perfil pode ver."
    >
      <FiltrosDoRegistro {...estado} />

      <Bloco>
        <Consulta
          consulta={consulta}
          altura="h-96"
          vazio={(lista) => lista.data.length === 0}
          textoVazio="Nenhuma ação com esses filtros. Tente um período maior ou tire algum filtro."
        >
          {(lista) => (
            <>
              <p
                ref={contagem}
                tabIndex={-1}
                role="status"
                className="mb-4 scroll-mt-24 text-sm text-muted-foreground"
              >
                {numero(total)} {total === 1 ? 'ação encontrada' : 'ações encontradas'}
              </p>
              <ol className="@container">
                {lista.data.map((acao) => (
                  <LinhaDaAcao key={acao.id} acao={acao} />
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <p className="numeros text-sm text-muted-foreground">
                  Página {pagina} de {paginas}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={pagina === 1} onClick={() => irPara(pagina - 1)}>
                    Anterior
                  </Button>
                  <Button variant="outline" disabled={pagina >= paginas} onClick={() => irPara(pagina + 1)}>
                    Próxima
                  </Button>
                </div>
              </div>
            </>
          )}
        </Consulta>
      </Bloco>
    </Pagina>
  )
}
