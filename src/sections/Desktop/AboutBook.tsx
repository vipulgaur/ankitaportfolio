import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Flower2, Heart, Lightbulb, Sparkles, RotateCcw } from 'lucide-react'
import '../Hero/BookPopup.css'
import './AboutBook.css'

const SKILLS = [
  'Brand positioning & communication', 'Creative and content strategy', 'Campaign conceptualisation',
  'Social media strategy', 'Storytelling & copywriting', 'Podcasting, hosting & interviews',
  'Creator collaborations', 'Partnership development & pitch strategy', 'End-to-end content production',
]
export const ABOUT_PAGES = [
  { picture: '/media/moodboard/cosy-illustrated.webp', alt: 'Ankita with a coffee and her laptop in a hand-drawn living room', title: 'A little about me', note: 'curiosity looks good on you ✦', paragraphs: [
    "I'm a creative strategist, storyteller and brand builder. Basically, I'm interested in why people care about things, what makes a story stick, and how brands can become a little more interesting than what they're selling. If you’re a sustainability-first, purpose-driven brand, you already have my undivided attention. Tell me everything from the beginning.",
  ] },
  { picture: '/media/moodboard/mics-folders.webp', alt: 'Ankita behind a row of microphones, with doodled folders around her', title: 'It started with stories', note: 'good questions. better stories.', paragraphs: [
    "My career started with stories. I spent my early years in podcasting and audio production, creating shows, interviewing people and figuring out how to make conversations worth listening to. At HT Media, I produced over 100 podcasts, and later moved into founder-led content and interviews at follow.us/startups. Somewhere along the way, I realised I wasn't just interested in telling stories. I was fascinated by the thinking behind them: the insight, the positioning, the idea that makes someone stop scrolling and pay attention.",
  ] },
  { picture: '/media/moodboard/studio-phone.webp', alt: 'Ankita on a yellow telephone, surrounded by scribbled notes', title: 'From curiosity to brands', note: 'connect the dots ↗', paragraphs: [
    "That curiosity drew me towards the world of brands, communication and storytelling. An Executive Programme in Marketing, Branding & Advertising at IIM Indore helped me bring that curiosity into a more structured practice.",
    "I went on to co-found ReUpyog, a circular technology startup, where I led brand and communication from the ground up. I worked across everything from positioning and messaging to partnership pitches, business development and on-ground campaigns. It taught me something important: a good idea is only as good as your ability to make people understand it, believe in it and act on it.",
  ] },
  { picture: '/media/moodboard/cosy-lineart.webp', alt: 'Ankita with her laptop on a sofa sketched in red line', title: 'Building things people care about', note: 'a little intention goes a long way ♡', paragraphs: [
    "More recently, I led marketing and brand communication for Rendvo, a meet-first dating app launching in London. I worked on its positioning, narrative, creative direction, social strategy and launch communication, taking the brand from an early-stage idea to a recognisable digital presence.",
    "Alongside all of this, I've built my own creator platform around sustainable fashion, clean beauty and more conscious ways of living. I've collaborated with 100+ sustainable fashion and beauty brands, and it's given me a perspective I bring into my work: sustainability shouldn't feel like a lecture. It should feel like something people want to be part of.",
  ] },
  { picture: '/media/moodboard/desk-travel.webp', alt: 'Ankita at her desk with travel photos and doodles', title: 'The bigger story', note: 'ideas → things that happen', paragraphs: [
    "Today, my work sits somewhere between creative strategy, brand communication, content and storytelling. I love finding the bigger story a brand isn't telling yet, turning it into a clear direction, and then figuring out how to bring that idea to life, whether that's through a campaign, a content series, a social strategy, a partnership or a conversation.",
    "I'm equally happy in the big-picture brainstorming room and in the details of a script, a deck or a content calendar. I like asking questions, connecting dots and making things happen.",
    "And outside work? I'm usually documenting something, collecting stories, falling down a rabbit hole about a brand, or romanticising a really good secondhand find.",
  ] },
  { picture: '/media/moodboard/desktop-collage.webp', alt: 'A collage of Ankita at work with notes and scribbles', title: 'WHAT I BRING TO THE TABLE', note: 'A little bit of everything, with a lot of intention.', paragraphs: [
    "If there's one thing that connects everything I've done, it's this: I'm always looking for the story beneath the surface.",
    "Glad you're here. Have a look around the other folders of my desktop.",
  ], skills: SKILLS },
]

/** Left side of a spread: one of Ankita's doodled pictures, taped in. */
function PicturePage({ index }: { index: number }) {
  const { picture, alt } = ABOUT_PAGES[index]!
  return <div className="about-book-page about-book-page-left">
    <figure className={`about-book-photo ${index % 2 ? 'about-book-photo-tilted' : ''}`}><img src={picture} alt={alt} decoding="sync" draggable={false} /></figure>
    <div className="about-book-doodles" aria-hidden="true"><Flower2 /><Sparkles /><Heart /><Lightbulb /></div>
  </div>
}

