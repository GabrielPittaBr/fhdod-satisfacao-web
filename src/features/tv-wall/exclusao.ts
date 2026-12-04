// O texto da confirmação de "Excluir" em Telas de TV.
import type { TelaTv } from '@/lib/api/tipos'

/**
 * O que a confirmação da exclusão diz: o nome da tela, que não se desfaz e, com a tela ativa, que a TV deixa de
 * mostrar os números. A TV busca os números a cada 30 segundos, e é na busca seguinte que o link para.
 */
export function avisoDaExclusao(tela: Pick<TelaTv, 'nome' | 'ativa'>) {
  return {
    titulo: `Excluir a tela ${tela.nome}?`,
    descricao: [
      'A tela sai da lista e o link dela nunca mais abre. A exclusão não se desfaz: para colocar a TV no ar de novo, crie outra tela, com um link novo.',
      tela.ativa &&
        'Ela está ativa: a TV que usa este link para de mostrar os números na próxima atualização, em até 30 segundos.',
    ]
      .filter(Boolean)
      .join(' '),
  }
}
