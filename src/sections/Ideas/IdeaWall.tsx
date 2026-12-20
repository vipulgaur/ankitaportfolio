// Welcome to My Idea Vault: Ankita's ideas on sticky notes under one long title, then
// Run the Talk, six reels that play only when asked, each with its own way out to the
// full one.
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import { IDEAS, REELS, REELS_TITLE, VAULT_TITLE } from '../../content/site'
import { usePageHeld } from '../../lib/pageLock'
import './Ideas.css'

function Reel({ id, href, playing, onPlay, onStop }: { id: number; href: string; playing: boolean; onPlay: () => void; onStop: () => void }) {
  const card = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (!playing) return
    const v = video.current!
    v.src = `/media/reels/reel-${id}.mp4`
    // a refused start (low-power mode) leaves the controls for the visitor
    v.play()?.catch(() => {})
    v.focus({ preventScroll: true })
    const watch = new IntersectionObserver(([e]) => !e!.isIntersecting && v.pause(), { threshold: 0.2 })
    watch.observe(card.current!)
    const away = () => document.hidden && v.pause()
    document.addEventListener('visibilitychange', away)
    return () => {
      watch.disconnect()
      document.removeEventListener('visibilitychange', away)
      v.pause()
      // stop fetching it too, so the next reel starts straight away
      v.removeAttribute('src')
      v.load()
    }
  }, [id, playing])
  return (
    <li className="reel">
      <div ref={card} className="reel-frame">
        {playing ? (
          <video ref={video} poster={`/media/reels/reel-${id}.webp`} controls playsInline preload="auto" onEnded={onStop} aria-label={`Reel ${id}`} />
        ) : (
          <button type="button" onClick={onPlay} aria-label={`Play reel ${id}`}>
            <img src={`/media/reels/reel-${id}.webp`} alt="" loading="lazy" decoding="async" />
            <span className="reel-play" aria-hidden><Play size={22} fill="currentColor" /></span>
          </button>
        )}
      </div>
      <a href={href} target="_blank" rel="noreferrer">
        Watch full reel <ArrowUpRight size={16} aria-hidden /><span className="sr-only"> {id} on Instagram (opens in a new tab)</span>
      </a>
    </li>
  )
}

export function IdeaWall() {
  const [playing, setPlaying] = useState<number | null>(null)
  const stop = useCallback(() => setPlaying(null), [])
  // a folder or a note opened over the page stops the reel under it
  const held = usePageHeld()
  if (held && playing !== null) setPlaying(null)
  return (
    <section id="ideas" tabIndex={-1} aria-labelledby="ideas-title" className="idea-wall outline-none">
      <h2 id="ideas-title">{VAULT_TITLE}</h2>
      <ul className="vault">{IDEAS.map((idea) => <li key={idea}>{idea}</li>)}</ul>
      <h3 id="reels-title">{REELS_TITLE}</h3>
      <ul className="reels" aria-labelledby="reels-title">
        {REELS.map((r) => <Reel key={r.id} {...r} playing={playing === r.id} onPlay={() => setPlaying(r.id)} onStop={stop} />)}
      </ul>
    </section>
  )
}
