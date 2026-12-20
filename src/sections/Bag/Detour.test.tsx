// "A little detour" as a visitor meets it, from the click on Ankita's sticker to
// everything being out of the bag: the real section, scene, physics and timelines, with
// only the drawing itself left out.
import { useEffect, useRef, type ReactNode } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { advance, createRoot, extend } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { askForBag, bag, bagCommands } from './bagStore'
import { InMyBag } from './InMyBag'

/** How the 3D half of the section arrives. */
const scene = vi.hoisted(() => ({ arrive: () => {}, gate: Promise.resolve(), breaks: false }))

vi.mock('./BagScene', async (original) => {
  const { default: Real } = await original<typeof import('./BagScene')>()
  const { use } = await import('react')
  function Late(props: Parameters<typeof Real>[0]) {
    use(scene.gate)
    if (scene.breaks) throw new Error('no 3D today')
    return <Real {...props} />
  }
  return { default: Late }
})
vi.mock('@react-three/fiber', async (original) => ({ ...(await original<typeof import('@react-three/fiber')>()), Canvas: ({ children }: { children: ReactNode }) => <StandIn>{children}</StandIn> }))
vi.mock('@react-three/drei', () => ({
  ContactShadows: () => null, Environment: () => null, Lightformer: () => null, PerformanceMonitor: () => null,
  Float: ({ children }: { children: ReactNode }) => <group>{children}</group>,
}))
vi.mock('./models/objects', () => ({ Fit: ({ children }: { children: ReactNode }) => <group>{children}</group>, MODELS: new Proxy({}, { get: () => () => null }) }))
vi.mock('./models/PhotoCutout', () => ({ BAG_PHOTOS: { tote: { src: '', w: 8, h: 10 } }, PHOTO_SHAPE: {}, CUTOUT_LAYER: 1, PhotoCutout: () => null }))
vi.mock('./textures', async () => {
  const { Texture } = await import('three')
  return { glowTexture: () => new Texture(), rng: () => () => 0.5 }
})
vi.mock('gsap/SplitText', () => ({ SplitText: { create: () => ({ chars: [], revert() {} }) } }))
vi.mock('../../hooks/useDeviceCapabilities', () => ({ useDeviceCapabilities: () => ({ webgl: true, reducedMotion: false, lowPower: false, finePointer: true, slowNetwork: false }) }))

extend(THREE as never)

/** A canvas whose frames are counted by hand and drawn by nobody. */
function StandIn({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const root = useRef<ReturnType<typeof createRoot>>(null)
  useEffect(() => {
    void (async () => {
      if (!root.current) {
        const el = canvas.current!
        const gl = { domElement: el, render() {}, setSize() {}, setPixelRatio() {}, compileAsync: async () => {}, shadowMap: {}, xr: { addEventListener() {}, removeEventListener() {} }, dispose() {} }
        root.current = createRoot(el)
        await root.current.configure({ gl: gl as never, frameloop: 'never', size: { width: 1440, height: 900, top: 0, left: 0 }, dpr: 1 })
      }
      root.current.render(children)
    })()
  })
  useEffect(() => () => void root.current?.unmount(), [])
  return <canvas ref={canvas} />
}

class Seen {
  tell: (entries: object[]) => void
  constructor(tell: (entries: object[]) => void) {
    this.tell = tell
  }
  observe(target: Element) {
    this.tell([{ isIntersecting: true, intersectionRatio: 1, target }])
  }
  unobserve() {}
  disconnect() {}
}

let clock = 0
let frames = 0
beforeEach(() => {
  // the section is on screen from the start, at the size of a laptop
  vi.stubGlobal('IntersectionObserver', Seen)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1440)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(900)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  bag.set({ stage: 'hidden', focused: null, hovered: null })
  bagCommands.forget()
  scene.breaks = false
  scene.gate = new Promise((r) => (scene.arrive = r))
  gsap.globalTimeline.timeScale(12)
  // frames keep coming while React works, as they do in a browser: so no act() around anything
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false
  frames = window.setInterval(() => void advance((clock += 1 / 30)), 4)
})
afterEach(() => {
  window.clearInterval(frames)
  gsap.globalTimeline.timeScale(1)
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const click = () => fireEvent.click(screen.getByRole('button', { name: /Open her bag/ }))
/** Everything is out, and each of them can be picked. */
async function opened() {
  await waitFor(() => expect(bag.get().stage).toBe('settled'), { timeout: 12000 })
  expect(await screen.findByText(/Please explore\./)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /^Jar of letters/ })).toBeEnabled()
  fireEvent.click(await screen.findByRole('button', { name: 'Camera' }))
  expect(bag.get().focused).toBe('camera')
}

it('opens on a click', async () => {
  render(<InMyBag />)
  scene.arrive()
  await wait(900)
  expect(bag.get().stage).toBe('idle')
  click()
  await opened()
}, 20000)

it('keeps a click made before the 3D scene has loaded, and says it is on its way', async () => {
  render(<InMyBag />)
  click()
  await wait(500)
  expect(bag.get().stage).toBe('idle')
  expect(screen.getByText('unpacking…')).toBeInTheDocument()
  scene.arrive()
  await opened()
}, 20000)

it('unpacks by itself for a visitor sent here by the Playground', async () => {
  render(<InMyBag />)
  askForBag()
  await wait(300)
  expect(bag.get().stage).toBe('idle')
  scene.arrive()
  await opened()
}, 20000)

it.each(['before', 'after'])('opens without 3D when the scene breaks %s the click', async (when) => {
  scene.breaks = true
  render(<InMyBag />)
  if (when === 'after') click()
  await wait(400)
  scene.arrive()
  await wait(400)
  if (when === 'before') click()
  await opened()
  expect(screen.queryByRole('button', { name: 'Pack my bag again' })).toBeNull()
}, 20000)

it('opens without 3D when the scene never comes', async () => {
  // twelve seconds of patience, told in half a one
  const later = window.setTimeout
  vi.spyOn(window, 'setTimeout').mockImplementation(((run: () => void, ms?: number) => later(run, ms === 12000 ? 500 : ms)) as never)
  render(<InMyBag />)
  click()
  await wait(400)
  expect(bag.get().stage).toBe('idle')
  expect(screen.getByText('unpacking…')).toBeInTheDocument()
  await opened()
}, 20000)
