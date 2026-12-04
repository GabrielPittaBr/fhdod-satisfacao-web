import { describe, expect, it } from 'vitest'
import type { PreviaDaEscala } from '@/lib/api/tipos'
import {
  corpoDaConfirmacao,
  escolhasIniciais,
  esquemaDasEscolhas,
  lerDestino,
  type EscolhasDaPrevia,
} from './escolhas'

/** A prévia do Super Admin, com uma proposta de cada tipo, como no exemplo do docs/escalas.md da API. */
const PREVIA: PreviaDaEscala = {
  id: 4,
  arquivoNome: 'escala-medica.xlsx',
  tipo: 'SEMANAL',
  importadoEm: '2026-12-03T18:20:00.000Z',
  periodo: { vigenteDesde: null, vigenteAte: null },
  resumo: {
    linhas: 60,
    linhasComProblema: 0,
    plantoes: 72,
    profissionaisNovos: 17,
    profissionaisExistentes: 0,
    setores: [],
  },
  propostas: {
    turnos: [
      {
        chave: 'turno-1',
        tipo: 'AJUSTAR',
        turnoId: 1,
        nome: 'Manhã',
        sistema: { inicio: '07:00', fim: '13:00' },
        planilha: { inicio: '07:00', fim: '12:00' },
        linhas: 3,
      },
      {
        chave: 'novo-plantao-12h',
        tipo: 'CRIAR',
        turnoId: null,
        nome: 'Plantão 12h',
        sistema: null,
        planilha: { inicio: '07:00', fim: '19:00' },
        linhas: 4,
      },
    ],
    setoresNovos: [
      {
        chave: 'utiadulto',
        nome: 'UTI Adulto',
        unidade: 'Unidade de Terapia Intensiva',
        descricao: null,
        linhas: 9,
        sugestao: { acao: 'CRIAR', setorId: null, nome: null },
      },
      {
        chave: 'cardiologia',
        nome: 'Cardiologia',
        unidade: 'Ambulatório',
        descricao: null,
        linhas: 5,
        sugestao: { acao: 'JUNTAR', setorId: 5, nome: 'Ambulatório' },
      },
    ],
    setoresAusentes: [
      { setorId: 3, nome: 'Raio-X' },
      { setorId: 4, nome: 'Laboratório' },
    ],
  },
  profissionais: { novos: [], existentes: [] },
  problemas: [],
  avisos: [],
}

const COM_DATAS: PreviaDaEscala = {
  ...PREVIA,
  tipo: 'DATAS',
  periodo: { vigenteDesde: '2026-12-01', vigenteAte: '2026-12-31' },
  propostas: { turnos: [], setoresNovos: [], setoresAusentes: [] },
}

/** As mensagens de erro da validação, por campo. */
function errosDe(previa: PreviaDaEscala, escolhas: EscolhasDaPrevia) {
  const resultado = esquemaDasEscolhas(previa).safeParse(escolhas)
  return resultado.success
    ? {}
    : Object.fromEntries(resultado.error.issues.map((i) => [i.path.join('.'), i.message]))
}

