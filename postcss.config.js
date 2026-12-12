import postcssPresetEnv from 'postcss-preset-env'

// O CSS que o Tailwind gera passa por aqui antes de ir para o site. O postcss-preset-env reescreve, na forma antiga,
// o que os navegadores da `browserslist` (no package.json) não entendem, como as camadas (`@layer`), as media
// queries com `>=` e as propriedades lógicas (`padding-inline`): sem isso, um navegador de TV antigo descarta regras
// inteiras, e a tela fica sem estilo. Ficam de fora as reescritas que dependem de um script no navegador.
export default {
  plugins: [
    postcssPresetEnv({
      features: {
        'blank-pseudo-class': false,
        'focus-visible-pseudo-class': false,
        'focus-within-pseudo-class': false,
        'has-pseudo-class': false,
        'prefers-color-scheme-query': false,
      },
    }),
  ],
}
