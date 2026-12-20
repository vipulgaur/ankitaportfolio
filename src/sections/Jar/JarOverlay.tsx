// The one way the jar is opened, from the tote bag and from The Ankita Lore: it
// comes out of where it was, everything behind it goes soft, and a tap sets the
// letters free. In the tote the jar is already standing there, so the tap that
// brings it up is the tap that opens it. Closing sends it back the same way.
import { useEffect, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useReducedMotion } from 'motion/react'
import { useLayer } from '../../lib/layers'
import { usePageLock } from '../../lib/pageLock'
import { JarScene } from './JarScene'
import type { JarBox } from './plan'
import './Jar.css'

const LEAVE = 460

type Props = {
  entry: 'lore' | 'tote'
  /** Where the jar comes from and goes back to, on the screen right now. */
  spot: () => JarBox | undefined
  /** It has started to go back. */
  onLeave?: () => void
  onClosed: () => void
  /** Whoever opened it takes the focus back, once this has really let go of it. */
  takeFocus: () => void
}

function Inside({ entry, spot, onClosed, leaving, leave }: Props & { leaving: JarBox | true | null; leave: () => void }) {
  const [from] = useState(spot)
  useLayer(true, leave)
  usePageLock()
  const closed = useRef(onClosed)
  useEffect(() => {
    closed.current = onClosed
  })
  useEffect(() => {
    if (!leaving) return
    const id = window.setTimeout(() => closed.current(), LEAVE)
    return () => window.clearTimeout(id)
  }, [leaving])
  return <JarScene entry={entry} origin={from} autoOpen={entry === 'tote'} leaving={leaving} onClose={leave} />
}

export function JarOverlay(props: Props) {
  const still = useReducedMotion()
  const [leaving, setLeaving] = useState<JarBox | true | null>(null)
  const leave = () => {
    if (leaving) return
    props.onLeave?.()
    if (still) props.onClosed()
    else setLeaving(props.spot() ?? true)
  }
  return (
    <Dialog.Root open onOpenChange={(open) => !open && leave()}>
      <Dialog.Portal>
        <Dialog.Content
          className="jar-overlay"
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            // the jar itself when it's waiting to be tapped, else the whole scene
            const all = e.currentTarget as HTMLElement
            ;(all.querySelector<HTMLElement>('.jar-button:enabled') ?? all).focus({ preventScroll: true })
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            props.takeFocus()
          }}
        >
          <Dialog.Title className="sr-only">Do not open</Dialog.Title>
          <Inside {...props} leaving={leaving} leave={leave} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