/** Right side of a spread: the chapter itself. */
function StoryPage({ index }: { index: number }) {
  const page = ABOUT_PAGES[index]!
  return <article className="about-book-page about-book-page-right">
    {/* one page at a time on phones: the picture moves in here */}
    <img className="about-book-inline-photo" src={page.picture} alt="" draggable={false} />
    <span className="about-book-chapter">THE ANKITA NOTES / {String(index + 1).padStart(2, '0')}</span>
    <h4>{page.title}</h4>
    <p className="about-book-scribble">{page.note}</p>
    {page.skills && <ul>{page.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>}
    {page.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    <span className="about-book-folio">Ankita Pahwa <span>{index + 1} / {ABOUT_PAGES.length}</span></span>
  </article>
}

/** The turning sheet is cut into strips, each hinged on the one before, so it bends like paper. */
const STRIPS = 10
function Strip({ at, front, back }: { at: number; front: number; back: number }) {
  return <div className="about-book-strip">
    <div className="about-book-face"><div style={{ left: `calc(${-100 * at}% + ${0.7 * at}px)` }}><StoryPage index={front} /></div></div>
    <div className="about-book-face about-book-face-back"><div style={{ left: `calc(${-100 * (STRIPS - 1 - at)}% + ${0.7 * (STRIPS - 1 - at)}px)` }}><PicturePage index={back} /></div></div>
    {at < STRIPS - 1 && <Strip at={at + 1} front={front} back={back} />}
  </div>
}

function FittedPage({ children }: { children: React.ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const frame = viewport.current
    const sheet = content.current
    if (!frame || !sheet) return
    const fit = () => {
      const scale = Math.min(1, frame.clientHeight / Math.max(1, sheet.offsetHeight))
      sheet.style.transform = `scale(${scale})`
      sheet.style.left = `${(frame.clientWidth - sheet.offsetWidth * scale) / 2}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [])
  return <div ref={viewport} className="about-book-fit"><div ref={content} className="about-book-fit-content">{children}</div></div>
}

export function AboutBook() {
  const [opened, setOpened] = useState(false)
  const [opening, setOpening] = useState(false)
  const [page, setPage] = useState(0)
  const [turn, setTurn] = useState<number | null>(null)
  const busy = opening || turn !== null
  const go = (next: number) => {
    if (!busy && next >= 0 && next < ABOUT_PAGES.length && next !== page) setTurn(next)
  }
  // scrolling turns the pages, one per gesture: a trackpad keeps sending wheel
  // events after the fingers lift, and that must not flip through the whole book
  const wheel = useRef({ sum: 0, last: 0, turned: 0 })
  const onWheel = (event: React.WheelEvent) => {
    const w = wheel.current
    const now = performance.now()
    const paused = now - w.last > 160
    w.last = now
    if (paused) { w.sum = 0; w.turned = 0 }
    if (busy || now - w.turned < 1700) return
    w.sum += event.deltaMode === 1 ? event.deltaY * 30 : event.deltaY
    if (Math.abs(w.sum) < 40) return
    go(page + Math.sign(w.sum))
    w.sum = 0
    w.turned = now
  }
  // have the neighbouring pictures ready before their page turns
  useEffect(() => {
    if (!opened) return
    for (const index of [page - 1, page + 1]) {
      const next = ABOUT_PAGES[index]
      if (next) new Image().src = next.picture
    }
  }, [opened, page])
  if (!opened) return <div className="about-book-intro">
    <Flower2 className="about-book-intro-flower" aria-hidden="true" />
    <h4>HI BUTTERCUP!</h4>
    <p>I'm Ankita. I make ideas happen, stories matter and occasionally turn a random observation into an entire campaign.</p>
    <span className="about-book-scribble">a few pages from my world ♡</span>
    <button type="button" className="book-open" onClick={() => { setOpened(true); setOpening(true) }}>OPEN <ArrowRight size={18} /></button>
  </div>
  return <div className="about-book-reader" onWheel={onWheel}>
    <FittedPage>
    <div className="about-book-stage" data-testid="about-book" data-state={busy ? 'turning' : 'ready'}>
      {/* what lies flat on either side; the turning sheet covers the change */}
      <div className="about-book-left" style={{ visibility: opening ? 'hidden' : undefined }}><PicturePage index={turn !== null && turn < page ? turn : page} /></div>
      <div className="about-book-right"><StoryPage index={turn !== null && turn > page ? turn : page} /></div>
      {opening && <div className="about-book-cover" data-testid="about-book-cover" onAnimationEnd={(event) => { if (event.target === event.currentTarget) setOpening(false) }} aria-hidden="true">
        <div className="about-book-cover-front"><span>THE ANKITA NOTES</span><strong>ideas.<br />stories.<br /><em>a little me.</em></strong><Flower2 /><span>by Ankita Pahwa ♡</span></div>
        <div className="about-book-cover-back"><PicturePage index={page} /></div>
      </div>}
      {/* going back is the same sheet, played in reverse */}
      {turn !== null && <div key={`${page}-${turn}`} className={`about-book-turn ${turn < page ? 'about-book-backwards' : ''}`} data-testid="about-book-turn" aria-hidden="true" onAnimationEnd={(event) => { if (event.target === event.currentTarget) { setPage(turn); setTurn(null) } }}>
        <Strip at={0} front={Math.min(page, turn)} back={Math.max(page, turn)} />
      </div>}
    </div>
    </FittedPage>
    <p className="about-book-status" role="status" aria-live="polite">Page {page + 1} of {ABOUT_PAGES.length} · {ABOUT_PAGES[page]!.title}</p>
    <div className="little-book-footer">
      <button type="button" aria-label="Previous biography page" disabled={busy || page === 0} onClick={() => go(page - 1)}><ArrowLeft size={18} /></button>
      <span className="about-book-scribble">scroll or tap to turn the page</span>
      <button type="button" aria-label="Next biography page" disabled={busy || page === ABOUT_PAGES.length - 1} onClick={() => go(page + 1)}><ArrowRight size={18} /></button>
    </div>
    <button type="button" className="book-reopen" disabled={busy} onClick={() => { setPage(0); setOpening(true) }}><RotateCcw size={15} /> Read from the beginning</button>
  </div>
}
