// The room around the ring, in Ankita's aqua and lemon: an animated sky dome
// (cream to aqua, a lemon sun, slow drifting brush-like clouds), a glossy aqua
// floor that mirrors the cards, a lemon base ring and a soft pool of the
// featured project's accent under the front card.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { heroStore } from '../store'

export const SKY_TOP = '#fbf7ea'
export const SKY_HORIZON = '#d6efeb'
export const FLOOR = '#bfe6e0'

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`

const skyFragment = /* glsl */ `
  uniform float uTime; uniform vec3 uAccent; uniform vec3 uTop; uniform vec3 uHorizon; uniform float uBuild;
  varying vec3 vDir;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
  void main() {
    float y = vDir.y;
    vec3 col = mix(uHorizon, uTop, smoothstep(-0.05, 0.55, y));
    // drifting aqua brush clouds, streaked sideways like the mood board's swipes
    vec2 q = vec2(atan(vDir.x, vDir.z) * 2.2, y * 7.0);
    float c = fbm(q * vec2(1.0, 2.6) + vec2(uTime * 0.03, 0.0));
    float band = smoothstep(0.52, 0.78, c) * smoothstep(-0.05, 0.25, y) * (1.0 - smoothstep(0.35, 0.7, y));
    col = mix(col, vec3(0.56, 0.84, 0.81), band * 0.55);
    // lemon sun behind the ring, breathing a little
    float sun = exp(-pow(length(vec2(vDir.x * 1.4, y - 0.18)), 2.0) * 9.0);
    // mixed, not added: added light clips to white and blooms
    col = mix(col, vec3(0.98, 0.87, 0.36), sun * (0.5 + 0.06 * sin(uTime * 0.7)));
    // the featured project's accent washes the horizon
    col = mix(col, uAccent, 0.12 * exp(-abs(y - 0.05) * 9.0) * uBuild);
    gl_FragColor = vec4(col, 1.0);
  }`

export function Room({ radius, floorY, reflections }: { radius: number; floorY: number; reflections: boolean }) {
  const ringMat = useRef<THREE.MeshBasicMaterial>(null!)
  const poolMat = useRef<THREE.MeshBasicMaterial>(null!)
  const sky = useMemo(
    () => ({
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color() },
      uTop: { value: new THREE.Color(SKY_TOP) },
      uHorizon: { value: new THREE.Color(SKY_HORIZON) },
      uBuild: { value: 0 },
    }),
    [],
  )
  const poolTex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame((state) => {
    sky.uTime.value = state.clock.elapsedTime
    sky.uAccent.value.copy(heroStore.accent)
    sky.uBuild.value = heroStore.build
    ringMat.current.color.set('#f5c518').lerp(heroStore.accent, 0.35).multiplyScalar(1.15)
    poolMat.current.color.copy(heroStore.accent)
    poolMat.current.opacity = 0.35 * heroStore.build
  })

  return (
    <group>
      {/* sky dome */}
      <mesh scale={70}>
        <sphereGeometry args={[1, 48, 24]} />
        <shaderMaterial side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} uniforms={sky} vertexShader={skyVertex} fragmentShader={skyFragment} />
      </mesh>

      {/* glossy aqua floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY, -radius]}>
        <planeGeometry args={[radius * 8, radius * 8]} />
        {reflections ? (
          <MeshReflectorMaterial
            resolution={512}
            blur={[240, 70]}
            mixBlur={0.8}
            mixStrength={2.2}
            mixContrast={1}
            roughness={0.65}
            depthScale={0.6}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={FLOOR}
            metalness={0.25}
          />
        ) : (
          <meshStandardMaterial color={FLOOR} roughness={0.5} metalness={0.1} />
        )}
      </mesh>

      {/* accent pool of light under the front card */}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY + 0.004, 0]}>
        <planeGeometry args={[6, 2.4]} />
        <meshBasicMaterial ref={poolMat} map={poolTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* lemon base ring, just outside the cards */}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY + 0.01, -radius]}>
        <ringGeometry args={[radius + 0.35, radius + 0.4, 256]} />
        <meshBasicMaterial ref={ringMat} toneMapped={false} />
      </mesh>
    </group>
  )
}
