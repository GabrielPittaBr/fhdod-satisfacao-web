// O texto da confirmação de "Excluir" em Telas de TV.
import type { TelaTv } from '@/lib/api/tipos'

/**
 * O que a confirmação da exclusão diz: o nome da tela, que não se desfaz e, com a tela ativa, que a TV deixa de
 * mostrar os números. A TV busca os números a cada 30 segundos, e é na busca seguinte que ela para. Trocar de
 * aparelho ou cortar um código ou link que caiu em mãos erradas não pede exclusão: basta gerar outro código
 * (ticket 31), e a confirmação diz isso, para ninguém excluir a tela à toa.
 */
export function avisoDaExclusao(tela: Pick<TelaTv, 'nome' | 'ativa'>) {
  return {
    titulo: `Excluir a tela ${tela.nome}?`,
    descricao: [
      'A tela sai da lista e nunca mais abre, nem pelo código nem pelo link. A exclusão não se desfaz.',
      tela.ativa &&
        'Ela está ativa: a TV que usa esta tela para de mostrar os números na próxima atualização, em até 30 segundos.',
      tela.ativa
        ? 'Para trocar a TV de aparelho, ou se o código ou o link caiu em mãos erradas, não precisa excluir: use "Gerar código" e digite o código novo na TV certa.'
        : 'Para usar a tela de novo, não precisa excluir: "Ativar de novo" a traz de volta.',
    ]
      .filter(Boolean)
      .join(' '),
  }
}
