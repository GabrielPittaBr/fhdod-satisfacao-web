import { useMutation } from '@tanstack/react-query'
import { useMemo, useReducer } from 'react'
import type { Canal, EnvioGeral, ItemEnvio, PesquisaGeral } from '@/lib/api/tipos'
import { enviarRespostasGerais } from '../api'
import { atendimentoDoCanal, limitesDoMotivo, novaChave, progresso } from '../fluxo'
import {
  algumaBaixa,
  estadoInicialGeral,
  montarEnvioGeral,
  proximaGravacaoGeral,
  redutorGeral,
  setorDaPergunta,
  type SetorEscolhido,
} from '../fluxo-geral'
import { sugestoesDoSetor } from '../sugestoes'
import { useComplemento } from './useComplemento'
import type { FluxoDasEtapas } from './useFluxoPesquisa'
import { useGravacao } from './useGravacao'

/**
 * Etapas, respostas e envio da pesquisa geral, pela web (`/avaliar`) e no totem (`/totem`). Devolve o mesmo que a tela
 * das etapas usa na pesquisa de um setor, mais a escolha dos setores e a do setor do comentário. A avaliação de cada
 * setor nasce na primeira resposta dele, em segundo plano (`useGravacao`); a nota vai para todos de uma vez.
 */
export function useFluxoPesquisaGeral(pesquisa: PesquisaGeral, canal: Canal) {
  const [estado, despachar] = useReducer(redutorGeral, pesquisa, (p) =>
    estadoInicialGeral(
      limitesDoMotivo(p.setores.flatMap(({ perguntas }) => perguntas)),
      novaChave(),
      // na web, o telefone para retorno é oferecido a todos no fim; no totem, só na avaliação baixa
      canal === 'WEB',
    ),
  )
  const { base } = estado

  const perguntas = useMemo(
    () => new Map(pesquisa.setores.flatMap(({ perguntas }) => perguntas.map((p) => [p.id, p] as const))),
    [pesquisa],
  )

  const envio = useMutation({ mutationFn: (corpo: EnvioGeral) => enviarRespostasGerais(corpo) })

  const gravacao = useGravacao({
    proxima: proximaGravacaoGeral(estado),
    enviando: base.enviando,
    toque: base.respostas,
    canal,
    chaveDaPesquisaGeral: estado.chaveDaPesquisaGeral,
    despachar,
    async concluir(_sinal, valendo) {
      const corpo = montarEnvioGeral(estado, canal)
      try {
        if (!corpo) throw new Error('sem a nota')
        const enviadas = await envio.mutateAsync(corpo)
        if (valendo()) despachar({ tipo: 'ENVIADAS', enviadas })
      } catch {
        if (valendo()) despachar({ tipo: 'ENVIO_FALHOU' })
      }
    },
  })

  const { comentar, concluir, terminarSemComplemento, complemento, descartar } = useComplemento(
    base,
    despachar,
  )
  const idDaPergunta = base.perguntaIds[base.indice]
  const pergunta = idDaPergunta === undefined ? undefined : perguntas.get(idDaPergunta)

  const fluxo = {
    estado: base,
    progresso: progresso(base),
    perguntaAtual: base.etapa === 'pergunta' ? pergunta : undefined,
    perguntaDoMotivo: base.etapa === 'motivo' ? pergunta : undefined,
    // as do setor que recebe o comentário: mudam com a escolha de "Sobre qual setor?"
    sugestoesDoComentario: sugestoesDoSetor(pesquisa.setores, estado.alvo),

    definirData: (dataAtendimento: string) => despachar({ tipo: 'DEFINIR_DATA', dataAtendimento }),
    definirTurno: (turnoId: number) => despachar({ tipo: 'DEFINIR_TURNO', turnoId }),
    responder: (item: ItemEnvio) => despachar({ tipo: 'RESPONDER', item }),
    escreverMotivo: (motivo: string) => despachar({ tipo: 'ESCREVER_MOTIVO', motivo }),
    continuar: () => despachar({ tipo: 'CONTINUAR' }),
    pular: () => despachar({ tipo: 'PULAR' }),
    voltar: () => despachar({ tipo: 'VOLTAR' }),
    selecionarNps: (nps: number) => despachar({ tipo: 'SELECIONAR_NPS', nps }),

    /** Confirma a nota, que vai para todos os setores escolhidos de uma vez, com as mesmas chaves em cada tentativa. */
    enviar(site = '') {
      if (base.enviando) return
      envio.reset()
      despachar({ tipo: 'ENVIAR', isca: site })
    },
    envio: { pendente: base.enviando, erro: base.enviando ? null : envio.error },

    comentar,
    concluir,
    terminarSemComplemento,
    complemento,
  } satisfies FluxoDasEtapas

  return {
    ...fluxo,
    /** Os setores escolhidos, na ordem dos toques. */
    setores: estado.setores,
    /** O que a API gravou em cada setor. */
    enviadas: estado.enviadas,
    /** O setor da avaliação que recebe o comentário e o telefone. */
    alvo: estado.alvo,
    setorDaPergunta: setorDaPergunta(estado),
    algumaBaixa: algumaBaixa(estado),

    /** Começa pelos setores escolhidos, na ordem dos toques; um setor que volta à escolha mantém a chave. */
    escolherSetores(slugs: string[]) {
      const porSlug = new Map(pesquisa.setores.map((setor) => [setor.slug, setor]))
      const setores = slugs.flatMap((slug): SetorEscolhido[] => {
        const setor = porSlug.get(slug)
        return setor ? [{ slug, perguntaIds: setor.perguntas.map(({ id }) => id) }] : []
      })
      const chaves = Object.fromEntries(setores.map(({ slug }) => [slug, estado.chaves[slug] ?? novaChave()]))
      const atendimento = atendimentoDoCanal(canal, pesquisa.turnos)
      despachar({ tipo: 'ESCOLHER_SETORES', setores, chaves, atendimento })
    },
    escolherAlvo: (slug: string) => despachar({ tipo: 'ESCOLHER_ALVO', slug }),

    /** Volta à escolha dos setores apagando tudo da memória do aparelho (totem). O que já foi gravado fica na API. */
    reiniciar() {
      gravacao.parar()
      descartar()
      envio.reset()
      despachar({ tipo: 'REINICIAR', chaveIdempotencia: novaChave() })
    },
  }
}

export type FluxoPesquisaGeral = ReturnType<typeof useFluxoPesquisaGeral>
