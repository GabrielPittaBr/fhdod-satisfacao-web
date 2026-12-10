import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { FormularioDaJanela } from '@/components/crud'
import { ErroDoFormulario } from '@/components/formulario'
import type { PedidoRetorno } from '@/lib/api/tipos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { devolverPedido } from '../api'
import { devolucaoSchema, textoOpcional } from '../schemas'
import { TextoDoAtendimento } from './campos'

type Dados = z.infer<typeof devolucaoSchema>

/**
 * A confirmação de devolver o pedido para a fila, com um motivo opcional. É a mesma para quem está com o pedido
 * ("Devolver para a fila") e para o Super Admin no de outra pessoa ("Liberar").
 */
export function FormularioDaDevolucao({
  pedido,
  liberando,
  aoAgir,
  aoFechar,
}: {
  pedido: PedidoRetorno
  liberando: boolean
  /** a API respondeu, aceitando ou recusando: a lista vai mudar */
  aoAgir: (id: number) => void
  aoFechar: () => void
}) {
  const form = useForm<Dados>({ resolver: zodResolver(devolucaoSchema), defaultValues: { observacao: '' } })
  const erros = form.formState.errors
  const observacao = useWatch({ control: form.control, name: 'observacao' })
  const nome = pedido.responsavel?.nome ?? 'outra pessoa'

  const devolver = useSalvar(
    (dados: Dados) => devolverPedido(pedido.id, { observacao: textoOpcional(dados.observacao) }),
    {
      recarregar: ['contatos'],
      dadoDoPaciente: true,
      sucesso: liberando ? 'Pedido liberado. Ele voltou para a fila.' : 'Pedido devolvido para a fila',
      aoConcluir: () => {
        aoAgir(pedido.id)
        aoFechar()
      },
      aoFalhar: (erro) => {
        aoAgir(pedido.id)
        aplicarErroDaApi(form, erro)
      },
    },
  )

  return (
    <FormularioDaJanela
      aoFechar={aoFechar}
      titulo={liberando ? 'Liberar este pedido?' : 'Devolver este pedido para a fila?'}
      descricao={
        liberando
          ? `O pedido está com ${nome}. Ele volta para a fila, e qualquer pessoa da equipe pode assumir. As ligações registradas continuam no histórico.`
          : 'Qualquer pessoa da equipe pode assumir o pedido depois. As ligações registradas continuam no histórico.'
      }
      rotuloSalvar={liberando ? 'Liberar pedido' : 'Devolver para a fila'}
      salvando={devolver.isPending}
      aoEnviar={form.handleSubmit((dados) => devolver.mutate(dados))}
    >
      <TextoDoAtendimento
        rotulo="Motivo (opcional)"
        letras={observacao.length}
        erro={erros.observacao?.message}
        {...form.register('observacao')}
      />
      <ErroDoFormulario mensagem={erros.root?.message} />
    </FormularioDaJanela>
  )
}
