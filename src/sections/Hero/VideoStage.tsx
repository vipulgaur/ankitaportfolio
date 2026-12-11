// The video, split into two depth layers from ONE decoded stream.
//
// public/media/ankita-hero-packed.mp4 is 1920x1620: the colour frame on top
// (1920x1080) and Ankita's foreground mask below it (960x540, made per frame
// with macOS Vision and temporally smoothed). The same <video> element feeds:
//   <VideoBase>       the opaque background (only the colour part is visible)
//   <VideoForeground> a WebGL canvas drawing colour x mask, i.e. just Ankita,
//                     her tote and the landed laptop, over the rear overlays.
// Because both read the same element, the cut-out can never drift from the
// picture. Static finished-frame images replace both for reduced motion, when
// the video fails, and when WebGL is unavailable.
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { STAGE_H, STAGE_W } from './heroCoordinates'

const PACKED_H = 1620

export const MEDIA = {
  packed: '/media/ankita-hero-packed.mp4',
  packedSmall: '/media/ankita-hero-packed-sm.mp4',
  poster: '/media/ankita-hero-poster.webp',
  final: '/media/ankita-hero-final.webp',
  finalForeground: '/media/ankita-hero-final-fg.webp',
}

/**
 * Page colour sampled from the video's own edges (mint wall at the top, floor
 * at the bottom), so wherever the frame doesn't fill the screen it melts in.
 */
export const STAGE_BACKDROP = 'linear-gradient(to bottom, #6e8477 0%, #7c8f80 40%, #8b8a74 70%, #9d9681 100%)'
/**
 * The stacked phone layout: the same wall above the frame (top 15svh, full
 * width, 16:9), floor below it, then cream behind the text.
 */
export const STAGE_BACKDROP_STACKED =
  'linear-gradient(to bottom, #6e8477 0, #7c8f80 15svh, #9d9681 calc(15svh + 56.25vw), #ece4cf calc(15svh + 56.25vw + 7svh), #fbf7ea 100%)'
/** The frame's own top and bottom edge colours, for the feathers. */
const EDGE_TOP = '110,132,119'
const EDGE_BOTTOM = '157,150,129'
const EDGE_SIDES = 'linear-gradient(to bottom, #6e8477 0%, #7f9484 30%, #6a7c6c 60%, #9c9782 85%, #98937f 100%)'

export const VideoBase = forwardRef<
  HTMLVideoElement,
  {
    showStatic: boolean
    startFinished?: boolean
    /** The stage's on-screen scale, for the frost canvas's backing size. */
    scale: number
    webgl: boolean
    frostRef?: React.Ref<FrostHandle>
  }
>(function VideoBase({ showStatic, startFinished = false, scale, webgl, frostRef }, ref) {
  // A return visit starts on the finished frame. Show the matching still and
  // keep the video invisible until it has actually seeked there, or its first
  // frame flashes up before the jump to the end.
  const [atEnd, setAtEnd] = useState(!startFinished)
  const localRef = useRef<HTMLVideoElement | null>(null)
  useEffect(() => {
    const v = localRef.current
    if (!v || atEnd) return
    const done = () => setAtEnd(true)
    v.addEventListener('seeked', done)
    v.addEventListener('playing', done)
    return () => {
      v.removeEventListener('seeked', done)
      v.removeEventListener('playing', done)
    }
  }, [atEnd])
  // the still underneath only shows until the video has a frame of its own
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const v = localRef.current
    if (!v) return
    if (v.readyState >= 2) return setPlaying(true)
    const ok = () => setPlaying(true)
    v.addEventListener('loadeddata', ok)
    return () => v.removeEventListener('loadeddata', ok)
  }, [])
  // frosted glass over the room, unless the visitor asked for less transparency
  const [plain] = useState(() => window.matchMedia('(prefers-reduced-transparency: reduce)').matches)
  const still = showStatic || !atEnd ? MEDIA.final : MEDIA.poster
  const videoShown = !showStatic && atEnd && playing
  const setRefs = (el: HTMLVideoElement | null) => {
    localRef.current = el
    if (typeof ref === 'function') ref(el)
    else if (ref) ref.current = el
  }
  return (
    <div data-dive-deep className="absolute inset-0 overflow-hidden">
      {/* only drawn while the video isn't: under the zoom it would be painted at 4-10x for nothing */}
      <img
        src={still}
        alt=""
        className="absolute inset-0 h-full w-full"
        style={{ visibility: videoShown ? 'hidden' : 'visible' }}
      />
      <video
        ref={setRefs}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden
        tabIndex={-1}
        className="absolute left-0 top-0 w-full max-w-none"
        style={{ height: `${(PACKED_H / STAGE_H) * 100}%`, visibility: showStatic || !atEnd ? 'hidden' : 'visible' }}
      >
        <source src={MEDIA.packedSmall} type="video/mp4" media="(max-width: 900px)" />
        <source src={MEDIA.packed} type="video/mp4" />
      </video>
      {webgl && !plain && <VideoFrost ref={frostRef} videoRef={localRef} still={still} useVideo={videoShown} scale={scale} />}
      <EdgeFeather />
    </div>
  )
})

