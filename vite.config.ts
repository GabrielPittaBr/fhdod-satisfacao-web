import path from 'node:path'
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
    plugins: [react(), tailwindcss(), cardDoConvite(env)],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    // O /api vai inteiro para a API local, como o Caddy faz em produção: as rotas dela já começam com /api.
    // O `pnpm preview` usa o mesmo repasse.
    server: { proxy: { '/api': { target: env.API_URL || 'http://localhost:3333' } } },
    // Totens e TVs costumam ter navegadores mais antigos que os celulares.
    // Duas entradas com o mesmo main.tsx: o convite.html só muda o <head>, com o card do link no WhatsApp.
    build: {
      target: 'es2020',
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
