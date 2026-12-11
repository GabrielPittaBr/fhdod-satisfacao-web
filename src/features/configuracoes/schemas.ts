// O que o formulário do totem confere antes de enviar. As faixas são as que a API mandou, sem número nenhum daqui, e
// ela valida de novo.
import { z } from 'zod'
import type { ConfiguracaoNumerica, Configuracoes } from '@/lib/api/tipos'

export type TemposDoTotem = Configuracoes['totem']

/** Os segundos digitados em cada campo. O campo vazio é `NaN`. */
export type DadosDoTotem = Record<keyof TemposDoTotem, number>

/** A mesma frase da API, para tudo o que não serve: vazio, quebrado ou fora da faixa. */
function segundos({ minimo, maximo }: ConfiguracaoNumerica) {
  const mensagem = `Use um número inteiro de segundos, de ${minimo} a ${maximo}`
  return z.number(mensagem).int(mensagem).min(minimo, mensagem).max(maximo, mensagem)
}

export const totemSchema = (totem: TemposDoTotem) =>
  z.object({
    reinicioSegundos: segundos(totem.reinicioSegundos),
    inatividadeSegundos: segundos(totem.inatividadeSegundos),
  })

/** Os valores que valem agora, para o formulário. */
export const valoresDoTotem = (totem: TemposDoTotem): DadosDoTotem => ({
  reinicioSegundos: totem.reinicioSegundos.valor,
  inatividadeSegundos: totem.inatividadeSegundos.valor,
})

/** Só os tempos diferentes dos que valem agora, para o `PATCH`; `null` quando nada mudou. */
export function mudancasDoTotem(dados: DadosDoTotem, totem: TemposDoTotem): Partial<DadosDoTotem> | null {
  const mudancas: Partial<DadosDoTotem> = {}
  if (dados.reinicioSegundos !== totem.reinicioSegundos.valor)
    mudancas.reinicioSegundos = dados.reinicioSegundos
  if (dados.inatividadeSegundos !== totem.inatividadeSegundos.valor)
    mudancas.inatividadeSegundos = dados.inatividadeSegundos
  return Object.keys(mudancas).length > 0 ? mudancas : null
}
