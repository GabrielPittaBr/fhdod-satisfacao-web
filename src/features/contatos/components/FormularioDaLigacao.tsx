import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'
import { FormularioDaJanela } from '@/components/crud'
import { ErroDoFormulario } from '@/components/formulario'
import type { PedidoRetorno } from '@/lib/api/tipos'
import { ROTULO_RESULTADO_DA_LIGACAO } from '@/lib/rotulos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { registrarLigacao } from '../api'
import { ligacaoSchema, RESULTADOS, textoOpcional } from '../schemas'
import { OpcoesGrandes, TextoDoAtendimento } from './campos'

type Dados = z.infer<typeof ligacaoSchema>

/** Uma tentativa de ligação: se a pessoa atendeu e, quando atendeu, como foi a conversa. */
export function FormularioDaLigacao({
  pedido,
  aoAgir,
  aoRegistrar,
  aoFechar,
}: {
  pedido: PedidoRetorno
  /** a API respondeu, aceitando ou recusando: a lista vai mudar */
  aoAgir: (id: number) => void
  aoRegistrar: (atendeu: boolean) => void
  aoFechar: () => void
}) {
  const form = useForm<Dados>({ resolver: zodResolver(ligacaoSchema), defaultValues: { observacao: '' } })
  const erros = form.formState.errors
  const resultado = useWatch({ control: form.control, name: 'resultado' })
  const observacao = useWatch({ control: form.control, name: 'observacao' })
  const opcional = Boolean(resultado) && resultado !== 'ATENDEU'

  const registrar = useSalvar(
    (dados: Dados) =>
      registrarLigacao(pedido.id, {
        resultado: dados.resultado,
        observacao: textoOpcional(dados.observacao),
      }),
    {
      recarregar: ['contatos'],
      dadoDoPaciente: true,
      aoConcluir: (atualizado) => {
        const atendeu = atualizado.ultimaLigacao?.resultado === 'ATENDEU'
        // quando a pessoa atendeu, quem confirma é a própria janela, com a oferta de encerrar
        if (!atendeu) toast.success('Ligação registrada')
        aoAgir(pedido.id)
        aoRegistrar(atendeu)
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
      titulo="Registrar ligação"
      descricao="Cada tentativa fica no histórico do pedido, com o seu nome e a hora de agora."
      rotuloSalvar="Registrar ligação"
      salvando={registrar.isPending}
      aoEnviar={form.handleSubmit((dados) => registrar.mutate(dados))}
    >
      <OpcoesGrandes
        legenda="O que aconteceu?"
        opcoes={RESULTADOS}
        rotulos={ROTULO_RESULTADO_DA_LIGACAO}
        erro={erros.resultado?.message}
        className="grid-cols-2"
        // trocar "Atendeu" por "Não atendeu" tira o aviso do texto, que deixa de ser obrigatório
        registro={form.register('resultado', { deps: ['observacao'] })}
      />
      <TextoDoAtendimento
        rotulo={opcional ? 'Como foi a conversa? (opcional)' : 'Como foi a conversa?'}
        letras={observacao.length}
        erro={erros.observacao?.message}
        {...form.register('observacao')}
      />
      <ErroDoFormulario mensagem={erros.root?.message} />
    </FormularioDaJanela>
  )
}
