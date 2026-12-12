import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { AcaoRegistrada } from '@/lib/api/tipos'
import { LinhaDaAcao } from './LinhaDaAcao'

const EDICAO: AcaoRegistrada = {
  id: 912,
  criadoEm: '2026-11-28T13:42:00.000Z',
  acao: 'edicao_de_pergunta',
  autor: { id: 4, nome: 'Marina Costa', perfil: 'GESTOR' },
  alvo: { tipo: 'pergunta', id: 41, nome: 'Como você avalia o tempo de espera para o exame?' },
  setores: [{ id: 3, nome: 'Raio-X' }],
  mudancas: [
    {
      campo: 'texto',
      antes: 'Como foi a espera?',
      depois: 'Como você avalia o tempo de espera para o exame?',
    },
    { campo: 'categoria', antes: 'Recepção', depois: 'Tempo de Espera' },
  ],
  exportacao: null,
}

/** O texto da linha, sem as tags, como o leitor de tela lê. */
const texto = (acao: AcaoRegistrada) =>
  renderToStaticMarkup(<LinhaDaAcao acao={acao} />)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()

describe('a linha de uma ação', () => {
  it('se lê como frase: quando, quem fez, o quê, sobre o quê e onde', () => {
    expect(texto(EDICAO)).toBe(
      '28/11/2026 às 10:42 Marina Costa (Gestor de setor) editou a pergunta “Como você avalia o tempo de ' +
        'espera para o exame?” Setor: Raio-X O que mudou: texto e categoria Texto Antes Como foi a espera? ' +
        'Depois Como você avalia o tempo de espera para o exame? Categoria Antes Recepção Depois Tempo de Espera',
    )
  })

  it('o IP só aparece quando a API o manda', () => {
    expect(texto(EDICAO)).not.toContain('IP')
    expect(texto({ ...EDICAO, ip: '10.0.0.5' })).toContain('IP: 10.0.0.5')
    expect(texto({ ...EDICAO, ip: null })).toContain('IP: não identificado')
  })

  it('a criação mostra o que foi criado, só com os campos que ganharam valor', () => {
    const criacao: AcaoRegistrada = {
      ...EDICAO,
      acao: 'criacao_de_setor',
      alvo: { tipo: 'setor', id: 7, nome: 'Tomografia' },
      setores: [{ id: 7, nome: 'Tomografia' }],
      mudancas: [
        { campo: 'nome', antes: null, depois: 'Tomografia' },
        { campo: 'slug', antes: null, depois: 'tomografia' },
        { campo: 'descricao', antes: null, depois: null },
      ],
    }
    const linha = texto(criacao)
    expect(linha).toContain('Marina Costa (Gestor de setor) criou o setor Tomografia')
    expect(linha).toContain('O que foi criado Nome Tomografia Endereço da pesquisa /s/tomografia')
    expect(linha).not.toContain('Descrição')
    expect(linha).not.toContain('Antes')
  })

  it('a exportação mostra os filtros e o que o arquivo levou', () => {
    const exportacao: AcaoRegistrada = {
      ...EDICAO,
      acao: 'exportacao_de_respostas',
      autor: { id: 2, nome: 'Paulo Lima', perfil: 'OUVIDORIA' },
      alvo: null,
      mudancas: [],
      exportacao: {
        filtros: {
          inicio: '2026-11-01',
          fim: '2026-11-30',
          base: 'ATENDIMENTO',
          setor: { id: 3, nome: 'Raio-X' },
          turno: null,
          canal: null,
        },
        respostas: 120,
        comTelefones: true,
        telefones: 3,
      },
    }
    expect(texto(exportacao)).toBe(
      '28/11/2026 às 10:42 Paulo Lima (Ouvidoria) exportou as respostas em Excel Setor: Raio-X Filtros: ' +
        '01/11/2026 a 30/11/2026, pelo dia do atendimento, setor Raio-X, todos os turnos, todos os canais ' +
        'No arquivo: 120 avaliações e 3 telefones completos',
    )
  })

  it('a mudança das configurações mostra o antes e o depois em segundos, sem alvo nem setor', () => {
    const configuracoes: AcaoRegistrada = {
      ...EDICAO,
      acao: 'edicao_de_configuracoes',
      autor: { id: 1, nome: 'Ana Souza', perfil: 'SUPER_ADMIN' },
      alvo: null,
      setores: [],
      mudancas: [
        { campo: 'totemReinicioSegundos', antes: 15, depois: 12 },
        { campo: 'totemInatividadeSegundos', antes: 60, depois: 90 },
      ],
    }
    expect(texto(configuracoes)).toBe(
      '28/11/2026 às 10:42 Ana Souza (Super Admin) mudou as configurações O que mudou: tempo do ' +
        'agradecimento no totem e tempo sem toque no totem Tempo do agradecimento no totem Antes 15 segundos ' +
        'Depois 12 segundos Tempo sem toque no totem Antes 60 segundos Depois 90 segundos',
    )
  })

  it('a mudança dos limites de nota e dos textos se lê como frase, com o antes e o depois', () => {
    const configuracoes: AcaoRegistrada = {
      ...EDICAO,
      acao: 'edicao_de_configuracoes',
      autor: { id: 1, nome: 'Ana Souza', perfil: 'SUPER_ADMIN' },
      alvo: null,
      setores: [],
      mudancas: [
        { campo: 'npsLimiteBaixa', antes: 6, depois: 5 },
        { campo: 'escalaLimiteBaixissima', antes: 1, depois: 2 },
        { campo: 'escalaMotivoAteNota', antes: 2, depois: 3 },
        { campo: 'textoLimiteCaracteres', antes: 500, depois: 800 },
      ],
    }
    expect(texto(configuracoes)).toBe(
      '28/11/2026 às 10:42 Ana Souza (Super Admin) mudou as configurações O que mudou: nota baixa de 0 a 10, ' +
        'nota baixíssima de 1 a 5, pergunta do que não foi bom e tamanho máximo dos textos ' +
        'Nota baixa de 0 a 10 Antes até 6 Depois até 5 ' +
        'Nota baixíssima de 1 a 5 Antes até 1 (Muito ruim) Depois até 2 (Ruim) ' +
        'Pergunta do que não foi bom Antes até 2 (Ruim) Depois até 3 (Regular) ' +
        'Tamanho máximo dos textos Antes 500 letras Depois 800 letras',
    )
  })

  it('a linha sem autor não quebra', () => {
    expect(texto({ ...EDICAO, autor: null })).toContain('Autor desconhecido editou a pergunta')
  })
})
