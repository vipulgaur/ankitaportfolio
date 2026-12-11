// The six things in Ankita's bag (her "little detour"), modelled in code:
// real geometry (lathes, rounded boxes, tori) with physical materials, no
// downloads, no brand marks. Each model is authored roughly to scale and then
// normalised by <Fit> so they all read at the same size in the composition.
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { BagItemId } from '../bagItems'
import { fontsReady, leatherBump, pagesTexture, wordsTexture } from '../textures'

function useTex<T extends THREE.Texture>(make: () => T) {
  // made once per mount, freed with it
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(make, [])
  useEffect(() => () => t.dispose(), [t])
  return t
}

/** Bounding box of a subtree in its own space (ignores parents, even if they're scaled to 0). */
function localBox(root: THREE.Object3D) {
  const box = new THREE.Box3()
  const tmp = new THREE.Box3()
  const visit = (o: THREE.Object3D, m: THREE.Matrix4) => {
    const mine = o === root ? m : new THREE.Matrix4().multiplyMatrices(m, (o.updateMatrix(), o.matrix))
    const mesh = o as THREE.Mesh
    if (mesh.isMesh && mesh.geometry) {
      if ((o as THREE.InstancedMesh).isInstancedMesh) {
        const im = o as THREE.InstancedMesh
        im.computeBoundingBox()
        tmp.copy(im.boundingBox!)
      } else {
        mesh.geometry.computeBoundingBox()
        tmp.copy(mesh.geometry.boundingBox!)
      }
      box.union(tmp.applyMatrix4(mine))
    }
    o.children.forEach((c) => visit(c, mine))
  }
  visit(root, new THREE.Matrix4())
  return box
}

/** Centres a model on its origin and scales its largest side to `size`. */
export function Fit({ size = 1, children }: { size?: number; children: ReactNode }) {
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    const box = localBox(inner.current!)
    const s = box.getSize(new THREE.Vector3())
    inner.current!.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-1)
    outer.current!.scale.setScalar(size / Math.max(s.x, s.y, s.z, 1e-3))
  }, [size])
  return (
    <group ref={outer}>
      <group ref={inner}>{children}</group>
    </group>
  )
}

const GOLD = { color: '#d8b25c', metalness: 1, roughness: 0.28 } as const
const INK = '#1d1b17'

/** Painted words on a plane, repainted once the site's fonts have loaded. */
function Words({ lines, font, size, color, w, h, plane, ...rest }: {
  lines: string[]
  font: 'display' | 'hand'
  size: number
  color: string
  w: number
  h: number
  plane: [number, number]
  position?: [number, number, number]
  rotation?: [number, number, number]
}) {
  const key = lines.join('\n')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const first = useMemo(() => wordsTexture(lines, { w, h, font, size, color }), [key])
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  useEffect(() => {
    let live = true
    const m = mat.current
    fontsReady().then(() => {
      if (!live || !m) return
      const old = m.map
      m.map = wordsTexture(lines, { w, h, font, size, color })
      m.needsUpdate = true
      if (old !== first) old?.dispose()
    })
    return () => {
      live = false
      if (m && m.map !== first) m.map?.dispose()
      first.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first])
  return (
    <mesh {...rest}>
      <planeGeometry args={plane} />
      <meshStandardMaterial ref={mat} map={first} transparent roughness={0.5} metalness={0.3} />
    </mesh>
  )
}

/* ----------------------------------------------------------- books */

function Book({ w, h, d, color, band }: { w: number; h: number; d: number; color: string; band: string }) {
  const pages = useTex(pagesTexture)
  const t = 0.022
  return (
    <group>
      <RoundedBox args={[w, t, d]} radius={0.008} position={[0, h / 2 - t / 2, 0]}>
        <meshStandardMaterial color={color} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[w, t, d]} radius={0.008} position={[0, -h / 2 + t / 2, 0]}>
        <meshStandardMaterial color={color} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.034, h, d]} radius={0.012} position={[-w / 2 + 0.017, 0, 0]}>
        <meshStandardMaterial color={color} roughness={0.7} />
      </RoundedBox>
      <mesh position={[-w / 2 - 0.0005, 0, 0]}>
        <boxGeometry args={[0.002, h * 0.5, d * 0.7]} />
        <meshStandardMaterial color={band} roughness={0.5} metalness={band === '#d8b25c' ? 1 : 0} />
      </mesh>
      <mesh position={[0.012, 0, 0]}>
        <boxGeometry args={[w - 0.05, h - 2 * t, d - 0.03]} />
        <meshStandardMaterial map={pages} roughness={0.95} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- headphones */

