// The ten things in Ankita's bag, modelled in code: real geometry (lathes,
// tubes, rounded boxes, bent instanced petals) with physical materials, no
// downloads, no brand marks. Each model is authored roughly to scale and then
// normalised by <Fit> so they all read at the same size in the composition.
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { BagItemId } from '../bagItems'
import { canTexture, fontsReady, grilleTexture, leatherBump, pagesTexture, petalTexture, seedTexture, sketchTexture, wordsTexture } from '../textures'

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

/* ------------------------------------------------------------ makeup kit */

function MakeupKit() {
  const bullet = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.05, 0.054, 0.2, 32, 3)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.099) p.setY(i, 0.1 - (p.getX(i) + 0.05) * 0.62)
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => bullet.dispose(), [bullet])
  return (
    <group>
      {/* lipstick */}
      <group position={[-0.34, 0, 0.05]} rotation={[0, 0, 0.08]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.066, 0.068, 0.24, 40]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.058, 0.058, 0.08, 40]} />
          <meshStandardMaterial {...GOLD} roughness={0.18} />
        </mesh>
        <mesh geometry={bullet} position={[0, 0.41, 0]}>
          <meshPhysicalMaterial color="#c8243c" roughness={0.32} clearcoat={0.6} />
        </mesh>
      </group>
      {/* compact: open, mirror up */}
      <group position={[0.12, 0, -0.05]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.06, 56]} />
          <meshStandardMaterial color="#e9b9a5" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.062, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.01, 56]} />
          <meshStandardMaterial color="#e7c1a2" roughness={0.95} />
        </mesh>
        <group position={[0, 0.06, -0.27]} rotation={[-1.2, 0, 0]}>
          <mesh position={[0, 0.02, 0.27]}>
            <cylinderGeometry args={[0.27, 0.27, 0.045, 56]} />
            <meshStandardMaterial color="#e9b9a5" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.004, 0.27]}>
            <cylinderGeometry args={[0.225, 0.225, 0.006, 56]} />
            <meshStandardMaterial color="#eef3f7" metalness={1} roughness={0.04} />
          </mesh>
        </group>
      </group>
      {/* brush */}
      <group position={[0.02, 0.06, 0.34]} rotation={[0, 0.3, 1.45]}>
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.018, 0.026, 0.4, 20]} />
          <meshStandardMaterial color={INK} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.03, 0.022, 0.09, 24]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.22, 0]} scale={[0.055, 0.11, 0.055]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#d8b48e" roughness={1} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------------------------------------------------------- podcast mic */

function PodcastMic() {
  const grille = useTex(grilleTexture)
  return (
    <group>
      {/* grille and dome */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.34, 48, 1, true]} />
        <meshStandardMaterial map={grille} metalness={0.7} roughness={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <sphereGeometry args={[0.17, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial map={grille} metalness={0.7} roughness={0.42} />
      </mesh>
      {/* aqua band, body */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.178, 0.178, 0.05, 48]} />
        <meshStandardMaterial color="#3cc4bf" metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.165, 0.14, 0.2, 48]} />
        <meshStandardMaterial color={INK} metalness={0.3} roughness={0.45} />
      </mesh>
      {/* yoke and knobs */}
      <mesh position={[0, 0.47, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.215, 0.022, 14, 48, Math.PI]} />
        <meshStandardMaterial color="#2c2c31" metalness={0.8} roughness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.215, 0.47, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.05, 24]} />
          <meshStandardMaterial color="#f7e34b" roughness={0.4} />
        </mesh>
      ))}
      {/* stand */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.22, 16]} />
        <meshStandardMaterial color="#2c2c31" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.05, 48]} />
        <meshStandardMaterial color={INK} metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- can */

