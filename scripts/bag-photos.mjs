// Turns Ankita's photos of the things in her bag into the cut-outs the 3D scene uses.
//
//   1. put photos in photos/bag/, named after the object:
//        tote, book, passport, lunchbox, headphones, bottle, camera
//        (.jpg .jpeg .png .heic .webp)
//   2. npm run bag:photos
//
// Each photo goes through scripts/bag-cutout.swift (macOS Vision lifts the
// subject and adds a cream sticker border), then sharp makes a ≤1024px WebP
// with alpha in public/media/bag/. bagPhotos.json lists what exists, so any
// object without a photo keeps its built model.
//
// Each cut-out also gets a height map (<id>-depth.png) so the scene can puff
// the flat photo into a solid: the silhouette is inflated by solving
// Poisson's equation inside it (∇²u = -1, u = 0 on the edge) and taking
// sqrt(2u), which gives any strip of width w a round cross-section of radius
// w/2. A bottle comes out a cylinder, a strap stays a thin strap.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'
import { tmpdir } from 'node:os'
import sharp from 'sharp'

const IDS = ['tote', 'book', 'passport', 'lunchbox', 'headphones', 'bottle', 'camera']
const SRC = 'photos/bag'
const OUT = 'public/media/bag'
const EXT = new Set(['.jpg', '.jpeg', '.png', '.heic', '.webp'])

if (!existsSync(SRC)) {
  mkdirSync(SRC, { recursive: true })
  console.log(`Created ${SRC}/. Put the photos there (named ${IDS.join(', ')}) and run again.`)
  process.exit(0)
}
mkdirSync(OUT, { recursive: true })
const tmp = join(tmpdir(), 'bag-cutouts')
mkdirSync(tmp, { recursive: true })

/** Height map for a cut-out: 8-bit PNG, plus its peak as a fraction of the photo's height. */
async function heightMap(cutout, out) {
  const MAX = 256
  const { data, info } = await sharp(cutout)
    .ensureAlpha()
    .extractChannel('alpha')
    .resize({ width: MAX, height: MAX, fit: 'inside' })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const W = info.width
  const H = info.height
  const inside = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) inside[i] = data[i] > 127 && i % W > 0 && i % W < W - 1 && i >= W && i < W * (H - 1) ? 1 : 0
  // successive over-relaxation; the grid is small, so a few hundred sweeps settle it
  const u = new Float32Array(W * H)
  const omega = 1.92
  for (let it = 0; it < 900; it++) {
    for (let i = W; i < W * (H - 1); i++) {
      if (!inside[i]) continue
      const next = (u[i - 1] + u[i + 1] + u[i - W] + u[i + W] + 1) / 4
      u[i] += omega * (next - u[i])
    }
  }
  let peak = 0
  const z = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) {
    z[i] = Math.sqrt(2 * Math.max(0, u[i]))
    if (z[i] > peak) peak = z[i]
  }
  const px = Buffer.alloc(W * H)
  for (let i = 0; i < W * H; i++) px[i] = Math.round((z[i] / (peak || 1)) * 255)
  await sharp(px, { raw: { width: W, height: H, channels: 1 } }).png().toFile(out)
  return peak / H
}

const done = {}
for (const file of readdirSync(SRC)) {
  const { name, ext } = parse(file)
  const id = name.toLowerCase()
  if (!EXT.has(ext.toLowerCase())) continue
  if (!IDS.includes(id)) {
    console.warn(`skip ${file}: name it one of ${IDS.join(', ')}`)
    continue
  }
  const png = join(tmp, `${id}.png`)
  try {
    execFileSync('swift', ['scripts/bag-cutout.swift', join(SRC, file), png], { stdio: ['ignore', 'pipe', 'inherit'] })
  } catch {
    console.warn(`skip ${file}: no subject found (try a photo on a plain background)`)
    continue
  }
  const out = join(OUT, `${id}.webp`)
  const img = sharp(png).resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true, kernel: 'lanczos3' })
  const info = await img.webp({ quality: 94, alphaQuality: 96, smartSubsample: true }).toFile(out)
  const relief = await heightMap(out, join(OUT, `${id}-depth.png`))
  done[id] = { src: `/media/bag/${id}.webp`, w: info.width, h: info.height, depth: `/media/bag/${id}-depth.png`, relief: +relief.toFixed(4) }
  console.log(`${id}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`)
}
rmSync(tmp, { recursive: true, force: true })

writeFileSync('src/sections/Bag/bagPhotos.json', JSON.stringify(done, null, 2) + '\n')
const missing = IDS.filter((id) => !done[id])
console.log(`\n${Object.keys(done).length} cut-outs ready.${missing.length ? ` Still built models: ${missing.join(', ')}.` : ''}`)
