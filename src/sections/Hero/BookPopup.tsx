import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, ArrowLeft, ArrowRight, RotateCcw, Sparkles, Maximize2 } from 'lucide-react'
import DECK from './bookDeck.json'
import './BookPopup.css'

type DeckPage = (typeof DECK)[number]
function BookPage({ page, side }: { page: DeckPage; side: 'left' | 'right' }) {
  return <div className={`book-page book-page-${side}`} aria-hidden="true">
    <img className="book-deck-image" src={page.url} width={2200} height={1238} alt="" draggable={false} />
  </div>
}

function AnimatedBook() {
  const [page, setPage] = useState(0)
  const [opening, setOpening] = useState(true)
  const [enlarged, setEnlarged] = useState(false)
  const [turn, setTurn] = useState<{ from: number; to: number; direction: 'next' | 'previous' } | null>(null)
  const current = DECK[page]!
  const busy = opening || turn !== null
  useEffect(() => {
    // Only warm neighbouring pages; never download the whole deck on arrival.
    for (const index of [page - 1, page + 1]) {
      const next = DECK[index]
      if (next) { const image = new Image(); image.src = next.url }
    }
  }, [page])
  function goTo(to: number) {
    if (busy || to < 0 || to >= DECK.length || to === page) return
    setEnlarged(false)
    setTurn({ from: page, to, direction: to > page ? 'next' : 'previous' })
  }
  const left = turn?.direction === 'previous' ? DECK[turn.to]! : current
  const right = turn?.direction === 'next' ? DECK[turn.to]! : current

  return <>
    {enlarged ? <div className="book-reading-view">
      <p>Scroll across the page to read every detail.</p>
      <div className="book-reading-scroll" tabIndex={0} role="region" aria-label="Enlarged deck page"><img src={current.url} width={2200} height={1238} alt={`Deck page ${current.number}: ${current.title}`} /></div>
      <button type="button" className="book-reopen" onClick={() => setEnlarged(false)}>Back to book</button>
    </div> : <div className="little-book-stage" data-testid="animated-book" data-state={opening ? 'opening' : turn ? 'turning' : 'ready'}>
      <div className="book-table-label">ANKITA PAHWA / SOCIAL MEDIA</div>
      <div className="book-object" role="img" aria-label={`Deck page ${current.number}: ${current.title}`}>
        <div className="book-spread"><BookPage page={left} side="left" /><BookPage page={right} side="right" /></div>
        <div className="book-spine" aria-hidden="true" />
        {opening && <div className="book-turn-sheet book-cover-sheet" data-testid="book-cover" onAnimationEnd={(event) => { if (event.target === event.currentTarget) setOpening(false) }} aria-hidden="true">
          <div className="book-sheet-face book-cover-front"><span>THE SOCIAL MEDIA BOOK</span><strong>ideas.<br />stories.<br /><em>connection.</em></strong><Sparkles /><small>by Ankita Pahwa</small></div>
          <div className="book-sheet-face book-sheet-back"><BookPage page={DECK[0]!} side="left" /></div>
        </div>}
        {turn && <div key={`${turn.from}-${turn.to}`} className={`book-turn-sheet book-turn-${turn.direction}`} data-testid="book-turn" onAnimationEnd={(event) => { if (event.target === event.currentTarget) { setPage(turn.to); setTurn(null) } }} aria-hidden="true">
          <div className="book-sheet-face"><BookPage page={DECK[turn.from]!} side={turn.direction === 'next' ? 'right' : 'left'} /></div>
          <div className="book-sheet-face book-sheet-back"><BookPage page={DECK[turn.to]!} side={turn.direction === 'next' ? 'left' : 'right'} /></div>
        </div>}
      </div>
      <p className="book-table-note">a little thinking behind the content ✦</p>
    </div>}
    <div className="book-reader-caption" role="status" aria-live="polite"><strong>{current.title}</strong><span>Page {page + 1} of {DECK.length}</span></div>
    <footer className="little-book-footer">
      <button type="button" aria-label="Previous page" disabled={busy || page === 0} onClick={() => goTo(page - 1)}><ArrowLeft size={17} /></button>
      <label className="book-page-picker">Page <select aria-label="Go to page" value={page} disabled={busy} onChange={(event) => goTo(Number(event.target.value))}>{DECK.map((item, index) => <option key={item.number} value={index}>{item.number} / {DECK.length}</option>)}</select></label>
      <button type="button" aria-label="Next page" disabled={busy || page === DECK.length - 1} onClick={() => goTo(page + 1)}><ArrowRight size={17} /></button>
    </footer>
    {!enlarged && <button className="book-reopen" type="button" disabled={busy} onClick={() => setEnlarged(true)}><Maximize2 size={14} /> Enlarge page</button>}
    <details className="book-page-text"><summary>Read page text</summary><p>{current.text}</p>{page === DECK.length - 1 && <a href="mailto:workwithankitabawa@gmail.com">workwithankitabawa@gmail.com</a>}</details>
    <button className="book-reopen" type="button" disabled={busy} onClick={() => { setPage(0); setEnlarged(false); setOpening(true) }}><RotateCcw size={14} /> Open it again</button>
  </>
}

function BookContents() {
  const [opened, setOpened] = useState(false)
  return <>
    <header className="little-book-header"><div><p className="little-book-eyebrow">THE THINKING BEHIND THE CONTENT</p><Dialog.Title className="little-book-title">Ankita’s Social Media Book</Dialog.Title></div><Dialog.Close className="little-book-close" aria-label="Close book"><X size={22} /></Dialog.Close></header>
    <Dialog.Description className={opened ? 'little-book-description' : 'book-intro-heading'}>{opened ? 'Strategy, stories and the work. Turn the pages at your own pace.' : 'A little context before you dive in.'}</Dialog.Description>
    {opened ? <AnimatedBook /> : <div className="book-introduction">
      <p>I’m Ankita. I’m a social media strategist, content producer and someone who genuinely enjoys figuring out why people connect with certain brands and scroll past others.</p>
      <p>I like the thinking behind the content as much as the content itself. The big ideas, the tiny details, the storytelling, the strategy and the occasional experiment that works better than expected.</p>
      <p>Have a look around. I'd love to know what you're building, too.</p>
      <p className="book-love">Love Love</p>
      <button type="button" className="book-open" onClick={() => setOpened(true)}>OPEN <ArrowRight size={18} /></button>
    </div>}
  </>
}

export function BookPopup() {
  return <Dialog.Root>
    <Dialog.Trigger asChild><button type="button" className="little-book-trigger" aria-label="Open Ankita’s social media book"><span className="little-book-mini" aria-hidden="true"><span className="little-book-star">✦</span><span>ideas &<br />stories</span><span className="little-book-mini-flower">✿</span></span><span className="little-book-hint">open me ↗</span></button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="little-book-overlay" /><Dialog.Content className="little-book-popup" data-lenis-prevent><BookContents /></Dialog.Content></Dialog.Portal>
  </Dialog.Root>
}
