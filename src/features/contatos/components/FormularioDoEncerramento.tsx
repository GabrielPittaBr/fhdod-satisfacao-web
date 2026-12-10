import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { FormularioDaJanela } from '@/components/crud'
import { ErroDoFormulario } from '@/components/formulario'
import type { DesfechoDoRetorno, NovoEncerramento, PedidoRetorno } from '@/lib/api/tipos'
import { ROTULO_DESFECHO } from '@/lib/rotulos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { encerrarPedido } from '../api'
import { DESFECHOS, encerramentoSchema } from '../schemas'
import { OpcoesGrandes, TextoDoAtendimento } from './campos'

/**
 * O fim do atendimento: o desfecho e a mensagem que todos veem no lugar do pedido aberto. Se a API recusar (o
 * desfecho não bate com as ligações registradas), a mensagem dela aparece aqui, e o que foi escrito fica.
 */
export function FormularioDoEncerramento({
  pedido,
  desfecho,
  aoAgir,
  aoFechar,
}: {
  pedido: PedidoRetorno
  /** o desfecho já marcado, quando o encerramento vem logo depois de uma ligação atendida */
  desfecho?: DesfechoDoRetorno
  /** a API respondeu, aceitando ou recusando: a lista vai mudar */
  aoAgir: (id: number) => void
  aoFechar: () => void
}) {
  const form = useForm<NovoEncerramento>({
    resolver: zodResolver(encerramentoSchema),
    defaultValues: { desfecho, mensagem: '' },
  })
  const erros = form.formState.errors
  const opcoes = useRef<HTMLFieldSetElement>(null)
  const mensagem = useWatch({ control: form.control, name: 'mensagem' })

  // depois da ligação, o formulário entra na janela que já estava aberta, e o foco vem para o primeiro campo. Quando
  // ele abre a janela, quem faz isso é ela
  const { setFocus } = form
  useEffect(() => {
    if (desfecho) setFocus('desfecho')
  }, [desfecho, setFocus])

  const encerrar = useSalvar((dados: NovoEncerramento) => encerrarPedido(pedido.id, dados), {
    recarregar: ['contatos'],
    dadoDoPaciente: true,
    sucesso: 'Pedido encerrado. Ele está em "Encerrados".',
    aoConcluir: () => {
      aoAgir(pedido.id)
      aoFechar()
    },
    aoFalhar: (erro) => {
      aoAgir(pedido.id)
      aplicarErroDaApi(form, erro)
      // o `setError` não sabe pôr o foco num grupo de opções: ele vai para a que a API recusou
      if (form.getFieldState('desfecho').error)
        opcoes.current?.querySelector<HTMLElement>(':checked')?.focus()
    },
  })

  return (
    <FormularioDaJanela
      aoFechar={aoFechar}
      titulo="Encerrar o pedido"
      descricao="Quem abrir os pedidos de retorno vê como este terminou, com a mensagem, o seu nome e a hora. Depois de encerrado, ele não volta para a fila."
      rotuloSalvar="Encerrar pedido"
      salvando={encerrar.isPending}
      aoEnviar={form.handleSubmit((dados) => encerrar.mutate(dados))}
    >
      <OpcoesGrandes
        grupo={opcoes}
        legenda="Como terminou?"
        opcoes={DESFECHOS}
        rotulos={ROTULO_DESFECHO}
        erro={erros.desfecho?.message}
        registro={form.register('desfecho')}
      />
      <TextoDoAtendimento
        rotulo="Mensagem"
        placeholder="Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno."
        letras={mensagem.length}
        erro={erros.mensagem?.message}
        {...form.register('mensagem')}
      />
      <ErroDoFormulario mensagem={erros.root?.message} />
    </FormularioDaJanela>
  )
}
