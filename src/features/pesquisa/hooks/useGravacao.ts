import { useEffect, useReducer, useRef } from 'react'
import { ErroApi } from '@/lib/api/erro'
import type { Canal } from '@/lib/api/tipos'
import { apagarResposta, enviarResposta, gravarResposta } from '../api'
import { novaChave, type AcaoFluxo } from '../fluxo'
import type { Avaliacao, Gravacao } from '../gravacao'

/** Esperas antes de cada nova tentativa de uma gravação que falhou. Depois delas, fica para o próximo toque. */
const ESPERAS_MS = [1_000, 3_000]

/** Sem rede, servidor fora ou limite de pedidos: vale tentar de novo. Um 4xx não muda repetindo. */
const valeTentarDeNovo = (erro: unknown) =>
  !(erro instanceof ErroApi) || erro.status === 0 || erro.status === 429 || erro.status >= 500

const esperar = (ms: number, sinal: AbortSignal) =>
  new Promise<void>((pronto) => {
    const relogio = setTimeout(pronto, ms)
    sinal.addEventListener('abort', () => (clearTimeout(relogio), pronto()), { once: true })
  })

/** Faz o pedido e, se ele falhar, tenta de novo depois de cada espera, enquanto `seguir` disser que vale. */
async function comNovasTentativas<T>(
  fazer: () => Promise<T>,
  sinal: AbortSignal,
  seguir: () => boolean,
): Promise<T> {
  for (let tentativa = 0; ; tentativa++) {
    try {
      return await fazer()
    } catch (erro) {
      const espera = ESPERAS_MS[tentativa]
      if (espera === undefined || !valeTentarDeNovo(erro) || sinal.aborted || !seguir()) throw erro
      await esperar(espera, sinal)
      if (sinal.aborted || !seguir()) throw erro
    }
  }
}

/** Uma tarefa da fila: a gravação de uma resposta ou a da nota. `valendo` diz se a pesquisa ainda é a mesma. */
type Tarefa = (sinal: AbortSignal, valendo: () => boolean) => Promise<void>

/**
 * Grava em segundo plano o que a pessoa responde, na pesquisa de um setor e na geral. O toque avança na hora; as
 * gravações saem daqui uma de cada vez, sempre com o valor que está na tela, pela `proxima` que o fluxo calcula do
 * estado. Uma gravação que falha é tentada de novo; se continuar falhando, volta no próximo toque ou quando a rede
 * voltar, e a nota a leva no envio com tudo de uma vez.
 *
 * Quando a pessoa confirma a nota (`enviando`), a gravação do meio que estiver a caminho é cancelada e a nota sai
 * logo depois, por `concluir`: a pessoa nunca espera as respostas anteriores. `parar` esquece a pesquisa (o reinício
 * do totem): o pedido que estava a caminho termina sem mudar o estado novo, e nada da anterior é enviado de novo.
 */
export function useGravacao({
  proxima,
  enviando,
  toque,
  canal,
  chaveDaPesquisaGeral,
  despachar,
  concluir,
}: {
  /** a próxima gravação, calculada do estado; `null` quando a API já tem tudo */
  proxima: Gravacao | null
  /** a pessoa confirmou a nota */
  enviando: boolean
  /** muda a cada toque (as respostas do estado): depois de desistir, a fila volta a tentar no toque seguinte */
  toque: unknown
  canal: Canal
  /** pesquisa geral: vai em cada criação, para contar uma vez no limite por IP */
  chaveDaPesquisaGeral?: string
  despachar: (acao: AcaoFluxo) => void
  /** grava a nota e conta o resultado ao fluxo */
  concluir: Tarefa
}) {
  const emAndamento = useRef<{ controle: AbortController; nota: boolean } | null>(null)
  const geracao = useRef(0)
  /** o `toque` em que a fila desistiu: até ele mudar, ou a rede voltar, ela não tenta de novo */
  const desistiuNo = useRef<{ toque: unknown } | null>(null)
  const [, acordar] = useReducer((n: number) => n + 1, 0)

  function rodar(nota: boolean, tarefa: Tarefa) {
    const minha = geracao.current
    const atual = { controle: new AbortController(), nota }
    emAndamento.current = atual
    void tarefa(atual.controle.signal, () => geracao.current === minha).finally(() => {
      if (emAndamento.current === atual) emAndamento.current = null
      acordar()
    })
  }

  async function chamarApi(g: Gravacao, sinal: AbortSignal): Promise<Avaliacao | undefined> {
    switch (g.tipo) {
      case 'criar': {
        const criada = await enviarResposta(
          g.slug,
          {
            chaveIdempotencia: g.chave,
            canal,
            dataAtendimento: g.dataAtendimento,
            turnoId: g.turnoId,
            itens: g.itens,
            ...(chaveDaPesquisaGeral && { chaveDaPesquisaGeral }),
          },
          { sinal },
        )
        return { id: criada.id, token: criada.tokenComplemento }
      }
      case 'gravar':
        await gravarResposta(g.avaliacao.id, g.avaliacao.token, g.item, { sinal })
        return undefined
      case 'apagar':
        await apagarResposta(g.avaliacao.id, g.avaliacao.token, g.perguntaId, { sinal })
        return undefined
      case 'recomecar':
        return undefined
    }
  }

  const gravar =
    (g: Gravacao, toqueDoInicio: unknown): Tarefa =>
    async (sinal, valendo) => {
      try {
        const avaliacao = await comNovasTentativas(() => chamarApi(g, sinal), sinal, valendo)
        if (valendo()) despachar({ tipo: 'GRAVADA', gravacao: g, avaliacao })
      } catch (erro) {
        // cancelada pela nota: o envio com tudo leva esta resposta
        if (!valendo() || sinal.aborted) return
        const tokenRecusado = erro instanceof ErroApi && erro.status === 401
        despachar({ tipo: 'GRAVACAO_FALHOU', gravacao: g, tokenRecusado })
        // token recusado: a próxima gravação pede outro, na hora
        if (!tokenRecusado) desistiuNo.current = { toque: toqueDoInicio }
      }
    }

  useEffect(() => {
    const atual = emAndamento.current
    if (atual) {
      // a nota não espera a gravação do meio: o que ela não confirmou vai junto no envio com tudo
      if (enviando && !atual.nota) atual.controle.abort()
      return
    }
    // a avaliação nasceu com outro dia ou turno: troca a chave antes de qualquer outra gravação, também da nota
    if (proxima?.tipo === 'recomecar') {
      despachar({ tipo: 'RECOMECAR_GRAVACAO', slug: proxima.slug, chave: novaChave() })
      return
    }
    if (enviando) return rodar(true, concluir)
    if (!proxima || desistiuNo.current?.toque === toque) return
    desistiuNo.current = null
    rodar(false, gravar(proxima, toque))
  })

  // a rede voltou: o que não gravou tenta de novo, sem esperar o próximo toque
  useEffect(() => {
    const voltou = () => {
      desistiuNo.current = null
      acordar()
    }
    window.addEventListener('online', voltou)
    return () => window.removeEventListener('online', voltou)
  }, [])

  return {
    /**
     * Esquece a pesquisa atual (reinício). O pedido que estava a caminho termina, porque é uma resposta que a pessoa
     * deu, mas sem nova tentativa e sem mudar o estado novo; nada mais da pesquisa anterior é enviado.
     */
    parar() {
      geracao.current += 1
      emAndamento.current = null
      desistiuNo.current = null
    },
  }
}
