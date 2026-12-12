import { describe, expect, it } from 'vitest'
import type { AcaoRegistrada } from '@/lib/api/tipos'
import {
  alvoDaFrase,
  camposDaMudanca,
  conteudoDaExportacao,
  ehCriacao,
  filtrosDaExportacao,
  textoDoValor,
} from './linha'

const AUTOR = { id: 4, nome: 'Marina Costa', perfil: 'GESTOR' } as const

const acao = (mudar: Partial<AcaoRegistrada>): AcaoRegistrada => ({
  id: 1,
  criadoEm: '2026-11-28T13:42:00.000Z',
  acao: 'login',
  autor: AUTOR,
  alvo: null,
  setores: [],
  mudancas: [],
  exportacao: null,
  ...mudar,
})

type Exportacao = NonNullable<AcaoRegistrada['exportacao']>
const EXPORTACAO: Exportacao = {
  filtros: {
    inicio: '2026-11-01',
    fim: '2026-11-30',
    base: 'ATENDIMENTO',
    setor: null,
    turno: null,
    canal: null,
  },
  respostas: 1,
  comTelefones: false,
  telefones: null,
}

describe('a frase de cada ação', () => {
  it('o texto de uma pergunta vem entre aspas; os outros nomes, sem', () => {
    const pergunta = { tipo: 'pergunta', id: 41, nome: 'A sala estava limpa?' } as const
    expect(alvoDaFrase(acao({ alvo: pergunta }))).toEqual({ texto: 'A sala estava limpa?', citacao: true })
    const setor = { tipo: 'setor', id: 3, nome: 'Raio-X' } as const
    expect(alvoDaFrase(acao({ alvo: setor }))).toEqual({ texto: 'Raio-X', citacao: false })
  })

  it('a resposta, que não tem nome, aparece pelo número', () => {
    const alvo = { tipo: 'resposta', id: 845, nome: null } as const
    expect(alvoDaFrase(acao({ acao: 'revelacao_de_telefone', alvo }))).toEqual({
      texto: '845',
      citacao: false,
    })
  })

  it('a ação sobre a própria pessoa e a sem alvo não repetem nome nenhum', () => {
    const propria = { tipo: 'usuario', id: AUTOR.id, nome: AUTOR.nome } as const
    expect(alvoDaFrase(acao({ acao: 'troca_de_senha', alvo: propria }))).toBeNull()
    expect(alvoDaFrase(acao({ acao: 'exportacao_de_resumo' }))).toBeNull()
    const outra = { tipo: 'usuario', id: 9, nome: 'Paulo Lima' } as const
    expect(alvoDaFrase(acao({ acao: 'redefinicao_de_senha', alvo: outra }))?.texto).toBe('Paulo Lima')
  })

  it('só as criações mostram "O que foi criado"', () => {
    expect(ehCriacao('criacao_de_pergunta')).toBe(true)
    expect(ehCriacao('criacao_de_tela_de_tv')).toBe(true)
    expect(ehCriacao('edicao_de_pergunta')).toBe(false)
    expect(ehCriacao('alteracao_de_status_de_setor')).toBe(false)
  })
})

describe('"O que mudou"', () => {
  it('os campos, pelos nomes, sem repetir', () => {
    expect(
      camposDaMudanca([
        { campo: 'texto', antes: 'a', depois: 'b' },
        { campo: 'categoria', antes: 'Recepção', depois: 'Tempo de Espera' },
        { campo: 'ativa', antes: true, depois: false },
        { campo: 'ativo', antes: true, depois: false },
      ]),
    ).toBe('texto, categoria e situação')
  })

  it('os códigos viram nomes, a situação vira palavra e as listas, frase', () => {
    expect(textoDoValor('perfil', 'GESTOR')).toBe('Gestor de setor')
    expect(textoDoValor('tipo', 'SIM_NAO')).toBe('Sim ou não')
    expect(textoDoValor('ativa', false)).toBe('Inativa')
    expect(textoDoValor('ativo', true)).toBe('Ativo')
    expect(textoDoValor('setores', ['Raio-X', 'Laboratório'])).toBe('Raio-X e Laboratório')
    expect(textoDoValor('slug', 'raio-x')).toBe('/s/raio-x')
  })

  it('os tempos do totem vêm com a unidade', () => {
    expect(textoDoValor('totemReinicioSegundos', 12)).toBe('12 segundos')
    expect(textoDoValor('totemInatividadeSegundos', 300)).toBe('300 segundos')
  })

  it('os limites de nota se leem "até a nota", com o rostinho na de 1 a 5, e o tamanho dos textos, em letras', () => {
    expect(textoDoValor('npsLimiteBaixa', 6)).toBe('até 6')
    expect(textoDoValor('npsLimiteBaixissima', 0)).toBe('até 0')
    expect(textoDoValor('escalaLimiteBaixa', 3)).toBe('até 3 (Regular)')
    expect(textoDoValor('escalaLimiteBaixissima', 1)).toBe('até 1 (Muito ruim)')
    expect(textoDoValor('escalaMotivoAteNota', 2)).toBe('até 2 (Ruim)')
    expect(textoDoValor('textoLimiteCaracteres', 1000)).toBe('1.000 letras')
  })

  it('um código que o front ainda não conhece aparece como veio', () => {
    expect(textoDoValor('perfil', 'AUDITOR')).toBe('AUDITOR')
  })

  it('o campo sem valor não vira texto, para a linha dizer que estava vazio', () => {
    expect(textoDoValor('descricao', null)).toBeNull()
    expect(textoDoValor('descricao', '')).toBeNull()
    expect(textoDoValor('setores', [])).toBeNull()
  })
})

describe('as exportações', () => {
  it('os filtros com que o arquivo saiu, por extenso', () => {
    expect(filtrosDaExportacao(EXPORTACAO)).toBe(
      '01/11/2026 a 30/11/2026, pelo dia do atendimento, todos os setores, todos os turnos, todos os canais',
    )
    const comFiltros: Exportacao = {
      ...EXPORTACAO,
      filtros: {
        ...EXPORTACAO.filtros,
        base: 'ENVIO',
        setor: { id: 3, nome: 'Raio-X' },
        turno: { id: 1, nome: 'Manhã' },
        canal: 'TOTEM',
      },
    }
    expect(filtrosDaExportacao(comFiltros)).toBe(
      '01/11/2026 a 30/11/2026, pelo dia do envio, setor Raio-X, turno Manhã, canal totem',
    )
  })

  it('quantas avaliações o arquivo levou e se foram os telefones', () => {
    expect(conteudoDaExportacao(EXPORTACAO)).toBe('1 avaliação, sem os telefones')
    expect(conteudoDaExportacao({ ...EXPORTACAO, respostas: 1234, comTelefones: true, telefones: 1 })).toBe(
      '1.234 avaliações e 1 telefone completo',
    )
    expect(conteudoDaExportacao({ ...EXPORTACAO, respostas: 40, comTelefones: true, telefones: 7 })).toBe(
      '40 avaliações e 7 telefones completos',
    )
  })
})
