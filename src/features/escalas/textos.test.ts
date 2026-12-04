import { describe, expect, it } from 'vitest'
import { contagem, horario, periodoDaEscala, textoDaPropostaDeTurno } from './textos'

describe('textos das escalas', () => {
  it('conta no singular e no plural, com o milhar brasileiro', () => {
    expect(contagem(1, 'plantão', 'plantões')).toBe('1 plantão')
    expect(contagem(0, 'plantão', 'plantões')).toBe('0 plantões')
    expect(contagem(1200, 'linha', 'linhas')).toBe('1.200 linhas')
  })

  it('o horário de um plantão, também o que passa da meia-noite', () => {
    expect(horario({ inicio: '07:00', fim: '13:00' })).toBe('das 07:00 às 13:00')
    expect(horario({ inicio: '19:00', fim: '07:00' })).toBe('das 19:00 às 07:00')
  })

  it('a escala semanal vale a partir da data de início, que o rascunho ainda não tem', () => {
    expect(periodoDaEscala({ tipo: 'SEMANAL', vigenteDesde: '2026-12-07', vigenteAte: null })).toBe(
      'Toda semana, a partir de 07/12/2026',
    )
    expect(periodoDaEscala({ tipo: 'SEMANAL', vigenteDesde: null, vigenteAte: null })).toBe(
      'Toda semana, a partir da data escolhida ao confirmar',
    )
  })

  it('a escala com datas vale do primeiro ao último dia dela', () => {
    expect(periodoDaEscala({ tipo: 'DATAS', vigenteDesde: '2026-12-01', vigenteAte: '2026-12-31' })).toBe(
      'De 01/12/2026 a 31/12/2026',
    )
    expect(periodoDaEscala({ tipo: 'DATAS', vigenteDesde: '2026-12-24', vigenteAte: '2026-12-24' })).toBe(
      'Só em 24/12/2026',
    )
  })

  it('a proposta de ajustar um turno diz o horário de hoje e o da planilha', () => {
    expect(
      textoDaPropostaDeTurno({
        chave: 'turno-1',
        tipo: 'AJUSTAR',
        turnoId: 1,
        nome: 'Manhã',
        sistema: { inicio: '07:00', fim: '13:00' },
        planilha: { inicio: '07:00', fim: '12:00' },
        linhas: 3,
      }),
    ).toEqual({
      titulo: 'Ajustar o turno Manhã ao horário da planilha, das 07:00 às 12:00',
      detalhe:
        'Hoje, no sistema, ele vai das 07:00 às 13:00; na planilha, das 07:00 às 12:00, em 3 linhas. Sem o ajuste, o turno fica como está.',
    })
  })

  it('a proposta de criar um turno avisa que ele entra na pesquisa e que, sem ele, as linhas ficam de fora', () => {
    const { titulo, detalhe } = textoDaPropostaDeTurno({
      chave: 'novo-plantao-12h',
      tipo: 'CRIAR',
      turnoId: null,
      nome: 'Plantão 12h',
      sistema: null,
      planilha: { inicio: '07:00', fim: '19:00' },
      linhas: 1,
    })
    expect(titulo).toBe('Criar o turno Plantão 12h, das 07:00 às 19:00')
    expect(detalhe).toContain('aparece em 1 linha da planilha')
    expect(detalhe).toContain('entra na pesquisa')
    expect(detalhe).toContain('Sem ele, essas linhas ficam de fora.')
  })
})
