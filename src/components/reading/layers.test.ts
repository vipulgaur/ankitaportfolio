/// <reference types="node" />
// What is open must lie above the blur behind it, whichever style file loads last.
import { readFileSync, readdirSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'

const FILES = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.css'))
/** Only the rules about height: jsdom drops a whole file over one modern rule it can't read. */
const css = (file: string) =>
  [...readFileSync(`src/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^(\.[\w.-]+)\s*\{([^{}]*)\}/gm)]
    .map(([, selector, body]) => `${selector} { ${body!.split(';').filter((d) => /^\s*(z-index|--layer)\s*:/.test(d)).join(';')} }`)
    .join('\n')
const PAIRS = [['folder-backdrop', 'folder-window'], ['note-backdrop', 'note-window'], ['deck-backdrop', 'deck-reader']] as const

/** How high an element with these classes lies once every file is loaded in this order. */
function height(files: string[], className: string) {
  for (const file of files) document.head.append(Object.assign(document.createElement('style'), { textContent: css(file) }))
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { className }))
  const style = getComputedStyle(el)
  const z = style.zIndex
  const fallback = /^var\(--layer, (\d+)\)$/.exec(z)
  const found = Number(fallback ? style.getPropertyValue('--layer') || fallback[1] : z)
  document.head.replaceChildren()
  el.remove()
  return found
}

afterEach(() => document.head.replaceChildren())

describe('pop-ups and the blur behind them', () => {
  it.each(PAIRS)('keeps %s under %s in any load order', (backdrop, window) => {
    for (const files of [FILES, FILES.toReversed()]) {
      const behind = height(files, `book-backdrop ${backdrop}`)
      expect(behind).toBeGreaterThan(0)
      expect(height(files, `book-frame ${window}`)).toBeGreaterThan(behind)
    }
  })
  it('keeps the Playground over its own blur, and the jar over the Playground', () => {
    for (const files of [FILES, FILES.toReversed()]) {
      const playground = height(files, 'playground')
      expect(playground).toBeGreaterThan(height(files, 'book-backdrop folder-backdrop playground-backdrop'))
      expect(height(files, 'jar-overlay')).toBeGreaterThan(playground)
    }
  })
  it('stacks a deck over a note, and a note over a folder', () => {
    for (const files of [FILES, FILES.toReversed()]) {
      expect(height(files, 'book-backdrop note-backdrop')).toBeGreaterThan(height(files, 'book-frame folder-window'))
      expect(height(files, 'book-backdrop deck-backdrop')).toBeGreaterThan(height(files, 'book-frame note-window'))
    }
  })
})