function Can() {
  const label = useTex(canTexture)
  const [bottom, top] = useMemo(() => {
    const b = new THREE.LatheGeometry(
      [new THREE.Vector2(0, 0.03), new THREE.Vector2(0.1, 0.004), new THREE.Vector2(0.14, 0), new THREE.Vector2(0.158, 0.02), new THREE.Vector2(0.165, 0.06)],
      48,
    )
    const t = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.165, 0.52),
        new THREE.Vector2(0.15, 0.565),
        new THREE.Vector2(0.135, 0.59),
        new THREE.Vector2(0.14, 0.6),
        new THREE.Vector2(0.132, 0.604),
        new THREE.Vector2(0.126, 0.592),
        new THREE.Vector2(0, 0.588),
      ],
      48,
    )
    return [b, t]
  }, [])
  useEffect(
    () => () => {
      bottom.dispose()
      top.dispose()
    },
    [bottom, top],
  )
  return (
    <group>
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.165, 0.165, 0.46, 64, 1, true]} />
        <meshStandardMaterial map={label} metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh geometry={bottom}>
        <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={top}>
        <meshStandardMaterial color="#d7dbe0" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
      </mesh>
      {/* ring pull */}
      <mesh position={[0, 0.594, 0.03]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.5, 1]}>
        <torusGeometry args={[0.03, 0.008, 8, 24]} />
        <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- iPad + pencil */

function IPad() {
  const screen = useTex(sketchTexture)
  return (
    <group>
      <RoundedBox args={[1, 1.36, 0.05]} radius={0.024} smoothness={4}>
        <meshStandardMaterial color="#d6dade" metalness={0.85} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0, 0.0255]}>
        <planeGeometry args={[0.97, 1.33]} />
        <meshPhysicalMaterial color="#0b0c0e" roughness={0.08} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, 0.0265]}>
        <planeGeometry args={[0.9, 1.25]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.645, 0.027]}>
        <circleGeometry args={[0.008, 16]} />
        <meshStandardMaterial color="#20242a" />
      </mesh>
      {/* pencil, leaning on the screen */}
      <group position={[0.36, -0.05, 0.07]} rotation={[0.08, 0, 0.32]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.022, 0.95, 24]} />
          <meshPhysicalMaterial color="#f6f6f4" roughness={0.38} clearcoat={0.4} />
        </mesh>
        <mesh position={[0, -0.505, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.022, 0.06, 24]} />
          <meshStandardMaterial color="#f6f6f4" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.54, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.007, 0.016, 12]} />
          <meshStandardMaterial color="#8b8f95" roughness={0.5} />
        </mesh>
      </group>
    </group>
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

function Books() {
  return (
    <group>
      <group position={[0, 0.09, 0]} rotation={[0, 0.12, 0]}>
        <Book w={0.95} h={0.18} d={0.68} color="#0d6b68" band="#d8b25c" />
      </group>
      <group position={[0.03, 0.255, 0]} rotation={[0, -0.18, 0]}>
        <Book w={0.86} h={0.15} d={0.62} color="#f7e34b" band={INK} />
      </group>
      <group position={[-0.02, 0.4, 0.01]} rotation={[0, 0.3, 0]}>
        <Book w={0.8} h={0.14} d={0.58} color="#e8775a" band="#fbf7ea" />
      </group>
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

/* ----------------------------------------------------------- camera */

function Camera() {
  const leather = useTex(leatherBump)
  return (
    <group>
      <RoundedBox args={[1, 0.6, 0.34]} radius={0.05} smoothness={4}>
        <meshStandardMaterial color="#26231f" roughness={0.85} bumpMap={leather} bumpScale={2} />
      </RoundedBox>
      <RoundedBox args={[1.012, 0.17, 0.352]} radius={0.04} smoothness={4} position={[0, 0.235, 0]}>
        <meshStandardMaterial color="#d4d8dc" metalness={0.9} roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.26, 0.12, 0.22]} radius={0.03} position={[0, 0.36, -0.02]}>
        <meshStandardMaterial color="#d4d8dc" metalness={0.9} roughness={0.3} />
      </RoundedBox>
      {/* lens */}
      <group position={[0, -0.04, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.24, 0.25, 0.1, 56]} />
          <meshStandardMaterial color="#d4d8dc" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.2, 0.21, 0.12, 56]} />
          <meshStandardMaterial color="#181715" roughness={0.6} />
        </mesh>
        {[0.12, 0.15, 0.18].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.205, 0.008, 6, 48]} />
            <meshStandardMaterial color="#2b2a27" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.212, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.165, 0.007, 8, 48]} />
          <meshStandardMaterial color="#f7e34b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.205, 0]} scale={[1, 0.32, 1]}>
          <sphereGeometry args={[0.165, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#14233a" metalness={0.3} roughness={0.04} clearcoat={1} />
        </mesh>
      </group>
      {/* shutter, flash, grip */}
      <mesh position={[0.33, 0.34, 0.04]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 32]} />
        <meshStandardMaterial color="#f7e34b" roughness={0.35} />
      </mesh>
      <mesh position={[-0.32, 0.235, 0.177]}>
        <boxGeometry args={[0.18, 0.08, 0.004]} />
        <meshPhysicalMaterial color="#f4f1e6" roughness={0.15} clearcoat={1} />
      </mesh>
      <RoundedBox args={[0.13, 0.46, 0.08]} radius={0.035} position={[0.4, -0.05, 0.18]}>
        <meshStandardMaterial color="#1c1a17" roughness={0.9} bumpMap={leather} bumpScale={2} />
      </RoundedBox>
    </group>
  )
}

