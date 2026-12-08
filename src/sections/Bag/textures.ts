// Canvas-painted textures for the bag's objects: denim twill, a microphone
// grille, sunflower seeds, the can's print, the iPad sketch. Painted once,
// kept small, no image downloads.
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

/** Indigo denim with a diagonal twill, fades, and lemon top-stitching on the seams. */
export function denimTextures() {
  const W = 1024
  const H = 512
  const r = rng(11)
  const paintTwill = (ctx: CanvasRenderingContext2D, base: string, light: string, dark: string) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, W, H)
    ctx.lineWidth = 1
    for (let i = -H; i < W + H; i += 2) {
      ctx.strokeStyle = r() > 0.5 ? light : dark
      ctx.globalAlpha = 0.05 + r() * 0.1
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i + H * 0.55, H)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    // slub and fade
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = r() > 0.5 ? light : dark
      ctx.globalAlpha = r() * 0.14
      ctx.fillRect(r() * W, r() * H, 1 + r() * 5, 1)
    }
    const g = ctx.createRadialGradient(W * 0.25, H * 0.45, 10, W * 0.25, H * 0.45, H * 0.6)
    g.addColorStop(0, 'rgba(255,255,255,0.16)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.globalAlpha = 1
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    const g2 = ctx.createRadialGradient(W * 0.75, H * 0.5, 10, W * 0.75, H * 0.5, H * 0.6)
    g2.addColorStop(0, 'rgba(255,255,255,0.12)')
    g2.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g2
    ctx.fillRect(0, 0, W, H)
  }
  const stitches = (ctx: CanvasRenderingContext2D, color: string, width: number) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.setLineDash([9, 7])
    // the hem along the top and the bottom fold (v is flipped in canvas space)
    for (const y of [H * 0.06, H * 0.1, H * 0.95]) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }
    // the side seams (u = 0, 0.5, 1)
    for (const x of [6, W / 2 - 6, W / 2 + 6, W - 6]) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }
    ctx.setLineDash([])
  }
  const map = canvasTexture(W, H, (ctx) => {
    paintTwill(ctx, '#33618f', '#8fb2d6', '#173a63')
    // a darker band where the hem folds over
    ctx.fillStyle = 'rgba(15,40,70,0.22)'
    ctx.fillRect(0, 0, W, H * 0.12)
    stitches(ctx, '#f2c94c', 2.4)
  })
  const bump = canvasTexture(
    W,
    H,
    (ctx) => {
      paintTwill(ctx, '#808080', '#ffffff', '#000000')
      stitches(ctx, '#ffffff', 3)
    },
    { color: false },
  )
  return { map, bump }
}

/** Fine metal mesh for the microphone's grille. */
export function grilleTexture() {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#8a8d94'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#1c1d21'
      for (let y = 0; y < h; y += 8)
        for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 8) {
          ctx.beginPath()
          ctx.arc(x, y, 2.6, 0, Math.PI * 2)
          ctx.fill()
        }
    },
    { repeat: [6, 3] },
  )
}

/** A sunflower's face: seeds laid out on the golden angle. */
export function seedTexture() {
  return canvasTexture(512, 512, (ctx, w) => {
    const c = w / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, '#3a2412')
    g.addColorStop(0.7, '#5a3615')
    g.addColorStop(1, '#7a4c17')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < 900; i++) {
      const rr = Math.sqrt(i / 900) * c * 0.98
      const a = i * golden
      ctx.fillStyle = i % 3 ? '#21140a' : '#6d4a1f'
      ctx.beginPath()
      ctx.ellipse(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 4.2, 3, a, 0, Math.PI * 2)
      ctx.fill()
    }
  })
}

/** A petal: lemon at the tip, warmer at the base, with fine veins. */
export function petalTexture() {
  return canvasTexture(128, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, h, 0, 0)
    g.addColorStop(0, '#e59a12')
    g.addColorStop(0.35, '#f7c51e')
    g.addColorStop(1, '#ffe14d')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(190,120,10,0.35)'
    ctx.lineWidth = 1.2
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath()
      ctx.moveTo(w / 2, h)
      ctx.quadraticCurveTo(w / 2 + i * 9, h * 0.5, w / 2 + i * 12, 0)
      ctx.stroke()
    }
  })
}

/** The can's print: brushed silver with a red ribbon (no brand marks). */
export function canTexture() {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0)
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#e9ecef' : '#c7ccd2')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 0.25
    const r = rng(3)
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = r() > 0.5 ? '#ffffff' : '#9aa1a8'
      ctx.fillRect(0, y, w, 1)
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = '#d7192a'
    ctx.beginPath()
    ctx.moveTo(0, h * 0.58)
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * 0.58 + Math.sin((x / w) * Math.PI * 2) * h * 0.07)
    for (let x = w; x >= 0; x -= 8) ctx.lineTo(x, h * 0.7 + Math.sin((x / w) * Math.PI * 2 + 0.6) * h * 0.06)
    ctx.fill()
    ctx.fillStyle = '#1d1b17'
    ctx.fillRect(0, h * 0.08, w, 6)
    ctx.fillRect(0, h * 0.92, w, 6)
  })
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

/** The iPad's screen: a sketch in progress. */
export function sketchTexture() {
  return canvasTexture(512, 700, (ctx, w, h) => {
    ctx.fillStyle = '#fbf7ea'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#d6efeb'
    ctx.fillRect(0, 0, w, 64)
    ctx.fillStyle = '#3cc4bf'
    for (let i = 0; i < 5; i++) ctx.fillRect(24 + i * 44, 22, 26, 20)
    ctx.fillStyle = '#f7e34b'
    ctx.beginPath()
    ctx.arc(w * 0.68, h * 0.34, 80, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#1d1b17'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(w * 0.68 + Math.cos(a) * 100, h * 0.34 + Math.sin(a) * 100)
      ctx.lineTo(w * 0.68 + Math.cos(a) * 130, h * 0.34 + Math.sin(a) * 130)
      ctx.stroke()
    }
    ctx.strokeStyle = '#0d6b68'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(60, h * 0.7)
    ctx.bezierCurveTo(140, h * 0.5, 220, h * 0.85, 320, h * 0.62)
    ctx.stroke()
    ctx.fillStyle = '#1d1b17'
    ctx.font = `700 76px ${FONT_HAND}`
    ctx.fillText('idea!', 60, h * 0.2)
  })
}

/** Painted words: the speech bubble, the notebook's sticky note, the tote's tag. */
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
