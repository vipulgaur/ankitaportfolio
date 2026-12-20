// The end of the page: shortcuts to everything on it. Three lists under a wave, which
// fold away behind a chevron on small screens and stand open side by side on wide ones.
// A folder opened from here closes back to here.
import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { CHANNELS, EMAIL, NUMBERS_TITLE, PHOTOS_TITLE } from '../../content/site'
import { BreakableAddress } from '../../components/BreakableAddress'
import { Logo } from '../../components/Logo'
import { Doodle } from '../../components/doodles/Doodle'
import { goToSection } from '../../lib/goTo'
import { DESKTOP_APPS, PROFILE, openDesktopApp } from '../Desktop/desktopApps'
import { FolderIcon } from '../Desktop/DesktopParts'
import './Closing.css'

const LINKS: [label: string, section: string][] = [
  ['Home', 'top'],
  ['My Desktop', 'world'],
  ['Selected Work', 'work'],
  [NUMBERS_TITLE, 'numbers'],
  [PHOTOS_TITLE, 'photos'],
  ['My Idea Vault', 'ideas'],
  ['A little detour', 'bag'],
]
const WIDE = '(min-width: 900px)'
const YEAR = new Date().getFullYear()

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  useEffect(() => {
    const m = window.matchMedia(WIDE)
    const update = () => setWide(m.matches)
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [])
  return wide
}

export function Closing() {
  const wide = useWide()
  const [open, setOpen] = useState<string | null>(null)
  const group = (id: string, title: string, children: ReactNode) => {
    const shown = wide || open === id
    return (
      <div className="closing-group" data-group={id} data-open={shown || undefined}>
        <h3>
          {wide ? title : (
            <button type="button" aria-expanded={shown} aria-controls={`closing-${id}`} onClick={() => setOpen(shown ? null : id)}>
              {title}<ChevronDown size={22} aria-hidden />
            </button>
          )}
        </h3>
        <div id={`closing-${id}`} className="closing-fold" inert={!shown}><div>{children}</div></div>
      </div>
    )
  }
  return (
    <footer id="shortcuts" tabIndex={-1} aria-labelledby="shortcuts-title" className="closing">
      <svg className="closing-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden><path d="M0 120V78C190 8 420 -8 700 34S1210 112 1440 40V120Z" /></svg>
      <div className="closing-head">
        <h2 id="shortcuts-title" className="sr-only">Shortcuts</h2>
        <div className="closing-mark">
          <span className="closing-logo"><Logo label="" /></span>
          <p>{PROFILE.name}</p>
          <Doodle name="heart" /><Doodle name="star" />
        </div>
        <p className="closing-roles">Brand &amp; Content Strategist | Creative Producer | Storyteller</p>
      </div>
      <div className="closing-groups">
        {group('links', 'Quick Links', (
          <ul>{LINKS.map(([label, id]) => <li key={id}><button type="button" className="closing-link" onClick={() => goToSection(id)}>{label}</button></li>)}</ul>
        ))}
        {group('folders', 'Folders', (
          <ul className="closing-folders">
            {DESKTOP_APPS.map((app) => (
              <li key={app.id}>
                <button type="button" data-folder={app.id} aria-label={`Open ${app.title}`} onClick={() => openDesktopApp(app.id)}><FolderIcon app={app} /><span>{app.title}</span></button>
              </li>
            ))}
          </ul>
        ))}
        {group('contact', 'Contact Me', (
          <>
            <ul>
              {CHANNELS.filter((c) => c.label !== 'Website').map((c) => (
                <li key={c.href}>
                  <a className="closing-link" href={c.href} target={c.handle === EMAIL ? undefined : '_blank'} rel="noreferrer">
                    <small>{c.label}</small><BreakableAddress>{c.handle}</BreakableAddress>
                  </a>
                </li>
              ))}
            </ul>
            <button type="button" className="closing-talk" onClick={() => goToSection('contact')}>Let’s talk <span aria-hidden>→</span></button>
          </>
        ))}
      </div>
      <div className="closing-bar">
        <p>Copyright © {YEAR} {PROFILE.name}. All rights reserved.</p>
        <p>Built with <span role="img" aria-label="love">❤️</span> by <a href="https://www.instagram.com/beingdheet" target="_blank" rel="noreferrer">@beingdheet</a></p>
      </div>
    </footer>
  )
}
