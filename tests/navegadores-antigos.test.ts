// A TV nos navegadores antigos das Smart TVs (ticket 31): o build de verdade, conferido no que eles descartam.
//
// Desde o Chromium 53 (as LG de 2018), a lista do `browserslist`, no package.json. O plugin legacy gera a versão do
// JavaScript que só eles baixam, e o postcss-preset-env reescreve o CSS do Tailwind na forma que eles entendem.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { build } from 'vite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const raiz = path.resolve(import.meta.dirname, '..')

let saida: string
beforeAll(async () => {
  saida = mkdtempSync(path.join(tmpdir(), 'navegadores-antigos-'))
  await build({
    root: raiz,
    configFile: path.join(raiz, 'vite.config.ts'),
    logLevel: 'error',
    build: { outDir: saida, emptyOutDir: true },
  })
}, 180_000)
afterAll(() => rmSync(saida, { recursive: true, force: true }))

const ler = (arquivo: string) => readFileSync(path.join(saida, arquivo), 'utf8')
const assets = () => readdirSync(path.join(saida, 'assets'))
const css = () => {
  const arquivos = assets().filter((a) => a.endsWith('.css'))
  return arquivos.map((a) => ler(`assets/${a}`)).join('\n')
}

describe('a lista dos navegadores', () => {
  it('fica no package.json e chega ao Chromium 53, o das Smart TVs de 2018', () => {
    const pacote = JSON.parse(readFileSync(path.join(raiz, 'package.json'), 'utf8')) as {
      browserslist: string[]
    }
    expect(pacote.browserslist).toContain('chrome >= 53')
  })
})

describe('o JavaScript', () => {
  it('os navegadores novos continuam com a versão de hoje, e só os antigos baixam a outra', () => {
    const html = ler('index.html')
    expect(html).toMatch(/<script type="module"[^>]*src="\/assets\/index-[\w-]+\.js"/)
    expect(html).toMatch(/<script nomodule[^>]*src="\/assets\/polyfills-legacy-[\w-]+\.js"/)
    expect(html).toMatch(/<script nomodule[^>]*data-src="\/assets\/index-legacy-[\w-]+\.js"/)
  })

  it('os polyfills dos navegadores antigos trazem o AbortController, que o core-js não tem', () => {
    const polyfills = assets().find((a) => /^polyfills-legacy-[\w-]+\.js$/.test(a))
    expect(ler(`assets/${polyfills}`)).toContain('AbortController')
  })

  it('a tela da TV tem a versão antiga, sem a sintaxe que o Chromium 53 não entende', () => {
    const tv = assets().find((a) => /^TvPage-legacy-[\w-]+\.js$/.test(a))
    expect(tv).toBeDefined()
    const codigo = ler(`assets/${tv}`)
    expect(codigo).toContain('System.register')
    // encadeamento opcional e "??" são do Chromium 80
    expect(codigo).not.toMatch(/\?\.[a-zA-Z_$(]/)
    expect(codigo).not.toContain('??')
  })
})

describe('o CSS', () => {
  it('sai sem as camadas (@layer), que um navegador antigo descarta com tudo o que está dentro', () => {
    expect(css()).not.toContain('@layer')
  })

  it('sai sem as media queries com >= e <, sem aninhamento e sem as propriedades lógicas', () => {
    const texto = css()
    expect(texto).not.toMatch(/@media[^{]*\((?:width|height)\s*[<>]/)
    expect(texto).not.toMatch(/[{;]\s*&/)
    expect(texto).not.toMatch(/(?:padding|margin|inset)-(?:inline|block)\s*:/)
    expect(texto).not.toMatch(/[{;]inset:/)
  })

  it('o tamanho do texto da TV tem a regra dos navegadores sem clamp() e, à parte, a dos que o têm', () => {
    const texto = css()
    expect(texto).toMatch(/html\.tv[^{]*\{font-size:\.84vw[;}]/)
    expect(texto).toMatch(/@supports \(font-size:clamp\([^)]*\)\)\{html\.tv[^{]*\{font-size:/)
  })

  it('o destaque das teclas da TV vem do :focus, que o Chromium 53 entende, e não do :focus-visible', () => {
    const texto = css()
    expect(texto).toMatch(/\.tv-tecla:focus\b/)
    expect(texto).not.toMatch(/\.tv-[\w-]+[^{,]*:focus-visible/)
  })
})