describe('escolhas da prévia da escala', () => {
  it('começam como a API sugeriu: os turnos aplicados, os setores pela sugestão, nenhum desativado, a partir de hoje', () => {
    expect(escolhasIniciais(PREVIA, '2026-12-03')).toEqual({
      vigenteDesde: '2026-12-03',
      turnos: [true, true],
      setoresNovos: ['CRIAR', 'JUNTAR:5'],
      desativar: [false, false],
    })
  })

  it('sem mexer em nada, a confirmação leva cada proposta pela chave, com a sugestão, e a data de início', () => {
    expect(corpoDaConfirmacao(PREVIA, escolhasIniciais(PREVIA, '2026-12-03'))).toEqual({
      vigenteDesde: '2026-12-03',
      turnos: [
        { chave: 'turno-1', aplicar: true },
        { chave: 'novo-plantao-12h', aplicar: true },
      ],
      setoresNovos: [
        { chave: 'utiadulto', acao: 'CRIAR' },
        { chave: 'cardiologia', acao: 'JUNTAR', setorId: 5 },
      ],
      desativarSetores: [],
    })
  })

  it('leva o que a pessoa escolheu: o turno que não muda, o setor deixado de fora ou juntado a outro e os desativados', () => {
    const escolhas: EscolhasDaPrevia = {
      vigenteDesde: '2026-12-07',
      turnos: [false, true],
      setoresNovos: ['JUNTAR:8', 'DEIXAR_DE_FORA'],
      desativar: [false, true],
    }
    expect(corpoDaConfirmacao(PREVIA, escolhas)).toEqual({
      vigenteDesde: '2026-12-07',
      turnos: [
        { chave: 'turno-1', aplicar: false },
        { chave: 'novo-plantao-12h', aplicar: true },
      ],
      setoresNovos: [
        { chave: 'utiadulto', acao: 'JUNTAR', setorId: 8 },
        { chave: 'cardiologia', acao: 'DEIXAR_DE_FORA' },
      ],
      desativarSetores: [4],
    })
  })

  it('a escala com datas vai sem a data de início, que a API recusaria', () => {
    const escolhas = escolhasIniciais(COM_DATAS, '2026-12-03')
    expect(escolhas.vigenteDesde).toBe('')
    expect(corpoDaConfirmacao(COM_DATAS, escolhas)).toEqual({
      turnos: [],
      setoresNovos: [],
      desativarSetores: [],
    })
    expect(errosDe(COM_DATAS, escolhas)).toEqual({})
  })

  it('a prévia do Gestor, sem propostas, leva só a data de início', () => {
    const doGestor = { ...PREVIA, propostas: { turnos: [], setoresNovos: [], setoresAusentes: [] } }
    expect(corpoDaConfirmacao(doGestor, escolhasIniciais(doGestor, '2026-12-03'))).toEqual({
      vigenteDesde: '2026-12-03',
      turnos: [],
      setoresNovos: [],
      desativarSetores: [],
    })
  })

  it('a escala semanal pede a data de início', () => {
    const escolhas = { ...escolhasIniciais(PREVIA, '2026-12-03'), vigenteDesde: '' }
    expect(errosDe(PREVIA, escolhas)).toEqual({ vigenteDesde: 'Escolha a partir de que dia a escala vale' })
  })

  it('o destino da seleção vira a ação da confirmação, com o setor só ao juntar', () => {
    expect(lerDestino('CRIAR')).toEqual({ acao: 'CRIAR' })
    expect(lerDestino('DEIXAR_DE_FORA')).toEqual({ acao: 'DEIXAR_DE_FORA' })
    expect(lerDestino('JUNTAR:12')).toEqual({ acao: 'JUNTAR', setorId: 12 })
  })

  it('o setor que recebe as linhas não pode ser um dos que vão ser desativados', () => {
    const iniciais = escolhasIniciais(PREVIA, '2026-12-03')
    expect(errosDe(PREVIA, iniciais)).toEqual({})
    const noDesativado: EscolhasDaPrevia = {
      ...iniciais,
      setoresNovos: ['JUNTAR:3', 'JUNTAR:5'],
      desativar: [true, false],
    }
    expect(errosDe(PREVIA, noDesativado)).toEqual({
      'setoresNovos.0': 'Este setor vai ser desativado: escolha outro ou deixe de desativá-lo',
    })
    const destinoQueNaoExiste = {
      ...iniciais,
      setoresNovos: ['JUNTAR:', 'CRIAR'],
    } as unknown as EscolhasDaPrevia
    expect(errosDe(PREVIA, destinoQueNaoExiste)).toEqual({
      'setoresNovos.0': 'Escolha o que fazer com as linhas deste setor',
    })
  })
})
