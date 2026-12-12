import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { numero } from '@/lib/format'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { LEITURAS_DOS_LIMITES, mudarConfiguracoes } from '../api'
import {
  mudancasDaSecao,
  textosSchema,
  valoresDaSecao,
  type DadosDosTextos,
  type TextosDasConfiguracoes,
} from '../schemas'
import { BotaoSalvar, QuandoVale, VoltarAoPadrao } from './partes'

const ROTULO = 'Tamanho máximo dos textos, em letras'

/** O tamanho máximo do que o paciente escreve na pesquisa. O "Salvar" grava a seção, só se o número mudou. */
export function FormularioDosTextos({ textos }: { textos: TextosDasConfiguracoes }) {
  const clienteDeDados = useQueryClient()
  const form = useForm<DadosDosTextos>({
    resolver: zodResolver(textosSchema(textos)),
    values: valoresDaSecao(textos),
    resetOptions: { keepDirtyValues: true, keepErrors: true },
  })
  const digitado = useWatch({ control: form.control, name: 'limiteCaracteres' })
  const erros = form.formState.errors
  const { minimo, maximo, padrao } = textos.limiteCaracteres

  const salvar = useSalvar((mudancas: Partial<DadosDosTextos>) => mudarConfiguracoes({ textos: mudancas }), {
    recarregar: ['configuracoes', 'auditoria', ...LEITURAS_DOS_LIMITES],
    sucesso: 'Configurações salvas',
    aoConcluir: (configuracoes) => {
      clienteDeDados.setQueryData(['configuracoes'], configuracoes)
      form.reset(valoresDaSecao(configuracoes.textos ?? textos))
    },
    aoFalhar: (erro) => aplicarErroDaApi(form, erro, 'textos'),
  })

  function enviar(dados: DadosDosTextos) {
    if (salvar.isPending) return
    const mudancas = mudancasDaSecao(dados, textos)
    if (mudancas) salvar.mutate(mudancas)
    else toast.info('Nada mudou: o tamanho já é este.')
  }

  return (
    <form noValidate className="grid max-w-[70ch] gap-5" onSubmit={form.handleSubmit(enviar)}>
      <div className="grid justify-items-start gap-1.5">
        <CampoTexto
          rotulo={ROTULO}
          type="number"
          inputMode="numeric"
          min={minimo}
          max={maximo}
          className="max-w-28"
          dica={`Quanto o paciente pode escrever no que não foi bom, no comentário do fim e nas perguntas de resposta escrita. De ${numero(minimo)} a ${numero(maximo)}; o padrão é ${numero(padrao)}.`}
          erro={erros.limiteCaracteres?.message}
          // a roda do mouse mudaria o número do campo em foco sem a pessoa perceber, ao rolar a página
          onWheel={(evento) => evento.currentTarget.blur()}
          {...form.register('limiteCaracteres', { valueAsNumber: true })}
        />
        {digitado !== padrao && (
          <VoltarAoPadrao
            nome={ROTULO}
            aoVoltar={() => {
              form.setValue('limiteCaracteres', padrao, { shouldDirty: true, shouldValidate: true })
              form.setFocus('limiteCaracteres')
            }}
          />
        )}
      </div>

      <QuandoVale>
        <p>
          Na próxima vez que a pesquisa abrir: no celular, quando a pessoa abre o link; no totem, quando ele
          recomeça. Quem já está respondendo termina com o tamanho de antes, e os textos já enviados não
          mudam.
        </p>
      </QuandoVale>

      <ErroDoFormulario mensagem={erros.root?.message} />
      <BotaoSalvar salvando={salvar.isPending} />
    </form>
  )
}
