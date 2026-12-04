import { useQuery } from '@tanstack/react-query'
import { Lock, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { DialogoFormulario } from '@/components/crud'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Button } from '@/components/ui/button'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { useSessao } from '@/stores/sessao'
import { buscarPerguntaNps, salvarPerguntaNps } from '../api'

function Formulario({ texto, aoFechar }: { texto: string; aoFechar: () => void }) {
  const form = useForm({ defaultValues: { texto } })
  const erros = form.formState.errors
  const salvar = useSalvar((dados: { texto: string }) => salvarPerguntaNps(dados), {
    recarregar: ['pergunta-nps'],
    sucesso: 'Pergunta atualizada',
    aoConcluir: aoFechar,
    aoFalhar: (erro) => aplicarErroDaApi(form, erro),
  })

  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo="Editar a nota de 0 a 10"
      descricao="A última pergunta da pesquisa, a mesma em todos os setores. O texto novo vale nas próximas avaliações; as notas já dadas continuam."
      rotuloSalvar="Salvar pergunta"
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((dados) => salvar.mutate(dados))}
    >
      <CampoTexto rotulo="Pergunta" erro={erros.texto?.message} {...form.register('texto')} />
      <ErroDoFormulario mensagem={erros.root?.message} />
    </DialogoFormulario>
  )
}

/**
 * A nota de 0 a 10, no fim da lista das perguntas gerais: a última pergunta da pesquisa, em todos os setores, a
 * única obrigatória. Não sai da pesquisa nem muda de lugar; só o texto muda, e só por quem cuida de todos os
 * setores. Para os outros, a linha aparece bloqueada.
 */
export function PerguntaNps({ numero }: { numero: number }) {
  const consulta = useQuery({ queryKey: ['pergunta-nps'], queryFn: buscarPerguntaNps })
  const podeMudar = useSessao((s) => s.sessao?.todosSetores ?? false)
  const [editando, setEditando] = useState(false)

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border bg-card p-2">
      <div className="min-w-0 flex-1 px-1">
        <span className="block font-medium wrap-break-word">
          {numero}. {consulta.data?.texto ?? 'Nota de 0 a 10'}
        </span>
        <span className="block text-sm text-muted-foreground">
          Nota de 0 a 10, sempre a última e obrigatória
        </span>
      </div>
      {podeMudar ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Editar a nota de 0 a 10"
          disabled={!consulta.data}
          onClick={() => setEditando(true)}
        >
          <Pencil aria-hidden />
        </Button>
      ) : (
        <span className="flex items-center gap-1.5 px-2 text-sm text-muted-foreground">
          <Lock aria-hidden className="size-4" />
          Bloqueada: só o Super Admin muda
        </span>
      )}
      {editando && consulta.data && (
        <Formulario texto={consulta.data.texto} aoFechar={() => setEditando(false)} />
      )}
    </div>
  )
}