/* ----------------------------------------------------------- sunflower */

function Sunflower() {
  const seeds = useTex(seedTexture)
  const petalMap = useTex(petalTexture)
  const { petal, stem } = useMemo(() => {
    // a petal: a strip tapered to a point and cupped forward
    const g = new THREE.PlaneGeometry(0.11, 0.3, 4, 12)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.15
      const t = y / 0.3
      p.setXYZ(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) ** 0.7, y, 0.18 * t * t - Math.abs(p.getX(i)) * 0.35)
    }
    g.computeVertexNormals()
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, -0.05), new THREE.Vector3(0.02, -0.4, -0.06), new THREE.Vector3(0.08, -0.85, -0.02), new THREE.Vector3(0.06, -1.15, 0)])
    return { petal: g, stem: new THREE.TubeGeometry(curve, 40, 0.024, 10, false) }
  }, [])
  useEffect(
    () => () => {
      petal.dispose()
      stem.dispose()
    },
    [petal, stem],
  )
  const ring = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const r = (n: number) => Math.sin(n * 12.9898) * 0.5 + 0.5
    for (let i = 0; i < 44; i++) {
      const back = i >= 22
      const a = ((i % 22) / 22 + (back ? 0.5 / 22 : 0)) * Math.PI * 2
      const radius = back ? 0.17 : 0.19
      // petals point out from the disk, tipped slightly forward (front row) or back
      e.set(back ? -0.35 : -0.15 - r(i) * 0.15, 0, a - Math.PI / 2)
      q.setFromEuler(e)
      const s = (back ? 1.08 : 1) * (0.92 + r(i + 3) * 0.16)
      m.compose(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, back ? -0.03 : 0), q, new THREE.Vector3(s, s, s))
      ring.current!.setMatrixAt(i, m)
    }
    ring.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      <instancedMesh ref={ring} args={[petal, undefined, 44]}>
        <meshStandardMaterial map={petalMap} roughness={0.6} side={THREE.DoubleSide} />
      </instancedMesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.01]}>
        <cylinderGeometry args={[0.2, 0.19, 0.07, 64]} />
        <meshStandardMaterial attach="material-0" color="#5a3615" roughness={0.9} />
        <meshStandardMaterial attach="material-1" map={seeds} roughness={0.95} />
        <meshStandardMaterial attach="material-2" color="#4f7d2b" roughness={0.9} />
      </mesh>
      <mesh geometry={stem}>
        <meshStandardMaterial color="#4f8a2b" roughness={0.7} />
      </mesh>
      <mesh geometry={petal} position={[0.03, -0.62, -0.05]} rotation={[0.2, -0.6, -1.9]} scale={[2.6, 1.5, 1.4]}>
        <meshStandardMaterial color="#5c9a34" roughness={0.65} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/* ----------------------------------------------------------- notebook */

