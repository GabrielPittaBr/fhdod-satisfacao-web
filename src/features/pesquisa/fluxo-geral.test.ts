import { describe, expect, it } from 'vitest'
import type { Classificacao, RespostaCriadaDoSetor } from '@/lib/api/tipos'
import { emAndamento, progresso, telefoneDepoisDoComentario, type AcaoFluxo } from './fluxo'
import {
  algumaBaixa,
  alvoPadrao,
  estadoInicialGeral,
  montarEnvioGeral,
  proximaGravacaoGeral,
  redutorGeral,
  setorDaPergunta,
  type AcaoGeral,
  type EstadoGeral,
  type SetorEscolhido,
} from './fluxo-geral'
import type { Gravacao } from './gravacao'

const aplicar = (estado: EstadoGeral, ...acoes: AcaoGeral[]) => acoes.reduce(redutorGeral, estado)

// O Raio-X tem as perguntas 21 e 22; o Pronto Atendimento, a 11; o Laboratório, nenhuma.
const RAIO_X: SetorEscolhido = { slug: 'raio-x', perguntaIds: [21, 22] }
const PRONTO: SetorEscolhido = { slug: 'pronto-atendimento', perguntaIds: [11] }
const LABORATORIO: SetorEscolhido = { slug: 'laboratorio', perguntaIds: [] }
const CHAVES: Record<string, string> = {
  'raio-x': 'chave-raio-x',
  'pronto-atendimento': 'chave-pronto',
  laboratorio: 'chave-laboratorio',
}

const escolher = (...setores: SetorEscolhido[]): AcaoGeral => ({
  tipo: 'ESCOLHER_SETORES',
  setores,
  chaves: Object.fromEntries(setores.map(({ slug }) => [slug, CHAVES[slug]!])),
})
const ateAsPerguntas: AcaoFluxo[] = [
  { tipo: 'DEFINIR_DATA', dataAtendimento: '2026-11-09' },
  { tipo: 'DEFINIR_TURNO', turnoId: 2 },
]
const enviada = (slug: string, id: number, classificacao: Classificacao): RespostaCriadaDoSetor => ({
  slug,
  id,
  classificacao,
  tokenComplemento: `token-${id}`,
  expiraEm: '2026-11-10T15:00:00Z',
})

describe('escolha dos setores', () => {
  it('as perguntas vêm na ordem dos toques, um setor depois do outro, com data e turno uma vez só', () => {
    let e = aplicar(estadoInicialGeral(), escolher(RAIO_X, PRONTO))
    expect(e.base.etapa).toBe('data')

    e = aplicar(e, ...ateAsPerguntas)
    expect(e.base.perguntaIds).toEqual([21, 22, 11])
    expect(setorDaPergunta(e)).toEqual({ slug: 'raio-x', ordem: 1, primeira: true })

    e = aplicar(e, { tipo: 'RESPONDER', item: { perguntaId: 21, valorNumero: 4 } })
    expect(setorDaPergunta(e)).toEqual({ slug: 'raio-x', ordem: 1, primeira: false })

    e = aplicar(e, { tipo: 'PULAR' })
    expect(setorDaPergunta(e)).toEqual({ slug: 'pronto-atendimento', ordem: 2, primeira: true })

    e = aplicar(e, { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 5 } })
    expect(e.base.etapa).toBe('nps')
    expect(setorDaPergunta(e)).toBeNull()
  })

  it('não começa sem nenhum setor, nem depois da abertura', () => {
    const inicio = estadoInicialGeral()
    expect(redutorGeral(inicio, { tipo: 'ESCOLHER_SETORES', setores: [], chaves: {} })).toBe(inicio)

    const naData = aplicar(inicio, escolher(PRONTO))
    expect(redutorGeral(naData, escolher(RAIO_X))).toBe(naData)
  })

  it('voltar da data leva à escolha, e um setor que sai leva as respostas dele junto', () => {
    let e = aplicar(
      estadoInicialGeral(),
      escolher(RAIO_X, PRONTO),
      ...ateAsPerguntas,
      { tipo: 'RESPONDER', item: { perguntaId: 21, valorNumero: 2 } },
      { tipo: 'RESPONDER', item: { perguntaId: 22, valorTexto: 'SIM' } },
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 5 } },
    )
    const caminho: string[] = []
    for (let i = 0; i < 6; i++) {
      e = redutorGeral(e, { tipo: 'VOLTAR' })
      caminho.push(e.base.etapa)
    }
    expect(caminho).toEqual(['pergunta', 'pergunta', 'pergunta', 'turno', 'data', 'abertura'])

    e = aplicar(e, escolher(PRONTO, LABORATORIO))
    expect([e.base.etapa, e.base.indice]).toEqual(['data', 0])
    expect(e.base.perguntaIds).toEqual([11])
    expect(e.base.respostas).toEqual({ 11: { perguntaId: 11, valorNumero: 5 } })
    expect(e.chaves).toEqual({ 'pronto-atendimento': 'chave-pronto', laboratorio: 'chave-laboratorio' })
  })

  it('setores sem perguntas vão da data e do turno direto para a nota', () => {
    const e = aplicar(estadoInicialGeral(), escolher(LABORATORIO), ...ateAsPerguntas)

    expect(e.base.etapa).toBe('nps')
  })
})

