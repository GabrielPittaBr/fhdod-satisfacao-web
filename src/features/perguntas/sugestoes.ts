// Catálogo das sugestões de resposta: as frases prontas que quem cuida das perguntas pode marcar para a pesquisa
// mostrar como botões. A API guarda só as frases escolhidas (o catálogo é do front) e as entrega na pesquisa.
//
// As frases são curtas, na voz do paciente e sem marcar gênero: "Esperei muito tempo", e não "Fui mal atendido".
// Frase nova entra aqui, com até 80 caracteres, e passa pela revisão do time antes de ir para a develop.
import type { TipoComentario } from '@/lib/api/tipos'

/** Até quantas frases cada lista tem: a do motivo de uma pergunta e a de cada tipo de comentário do setor. */
export const MAXIMO_DE_SUGESTOES = 5

/** Até quantas letras cada frase tem. */
export const LIMITE_DA_SUGESTAO = 80

/** Para o motivo da nota ruim, nas perguntas de rostinhos: servem para qualquer etapa do atendimento. */
export const CATALOGO_DO_MOTIVO: readonly string[] = [
  'Esperei muito tempo',
  'Ninguém avisou quanto ia demorar',
  'Faltou informação',
  'Ninguém explicou o que ia acontecer',
  'Não ouviram o que eu tinha a dizer',
  'Faltou cordialidade',
  'O atendimento foi apressado',
  'Demoraram para vir quando chamei',
  'O lugar estava sujo',
  'O lugar era desconfortável',
  'Tinha muito barulho',
]

/** Para o comentário no fim da pesquisa, uma lista para cada tipo, na ordem dos botões da pesquisa. */
export const CATALOGO_DO_COMENTARIO: Readonly<Record<TipoComentario, readonly string[]>> = {
  ELOGIO: [
    'A equipe foi muito atenciosa',
    'O atendimento foi rápido',
    'Explicaram tudo com paciência',
    'Me senti em boas mãos',
    'O lugar estava limpo e organizado',
    'Quero agradecer a toda a equipe',
  ],
  RECLAMACAO: [
    'Esperei muito tempo',
    'Faltou informação sobre o atendimento',
    'Faltou cordialidade',
    'A sala de espera estava cheia',
    'O banheiro estava sujo',
    'Ninguém respondeu as minhas dúvidas',
  ],
  SUGESTAO: [
    'Avisar quanto tempo falta para o atendimento',
    'Mais cadeiras na sala de espera',
    'Um painel com a ordem de chamada',
    'Água para quem está esperando',
    'Placas para achar os setores',
    'Explicar melhor os próximos passos',
  ],
  OUTRO: [
    'Quero deixar um recado para a equipe',
    'Tenho uma dúvida sobre o atendimento',
    'Perdi um objeto no hospital',
    'Achei a pesquisa fácil de responder',
  ],
}

/** A mesma frase, sem olhar os espaços das pontas nem as maiúsculas, como a API compara. */
export const mesmaFrase = (a: string, b: string) =>
  a.trim().toLocaleLowerCase('pt-BR') === b.trim().toLocaleLowerCase('pt-BR')

/** A lista já tem esta frase? */
export const temAFrase = (lista: readonly string[], frase: string) =>
  lista.some((item) => mesmaFrase(item, frase))

/**
 * Marca ou desmarca uma frase. Marcada, ela sai; desmarcada, entra no fim, se ainda couber: a pesquisa mostra as
 * frases na ordem em que foram marcadas. Com a lista cheia, nada muda.
 */
export function alternarSugestao(lista: readonly string[], frase: string): string[] {
  if (temAFrase(lista, frase)) return lista.filter((item) => !mesmaFrase(item, frase))
  return lista.length < MAXIMO_DE_SUGESTOES ? [...lista, frase.trim()] : [...lista]
}

/**
 * Põe a frase que a pessoa escreveu no fim da lista, ou diz por que ela não entra. Os espaços das pontas saem,
 * como na API.
 */
export function adicionarSugestao(
  lista: readonly string[],
  frase: string,
): { lista: string[] } | { erro: string } {
  const limpa = frase.trim()
  if (!limpa) return { erro: 'Escreva a frase' }
  if (limpa.length > LIMITE_DA_SUGESTAO) {
    return { erro: `Use no máximo ${LIMITE_DA_SUGESTAO} caracteres` }
  }
  if (temAFrase(lista, limpa)) return { erro: 'Esta frase já está na lista' }
  if (lista.length >= MAXIMO_DE_SUGESTOES) {
    return { erro: `Já são ${MAXIMO_DE_SUGESTOES} frases. Desmarque uma para pôr outra.` }
  }
  return { lista: [...lista, limpa] }
}

/** As frases escolhidas que não estão no catálogo: as que alguém escreveu. Ficam na lista para desmarcar. */
export const frasesProprias = (lista: readonly string[], catalogo: readonly string[]) =>
  lista.filter((frase) => !temAFrase(catalogo, frase))
