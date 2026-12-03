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
import type { Turno } from '@/lib/api/tipos'
import { horaFalada } from '@/lib/format'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { criarTurno, editarTurno, listarTurnos } from '../api'

const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Informe a hora, como 07:00')
const esquemaTurno = z
  .object({ nome: z.string().trim().min(2, 'Informe o nome do turno'), horaInicio: hora, horaFim: hora })
  .refine((d) => d.horaInicio !== d.horaFim, {
    path: ['horaFim'],
    message: 'O fim precisa ser diferente do início',
  })
type DadosTurno = z.infer<typeof esquemaTurno>

function FormularioTurno({ turno, aoFechar }: { turno: Turno | null; aoFechar: () => void }) {
  const form = useForm<DadosTurno>({
    resolver: zodResolver(esquemaTurno),
    defaultValues: {
      nome: turno?.nome ?? '',
      horaInicio: turno?.horaInicio ?? '',
      horaFim: turno?.horaFim ?? '',
    },
  })
  const erros = form.formState.errors
  const salvar = useSalvar((d: DadosTurno) => (turno ? editarTurno(turno.id, d) : criarTurno(d)), {
    recarregar: ['turnos'],
    sucesso: turno ? 'Turno atualizado' : 'Turno criado',
    aoConcluir: aoFechar,
    aoFalhar: (erro) => aplicarErroDaApi(form, erro),
  })
  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo={turno ? 'Editar turno' : 'Novo turno'}
      descricao="O totem escolhe o turno sozinho pelo horário. Se o fim for menor que o início, o turno atravessa a meia-noite."
      rotuloSalvar={turno ? 'Salvar turno' : 'Criar turno'}
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((d) => salvar.mutate(d))}
    >
      <CampoTexto rotulo="Nome do turno" erro={erros.nome?.message} {...form.register('nome')} />
      <div className="grid grid-cols-2 gap-3">
        <CampoTexto
          rotulo="Começa às"
          type="time"
          erro={erros.horaInicio?.message}
          {...form.register('horaInicio')}
        />
        <CampoTexto
          rotulo="Termina às"
          type="time"
          erro={erros.horaFim?.message}
          {...form.register('horaFim')}
        />
      </div>
      <ErroDoFormulario mensagem={erros.root?.message} />
    </DialogoFormulario>
  )
}

/** /painel/turnos: os turnos do atendimento, usados por todos os setores. */
export default function TurnosPage() {
  const turnos = useQuery({ queryKey: ['turnos'], queryFn: listarTurnos })
  const [turno, setTurno] = useState<Turno | 'novo' | null>(null)

  return (
    <Pagina
      titulo="Turnos"
      descricao="Valem para todos os setores: o paciente escolhe o turno na pesquisa, e o totem escolhe sozinho pela hora. Os horários são provisórios, até o hospital confirmar os oficiais."
      acoes={
        <Button onClick={() => setTurno('novo')}>
          <Plus aria-hidden />
          Novo turno
        </Button>
      }
    >
      <Bloco>
        <Consulta
          consulta={turnos}
          altura="h-40"
          vazio={(lista) => lista.length === 0}
          textoVazio="Nenhum turno cadastrado."
        >
          {(lista) => (
            <ul className="grid gap-2">
              {lista.map((t) => (
                <li key={t.id} className="flex items-center gap-2 rounded-lg border px-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium wrap-break-word">{t.nome}</span>
                    <span className="numeros block text-sm text-muted-foreground">
                      das {horaFalada(t.horaInicio)} às {horaFalada(t.horaFim)}
                      {t.horaFim < t.horaInicio && ' do dia seguinte'}
                    </span>
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar o turno ${t.nome}`}
                    onClick={() => setTurno(t)}
                  >
                    <Pencil aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Consulta>
      </Bloco>

      {turno && <FormularioTurno turno={turno === 'novo' ? null : turno} aoFechar={() => setTurno(null)} />}
    </Pagina>
  )
}
