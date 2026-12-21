// One composition for the laptop's screen in the hero and for the desktop it opens
// into. Everything is sized from the desk's own box (Desktop.css), so the two are the
// same picture, and all of it fits on one screen without scrolling.
import { DESKTOP_APPS } from './desktopApps'
import { DesktopMenuBar, DesktopWallpaper, FolderIcon } from './DesktopParts'
import './Desktop.css'

type DesktopHomeProps = {
  /** Opens a folder; a no-op on the laptop's screen. */
  open?: (id: string) => void
  /** On down the page. */
  onExplore?: () => void
  /** The still copy on the laptop's screen. */
  preview?: boolean
  /** The folders can be opened. Until then they wait in grey and say so: the copy on
   *  the laptop's screen never can, the real desktop can once it has taken its place.
   *  The look follows the page's mark (data-desk-ready, set by AnkitaDesktop), so both
   *  copies change together; this is for what assistive technology is told. */
  ready?: boolean
  /** "All set! Pick a folder" is showing, for a moment after the colours come in. */
  hello?: boolean
  /** The pointer has reached the folders: no need to point them out any longer. */
  onPoint?: () => void
}

const MENU = [
  ['Work', 'strategy'],
  ['About', 'about'],
  ['Playground', 'playground'],
  ['Let’s talk', 'contact'],
] as const

export function DesktopHome({ open = () => {}, onExplore, preview = false, ready = false, hello = false, onPoint }: DesktopHomeProps) {
  return (
    <div data-testid="desktop-home" className="desk" data-ready={ready ? '' : undefined} data-hello={hello ? '' : undefined} inert={preview ? true : undefined}>
      <DesktopWallpaper />
      <DesktopMenuBar>
        <nav aria-label="Desktop menu" className="hidden items-center gap-4 sm:flex">
          {MENU.map(([label, id]) => (
            <button key={id} type="button" onClick={() => open(id)} className="rounded px-1.5 py-0.5 hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-aqua-deep">
              {label}
            </button>
          ))}
        </nav>
      </DesktopMenuBar>
      <div className="desk-body">
        <div className="desk-intro">
          {/* a line can only end after a divider, never inside a role */}
          <h2 id={preview ? undefined : 'world-title'}><span>Brand &amp; Content Strategist |</span> <span>Creative Producer |</span> <span>Storyteller</span></h2>
          <p className="desk-line">I'm Ankita Pahwa. I work at the intersection of strategy, creativity and culture — building brands, developing content and bringing ideas to life across platforms and formats.</p>
        </div>
        <ul aria-label="Folders" className="desk-folders" onPointerEnter={onPoint}>
          {DESKTOP_APPS.map((app, i) => (
            // the colours come in one folder after the next
            <li key={app.id} style={{ '--i': i } as React.CSSProperties}>
              <button type="button" onClick={() => open(app.id)} data-folder={app.id} aria-label={`Open ${app.title}`}>
                <FolderIcon app={app} />
                <span>{app.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="desk-foot">
          {/* one line at a time: "Hold on" while grey (its dots light up as the zoom
              closes in), "All set" as the colours come, then "Keep exploring" */}
          <p className="desk-wait" aria-hidden={ready ? true : undefined}>
            <svg aria-hidden viewBox="0 0 40 14"><circle className="dot-1" cx="7" cy="7" r="5" /><circle className="dot-2" cx="20" cy="7" r="5" /><circle className="dot-3" cx="33" cy="7" r="5" /></svg>
            Hold on, we’re filling in the colours…
          </p>
          <p className="desk-hello" aria-hidden={hello ? undefined : true}>All set! Pick a folder ✦</p>
          <button type="button" className="desk-on" onClick={onExplore} inert={ready ? undefined : true}>Keep exploring <span aria-hidden>↓</span></button>
        </div>
      </div>
    </div>
  )
}
