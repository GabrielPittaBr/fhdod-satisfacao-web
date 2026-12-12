// O que cada formulário das configurações confere antes de enviar. As faixas são as que a API mandou, sem número
// nenhum daqui, e ela valida de novo.
import { z } from 'zod'
import type { ConfiguracaoNumerica, Configuracoes } from '@/lib/api/tipos'
import { numero } from '@/lib/format'
import { ESCALA_0_A_10, ESCALA_1_A_5, type EscalaDasNotas } from '@/lib/limites'

export type TemposDoTotem = Configuracoes['totem']
/** Os limites de nota e até qual nota perguntar o motivo. A API sempre manda a seção. */
export type NotasDasConfiguracoes = NonNullable<Configuracoes['notas']>
/** O tamanho máximo dos textos. A API sempre manda a seção. */
export type TextosDasConfiguracoes = NonNullable<Configuracoes['textos']>

/** Uma seção do `GET /configuracoes`: cada campo com o valor, o padrão e a faixa. */
type Secao = Record<string, ConfiguracaoNumerica>
/** Os números digitados ou escolhidos em cada campo de uma seção. O campo vazio é `NaN`. */
export type DadosDaSecao<S extends Secao> = Record<keyof S, number>

export type DadosDoTotem = DadosDaSecao<TemposDoTotem>
export type DadosDasNotas = DadosDaSecao<NotasDasConfiguracoes>
export type DadosDosTextos = DadosDaSecao<TextosDasConfiguracoes>

/** Os valores que valem agora, para o formulário. */
export function valoresDaSecao<S extends Secao>(secao: S): DadosDaSecao<S> {
  return Object.fromEntries(
    Object.entries(secao).map(([campo, { valor }]) => [campo, valor]),
  ) as DadosDaSecao<S>
}

/** Só os números diferentes dos que valem agora, para o `PATCH`; `null` quando nada mudou. */
export function mudancasDaSecao<S extends Secao>(
  dados: DadosDaSecao<S>,
  secao: S,
): Partial<DadosDaSecao<S>> | null {
  const mudancas = Object.fromEntries(
    Object.entries(dados).filter(([campo, valor]) => valor !== secao[campo]?.valor),
  ) as Partial<DadosDaSecao<S>>
  return Object.keys(mudancas).length > 0 ? mudancas : null
}

/**
 * Uma frase só para tudo o que não serve: vazio, quebrado ou fora da faixa. Com a unidade, é a mesma frase da API;
 * sem ela, a das notas, que se escolhem numa lista e só ficam fora da faixa se a API mudar a faixa no meio.
 */
function numeroNaFaixa({ minimo, maximo }: ConfiguracaoNumerica, unidade?: string) {
  const faixa = `de ${numero(minimo)} a ${numero(maximo)}`
  const mensagem = unidade ? `Use um número inteiro de ${unidade}, ${faixa}` : `Escolha uma nota ${faixa}`
  return z.number(mensagem).int(mensagem).min(minimo, mensagem).max(maximo, mensagem)
}

// ---------- Totem ----------

export const totemSchema = (totem: TemposDoTotem) =>
  z.object({
    reinicioSegundos: numeroNaFaixa(totem.reinicioSegundos, 'segundos'),
    inatividadeSegundos: numeroNaFaixa(totem.inatividadeSegundos, 'segundos'),
  })

export const valoresDoTotem = (totem: TemposDoTotem): DadosDoTotem => valoresDaSecao(totem)

export const mudancasDoTotem = (dados: DadosDoTotem, totem: TemposDoTotem) => mudancasDaSecao(dados, totem)

// ---------- Notas ----------

/** Cada par em que a baixíssima tem de ficar abaixo da baixa, como a API confere, com a escala dele. */
export const PARES_DE_LIMITES = [
  { baixa: 'npsLimiteBaixa', baixissima: 'npsLimiteBaixissima', escala: ESCALA_0_A_10 },
  { baixa: 'escalaLimiteBaixa', baixissima: 'escalaLimiteBaixissima', escala: ESCALA_1_A_5 },
] as const

/** O par está em ordem? Só quando os dois são números e a baixíssima fica abaixo da baixa. */
export const limitesEmOrdem = (baixa: number, baixissima: number) =>
  Number.isInteger(baixa) && Number.isInteger(baixissima) && baixissima < baixa

/** O aviso da baixíssima que não fica abaixo da baixa, com o limite da baixa: "... que vai até 3 (Regular)". */
export const mensagemDaOrdem = (escala: EscalaDasNotas, baixa: number) =>
  `Escolha uma nota abaixo da nota baixa, que vai até ${escala.nome(baixa)}`

/**
 * A faixa de cada nota vem da API. A ordem entre baixa e baixíssima é conferida aqui também, para o aviso aparecer
 * antes do envio, sempre na baixíssima.
 */
export const notasSchema = (notas: NotasDasConfiguracoes) =>
  z
    .object({
      npsLimiteBaixa: numeroNaFaixa(notas.npsLimiteBaixa),
      npsLimiteBaixissima: numeroNaFaixa(notas.npsLimiteBaixissima),
      escalaLimiteBaixa: numeroNaFaixa(notas.escalaLimiteBaixa),
      escalaLimiteBaixissima: numeroNaFaixa(notas.escalaLimiteBaixissima),
      escalaMotivoAteNota: numeroNaFaixa(notas.escalaMotivoAteNota),
    })
    .superRefine((dados, contexto) => {
      for (const { baixa, baixissima, escala } of PARES_DE_LIMITES) {
        // um número que não serve já tem o aviso dele: a ordem só se confere entre dois que servem
        const numeros = Number.isInteger(dados[baixa]) && Number.isInteger(dados[baixissima])
        if (!numeros || limitesEmOrdem(dados[baixa], dados[baixissima])) continue
        contexto.addIssue({
          code: 'custom',
          path: [baixissima],
          message: mensagemDaOrdem(escala, dados[baixa]),
        })
      }
    })

/** Algum dos quatro limites mudou? Só eles pedem a confirmação; até qual nota perguntar o motivo, não. */
export const mudaLimite = (mudancas: Partial<DadosDasNotas>) =>
  PARES_DE_LIMITES.some(({ baixa, baixissima }) => baixa in mudancas || baixissima in mudancas)

// ---------- Textos ----------

export const textosSchema = (textos: TextosDasConfiguracoes) =>
  z.object({ limiteCaracteres: numeroNaFaixa(textos.limiteCaracteres, 'letras') })
