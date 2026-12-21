import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPage } from './deckPages'

afterEach(() => vi.unstubAllGlobals())

describe('fetchPage', () => {
  it('fetches each page once, decoded before it is shown, and tries a failed one again', async () => {
    const asked: string[] = []
    const decoded: string[] = []
    let fail = true
    vi.stubGlobal('Image', class {
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      url = ''
      decode() {
        decoded.push(this.url)
        return Promise.resolve()
      }
      set src(url: string) {
        this.url = url
        asked.push(url)
        const broken = url.endsWith('bad.webp') && fail
        queueMicrotask(() => (broken ? this.onerror?.() : this.onload?.()))
      }
    })
    expect(await fetchPage('/a.webp')).toBe(true)
    expect(await fetchPage('/a.webp')).toBe(true)
    expect(asked).toEqual(['/a.webp'])
    expect(decoded).toEqual(['/a.webp'])
    expect(await fetchPage('/bad.webp')).toBe(false)
    fail = false
    expect(await fetchPage('/bad.webp')).toBe(true)
    expect(asked).toEqual(['/a.webp', '/bad.webp', '/bad.webp'])
  })
})
