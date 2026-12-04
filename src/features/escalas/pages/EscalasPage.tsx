import { useMutation } from '@tanstack/react-query'
import { CircleQuestionMark, Download, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { mensagemGeral } from '@/lib/api/erro'
import type { EscalaConfirmada, PreviaDaEscala } from '@/lib/api/tipos'
import { baixar } from '@/lib/baixar'
import { baixarModelo } from '../api'
import { EscalasImportadas } from '../components/EscalasImportadas'
import { ImportarPlanilha, type FocoDaImportacao } from '../components/ImportarPlanilha'
import { PreviaDaImportacao } from '../components/PreviaDaImportacao'

/** O modelo da planilha, para quem não tem uma. Enquanto ele baixa, o botão continua com o foco. */
function BaixarModelo() {
  const download = useMutation({
    mutationFn: baixarModelo,
    // sem rede, o aviso aparece na hora, em vez de o download esperar a conexão voltar
    networkMode: 'always',
    onSuccess: (arquivo) => {
      baixar(arquivo)
      toast.success('Modelo baixado', { description: arquivo.nome })
    },
    onError: (erro) => toast.error(mensagemGeral(erro, 'Não deu para baixar o modelo agora. Tente de novo.')),
  })
  return (
    <Button
      variant="outline"
      aria-disabled={download.isPending || undefined}
      onClick={() => {
        if (!download.isPending) download.mutate()
      }}
    >
      {download.isPending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Download aria-hidden />}
      {download.isPending ? 'Baixando o modelo…' : 'Baixar o modelo'}
    </Button>
  )
}

/**
 * /painel/escalas: a importação da planilha de escala, em duas etapas (a prévia e a confirmação), e as escalas já
 * importadas. Com a escala no sistema, o detalhe de cada avaliação, em Respostas, mostra quem estava no plantão.
 */
export default function EscalasPage() {
  const [previa, setPrevia] = useState<PreviaDaEscala | null>(null)
  const [gravada, setGravada] = useState<EscalaConfirmada | null>(null)
  const [foco, setFoco] = useState<FocoDaImportacao>(null)

  return (
    <Pagina
      titulo="Escalas"
      descricao="A escala diz quem trabalha em cada setor, dia e turno. Com ela no sistema, o detalhe de cada avaliação, em Respostas, mostra a equipe que estava no plantão. A avaliação fica ligada à equipe, nunca a um profissional sozinho: a pesquisa é anônima e não pergunta quem atendeu."
      acoes={
        <>
          <Button variant="outline" asChild>
            <Link to="/painel/ajuda#escalas">
              <CircleQuestionMark aria-hidden />
              Como importar
            </Link>
          </Button>
          <BaixarModelo />
        </>
      }
    >
      {previa ? (
        <PreviaDaImportacao
          key={previa.id}
          previa={previa}
          aoVoltar={() => {
            setPrevia(null)
            setFoco('arquivo')
          }}
          aoGravar={(escala) => {
            setPrevia(null)
            setGravada(escala)
            setFoco('gravada')
          }}
        />
      ) : (
        <ImportarPlanilha
          gravada={gravada}
          foco={foco}
          aoLer={(lida) => {
            setGravada(null)
            setPrevia(lida)
          }}
        />
      )}
      <EscalasImportadas />
    </Pagina>
  )
}
