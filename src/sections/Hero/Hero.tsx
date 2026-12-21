// Hero: "The world inside my bag". The site opens here.
//
// A 10 s video of Ankita searching her tote in her room drives the page. Three
// throws, three reveals: the yellow book throws her name, the tripod throws the
// sunflowers, the laptop opens into her portfolio. One paused GSAP master timeline is laid out
// on the measured cue times (heroCues.ts) and driven by the video's own clock
// (useVideoTimeline), so the overlays can't drift from the picture.
//
// Depth, back to front, all in one 1920x1080 stage that is scaled as a whole
// to the rendered video box (heroCoordinates.ts):
//   video base > rear layer (name, back flowers) > video foreground cut-out
//   (Ankita, tote, landed laptop) > front layer (front flowers, doodles,
//   particles, laptop glow, live laptop screen)
// After the story ends (or is skipped), scrolling breathes the name, sends the
// flowers into depth and dives the camera into the laptop, which becomes
// Ankita Desktop, the next section.
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useGSAP } from '@gsap/react'
import { useExperience } from '../../experience/ExperienceProvider'
import { bindMedia } from '../../experience/audio'
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities'
import { useVideoTimeline } from '../../hooks/useVideoTimeline'
import { quadToMatrix3d } from '../../lib/perspectiveMapping'
import { layoutTop, smoothScrollTo } from '../../lib/useSmoothScroll'
import { whenIdle } from '../../lib/whenIdle'
import { DesktopPreview } from '../Desktop/DesktopPreview'
import { PROFILE } from '../Desktop/desktopApps'
import { HERO_CUES, VIDEO } from './heroCues'
import {
  BOOK_PATH,
  FINAL_SCREEN,
  LAPTOP_PATH,
  STAGE_H,
  STAGE_W,
  fitStage,
  mixQuad,
  pathAt,
  quadCenter,
  screenQuadAt,
  TRIPOD_PATH,
  type Point,
  type ScreenQuad,
} from './heroCoordinates'
import { FLOWERS, DOT_LAUNCH } from './flowers'
import { HeroDoodles } from './HeroDoodles'
import { HeroFlowers } from './HeroFlowers'
import { SpeechBubble, TypedLine, animateLaptopNote, typist } from './HeroLines'
import { HeroTypography, NAME_LETTER_COUNT, NAME_SOFT, NAME_WGHT, nameAxes } from './HeroTypography'
import { STAGE_BACKDROP, STAGE_BACKDROP_STACKED, VideoBase, VideoForeground, type ForegroundHandle, type FrostHandle } from './VideoStage'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, useGSAP)

/** Scroll-timeline time by which the name and flower layers have faded out. */
const SCATTER_END = 0.42

const HeroScene3D = lazy(() => import('./HeroScene3D'))

/** Scroll-timeline time at which the laptop screen has become the whole window. */
const LANDED = 0.96
/** Back up to here (about 90px of scroll above the desktop), the folders go back to
 *  grey: the real desktop has been left, and the laptop's picture of it can't be
 *  clicked. (Waiting until the screen visibly shrinks would be wrong: it fills the
 *  window for the first ~270px back.) The gap up to landing is a buffer, so a small
 *  wobble at the edge changes nothing. */
const LEAVING = 0.95
/** Where the three dots by "Hold on…" light up, one by one, as the zoom closes in. */
const NEAR = [0.62, 0.78, 0.9]

/** The screen's bounding rectangle (what the dive aims at). */
const SCREEN_BOX = (() => {
  const xs = [FINAL_SCREEN.topLeft.x, FINAL_SCREEN.topRight.x, FINAL_SCREEN.bottomRight.x, FINAL_SCREEN.bottomLeft.x]
  const ys = [FINAL_SCREEN.topLeft.y, FINAL_SCREEN.topRight.y, FINAL_SCREEN.bottomRight.y, FINAL_SCREEN.bottomLeft.y]
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return { w: r - l, h: b - t, center: quadCenter(rectQuad(l, t, r, b)) }
})()

function rectQuad(l: number, t: number, r: number, b: number): ScreenQuad {
  return { topLeft: { x: l, y: t }, topRight: { x: r, y: t }, bottomRight: { x: r, y: b }, bottomLeft: { x: l, y: b } }
}

