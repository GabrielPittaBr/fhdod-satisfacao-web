import { describe, expect, it } from 'vitest'
import type { RespostaCriada } from '@/lib/api/tipos'
import {
  atendimentoDoCanal,
  emAndamento,
  estadoInicial,
  limitesDoMotivo,
  montarConclusao,
  montarEnvio,
  novaChave,
  progresso,
  proximaGravacaoDoSetor,
  redutor,
  telefoneDepoisDoComentario,
  turnoDoHorario,
  type AcaoFluxo,
  type EstadoFluxo,
} from './fluxo'
import type { Gravacao } from './gravacao'

const aplicar = (estado: EstadoFluxo, ...acoes: AcaoFluxo[]) => acoes.reduce(redutor, estado)
const criada = (classificacao: RespostaCriada['classificacao']): RespostaCriada => ({
  id: 1,
  classificacao,
  tokenComplemento: 't',
  expiraEm: '2026-11-10T15:00:00Z',
})
const inicio = () => estadoInicial([11, 12, 13], 'chave-1')
const ateAsPerguntas: AcaoFluxo[] = [
  { tipo: 'COMECAR' },
  { tipo: 'DEFINIR_DATA', dataAtendimento: '2026-11-09' },
  { tipo: 'DEFINIR_TURNO', turnoId: 2 },
]

describe('etapas da pesquisa', () => {
  it('segue data, turno, perguntas e nota de recomendação', () => {
    let e = aplicar(inicio(), { tipo: 'COMECAR' })
    expect(e.etapa).toBe('data')
    e = aplicar(e, ateAsPerguntas[1]!, ateAsPerguntas[2]!)
    expect([e.etapa, e.indice]).toEqual(['pergunta', 0])
    e = aplicar(
      e,
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 4 } },
      { tipo: 'RESPONDER', item: { perguntaId: 12, valorTexto: 'SIM' } },
      { tipo: 'RESPONDER', item: { perguntaId: 13, valorNumero: 2 } },
    )
    expect(e.etapa).toBe('nps')
  })

  it('pergunta pulada não entra no envio', () => {
    const e = aplicar(
      inicio(),
      ...ateAsPerguntas,
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 5 } },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 9 },
    )
    expect(montarEnvio(e, 'WEB')).toEqual({
      chaveIdempotencia: 'chave-1',
      canal: 'WEB',
      dataAtendimento: '2026-11-09',
      turnoId: 2,
      itens: [{ perguntaId: 11, valorNumero: 5 }],
      nps: 9,
      site: '',
    })
  })

  it('manda o campo isca sempre, com o que estiver nele', () => {
    const e = aplicar(inicio(), ...ateAsPerguntas, { tipo: 'PULAR' }, { tipo: 'PULAR' }, { tipo: 'PULAR' })
    const pronto = aplicar(e, { tipo: 'SELECIONAR_NPS', nps: 7 })
    // pessoa: o campo está fora da tela e vai vazio
    expect(montarEnvio(pronto, 'WEB')).toMatchObject({ site: '' })
    // robô que preenche todo campo: o valor vai como está, e a API recusa o envio
    expect(montarEnvio(pronto, 'WEB', 'https://spam.example')).toMatchObject({ site: 'https://spam.example' })
  })

  it('aceita pular todas as perguntas e responder só a nota', () => {
    const e = aplicar(
      inicio(),
      ...ateAsPerguntas,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 0 },
    )
    expect(montarEnvio(e, 'WEB')).toMatchObject({ itens: [], nps: 0 })
  })

  it('voltar e pular descarta a resposta dada antes', () => {
    const e = aplicar(
      inicio(),
      ...ateAsPerguntas,
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 1 } },
      { tipo: 'VOLTAR' },
      { tipo: 'PULAR' },
    )
    expect(e.respostas).toEqual({})
    expect(e.indice).toBe(1)
  })

  it('voltar refaz o caminho até a abertura', () => {
    let e = aplicar(inicio(), ...ateAsPerguntas, { tipo: 'PULAR' })
    const caminho: string[] = []
    for (let i = 0; i < 5; i++) {
      e = redutor(e, { tipo: 'VOLTAR' })
      caminho.push(e.etapa)
    }
    expect(caminho).toEqual(['pergunta', 'turno', 'data', 'abertura', 'abertura'])
  })

  it('ignora resposta de uma pergunta que não é a atual (toque atrasado)', () => {
    const e = aplicar(inicio(), ...ateAsPerguntas, {
      tipo: 'RESPONDER',
      item: { perguntaId: 13, valorNumero: 3 },
    })
    expect([e.indice, e.respostas]).toEqual([0, {}])
  })
})

