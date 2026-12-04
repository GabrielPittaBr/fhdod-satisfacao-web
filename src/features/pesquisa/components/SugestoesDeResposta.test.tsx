import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Comentario } from '../fluxo'
import { EtapaComentario } from './EtapaComentario'
import { EtapaMotivo } from './EtapaMotivo'
import { SugestoesDeResposta } from './SugestoesDeResposta'

const nada = () => undefined

/** Os botões das sugestões: a frase que se vê, o que o leitor de tela ouve a mais e se estão desabilitados. */
function botoes(html: string) {
  return [...html.matchAll(/<button type="button"([^>]*)>(.*?)<\/button>/g)]
    .map(([, atributos, conteudo]) => ({
      atributos: atributos!,
      visivel: /<span class="min-w-0[^"]*">(.*?)<\/span>/.exec(conteudo!)?.[1],
      leitor: /<span class="sr-only">(.*?)<\/span>/.exec(conteudo!)?.[1],
    }))
    .filter(({ visivel }) => visivel !== undefined)
    .map(({ atributos, visivel, leitor }) => ({
      frase: visivel,
      leitor,
      desabilitado: /\sdisabled=""/.test(atributos),
    }))
}

describe('os botões das sugestões', () => {
  it('dizem ao leitor de tela que põem a frase na caixa, e qual já está lá', () => {
    const html = renderToStaticMarkup(
      <SugestoesDeResposta
        frases={['Esperei muito tempo', 'Faltou informação']}
        texto="Esperei muito tempo"
        limite={500}
        aoColocar={nada}
      />,
    )
    expect(html).toContain('Toque numa frase para pôr na caixa abaixo')
    expect(html).toMatch(/role="group" aria-labelledby=/)
    expect(botoes(html)).toEqual([
      { frase: 'Esperei muito tempo', leitor: ', já está na caixa de texto', desabilitado: false },
      { frase: 'Faltou informação', leitor: ', pôr na caixa de texto', desabilitado: false },
    ])
  })

  it('têm no mínimo 48 px e texto de 18 px, e quebram a linha no celular', () => {
    const html = renderToStaticMarkup(
      <SugestoesDeResposta frases={['Esperei muito tempo']} texto="" limite={500} aoColocar={nada} />,
    )
    expect(html).toMatch(/<button[^>]*class="[^"]*\bmin-h-12\b[^"]*\btext-lg\b/)
    expect(html).toMatch(/class="[^"]*\bflex-wrap\b/)
    expect(html).toMatch(/<button[^>]*class="[^"]*\bmax-w-full\b/)
  })

  it('a frase que não cabe mais no limite de letras fica desabilitada', () => {
    const html = renderToStaticMarkup(
      <SugestoesDeResposta
        frases={['Esperei muito tempo']}
        texto={'a'.repeat(490)}
        limite={500}
        aoColocar={nada}
      />,
    )
    expect(botoes(html)).toEqual([
      { frase: 'Esperei muito tempo', leitor: ', pôr na caixa de texto', desabilitado: true },
    ])
  })

  it('sem sugestões, nada aparece', () => {
    expect(
      renderToStaticMarkup(<SugestoesDeResposta frases={[]} texto="" limite={500} aoColocar={nada} />),
    ).toBe('')
  })
})

describe('na etapa do motivo', () => {
  const motivo = (sugestoes?: string[]) =>
    renderToStaticMarkup(
      <EtapaMotivo
        pergunta="Como foi o atendimento na recepção?"
        nota={2}
        valor=""
        limite={500}
        sugestoes={sugestoes}
        aoEscrever={nada}
        aoContinuar={nada}
      />,
    )

  it('as sugestões da pergunta aparecem acima da caixa de texto', () => {
    const html = motivo(['Demorou para me chamar', 'Faltou cordialidade'])
    expect(botoes(html).map(({ frase }) => frase)).toEqual(['Demorou para me chamar', 'Faltou cordialidade'])
    expect(html.indexOf('Demorou para me chamar')).toBeLessThan(html.indexOf('<textarea'))
  })

  it('sem sugestões, a etapa fica como antes', () => {
    expect(motivo([])).toBe(motivo(undefined))
    expect(motivo(undefined)).not.toContain('Toque numa frase')
  })
})

describe('no comentário', () => {
  const sugestoes = {
    ELOGIO: ['A equipe foi muito atenciosa'],
    RECLAMACAO: ['Esperei muito tempo'],
    SUGESTAO: ['Mais cadeiras na sala de espera'],
    OUTRO: [],
  }
  const comentario = (avaliacaoBaixa: boolean, inicial: Comentario | null = null) =>
    renderToStaticMarkup(
      <EtapaComentario
        avaliacaoBaixa={avaliacaoBaixa}
        telefoneDepois={false}
        sugestoes={sugestoes}
        inicial={inicial}
        limite={500}
        enviando={false}
        erro={null}
        aoEnviar={nada}
        aoPular={nada}
      />,
    )
  const frases = (html: string) => botoes(html).map(({ frase }) => frase)

  it('as sugestões são as do tipo escolhido', () => {
    expect(frases(comentario(false))).toEqual(['A equipe foi muito atenciosa'])
    expect(frases(comentario(true))).toEqual(['Esperei muito tempo'])
    expect(frases(comentario(false, { tipo: 'SUGESTAO', texto: 'Mais cadeiras na sala de espera' }))).toEqual(
      ['Mais cadeiras na sala de espera'],
    )
  })

  it('o tipo sem sugestões fica sem os botões, só com a caixa', () => {
    expect(comentario(false, { tipo: 'OUTRO', texto: 'Tudo certo' })).not.toContain('Toque numa frase')
  })
})