describe('envio da pesquisa geral', () => {
  it('a nota, a data e o turno valem para todos; cada setor leva a sua chave e as respostas dele', () => {
    const e = aplicar(
      estadoInicialGeral(),
      escolher(RAIO_X, PRONTO, LABORATORIO),
      ...ateAsPerguntas,
      { tipo: 'RESPONDER', item: { perguntaId: 21, valorNumero: 2 } },
      { tipo: 'PULAR' },
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 5 } },
      { tipo: 'SELECIONAR_NPS', nps: 7 },
    )

    expect(montarEnvioGeral(e, 'WEB')).toEqual({
      canal: 'WEB',
      dataAtendimento: '2026-11-09',
      turnoId: 2,
      nps: 7,
      site: '',
      setores: [
        { slug: 'raio-x', chaveIdempotencia: 'chave-raio-x', itens: [{ perguntaId: 21, valorNumero: 2 }] },
        {
          slug: 'pronto-atendimento',
          chaveIdempotencia: 'chave-pronto',
          itens: [{ perguntaId: 11, valorNumero: 5 }],
        },
        { slug: 'laboratorio', chaveIdempotencia: 'chave-laboratorio', itens: [] },
      ],
    })
    // o campo isca vai como está: vazio para pessoas
    expect(montarEnvioGeral(e, 'WEB', 'https://spam.example')).toMatchObject({ site: 'https://spam.example' })
  })

  it('sem a nota não existe envio, e a confirmação da API é ignorada', () => {
    const e = aplicar(estadoInicialGeral(), escolher(LABORATORIO), ...ateAsPerguntas)

    expect(montarEnvioGeral(e, 'WEB')).toBeNull()
    expect(redutorGeral(e, { tipo: 'ENVIADAS', enviadas: [enviada('laboratorio', 1, 'NORMAL')] })).toBe(e)
  })

  it('o progresso conta as perguntas de todos os setores e fecha em 100% ao enviar', () => {
    let e = aplicar(estadoInicialGeral(), escolher(RAIO_X, PRONTO), ...ateAsPerguntas)
    const valores = [progresso(e.base)]
    for (let i = 0; i < 3; i++) {
      e = redutorGeral(e, { tipo: 'PULAR' })
      valores.push(progresso(e.base))
    }
    expect(valores).toEqual([2 / 6, 3 / 6, 4 / 6, 5 / 6])

    e = aplicar(
      e,
      { tipo: 'SELECIONAR_NPS', nps: 9 },
      {
        tipo: 'ENVIADAS',
        enviadas: [enviada('raio-x', 1, 'NORMAL'), enviada('pronto-atendimento', 2, 'NORMAL')],
      },
    )
    expect(progresso(e.base)).toBe(1)
  })
})