describe('nota de recomendação obrigatória', () => {
  it('sem a nota não existe envio', () => {
    const e = aplicar(inicio(), ...ateAsPerguntas, { tipo: 'PULAR' }, { tipo: 'PULAR' }, { tipo: 'PULAR' })
    expect(e.etapa).toBe('nps')
    expect(montarEnvio(e, 'WEB')).toBeNull()
    // não há "pular" na nota, e a confirmação do servidor é ignorada sem ela
    expect(redutor(e, { tipo: 'PULAR' })).toBe(e)
    expect(redutor(e, { tipo: 'ENVIADA', criada: criada('NORMAL') })).toBe(e)
    expect(redutor(e, { tipo: 'CONCLUIR' })).toBe(e)
  })

  it('só aceita notas inteiras de 0 a 10', () => {
    const e = aplicar(inicio(), ...ateAsPerguntas, { tipo: 'PULAR' }, { tipo: 'PULAR' }, { tipo: 'PULAR' })
    expect(redutor(e, { tipo: 'SELECIONAR_NPS', nps: 11 }).nps).toBeNull()
    expect(redutor(e, { tipo: 'SELECIONAR_NPS', nps: 7.5 }).nps).toBeNull()
    expect(redutor(e, { tipo: 'SELECIONAR_NPS', nps: 10 }).nps).toBe(10)
  })

  it('o caminho depois do envio depende da classificação que a API devolve', () => {
    const naNota = aplicar(
      inicio(),
      ...ateAsPerguntas,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 3 },
    )
    const comentario = { tipo: 'RECLAMACAO', texto: 'Demorou' } as const

    const baixa = aplicar(
      naNota,
      { tipo: 'ENVIADA', criada: criada('BAIXA') },
      { tipo: 'COMENTAR', comentario },
    )
    expect([baixa.etapa, baixa.comentario]).toEqual(['contato', comentario])

    // avaliação normal não passa pela tela do telefone
    const normal = aplicar(
      naNota,
      { tipo: 'ENVIADA', criada: criada('NORMAL') },
      { tipo: 'COMENTAR', comentario },
    )
    expect(normal.etapa).toBe('comentario')
    expect(redutor(normal, { tipo: 'CONCLUIR' }).etapa).toBe('agradecimento')
  })

  it('depois de enviada, não dá para voltar e mudar a nota', () => {
    const e = aplicar(
      inicio(),
      ...ateAsPerguntas,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 8 },
      { tipo: 'ENVIADA', criada: criada('NORMAL') },
    )
    expect(redutor(e, { tipo: 'VOLTAR' })).toBe(e)
    expect(redutor(e, { tipo: 'SELECIONAR_NPS', nps: 1 })).toBe(e)
  })
})

describe('telefone para retorno', () => {
  const comentario = { tipo: 'ELOGIO', texto: 'Fui muito bem atendido' } as const
  const enviadaComNota = (estado: EstadoFluxo, classificacao: RespostaCriada['classificacao']) =>
    aplicar(
      estado,
      ...ateAsPerguntas,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 10 },
      { tipo: 'ENVIADA', criada: criada(classificacao) },
    )

  it('na web, vem depois do comentário para todos, também com "Agora não"', () => {
    const web = enviadaComNota(estadoInicial([11, 12, 13], 'chave-1', { telefoneSempre: true }), 'NORMAL')

    expect(telefoneDepoisDoComentario(web)).toBe(true)
    expect(redutor(web, { tipo: 'COMENTAR', comentario })).toMatchObject({ etapa: 'contato', comentario })
    expect(redutor(web, { tipo: 'COMENTAR', comentario: null })).toMatchObject({
      etapa: 'contato',
      comentario: null,
    })
  })

  it('no totem, só a avaliação que a API classificou como baixa passa por ele', () => {
    expect(telefoneDepoisDoComentario(enviadaComNota(inicio(), 'NORMAL'))).toBe(false)
    expect(telefoneDepoisDoComentario(enviadaComNota(inicio(), 'BAIXA'))).toBe(true)
    expect(telefoneDepoisDoComentario(enviadaComNota(inicio(), 'BAIXISSIMA'))).toBe(true)
  })

  it('o reinício mantém a regra do telefone', () => {
    const web = estadoInicial([11], 'chave-1', { telefoneSempre: true })

    expect(redutor(web, { tipo: 'REINICIAR', chaveIdempotencia: 'chave-2' }).telefoneSempre).toBe(true)
  })
})

