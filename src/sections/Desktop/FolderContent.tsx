// What the desktop's own folders hold. The ones that are a note, with or without a
// deck behind it, open as that note instead, and the Lore as its jar (see AnkitaDesktop).
import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { PROJECTS, STRATEGY, projectById, type Project } from '../../content/projects'
import { CHANNELS } from '../../content/site'
import { goToSection } from '../../lib/goTo'
import { BreakableAddress } from '../../components/BreakableAddress'
import { Doodle } from '../../components/doodles/Doodle'
import { PagedSheet, useTurnPage } from '../../components/reading/PagedSheet'
import { ProjectCover } from '../Projects/ProjectCover'
import '../Projects/Notes.css'
import './Folders.css'

/** Four covers: one row of them, or two by two on a phone. */
function Covers({ projects, from = 1 }: { projects: Project[]; from?: number }) {
  return (
    <ul className="cover-grid">
      {projects.map((p, i) => <li key={p.id}><ProjectCover project={p} number={from + i} /></li>)}
    </ul>
  )
}

/** Takes the visitor on to the index: the sheet turns its page. */
function ToIndex() {
  const turn = useTurnPage()
  return <button type="button" className="strategy-scroll" onClick={() => turn(1)}>{STRATEGY.scroll}</button>
}

/** Communication & Creative Strategy: the opening statement, then the index. */
function StrategyFolder({ corner }: { corner: ReactNode }) {
  return (
    <PagedSheet corner={corner} ideal={() => 680} doodles={['star', 'squiggle', 'heart', 'flower', 'burst']}>
      <section className="strategy-hero">
        <h4>{STRATEGY.hero}</h4>
        <div className="strategy-copy">
          {STRATEGY.copy.map((p) => <p key={p}>{p}</p>)}
        </div>
        <p className="strategy-descriptor">{STRATEGY.descriptor}</p>
        <ToIndex />
      </section>
      <section className="strategy-index">
        <h4 className="folder-title">{STRATEGY.index}<Doodle name="bulb" /></h4>
        <Covers projects={PROJECTS.slice(0, 4)} />
        <Covers projects={PROJECTS.slice(4)} from={5} />
      </section>
    </PagedSheet>
  )
}

/** The ZIP's Brand Thinking folder is empty for now. Until its own material
 *  arrives it holds the four brand projects Ankita listed under it before. */
const BRAND = ['reupyog', 'doodlage', 'uppercase', 'air-india'].map((id) => projectById(id)!)
/** As tall as its one row of covers (two on a phone) and the title above them. */
const brandHeight = (width: number) => 178 + (width < 648 ? (width - 60) * 1.25 + 12 : ((Math.min(width, 1180) - 182) / 4) * 1.25)
function BrandFolder({ corner }: { corner: ReactNode }) {
  return (
    <PagedSheet corner={corner} ideal={brandHeight} doodles={['heart', 'squiggle', 'star', 'flower', 'arrow']}>
      <section className="brand-folder">
        <h4 className="folder-title">Brand Thinking<Doodle name="bulb" /></h4>
        <Covers projects={BRAND} />
      </section>
    </PagedSheet>
  )
}

function OnlineFolder({ corner }: { corner: ReactNode }) {
  return (
    <PagedSheet corner={corner} doodles={['star', 'squiggle', 'heart', 'bubble', 'hash']}>
      <div className="note-text">
        <Doodle name="globe" className="note-mark" />
        <h4 className="note-title">FIND ME ONLINE</h4>
        <p className="note-sub">A few places you can find me.</p>
        <ul className="channels">
          {CHANNELS.map((c) => (
            <li key={c.handle}>
              <a href={c.href} target={c.href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer">
                <span>{c.label}</span><strong><BreakableAddress>{c.handle}</BreakableAddress></strong><ArrowUpRight size={18} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="note-cta" onClick={() => goToSection('contact')}>SAY HELLO <span aria-hidden>→</span></button>
      </div>
    </PagedSheet>
  )
}

/** `close` is the button for the sheet's corner. */
export function FolderContent({ id, close }: { id: string; close: ReactNode }) {
  switch (id) {
    case 'strategy': return <StrategyFolder corner={close} />
    case 'brand': return <BrandFolder corner={close} />
    case 'online': return <OnlineFolder corner={close} />
    default: return null
  }
}
