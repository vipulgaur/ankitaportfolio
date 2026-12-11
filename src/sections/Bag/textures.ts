// Canvas-painted textures for the bag's objects: her denim patchwork, cotton
// canvas, leatherette, book pages, painted words. Painted once, kept small, no image downloads.
import * as THREE from 'three'

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

export function canvasTexture(w: number, h: number, draw: Draw, opts: { color?: boolean; repeat?: [number, number] } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  draw(ctx, w, h)
  const t = new THREE.CanvasTexture(c)
  if (opts.color !== false) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...opts.repeat)
  }
  return t
}

/** Seeded random, so the textures look the same on every visit. */
export function rng(seed = 7) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * Her denim patchwork jhola: offset rows of denim squares in light-to-indigo
 * shades, each with its own twill, fade and frayed raw edges, overlapping like
 * the real thing. Seamless across x (it wraps round the bag). Returns a colour
 * map and a matching bump map.
 */
export function patchworkTextures(opts: { w: number; h: number; cols: number; rows: number; seed: number }) {
  const { w: W, h: H, cols, rows, seed } = opts
  const SHADES = ['#c6ddf1', '#a8cbea', '#8bb8e1', '#6f9fd2', '#5487c2', '#3f70aa', '#2f5c93', '#23497c', '#1a3762', '#9cc2e6', '#6693c8', '#b7d4ee', '#2a527f']
  type Patch = { x: number; y: number; w: number; h: number; rot: number; c: string; seed: number }
  const r = rng(seed)
  const patches: Patch[] = []
  const rowH = H / rows
  for (let j = -1; j <= rows; j++) {
    let x = -r() * (W / cols)
    while (x < W) {
      const pw = (W / cols) * (0.8 + r() * 0.55)
      const ph = rowH * (1.02 + r() * 0.2)
      patches.push({ x, y: j * rowH + (r() - 0.5) * rowH * 0.18, w: pw, h: ph, rot: (r() - 0.5) * 0.07, c: SHADES[Math.floor(r() * SHADES.length)], seed: Math.floor(r() * 1e6) })
      x += pw * 0.94
    }
  }

  const draw = (ctx: CanvasRenderingContext2D, bump: boolean) => {
    ctx.fillStyle = bump ? '#707070' : '#1c3a63'
    ctx.fillRect(0, 0, W, H)
    for (const p of patches)
      for (const dx of [0, -W, W]) {
        const pr = rng(p.seed)
        ctx.save()
        ctx.translate(p.x + dx + p.w / 2, p.y + p.h / 2)
        ctx.rotate(p.rot)
        const x0 = -p.w / 2
        const y0 = -p.h / 2
        // the patch lifts off the one below it
        ctx.shadowColor = bump ? 'rgba(0,0,0,0.6)' : 'rgba(5,15,35,0.45)'
        ctx.shadowBlur = 7
        ctx.shadowOffsetY = 2
        ctx.fillStyle = bump ? '#9a9a9a' : p.c
        ctx.fillRect(x0, y0, p.w, p.h)
        ctx.shadowColor = 'transparent'
        ctx.save()
        ctx.beginPath()
        ctx.rect(x0, y0, p.w, p.h)
        ctx.clip()
        // twill: fine diagonal lines, each patch cut at its own angle
        const dir = pr() > 0.5 ? 1 : -1
        ctx.lineWidth = 1
        for (let i = -p.h; i < p.w + p.h; i += 2.2) {
          ctx.strokeStyle = pr() > 0.5 ? '#ffffff' : '#000000'
          ctx.globalAlpha = bump ? 0.14 + pr() * 0.12 : 0.04 + pr() * 0.08
          ctx.beginPath()
          ctx.moveTo(x0 + i, y0)
          ctx.lineTo(x0 + i - dir * p.h * 0.55, y0 + p.h)
          ctx.stroke()
        }
        // slub and a worn, faded middle
        for (let i = 0; i < p.w * p.h * 0.012; i++) {
          ctx.fillStyle = pr() > 0.5 ? '#ffffff' : '#000000'
          ctx.globalAlpha = pr() * (bump ? 0.2 : 0.1)
          ctx.fillRect(x0 + pr() * p.w, y0 + pr() * p.h, 1 + pr() * 6, 1)
        }
        if (!bump) {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(p.w, p.h) * 0.7)
          g.addColorStop(0, `rgba(255,255,255,${0.06 + pr() * 0.1})`)
          g.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.globalAlpha = 1
          ctx.fillStyle = g
          ctx.fillRect(x0, y0, p.w, p.h)
        }
        ctx.restore()
        // raw edge: a pale band where the weave shows, then loose threads
        ctx.globalAlpha = 1
        ctx.strokeStyle = bump ? '#e0e0e0' : 'rgba(225,235,244,0.55)'
        ctx.lineWidth = 2.2
        ctx.strokeRect(x0 + 1, y0 + 1, p.w - 2, p.h - 2)
        ctx.lineWidth = 1
        const fray = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number) => {
          const len = Math.hypot(bx - ax, by - ay)
          for (let t = 0; t < len; t += 1.6 + pr() * 2.2) {
            const k = t / len
            const px = ax + (bx - ax) * k
            const py = ay + (by - ay) * k
            const l = 1.5 + pr() ** 2 * 9
            ctx.strokeStyle = bump ? '#ffffff' : pr() > 0.3 ? 'rgba(236,241,246,0.9)' : 'rgba(180,205,230,0.8)'
            ctx.globalAlpha = 0.45 + pr() * 0.5
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(px + nx * l + (pr() - 0.5) * 2, py + ny * l + (pr() - 0.5) * 2)
            ctx.stroke()
          }
        }
        fray(x0, y0, x0 + p.w, y0, 0, -1)
        fray(x0, y0 + p.h, x0 + p.w, y0 + p.h, 0, 1)
        fray(x0, y0, x0, y0 + p.h, -1, 0)
        fray(x0 + p.w, y0, x0 + p.w, y0 + p.h, 1, 0)
        ctx.restore()
      }
    ctx.globalAlpha = 1
  }
  const map = canvasTexture(W, H, (ctx) => draw(ctx, false))
  const bump = canvasTexture(W, H, (ctx) => draw(ctx, true), { color: false })
  return { map, bump }
}