/** Height over width of a quad. */
const quadRatio = (q: ScreenQuad) =>
  (q.bottomLeft.y + q.bottomRight.y - q.topLeft.y - q.topRight.y) / (q.topRight.x + q.bottomRight.x - q.topLeft.x - q.bottomLeft.x)

/** Must match the `wide` variant in index.css. */
const WIDE_QUERY = '(min-width: 768px) and (min-aspect-ratio: 6/5)'

type Fit = ReturnType<typeof fitStage> & { frameX: number; frameY: number; vw: number; vh: number; narrow: boolean }

/** Measure the area the stage fits into and the fit of the video inside it (fills wide screens). */
function useStageFit(frameRef: React.RefObject<HTMLDivElement | null>) {
  const [fit, setFit] = useState<Fit | null>(null)
  useLayoutEffect(() => {
    const el = frameRef.current
    if (!el) return
    const measure = () => {
      const narrow = !window.matchMedia(WIDE_QUERY).matches
      const portrait = narrow && window.matchMedia('(max-aspect-ratio: 1/1)').matches
      const f = fitStage(el.clientWidth, el.clientHeight, !narrow, portrait)
      setFit({
        ...f,
        frameX: el.offsetLeft,
        frameY: el.offsetTop,
        vw: el.parentElement!.clientWidth,
        vh: el.parentElement!.clientHeight,
        narrow,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    ro.observe(el.parentElement!)
    return () => ro.disconnect()
  }, [frameRef])
  return fit
}

/** Offset of an element's centre inside the stage, in stage px (ignores transforms). */
function stageOffset(el: HTMLElement, stage: HTMLElement) {
  let x = 0
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== stage) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 }
}

/**
 * One depth layer of the 1920x1080 stage, fitted into the frame like the
 * others, so they line up exactly. [data-zoom] is what the scroll dive scales;
 * [data-scatter] layers fade out early in the dive.
 */
function StageLayer({
  fit,
  frameRef,
  stageRef,
  scatter = false,
  children,
}: {
  fit: Fit | null
  frameRef?: React.Ref<HTMLDivElement>
  stageRef?: React.Ref<HTMLDivElement>
  scatter?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      data-zoom
      data-scatter={scatter || undefined}
      data-dive-far={scatter || undefined}
      className="pointer-events-none absolute inset-0"
    >
      {/* the area the 16:9 stage is fitted into */}
      <div ref={frameRef} className="absolute inset-x-0 top-[12svh] aspect-video max-h-[50svh] portrait:aspect-auto portrait:h-[min(50svh,calc(100vw*0.82))] wide:inset-0 wide:aspect-auto wide:max-h-none">
        {fit && (
          <div className="absolute" style={{ left: fit.left, top: fit.top, width: fit.width, height: fit.height }}>
            <div
              ref={stageRef}
              data-stage
              className="absolute left-0 top-0 origin-top-left"
              style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${fit.scale})` }}
            >
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function Hero() {
  const caps = useDeviceCapabilities()
  const exp = useExperience()
  const root = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fgRef = useRef<ForegroundHandle>(null)
  const frostRef = useRef<FrostHandle>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const unwarpRef = useRef(0)
  /** The laptop screen covers the whole window. */
  const coveredRef = useRef(false)
  /** The real desktop has taken the screen's place, and hasn't been left for the laptop since. */
  const landedRef = useRef(false)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const [fontsReady, setFontsReady] = useState(false)
  const [built, setBuilt] = useState(false)
  const [staticMode, setStaticMode] = useState(caps.reducedMotion)
  const [inView, setInView] = useState(true)
  /** Deep in the scroll dive: the particles have faded out, so stop rendering them. */
  const [diving, setDiving] = useState(false)
  const fit = useStageFit(frameRef)
  const fitRef = useRef(fit)
  useLayoutEffect(() => {
    fitRef.current = fit
  })

  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true))
  }, [])

  // The dive's zoom target is read from the fit. ScrollTrigger refreshes on window
  // resize before React has the new fit, so refresh again once it has settled,
  // or the first dive after a resize aims at the old screen position.
  const fitKey = fit ? `${fit.vw}x${fit.vh}@${fit.scale}` : ''
  useEffect(() => {
    if (!fitKey) return
    const t = setTimeout(() => ScrollTrigger.refresh(), 150)
    return () => clearTimeout(t)
  }, [fitKey])

  // ---- the live laptop screen follows the tracked screen corners ----------
  // and, in the dive, opens out until its corners are exactly the window's. It
  // sits outside the zoomed stage, placed in window px: blending from where the
  // glass is on screen right now to the window never leaves a gap inside the
  // glass, and once landed it has no transform left, so it is drawn exactly like
  // the real desktop that takes its place.
  const updateScreen = useCallback((t: number) => {
    const el = screenRef.current
    const f = fitRef.current
    const zoom = stageRef.current?.closest<HTMLElement>('[data-zoom]')
    if (!el || !f || !zoom) return
    const k = unwarpRef.current
    const m = new DOMMatrixReadOnly(zoom.style.transform)
    const place = (p: Point): Point => ({
      x: m.e + m.a * (f.frameX + f.left + p.x * f.scale),
      y: m.f + m.a * (f.frameY + f.top + p.y * f.scale),
    })
    const onGlass = ({ topLeft, topRight, bottomRight, bottomLeft }: ScreenQuad): ScreenQuad => ({
      topLeft: place(topLeft),
      topRight: place(topRight),
      bottomRight: place(bottomRight),
      bottomLeft: place(bottomLeft),
    })
    const [w, h] = [f.vw, window.innerHeight]
    const view = rectQuad(0, 0, w, h)
    const landed = k > 0.9999
    const quad = landed ? view : mixQuad(onGlass(screenQuadAt(Math.max(t, HERO_CUES.desktopReveal))), view, k)
    coveredRef.current =
      k > 0 &&
      Math.max(quad.topLeft.x, quad.bottomLeft.x) <= 0.5 &&
      Math.min(quad.topRight.x, quad.bottomRight.x) >= w - 0.5 &&
      Math.max(quad.topLeft.y, quad.topRight.y) <= 0.5 &&
      Math.min(quad.bottomLeft.y, quad.bottomRight.y) >= h - 0.5
    // laid out as wide as the window; only the height follows the shape of the
    // screen, so nothing is stretched and the headline and folders stay put
    const boxH = landed ? h : w * quadRatio(k > 0 ? mixQuad(onGlass(FINAL_SCREEN), view, k) : FINAL_SCREEN)
    el.style.width = `${w}px`
    el.style.height = `${boxH}px`
    el.style.borderRadius = landed ? '' : `${((1 - k) * w) / 128}px`
    el.style.transform = landed ? 'none' : quadToMatrix3d(w, boxH, quad)
  }, [])

  const onFrame = useCallback(
    (t: number) => {
      fgRef.current?.draw()
      frostRef.current?.draw()
      updateScreen(t)
    },
    [updateScreen],
  )

  const { phase, timeRef, skip, replay, videoFailed } = useVideoTimeline({
    videoRef,
    timelineRef: tlRef,
    onFrame,
    enabled: built,
    startFinished: caps.reducedMotion || caps.slowNetwork || exp.heroStartFinished,
  })

  // her film plays silently
  useEffect(() => bindMedia(videoRef.current), [])

  // a new window size changes the screen's layout, not only its place
  useLayoutEffect(() => {
    if (fit) updateScreen(timeRef.current)
  }, [fit, updateScreen, timeRef])

  // tell the story controller when her film has played out
  const { setPhase: setExperiencePhase } = exp
  useEffect(() => {
    if (phase === 'ready') setExperiencePhase('hero-ready')
  }, [phase, setExperiencePhase])
  const phaseRef = useRef(phase)
  const leftTopRef = useRef(false)
  useLayoutEffect(() => {
    phaseRef.current = phase
  })
  const showStatic = staticMode || videoFailed
  const ready = phase === 'ready'
  // Until the timeline has placed the overlays at the video's time, keep them
  // hidden: otherwise the name, flowers and intro text show in their final
  // place, vanish when the timeline is built, then come back (a visible flicker).
  const overlaysVisible = phase !== 'loading' || caps.reducedMotion
  const overlayStyle: React.CSSProperties | undefined = overlaysVisible ? undefined : { visibility: 'hidden' }
  // the stage layers fade up the first time instead of popping in
  const layerStyle: React.CSSProperties = { opacity: overlaysVisible ? 1 : 0, transition: 'opacity 0.5s ease-out' }
  const animated = !caps.reducedMotion
  // The sparkles' code (three.js) is the heaviest thing in the hero. It is fetched
  // once the film is playing and the browser has a quiet moment, so the film and the
  // page come first; the first sparkles are only due as the book flies (~3 s in).
  // Never on a data-saving or slow connection: they are decoration.
  const [sparklesWanted, setSparklesWanted] = useState(false)
  const filmStarted = phase !== 'loading'
  useEffect(() => {
    if (!animated || !filmStarted || sparklesWanted || caps.slowNetwork) return
    return whenIdle(() => setSparklesWanted(true), 800)
  }, [animated, filmStarted, sparklesWanted, caps.slowNetwork])

  // ---- master timeline: laid out in media seconds, driven by the video ----
  useGSAP(
    () => {
      if (!fontsReady || !stageRef.current) return
      const stage = stageRef.current
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })

      // ACT I: her one line types itself out by the bag
      const line = typist(q('[data-typed]')[0])
      tl.fromTo(line, { n: 0 }, { n: line.end, duration: line.end * 0.052, ease: 'none' }, HERO_CUES.introNote)
      // she says what she is looking for, until the laptop is out of her hands
      animateLaptopNote(tl, q('[data-laptop-note]'))

      // ACT II: letters peel off the book's arc and roll into place
      q('[data-letter]').forEach((el, i) => {
        const at = HERO_CUES.nameThrow + 0.03 + i * 0.05
        const o = pathAt(BOOK_PATH, Math.min(at, 3.42))
        const c = stageOffset(el as HTMLElement, stage)
        tl.from(
          el,
          {
            x: o.x - c.x,
            y: o.y - c.y,
            rotation: -220 + i * 30,
            rotationX: -70,
            transformPerspective: 900,
            scale: 0.12,
            opacity: 0,
            duration: 0.85,
            ease: 'back.out(1.7)',
            // once landed, drop the 3D transform: it made every letter its own GPU layer
            clearProps: 'transform',
          },
          at,
        )
      })

      // ACT III: sunflowers burst out of the tripod's flight
      tl.from(q('[data-draw="trail"]'), { drawSVG: 0, duration: 0.62, ease: 'none' }, 5.0)
        .to(q('[data-draw="trail"]'), { opacity: 0, duration: 0.4 }, 5.7)
        .from(q('[data-pop="stars"]'), { scale: 0, rotation: -90, transformOrigin: '50% 50%', duration: 0.45, stagger: 0.1, ease: 'back.out(3)' }, 5.35)
      FLOWERS.forEach((f) => {
        const o = pathAt(TRIPOD_PATH, f.launch)
        const front = f.layer === 'front'
        tl.from(
          q(`[data-flower-intro="${f.id}"]`),
          {
            x: o.x - f.x,
            y: o.y - f.y,
            scale: front ? 0.05 : 0.15,
            rotation: front ? -320 : -200,
            opacity: 0,
            duration: front ? 1.15 : 0.95,
            ease: front ? 'back.out(1.6)' : 'power3.out',
          },
          f.launch,
        )
      })
      // the little sunflower that becomes the dot of the "ı"
      const dot = q('[data-idot]')[0] as HTMLElement
      const dc = stageOffset(dot.parentElement as HTMLElement, stage)
      const apex = pathAt(TRIPOD_PATH, DOT_LAUNCH)
      const sx = apex.x - dc.x
      const sy = apex.y - dc.y
      tl.from(dot, { opacity: 0, scale: 0.4, duration: 0.2 }, DOT_LAUNCH)
        .from(dot, { rotation: -540, duration: 0.95, ease: 'power2.out' }, DOT_LAUNCH)
        .from(
          dot,
          {
            motionPath: { path: [{ x: sx, y: sy }, { x: sx * 0.45, y: -230 }, { x: 0, y: -60 }, { x: 0, y: 0 }], curviness: 1.3 },
            duration: 0.7,
            ease: 'power1.inOut',
          },
          DOT_LAUNCH,
        )
        .to(dot, { y: -26, duration: 0.12, ease: 'power1.out' }, DOT_LAUNCH + 0.7)
        .to(dot, { y: 0, duration: 0.42, ease: 'bounce.out' }, DOT_LAUNCH + 0.82)

      // ACT V: light follows the laptop, the live screen fades over the baked one
      const glow = q('[data-laptop-glow]')[0]
      const end = LAPTOP_PATH[LAPTOP_PATH.length - 1]
      tl.fromTo(glow, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 1.3, ease: 'power2.out' }, HERO_CUES.laptopThrow + 0.05)
      tl.fromTo(
        glow,
        { x: LAPTOP_PATH[0].x - end.x, y: LAPTOP_PATH[0].y - end.y },
        {
          keyframes: LAPTOP_PATH.slice(1).map((p, i) => ({ x: p.x - end.x, y: p.y - end.y, duration: p.t - LAPTOP_PATH[i].t })),
          ease: 'none',
        },
        HERO_CUES.laptopThrow,
      )
      tl.fromTo(q('[data-screen]'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.inOut' }, 8.62)
        .from(q('[data-id-cta]'), { opacity: 0, y: 12, duration: 0.5 }, 9.3)
        .from(q('[data-note-laptop]'), { opacity: 0, y: 10, rotation: -10, duration: 0.5 }, 9.4)
        .from(q('[data-draw="laptop"]'), { drawSVG: 0, duration: 0.45, stagger: 0.25 }, 9.5)
        .to({}, { duration: 0.01 }, VIDEO.duration)

      tlRef.current = tl
      setBuilt(true)
      return () => {
        tlRef.current = null
      }
    },
    { scope: root, dependencies: [fontsReady] },
  )

  // ---- idle life: starts only once the flowers have landed ---------------
  // and only while the hero is on screen (endless tweens on hidden elements
  // still cost a style pass every frame everywhere else on the page)
  const idle = animated && inView && (phase === 'laptop' || phase === 'ready')
  useGSAP(
    () => {
      if (!idle) return
      const q = gsap.utils.selector(root)
      q('[data-float]').forEach((el) => {
        gsap.to(el, {
          y: gsap.utils.random(-12, 12),
          rotation: gsap.utils.random(-7, 7),
          duration: gsap.utils.random(2.8, 4.6),
          delay: gsap.utils.random(0, 1.2),
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        })
      })
    },
    { scope: root, dependencies: [idle], revertOnUpdate: true },
  )

  // her two lines float where they are, for as long as they can be seen
  const talking = animated && inView && !diving && phase !== 'loading'
  useGSAP(
    () => {
      if (!talking) return
      gsap.utils.toArray<HTMLElement>('[data-line-float]', root.current).forEach((el, i) => {
        gsap.to(el, { y: i ? -8 : -10, rotation: i ? 1.2 : -0.6, duration: i ? 2.3 : 2.9, ease: 'sine.inOut', yoyo: true, repeat: -1 })
      })
    },
    { scope: root, dependencies: [talking], revertOnUpdate: true },
  )

  // ---- cursor: flowers by depth, name counter-moves, petals shy away ------
  useGSAP(
    () => {
      if (!animated || !caps.finePointer || !fit) return
      const q = gsap.utils.selector(root)
      const follow = (el: Element, sx: number, sy: number) => ({
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
        sx,
        sy,
      })
      const movers = [
        ...q('[data-mouse]').map((el) => {
          const d = Number((el as HTMLElement).dataset.depth)
          return follow(el, 22 * d, 14 * d)
        }),
        follow(q('[data-name-mouse]')[0], -10, -6),
      ]
      const onMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1
        const ny = (e.clientY / window.innerHeight) * 2 - 1
        movers.forEach((m) => {
          m.x(nx * m.sx)
          m.y(ny * m.sy)
        })
        const r = stageRef.current?.getBoundingClientRect()
        if (r && r.width) pointerRef.current = { x: ((e.clientX - r.left) / r.width) * STAGE_W, y: ((e.clientY - r.top) / r.height) * STAGE_H }
      }
      const onLeave = () => (pointerRef.current = null)
      window.addEventListener('pointermove', onMove)
      document.addEventListener('pointerleave', onLeave)
      return () => {
        window.removeEventListener('pointermove', onMove)
        document.removeEventListener('pointerleave', onLeave)
      }
    },
    { scope: root, dependencies: [animated, caps.finePointer, fontsReady, !!fit] },
  )

  // ---- scroll: breathe, scatter into depth, dive into the laptop ----------
  useGSAP(
    () => {
      if (!animated || !fontsReady || !fit) return
      const q = gsap.utils.selector(root)
      const axes = { w: NAME_WGHT[0], s: NAME_SOFT[0] }
      const name = q('[data-name]')[0] as HTMLElement
      const zoomTo = () => {
        const f = fitRef.current!
        const s = f.scale
        const X = f.frameX + f.left + SCREEN_BOX.center.x * s
        const Y = f.frameY + f.top + SCREEN_BOX.center.y * s
        const fill = Math.max(f.vw / (SCREEN_BOX.w * s), f.vh / (SCREEN_BOX.h * s)) * 1.04
        // portrait phones would need ~12x to fill the tall screen with the wide
        // laptop screen; repainting at that scale can flash blank, so stop at 7x:
        // the live screen opens out to the window by itself
        const Z = f.narrow ? Math.min(fill, 7) : fill
        return { X, Y, Z, vw: f.vw, vh: f.vh }
      }
      // How far into the laptop, in timeline time: 'far' once the name, flower and
      // doodle layers have faded to nothing (hiding them then can't be seen),
      // 'deep' once the live screen covers everything else.
      const el = root.current!
      const html = document.documentElement
      const setDive = (t: number) => {
        html.toggleAttribute('data-landing', t > 0.72)
        const dive = coveredRef.current ? 'deep' : t >= SCATTER_END + 0.02 ? 'far' : t > 0.04 ? 'on' : ''
        if ((el.dataset.dive ?? '') === dive) return
        if (dive) el.dataset.dive = dive
        else delete el.dataset.dive
      }
      const unwarp = { k: 0 }
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          // where the real desktop begins; the stage stays a little longer, so the
          // zoom can glide to its end while the page is already there
          end: () => {
            const world = document.getElementById('world')
            return `+=${(world ? layoutTop(world) : el.offsetHeight - fitRef.current!.vh) - 1}`
          },
          scrub: 0.9,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // scrolling during the story skips straight to the finished hero
            if (self.progress > 0.01 && phaseRef.current !== 'ready') skip()
            setDiving(self.progress > 0.34)
            // scrolled away and came back to the very top: play the intro again
            if (self.progress > 0.08) leftTopRef.current = true
            else if (self.progress < 0.002 && self.direction < 0 && leftTopRef.current && phaseRef.current === 'ready') {
              leftTopRef.current = false
              requestAnimationFrame(() => replay())
            }
          },
        },
        // the scrubbed time, not the scroll position, which runs up to 0.9 s ahead
        onUpdate: () => {
          unwarpRef.current = unwarp.k
          updateScreen(timeRef.current)
          setDive(tl.time())
          // the real desktop takes over, but only while the page itself is past the
          // dive: on the way back up the first scrubbed frame has still landed
          const t = tl.time()
          if (t >= LANDED + 0.01 && tl.scrollTrigger?.progress === 1) {
            landedRef.current = true
            window.dispatchEvent(new Event('desktop:landed'))
          } else if (landedRef.current && t < LEAVING) {
            // and is left for the laptop once that has visibly pulled back
            landedRef.current = false
            window.dispatchEvent(new Event('desktop:leaving'))
          }
          const screen = screenRef.current
          const near = String(NEAR.filter((at) => t >= at).length)
          if (screen && screen.dataset.near !== near) screen.dataset.near = near
        },
      })
      tl.to(q('[data-scroll-fade]'), { opacity: 0, duration: 0.14 }, 0)
        // the particles are drawn at screen resolution: fade them before the zoom blows them up
        .to(q('[data-particles]'), { opacity: 0, duration: 0.14 }, 0.16)
        .to(
          axes,
          {
            w: NAME_WGHT[1],
            s: NAME_SOFT[1],
            duration: 0.3,
            ease: 'power1.inOut',
            onUpdate: () => {
              name.style.fontVariationSettings = nameAxes(axes.w, axes.s)
            },
          },
          0,
        )
        .to(q('[data-letter-scroll]'), { x: (i: number) => (i - (NAME_LETTER_COUNT - 1) / 2) * 16, duration: 0.3, ease: 'power2.inOut' }, 0)
      FLOWERS.forEach((f) => {
        tl.to(
          q(`[data-flower-scroll="${f.id}"]`),
          {
            x: f.scroll.x,
            y: f.scroll.y,
            scale: f.scroll.scale,
            // depth reads through scale and fade; an animated blur() filter here
            // re-rasterised every flower on every frame of the dive
            duration: SCATTER_END,
            ease: 'power2.in',
          },
          0.02,
        )
      })
      // the name and flowers fly apart and fade while the zoom is still under ~1.6x
      tl.to(q('[data-scatter]'), { opacity: 0, duration: SCATTER_END - 0.2, ease: 'power1.in' }, 0.2)
      tl.to(
        q('[data-zoom]'),
        {
          x: () => {
            const z = zoomTo()
            return z.vw / 2 - z.X * z.Z
          },
          y: () => {
            const z = zoomTo()
            return z.vh / 2 - z.Y * z.Z
          },
          scale: () => zoomTo().Z,
          transformOrigin: '0 0',
          duration: LANDED - 0.18,
          ease: 'power2.inOut',
        },
        0.18,
      )
        // the screen straightens and opens out to the window over the same stretch
        .to(unwarp, { k: 1, duration: LANDED - 0.46, ease: 'power2.inOut' }, 0.46)
        .to({}, { duration: 1 - LANDED }, LANDED)

      return () => {
        delete el.dataset.dive
        html.removeAttribute('data-landing')
        unwarpRef.current = 0
      }
    },
    { scope: root, dependencies: [animated, fontsReady, !!fit], revertOnUpdate: true },
  )

  // particles only while the hero is on screen
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const goToWorld = () => {
    const world = document.getElementById('world')
    if (world) smoothScrollTo(world, 2.4)
  }
  const explore = () => {
    if (!ready) skip()
    goToWorld()
  }
  const playIntro = () => {
    setStaticMode(false)
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => replay())
  }

  const s = fit?.scale ?? 0
  const narrow = fit?.narrow ?? false
  const stageBox = fit
    ? { left: fit.frameX + fit.left, top: fit.frameY + fit.top, width: fit.width, height: fit.height }
    : { left: 0, top: 0, width: 0, height: 0 }
  /** A place in the picture, in window px. */
  const inPicture = (x: number, y: number) => ({ left: stageBox.left + x * s, top: stageBox.top + y * s })
  // beside her bag; under the picture, right below the bag, where the picture is small
  const identityStyle: React.CSSProperties = narrow ? { left: '6vw', right: '6vw', top: stageBox.top + stageBox.height + 18 } : inPicture(810, 790)

  return (
    <section
      ref={root}
      data-hero
      aria-label="Introduction"
      className={`relative ${animated ? 'h-[380svh]' : 'h-svh'} min-h-[640px]`}
      style={{ background: narrow ? STAGE_BACKDROP_STACKED : STAGE_BACKDROP }}
    >
      <div className="sticky top-0 h-svh min-h-[640px] overflow-hidden">
        {/* The stage is drawn as separate depth layers, each zoomed by the same dive.
            None carries will-change: on a will-change layer Chrome keeps the
            highest resolution it has drawn at, so after the 3-10x dive the way
            back held a screenful at ~7x pixel density and ran out of GPU tile
            memory (the name and tagline came back cut off). The name and flower
            layers also fade out while the zoom is still small, and are then
            hidden, so they are never drawn at a huge size. */}
        <StageLayer fit={fit} frameRef={frameRef}>
          <VideoBase
            ref={videoRef}
            showStatic={showStatic}
            startFinished={animated && exp.heroStartFinished}
            scale={s}
            webgl={caps.webgl}
            frostRef={frostRef}
          />
        </StageLayer>
        {/* rear: behind Ankita */}
        <StageLayer fit={fit} stageRef={stageRef} scatter>
          <div className="absolute inset-0" style={layerStyle}>
            <HeroTypography />
            <HeroFlowers layer="back" />
          </div>
        </StageLayer>
        <StageLayer fit={fit}>
          <VideoForeground ref={fgRef} videoRef={videoRef} scale={s} showStatic={showStatic} finished={ready} webgl={caps.webgl} />
        </StageLayer>
        {/* front: flowers, doodles, sparkles */}
        <StageLayer fit={fit} scatter>
          <div className="absolute inset-0" style={layerStyle}>
            <HeroFlowers layer="front" />
            <div data-scroll-fade>
              <HeroDoodles />
            </div>
            {/* always in the DOM, so the scroll timeline can find it before the scene mounts */}
            <div data-particles className="absolute inset-0">
              {sparklesWanted && !showStatic && caps.webgl && (
                <Suspense fallback={null}>
                  <HeroScene3D timeRef={timeRef} pointerRef={pointerRef} lowPower={caps.lowPower} active={inView && !diving} stageScale={s} />
                </Suspense>
              )}
            </div>
          </div>
        </StageLayer>
        {/* the laptop: its glow, then the live screen the dive lands in */}
        <StageLayer fit={fit}>
          <div className="absolute inset-0" style={layerStyle}>
            <div
              data-laptop-glow
              data-dive-deep
              aria-hidden
              className="absolute rounded-full"
              style={{
                left: LAPTOP_PATH[LAPTOP_PATH.length - 1].x - 520,
                top: LAPTOP_PATH[LAPTOP_PATH.length - 1].y - 380,
                width: 1040,
                height: 760,
                // plain alpha, not mix-blend-screen: a blend mode makes the browser
                // composite the whole stage offscreen on every frame
                background: 'radial-gradient(closest-side, rgba(190,248,242,0.5), rgba(143,240,232,0.16) 55%, transparent)',
              }}
            />
          </div>
        </StageLayer>
        <div className="pointer-events-none absolute inset-0" style={layerStyle}>
          <div ref={screenRef} data-screen aria-hidden className="absolute left-0 top-0 origin-top-left overflow-hidden text-left">
            <DesktopPreview />
          </div>
        </div>

        {/* what she says while she searches, at her face, and who she is, by her bag */}
        <div data-scroll-fade className="pointer-events-none absolute z-20" style={{ ...inPicture(592, 277), ...overlayStyle }}>
          <div data-line-float>
            <SpeechBubble fontSize={Math.max(30 * s, 14)} />
          </div>
        </div>
        <div data-scroll-fade className="absolute z-20" style={{ ...identityStyle, ...overlayStyle }}>
          {/* her name is the giant masthead over the video (decorative letters), so the heading is for screen readers */}
          <h1 className="sr-only">{PROFILE.name}</h1>
          <div data-line-float className="w-fit">
            <TypedLine fontSize={narrow ? 'clamp(1.75rem, 7.6vw, 3rem)' : 46 * s} />
          </div>
          <div className={`flex flex-wrap items-center ${narrow ? 'mt-4 gap-3' : 'mt-3 gap-2'}`}>
            <button
              data-id-cta
              type="button"
              onClick={explore}
              className={`rounded-full bg-ink font-medium ${narrow ? 'px-5 py-2.5 text-[15px]' : 'px-4 py-1.5 text-[13px]'} text-cream shadow-[0_10px_24px_rgba(13,107,104,0.3)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep`}
            >
              Explore my world →
            </button>
          </div>
        </div>

        {/* intro controls */}
        <div
          data-scroll-fade
          className={`absolute bottom-[3svh] left-[4vw] z-30 flex gap-2 ${!overlaysVisible ? 'invisible' : ''}`}
        >
          {!ready ? (
            <button
              type="button"
              onClick={skip}
              className="rounded-full bg-cream/90 px-4 py-2 text-[13px] font-medium text-ink hover:bg-cream focus-visible:outline-2 focus-visible:outline-aqua-deep"
            >
              Skip to portfolio →
            </button>
          ) : (
            <button
              type="button"
              onClick={playIntro}
              className="rounded-full bg-cream/85 px-4 py-2 text-[13px] font-medium text-ink/80 hover:bg-cream focus-visible:outline-2 focus-visible:outline-aqua-deep"
            >
              ↺ {showStatic ? 'Play intro' : 'Replay'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
