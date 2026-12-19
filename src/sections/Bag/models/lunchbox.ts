// Her lunchbox: an open bento with a little bit of everything in it. Biryani on one
// side, salad and fruit on the other, the lid leaning back with a heart inside.
// Plain three.js, so it can be drawn without a page around it.
import * as THREE from 'three'

const YELLOW = '#f6cf3f'
const CREAM = '#fffaf0'
const TEAL = '#1f8f8a'

/** A rectangle with round corners, centred on the origin. */
function rounded<T extends THREE.Path>(path: T, w: number, h: number, r: number) {
  const x = w / 2
  const y = h / 2
  path.moveTo(-x + r, -y)
  path.lineTo(x - r, -y)
  path.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  path.lineTo(x, y - r)
  path.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  path.lineTo(-x + r, y)
  path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  path.lineTo(-x, -y + r)
  path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return path
}

/** Extruded upwards from y = 0, the outline lying flat. */
function slab(shape: THREE.Shape, height: number, bevel = 0.012) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: height - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 })
  return g.translate(0, 0, bevel).rotateX(-Math.PI / 2)
}

const W = 1.14
const D = 0.78
const HIGH = 0.3
const WALL = 0.045

export function buildLunchbox(): THREE.Group {
  const box = new THREE.Group()
  const paint = new Map<string, THREE.MeshStandardMaterial>()
  const coat = (color: string, roughness = 0.5) => {
    const key = `${color}${roughness}`
    if (!paint.has(key)) paint.set(key, new THREE.MeshStandardMaterial({ color, roughness }))
    return paint.get(key)!
  }
  const add = (g: THREE.BufferGeometry, color: string, at: [number, number, number] = [0, 0, 0], turn: [number, number, number] = [0, 0, 0], to: THREE.Object3D = box, roughness = 0.5) => {
    const m = new THREE.Mesh(g, coat(color, roughness))
    m.position.set(...at)
    m.rotation.set(...turn)
    to.add(m)
    return m
  }

  /* ---- the box: a wall all round, a floor, a cream liner and two dividers */
  const wall = rounded(new THREE.Shape(), W, D, 0.15)
  wall.holes.push(rounded(new THREE.Path(), W - WALL * 2, D - WALL * 2, 0.11))
  add(slab(wall, HIGH), YELLOW)
  add(slab(rounded(new THREE.Shape(), W - 0.03, D - 0.03, 0.14), 0.04), YELLOW)
  add(slab(rounded(new THREE.Shape(), W - WALL * 2, D - WALL * 2, 0.11), 0.03, 0.004), CREAM, [0, 0.1, 0])
  add(new THREE.BoxGeometry(0.028, 0.17, D - WALL * 2), CREAM, [0.1, 0.19, 0])
  add(new THREE.BoxGeometry(W / 2 - 0.1 - WALL, 0.17, 0.028), CREAM, [0.1 + (W / 2 - 0.1 - WALL) / 2, 0.19, 0.01])
  // the clasp
  add(slab(rounded(new THREE.Shape(), 0.2, 0.15, 0.04), 0.04, 0.01), TEAL, [0, HIGH - 0.09, D / 2 - 0.004], [Math.PI / 2, 0, 0])

  /* ---- biryani: a heap of long grains, white to saffron, with mint on top */
  add(new THREE.SphereGeometry(1, 28, 14), '#f3b73e', [-0.215, 0.13, 0], [0, 0, 0], box, 0.9).scale.set(0.28, 0.13, 0.31)
  const grain = new THREE.CapsuleGeometry(0.014, 0.05, 2, 6)
  const shades = ['#fff6dc', '#ffe08a', '#f7b733', '#ef9a2a', '#fff6dc']
  const many = 210
  shades.forEach((color, s) => {
    const heap = new THREE.InstancedMesh(grain, coat(color, 0.75), many / shades.length)
    const at = new THREE.Object3D()
    for (let i = 0; i < heap.count; i++) {
      // a sunflower spiral: even cover, no clumps
      const n = i * shades.length + s
      const r = Math.sqrt((n + 0.5) / many)
      const a = n * 2.39996
      const x = r * Math.cos(a)
      const z = r * Math.sin(a)
      at.position.set(-0.215 + x * 0.27, 0.13 + 0.135 * Math.sqrt(Math.max(0, 1 - r * r * 0.86)), z * 0.3)
      at.rotation.set(0.5 * Math.sin(n * 1.7), n * 1.31, Math.PI / 2 + 0.35 * Math.cos(n * 2.3))
      at.updateMatrix()
      heap.setMatrixAt(i, at.matrix)
    }
    box.add(heap)
  })
  const leaf = new THREE.SphereGeometry(1, 16, 10)
  for (const [x, z, turn] of [[-0.25, 0.02, 0.5], [-0.17, -0.02, -0.7], [-0.215, 0.07, 1.6]] as const) {
    add(leaf, '#4f9d4a', [x, 0.285, z], [0.15, turn, 0.2], box, 0.7).scale.set(0.065, 0.014, 0.034)
  }

  /* ---- salad at the back: cucumber slices and cherry tomatoes */
  const slice = new THREE.CylinderGeometry(0.088, 0.088, 0.03, 30)
  const heart = new THREE.CylinderGeometry(0.073, 0.073, 0.033, 30)
  for (const [x, z, lean] of [[0.2, -0.2, -0.45], [0.285, -0.18, -0.4], [0.37, -0.16, -0.35]] as const) {
    add(slice, '#3f8f45', [x, 0.235, z], [0.6, 0, lean], box, 0.6)
    add(heart, '#d5ecac', [x, 0.235, z], [0.6, 0, lean], box, 0.6)
  }
  const tomato = new THREE.SphereGeometry(0.07, 24, 18)
  for (const [x, z] of [[0.45, -0.09], [0.46, -0.24]] as const) {
    add(tomato, '#e2493b', [x, 0.22, z], [0, 0, 0], box, 0.25)
    add(leaf, '#4f9d4a', [x, 0.288, z], [0, 0.6, 0], box, 0.7).scale.set(0.034, 0.008, 0.012)
    add(leaf, '#4f9d4a', [x, 0.288, z], [0, 2.2, 0], box, 0.7).scale.set(0.034, 0.008, 0.012)
  }

  /* ---- fruit in front: two rounds of orange and some grapes */
  const round = new THREE.CylinderGeometry(0.105, 0.105, 0.035, 34)
  const pith = new THREE.CylinderGeometry(0.092, 0.092, 0.038, 34)
  const segment = new THREE.CylinderGeometry(0.082, 0.082, 0.041, 6, 1, false, 0.07, Math.PI / 3 - 0.14)
  for (const [x, z, lean] of [[0.215, 0.17, -0.3], [0.315, 0.2, -0.22]] as const) {
    const orange = new THREE.Group()
    orange.position.set(x, 0.235, z)
    orange.rotation.set(0.55, 0, lean)
    box.add(orange)
    add(round, '#f28a1d', [0, 0, 0], [0, 0, 0], orange)
    add(pith, '#fff0cf', [0, 0, 0], [0, 0, 0], orange)
    for (let k = 0; k < 6; k++) add(segment, '#ffa733', [0.008 * Math.sin((k + 0.5) * Math.PI / 3), 0, 0.008 * Math.cos((k + 0.5) * Math.PI / 3)], [0, (k * Math.PI) / 3, 0], orange, 0.35)
  }
  const grape = new THREE.SphereGeometry(0.05, 20, 14)
  for (const [x, y, z] of [[0.44, 0.19, 0.1], [0.47, 0.19, 0.2], [0.42, 0.2, 0.27], [0.45, 0.25, 0.17]] as const) add(grape, '#7b4a8f', [x, y, z], [0, 0, 0], box, 0.3)

  /* ---- the lid, hinged along the back and leaning open */
  const lid = new THREE.Group()
  lid.position.set(0, HIGH + 0.005, -D / 2 - 0.01)
  lid.rotation.x = -2.75
  box.add(lid)
  // built closed (lying forward over the box), then swung open by the hinge
  const rim = rounded(new THREE.Shape(), W, D, 0.15)
  rim.holes.push(rounded(new THREE.Path(), W - 0.07, D - 0.07, 0.12))
  add(slab(rim, 0.09), YELLOW, [0, -0.03, D / 2], [0, 0, 0], lid)
  add(slab(rounded(new THREE.Shape(), W - 0.02, D - 0.02, 0.145), 0.035), YELLOW, [0, 0.035, D / 2], [0, 0, 0], lid)
  add(slab(rounded(new THREE.Shape(), W - 0.07, D - 0.07, 0.12), 0.012, 0.003), CREAM, [0, 0.026, D / 2], [0, 0, 0], lid)
  const love = new THREE.Shape()
  love.moveTo(0, -0.13)
  love.bezierCurveTo(-0.2, 0, -0.17, 0.14, -0.08, 0.14)
  love.bezierCurveTo(-0.03, 0.14, 0, 0.11, 0, 0.07)
  love.bezierCurveTo(0, 0.11, 0.03, 0.14, 0.08, 0.14)
  love.bezierCurveTo(0.17, 0.14, 0.2, 0, 0, -0.13)
  add(new THREE.ExtrudeGeometry(love, { depth: 0.014, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 14 }), '#e8775a', [0, 0.022, D / 2 + 0.01], [Math.PI / 2, 0, 0], lid)
  for (const x of [-0.3, 0.3]) add(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 18), TEAL, [x, HIGH, -D / 2 - 0.012], [0, 0, Math.PI / 2])

  // tipped towards the visitor, so that what's inside shows
  box.rotation.x = 0.62
  const out = new THREE.Group()
  out.add(box)
  return out
}

export function disposeLunchbox(g: THREE.Object3D) {
  g.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    m.geometry.dispose()
    ;(m.material as THREE.Material).dispose()
    if ((m as THREE.InstancedMesh).isInstancedMesh) (m as THREE.InstancedMesh).dispose()
  })
}
