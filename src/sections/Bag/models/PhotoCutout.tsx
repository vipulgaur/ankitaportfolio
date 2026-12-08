// Ankita's own photo of an object, lifted out of its background
// (npm run bag:photos), shown as a thick die-cut sticker: the photo on the
// front, a cream card edge, and a cream back, so it has real depth when it
// turns. True photo colours (unlit), so her photo looks like her photo.
//
// Cut-outs sit on layer 1: the contact-shadow camera only sees layer 0 and
// would otherwise cast their rectangles, not their silhouettes.
import { useEffect, useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import photos from '../bagPhotos.json'

export type BagPhoto = { src: string; w: number; h: number }
export const BAG_PHOTOS = photos as Record<string, BagPhoto | undefined>

export const CUTOUT_LAYER = 1
const CREAM = '#fbf7ea'

/** The photo's alpha as a grey mask (alphaMap reads the green channel). */
function silhouette(img: CanvasImageSource & { width: number; height: number }) {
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

/** `height` in world units; width follows the photo. */
export function PhotoCutout({ photo, height, thickness = 0.035 }: { photo: BagPhoto; height: number; thickness?: number }) {
  const map = useTexture(photo.src)
  const parts = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const mask = silhouette(map.image as HTMLImageElement)
    const width = (height * photo.w) / photo.h
    return {
      mask,
      geo: new THREE.PlaneGeometry(width, height),
      front: new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.5, toneMapped: false, side: THREE.FrontSide }),
      card: new THREE.MeshStandardMaterial({ color: CREAM, alphaMap: mask, alphaTest: 0.5, roughness: 0.85, side: THREE.DoubleSide }),
    }
  }, [map, height, photo.w, photo.h])
  useEffect(
    () => () => {
      parts.mask.dispose()
      parts.geo.dispose()
      parts.front.dispose()
      parts.card.dispose()
    },
    [parts],
  )
  // a few stacked cream layers read as the edge of thick card stock
  const layers = [-0.5, -0.25, 0, 0.25]
  return (
    <group>
      {layers.map((z) => (
        <mesh key={z} geometry={parts.geo} material={parts.card} position={[0, 0, z * thickness]} layers={CUTOUT_LAYER} />
      ))}
      <mesh geometry={parts.geo} material={parts.front} position={[0, 0, thickness * 0.5]} layers={CUTOUT_LAYER} />
    </group>
  )
}
