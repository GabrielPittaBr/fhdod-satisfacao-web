// O card do link do convite no WhatsApp (ticket 30).
//
// O WhatsApp não roda o JavaScript do site: monta o card só com as tags `og:` que o servidor manda no HTML. Por
// isso o `/convite` tem um HTML próprio, o `convite.html`, segunda entrada do Vite com o mesmo `main.tsx`. O
// `og:image` e o `og:url` precisam ser endereços completos, com o domínio de onde o site está, e o domínio só se
// sabe no build: vem do `SITE_URL` (a imagem Docker recebe o `CORS_ORIGIN` do compose) ou, na Vercel, do
// `VERCEL_PROJECT_PRODUCTION_URL`. Nunca fica escrito no código nem numa variável `VITE_`.
import type { Plugin } from 'vite'

/** O HTML do convite, como sai no `dist/`. */
export const HTML_DO_CONVITE = 'convite.html'

/** O que o build sabe do endereço do site. */
export interface OrigemDoSite {
  /** `https://dominio`, sem barra no fim; sem ela, o card sai sem a imagem e sem o `og:url`. */
  origem?: string
  /** O que o build avisa, quando falta o domínio ou ele não é `https`. */
  aviso?: string
}

/**
 * O endereço do site, pelas variáveis do build: o `SITE_URL` primeiro e, na Vercel, o domínio de produção do
 * projeto. O `SITE_URL` aceita a lista do `CORS_ORIGIN` da API, com os endereços separados por vírgula: vale o
 * primeiro, o mesmo que a API usa como endereço do front. Um valor que não é só a origem (com caminho, `?` ou `#`)
 * para o build: o card sairia com um endereço que não é o do site.
 */
export function origemDoSite(env: Record<string, string | undefined>): OrigemDoSite {
  const site = env.SITE_URL?.split(',')[0]?.trim()
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  const valor = site || (vercel ? `https://${vercel}` : '')
  const nome = site ? 'SITE_URL' : 'VERCEL_PROJECT_PRODUCTION_URL'

  if (!valor)
    return {
      aviso:
        'SITE_URL não definido: o card do convite (convite.html) sai sem a imagem e sem o og:url. ' +
        'Defina SITE_URL=https://<domínio do site> no build.',
    }

  let url: URL
  try {
    url = new URL(valor)
  } catch {
    throw new Error(
      `${nome} inválido ("${valor}"): use o endereço do site, como https://pesquisa.exemplo.com.br.`,
    )
  }
  if (
    (url.protocol !== 'https:' && url.protocol !== 'http:') ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw new Error(
      `${nome} inválido ("${valor}"): use só o endereço do site, com https:// e sem caminho, como https://pesquisa.exemplo.com.br.`,
    )

  return {
    origem: url.origin,
    aviso:
      url.protocol === 'https:'
        ? undefined
        : `${nome} sem https ("${url.origin}"): o WhatsApp só mostra a imagem do card do convite com https.`,
  }
}

// As tags do card que levam um endereço: o `og:url` e o `og:image`, que o Vite já trocou pelo arquivo com hash.
const META_COM_ENDERECO = /<meta\s+property="(og:url|og:image)"\s+content="(\/[^"]*)"\s*\/?>/g
// Sem a imagem, as tags que a descrevem também saem.
const META_DA_IMAGEM = /[ \t]*<meta\s+property="og:image(?::[a-z_]+)?"\s+content="[^"]*"\s*\/?>\r?\n?/g
const META_DO_URL = /[ \t]*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>\r?\n?/g

/**
 * Completa o HTML do convite: o `og:url` e o `og:image`, que estão como caminhos (`/convite`,
 * `/assets/card-do-convite-<hash>.png`), ganham o endereço do site na frente. Sem o endereço, saem com as tags
 * da imagem: um caminho sem domínio não vale no card.
 */
export function completarCard(html: string, origem: string | undefined) {
  if (!origem) return html.replace(META_DA_IMAGEM, '').replace(META_DO_URL, '')
  return html.replace(
    META_COM_ENDERECO,
    (_, propriedade: string, caminho: string) =>
      `<meta property="${propriedade}" content="${origem}${caminho}" />`,
  )
}

/** O plugin do Vite que completa o `convite.html` no fim do build, depois de o Vite pôr o hash na imagem. */
export function cardDoConvite(env: Record<string, string | undefined>): Plugin {
  let origem: string | undefined
  return {
    name: 'fhdod:card-do-convite',
    apply: 'build',
    configResolved(config) {
      const resultado = origemDoSite(env)
      origem = resultado.origem
      if (resultado.aviso) config.logger.warn(`\n(!) ${resultado.aviso}\n`)
    },
    generateBundle: {
      order: 'post',
      handler(_opcoes, bundle) {
        // a saída dos navegadores antigos (o plugin legacy) só tem JavaScript: os HTMLs saem na outra
        if (!Object.keys(bundle).some((arquivo) => arquivo.endsWith('.html'))) return
        const html = bundle[HTML_DO_CONVITE]
        if (html?.type !== 'asset') return this.error(`O build não gerou o ${HTML_DO_CONVITE}.`)
        html.source = completarCard(String(html.source), origem)
      },
    },
  }
}
