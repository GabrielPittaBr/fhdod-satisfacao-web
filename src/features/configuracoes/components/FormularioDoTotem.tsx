import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Button } from '@/components/ui/button'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { mudarConfiguracoes } from '../api'
import {
  mudancasDoTotem,
  totemSchema,
  valoresDoTotem,
  type DadosDoTotem,
  type TemposDoTotem,
} from '../schemas'

const CAMPOS: { nome: keyof TemposDoTotem; rotulo: string; explicacao: string }[] = [
  {
    nome: 'reinicioSegundos',
    rotulo: 'Tempo do agradecimento, em segundos',
    explicacao:
      'No fim da avaliação, quanto tempo o agradecimento fica na tela antes de a pesquisa recomeçar para a próxima pessoa.',
  },
  {
    nome: 'inatividadeSegundos',
    rotulo: 'Tempo sem toque, em segundos',
    explicacao:
      'No meio da avaliação, quanto tempo o aparelho espera sem ninguém tocar na tela até perguntar "Ainda está aí?". Sem resposta, a pesquisa recomeça.',
  },
]

/** Os dois tempos do totem. O "Salvar" grava a seção, só com o que mudou. */
export function FormularioDoTotem({ totem }: { totem: TemposDoTotem }) {
  const clienteDeDados = useQueryClient()
  const form = useForm<DadosDoTotem>({
    resolver: zodResolver(totemSchema(totem)),
    // se outra pessoa mudou um tempo, a busca seguinte atualiza o campo em que ninguém mexeu aqui; o que foi
    // digitado e os erros ficam
    values: valoresDoTotem(totem),
    resetOptions: { keepDirtyValues: true, keepErrors: true },
  })
  const digitados = useWatch({ control: form.control })
  const erros = form.formState.errors

  const salvar = useSalvar((mudancas: Partial<DadosDoTotem>) => mudarConfiguracoes({ totem: mudancas }), {
    recarregar: ['configuracoes', 'auditoria'],
    sucesso: 'Configurações salvas',
    aoConcluir: (configuracoes) => {
      clienteDeDados.setQueryData(['configuracoes'], configuracoes)
      form.reset(valoresDoTotem(configuracoes.totem))
    },
    aoFalhar: (erro) => aplicarErroDaApi(form, erro, 'totem'),
  })

  function enviar(dados: DadosDoTotem) {
    if (salvar.isPending) return
    const mudancas = mudancasDoTotem(dados, totem)
    if (mudancas) salvar.mutate(mudancas)
    else toast.info('Nada mudou: os tempos já são estes.')
  }

  return (
    <form noValidate className="grid max-w-[70ch] gap-5" onSubmit={form.handleSubmit(enviar)}>
      {CAMPOS.map(({ nome, rotulo, explicacao }) => {
        const { minimo, maximo, padrao } = totem[nome]
        return (
          <div key={nome} className="grid justify-items-start gap-1.5">
            <CampoTexto
              rotulo={rotulo}
              type="number"
              inputMode="numeric"
              min={minimo}
              max={maximo}
              className="max-w-28"
              dica={`${explicacao} De ${minimo} a ${maximo}; o padrão é ${padrao}.`}
              erro={erros[nome]?.message}
              // a roda do mouse mudaria o número do campo em foco sem a pessoa perceber, ao rolar a página
              onWheel={(evento) => evento.currentTarget.blur()}
              {...form.register(nome, { valueAsNumber: true })}
            />
            {digitados[nome] !== padrao && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Voltar ao padrão: ${rotulo}`}
                onClick={() => {
                  form.setValue(nome, padrao, { shouldDirty: true, shouldValidate: true })
                  // o botão some: o foco vai para o campo que ele mudou
                  form.setFocus(nome)
                }}
              >
                Voltar ao padrão
              </Button>
            )}
          </div>
        )
      })}

      <div className="grid gap-1.5 text-sm text-muted-foreground">
        <h3 className="font-semibold text-foreground">Quando a mudança vale</h3>
        <p>
          Cada totem busca os tempos ao recomeçar. A avaliação que já está na tela ainda usa os antigos, e a
          primeira de um totem que estava parado na abertura, também. Para valer na hora, recarregue a página
          no aparelho.
        </p>
      </div>

      <ErroDoFormulario mensagem={erros.root?.message} />
      {/* sem o `disabled`, que tiraria o foco do botão: quem salva pelo teclado continua nele */}
      <Button
        type="submit"
        className="justify-self-start aria-disabled:opacity-50"
        aria-disabled={salvar.isPending || undefined}
      >
        {salvar.isPending ? 'Salvando…' : 'Salvar'}
      </Button>
    </form>
  )
}
