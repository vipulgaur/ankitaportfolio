// Camera rig + ring + room + floating objects + post. The camera stands a
// little above the ring so its top edge reads as an arc. As the section
// arrives it cranes down from high and wide into place while the cards land;
// while the ring turns it banks slightly with the speed, and it breathes with
// the pointer.
import { useLayoutEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing'
import { easing } from 'maath'
import * as THREE from 'three'
import type { HeroProject } from '../types'
import { heroStore } from '../store'
import { FEATURED, STEP_OUT, Ring, ringRadius, type RingConfig } from './Ring'
import { Room, SKY_HORIZON } from './Room'
import { Floaters } from './Floaters'

/** Page colour behind the canvas, matching the sky's horizon. */
export const ROOM = SKY_HORIZON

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
  const floorY = -config.cardSize[1] / 2 - 0.3
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const aspect = useThree((s) => s.size.width / s.size.height)

  // Portrait screens: a wider lens, as near as the featured card fits.
  // It may take three quarters of the width, and half of the height.
  const portrait = aspect < 1
  const fov = config.fov * (portrait ? 1.3 : 1)
  const tall = 2 * Math.tan((fov * Math.PI) / 360)
  const camZ = portrait
    ? Math.max((config.cardSize[0] * FEATURED) / (0.74 * tall * aspect), (config.cardSize[1] * FEATURED) / (0.5 * tall)) + STEP_OUT
    : radius * config.cameraDistance
  const camY = portrait ? 1.9 : 1.55
  const look = useMemo(() => new THREE.Vector3(0, -0.35, -radius * 0.3), [radius])

  // the crane: where the shot starts before the ring has assembled
  const craneFrom = useMemo(() => new THREE.Vector3(0, camY + 4.5, camZ + 5), [camY, camZ])
  const camTo = useMemo(() => new THREE.Vector3(), [])
  const lookTo = useMemo(() => new THREE.Vector3(), [])
  const lookNow = useMemo(() => look.clone(), [look])

  useLayoutEffect(() => {
    camera.fov = fov
    camera.position.copy(craneFrom)
    camera.lookAt(look)
    camera.updateProjectionMatrix()
  }, [camera, fov, craneFrom, look])

  useFrame((state, delta) => {
    const b = heroStore.build
    const e = b * b * (3 - 2 * b)
    camTo.set(state.pointer.x * 0.35, camY + state.pointer.y * 0.18, camZ).lerp(craneFrom, 1 - e)
    easing.damp3(camera.position, camTo, 0.5, delta)
    lookTo.set(look.x + state.pointer.x * 0.4, look.y + state.pointer.y * 0.2 - (1 - e) * 1.2, look.z)
    easing.damp3(lookNow, lookTo, 0.4, delta)
    camera.lookAt(lookNow)
    // bank into the turn
    camera.rotateZ(-heroStore.velocity * 0.035)
  })

  return (
    <>
      <color attach="background" args={[ROOM]} />
      <fog attach="fog" args={[ROOM, camZ + radius * 0.6, camZ + radius * 2.6]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 8, 6]} intensity={1.2} color="#fff6d6" />
      <Room radius={radius} floorY={floorY} reflections={quality === 'high'} />
      <Ring projects={projects} config={config} floorY={floorY} />
      <Floaters radius={radius} count={quality === 'high' ? 18 : 10} />
      {/* the rails are only a few pixels wide: they need real antialiasing */}
      <EffectComposer multisampling={quality === 'high' ? 4 : 2}>
        <Bloom mipmapBlur luminanceThreshold={1.02} luminanceSmoothing={0.05} intensity={quality === 'high' ? 0.35 : 0.2} radius={0.6} />
        <Vignette darkness={0.28} offset={0.35} />
        <Noise opacity={0.028} />
      </EffectComposer>
    </>
  )
}
