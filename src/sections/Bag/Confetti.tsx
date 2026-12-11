// The pop when the visitor clicks Ankita's photo: a flash and a burst of
// confetti in the site's colours, falling away in 3D.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { glowTexture, rng } from './textures'

/** The pop: a flash and a burst of lemon, aqua and cream confetti that falls away. */
export function Confetti({ at, onDone }: { at: THREE.Vector3; onDone: () => void }) {
  const N = 120
  const mesh = useRef<THREE.InstancedMesh>(null)
  const flash = useRef<THREE.Sprite>(null)
  const sim = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: N }, () => {
      const a = r() * Math.PI * 2
      const up = r() * 2 - 0.6
      const sp = 2.6 + r() * 3.4
      return {
        p: new THREE.Vector3(at.x + (r() - 0.5) * 1.6, at.y + (r() - 0.5) * 0.8, at.z),
        v: new THREE.Vector3(Math.cos(a) * sp, up * sp * 0.8 + 2, Math.sin(a) * sp * 0.6),
        r: new THREE.Euler(r() * 6, r() * 6, r() * 6),
        w: new THREE.Vector3(r() * 14 - 7, r() * 14 - 7, r() * 14 - 7),
        s: 0.6 + r() * 0.8,
      }
    })
  }, [at])
  const tex = useMemo(() => glowTexture(), [])
  useEffect(() => () => tex.dispose(), [tex])

  useEffect(() => {
    const m = mesh.current!
    const palette = ['#f7e34b', '#3cc4bf', '#fbf7ea', '#0d6b68', '#ffd23f'].map((c) => new THREE.Color(c))
    for (let i = 0; i < N; i++) m.setColorAt(i, palette[i % palette.length])
    m.instanceColor!.needsUpdate = true
  }, [])

  const age = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    // ends on real time, even if frames are scarce (a background tab)
    age.current += dtRaw
    const life = age.current
    const m = mesh.current
    if (!m) return
    const fade = Math.max(0, 1 - Math.max(0, life - 0.7) / 0.9)
    sim.forEach((c, i) => {
      c.v.y -= 7.5 * dt
      c.v.multiplyScalar(1 - 1.6 * dt)
      c.p.addScaledVector(c.v, dt)
      c.r.x += c.w.x * dt
      c.r.y += c.w.y * dt
      c.r.z += c.w.z * dt
      dummy.position.copy(c.p)
      dummy.rotation.copy(c.r)
      dummy.scale.setScalar(c.s * fade)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    if (flash.current) {
      const f = Math.min(1, life / 0.35)
      flash.current.scale.setScalar(1 + f * 4)
      ;(flash.current.material as THREE.SpriteMaterial).opacity = (1 - f) * 0.9
    }
    if (life > 1.7) onDone()
  })

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
        <boxGeometry args={[0.09, 0.06, 0.012]} />
        <meshStandardMaterial roughness={0.5} side={THREE.DoubleSide} />
      </instancedMesh>
      <sprite ref={flash} position={at}>
        <spriteMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}