describe('reinício (totem)', () => {
  it('apaga tudo do paciente anterior e troca a chave de idempotência', () => {
    const usado = aplicar(
      inicio(),
      { tipo: 'COMECAR', atendimento: { dataAtendimento: '2026-11-10', turnoId: 1 } },
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 2 } },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 4 },
      { tipo: 'ENVIADA', criada: criada('BAIXA') },
      { tipo: 'COMENTAR', comentario: { tipo: 'RECLAMACAO', texto: 'Esperei muito' } },
    )
    expect(usado.etapa).toBe('contato')
    expect(redutor(usado, { tipo: 'REINICIAR', chaveIdempotencia: 'chave-2' })).toEqual(
      estadoInicial([11, 12, 13], 'chave-2'),
    )
  })

  it('a avaliação está em andamento de "Começar" até o agradecimento', () => {
    let e = inicio()
    expect(emAndamento(e)).toBe(false)

    e = aplicar(e, { tipo: 'COMECAR', atendimento: { dataAtendimento: '2026-11-10', turnoId: 3 } })
    expect(emAndamento(e)).toBe(true)

    e = aplicar(
      e,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 9 },
      { tipo: 'ENVIADA', criada: criada('NORMAL') },
    )
    expect([e.etapa, emAndamento(e)]).toEqual(['comentario', true])

    e = redutor(e, { tipo: 'CONCLUIR' })
    expect([e.etapa, emAndamento(e)]).toEqual(['agradecimento', false])
  })

  it('quem volta da primeira pergunta à abertura deixa respostas na memória: ainda está em andamento', () => {
    const naAbertura = aplicar(
      inicio(),
      { tipo: 'COMECAR', atendimento: { dataAtendimento: '2026-11-10', turnoId: 3 } },
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 2 } },
      { tipo: 'VOLTAR' },
      { tipo: 'VOLTAR' },
    )
    expect(naAbertura.etapa).toBe('abertura')
    expect(naAbertura.respostas).not.toEqual({})
    expect(emAndamento(naAbertura)).toBe(true)

    const reiniciada = redutor(naAbertura, { tipo: 'REINICIAR', chaveIdempotencia: 'chave-2' })
    expect([reiniciada.respostas, emAndamento(reiniciada)]).toEqual([{}, false])
  })

  it('a data de hoje e o turno da hora são só do totem; na web, quem diz é a pessoa', () => {
    const turnos = [
      { id: 1, nome: 'Manhã', horaInicio: '07:00', horaFim: '19:00', ordem: 1 },
      { id: 3, nome: 'Noite', horaInicio: '19:00', horaFim: '07:00', ordem: 2 },
    ]
    const agora = new Date(2026, 10, 10, 22, 30)
    expect(atendimentoDoCanal('TOTEM', turnos, agora)).toEqual({ dataAtendimento: '2026-11-10', turnoId: 3 })
    expect(atendimentoDoCanal('WEB', turnos, agora)).toBeUndefined()
  })

  it('no totem a pesquisa começa direto nas perguntas, com data e turno prontos', () => {
    const e = aplicar(inicio(), {
      tipo: 'COMECAR',
      atendimento: { dataAtendimento: '2026-11-10', turnoId: 3 },
    })
    expect([e.etapa, e.dataAtendimento, e.turnoId]).toEqual(['pergunta', '2026-11-10', 3])
    expect(redutor(e, { tipo: 'VOLTAR' }).etapa).toBe('abertura')
  })
})

