// Camera rig + ring + room + post. The camera stands in front of the ring and
// looks at the front card; the ring curves away from it on both sides.
import { useLayoutEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing'
import { easing } from 'maath'
import * as THREE from 'three'
import type { HeroProject } from '../types'
import { Ring, ringRadius, type RingConfig } from './Ring'
import { Room } from './Room'

export function Scene({
  projects,
  config,
  quality,
}: {
  projects: HeroProject[]
  config: RingConfig
  quality: 'high' | 'low'
}) {
  const radius = ringRadius(config)
  const floorY = -config.cardSize[1] / 2 - 0.12
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const aspect = useThree((s) => s.size.width / s.size.height)

  // On tall (portrait) screens step back and widen the lens so the curve
  // still reads instead of one card filling the screen.
  const portrait = aspect < 1
  const camZ = radius * config.cameraDistance * (portrait ? 1.5 : 1)
  const fov = config.fov * (portrait ? 1.3 : 1)
  const camY = 0.3
  const look = useMemo(() => new THREE.Vector3(0, -0.2, -radius * 0.25), [radius])

  useLayoutEffect(() => {
    camera.fov = fov
    camera.position.set(0, camY, camZ)
    camera.lookAt(look)
    camera.updateProjectionMatrix()
  }, [camera, fov, camZ, look])

  // Subtle pointer parallax: the room breathes with the mouse.
  const target = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, delta) => {
    easing.damp3(camera.position, [state.pointer.x * 0.3, camY + state.pointer.y * 0.15, camZ], 0.6, delta)
    target.set(look.x + state.pointer.x * 0.4, look.y + state.pointer.y * 0.2, look.z)
    camera.lookAt(target)
  })

  return (
    <>
      <color attach="background" args={['#030306']} />
      <fog attach="fog" args={['#030306', camZ, camZ + radius * 2.2]} />
      <Ring projects={projects} config={config} />
      <Room radius={radius} floorY={floorY} reflections={quality === 'high'} />
      <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={quality === 'high' ? 1.1 : 0.7} radius={0.75} />
        <Vignette darkness={0.65} offset={0.25} />
        <Noise opacity={0.035} />
      </EffectComposer>
    </>
  )
}
