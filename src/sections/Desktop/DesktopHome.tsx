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
}

const MENU = [
  ['Work', 'strategy'],
  ['About', 'about'],
  ['Playground', 'lore'],
  ['Let’s talk', 'contact'],
] as const

export function DesktopHome({ open = () => {}, onExplore, preview = false }: DesktopHomeProps) {
  return (
    <div data-testid="desktop-home" className="desk" inert={preview ? true : undefined}>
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
          <h2 id={preview ? undefined : 'world-title'}>She lives, breathe &amp; build stories.</h2>
          <p className="desk-roles">Brand &amp; Content Strategist | Creative Producer | Storyteller</p>
          <p className="desk-line">I'm Ankita Pahwa, a strategist, creator, producer and storyteller building brands, shaping narratives and turning ideas into things people connect with.</p>
        </div>
        <ul aria-label="Folders" className="desk-folders">
          {DESKTOP_APPS.map((app) => (
            <li key={app.id}>
              <button type="button" onClick={() => open(app.id)} data-folder={app.id} aria-label={`Open ${app.title}`}>
                <FolderIcon app={app} />
                <span>{app.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="desk-on" onClick={onExplore}>Keep exploring <span aria-hidden>↓</span></button>
      </div>
    </div>
  )
}