describe('comentário e telefone', () => {
  const naNota = () =>
    aplicar(
      estadoInicialGeral(),
      escolher(RAIO_X, PRONTO),
      ...ateAsPerguntas,
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'PULAR' },
      { tipo: 'SELECIONAR_NPS', nps: 8 },
    )

  it('vão para o primeiro setor que a API classificou como baixo ou, sem nenhum, para o primeiro escolhido', () => {
    const baixa = redutorGeral(naNota(), {
      tipo: 'ENVIADAS',
      enviadas: [enviada('raio-x', 1, 'NORMAL'), enviada('pronto-atendimento', 2, 'BAIXA')],
    })
    expect([baixa.base.etapa, baixa.alvo, baixa.base.criada?.id]).toEqual([
      'comentario',
      'pronto-atendimento',
      2,
    ])
    expect(algumaBaixa(baixa)).toBe(true)

    const normal = redutorGeral(naNota(), {
      tipo: 'ENVIADAS',
      enviadas: [enviada('raio-x', 1, 'NORMAL'), enviada('pronto-atendimento', 2, 'NORMAL')],
    })
    expect([normal.alvo, normal.base.criada?.id]).toEqual(['raio-x', 1])
    expect(algumaBaixa(normal)).toBe(false)
    expect(alvoPadrao([])).toBeUndefined()
  })

  it('a pessoa escolhe o setor do comentário, e o telefone vem depois para todos', () => {
    let e = redutorGeral(naNota(), {
      tipo: 'ENVIADAS',
      enviadas: [enviada('raio-x', 1, 'NORMAL'), enviada('pronto-atendimento', 2, 'NORMAL')],
    })

    e = redutorGeral(e, { tipo: 'ESCOLHER_ALVO', slug: 'pronto-atendimento' })
    expect(e.alvo).toBe('pronto-atendimento')
    expect(e.base.criada).toEqual({
      id: 2,
      classificacao: 'NORMAL',
      tokenComplemento: 'token-2',
      expiraEm: '2026-11-10T15:00:00Z',
    })
    // um setor que não foi enviado não vira o do comentário
    expect(redutorGeral(e, { tipo: 'ESCOLHER_ALVO', slug: 'laboratorio' })).toBe(e)

    e = redutorGeral(e, { tipo: 'COMENTAR', comentario: { tipo: 'ELOGIO', texto: 'Tudo certo' } })
    expect(e.base.etapa).toBe('contato')
    // na tela do telefone, o setor não muda mais
    expect(redutorGeral(e, { tipo: 'ESCOLHER_ALVO', slug: 'raio-x' })).toBe(e)
  })

  it('o reinício apaga tudo, também a escolha e as chaves, e começa com outra chave da pesquisa geral', () => {
    const e = redutorGeral(naNota(), { tipo: 'ENVIADAS', enviadas: [enviada('raio-x', 1, 'BAIXA')] })

    expect(redutorGeral(e, { tipo: 'REINICIAR', chaveIdempotencia: 'nova' })).toEqual(
      estadoInicialGeral({}, 'nova'),
    )
  })
})