describe('apoio', () => {
  it('progresso cresce por proporção e fecha em 100% ao enviar', () => {
    let e = aplicar(inicio(), ...ateAsPerguntas)
    const valores = [progresso(e)]
    for (let i = 0; i < 3; i++) {
      e = redutor(e, { tipo: 'PULAR' })
      valores.push(progresso(e))
    }
    expect(valores).toEqual([2 / 6, 3 / 6, 4 / 6, 5 / 6])
    e = aplicar(e, { tipo: 'SELECIONAR_NPS', nps: 10 }, { tipo: 'ENVIADA', criada: criada('NORMAL') })
    expect(progresso(e)).toBe(1)
  })

  it('escolhe o turno pelo horário, inclusive o que atravessa a meia-noite', () => {
    const turnos = [
      { id: 1, horaInicio: '07:00', horaFim: '13:00' },
      { id: 2, horaInicio: '13:00', horaFim: '19:00' },
      { id: 3, horaInicio: '19:00', horaFim: '07:00' },
    ]
    const as = (h: number, m = 0) => turnoDoHorario(turnos, new Date(2026, 10, 10, h, m))
    expect([as(7), as(12, 59), as(13), as(18, 59), as(19), as(23, 59), as(0), as(6, 59)]).toEqual([
      1, 1, 2, 2, 3, 3, 3, 3,
    ])
  })

  it('gera chaves diferentes no formato UUID', () => {
    const [a, b] = [novaChave(), novaChave()]
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(a).not.toBe(b)
  })
})