function Notebook() {
  const pages = useTex(pagesTexture)
  const note = useMemo(() => wordsTexture(['wait, I have', 'an idea.'], { w: 256, h: 256, font: 'hand', size: 54, color: INK, lineHeight: 1.1 }), [])
  const noteMat = useRef<THREE.MeshStandardMaterial>(null)
  useEffect(() => {
    let live = true
    fontsReady().then(() => {
      if (!live || !noteMat.current) return
      noteMat.current.map?.dispose()
      noteMat.current.map = wordsTexture(['wait, I have', 'an idea.'], { w: 256, h: 256, font: 'hand', size: 54, color: INK, lineHeight: 1.1 })
      noteMat.current.needsUpdate = true
    })
    return () => {
      live = false
      noteMat.current?.map?.dispose()
      note.dispose()
    }
  }, [note])
  const spiral = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0))
    for (let i = 0; i < 14; i++) {
      m.compose(new THREE.Vector3(-0.39, -0.46 + i * (0.92 / 13), -0.035), q, new THREE.Vector3(1, 1, 1))
      spiral.current!.setMatrixAt(i, m)
    }
    spiral.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      <RoundedBox args={[0.78, 1.04, 0.022]} radius={0.01} position={[0, 0, 0]}>
        <meshStandardMaterial color="#f7e34b" roughness={0.6} />
      </RoundedBox>
      <mesh position={[0.005, 0, -0.035]}>
        <boxGeometry args={[0.74, 0.99, 0.05]} />
        <meshStandardMaterial map={pages} roughness={0.95} />
      </mesh>
      <RoundedBox args={[0.78, 1.04, 0.022]} radius={0.01} position={[0, 0, -0.07]}>
        <meshStandardMaterial color="#0d6b68" roughness={0.6} />
      </RoundedBox>
      <instancedMesh ref={spiral} args={[undefined, undefined, 14]}>
        <torusGeometry args={[0.05, 0.007, 8, 24]} />
        <meshStandardMaterial color="#c9ced4" metalness={1} roughness={0.25} />
      </instancedMesh>
      {/* elastic band */}
      <mesh position={[0.27, 0, -0.035]}>
        <boxGeometry args={[0.035, 1.05, 0.1]} />
        <meshStandardMaterial color={INK} roughness={0.7} />
      </mesh>
      {/* cream label and a sticky note with one of her lines on it */}
      <RoundedBox args={[0.36, 0.14, 0.004]} radius={0.002} position={[-0.02, 0.22, 0.013]}>
        <meshStandardMaterial color="#fbf7ea" roughness={0.8} />
      </RoundedBox>
      <group position={[0.18, 0.47, 0.02]} rotation={[0, 0, 0.12]}>
        <mesh>
          <boxGeometry args={[0.34, 0.34, 0.004]} />
          <meshStandardMaterial color="#9fe3de" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.003]}>
          <planeGeometry args={[0.32, 0.32]} />
          <meshStandardMaterial ref={noteMat} map={note} transparent roughness={0.85} />
        </mesh>
      </group>
    </group>
  )
}

/* ----------------------------------------------------------- perfume */

function Perfume() {
  return (
    <group>
      <RoundedBox args={[0.4, 0.3, 0.17]} radius={0.05} smoothness={4} position={[0, 0.2, 0]} renderOrder={1}>
        <meshStandardMaterial color="#f2b84b" roughness={0.2} transparent opacity={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.56, 0.26]} radius={0.075} smoothness={5} position={[0, 0.28, 0]} renderOrder={2}>
        <meshPhysicalMaterial color="#e6f6f3" roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.03} transparent opacity={0.32} depthWrite={false} envMapIntensity={1.6} />
      </RoundedBox>
      <mesh position={[0, 0.3, 0.131]} renderOrder={3}>
        <planeGeometry args={[0.2, 0.1]} />
        <meshStandardMaterial color="#fbf7ea" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.3, 0.1315]} renderOrder={3}>
        <planeGeometry args={[0.12, 0.008]} />
        <meshStandardMaterial color={INK} />
      </mesh>
      <mesh position={[0, 0.595, 0]}>
        <cylinderGeometry args={[0.075, 0.08, 0.07, 32]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[0.3, 0.4, 0]}>
        <icosahedronGeometry args={[0.13, 1]} />
        <meshPhysicalMaterial color="#3cc4bf" roughness={0.12} clearcoat={1} flatShading />
      </mesh>
    </group>
  )
}

export const MODELS: Record<BagItemId, () => ReactNode> = {
  makeup: MakeupKit,
  mic: PodcastMic,
  coke: Can,
  ipad: IPad,
  books: Books,
  headphones: Headphones,
  camera: Camera,
  sunflower: Sunflower,
  notebook: Notebook,
  perfume: Perfume,
}
