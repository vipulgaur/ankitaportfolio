// Playground: the two things on the site that are only there to be played with, side
// by side over the page. The jar opens right here, as it does in the tote (JarOverlay);
// the tote bag leads to "A little detour" and unpacks itself there.
import { useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Doodle } from '../../components/doodles/Doodle'
import { goToSection } from '../../lib/goTo'
import { useLayer } from '../../lib/layers'
import { usePageLock } from '../../lib/pageLock'
import { askForBag } from '../Bag/bagStore'
import { JarOverlay } from '../Jar/JarOverlay'
import { MagicJar } from '../Jar/MagicJar'
import '../../components/reading/BookFrame.css'
import '../Jar/Jar.css'
import './Playground.css'

function Things({ close }: { close: () => void }) {
  useLayer(true, close)
  usePageLock()
  const jar = useRef<HTMLButtonElement>(null)
  const [jarOpen, setJarOpen] = useState(false)
  const unpack = () => {
    // closes this on its way there
    goToSection('bag')
    askForBag()
  }
  return (
    <>
      <Dialog.Close className="book-close playground-close" aria-label="Close Playground">×</Dialog.Close>
      <Dialog.Title className="playground-title">Playground</Dialog.Title>
      <ul className="playground-things">
        <li>
          <button type="button" className="playground-thing" onClick={unpack}>
            <span className="playground-stand"><img src="/media/bag/tote.webp" alt="" width={806} height={1010} draggable={false} className="playground-tote" /></span>
            <span className="playground-tag">A little detour</span>
            <span className="sr-only">: unpack my tote bag</span>
          </button>
        </li>
        <li>
          <button ref={jar} type="button" className="playground-thing jar-tap" onClick={() => setJarOpen(true)}>
            <span className="playground-stand">
              <span data-jar className="playground-jar" style={jarOpen ? { visibility: 'hidden' } : undefined}><MagicJar /></span>
            </span>
            <span className="playground-tag">The Ankita Lore</span>
            <span className="sr-only">: open the jar of letters</span>
          </button>
        </li>
        <li aria-hidden className="playground-doodles"><Doodle name="star" /><Doodle name="heart" /><Doodle name="flower" /><Doodle name="squiggle" /></li>
      </ul>
      <p className="playground-hint">pick anything</p>
      {jarOpen && (
        <JarOverlay
          // it is standing there already: the tap that picks it is the tap that opens it
          entry="tote"
          spot={() => {
            const r = jar.current!.querySelector('[data-jar]')!.getBoundingClientRect()
            return { x: r.left, y: r.top, w: r.width }
          }}
          onClosed={() => setJarOpen(false)}
          takeFocus={() => jar.current?.focus({ preventScroll: true })}
        />
      )}
    </>
  )
}

export function Playground({ close, onClosed }: { close: () => void; onClosed: () => void }) {
  return (
    <Dialog.Root open onOpenChange={(on) => !on && close()}>
      <Dialog.Portal>
        <div className="book-backdrop folder-backdrop playground-backdrop" aria-hidden />
        <Dialog.Content
          className="playground"
          data-window="playground"
          data-testid="playground"
          data-lenis-prevent
          aria-describedby={undefined}
          // beside the things is outside
          onClick={(e) => e.target === e.currentTarget && close()}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            ;(e.currentTarget as HTMLElement | null)?.focus({ preventScroll: true })
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            onClosed()
          }}
        >
          <Things close={close} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
