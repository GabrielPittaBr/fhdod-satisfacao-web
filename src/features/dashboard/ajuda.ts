// Textos da ajuda do dashboard: o "?" de cada bloco e o guia "Como ler os indicadores" usam os mesmos. Cada frase
// descreve a conta que a API faz (as regras ficam em src/shared/rules/, no repositório da API) e o que a tela
// mostra, sem interpretação inventada. Mudou uma regra na API? Mude o texto aqui.
//
// Os limites de nota baixa mudam em Configurações: a ajuda das notas baixas os recebe da API
// (`GET /configuracoes/limites-de-nota`, em `textosDaAjuda`) e, sem eles, explica a regra sem números.
import type { LimitesDeNota } from '@/lib/api/tipos'

export interface TextoDeAjuda {
  titulo: string
  paragrafos: readonly string[]
}

/** "6 ou menos" ou, quando o limite é a menor nota da escala, só ela: "1". */
const ouMenos = (limite: number, menorNota: number) =>
  limite <= menorNota ? String(limite) : `${limite} ou menos`

/**
 * A ajuda das notas baixas, com os limites que valem agora. Sem eles (carregando, ou a busca falhou), a mesma
 * explicação sem números. As avaliações antigas seguem os limites da época em que começaram: a classificação de
 * cada uma vem pronta da API.
 */
export function ajudaDasNotasBaixas(limites: LimitesDeNota | null): TextoDeAjuda {
  const baixa = limites
    ? `Hoje, é baixa quando a nota de 0 a 10 é ${ouMenos(limites.npsLimiteBaixa, 0)} ou quando alguma nota de 1 a 5 é ${ouMenos(limites.escalaLimiteBaixa, 1)}.`
    : 'É baixa quando a nota de 0 a 10 ou alguma nota de 1 a 5 fica no limite da nota baixa ou abaixo dele.'
  const baixissima = limites
    ? `É baixíssima quando a nota de 0 a 10 é ${ouMenos(limites.npsLimiteBaixissima, 0)} ou quando alguma nota de 1 a 5 é ${ouMenos(limites.escalaLimiteBaixissima, 1)}.`
    : 'É baixíssima quando fica no limite da nota baixíssima, mais baixo, ou abaixo dele.'
  return {
    titulo: 'Avaliações com nota baixa',
    paragrafos: [
      `O sistema classifica cada avaliação a cada resposta gravada, pela pior nota dela. ${baixa}`,
      'A avaliação que parou antes da nota de 0 a 10 também conta, pelas notas de 1 a 5 que teve. Por isso o percentual é sobre todas as avaliações, e não só sobre as do NPS.',
      `${baixissima} As baixíssimas também entram no total de notas baixas.`,
      'Esses limites vêm das configurações do sistema. Cada avaliação segue os limites do dia em que começou: se eles mudarem, as avaliações antigas continuam com os de antes. Em Respostas, o filtro Classificação lista cada uma dessas avaliações.',
    ],
  }
}

