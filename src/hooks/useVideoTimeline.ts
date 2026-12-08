// Drives a paused GSAP timeline from the hero video's own media clock.
//
// The video is the single source of truth: every presented frame (via
// requestVideoFrameCallback, or rAF + currentTime where that is missing) sets
// timeline.totalTime(mediaTime). Buffering, seeking, pausing or a slow decoder
// therefore can't make the overlays drift from what is on screen. React state
// changes only when the story phase changes, never per frame.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { playMedia } from '../experience/audio'
import { VIDEO, phaseAt, type HeroPhase } from '../sections/Hero/heroCues'

type Options = {
  videoRef: RefObject<HTMLVideoElement | null>
  timelineRef: RefObject<gsap.core.Timeline | null>
  /** Called with media time on every presented frame (and on seeks). */
  onFrame?: (t: number) => void
  /** False until the timeline exists (fonts loaded, layout measured). */
  enabled: boolean
  /** Reduced motion: start on the finished composition, don't autoplay. */
  startFinished: boolean
}

type VideoWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number
  cancelVideoFrameCallback?: (id: number) => void
}

export function useVideoTimeline({ videoRef, timelineRef, onFrame, enabled, startFinished }: Options) {
  const [phase, setPhase] = useState<HeroPhase>('loading')
  /** The video could not be used at all (error or no autoplay): show the static finished frame. */
  const [videoFailed, setVideoFailed] = useState(false)
  const phaseRef = useRef<HeroPhase>('loading')
  const timeRef = useRef(0)
  const onFrameRef = useRef(onFrame)
  useLayoutEffect(() => {
    onFrameRef.current = onFrame
  })

  const commitPhase = useCallback((p: HeroPhase) => {
    if (p === phaseRef.current) return
    phaseRef.current = p
    setPhase(p)
  }, [])

  /** Put every overlay at media time t. */
  const apply = useCallback(
    (t: number, finished = false) => {
      const tl = timelineRef.current
      if (!tl) return
      const end = tl.duration()
      const time = finished ? end : Math.min(t, end)
      timeRef.current = finished ? VIDEO.duration : t
      tl.totalTime(time)
      onFrameRef.current?.(timeRef.current)
      commitPhase(finished ? 'ready' : phaseAt(t))
    },
    [timelineRef, commitPhase],
  )

  /** Jump to the finished composition (skip button, scroll, reduced motion, no autoplay). */
  const skip = useCallback(() => {
    const v = videoRef.current
    if (v) {
      v.pause()
      // land the video on its final frame so the picture matches the overlays
      if (v.readyState >= 1) v.currentTime = VIDEO.duration - 0.02
    }
    apply(VIDEO.duration, true)
  }, [videoRef, apply])

  /** Start the whole story again from the first frame. */
  const replay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    setVideoFailed(false)
    v.currentTime = 0
    apply(0)
    playMedia(v, { fadeIn: 0.4 }).catch(() => skip())
  }, [videoRef, apply, skip])

  useEffect(() => {
    const v = videoRef.current as VideoWithFrameCallback | null
    if (!v || !enabled) return
    let alive = true
    let raf = 0
    let vfc = 0
    let resumeOnShow = false

    const tick = () => {
      if (!alive) return
      if (!v.paused && !v.ended) apply(v.currentTime)
      raf = requestAnimationFrame(tick)
    }
    const onVideoFrame = (_now: number, meta: { mediaTime: number }) => {
      if (!alive) return
      if (!v.ended) apply(meta.mediaTime)
      vfc = v.requestVideoFrameCallback!(onVideoFrame)
    }
    if (v.requestVideoFrameCallback) vfc = v.requestVideoFrameCallback(onVideoFrame)
    else raf = requestAnimationFrame(tick)

    const onSeeked = () => {
      if (phaseRef.current === 'ready' && v.currentTime > VIDEO.duration - 0.1) apply(VIDEO.duration, true)
      else apply(v.currentTime)
    }
    const onEnded = () => apply(VIDEO.duration, true)
    // metadata can arrive after we already jumped to the end (return visit, skip)
    const onMeta = () => {
      if (phaseRef.current === 'ready' && v.currentTime < VIDEO.duration - 0.1) v.currentTime = VIDEO.duration - 0.02
    }
    v.addEventListener('loadedmetadata', onMeta)
    const onError = () => {
      setVideoFailed(true)
      apply(VIDEO.duration, true)
    }
    const onVisibility = () => {
      if (document.hidden) {
        resumeOnShow = !v.paused && !v.ended
        if (resumeOnShow) v.pause()
      } else if (resumeOnShow) {
        resumeOnShow = false
        playMedia(v).catch(() => skip())
      }
    }
    v.addEventListener('seeked', onSeeked)
    v.addEventListener('ended', onEnded)
    v.addEventListener('error', onError)
    document.addEventListener('visibilitychange', onVisibility)

    if (startFinished) {
      skip()
    } else {
      apply(0)
      // with the visitor's sound preference (falls back to muted if the browser insists)
      playMedia(v, { fadeIn: 0.6 }).catch(() => {
        // autoplay refused: show the finished hero, the replay button can start it
        if (alive) skip()
      })
    }

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      if (vfc && v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(vfc)
      v.removeEventListener('seeked', onSeeked)
      v.removeEventListener('ended', onEnded)
      v.removeEventListener('loadedmetadata', onMeta)
      v.removeEventListener('error', onError)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [videoRef, enabled, startFinished, apply, skip])

  return { phase, timeRef, skip, replay, videoFailed }
}
