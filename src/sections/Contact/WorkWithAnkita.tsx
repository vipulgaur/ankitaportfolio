// Work with Ankita: four reasons to write, each with its own letter to
// edit. Nothing is sent or kept here: the visitor's own mail app does the sending.
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { Check, Copy, Mail } from 'lucide-react'
import { CONTACT_INTRO, CONTACT_TITLE, EMAIL, TEMPLATES, mailtoHref } from '../../content/site'
import { BreakableAddress } from '../../components/BreakableAddress'
import { layoutTop, smoothScrollTo } from '../../lib/useSmoothScroll'
import { SectionHead } from '../Section'
import './Contact.css'

type Draft = { subject: string; body: string }

type FittedTextProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value'> & { value: string; ref?: React.Ref<HTMLTextAreaElement | null> }

/** A text box exactly as tall as what is written in it. It never scrolls on its own,
 *  so the wheel over it always moves the page, smoothly, like everywhere else. */
function FittedText({ value, ref, ...rest }: FittedTextProps) {
  const box = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => box.current!, [])
  useLayoutEffect(() => {
    const el = box.current!
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
  }, [value])
  // a new width wraps the words differently
  useLayoutEffect(() => {
    const el = box.current!
    let width = el.clientWidth
    const watch = new ResizeObserver(() => {
      if (el.clientWidth === width) return
      width = el.clientWidth
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return <textarea ref={box} value={value} {...rest} />
}

export function WorkWithAnkita() {
  const [id, setId] = useState(TEMPLATES[0]!.id)
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => Object.fromEntries(TEMPLATES.map((t) => [t.id, { subject: t.subject, body: t.body }])))
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const fallback = useRef<HTMLTextAreaElement>(null)
  const letter = useRef<HTMLDivElement>(null)
  const draft = drafts[id]!
  const text = `To: ${EMAIL}\nSubject: ${draft.subject}\n\n${draft.body}`

  const choose = (next: string) => {
    setId(next)
    setCopied(null)
  }
  const edit = (patch: Partial<Draft>) => {
    setDrafts((d) => ({ ...d, [id]: { ...d[id]!, ...patch } }))
    setCopied(null)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied('yes')
    } catch {
      setCopied('no')
      requestAnimationFrame(() => {
        fallback.current?.focus()
        fallback.current?.select()
      })
    }
  }
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: TEMPLATES.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = (to + TEMPLATES.length) % TEMPLATES.length
    choose(TEMPLATES[next]!.id)
    tabs.current[next]?.focus()
  }

  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="contact outline-none">
      <SectionHead title={CONTACT_TITLE} titleId="contact-title">
        <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed">{CONTACT_INTRO}</p>
      </SectionHead>
      <div className="contact-desk">
        <div role="tablist" aria-label="What brings you here" aria-orientation="vertical" className="contact-tabs">
          {TEMPLATES.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => void (tabs.current[i] = el)}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={t.id === id}
              aria-controls="contact-letter"
              tabIndex={t.id === id ? 0 : -1}
              onClick={() => {
                choose(t.id)
                // stacked on a phone: bring the letter up to the visitor
                const el = letter.current!
                if (el.getBoundingClientRect().top > window.innerHeight * 0.45) smoothScrollTo(layoutTop(el) - 72, 0.9)
              }}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <span className="contact-label">{t.label}</span>
              <span className="contact-go" aria-hidden>LET’S TALK →</span>
            </button>
          ))}
        </div>
        <div ref={letter} role="tabpanel" id="contact-letter" aria-labelledby={`tab-${id}`} className="contact-letter">
          <p className="contact-to"><span>To</span> <strong><BreakableAddress>{EMAIL}</BreakableAddress></strong></p>
          <label>
            <span>Subject</span>
            <input type="text" value={draft.subject} onChange={(e) => edit({ subject: e.target.value })} />
          </label>
          <label className="contact-body">
            <span className="sr-only">Message</span>
            <FittedText value={draft.body} onChange={(e) => edit({ body: e.target.value })} />
          </label>
          <div className="contact-actions">
            <a href={mailtoHref(draft.subject, draft.body)}><Mail size={18} aria-hidden /> Open email app</a>
            <button type="button" onClick={copy}>{copied === 'yes' ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} Copy template</button>
            <p role="status">{copied === 'yes' ? 'Copied.' : copied === 'no' ? 'Your browser didn’t allow copying. The text below is selected: copy it from there.' : ''}</p>
          </div>
          {copied === 'no' && <FittedText ref={fallback} className="contact-fallback" readOnly value={text} aria-label="Template to copy" />}
        </div>
      </div>
    </section>
  )
}