/** Plain cream cotton canvas for the lining and the strap's underside. */
export function canvasWeaveTexture() {
  const r = rng(5)
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#ece3cf'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 2)
        for (let x = 0; x < w; x += 2) {
          ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(120,100,70,0.08)'
          ctx.fillRect(x, y, 2, 1)
        }
    },
    { repeat: [4, 4] },
  )
}

/** Leatherette for the camera body. */
export function leatherBump() {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080'
      ctx.fillRect(0, 0, w, h)
      const r = rng(5)
      for (let i = 0; i < 3500; i++) {
        ctx.fillStyle = r() > 0.5 ? '#a0a0a0' : '#5c5c5c'
        ctx.beginPath()
        ctx.arc(r() * w, r() * h, 1 + r() * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
    },
    { color: false, repeat: [3, 2] },
  )
}

/** Ruled paper edges for book and notebook page blocks. */
export function pagesTexture() {
  return canvasTexture(
    64,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#f7f0dc'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(120,100,60,0.22)'
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1)
    },
    { repeat: [1, 1] },
  )
}

const FONT_DISPLAY = '"Fraunces Variable", Georgia, serif'
const FONT_HAND = 'Caveat, cursive'

/** Text that needs the site's web fonts: paint after they have loaded. */
export async function fontsReady() {
  try {
    await Promise.all([document.fonts.load(`600 96px ${FONT_DISPLAY}`), document.fonts.load(`700 96px ${FONT_HAND}`)])
  } catch {
    /* fall back to whatever is there */
  }
}

/** Painted words: the passport's cover. */
export function wordsTexture(lines: string[], opts: { w: number; h: number; font: 'display' | 'hand'; size: number; color: string; lineHeight?: number }) {
  return canvasTexture(opts.w, opts.h, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = opts.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = opts.font === 'display' ? `600 ${opts.size}px ${FONT_DISPLAY}` : `700 ${opts.size}px ${FONT_HAND}`
    const lh = opts.size * (opts.lineHeight ?? 1.08)
    const top = h / 2 - ((lines.length - 1) * lh) / 2
    lines.forEach((l, i) => ctx.fillText(l, w / 2, top + i * lh))
  })
}

/** A soft round glow (lemon halo behind a hovered object, the pop's flash). */
export function glowTexture(color = '255,236,120') {
  return canvasTexture(128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    g.addColorStop(0, `rgba(${color},0.95)`)
    g.addColorStop(0.45, `rgba(${color},0.45)`)
    g.addColorStop(1, `rgba(${color},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
  })
}
