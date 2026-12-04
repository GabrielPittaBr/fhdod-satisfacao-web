import { useMutation } from '@tanstack/react-query'
import { useReducer } from 'react'
import type { Canal, ItemEnvio, PesquisaPublica, RespostaCriada } from '@/lib/api/tipos'
import { isoDoDia } from '@/lib/format'
import { enviarResposta, gravarNota } from '../api'
import {
  estadoInicial,
  limitesDoMotivo,
  montarConclusao,
  novaChave,
  progresso,
  proximaGravacaoDoSetor,
  redutor,
  turnoDoHorario,
  type Conclusao,
} from '../fluxo'
import { useComplemento } from './useComplemento'
import { useGravacao } from './useGravacao'

/**
 * Etapas, respostas e envio da pesquisa de um setor. O mesmo hook atende celular, computador e totem. Cada resposta
 * é gravada na hora, em segundo plano (`useGravacao`); a nota conclui a avaliação.
 */
export function useFluxoPesquisa(pesquisa: PesquisaPublica, canal: Canal) {
  const slug = pesquisa.setor.slug
  const [estado, despachar] = useReducer(redutor, pesquisa, (p) =>
    estadoInicial(
      p.perguntas.map((pergunta) => pergunta.id),
      novaChave(),
      {
        // na web, o telefone para retorno é oferecido a todos no fim; no totem, só na avaliação baixa
        telefoneSempre: canal === 'WEB',
        limitesDoMotivo: limitesDoMotivo(p.perguntas),
      },
    ),
  )
  // A nota: pelo PUT, quando a API já tem todas as respostas, ou pelo envio com tudo de uma vez. O envio com tudo
  // também é o plano B do PUT (o token venceu, por exemplo): a mesma chave completa a mesma avaliação.
  const envio = useMutation({
    mutationFn: async ({ corpo, nota }: Conclusao): Promise<RespostaCriada> => {
      if (nota) {
        try {
          const gravada = await gravarNota(nota.id, nota.token, nota.nps)
          return { ...gravada, tokenComplemento: nota.token }
        } catch {
          // segue para o envio com tudo
        }
      }
      return enviarResposta(slug, corpo)
    },
  })

  const gravacao = useGravacao({
    proxima: proximaGravacaoDoSetor(estado, slug),
    enviando: estado.enviando,
    toque: estado.respostas,
    canal,
    despachar,
    async concluir(_sinal, valendo) {
      const conclusao = montarConclusao(estado, slug, canal)
      try {
        if (!conclusao) throw new Error('sem a nota')
        const criada = await envio.mutateAsync(conclusao)
        if (valendo()) despachar({ tipo: 'ENVIADA', criada })
      } catch {
        if (valendo()) despachar({ tipo: 'ENVIO_FALHOU' })
      }
    },
  })

  const { comentar, concluir, terminarSemComplemento, complemento, descartar } = useComplemento(
    estado,
    despachar,
  )

  return {
    estado,
    progresso: progresso(estado),
    perguntaAtual: estado.etapa === 'pergunta' ? pesquisa.perguntas[estado.indice] : undefined,
    /** A pergunta da nota baixa, na etapa "Quer contar o que não foi bom?". */
    perguntaDoMotivo: estado.etapa === 'motivo' ? pesquisa.perguntas[estado.indice] : undefined,
    /** As frases prontas do comentário no fim, por tipo, as mesmas em todos os setores. */
    sugestoesDoComentario: pesquisa.setor.sugestoesDoComentario,

    comecar: () =>
      despachar({
        tipo: 'COMECAR',
        // totem: vale a data de hoje e o turno do horário atual
        atendimento:
          canal === 'TOTEM'
            ? { dataAtendimento: isoDoDia(), turnoId: turnoDoHorario(pesquisa.turnos, new Date()) }
            : undefined,
      }),
    definirData: (dataAtendimento: string) => despachar({ tipo: 'DEFINIR_DATA', dataAtendimento }),
    definirTurno: (turnoId: number) => despachar({ tipo: 'DEFINIR_TURNO', turnoId }),
    responder: (item: ItemEnvio) => despachar({ tipo: 'RESPONDER', item }),
    escreverMotivo: (motivo: string) => despachar({ tipo: 'ESCREVER_MOTIVO', motivo }),
    continuar: () => despachar({ tipo: 'CONTINUAR' }),
    pular: () => despachar({ tipo: 'PULAR' }),
    voltar: () => despachar({ tipo: 'VOLTAR' }),
    selecionarNps: (nps: number) => despachar({ tipo: 'SELECIONAR_NPS', nps }),

    /**
     * Confirma a nota: ela sai logo depois da gravação que estiver a caminho. Se falhar, nada do que foi respondido
     * se perde e a chave é a mesma na nova tentativa. `site`: o valor do campo isca, vazio para pessoas.
     */
    enviar(site = '') {
      if (estado.enviando) return
      envio.reset()
      despachar({ tipo: 'ENVIAR', isca: site })
    },
    envio: { pendente: estado.enviando, erro: estado.enviando ? null : envio.error },

    comentar,
    concluir,
    terminarSemComplemento,
    complemento,

    /** Volta ao início apagando tudo da memória do aparelho (totem). O que já foi gravado fica na API. */
    reiniciar() {
      gravacao.parar()
      descartar()
      envio.reset()
      despachar({ tipo: 'REINICIAR', chaveIdempotencia: novaChave() })
    },
  }
}

export type FluxoPesquisa = ReturnType<typeof useFluxoPesquisa>

/** O que a tela das etapas usa do fluxo: o mesmo na pesquisa de um setor e na geral. */
export type FluxoDasEtapas = Omit<FluxoPesquisa, 'comecar' | 'reiniciar'>
