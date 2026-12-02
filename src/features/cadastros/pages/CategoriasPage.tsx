import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { DialogoFormulario } from '@/components/crud'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import type { Categoria } from '@/lib/api/tipos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { cn } from '@/lib/utils'
import { criarCategoria, editarCategoria, listarCategorias } from '../api'

const esquemaCategoria = z.object({ nome: z.string().trim().min(2, 'Informe o nome da categoria') })
type DadosCategoria = z.infer<typeof esquemaCategoria>

function FormularioCategoria({ categoria, aoFechar }: { categoria: Categoria | null; aoFechar: () => void }) {
  const form = useForm<DadosCategoria>({
    resolver: zodResolver(esquemaCategoria),
    defaultValues: { nome: categoria?.nome ?? '' },
  })
  const salvar = useSalvar(
    (d: DadosCategoria) => (categoria ? editarCategoria(categoria.id, d) : criarCategoria(d.nome)),
    {
      recarregar: ['categorias'],
      sucesso: categoria ? 'Categoria atualizada' : 'Categoria criada',
      aoConcluir: aoFechar,
      aoFalhar: (erro) => aplicarErroDaApi(form, erro),
    },
  )
  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo={categoria ? 'Editar categoria' : 'Nova categoria'}
      descricao="A categoria agrupa perguntas da mesma etapa do atendimento em todos os setores."
      rotuloSalvar={categoria ? 'Salvar categoria' : 'Criar categoria'}
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((d) => salvar.mutate(d))}
    >
      <CampoTexto
        rotulo="Nome da categoria"
        erro={form.formState.errors.nome?.message}
        {...form.register('nome')}
      />
      <ErroDoFormulario mensagem={form.formState.errors.root?.message} />
    </DialogoFormulario>
  )
}

/** /painel/categorias: as etapas do atendimento, usadas por todos os setores. */
export default function CategoriasPage() {
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias })
  const [categoria, setCategoria] = useState<Categoria | 'nova' | null>(null)
  const status = useSalvar(
    ({ id, ativa }: { id: number; ativa: boolean }) => editarCategoria(id, { ativa }),
    { recarregar: ['categorias'] },
  )

  return (
    <Pagina
      titulo="Categorias"
      descricao="As etapas do atendimento, iguais em todos os setores: cada pergunta tem a sua, e os indicadores comparam os setores por elas. Nada é apagado: a categoria que sai de uso fica inativa, e o histórico continua inteiro."
      acoes={
        <Button onClick={() => setCategoria('nova')}>
          <Plus aria-hidden />
          Nova categoria
        </Button>
      }
    >
      <Bloco>
        <Consulta
          consulta={categorias}
          altura="h-64"
          vazio={(lista) => lista.length === 0}
          textoVazio="Nenhuma categoria cadastrada."
        >
          {(lista) => (
            <ul className="grid gap-2">
              {lista.map((c) => (
                <li
                  key={c.id}
                  className={cn(
                    'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2',
                    !c.ativa && 'bg-muted',
                  )}
                >
                  <span
                    className={cn(
                      'min-w-0 flex-1 font-medium wrap-break-word',
                      !c.ativa && 'text-muted-foreground',
                    )}
                  >
                    {c.nome}
                    {!c.ativa && <span className="font-normal"> (inativa)</span>}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar a categoria ${c.nome}`}
                    onClick={() => setCategoria(c)}
                  >
                    <Pencil aria-hidden />
                  </Button>
                  <Button
                    variant="outline"
                    disabled={status.isPending}
                    onClick={() => status.mutate({ id: c.id, ativa: !c.ativa })}
                  >
                    {c.ativa ? 'Desativar' : 'Ativar'}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Consulta>
      </Bloco>

      {categoria && (
        <FormularioCategoria
          categoria={categoria === 'nova' ? null : categoria}
          aoFechar={() => setCategoria(null)}
        />
      )}
    </Pagina>
  )
}
