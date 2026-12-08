// Mood-board objects floating in the room at different depths: lemon sticky
// notes with handwritten words, the three-stroke yellow spark, aqua brush dabs
// and checklist scraps. They rise into place as the ring assembles, bob and
// turn slowly, and lean against the scroll like paper in a draught; their
// depth gives the parallax. Textures are drawn once with the site's fonts.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heroStore } from '../store'

type Kind = 'note' | 'spark' | 'dab' | 'check'
const WORDS = ['idea!', 'strategy', 'content', 'campaigns', 'create', 'coffee ♡', 'repeat', 'curious']

function draw(kind: Kind, word: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  if (kind === 'note' || kind === 'check') {
    g.fillStyle = '#f7e34b'
    g.shadowColor = 'rgba(13,80,76,0.25)'
    g.shadowBlur = 14
    g.shadowOffsetY = 6
    g.fillRect(24, 24, 208, 196)
    g.shadowColor = 'transparent'
    g.fillStyle = 'rgba(255,255,255,0.65)'
    g.fillRect(88, 14, 80, 22)
    g.fillStyle = '#1d1b17'
    g.font = '600 46px Caveat, cursive'
    g.textAlign = 'center'
    if (kind === 'check') {
      ;['strategy', 'content', 'coffee'].forEach((w, i) => {
        g.strokeStyle = '#1d1b17'
        g.lineWidth = 4
        g.strokeRect(46, 62 + i * 52, 24, 24)
        if (i !== 1) {
          g.beginPath()
          g.moveTo(50, 74 + i * 52)
          g.lineTo(58, 84 + i * 52)
          g.lineTo(76, 58 + i * 52)
          g.stroke()
        }
        g.textAlign = 'left'
        g.font = '600 38px Caveat, cursive'
        g.fillText(w, 82, 86 + i * 52)
      })
    } else {
      g.save()
      g.translate(128, 132)
      g.rotate(-0.06)
      g.fillText(word, 0, 12)
      g.restore()
    }
  } else if (kind === 'spark') {
    g.strokeStyle = '#f5c518'
    g.lineCap = 'round'
    g.lineWidth = 16
    ;[-60, -25, 8].forEach((deg, i) => {
      const a = (deg * Math.PI) / 180
      const r0 = 30
      const r1 = 30 + [78, 88, 74][i]
      g.beginPath()
      g.moveTo(70 + Math.cos(a) * r0, 170 + Math.sin(a) * r0)
      g.lineTo(70 + Math.cos(a) * r1, 170 + Math.sin(a) * r1)
      g.stroke()
    })
  } else {
    // aqua dry-brush dab
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(60,196,191,${0.25 + Math.random() * 0.5})`
      g.lineWidth = 3 + Math.random() * 9
      const y = 128 + (Math.random() - 0.5) * 70
      g.beginPath()
      g.moveTo(20 + Math.random() * 30, y)
      g.quadraticCurveTo(128, y + (Math.random() - 0.5) * 20, 210 + Math.random() * 30, y - 10)
      g.stroke()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

type Item = { kind: Kind; pos: THREE.Vector3; size: number; spin: number; phase: number; depth: number; delay: number; tilt: number }

export function Floaters({ radius, count = 18 }: { radius: number; count?: number }) {
  const items = useMemo<Item[]>(() => {
    const rnd = (i: number, k: number) => {
      const x = Math.sin(i * 91.7 + k * 47.3) * 15731.743
      return x - Math.floor(x)
    }
    // Art-directed spots (x and z in ring radii, y in world units): sky behind
    // the far wall, the open air outside the ring's sides, one near the floor.
    // None sits between the camera and the cards or under the heading.
    const R = radius
    const SPOTS: [Kind, number, number, number, number][] = [
      ['note', 0.4, 2.4, -2.4, 1.5],
      ['spark', -0.55, 1.2, -2.5, 1.2],
      ['check', 1.25, 0.4, -0.9, 0.85],
      ['note', -1.3, 0.1, -1.0, 0.9],
      ['dab', -0.25, 1.9, -2.7, 2.6],
      ['spark', 1.3, 1.6, -1.3, 0.7],
      ['dab', 0.95, 1.6, -2.6, 2.4],
      ['note', 1.35, -0.75, -0.4, 0.8],
      ['spark', 0.12, -1.2, 0.28, 0.35],
      ['check', 1.2, 2.7, -2.8, 1.6],
      ['spark', 0.05, 1.5, -2.2, 1.1],
      ['dab', -1.35, -0.6, -0.6, 1.7],
      ['note', 0.95, 2.2, -2.9, 1.5],
      ['spark', 1.5, 2.5, -2.4, 1.2],
    ]
    return SPOTS.slice(0, count).map(([kind, sx, y, sz, size], i) => {
      const x = sx * R
      const z = sz * R
      return {
        kind,
        pos: new THREE.Vector3(x, y, z),
        size,
        spin: (rnd(i, 5) - 0.5) * 0.4,
        phase: rnd(i, 6) * 6.28,
        depth: 0.4 + rnd(i, 7),
        delay: rnd(i, 8) * 0.5,
        tilt: (rnd(i, 9) - 0.5) * 0.6,
      }
    })
  }, [radius, count])

  const textures = useMemo(() => items.map((it, i) => draw(it.kind, WORDS[i % WORDS.length])), [items])
  const meshes = useRef<(THREE.Mesh | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const cam = state.camera
    const build = heroStore.build
    const v = heroStore.velocity
    items.forEach((it, i) => {
      const m = meshes.current[i]
      if (!m) return
      const b = THREE.MathUtils.clamp((build - it.delay) / 0.5, 0, 1)
      const e = 1 - Math.pow(1 - b, 3)
      m.position.set(
        it.pos.x - v * 0.9 * it.depth,
        it.pos.y + Math.sin(t * 0.8 + it.phase) * 0.12 - (1 - e) * 3,
        it.pos.z,
      )
      m.quaternion.copy(cam.quaternion)
      m.rotateZ(it.tilt + Math.sin(t * 0.5 + it.phase) * 0.08 + it.spin * t * 0.2 + v * 0.5 * it.depth)
      m.rotateY(Math.sin(t * 0.6 + it.phase) * 0.35)
      m.scale.setScalar(it.size * (0.4 + 0.6 * e))
      ;(m.material as THREE.MeshBasicMaterial).opacity = e
    })
  })

  return (
    <group>
      {items.map((it, i) => (
        <mesh
          key={i}
          ref={(m) => {
            meshes.current[i] = m
          }}
          raycast={() => null}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={textures[i]}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
            // the sky pieces sit past the fog's far plane; keep their colour
            fog={it.pos.z > -radius * 2}
          />
        </mesh>
      ))}
    </group>
  )
}
