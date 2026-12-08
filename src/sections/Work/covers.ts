// Generated stand-in covers for the ring, drawn on a canvas with the site's own
// fonts and palette. Each one carries the project's real name and category and
// is clearly marked as waiting for Ankita's cover art.
import type { WorkProject } from './projects'

const W = 800
const H = 1000

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > max && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function motif(ctx: CanvasRenderingContext2D, kind: number, accent: string) {
  ctx.save()
  ctx.strokeStyle = accent
  ctx.fillStyle = accent
  ctx.lineWidth = 3
  const cx = W * 0.62
  const cy = H * 0.36
  if (kind === 0) {
    // concentric rings, like ripples from an idea
    for (let r = 60; r < 420; r += 46) {
      ctx.globalAlpha = 0.55 - r / 900
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
    }
  } else if (kind === 1) {
    // a ring of petals, after the sunflowers in the hero
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      ctx.globalAlpha = 0.5
      ctx.beginPath()
      ctx.ellipse(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150, 78, 26, a, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    ctx.arc(cx, cy, 92, 0, Math.PI * 2)
    ctx.fillStyle = '#0b1716'
    ctx.fill()
    ctx.stroke()
  } else {
    // stacked waves, like a sound or a feed scrolling by
    for (let row = 0; row < 9; row++) {
      ctx.globalAlpha = 0.18 + row * 0.06
      ctx.beginPath()
      for (let x = -20; x <= W + 20; x += 10) {
        const y = 120 + row * 46 + Math.sin(x / 70 + row * 0.8) * 22
        if (x === -20) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
  ctx.restore()
}

function drawCover(p: WorkProject, index: number) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!

  // deep ink-teal card with the accent glowing in from the top
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#10221f')
  bg.addColorStop(1, '#070f0e')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W * 0.7, H * 0.25, 10, W * 0.7, H * 0.25, W * 0.8)
  glow.addColorStop(0, `${p.accent}66`)
  glow.addColorStop(1, `${p.accent}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  motif(ctx, index % 3, p.accent)

  // number and category
  ctx.fillStyle = p.accent
  ctx.font = '600 28px "DM Sans Variable", system-ui, sans-serif'
  ctx.letterSpacing = '4px'
  ctx.fillText(`${String(index + 1).padStart(2, '0')} · ${p.kicker.toUpperCase()}`, 64, 92)
  ctx.letterSpacing = '0px'

  // title, as large as fits in three lines
  ctx.fillStyle = '#fbf7ea'
  let size = 132
  let lines: string[] = []
  for (; size > 60; size -= 6) {
    ctx.font = `600 ${size}px "Fraunces Variable", Georgia, serif`
    lines = wrap(ctx, p.title, W - 128)
    if (lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= W - 128)) break
  }
  const lh = size * 0.98
  const top = H - 150 - lh * (lines.length - 1)
  lines.forEach((l, i) => ctx.fillText(l, 64, top + i * lh))

  // honest label: the art itself is still to come
  ctx.font = '500 24px "DM Sans Variable", system-ui, sans-serif'
  const label = 'cover art from Ankita'
  const lw = ctx.measureText(label).width + 44
  ctx.setLineDash([7, 7])
  ctx.strokeStyle = 'rgba(251,247,234,0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(64, H - 104, lw, 48, 24)
  ctx.stroke()
  ctx.fillStyle = 'rgba(251,247,234,0.75)'
  ctx.fillText(label, 86, H - 72)

  return c.toDataURL('image/webp', 0.9)
}

/** Cover image for each project: its real art if set, else a generated stand-in. */
export async function buildCovers(projects: WorkProject[]) {
  await Promise.all([
    document.fonts.load('600 100px "Fraunces Variable"'),
    document.fonts.load('600 28px "DM Sans Variable"'),
    document.fonts.load('600 40px Caveat'),
  ]).catch(() => undefined)
  return projects.map((p, i) => p.cover ?? drawCover(p, i))
}
