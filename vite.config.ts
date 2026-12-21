import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { imagetools } from 'vite-imagetools'
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'

/** The fonts the first screen is set in: her name, the page's text and her handwriting. */
const FIRST_FONTS = /^(fraunces-latin-full-normal|dm-sans-latin-wght-normal|caveat-latin-500-normal)-[\w-]+\.woff2$/

/**
 * The site's code comes in two parts: a small one that puts up the loading screen and
 * starts things, and the App with everything else. Left alone, the browser only hears
 * of the App once the first part has run, and of the fonts once the page is drawn.
 * Naming them in the page lets it fetch all of them at once.
 */
function preloadFirstScreen(): Plugin {
  let base = '/'
  return {
    name: 'preload-first-screen',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        if (!bundle) return []
        const tags: HtmlTagDescriptor[] = []
        for (const file of Object.values(bundle)) {
          const name = file.fileName.split('/').pop()!
          if (file.type === 'chunk' && file.isDynamicEntry && file.facadeModuleId?.endsWith('/src/App.tsx')) {
            tags.push({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: base + file.fileName }, injectTo: 'head' })
            for (const css of file.viteMetadata?.importedCss ?? []) tags.push({ tag: 'link', attrs: { rel: 'preload', as: 'style', crossorigin: true, href: base + css }, injectTo: 'head' })
          } else if (file.type === 'asset' && FIRST_FONTS.test(name)) {
            tags.push({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href: base + file.fileName }, injectTo: 'head' })
          }
        }
        return tags
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), imagetools(), preloadFirstScreen()],
})
