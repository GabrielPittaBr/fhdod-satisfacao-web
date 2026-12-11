// Salvar com aviso e copiar: usados pelas telas de cadastro do painel.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { toast } from 'sonner'
import { ErroApi, mensagemGeral } from '@/lib/api/erro'

/**
 * Grava, recarrega as listas afetadas e avisa o resultado.
 * Com `aoFalhar`, o erro vai para o formulário (campo a campo); sem ele, vira um aviso na tela.
 */
export function useSalvar<TDados, TResultado>(
  acao: (dados: TDados) => Promise<TResultado>,
  opcoes: {
    recarregar: string[]
    sucesso?: string
    aoConcluir?: (resultado: TResultado) => void
    aoFalhar?: (erro: unknown) => void
    /**
     * o que foi enviado ou devolvido é dado do paciente (o telefone, a conversa): some da memória do TanStack Query
     * assim que a tela larga a gravação, em vez de ficar lá por cinco minutos
     */
    dadoDoPaciente?: boolean
  },
) {
  const clienteDeDados = useQueryClient()
  return useMutation({
    mutationFn: acao,
    gcTime: opcoes.dadoDoPaciente ? 0 : undefined,
    onSuccess: (resultado) => {
      if (opcoes.sucesso) toast.success(opcoes.sucesso)
      opcoes.aoConcluir?.(resultado)
    },
    onError: (erro) => (opcoes.aoFalhar ? opcoes.aoFalhar(erro) : toast.error(mensagemGeral(erro))),
    // Recarrega também depois de uma falha: a tela pode já mostrar o que não foi gravado (a ordem das
    // perguntas muda antes da resposta), ou outra pessoa mudou os dados, e a falha veio disso.
    onSettled: () => {
      for (const chave of opcoes.recarregar) void clienteDeDados.invalidateQueries({ queryKey: [chave] })
    },
  })
}

/** Copia para a área de transferência e confirma com um aviso. */
export async function copiar(texto: string, oQue: string) {
  try {
    await navigator.clipboard.writeText(texto)
    // "Copiado: senha provisória", sem concordar com o gênero de cada rótulo
    toast.success(`Copiado: ${oQue.toLocaleLowerCase('pt-BR')}`)
  } catch {
    // fora de HTTPS o navegador bloqueia a cópia: o texto continua na tela para copiar à mão
    toast.error('Não deu para copiar. Selecione o texto e copie manualmente.')
  }
}

/**
 * A API valida de novo o que o formulário já validou. Erros por campo voltam para o campo;
 * o resto (conflito, rede) vira a mensagem geral. Com a `secao`, o formulário é só de uma parte do que a API recebe:
 * em "totem", o erro de `totem.reinicioSegundos` vai para o campo `reinicioSegundos`.
 */
export function aplicarErroDaApi<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'getValues' | 'setError'>,
  erro: unknown,
  secao?: string,
) {
  const nomes = Object.keys(form.getValues())
  const detalhes = (erro instanceof ErroApi ? erro.detalhes : []).flatMap(({ campo, mensagem }) => {
    const nome = nomes.find((n) => campo === (secao ? `${secao}.${n}` : n))
    return nome ? [{ nome, mensagem }] : []
  })
  if (detalhes.length === 0) return form.setError('root', { message: mensagemGeral(erro) })
  detalhes.forEach((d, i) =>
    form.setError(d.nome as Path<T>, { message: d.mensagem }, { shouldFocus: i === 0 }),
  )
}
