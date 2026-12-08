// Turns Ankita's photos of the things in her bag into the cut-outs the 3D scene uses.
//
//   1. put photos in photos/bag/, named after the object:
//        tote, makeup, mic, coke, ipad, books, headphones, camera,
//        sunflower, notebook, perfume   (.jpg .jpeg .png .heic .webp)
//   2. npm run bag:photos
//
// Each photo goes through scripts/bag-cutout.swift (macOS Vision lifts the
// subject and adds a cream sticker border), then sharp makes a ≤1024px WebP
// with alpha in public/media/bag/. bagPhotos.json lists what exists, so any
// object without a photo keeps its built model.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'
import { tmpdir } from 'node:os'
import sharp from 'sharp'

const IDS = ['tote', 'makeup', 'mic', 'coke', 'ipad', 'books', 'headphones', 'camera', 'sunflower', 'notebook', 'perfume']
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
  const img = sharp(png).resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true })
  const info = await img.webp({ quality: 86, alphaQuality: 90 }).toFile(out)
  done[id] = { src: `/media/bag/${id}.webp`, w: info.width, h: info.height }
  console.log(`${id}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`)
}
rmSync(tmp, { recursive: true, force: true })

writeFileSync('src/sections/Bag/bagPhotos.json', JSON.stringify(done, null, 2) + '\n')
const missing = IDS.filter((id) => !done[id])
console.log(`\n${Object.keys(done).length} cut-outs ready.${missing.length ? ` Still built models: ${missing.join(', ')}.` : ''}`)