/**
 * Feathers the frame's outer edge into the page's matching backdrop by painting
 * the backdrop over it. (A CSS mask on the video did the same, but it made the
 * whole video an offscreen surface, which tore when the hero zooms 4-10x.)
 */
function EdgeFeather() {
  const fade = (dir: string) => `linear-gradient(${dir}, #000, transparent)`
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-x-0 top-0 h-[4%]" style={{ background: `linear-gradient(to bottom, rgb(${EDGE_TOP}), rgba(${EDGE_TOP},0))` }} />
      <div className="absolute inset-x-0 bottom-0 h-[4%]" style={{ background: `linear-gradient(to top, rgb(${EDGE_BOTTOM}), rgba(${EDGE_BOTTOM},0))` }} />
      <div className="absolute inset-y-0 left-0 w-[3%]" style={{ background: EDGE_SIDES, maskImage: fade('to right'), WebkitMaskImage: fade('to right') }} />
      <div className="absolute inset-y-0 right-0 w-[3%]" style={{ background: EDGE_SIDES, maskImage: fade('to left'), WebkitMaskImage: fade('to left') }} />
    </div>
  )
}

export type ForegroundHandle = { draw: () => void }
export type FrostHandle = { draw: () => void }

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`

/** Share of the packed frame's height that is colour (the mask tile is below it). */
const COLOR_H = (STAGE_H / PACKED_H).toFixed(6)

// colour from the top 1080 rows, mask from the 960x540 tile below it
const FG_FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D tex;
void main() {
  vec3 c = texture2D(tex, vec2(uv.x, uv.y * ${COLOR_H})).rgb;
  float m = texture2D(tex, vec2(uv.x * 0.5, ${COLOR_H} + uv.y * ${(540 / PACKED_H).toFixed(6)})).r;
  float a = smoothstep(0.32, 0.78, m);
  gl_FragColor = vec4(c * a, a);
}`

/** How soft the room behind her goes, in stage px. */
const FROST_RADIUS = 12

