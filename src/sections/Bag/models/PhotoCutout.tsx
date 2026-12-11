// A real photo of a thing in her bag (npm run bag:photos), turned into a solid.
//
// The cut-out's height map (made by the script: its silhouette inflated, so a
// strip of width w gets a round cross-section) displaces a grid behind the
// photo: a bottle swells into a cylinder, the tiffin into round tiers, the
// headphone band stays a thin band. Boxy things (books, camera, passport)
// have their tops flattened into a plateau with rounded edges. The back is the
// cream of a die-cut sticker.
//
// A photo can't be seen from the side, so it never is: it keeps facing the
// camera, and whatever turning the scene asks of it (a spin out of the bag,
// a hover twirl, the drag around the ring) becomes a tilt of up to ~30°,
// which is where the depth shows.
//
// Cut-outs sit on layer 1: the contact-shadow camera only sees layer 0 and
// would cast their bounding rectangles, not their silhouettes.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import photos from '../bagPhotos.json'

export type BagPhoto = { src: string; w: number; h: number; depth?: string; relief?: number }
export const BAG_PHOTOS = photos as Record<string, BagPhoto | undefined>

/** How much each object swells (1 = a round cross-section), and where boxy ones flatten off. */
export type PhotoShape = { puff: number; cap?: number }
export const PHOTO_SHAPE: Record<string, PhotoShape> = {
  tote: { puff: 0.7, cap: 0.75 },
  book: { puff: 0.55, cap: 0.4 },
  passport: { puff: 0.35, cap: 0.5 },
  lunchbox: { puff: 0.85 },
  headphones: { puff: 0.85 },
  bottle: { puff: 0.95 },
  camera: { puff: 0.75, cap: 0.42 },
}

export const CUTOUT_LAYER = 1
const CREAM = '#fbf7ea'
const SEGMENTS = 150
// how far the scene's turning shows through as a tilt (radians at most)
const TILT = { x: 0.32, y: 0.55, z: 0.45 }

type Img = CanvasImageSource & { width: number; height: number }

function pixels(img: Img, w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)
  return ctx.getImageData(0, 0, w, h).data
}

/** The photo's alpha as a grey mask (alphaMap reads the green channel). */
function silhouette(img: Img) {
  const c = document.createElement('canvas')
  const w = (c.width = Math.min(512, img.width))
  const h = (c.height = Math.round((img.height / img.width) * w))
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const p = data.data
  for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = p[i + 3]
  for (let i = 3; i < p.length; i += 4) p[i] = 255
  ctx.putImageData(data, 0, 0)
  return new THREE.CanvasTexture(c)
}

/** A grid over the photo, pushed forward by its height map; only cells that touch the subject. */
function reliefGeometry(photo: Img, depth: Img | null, width: number, height: number, peak: number, cap: number) {
  const wide = width >= height
  const nx = wide ? SEGMENTS : Math.max(8, Math.round((SEGMENTS * width) / height))
  const ny = wide ? Math.max(8, Math.round((SEGMENTS * height) / width)) : SEGMENTS
  const cols = nx + 1
  const rows = ny + 1
  const alpha = pixels(photo, cols, rows)
  const lift = depth ? pixels(depth, cols, rows) : null
  // a soft plateau: rises like the height map, eases flat at `cap`
  const shape = (t: number) => {
    if (cap >= 1) return t
    const s = Math.min(1, t / cap)
    return cap * s * (2 - s)
  }
  const pos = new Float32Array(cols * rows * 3)
  const uv = new Float32Array(cols * rows * 2)
  const inside = new Uint8Array(cols * rows)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const n = j * cols + i
      const k = (ny - j) * cols + i // image rows run top-down
      const u = i / nx
      const v = j / ny
      inside[n] = alpha[k * 4 + 3] > 8 ? 1 : 0
      pos[n * 3] = (u - 0.5) * width
      pos[n * 3 + 1] = (v - 0.5) * height
      pos[n * 3 + 2] = lift ? shape(lift[k * 4] / 255) * peak : 0
      uv[n * 2] = u
      uv[n * 2 + 1] = v
    }
  const idx: number[] = []
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * cols + i
      const b = a + 1
      const c = a + cols
      const d = c + 1
      if (inside[a] | inside[b] | inside[c] | inside[d]) idx.push(a, b, c, b, d, c)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const qParent = new THREE.Quaternion()
const qRel = new THREE.Quaternion()
const qTilt = new THREE.Quaternion()
const eRel = new THREE.Euler(0, 0, 0, 'YXZ')

/** `height` in world units; width follows the photo. */
export function PhotoCutout({ photo, height, shape = { puff: 0.8 } }: { photo: BagPhoto; height: number; shape?: PhotoShape }) {
  const [map, depth] = useTexture([photo.src, photo.depth ?? photo.src])
  const parts = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 16
    const width = (height * photo.w) / photo.h
    const peak = (photo.relief ?? 0) * height * shape.puff
    const img = map.image as Img
    const geo = reliefGeometry(img, photo.depth ? (depth.image as Img) : null, width, height, peak, shape.cap ?? 1)
    const mask = silhouette(img)
    return {
      geo,
      mask,
      // her photo's own colours and contrast carry it (emissive); the scene's
      // light only adds a little roundness. Alpha-to-coverage gives the cut
      // edge the canvas's antialiasing instead of a hard alpha test.
      front: new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: '#ffffff',
        emissiveIntensity: 0.84,
        color: '#4d4d4d',
        roughness: 0.55,
        metalness: 0,
        alphaTest: 0.5,
        alphaToCoverage: true,
        toneMapped: false,
      }),
      back: new THREE.MeshStandardMaterial({ color: CREAM, alphaMap: mask, alphaTest: 0.5, roughness: 0.85 }),
    }
  }, [map, depth, height, photo.w, photo.h, photo.depth, photo.relief, shape.puff, shape.cap])
  useEffect(
    () => () => {
      parts.geo.dispose()
      parts.mask.dispose()
      parts.front.dispose()
      parts.back.dispose()
    },
    [parts],
  )

  // face the camera; let the parent's turning through only as a tilt
  const face = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    const g = face.current
    if (!g?.parent) return
    g.parent.getWorldQuaternion(qParent)
    qRel.copy(camera.quaternion).invert().multiply(qParent)
    eRel.setFromQuaternion(qRel, 'YXZ')
    qTilt.setFromEuler(eRel.set(Math.sin(eRel.x) * TILT.x, Math.sin(eRel.y) * TILT.y, Math.sin(eRel.z) * TILT.z, 'YXZ'))
    g.quaternion.copy(qParent.invert()).multiply(qRel.copy(camera.quaternion).multiply(qTilt))
  })

  return (
    <group ref={face}>
      <mesh geometry={parts.geo} material={parts.front} layers={CUTOUT_LAYER} />
      <mesh geometry={parts.geo} material={parts.back} scale={[1, 1, -0.45]} layers={CUTOUT_LAYER} />
    </group>
  )
}
