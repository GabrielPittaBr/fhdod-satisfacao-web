// Como cada ação do registro vira texto na linha dela: o que a frase diz depois da ação, os valores de "O que
// mudou" e os filtros de uma exportação. Os nomes e os valores vêm da API; aqui eles só ganham forma de leitura.
import type {
  AcaoDaAuditoria,
  AcaoRegistrada,
  CampoDaMudanca,
  MudancaDaAcao,
  ValorDaMudanca,
} from '@/lib/api/tipos'
import { dataCurta, listaPorExtenso, numero } from '@/lib/format'
import { notaComRostinho } from '@/lib/limites'
import { ROTULO_CAMPO, ROTULO_CANAL, ROTULO_PERFIL, ROTULO_TIPO_PERGUNTA } from '@/lib/rotulos'

type Exportacao = NonNullable<AcaoRegistrada['exportacao']>

/** As criações mostram "O que foi criado", só com o valor de cada campo; as outras, o antes e o depois. */
export const ehCriacao = (acao: AcaoDaAuditoria) => acao.startsWith('criacao_de_')

/** "Editou a pergunta" vira "editou a pergunta", para vir depois do nome de quem fez. */
export const noMeioDaFrase = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1)

/**
 * O que a frase diz depois da ação: o nome que a API manda, entre aspas no texto de uma pergunta, e o número da
 * resposta, que não tem nome. Nada quando a ação é sobre a própria pessoa (o login e a troca de senha) ou não
 * tem alvo (as exportações).
 */
export function alvoDaFrase({ alvo, autor }: AcaoRegistrada): { texto: string; citacao: boolean } | null {
  if (!alvo || (alvo.tipo === 'usuario' && alvo.id === autor?.id)) return null
  if (alvo.tipo === 'resposta' || alvo.nome === null) return { texto: String(alvo.id), citacao: false }
  return { texto: alvo.nome, citacao: alvo.tipo === 'pergunta' }
}

/** "texto e categoria": os campos de "O que mudou", na ordem da API e sem repetir. */
export const camposDaMudanca = (mudancas: readonly MudancaDaAcao[]) =>
  listaPorExtenso([...new Set(mudancas.map((m) => noMeioDaFrase(ROTULO_CAMPO[m.campo])))])

/** O nome de um código do contrato; um código que o front ainda não conhece aparece como veio. */
const nomeDoCodigo = (nomes: Record<string, string>, codigo: string) => nomes[codigo] ?? codigo

/** Os limites de nota das configurações, que se leem "até a nota": na de 1 a 5, com o nome do rostinho. */
const LIMITES_DE_NOTA: Partial<Record<CampoDaMudanca, (nota: number) => string>> = {
  npsLimiteBaixa: String,
  npsLimiteBaixissima: String,
  escalaLimiteBaixa: notaComRostinho,
  escalaLimiteBaixissima: notaComRostinho,
  escalaMotivoAteNota: notaComRostinho,
}

/** Um número de "O que mudou", com a unidade: os tempos em segundos, os textos em letras e as notas "até 6". */
function numeroDoCampo(campo: CampoDaMudanca, valor: number) {
  const nomeDaNota = LIMITES_DE_NOTA[campo]
  if (nomeDaNota) return `até ${nomeDaNota(valor)}`
  if (campo.endsWith('Segundos')) return `${numero(valor)} segundos`
  if (campo === 'textoLimiteCaracteres') return `${numero(valor)} letras`
  return numero(valor)
}

/**
 * Um valor de "O que mudou" para ler: os códigos de perfil e de tipo de pergunta pelos nomes, a situação como
 * "Ativo" ou "Inativo", os números com a unidade e as listas por extenso. `null` quando o campo não tinha valor.
 * A ordem das perguntas, uma lista numerada, fica com quem desenha a linha.
 */
export function textoDoValor(campo: CampoDaMudanca, valor: ValorDaMudanca): string | null {
  if (valor === null || valor === '') return null
  if (typeof valor === 'boolean') {
    if (campo === 'ativa') return valor ? 'Ativa' : 'Inativa'
    return valor ? 'Ativo' : 'Inativo'
  }
  if (typeof valor === 'number') return numeroDoCampo(campo, valor)
  if (Array.isArray(valor)) return valor.length === 0 ? null : listaPorExtenso(valor)
  if (campo === 'perfil') return nomeDoCodigo(ROTULO_PERFIL, valor)
  if (campo === 'tipo') return nomeDoCodigo(ROTULO_TIPO_PERGUNTA, valor)
  if (campo === 'slug') return `/s/${valor}`
  return valor
}

/** Os filtros com que o arquivo saiu: o período, a data considerada, o setor, o turno e o canal. */
export function filtrosDaExportacao({ filtros }: Exportacao) {
  return [
    `${dataCurta(filtros.inicio)} a ${dataCurta(filtros.fim)}`,
    filtros.base === 'ENVIO' ? 'pelo dia do envio' : 'pelo dia do atendimento',
    filtros.setor ? `setor ${filtros.setor.nome}` : 'todos os setores',
    filtros.turno ? `turno ${filtros.turno.nome}` : 'todos os turnos',
    filtros.canal ? `canal ${noMeioDaFrase(ROTULO_CANAL[filtros.canal])}` : 'todos os canais',
  ].join(', ')
}

/** Quantas avaliações o arquivo levou e se levou os telefones completos. */
export function conteudoDaExportacao({ respostas, comTelefones, telefones }: Exportacao) {
  const avaliacoes = `${numero(respostas)} ${respostas === 1 ? 'avaliação' : 'avaliações'}`
  if (!comTelefones) return `${avaliacoes}, sem os telefones`
  if (telefones === null) return `${avaliacoes}, com os telefones completos`
  return `${avaliacoes} e ${numero(telefones)} ${telefones === 1 ? 'telefone completo' : 'telefones completos'}`
}