// Frosted glass: the room, softly blurred (a rotated golden-angle disc of
// samples), a little richer in colour, washed with milky mint, lit from the
// top left, with fine grain so the soft gradients don't band. Ankita, the tote
// and the laptop (the cut-out mask) are left out of the blur so they don't
// smear a soft ghost of themselves into the room, and stay sharp underneath
// the foreground's soft edge.
const FROST_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D tex;
uniform sampler2D maskTex;
uniform float colorH;
uniform float maskMode; // 0 none, 1 tile below the colour in tex, 2 alpha of maskTex
uniform vec2 radius;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 inFrame(vec2 p) { return clamp(p, vec2(0.0), vec2(1.0, 0.998)); }
vec3 room(vec2 p) { p = inFrame(p); return texture2D(tex, vec2(p.x, p.y * colorH)).rgb; }
float subject(vec2 p) {
  p = inFrame(p);
  if (maskMode > 1.5) return texture2D(maskTex, p).a;
  if (maskMode > 0.5) return texture2D(tex, vec2(p.x * 0.5, colorH + p.y * (1.0 - colorH))).r;
  return 0.0;
}
void main() {
  vec3 sharp = room(uv);
  float turn = hash(gl_FragCoord.xy) * 6.28318;
  float w0 = 1.0 - smoothstep(0.1, 0.45, subject(uv));
  vec3 acc = sharp * w0;
  float total = w0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0);
    float th = f * 2.39996 + turn;
    vec2 q = uv + vec2(cos(th), sin(th)) * r * radius;
    float w = exp(-2.0 * r * r) * (1.0 - smoothstep(0.1, 0.45, subject(q)));
    acc += room(q) * w;
    total += w;
  }
  vec3 c = total > 0.02 ? acc / total : sharp;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 1.12);
  c = mix(c, vec3(0.94, 0.98, 0.96), 0.16);
  c += 0.08 * smoothstep(0.95, 0.0, uv.x * 0.6 + uv.y);
  c += (hash(gl_FragCoord.xy * 1.37 + 7.0) - 0.5) * 0.025;
  c = mix(c, sharp, smoothstep(0.15, 0.5, subject(uv)));
  gl_FragColor = vec4(c, 1.0);
}`

type GlQuad = { gl: WebGLRenderingContext; tex: WebGLTexture; prog: WebGLProgram }

/** A full-canvas quad with one texture and the given fragment shader. */
function useGlQuad(canvasRef: React.RefObject<HTMLCanvasElement | null>, frag: string, enabled: boolean, alpha: boolean) {
  const glRef = useRef<GlQuad | null>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !enabled) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha, antialias: false })
    if (!gl) return
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.clearColor(0, 0, 0, 0)
    glRef.current = { gl, tex, prog }
    return () => {
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      glRef.current = null
    }
  }, [canvasRef, frag, enabled, alpha])
  return glRef
}

/** Backing store follows the rendered size (capped), not the 1920px layout size. */
function sizeCanvas(c: HTMLCanvasElement, g: GlQuad | null, scale: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.min(STAGE_W, Math.round(STAGE_W * scale * dpr))
  c.width = w
  c.height = Math.round((w * STAGE_H) / STAGE_W)
  g?.gl.viewport(0, 0, c.width, c.height)
}

function upload(g: GlQuad, src: TexImageSource) {
  const { gl, tex } = g
  gl.bindTexture(gl.TEXTURE_2D, tex)
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src)
    return true
  } catch {
    return false
  }
}

/**
 * The room behind Ankita as frosted glass. Drawn in WebGL rather than with a
 * CSS blur: a CSS filter under the 4-10x scroll zoom makes Chrome keep an
 * offscreen copy at the zoomed size. Shows the video once it has a frame,
 * otherwise the still that stands in for it.
 */
const VideoFrost = forwardRef<
  FrostHandle,
  { videoRef: React.RefObject<HTMLVideoElement | null>; still: string; useVideo: boolean; scale: number }
>(function VideoFrost({ videoRef, still, useVideo, scale }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glRef = useGlQuad(canvasRef, FROST_FRAG, true, false)
  const imgRef = useRef<HTMLImageElement | null>(null)
  // the still's cut-out: the final frame has one, the poster doesn't need one
  const maskImgRef = useRef<HTMLImageElement | null>(null)
  const maskTexRef = useRef<{ gl: WebGLRenderingContext; tex: WebGLTexture; src: string } | null>(null)
  const useVideoRef = useRef(useVideo)
  useLayoutEffect(() => {
    useVideoRef.current = useVideo
  })
  // the canvas is opaque: keep it hidden until it holds a frame that knows
  // where she is (no black flash, no blurred Ankita before the video starts)
  const [shown, setShown] = useState(false)
  const shownRef = useRef(false)

  const uploadMask = (g: GlQuad, m: HTMLImageElement) => {
    const { gl } = g
    let mt = maskTexRef.current
    if (mt && mt.gl !== gl) mt = null
    if (!mt) {
      const tex = gl.createTexture()!
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      mt = maskTexRef.current = { gl, tex, src: '' }
    }
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, mt.tex)
    if (mt.src !== m.src) {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m)
      } catch {
        gl.activeTexture(gl.TEXTURE0)
        return false
      }
      mt.src = m.src
    }
    gl.activeTexture(gl.TEXTURE0)
    return true
  }

  const draw = () => {
    const g = glRef.current
    if (!g) return
    const v = videoRef.current
    const img = imgRef.current
    const { gl, prog } = g
    gl.activeTexture(gl.TEXTURE0)
    let colorH = 1
    let maskMode = 0
    if (useVideoRef.current && v && v.readyState >= 2) {
      if (!upload(g, v)) return
      colorH = STAGE_H / PACKED_H
      maskMode = 1
    } else if (img && img.complete && img.naturalWidth) {
      if (!upload(g, img)) return
      // without her cut-out the blur would smear her too: keep the last frame
      const m = maskImgRef.current
      if (!(m && m.complete && m.naturalWidth && uploadMask(g, m))) return
      maskMode = 2
    } else return
    gl.uniform1i(gl.getUniformLocation(prog, 'tex'), 0)
    gl.uniform1i(gl.getUniformLocation(prog, 'maskTex'), 1)
    gl.uniform1f(gl.getUniformLocation(prog, 'maskMode'), maskMode)
    gl.uniform1f(gl.getUniformLocation(prog, 'colorH'), colorH)
    gl.uniform2f(gl.getUniformLocation(prog, 'radius'), FROST_RADIUS / STAGE_W, FROST_RADIUS / STAGE_H)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (!shownRef.current) {
      shownRef.current = true
      setShown(true)
    }
  }

  useEffect(() => {
    const img = new Image()
    img.src = still
    imgRef.current = img
    img.onload = () => draw()
    if (still === MEDIA.final) {
      const m = new Image()
      m.src = MEDIA.finalForeground
      maskImgRef.current = m
      m.onload = () => draw()
    } else maskImgRef.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still])
  useEffect(() => {
    const c = canvasRef.current
    if (c) sizeCanvas(c, glRef.current, scale)
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, useVideo])

  useImperativeHandle(ref, () => ({ draw }))
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
      style={{ opacity: shown ? 1 : 0 }}
    />
  )
})

export const VideoForeground = forwardRef<
  ForegroundHandle,
  {
    videoRef: React.RefObject<HTMLVideoElement | null>
    scale: number
    showStatic: boolean
    /** Video has reached its last frame (the static cut-out matches it exactly). */
    finished: boolean
    webgl: boolean
  }
>(function VideoForeground({ videoRef, scale, showStatic, finished, webgl }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glRef = useGlQuad(canvasRef, FG_FRAG, webgl, true)

  useEffect(() => {
    const c = canvasRef.current
    if (c) sizeCanvas(c, glRef.current, scale)
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale])

  function draw() {
    const g = glRef.current
    const v = videoRef.current
    if (!g || !v || v.readyState < 2) return
    if (!upload(g, v)) return
    g.gl.clear(g.gl.COLOR_BUFFER_BIT)
    g.gl.drawArrays(g.gl.TRIANGLE_STRIP, 0, 4)
  }

  useImperativeHandle(ref, () => ({ draw }))

  const useImage = showStatic || !webgl
  return (
    <>
      <canvas
        ref={canvasRef}
        data-dive-deep
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ visibility: useImage ? 'hidden' : 'visible' }}
      />
      {useImage && (
        <img
          src={MEDIA.finalForeground}
          alt=""
          data-dive-deep
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ visibility: showStatic || finished ? 'visible' : 'hidden' }}
        />
      )}
    </>
  )
})
