// O card do link do convite no WhatsApp (ticket 30): as funções do plugin e o build de verdade.
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { build } from 'vite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { completarCard, origemDoSite } from '../scripts/card-do-convite'

const raiz = path.resolve(import.meta.dirname, '..')
const SITE = 'https://pesquisa.exemplo.com.br'

describe('origemDoSite', () => {
  it('usa o SITE_URL, sem a barra do fim', () => {
    expect(origemDoSite({ SITE_URL: `${SITE}/` })).toEqual({ origem: SITE, aviso: undefined })
  })

  it('com a lista do CORS_ORIGIN, usa o primeiro endereço', () => {
    expect(origemDoSite({ SITE_URL: `${SITE}, https://outro.exemplo.com.br` }).origem).toBe(SITE)
  })

  it('na Vercel, usa o domínio de produção do projeto', () => {
    expect(origemDoSite({ VERCEL_PROJECT_PRODUCTION_URL: 'fhdod-satisfacao.vercel.app' })).toEqual({
      origem: 'https://fhdod-satisfacao.vercel.app',
      aviso: undefined,
    })
  })

  it('o SITE_URL vale mais que o domínio da Vercel', () => {
    expect(
      origemDoSite({ SITE_URL: SITE, VERCEL_PROJECT_PRODUCTION_URL: 'fhdod-satisfacao.vercel.app' }).origem,
    ).toBe(SITE)
  })

  it('sem o domínio, avisa e não inventa um', () => {
    const resultado = origemDoSite({ SITE_URL: ' ' })
    expect(resultado.origem).toBeUndefined()
    expect(resultado.aviso).toMatch(/SITE_URL não definido/)
  })

  it('sem https, avisa que o WhatsApp não mostra a imagem', () => {
    const resultado = origemDoSite({ SITE_URL: 'http://localhost' })
    expect(resultado.origem).toBe('http://localhost')
    expect(resultado.aviso).toMatch(/sem https/)
  })

  it.each([
    'pesquisa.exemplo.com.br',
    `${SITE}/convite`,
    `${SITE}/?a=1`,
    `${SITE}/#x`,
    'ftp://exemplo.com.br',
  ])('para o build com um endereço que não é só o do site: %s', (valor) => {
    expect(() => origemDoSite({ SITE_URL: valor })).toThrow(/SITE_URL inválido/)
  })
})

const HTML = `<head>
    <meta property="og:title" content="Convite para o painel da FHDOD" />
    <meta property="og:url" content="/convite" />
    <meta property="og:image" content="/assets/card-do-convite-abc123.png" />
    <meta property="og:image:width" content="1200" />
    <meta
      property="og:image:alt"
      content="Envelope aberto"
    />
  </head>`

describe('completarCard', () => {
  it('põe o endereço do site na frente do og:url e do og:image', () => {
    const html = completarCard(HTML, SITE)
    expect(html).toContain(`<meta property="og:url" content="${SITE}/convite" />`)
    expect(html).toContain(`<meta property="og:image" content="${SITE}/assets/card-do-convite-abc123.png" />`)
    expect(html).toContain('og:image:alt')
  })

  it('sem o endereço, tira o og:url e as tags da imagem, e mantém o título', () => {
    const html = completarCard(HTML, undefined)
    expect(html).not.toContain('og:url')
    expect(html).not.toContain('og:image')
    expect(html).toContain('og:title')
  })
})

describe('build', () => {
  let saida: string
  let anterior: string | undefined

  beforeAll(async () => {
    saida = mkdtempSync(path.join(tmpdir(), 'card-do-convite-'))
    anterior = process.env.SITE_URL
    process.env.SITE_URL = SITE
    await build({
      root: raiz,
      configFile: path.join(raiz, 'vite.config.ts'),
      logLevel: 'error',
      build: { outDir: saida, emptyOutDir: true },
    })
  }, 120_000)

  afterAll(() => {
    if (anterior === undefined) delete process.env.SITE_URL
    else process.env.SITE_URL = anterior
    rmSync(saida, { recursive: true, force: true })
  })

  const ler = (arquivo: string) => readFileSync(path.join(saida, arquivo), 'utf8')
  const tag = (html: string, propriedade: string) =>
    new RegExp(`<meta\\s+property="${propriedade}"\\s+content="([^"]*)"`).exec(html)?.[1]

  it('o convite.html tem o card, com os endereços completos', () => {
    const html = ler('convite.html')
    expect(tag(html, 'og:title')).toBe('Convite para o painel da FHDOD')
    expect(tag(html, 'og:description')).toBe('Digite o código que você recebeu e crie a sua senha.')
    expect(tag(html, 'og:description')!.length).toBeLessThanOrEqual(80)
    expect(tag(html, 'og:url')).toBe(`${SITE}/convite`)
    expect(tag(html, 'og:type')).toBe('website')
    expect(tag(html, 'og:site_name')).toBeTruthy()
    expect(tag(html, 'og:locale')).toBe('pt_BR')
    expect(tag(html, 'og:image')).toMatch(new RegExp(`^${SITE}/assets/card-do-convite-[\\w-]+\\.png$`))
    expect(tag(html, 'og:image:width')).toBe('1200')
    expect(tag(html, 'og:image:height')).toBe('630')
    expect(tag(html, 'og:image:alt')).toBeTruthy()
    expect(html).toContain('<meta name="robots" content="noindex" />')
  })

  it('a imagem do card existe, com menos de 300 KB, e o nome dela tem o hash do conteúdo', () => {
    const imagem = tag(ler('convite.html'), 'og:image')!.slice(SITE.length + 1)
    expect(statSync(path.join(saida, imagem)).size).toBeLessThan(300 * 1024)
  })

  it('o convite é a mesma aplicação: os mesmos scripts e estilos do index.html', () => {
    // cada HTML tem a sua entrada, de uma linha, que só importa o mesmo main.tsx (e a dos navegadores antigos, do
    // plugin legacy); o resto é igual
    const recursos = (html: string) =>
      [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) =>
        m[1]!.replace(/^\/assets\/(?:index|convite)(-legacy)?-[\w-]+\.js$/, 'entrada$1'),
      )
    expect(recursos(ler('convite.html')).filter((r) => !r.includes('card-do-convite'))).toEqual(
      recursos(ler('index.html')),
    )
  })

  it('o index.html, das outras páginas, continua sem o card do convite e com o noindex', () => {
    const html = ler('index.html')
    expect(html).not.toContain('og:')
    expect(html).not.toContain('card-do-convite')
    expect(html).toContain('<title>Pesquisa de satisfação | FHDOD</title>')
    expect(html).toContain('<meta name="robots" content="noindex" />')
  })
})
