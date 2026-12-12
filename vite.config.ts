import path from 'node:path'
import legacy from '@vitejs/plugin-legacy'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { cardDoConvite, HTML_DO_CONVITE } from './scripts/card-do-convite.ts'

export default defineConfig(({ mode }) => {
  // Variáveis do .env (modelo no .env.example). Sem o prefixo VITE_, nenhuma delas vai para o site.
  const env = loadEnv(mode, import.meta.dirname, '')

  return {
    // O cardDoConvite completa o og:url e o og:image do convite.html com o endereço do site (SITE_URL).
    // O legacy gera uma segunda versão do JavaScript, só para os navegadores antigos das TVs e dos totens: os da
    // lista `browserslist` do package.json (desde o Chromium 53, das TVs de 2018). Eles a baixam sozinhos, com o que
    // falta neles (polyfills), e os navegadores novos continuam baixando só a versão de hoje. O AbortController, que
    // o TanStack Query e o React Router criam a cada consulta, não está no core-js e entra à parte (antes do
    // Chromium 66 ele não existe).
    plugins: [
      react(),
      tailwindcss(),
      cardDoConvite(env),
      legacy({ additionalLegacyPolyfills: ['abortcontroller-polyfill/dist/abortcontroller-polyfill-only'] }),
    ],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    // O /api vai inteiro para a API local, como o Caddy faz em produção: as rotas dela já começam com /api.
    // O `pnpm preview` usa o mesmo repasse.
    server: { proxy: { '/api': { target: env.API_URL || 'http://localhost:3333' } } },
    // Duas entradas com o mesmo main.tsx: o convite.html só muda o <head>, com o card do link no WhatsApp. O alvo
    // do JavaScript e o do CSS vêm do legacy (acima): o CSS sai com o que os navegadores da `browserslist` entendem.
    build: {
      rolldownOptions: {
        input: {
          index: path.resolve(import.meta.dirname, 'index.html'),
          convite: path.resolve(import.meta.dirname, HTML_DO_CONVITE),
        },
      },
    },
    test: { environment: 'node' },
  }
})
