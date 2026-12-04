import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, LoaderCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { CampoArquivo, ErroDoFormulario } from '@/components/formulario'
import { Bloco } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import type { EscalaConfirmada, PreviaDaEscala } from '@/lib/api/tipos'
import { listaPorExtenso } from '@/lib/format'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { useSessao } from '@/stores/sessao'
import { importarPlanilha, TIPO_XLSX } from '../api'
import { contagem, periodoDaEscala } from '../textos'

const esquema = z.object({
  arquivo: z
    .custom<FileList | undefined>()
    .refine((arquivos) => !!arquivos?.length, 'Escolha a planilha da escala, em .xlsx'),
})
type Dados = z.infer<typeof esquema>

/** Para onde vai o foco quando o envio volta à tela: o arquivo, depois de desistir da prévia, ou o aviso da gravação. */
export type FocoDaImportacao = 'arquivo' | 'gravada' | null

/** A escala que acabou de ser gravada, em frases: o que entrou, quando vale e o que mudou nas avaliações. */
function EscalaGravada({ escala, focar }: { escala: EscalaConfirmada; focar: boolean }) {
  const aviso = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focar) aviso.current?.focus()
  }, [focar])
  const setores = listaPorExtenso(escala.setores.map((setor) => setor.nome))
  return (
    <div
      ref={aviso}
      tabIndex={-1}
      role="status"
      className="flex scroll-mt-24 gap-3 rounded-lg border border-primary/40 bg-secondary p-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
      <div className="grid min-w-0 gap-1">
        <p className="font-semibold wrap-anywhere">Escala gravada: {escala.arquivoNome}</p>
        <p>
          {contagem(escala.plantoes, 'plantão', 'plantões')} em {setores}. {periodoDaEscala(escala)}.
          {escala.linhasDeFora > 0 &&
            ` ${contagem(escala.linhasDeFora, 'linha ficou', 'linhas ficaram')} de fora.`}
        </p>
        <p>
          {escala.avaliacoesVinculadas === 0
            ? 'Ainda não há avaliações nos dias desta escala. As próximas já chegam ligadas à equipe do plantão.'
            : `Em Respostas, o detalhe de ${contagem(escala.avaliacoesVinculadas, 'avaliação', 'avaliações')} dos dias desta escala passa a mostrar quem estava no plantão.`}
        </p>
      </div>
    </div>
  )
}

/**
 * O envio da planilha. A API lê o arquivo e devolve a prévia, sem mudar nada: só a confirmação grava. O erro de um
 * arquivo que não serve (outro formato, grande demais, sem as colunas) vem da API e aparece embaixo do campo.
 */
export function ImportarPlanilha({
  aoLer,
  gravada,
  foco,
}: {
  aoLer: (previa: PreviaDaEscala) => void
  /** a última escala confirmada nesta visita, para o aviso do que foi gravado */
  gravada: EscalaConfirmada | null
  foco: FocoDaImportacao
}) {
  const sessao = useSessao((s) => s.sessao)
  const form = useForm<Dados>({ resolver: zodResolver(esquema), defaultValues: { arquivo: undefined } })
  const leitura = useSalvar((dados: Dados) => importarPlanilha(dados.arquivo![0]!), {
    // o rascunho entra na lista das escalas
    recarregar: ['escalas'],
    aoConcluir: aoLer,
    aoFalhar: (erro) => aplicarErroDaApi(form, erro),
  })
  const { setFocus } = form
  useEffect(() => {
    if (foco === 'arquivo') setFocus('arquivo')
  }, [foco, setFocus])

  const meusSetores = sessao && !sessao.todosSetores ? sessao.setores.map((setor) => setor.nome) : null

  return (
    <Bloco
      titulo="Importar a planilha"
      descricao="Envie a planilha de escala como o hospital a mantém, com todos os setores, ou o modelo desta página preenchido. Antes de gravar, o sistema mostra uma prévia: nada muda até você confirmar."
    >
      <div className="grid gap-4">
        {gravada && <EscalaGravada escala={gravada} focar={foco === 'gravada'} />}
        <form
          noValidate
          onSubmit={form.handleSubmit((dados) => leitura.mutate(dados))}
          className="grid gap-4"
        >
          <CampoArquivo
            rotulo="Planilha da escala (.xlsx)"
            accept={`.xlsx,${TIPO_XLSX}`}
            dica="Com as colunas Dia da semana (ou Data), Turno, Início, Término, Setor e Profissional, como no modelo. Até 5 MB."
            erro={form.formState.errors.arquivo?.message}
            {...form.register('arquivo')}
          />
          {meusSetores && (
            <p className="text-sm text-muted-foreground">
              {meusSetores.length === 0
                ? 'Você ainda não acompanha nenhum setor: peça a quem administra o sistema para ligar você aos seus setores.'
                : `Você importa só as linhas ${meusSetores.length === 1 ? 'do seu setor' : 'dos seus setores'}, ${listaPorExtenso(meusSetores)}. As outras ficam de fora, com um aviso.`}
            </p>
          )}
          <ErroDoFormulario mensagem={form.formState.errors.root?.message} />
          <div>
            <Button type="submit" disabled={leitura.isPending}>
              {leitura.isPending && <LoaderCircle aria-hidden className="animate-spin" />}
              {leitura.isPending ? 'Lendo a planilha…' : 'Ler a planilha'}
            </Button>
          </div>
        </form>
      </div>
    </Bloco>
  )
}
