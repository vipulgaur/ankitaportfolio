// The ring's covers, drawn on a canvas because the cards are WebGL textures. Same
// design as Projects/ProjectCover: the name, its colour, its category.
import { nameSize } from '../Projects/coverType'
import type { WorkProject } from './projects'

const W = 800
const H = 1000
const PAD = 64

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = []
  let line = ''
  for (const w of text.split(' ')) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > max && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function drawCover({ title, subtitle, cover }: WorkProject) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = cover.background
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = cover.ink

  ctx.globalAlpha = 0.11
  ctx.textAlign = 'right'
  ctx.font = '600 940px "Fraunces Variable", Georgia, serif'
  ctx.fillText(title[0]!, W + 60, 590)
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'

  ctx.font = '500 40px "DM Sans Variable", system-ui, sans-serif'
  const small = wrap(ctx, subtitle, W - PAD * 2)
  const smallTop = H - PAD - 12 - (small.length - 1) * 52
  small.forEach((l, i) => ctx.fillText(l, PAD, smallTop + i * 52))

  const size = (W * nameSize(title)) / 100
  ctx.font = `560 ${size}px "Fraunces Variable", Georgia, serif`
  ctx.letterSpacing = `${-0.02 * size}px`
  const name = wrap(ctx, title, W - PAD * 2)
  name.forEach((l, i) => ctx.fillText(l, PAD, smallTop - 78 - (name.length - 1 - i) * size * 0.98))
  return c.toDataURL('image/webp', 0.92)
}

/** Cover image for each project, once the site's fonts are in. */
export async function buildCovers(projects: WorkProject[]) {
  await Promise.all([document.fonts.load('600 100px "Fraunces Variable"'), document.fonts.load('500 28px "DM Sans Variable"')]).catch(() => undefined)
  return projects.map(drawCover)
}
