// The tote's physics, in its own chunk: Rapier (with its WebAssembly) is the
// heaviest part of the bag, and the speech bubble shouldn't wait for it.
import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import gsap from 'gsap'
import * as THREE from 'three'
import { bagCommands, useBagField } from './bagStore'
import { Tote, TOTE_H, type ToteRig } from './models/Tote'
import { BAG_PHOTOS, PHOTO_SHAPE, PhotoCutout } from './models/PhotoCutout'
import { glowTexture } from './textures'

// her own jhola, when there's a photo of it: a puffed-up photo, so it drops,
// bounces and squashes but doesn't open; the objects fly out of its top
const TOTE_PHOTO = BAG_PHOTOS.tote
const PHOTO_H = TOTE_H + 0.85
import { drag, type BagHandle, type Layout } from './sceneShared'

/* ------------------------------------------------------------------ the tote */

export function BagBody({
  layout,
  rig,
  handle,
  ring,
  dropping,
  reduced,
  onSettled,
  onReady,
}: {
  layout: Layout
  rig: ToteRig
  handle: React.RefObject<BagHandle | null>
  ring: React.RefObject<THREE.Group | null>
  dropping: boolean
  reduced: boolean
  onSettled: () => void
  onReady: () => void
}) {
  const body = useRef<RapierRigidBody>(null)
  const turn = useRef<THREE.Group>(null)
  const face = useRef<THREE.Group>(null)
  const squash = useRef<THREE.Group>(null)
  const stretch = useRef<THREE.Group>(null)
  const st = useRef({ landed: 0, still: 0, lastVy: 0, done: false, t: 0 })
  const stage = useBagField('stage')

  useEffect(() => {
    handle.current = {
      face: face.current!,
      squash: squash.current!,
      yaw: () => {
        const q = body.current?.rotation()
        if (!q) return 0
        return new THREE.Euler().setFromQuaternion(new THREE.Quaternion(q.x, q.y, q.z, q.w), 'YXZ').y
      },
    }
    onReady()
  }, [handle, onReady])

  // waiting above the frame for its cue (the layout can change before then);
  // with reduced motion it simply waits, hidden, on the floor
  useEffect(() => {
    if (!dropping && !st.current.done && !reduced) body.current?.setTranslation({ x: 0, y: layout.dropY, z: 0 }, false)
  }, [layout.dropY, dropping, reduced])

  const impact = useCallback(
    (speed: number) => {
      const amt = Math.min(0.2, speed * 0.022)
      rig.wobble = Math.min(1, rig.wobble + speed * 0.09)
      rig.kick += speed * 0.7
      const s = squash.current!
      gsap
        .timeline({ overwrite: true })
        .to(s.scale, { x: 1 + amt * 0.7, y: 1 - amt, z: 1 + amt * 0.7, duration: 0.07, ease: 'power2.out' })
        .to(s.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.35)' })
    },
    [rig],
  )

  // a photo has no depth for the contact shadows to see, so it gets a soft
  // blob on the floor that tightens as it lands
  const blob = useRef<THREE.Mesh>(null)
  const blobTex = useMemo(() => (TOTE_PHOTO ? glowTexture('13,79,76') : null), [])
  useEffect(() => () => blobTex?.dispose(), [blobTex])

  useFrame((_, dt) => {
    if (turn.current && ring.current) turn.current.rotation.y = ring.current.rotation.y
    if (blob.current && body.current) {
      const y = body.current.translation().y
      const near = Math.max(0, 1 - y / 4)
      blob.current.scale.setScalar(0.6 + near * 0.4)
      ;(blob.current.material as THREE.MeshBasicMaterial).opacity = dropping ? near * 0.5 : 0
    }
    const b = body.current
    const s = st.current
    if (!b || s.done || !dropping || reduced) return
    s.t += dt
    const v = b.linvel()
    // a falling bag stretches a little along its fall
    const sp = Math.abs(v.y)
    const k = Math.min(0.1, sp * 0.009)
    stretch.current!.scale.set(1 - k * 0.5, 1 + k, 1 - k * 0.5)
    if (s.landed > 0) s.still = Math.hypot(v.x, v.y, v.z) < 0.06 ? s.still + dt : 0
    s.lastVy = v.y
    if ((s.landed && (s.still > 0.22 || b.isSleeping())) || s.t > 5) {
      s.done = true
      stretch.current!.scale.set(1, 1, 1)
      onSettled()
    }
  })

  const clickable = stage === 'packed'
  return (
    <>
    {blobTex && (
      <mesh ref={blob} rotation-x={-Math.PI / 2} position={[0, 0.004, 0]}>
        <planeGeometry args={[2.6, 0.9]} />
        <meshBasicMaterial map={blobTex} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    )}
    <RigidBody
      ref={body}
      position={[0, reduced ? 0 : layout.dropY, 0]}
      rotation={[0, reduced ? 0 : -0.7, 0]}
      linearVelocity={[0, -1.5, 0]}
      angularVelocity={[0, 1.5, 0]}
      enabledRotations={[false, true, false]}
      angularDamping={2}
      colliders={false}
      onCollisionEnter={() => {
        const speed = Math.abs(st.current.lastVy)
        st.current.landed++
        if (speed > 0.5) impact(speed)
      }}
    >
      <CuboidCollider args={[0.82, TOTE_H / 2, 0.3]} position={[0, TOTE_H / 2, 0]} restitution={0.42} friction={0.9} />
      <group
        ref={turn}
        visible={dropping}
        userData={{ shown: dropping }}
        onPointerOver={(e) => {
          if (!clickable) return
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          if (clickable) document.body.style.cursor = ''
        }}
        onClick={(e) => {
          if (!clickable || drag.moved) return
          e.stopPropagation()
          document.body.style.cursor = ''
          bagCommands.send('unpack')
        }}
      >
        <group ref={face}>
          <group ref={squash}>
            <group ref={stretch}>
              {TOTE_PHOTO ? (
                <Suspense fallback={null}>
                  <group position={[0, PHOTO_H / 2, 0]}>
                    <PhotoCutout photo={TOTE_PHOTO} height={PHOTO_H} shape={PHOTO_SHAPE.tote} />
                  </group>
                </Suspense>
              ) : (
                <Tote rig={rig} />
              )}
            </group>
          </group>
        </group>
      </group>
    </RigidBody>
    </>
  )
}

export default function BagPhysics(props: Parameters<typeof BagBody>[0] & { running: boolean }) {
  const { running, ...rest } = props
  return (
    <Physics gravity={[0, -13, 0]} paused={!running} timeStep={1 / 60}>
      <BagBody {...rest} />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[20, 0.5, 20]} position={[0, -0.5, 0]} restitution={0.42} friction={1} />
      </RigidBody>
    </Physics>
  )
}
