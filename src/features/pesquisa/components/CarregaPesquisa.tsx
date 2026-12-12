import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Carregando, TelaMensagem } from '@/components/TelaMensagem'
import { ErroApi } from '@/lib/api/erro'
import type { PesquisaPublica } from '@/lib/api/tipos'
import { buscarPesquisa } from '../api'
import { useConsultaDaPesquisa } from '../hooks/useConsultaDaPesquisa'
import { BotaoPrincipal } from './botoes'

/**
 * Busca a pesquisa do setor que vem na URL (do QR Code ou do link) e cuida de carregar e de falhar.
 * Setor inexistente ou inativo mostra uma mensagem amigável, nunca um erro técnico.
 */
export function CarregaPesquisa({
  totem = false,
  children,
}: {
  totem?: boolean
  children: (pesquisa: PesquisaPublica, atualizar: () => void, versao: number) => ReactNode
}) {
  const { setor = '' } = useParams()
  const { consulta, versao } = useConsultaDaPesquisa({
    chave: ['pesquisa', setor],
    buscar: () => buscarPesquisa(setor),
    totem,
  })

  if (consulta.isPending) return <Carregando texto="Abrindo a pesquisa…" />

  if (consulta.isError) {
    const indisponivel = consulta.error instanceof ErroApi && consulta.error.status === 404
    return indisponivel ? (
      <TelaMensagem
        titulo="Esta pesquisa não está disponível"
        acao={
          // no celular, quem leu um QR Code antigo ainda pode avaliar pela pesquisa geral; o totem fica onde está
          !totem && (
            <Link
              to="/avaliar"
              className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
            >
              Escolher o setor na pesquisa geral
            </Link>
          )
        }
      >
        <p>O endereço pode estar incompleto ou a pesquisa deste setor está pausada.</p>
        <p className="mt-2">Aponte a câmera de novo para o QR Code ou peça ajuda na recepção.</p>
      </TelaMensagem>
    ) : (
      <TelaMensagem
        titulo="Não deu para abrir a pesquisa"
        acao={<BotaoPrincipal onClick={() => consulta.refetch()}>Tentar de novo</BotaoPrincipal>}
      >
        <p>Confira a internet do aparelho e tente de novo.</p>
      </TelaMensagem>
    )
  }

  return (
    <>
      <title>{`Avaliação do atendimento: ${consulta.data.setor.nome} | FHDOD`}</title>
      {children(consulta.data, () => void consulta.refetch(), versao)}
    </>
  )
}