function Headphones() {
  return (
    <group>
      <mesh>
        <torusGeometry args={[0.44, 0.038, 18, 72, Math.PI]} />
        <meshStandardMaterial color={INK} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2 - 0.65]}>
        <torusGeometry args={[0.41, 0.05, 18, 48, 1.3]} />
        <meshStandardMaterial color="#fbf7ea" roughness={0.85} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.45, -0.17, 0]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.16, 12]} />
            <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.25} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.17, 0.11, 48]} />
            <meshStandardMaterial color="#fbf7ea" roughness={0.4} />
          </mesh>
          <mesh position={[s * 0.058, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.012, 48]} />
            <meshStandardMaterial color="#3cc4bf" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[-s * 0.065, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.12, 0.05, 16, 40]} />
            <meshStandardMaterial color="#2b2824" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ----------------------------------------------------------- book */

/** A hardback standing up, cover to the camera, with a ribbon marker hanging out. */
function OneBook() {
  return (
    <group>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <Book w={0.72} h={0.16} d={1.02} color="#e8775a" band="#d8b25c" />
      </group>
      <RoundedBox args={[0.44, 0.2, 0.004]} radius={0.002} position={[0.03, 0.2, 0.081]}>
        <meshStandardMaterial color="#fbf7ea" roughness={0.8} />
      </RoundedBox>
      <mesh position={[0.03, 0.04, 0.081]}>
        <boxGeometry args={[0.3, 0.012, 0.003]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0.12, -0.56, -0.02]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.035, 0.16, 0.004]} />
        <meshStandardMaterial color="#f7e34b" roughness={0.6} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- passport */

function Passport() {
  const pages = useTex(pagesTexture)
  return (
    <group>
      {/* a boarding pass tucked inside, poking out of the top */}
      <group position={[0.1, 0.36, -0.004]} rotation={[0, 0, -0.14]}>
        <RoundedBox args={[0.4, 0.34, 0.006]} radius={0.003}>
          <meshStandardMaterial color="#fbf7ea" roughness={0.8} />
        </RoundedBox>
        <mesh position={[0, 0.12, 0.004]}>
          <boxGeometry args={[0.4, 0.07, 0.002]} />
          <meshStandardMaterial color="#3cc4bf" roughness={0.6} />
        </mesh>
      </group>
      <RoundedBox args={[0.62, 0.86, 0.022]} radius={0.01} position={[0, 0, 0.018]}>
        <meshStandardMaterial color="#1f3b57" roughness={0.75} />
      </RoundedBox>
      <mesh position={[0.008, 0, 0]}>
        <boxGeometry args={[0.6, 0.83, 0.03]} />
        <meshStandardMaterial map={pages} roughness={0.95} />
      </mesh>
      <RoundedBox args={[0.62, 0.86, 0.022]} radius={0.01} position={[0, 0, -0.018]}>
        <meshStandardMaterial color="#1f3b57" roughness={0.75} />
      </RoundedBox>
      {/* a plain gold seal (no country's emblem) and the word */}
      <mesh position={[0, 0.1, 0.03]}>
        <torusGeometry args={[0.12, 0.012, 10, 48]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 0.1, 0.03]}>
        <circleGeometry args={[0.055, 32]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <Words lines={['PASSPORT']} font="display" size={64} color="#d8b25c" w={512} h={96} plane={[0.46, 0.086]} position={[0, -0.18, 0.03]} />
    </group>
  )
}

/* ----------------------------------------------------------- lunchbox */

