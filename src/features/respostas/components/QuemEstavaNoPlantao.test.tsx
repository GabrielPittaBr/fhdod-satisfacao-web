import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { EquipeDoPlantao } from '@/lib/api/tipos'
import { QuemEstavaNoPlantao } from './QuemEstavaNoPlantao'

/** O texto do bloco, sem as tags, como o leitor de tela lê. */
const texto = (equipe: EquipeDoPlantao | undefined) =>
  renderToStaticMarkup(<QuemEstavaNoPlantao equipe={equipe} />)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

describe('quem estava no plantão, no detalhe da resposta', () => {
  it('sem escala que cubra o dia, diz que não há escala', () => {
    expect(texto(null)).toBe('Quem estava no plantão Sem escala importada para este dia.')
    // a API sempre manda o campo; sem ele, vale o mesmo que sem escala
    expect(texto(undefined)).toBe('Quem estava no plantão Sem escala importada para este dia.')
  })

  it('com a escala do dia e o turno vazio, diz que não havia ninguém', () => {
    expect(texto({ status: 'NAO_VINCULADA', profissionais: [] })).toBe(
      'Quem estava no plantão A escala deste dia não tinha ninguém neste setor e turno.',
    )
  })

  it('mostra a equipe com a função e o horário, a da noite anterior primeiro, e lembra que é da equipe', () => {
    expect(
      texto({
        status: 'VINCULADA_EQUIPE',
        profissionais: [
          {
            nome: 'Fernanda Kuhn',
            funcao: 'Médica plantonista',
            inicio: '19:00',
            fim: '07:00',
            daVespera: true,
          },
          {
            nome: 'Rodrigo Pires',
            funcao: 'Médico plantonista',
            inicio: '19:00',
            fim: '07:00',
            daVespera: false,
          },
          { nome: 'Tiago Lemos', funcao: null, inicio: '19:00', fim: '07:00', daVespera: false },
        ],
      }),
    ).toBe(
      'Quem estava no plantão ' +
        'Fernanda Kuhn Médica plantonista · Plantão da noite anterior, das 19:00 às 07:00 ' +
        'Rodrigo Pires Médico plantonista · das 19:00 às 07:00 ' +
        'Tiago Lemos das 19:00 às 07:00 ' +
        'A avaliação é da equipe do plantão, e não de um profissional: a pesquisa não pergunta quem atendeu.',
    )
  })
})
