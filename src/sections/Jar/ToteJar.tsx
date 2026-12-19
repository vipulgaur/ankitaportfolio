// The jar among the things from the tote. The bag's scene carries this button
// along with everything else (see carryJar in BagScene): out of the bag, home,
// and back in. Without 3D it simply stands in its place.
import { useEffect, useRef, useState } from 'react'
import { jarSpot } from '../Bag/sceneShared'
import { JarOverlay } from './JarOverlay'
import { MagicJar } from './MagicJar'
import type { JarBox } from './plan'
import './Jar.css'

type Props = {
  /** Where it stands among the others: its centre and its width, in px. */
  home: JarBox
  /** Out of the bag, or on its way. */
  out: boolean
  /** Everything has landed. */
  settled: boolean
  /** One of the others is being looked at. */
  aside: boolean
  /** The bag can hold still: the jar is open over it, and everything behind is soft. */
  onPause: (paused: boolean) => void
}

export function ToteJar({ home, out, settled, aside, onPause }: Props) {
  const [open, setOpen] = useState(false)
  const jar = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    jarSpot.el = jar.current
    return () => {
      jarSpot.el = null
    }
  }, [])
  const spot = () => {
    const r = jar.current!.getBoundingClientRect()
    return { x: r.left, y: r.top, w: r.width }
  }
  return (
    <>
      <button
        ref={jar}
        type="button"
        className="tote-jar jar-tap"
        aria-label="Jar of letters, labelled Do not open"
        disabled={!settled || aside}
        data-aside={aside}
        style={{ left: home.x - home.w / 2, top: home.y - (home.w * 2) / 3, width: home.w, height: (home.w * 4) / 3, visibility: out && !open ? undefined : 'hidden' }}
        onClick={() => {
          setOpen(true)
          onPause(true)
        }}
      >
        <MagicJar />
      </button>
      {open && (
        <JarOverlay
          entry="tote"
          spot={spot}
          onLeave={() => onPause(false)}
          onClosed={() => {
            setOpen(false)
            requestAnimationFrame(() => jar.current?.focus({ preventScroll: true }))
          }}
        />
      )}
    </>
  )
}
