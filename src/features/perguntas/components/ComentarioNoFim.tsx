import { useQuery } from '@tanstack/react-query'
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { DialogoFormulario } from '@/components/crud'
import { ErroDoFormulario } from '@/components/formulario'
import { Bloco, Consulta } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import type { SugestoesDoComentario, TipoComentario } from '@/lib/api/tipos'
import { ROTULO_COMENTARIO } from '@/lib/rotulos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { useSessao } from '@/stores/sessao'
import { buscarSugestoesDoComentario, salvarSugestoesDoComentario } from '../api'
import { CATALOGO_DO_COMENTARIO } from '../sugestoes'
import { EscolhaDeSugestoes } from './EscolhaDeSugestoes'

// A mesma ordem dos botões do comentário na pesquisa: elogio primeiro, com o mesmo destaque da reclamação.
const TIPOS: TipoComentario[] = ['ELOGIO', 'RECLAMACAO', 'SUGESTAO', 'OUTRO']

/** "do elogio", "da reclamação": o nome do tipo na frase, sem errar o gênero da palavra. */
const DO_TIPO: Record<TipoComentario, string> = {
  ELOGIO: 'do elogio',
  RECLAMACAO: 'da reclamação',
  SUGESTAO: 'da sugestão',
  OUTRO: 'de outro comentário',
}

/**
 * As frases de um tipo de comentário. O formulário tem só a lista desse tipo, com o nome do tipo como campo: é
 * ali que a API põe o erro dela (`RECLAMACAO`...). As outras três listas vão como estavam, porque o `PUT` troca as
 * quatro juntas.
 */
function FormularioDoTipo({
  tipo,
  sugestoes,
  aoFechar,
}: {
  tipo: TipoComentario
  sugestoes: SugestoesDoComentario
  aoFechar: () => void
}) {
  const form = useForm<Partial<SugestoesDoComentario>>({ defaultValues: { [tipo]: sugestoes[tipo] } })
  const lista = useWatch({ control: form.control, name: tipo }) ?? []
  const erros = form.formState.errors

  const salvar = useSalvar(
    (frases: string[]) => salvarSugestoesDoComentario({ ...sugestoes, [tipo]: frases }),
    {
      recarregar: ['sugestoes-do-comentario'],
      sucesso: 'Sugestões salvas',
      aoConcluir: aoFechar,
      aoFalhar: (erro) => aplicarErroDaApi(form, erro),
    },
  )

  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo={`Sugestões ${DO_TIPO[tipo]}`}
      descricao={`Quando a pessoa escolhe "${ROTULO_COMENTARIO[tipo]}" no comentário, a pesquisa de todos os setores mostra estas frases acima da caixa de texto. Sem nenhuma marcada, fica só a caixa.`}
      rotuloSalvar="Salvar sugestões"
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((dados) => salvar.mutate(dados[tipo] ?? []))}
    >
      <EscolhaDeSugestoes
        legenda={`Frases ${DO_TIPO[tipo]}`}
        catalogo={CATALOGO_DO_COMENTARIO[tipo]}
        valor={lista}
        erro={erros[tipo]?.message}
        aoMudar={(nova) => {
          form.setValue(tipo, nova, { shouldDirty: true })
          form.clearErrors(tipo)
        }}
      />
      <ErroDoFormulario mensagem={erros.root?.message} />
    </DialogoFormulario>
  )
}

/**
 * "Comentário no fim da pesquisa", na página de Perguntas: as frases prontas de cada tipo de comentário, que a
 * pesquisa mostra depois da nota de 0 a 10. Como a nota, são as mesmas em todos os setores. Cada tipo se edita no
 * seu formulário, com as mesmas regras do motivo: até 5 frases, sem repetir. Só quem cuida de todos os setores
 * muda; o Gestor vê as frases, sem o "Editar".
 */
export function ComentarioNoFim() {
  const consulta = useQuery({
    queryKey: ['sugestoes-do-comentario'],
    queryFn: buscarSugestoesDoComentario,
  })
  const podeMudar = useSessao((s) => s.sessao?.todosSetores ?? false)
  const [editando, setEditando] = useState<TipoComentario | null>(null)

  return (
    <Bloco
      titulo="Comentário no fim da pesquisa"
      descricao={`Depois da nota de 0 a 10, a pessoa pode deixar um comentário. Para cada tipo, até 5 frases prontas: ela toca numa, e a frase vai para a caixa de texto, onde dá para mudar. Valem para todos os setores${podeMudar ? '' : ', e quem as muda é o Super Admin'}.`}
    >
      <Consulta consulta={consulta} altura="h-40">
        {(sugestoes) => (
          <div className="@container">
            <ul className="grid gap-3 @xl:grid-cols-2">
              {TIPOS.map((tipo) => {
                const frases = sugestoes[tipo]
                return (
                  <li key={tipo} className="grid content-start gap-2 rounded-lg border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">{ROTULO_COMENTARIO[tipo]}</h3>
                      {podeMudar && (
                        <Button
                          variant="outline"
                          aria-label={`Editar as sugestões ${DO_TIPO[tipo]}`}
                          onClick={() => setEditando(tipo)}
                        >
                          <Pencil aria-hidden />
                          Editar
                        </Button>
                      )}
                    </div>
                    {frases.length > 0 ? (
                      <ul className="flex flex-wrap gap-1.5" aria-label={`Frases ${DO_TIPO[tipo]}`}>
                        {frases.map((frase) => (
                          <li
                            key={frase}
                            className="max-w-full rounded-full bg-secondary px-2.5 py-0.5 text-sm break-words"
                          >
                            {frase}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Sem sugestões: a pesquisa mostra só a caixa de texto.
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </Consulta>

      {editando && consulta.data && (
        <FormularioDoTipo tipo={editando} sugestoes={consulta.data} aoFechar={() => setEditando(null)} />
      )}
    </Bloco>
  )
}