describe('motivo da nota baixa', () => {
  // As perguntas 11 e 13 são de rostinhos e perguntam o motivo até a nota 2; a 12 é de sim ou não.
  const comMotivo = () => estadoInicial([11, 12, 13], 'chave-1', { limitesDoMotivo: { 11: 2, 13: 2 } })
  const nasPerguntas = () => aplicar(comMotivo(), ...ateAsPerguntas)
  const nota = (perguntaId: number, valorNumero: number): AcaoFluxo => ({
    tipo: 'RESPONDER',
    item: { perguntaId, valorNumero },
  })
  const escrever = (motivo: string): AcaoFluxo => ({ tipo: 'ESCREVER_MOTIVO', motivo })
  const ateOEnvio: AcaoFluxo[] = [
    { tipo: 'RESPONDER', item: { perguntaId: 12, valorTexto: 'SIM' } },
    nota(13, 5),
    { tipo: 'SELECIONAR_NPS', nps: 3 },
  ]

  it('o limite vem da API e vale só nas perguntas de 1 a 5 com o motivo', () => {
    expect(
      limitesDoMotivo([
        { id: 11, tipo: 'ESCALA_1_5', motivo: { ateNota: 2 } },
        { id: 12, tipo: 'SIM_NAO', motivo: null },
        { id: 13, tipo: 'ESCALA_1_5', motivo: null },
        { id: 14, tipo: 'ESCALA_1_5' },
        { id: 15, tipo: 'ESCALA_1_5', motivo: { ateNota: 3 } },
      ]),
    ).toEqual({ 11: 2, 15: 3 })
  })

  it('a nota até o limite abre a etapa do motivo, na mesma pergunta; a nota acima avança como antes', () => {
    for (const valor of [1, 2]) {
      const e = aplicar(nasPerguntas(), nota(11, valor))
      expect([e.etapa, e.indice]).toEqual(['motivo', 0])
      expect(e.respostas[11]).toEqual({ perguntaId: 11, valorNumero: valor })
    }
    for (const valor of [3, 4, 5]) {
      const e = aplicar(nasPerguntas(), nota(11, valor))
      expect([e.etapa, e.indice]).toEqual(['pergunta', 1])
    }
  })

  it('sem o limite da API, a pergunta não abre a etapa do motivo', () => {
    const e = aplicar(estadoInicial([11, 12], 'chave-1'), ...ateAsPerguntas, nota(11, 1))
    expect([e.etapa, e.indice]).toEqual(['pergunta', 1])
  })

  it('o motivo escrito vai no item do envio, sem os espaços das pontas', () => {
    let e = aplicar(nasPerguntas(), nota(11, 1), escrever('  Esperei muito '), { tipo: 'CONTINUAR' })
    expect([e.etapa, e.indice]).toEqual(['pergunta', 1])
    e = aplicar(e, ...ateOEnvio)
    expect(montarEnvio(e, 'WEB')?.itens).toEqual([
      { perguntaId: 11, valorNumero: 1, motivo: 'Esperei muito' },
      { perguntaId: 12, valorTexto: 'SIM' },
      { perguntaId: 13, valorNumero: 5 },
    ])
  })

  it('pular, ou continuar com a caixa vazia, mantém a nota e segue sem motivo', () => {
    for (const sair of [{ tipo: 'PULAR' }, { tipo: 'CONTINUAR' }] as const) {
      const texto = sair.tipo === 'PULAR' ? 'Escrevi e desisti' : '   '
      const e = aplicar(nasPerguntas(), nota(11, 2), escrever(texto), sair, ...ateOEnvio)
      expect(montarEnvio(e, 'WEB')?.itens[0]).toEqual({ perguntaId: 11, valorNumero: 2 })
    }
  })

  it('voltar leva aos rostinhos; outra nota baixa mantém o texto, e uma acima do limite o apaga', () => {
    let e = aplicar(nasPerguntas(), nota(11, 2), escrever('A sala estava fria'), { tipo: 'VOLTAR' })
    expect([e.etapa, e.indice]).toEqual(['pergunta', 0])

    e = aplicar(e, nota(11, 1))
    expect([e.etapa, e.respostas[11]]).toEqual([
      'motivo',
      { perguntaId: 11, valorNumero: 1, motivo: 'A sala estava fria' },
    ])

    e = aplicar(e, { tipo: 'VOLTAR' }, nota(11, 4))
    expect([e.etapa, e.indice]).toEqual(['pergunta', 1])
    expect(e.respostas[11]).toEqual({ perguntaId: 11, valorNumero: 4 })
  })

  it('voltar para uma pergunta que teve a etapa do motivo mostra o texto escrito', () => {
    let e = aplicar(nasPerguntas(), nota(11, 1), escrever('Ninguém me explicou'), { tipo: 'CONTINUAR' })
    e = aplicar(e, { tipo: 'VOLTAR' })
    expect([e.etapa, e.indice, e.respostas[11]?.motivo]).toEqual(['motivo', 0, 'Ninguém me explicou'])
    e = aplicar(e, { tipo: 'VOLTAR' })
    expect([e.etapa, e.indice]).toEqual(['pergunta', 0])

    // da nota de recomendação, a última pergunta com nota baixa também passa pela etapa do motivo
    e = aplicar(nasPerguntas(), nota(11, 5), { tipo: 'PULAR' }, nota(13, 2), { tipo: 'PULAR' })
    expect(e.etapa).toBe('nps')
    e = aplicar(e, { tipo: 'VOLTAR' })
    expect([e.etapa, e.indice]).toEqual(['motivo', 2])

    // a pergunta com nota acima do limite volta direto aos rostinhos
    e = aplicar(nasPerguntas(), nota(11, 4), { tipo: 'VOLTAR' })
    expect([e.etapa, e.indice]).toEqual(['pergunta', 0])
  })

  it('a barra de progresso não anda na etapa do motivo', () => {
    const naPergunta = nasPerguntas()
    const noMotivo = aplicar(naPergunta, nota(11, 1))
    expect(progresso(noMotivo)).toBe(progresso(naPergunta))
    expect(progresso(aplicar(noMotivo, { tipo: 'CONTINUAR' }))).toBeGreaterThan(progresso(naPergunta))
  })

  it('escrever fora da etapa do motivo não muda nada', () => {
    const e = nasPerguntas()
    expect(aplicar(e, escrever('texto'), { tipo: 'CONTINUAR' })).toBe(e)
  })

  it('o reinício apaga o motivo do paciente anterior e mantém os limites', () => {
    const e = aplicar(nasPerguntas(), nota(11, 1), escrever('Demorou'), {
      tipo: 'REINICIAR',
      chaveIdempotencia: 'chave-2',
    })
    expect(e).toEqual(estadoInicial([11, 12, 13], 'chave-2', { limitesDoMotivo: { 11: 2, 13: 2 } }))
  })
})