describe('motivo da nota baixa', () => {
  // A pergunta 21 do Raio-X e a 11 do Pronto Atendimento perguntam o motivo até a nota 2.
  const LIMITES = { 21: 2, 11: 2 }

  it('o motivo vai no setor da pergunta, e o setor aparece também na etapa do motivo', () => {
    let e = aplicar(estadoInicialGeral(LIMITES), escolher(RAIO_X, PRONTO), ...ateAsPerguntas)
    e = aplicar(e, { tipo: 'RESPONDER', item: { perguntaId: 21, valorNumero: 2 } })
    expect(e.base.etapa).toBe('motivo')
    expect(setorDaPergunta(e)).toEqual({ slug: 'raio-x', ordem: 1, primeira: false })

    e = aplicar(
      e,
      { tipo: 'ESCREVER_MOTIVO', motivo: 'O exame atrasou' },
      { tipo: 'CONTINUAR' },
      { tipo: 'PULAR' },
      { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 1 } },
    )
    expect(setorDaPergunta(e)).toEqual({ slug: 'pronto-atendimento', ordem: 2, primeira: false })
    e = aplicar(e, { tipo: 'PULAR' }, { tipo: 'SELECIONAR_NPS', nps: 4 })

    expect(montarEnvioGeral(e, 'WEB')?.setores).toEqual([
      {
        slug: 'raio-x',
        chaveIdempotencia: 'chave-raio-x',
        itens: [{ perguntaId: 21, valorNumero: 2, motivo: 'O exame atrasou' }],
      },
      {
        slug: 'pronto-atendimento',
        chaveIdempotencia: 'chave-pronto',
        itens: [{ perguntaId: 11, valorNumero: 1 }],
      },
    ])
  })

  it('o reinício mantém os limites', () => {
    const e = aplicar(estadoInicialGeral(LIMITES), escolher(RAIO_X), {
      tipo: 'REINICIAR',
      chaveIdempotencia: '',
    })
    expect(e).toEqual(estadoInicialGeral(LIMITES))
  })
})

describe('gravação de cada resposta na pesquisa geral', () => {
  const comeco = () =>
    aplicar(estadoInicialGeral({}, 'chave-geral'), escolher(RAIO_X, PRONTO), ...ateAsPerguntas)
  const responder = (perguntaId: number, valorNumero: number): AcaoGeral => ({
    tipo: 'RESPONDER',
    item: { perguntaId, valorNumero },
  })
  const gravou = (gravacao: Gravacao | null, avaliacao?: { id: number; token: string }): AcaoGeral => ({
    tipo: 'GRAVADA',
    gravacao: gravacao!,
    avaliacao,
  })

  it('a avaliação de cada setor nasce na primeira resposta dele, com a chave do setor', () => {
    let e = aplicar(comeco(), responder(21, 4))
    const raioX = proximaGravacaoGeral(e)
    expect(raioX).toEqual({
      tipo: 'criar',
      slug: 'raio-x',
      chave: 'chave-raio-x',
      dataAtendimento: '2026-11-09',
      turnoId: 2,
      itens: [{ perguntaId: 21, valorNumero: 4 }],
    })
    e = aplicar(e, gravou(raioX, { id: 1, token: 'a' }))

    // o setor sem resposta ainda não tem avaliação
    e = aplicar(e, { tipo: 'PULAR' })
    expect(proximaGravacaoGeral(e)).toBeNull()

    e = aplicar(e, responder(11, 2))
    expect(proximaGravacaoGeral(e)).toMatchObject({
      tipo: 'criar',
      slug: 'pronto-atendimento',
      chave: 'chave-pronto',
      itens: [{ perguntaId: 11, valorNumero: 2 }],
    })

    // uma criação com a chave de outro setor não vale
    const comOutroSetor = { ...(raioX as Extract<Gravacao, { tipo: 'criar' }>), slug: 'pronto-atendimento' }
    expect(redutorGeral(e, gravou(comOutroSetor, { id: 2, token: 'b' }))).toBe(e)
  })

  it('a nota vai pelo envio geral, com a chave da pesquisa geral e todas as respostas, também as que não gravaram', () => {
    let e = aplicar(comeco(), responder(21, 4))
    e = aplicar(e, gravou(proximaGravacaoGeral(e), { id: 1, token: 'a' }), responder(22, 3), responder(11, 5))
    e = aplicar(e, { tipo: 'SELECIONAR_NPS', nps: 9 }, { tipo: 'ENVIAR', isca: '' })

    expect(montarEnvioGeral(e, 'WEB')).toEqual({
      canal: 'WEB',
      dataAtendimento: '2026-11-09',
      turnoId: 2,
      nps: 9,
      chaveDaPesquisaGeral: 'chave-geral',
      site: '',
      setores: [
        {
          slug: 'raio-x',
          chaveIdempotencia: 'chave-raio-x',
          itens: [
            { perguntaId: 21, valorNumero: 4 },
            { perguntaId: 22, valorNumero: 3 },
          ],
        },
        {
          slug: 'pronto-atendimento',
          chaveIdempotencia: 'chave-pronto',
          itens: [{ perguntaId: 11, valorNumero: 5 }],
        },
      ],
    })

    // depois da nota, só sobra a limpeza das avaliações deixadas para trás
    e = redutorGeral(e, { tipo: 'ENVIADAS', enviadas: [enviada('raio-x', 1, 'NORMAL')] })
    expect(proximaGravacaoGeral(e)).toBeNull()
  })

  it('o setor que sai da escolha tem as respostas apagadas da avaliação dele', () => {
    let e = aplicar(comeco(), responder(21, 4))
    e = aplicar(e, gravou(proximaGravacaoGeral(e), { id: 1, token: 'a' }))

    // de volta à escolha, a pessoa tira o Raio-X
    e = aplicar(e, { tipo: 'VOLTAR' }, { tipo: 'VOLTAR' }, { tipo: 'VOLTAR' }, { tipo: 'VOLTAR' })
    expect(e.base.etapa).toBe('abertura')
    e = aplicar(e, escolher(PRONTO), ...ateAsPerguntas)
    expect(e.base.gravados).toEqual({})

    const apagar = proximaGravacaoGeral(e)
    expect(apagar).toEqual({ tipo: 'apagar', avaliacao: { id: 1, token: 'a' }, perguntaId: 21 })
    e = aplicar(e, gravou(apagar))
    expect([proximaGravacaoGeral(e), e.base.descartados]).toEqual([null, []])
  })

  it('trocar o dia depois das primeiras respostas dá outra chave ao setor', () => {
    let e = aplicar(comeco(), responder(21, 4))
    e = aplicar(e, gravou(proximaGravacaoGeral(e), { id: 1, token: 'a' }))
    e = aplicar(
      e,
      { tipo: 'VOLTAR' },
      { tipo: 'VOLTAR' },
      { tipo: 'VOLTAR' },
      { tipo: 'DEFINIR_DATA', dataAtendimento: '2026-11-08' },
      { tipo: 'DEFINIR_TURNO', turnoId: 2 },
    )
    expect(proximaGravacaoGeral(e)).toEqual({ tipo: 'recomecar', slug: 'raio-x' })

    e = aplicar(e, { tipo: 'RECOMECAR_GRAVACAO', slug: 'raio-x', chave: 'chave-raio-x-2' })
    expect(e.chaves['raio-x']).toBe('chave-raio-x-2')
    expect(proximaGravacaoGeral(e)).toMatchObject({
      tipo: 'criar',
      chave: 'chave-raio-x-2',
      dataAtendimento: '2026-11-08',
    })
  })
})