/** A steel tiffin: three tiers, a domed lid, side bars and a carry handle. */
function Lunchbox() {
  const steel = { color: '#e4e8eb', metalness: 0.55, roughness: 0.28 } as const
  const tiers = [-0.27, 0, 0.27]
  return (
    <group>
      {tiers.map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.3, 0.29, 0.24, 64]} />
            <meshStandardMaterial {...steel} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.3, 0.012, 10, 64]} />
            <meshStandardMaterial {...steel} roughness={0.15} />
          </mesh>
        </group>
      ))}
      {/* lid */}
      <mesh position={[0, 0.39, 0]} scale={[1, 0.28, 1]}>
        <sphereGeometry args={[0.3, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      {/* side bars that lock the tiers, with a lemon clip each */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.32, 0.02, 0]}>
          <RoundedBox args={[0.03, 0.86, 0.06]} radius={0.012}>
            <meshStandardMaterial {...steel} />
          </RoundedBox>
          <RoundedBox args={[0.045, 0.08, 0.08]} radius={0.015} position={[s * 0.01, 0.3, 0]}>
            <meshStandardMaterial color="#f7e34b" roughness={0.4} />
          </RoundedBox>
        </group>
      ))}
      {/* carry handle */}
      <mesh position={[0, 0.45, 0]}>
        <torusGeometry args={[0.32, 0.016, 12, 48, Math.PI]} />
        <meshStandardMaterial {...steel} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- water bottle */

/** Her reusable bottle: powder-coated steel, a bamboo cap with a carry loop. */
function WaterBottle() {
  const body = useMemo(() => {
    const pts = [
      [0, -0.55],
      [0.15, -0.55],
      [0.17, -0.52],
      [0.175, -0.45],
      [0.175, 0.2],
      [0.168, 0.27],
      [0.14, 0.33],
      [0.105, 0.37],
      [0.1, 0.4],
      [0, 0.4],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    return new THREE.LatheGeometry(pts, 64)
  }, [])
  useEffect(() => () => body.dispose(), [body])
  return (
    <group>
      <mesh geometry={body}>
        <meshStandardMaterial color="#3cc4bf" roughness={0.5} metalness={0.15} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.177, 0.177, 0.06, 64, 1, true]} />
        <meshStandardMaterial color="#fbf7ea" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.14, 48]} />
        <meshStandardMaterial color="#c9a26b" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <torusGeometry args={[0.065, 0.018, 12, 32]} />
        <meshStandardMaterial color="#c9a26b" roughness={0.7} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- camera */

/** A small action camera (no brand): a chunky body, square lens, front screen. */
function ActionCam() {
  const leather = useTex(leatherBump)
  return (
    <group>
      <RoundedBox args={[0.62, 0.46, 0.34]} radius={0.06} smoothness={4}>
        <meshStandardMaterial color="#23211e" roughness={0.8} bumpMap={leather} bumpScale={1.5} />
      </RoundedBox>
      {/* lens block */}
      <RoundedBox args={[0.25, 0.25, 0.06]} radius={0.03} position={[-0.14, 0.03, 0.18]}>
        <meshStandardMaterial color="#141311" roughness={0.5} />
      </RoundedBox>
      <group position={[-0.14, 0.03, 0.21]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.095, 0.1, 0.04, 48]} />
          <meshStandardMaterial color="#d4d8dc" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.02, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.078, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#14233a" metalness={0.3} roughness={0.04} clearcoat={1} />
        </mesh>
      </group>
      {/* front screen */}
      <mesh position={[0.15, 0.03, 0.171]}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshPhysicalMaterial color="#0f1a22" roughness={0.1} clearcoat={1} />
      </mesh>
      {/* shutter and a recording light */}
      <mesh position={[0.17, 0.25, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 32]} />
        <meshStandardMaterial color="#f7e34b" roughness={0.35} />
      </mesh>
      <mesh position={[0.24, 0.19, 0.171]}>
        <circleGeometry args={[0.012, 16]} />
        <meshBasicMaterial color="#ff5a4e" toneMapped={false} />
      </mesh>
      {/* mounting fingers */}
      {[-0.04, 0.04].map((x) => (
        <RoundedBox key={x} args={[0.028, 0.1, 0.14]} radius={0.01} position={[x, -0.27, 0]}>
          <meshStandardMaterial color="#23211e" roughness={0.8} />
        </RoundedBox>
      ))}
    </group>
  )
}

export const MODELS: Record<BagItemId, () => ReactNode> = {
  book: OneBook,
  passport: Passport,
  lunchbox: Lunchbox,
  headphones: Headphones,
  bottle: WaterBottle,
  camera: ActionCam,
}
