// The space around the ring: mirror floor, glowing base ring, ceiling light
// lines and a soft top beam. Everything that glows reads the shared accent.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { heroStore } from '../store'

export function Room({ radius, floorY, reflections }: { radius: number; floorY: number; reflections: boolean }) {
  const ringMat = useRef<THREE.MeshBasicMaterial>(null!)
  const beamMat = useRef<THREE.ShaderMaterial>(null!)

  const beamUniforms = useMemo(() => ({ uColor: { value: new THREE.Color() } }), [])

  useFrame(() => {
    // HDR (>1) so Bloom turns these into neon.
    ringMat.current.color.copy(heroStore.accent).multiplyScalar(2.6)
    beamUniforms.uColor.value.copy(heroStore.accent).lerp(new THREE.Color('#ffffff'), 0.5)
  })

  const ceiling = floorY + 6
  const lines = useMemo(
    () =>
      [-1, 1].flatMap((s) => [
        [new THREE.Vector3(s * 0.6, ceiling, -radius * 2.2), new THREE.Vector3(s * radius * 1.4, ceiling, radius)],
        [new THREE.Vector3(s * 0.6, ceiling, -radius * 2.2), new THREE.Vector3(s * radius * 0.7, ceiling + 2, radius * 1.2)],
      ]),
    [radius, ceiling],
  )

  return (
    <group>
      {/* Mirror floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY, -radius]}>
        <planeGeometry args={[radius * 6, radius * 6]} />
        {reflections ? (
          <MeshReflectorMaterial
            resolution={1024}
            blur={[400, 120]}
            mixBlur={1}
            mixStrength={18}
            mixContrast={1}
            roughness={0.9}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#07070a"
            metalness={0.6}
          />
        ) : (
          <meshStandardMaterial color="#07070a" roughness={0.6} metalness={0.4} />
        )}
      </mesh>

      {/* Glowing ring at the card base */}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY + 0.01, -radius]}>
        <ringGeometry args={[radius - 0.02, radius + 0.02, 256]} />
        <meshBasicMaterial ref={ringMat} toneMapped={false} />
      </mesh>

      {/* Ceiling light lines converging to the back */}
      {lines.map((pts, i) => (
        <Line key={i} points={pts} color="#2a2340" lineWidth={1} transparent opacity={0.7} />
      ))}

      {/* Soft vertical beam from above */}
      <mesh position={[0, floorY + 5, -radius * 0.9]}>
        <planeGeometry args={[0.9, 9]} />
        <shaderMaterial
          ref={beamMat}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={beamUniforms}
          vertexShader={/* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
          fragmentShader={/* glsl */ `
            uniform vec3 uColor; varying vec2 vUv;
            void main(){
              float x = 1.0 - abs(vUv.x - 0.5) * 2.0;
              float a = pow(x, 3.0) * smoothstep(0.0, 1.0, vUv.y) * 0.22;
              gl_FragColor = vec4(uColor, a);
            }`}
        />
      </mesh>
    </group>
  )
}