export const AJUDA = {
  filtros: {
    titulo: 'Filtros',
    paragrafos: [
      'Todos os blocos da página e as exportações usam o mesmo recorte: o período, o setor, o turno e o canal escolhidos.',
      'Data considerada: "Dia do atendimento" conta cada avaliação no dia em que a pessoa foi atendida, que ela informa na pesquisa; "Dia do envio da resposta" conta no dia da primeira resposta dela.',
      'O turno é o informado na pesquisa. O canal separa as respostas dadas pelo celular ou computador (link e QR Code) das feitas no totem.',
      'Os filtros ficam no endereço da página: copie o link para mostrar a mesma visão a outra pessoa. Cada perfil só vê os setores que pode acompanhar.',
    ],
  },
  exportar: {
    titulo: 'Exportar',
    paragrafos: [
      'Gera um arquivo com os mesmos filtros da tela: o resumo dos indicadores em Excel ou em PDF e, para quem tem permissão, todas as respostas em Excel, uma por linha.',
      'O telefone para retorno só vai no arquivo de quem pode ver os pedidos de retorno, e cada exportação fica registrada na auditoria.',
    ],
  },
  nps: {
    titulo: 'NPS do período',
    paragrafos: [
      'Vem da pergunta de 0 a 10 sobre recomendar o hospital. Quem dá 9 ou 10 é promotor; 7 ou 8, neutro; de 0 a 6, detrator.',
      'O NPS é o percentual de promotores menos o de detratores, arredondado. Vai de −100 (todos detratores) a +100 (todos promotores): acima de zero, há mais promotores do que detratores.',
      'Cada resposta da pesquisa é gravada na hora, mas o NPS conta só quem chegou à nota de 0 a 10: o número ao lado dele é o de quem deu a nota. Quem parou antes aparece logo abaixo e não entra na conta.',
      'Com menos de 30 notas de 0 a 10, o painel avisa: cada nova avaliação ainda muda bastante o número.',
    ],
  },
  media: {
    titulo: 'Média das notas de 1 a 5',
    paragrafos: [
      'Média de todas as notas da escala de rostinhos dadas no período, de 1 (Muito ruim) a 5 (Muito bom), com uma casa decimal.',
      'Conta também as notas de quem parou antes da nota de 0 a 10: cada resposta é gravada no momento em que a pessoa toca.',
      'O rostinho e a palavra ao lado são os do nível mais próximo da média: 4,3 aparece como Bom.',
    ],
  },
  notasBaixas: ajudaDasNotasBaixas(null),
  evolucao: {
    titulo: 'Evolução do NPS',
    paragrafos: [
      'A linha mostra o NPS de cada dia, semana ou mês do período, com a mesma conta do NPS do período; as colunas mostram quantas notas de 0 a 10 cada um teve.',
      'Um período sem nenhuma nota de 0 a 10 fica sem ponto na linha. Com poucas notas, o ponto sobe e desce mais: observe a tendência, não um ponto isolado.',
      '"Por dia", "Por semana" (de segunda a domingo) e "Por mês" mudam o agrupamento. Os números exatos ficam em "Ver os números em tabela".',
    ],
  },
  categorias: {
    titulo: 'Notas por categoria',
    paragrafos: [
      'Cada pergunta de 1 a 5 pertence a uma categoria, como Recepção, Enfermagem ou Tempo de espera.',
      'Para cada categoria, o painel mostra a média das notas e quanto delas foi 4 (Bom) ou 5 (Muito bom). A barra desenha esse percentual. Contam também as notas de quem parou antes da nota de 0 a 10.',
      'Junta todos os setores do filtro. Para ver uma categoria num setor só, escolha o setor nos filtros ou veja os melhores e piores pontos.',
    ],
  },
  npsPorSetor: {
    titulo: 'NPS por setor',
    paragrafos: [
      'A mesma conta do NPS do período, feita só com as notas de 0 a 10 de cada setor, do maior para o menor. Só aparecem os setores com alguma nota de 0 a 10 no período.',
      'O NPS do período não é a média destes números: ele junta todas as notas, então o setor com mais notas pesa mais.',
      'Ao lado de cada NPS está o número de notas de 0 a 10: com poucas, ele muda muito. Toque num setor para filtrar a página inteira por ele.',
    ],
  },
  ranking: {
    titulo: 'Melhores e piores pontos',
    paragrafos: [
      'Um ponto é uma categoria dentro de um setor, como o Tempo de espera do Pronto Atendimento. Só entram os pontos com 5 notas ou mais no período.',
      '"Onde está melhor" traz os 3 pontos com a maior média; "Onde precisa de atenção", os 3 com a menor média entre os que sobraram, sem repetir. No empate, decide o percentual de notas 4 e 5 e, depois, quem tem mais notas.',
      'A atenção é relativa: são os pontos mais fracos entre os avaliados, mesmo quando a média deles é boa.',
    ],
  },
  comentarios: {
    titulo: 'Comentários recentes',
    paragrafos: [
      'O que os pacientes escreveram na pesquisa, do envio mais recente para o mais antigo. Os botões filtram pelo tipo que a própria pessoa escolheu: elogio, reclamação, sugestão ou outro.',
      'O selo Baixa ou Baixíssima é a classificação da avaliação inteira. "Ver a resposta" abre a avaliação completa, com todas as notas; a lista completa fica em Respostas.',
    ],
  },
} as const satisfies Record<string, TextoDeAjuda>

export type AssuntoDaAjuda = keyof typeof AJUDA

/** Todos os textos, com os limites de nota que a API mandou; `null` enquanto eles não chegam ou se a busca falhar. */
export const textosDaAjuda = (limites: LimitesDeNota | null): Record<AssuntoDaAjuda, TextoDeAjuda> => ({
  ...AJUDA,
  notasBaixas: ajudaDasNotasBaixas(limites),
})

/** O guia segue a ordem da página: primeiro os controles, depois cada seção. */
export const SECOES_DO_GUIA: readonly { titulo: string; assuntos: readonly AssuntoDaAjuda[] }[] = [
  { titulo: 'Filtros e exportação', assuntos: ['filtros', 'exportar'] },
  { titulo: 'Visão geral', assuntos: ['nps', 'media', 'notasBaixas'] },
  { titulo: 'Desempenho', assuntos: ['evolucao', 'categorias'] },
  { titulo: 'Comparação entre setores', assuntos: ['npsPorSetor', 'ranking'] },
  { titulo: 'Comentários dos pacientes', assuntos: ['comentarios'] },
]