describe('pesquisa geral no totem', () => {
  const ATENDIMENTO = { dataAtendimento: '2026-12-10', turnoId: 3 }
  const inicioNoTotem = () => estadoInicialGeral({ 21: 2 }, 'chave-geral', false)
  const escolherNoTotem = (...setores: SetorEscolhido[]): AcaoGeral =>
    ({ ...escolher(...setores), atendimento: ATENDIMENTO }) as AcaoGeral
  const ateANota: AcaoGeral[] = [
    { tipo: 'RESPONDER', item: { perguntaId: 21, valorNumero: 4 } },
    { tipo: 'PULAR' },
    { tipo: 'RESPONDER', item: { perguntaId: 11, valorNumero: 5 } },
    { tipo: 'SELECIONAR_NPS', nps: 9 },
  ]
  const comentar: AcaoGeral = { tipo: 'COMENTAR', comentario: { tipo: 'ELOGIO', texto: 'Tudo certo' } }

  it('da escolha vai direto às perguntas, com a data e o turno prontos, e "Voltar" leva à escolha', () => {
    let e = aplicar(inicioNoTotem(), escolherNoTotem(RAIO_X, PRONTO))
    expect([e.base.etapa, e.base.indice]).toEqual(['pergunta', 0])
    expect(e.base).toMatchObject(ATENDIMENTO)
    expect(progresso(e.base)).toBe(0)

    e = redutorGeral(e, { tipo: 'VOLTAR' })
    expect(e.base.etapa).toBe('abertura')
    // a escolha continua na tela, e o limite de tempo também vale nela
    expect(e.setores.map(({ slug }) => slug)).toEqual(['raio-x', 'pronto-atendimento'])
    expect(emAndamento(e.base)).toBe(true)

    // setor sem perguntas: direto para a nota
    expect(aplicar(inicioNoTotem(), escolherNoTotem(LABORATORIO)).base.etapa).toBe('nps')
  })

  it('as gravações do meio e o envio levam a data, o turno e o canal TOTEM', () => {
    let e = aplicar(inicioNoTotem(), escolherNoTotem(RAIO_X, PRONTO), ateANota[0]!)
    expect(proximaGravacaoGeral(e)).toMatchObject({ tipo: 'criar', slug: 'raio-x', ...ATENDIMENTO })

    e = aplicar(e, ...ateANota.slice(1))
    expect(montarEnvioGeral(e, 'TOTEM')).toMatchObject({
      canal: 'TOTEM',
      ...ATENDIMENTO,
      nps: 9,
      chaveDaPesquisaGeral: 'chave-geral',
      setores: [{ slug: 'raio-x' }, { slug: 'pronto-atendimento' }],
    })
  })

  it('o telefone só é oferecido na avaliação que a API classificou como baixa', () => {
    const naNota = aplicar(inicioNoTotem(), escolherNoTotem(RAIO_X, PRONTO), ...ateANota)

    const normal = redutorGeral(naNota, {
      tipo: 'ENVIADAS',
      enviadas: [enviada('raio-x', 1, 'NORMAL'), enviada('pronto-atendimento', 2, 'NORMAL')],
    })
    expect(telefoneDepoisDoComentario(normal.base)).toBe(false)
    expect(redutorGeral(normal, comentar).base.etapa).toBe('comentario')

    const baixa = redutorGeral(naNota, {
      tipo: 'ENVIADAS',
      enviadas: [enviada('raio-x', 1, 'NORMAL'), enviada('pronto-atendimento', 2, 'BAIXA')],
    })
    expect(baixa.alvo).toBe('pronto-atendimento')
    expect(redutorGeral(baixa, comentar).base.etapa).toBe('contato')

    // o telefone vai para a avaliação do setor marcado: a normal não o oferece
    const outroSetor = redutorGeral(baixa, { tipo: 'ESCOLHER_ALVO', slug: 'raio-x' })
    expect(telefoneDepoisDoComentario(outroSetor.base)).toBe(false)
  })

  it('o reinício apaga a escolha e as respostas, troca a chave e continua no modo totem', () => {
    const usada = aplicar(inicioNoTotem(), escolherNoTotem(RAIO_X, PRONTO), ...ateANota, {
      tipo: 'ENVIADAS',
      enviadas: [enviada('raio-x', 1, 'BAIXA'), enviada('pronto-atendimento', 2, 'NORMAL')],
    })
    const nova = redutorGeral(usada, { tipo: 'REINICIAR', chaveIdempotencia: 'chave-geral-2' })

    expect(nova).toEqual(estadoInicialGeral({ 21: 2 }, 'chave-geral-2', false))
    expect([nova.setores, nova.chaves, nova.base.respostas, nova.enviadas]).toEqual([[], {}, {}, []])
    expect([nova.base.telefoneSempre, emAndamento(nova.base)]).toEqual([false, false])
  })

  it('uma gravação da avaliação anterior que termina depois do reinício não muda a nova', () => {
    const usada = aplicar(inicioNoTotem(), escolherNoTotem(RAIO_X), ateANota[0]!)
    const gravacao = proximaGravacaoGeral(usada)!
    const nova = redutorGeral(usada, { tipo: 'REINICIAR', chaveIdempotencia: 'chave-geral-2' })

    expect(redutorGeral(nova, { tipo: 'GRAVADA', gravacao, avaliacao: { id: 1, token: 'a' } })).toBe(nova)
  })
})
