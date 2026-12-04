// As escolhas da prévia de uma escala: o que fazer com cada mudança proposta e a partir de quando a escala vale.
// Ficam fora da tela para os testes conferirem o corpo que vai na confirmação. Quem decide as propostas e as
// sugestões é a API; aqui elas só viram campos de formulário e voltam pela chave de cada uma.
import { z } from 'zod'
import type { ConfirmacaoDaEscala, PreviaDaEscala, PropostaDeSetor } from '@/lib/api/tipos'

type EscolhaDoSetorNovo = NonNullable<ConfirmacaoDaEscala['setoresNovos']>[number]

/**
 * O destino das linhas de um setor novo, como o valor da seleção dele: `CRIAR` o setor, juntar a um setor que
 * existe (`JUNTAR:5`, com o ID) ou `DEIXAR_DE_FORA`. Uma escolha só, porque juntar sempre leva o setor junto.
 */
export type DestinoDoSetor = 'CRIAR' | 'DEIXAR_DE_FORA' | `JUNTAR:${number}`

/** O destino que a API sugeriu: juntar ao setor com o nome da unidade, se houver; senão, criar. */
export const destinoSugerido = ({ sugestao }: Pick<PropostaDeSetor, 'sugestao'>): DestinoDoSetor =>
  sugestao.acao === 'JUNTAR' && sugestao.setorId !== null ? `JUNTAR:${sugestao.setorId}` : 'CRIAR'

/** O destino lido da seleção, como a confirmação o leva. */
export function lerDestino(destino: string): Omit<EscolhaDoSetorNovo, 'chave'> {
  const juntar = /^JUNTAR:(\d+)$/.exec(destino)
  if (juntar) return { acao: 'JUNTAR', setorId: Number(juntar[1]) }
  return { acao: destino === 'DEIXAR_DE_FORA' ? 'DEIXAR_DE_FORA' : 'CRIAR' }
}

/** As escolhas, na ordem das propostas da prévia. */
export interface EscolhasDaPrevia {
  /** a partir de quando a escala semanal vale (AAAA-MM-DD); vazio na escala com datas, que vale nos dias dela */
  vigenteDesde: string
  /** aplicar ou não cada proposta de turno */
  turnos: boolean[]
  /** o destino das linhas de cada setor da planilha que o sistema não tem */
  setoresNovos: DestinoDoSetor[]
  /** desativar ou não cada setor que não aparece na planilha */
  desativar: boolean[]
}

/**
 * As escolhas de quem não mexe em nada: cada proposta como a API sugeriu, nenhum setor desativado e, na escala
 * semanal, a partir de hoje, o mesmo padrão da API.
 */
export function escolhasIniciais(previa: PreviaDaEscala, hoje: string): EscolhasDaPrevia {
  const { turnos, setoresNovos, setoresAusentes } = previa.propostas
  return {
    vigenteDesde: previa.tipo === 'SEMANAL' ? hoje : '',
    turnos: turnos.map(() => true),
    setoresNovos: setoresNovos.map(destinoSugerido),
    desativar: setoresAusentes.map(() => false),
  }
}

/** Os setores marcados para desativar. */
export const setoresDesativados = (previa: PreviaDaEscala, escolhas: Pick<EscolhasDaPrevia, 'desativar'>) =>
  previa.propostas.setoresAusentes.filter((_, i) => escolhas.desativar[i]).map((setor) => setor.setorId)

/**
 * O corpo da confirmação: cada proposta pela chave, com a escolha feita (todas vão, para nada depender do padrão
 * da API), e a data de início só na escala semanal, porque a com datas não a aceita.
 */
export function corpoDaConfirmacao(previa: PreviaDaEscala, escolhas: EscolhasDaPrevia): ConfirmacaoDaEscala {
  const { turnos, setoresNovos } = previa.propostas
  return {
    ...(previa.tipo === 'SEMANAL' && { vigenteDesde: escolhas.vigenteDesde }),
    turnos: turnos.map(({ chave }, i) => ({ chave, aplicar: escolhas.turnos[i] ?? true })),
    setoresNovos: setoresNovos.map((proposta, i) => ({
      chave: proposta.chave,
      ...lerDestino(escolhas.setoresNovos[i] ?? destinoSugerido(proposta)),
    })),
    desativarSetores: setoresDesativados(previa, escolhas),
  }
}

/**
 * A validação antes de confirmar: a data de início da escala semanal e o setor que recebe as linhas de um setor
 * novo, que não pode ser um dos que vão ser desativados. A tela já evita os dois; aqui fica a garantia. Só avisa:
 * quem decide é a API.
 */
export const esquemaDasEscolhas = (previa: PreviaDaEscala) =>
  z
    .object({
      vigenteDesde:
        previa.tipo === 'SEMANAL'
          ? z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Escolha a partir de que dia a escala vale')
          : z.string(),
      turnos: z.array(z.boolean()),
      setoresNovos: z.array(
        z.custom<DestinoDoSetor>(
          (valor) => typeof valor === 'string' && /^(CRIAR|DEIXAR_DE_FORA|JUNTAR:\d+)$/.test(valor),
          'Escolha o que fazer com as linhas deste setor',
        ),
      ),
      desativar: z.array(z.boolean()),
    })
    .superRefine((escolhas, contexto) => {
      const desativados = setoresDesativados(previa, escolhas)
      escolhas.setoresNovos.forEach((destino, i) => {
        const { setorId } = lerDestino(destino)
        if (setorId === undefined || !desativados.includes(setorId)) return
        contexto.addIssue({
          code: 'custom',
          path: ['setoresNovos', i],
          message: 'Este setor vai ser desativado: escolha outro ou deixe de desativá-lo',
        })
      })
    })