describe('gravação de cada resposta', () => {
  const SLUG = 'pronto-atendimento'
  const AVALIACAO = { id: 845, token: 'token-845' }
  const proxima = (e: EstadoFluxo) => proximaGravacaoDoSetor(e, SLUG)
  /** A API confirma a gravação; na criação, devolve a avaliação. */
  const gravou = (gravacao: Gravacao | null, avaliacao = AVALIACAO): AcaoFluxo => ({
    tipo: 'GRAVADA',
    gravacao: gravacao!,
    avaliacao: gravacao?.tipo === 'criar' ? avaliacao : undefined,
  })
  /** Grava tudo o que falta, como a fila faria com a API respondendo. */
  const gravarTudo = (e: EstadoFluxo) => {
    for (let g = proxima(e); g; g = proxima(e)) e = redutor(e, gravou(g))
    return e
  }
  const responder = (perguntaId: number, valorNumero: number): AcaoFluxo => ({
    tipo: 'RESPONDER',
    item: { perguntaId, valorNumero },
  })

  it('a primeira resposta cria a avaliação, e as seguintes vão pelo token', () => {
    let e = aplicar(inicio(), ...ateAsPerguntas)
    // quem ainda não respondeu nada não deixa avaliação
    expect(proxima(e)).toBeNull()

    e = aplicar(e, responder(11, 4))
    // o toque já avançou: a gravação corre por trás
    expect([e.etapa, e.indice]).toEqual(['pergunta', 1])
    const criar = proxima(e)
    expect(criar).toEqual({
      tipo: 'criar',
      slug: SLUG,
      chave: 'chave-1',
      dataAtendimento: '2026-11-09',
      turnoId: 2,
      itens: [{ perguntaId: 11, valorNumero: 4 }],
    })

    e = aplicar(e, gravou(criar))
    expect(proxima(e)).toBeNull()

    e = aplicar(e, { tipo: 'RESPONDER', item: { perguntaId: 12, valorTexto: 'SIM' } })
    expect(proxima(e)).toEqual({
      tipo: 'gravar',
      avaliacao: AVALIACAO,
      item: { perguntaId: 12, valorTexto: 'SIM' },
    })
  })

  it('as respostas dadas antes da criação voltar vão juntas nela, na ordem das perguntas', () => {
    const e = aplicar(inicio(), ...ateAsPerguntas, responder(11, 4), responder(12, 2))
    expect(proxima(e)).toMatchObject({
      tipo: 'criar',
      itens: [
        { perguntaId: 11, valorNumero: 4 },
        { perguntaId: 12, valorNumero: 2 },
      ],
    })
  })

  it('"Pular" numa pergunta já respondida apaga a resposta, e "Voltar" com outra nota grava a nova', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4), responder(12, 5)))

    e = aplicar(e, { tipo: 'VOLTAR' }, { tipo: 'PULAR' })
    expect(proxima(e)).toEqual({ tipo: 'apagar', avaliacao: AVALIACAO, perguntaId: 12 })
    e = aplicar(e, gravou(proxima(e)))
    expect(proxima(e)).toBeNull()

    e = aplicar(e, { tipo: 'VOLTAR' }, { tipo: 'VOLTAR' }, responder(11, 3))
    expect(proxima(e)).toEqual({
      tipo: 'gravar',
      avaliacao: AVALIACAO,
      item: { perguntaId: 11, valorNumero: 3 },
    })
  })

  it('a resposta antiga que chega depois não vale mais que a nova: a nova é gravada em seguida', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4)))
    e = aplicar(e, responder(12, 5))
    const antiga = proxima(e)

    // enquanto a gravação ia, a pessoa voltou e trocou a nota
    e = aplicar(e, { tipo: 'VOLTAR' }, responder(12, 1))
    e = aplicar(e, gravou(antiga))
    expect(proxima(e)).toEqual({
      tipo: 'gravar',
      avaliacao: AVALIACAO,
      item: { perguntaId: 12, valorNumero: 1 },
    })
  })

  it('o motivo não vai a cada letra: a nota vai no toque, e o texto quando a pessoa continua', () => {
    const comMotivo = estadoInicial([11, 12, 13], 'chave-1', { limitesDoMotivo: { 11: 2 } })
    let e = aplicar(comMotivo, ...ateAsPerguntas, responder(11, 2))
    expect(e.etapa).toBe('motivo')
    e = aplicar(e, gravou(proxima(e)))

    e = aplicar(e, { tipo: 'ESCREVER_MOTIVO', motivo: 'Esperei mu' })
    expect(proxima(e)).toBeNull()

    e = aplicar(e, { tipo: 'ESCREVER_MOTIVO', motivo: '  Esperei muito  ' }, { tipo: 'CONTINUAR' })
    expect(proxima(e)).toEqual({
      tipo: 'gravar',
      avaliacao: AVALIACAO,
      item: { perguntaId: 11, valorNumero: 2, motivo: 'Esperei muito' },
    })
    e = aplicar(e, gravou(proxima(e)))

    // de volta aos rostinhos, outra nota baixa é gravada no toque, com o motivo que já estava gravado
    e = aplicar(e, { tipo: 'VOLTAR' }, { tipo: 'VOLTAR' }, responder(11, 1))
    expect(e.etapa).toBe('motivo')
    expect(proxima(e)).toMatchObject({ item: { perguntaId: 11, valorNumero: 1, motivo: 'Esperei muito' } })
  })

  it('a gravação que falhou continua na fila, e a nota a leva no envio com tudo de uma vez', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4)))
    e = aplicar(e, responder(12, 2))
    e = aplicar(e, { tipo: 'GRAVACAO_FALHOU', gravacao: proxima(e)!, tokenRecusado: false })
    expect(proxima(e)).toMatchObject({ tipo: 'gravar', item: { perguntaId: 12, valorNumero: 2 } })

    e = aplicar(e, { tipo: 'PULAR' }, { tipo: 'SELECIONAR_NPS', nps: 7 }, { tipo: 'ENVIAR', isca: '' })
    expect(montarConclusao(e, SLUG, 'WEB')).toEqual({
      nota: null,
      corpo: {
        chaveIdempotencia: 'chave-1',
        canal: 'WEB',
        dataAtendimento: '2026-11-09',
        turnoId: 2,
        itens: [
          { perguntaId: 11, valorNumero: 4 },
          { perguntaId: 12, valorNumero: 2 },
        ],
        nps: 7,
        site: '',
      },
    })
  })

  it('com tudo gravado, a nota vai pelo PUT, com o envio com tudo como plano B', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4), responder(12, 5)))
    e = aplicar(e, { tipo: 'PULAR' }, { tipo: 'SELECIONAR_NPS', nps: 9 }, { tipo: 'ENVIAR', isca: '' })
    const conclusao = montarConclusao(e, SLUG, 'WEB')
    expect(conclusao?.nota).toEqual({ id: 845, token: 'token-845', nps: 9 })
    expect(conclusao?.corpo.itens).toHaveLength(2)
  })

  it('quem pulou todas as perguntas cria a avaliação com a nota', () => {
    const e = aplicar(
      inicio(),
      ...ateAsPerguntas,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 10 },
    )
    expect(proxima(e)).toBeNull()
    expect(montarConclusao(e, SLUG, 'WEB')).toMatchObject({ nota: null, corpo: { itens: [], nps: 10 } })
  })

  it('com o campo isca preenchido, a nota vai sempre pelo envio com tudo, que a API recusa', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4)))
    e = aplicar(e, { tipo: 'PULAR' }, { tipo: 'PULAR' }, { tipo: 'SELECIONAR_NPS', nps: 9 })
    e = aplicar(e, { tipo: 'ENVIAR', isca: 'robo.com' })
    expect(montarConclusao(e, SLUG, 'WEB')).toMatchObject({ nota: null, corpo: { site: 'robo.com' } })
  })

  it('o token recusado pede outro pela mesma chave, com as respostas da tela', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4)))
    e = aplicar(e, responder(12, 2))
    e = aplicar(e, { tipo: 'GRAVACAO_FALHOU', gravacao: proxima(e)!, tokenRecusado: true })
    const criar = proxima(e)
    expect(criar).toMatchObject({
      tipo: 'criar',
      chave: 'chave-1',
      itens: [{ perguntaId: 11 }, { perguntaId: 12 }],
    })

    e = aplicar(e, gravou(criar, { id: 845, token: 'token-novo' }))
    expect(e.gravados[SLUG]).toMatchObject({ id: 845, token: 'token-novo' })
    expect(proxima(e)).toBeNull()
  })

  it('trocar o turno depois da primeira resposta recomeça a avaliação, e as respostas da antiga saem', () => {
    let e = gravarTudo(aplicar(inicio(), ...ateAsPerguntas, responder(11, 4)))
    e = aplicar(e, { tipo: 'VOLTAR' }, { tipo: 'VOLTAR' }, { tipo: 'DEFINIR_TURNO', turnoId: 3 })
    expect(proxima(e)).toEqual({ tipo: 'recomecar', slug: SLUG })

    e = aplicar(e, { tipo: 'RECOMECAR_GRAVACAO', slug: SLUG, chave: 'chave-2' })
    expect(e.chaveIdempotencia).toBe('chave-2')
    const criar = proxima(e)
    expect(criar).toMatchObject({ tipo: 'criar', chave: 'chave-2', turnoId: 3, itens: [{ perguntaId: 11 }] })

    e = aplicar(e, gravou(criar, { id: 846, token: 'token-846' }))
    expect(proxima(e)).toEqual({ tipo: 'apagar', avaliacao: AVALIACAO, perguntaId: 11 })
    e = aplicar(e, gravou(proxima(e)))
    expect([proxima(e), e.descartados]).toEqual([null, []])
  })

  it('com a nota a caminho, não dá para voltar nem trocar a nota; se ela falhar, as respostas continuam', () => {
    let e = aplicar(inicio(), ...ateAsPerguntas, { tipo: 'PULAR' }, { tipo: 'PULAR' }, { tipo: 'PULAR' })
    e = aplicar(e, { tipo: 'SELECIONAR_NPS', nps: 8 }, { tipo: 'ENVIAR', isca: '' })
    expect(e.enviando).toBe(true)
    expect(aplicar(e, { tipo: 'VOLTAR' }, { tipo: 'SELECIONAR_NPS', nps: 2 })).toBe(e)

    e = aplicar(e, { tipo: 'ENVIO_FALHOU' })
    expect([e.enviando, e.etapa, e.nps]).toEqual([false, 'nps', 8])
  })

  it('depois da nota, as respostas não são mais gravadas: a avaliação está concluída', () => {
    let e = aplicar(inicio(), ...ateAsPerguntas, responder(11, 4), { tipo: 'PULAR' }, { tipo: 'PULAR' })
    e = aplicar(e, { tipo: 'SELECIONAR_NPS', nps: 8 }, { tipo: 'ENVIAR', isca: '' })
    expect(proxima(e)).not.toBeNull()
    e = aplicar(e, { tipo: 'ENVIADA', criada: criada('NORMAL') })
    expect([e.etapa, e.enviando, proxima(e)]).toEqual(['comentario', false, null])
  })

  it('o reinício não reenvia nada, e a criação da pesquisa anterior não muda a nova', () => {
    let e = aplicar(
      inicio(),
      { tipo: 'COMECAR', atendimento: { dataAtendimento: '2026-11-10', turnoId: 1 } },
      responder(11, 2),
    )
    const criar = proxima(e)
    e = gravarTudo(aplicar(e, gravou(criar), responder(12, 1)))
    e = aplicar(e, responder(13, 5))
    expect(proxima(e)).not.toBeNull()

    e = aplicar(e, { tipo: 'REINICIAR', chaveIdempotencia: 'chave-2' })
    expect([proxima(e), e.gravados, e.descartados]).toEqual([null, {}, []])
    // a resposta da criação anterior chega atrasada
    expect(redutor(e, gravou(criar))).toBe(e)
  })
})
