// The two folders whose note leads out to the work itself rather than to a deck.
// Hosting & Interviews: her note, the founder series as one destination, then the
// episodes, every row one link from end to end. Podcast Production: her note and
// where to listen.
import { ArrowUpRight, Headphones, Play } from 'lucide-react'
import { EPISODES, INTERVIEW_SERIES, PODCAST_LINK } from '../../content/site'
import { NoteText } from './NoteText'

export function HostingNote() {
  return (
    <NoteText id="hosting">
      <a className="series-card" href={INTERVIEW_SERIES.href} target="_blank" rel="noreferrer">
        <span className="series-name">{INTERVIEW_SERIES.name}</span>
        <span className="series-cta">Explore the full interview series <ArrowUpRight size={20} aria-hidden /></span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <ol className="episodes">
        {EPISODES.map((e, i) => {
          const watch = e.platform === 'YouTube'
          return (
            <li key={e.href}>
              <a href={e.href} target="_blank" rel="noreferrer">
                <span className="episode-no" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                <span className="episode-title">{e.title}<small>{e.platform}</small></span>
                <span className="episode-go">{watch ? <Play size={14} aria-hidden /> : <Headphones size={14} aria-hidden />}{watch ? 'Watch' : 'Listen'}</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          )
        })}
      </ol>
    </NoteText>
  )
}

export function PodcastNote() {
  return (
    <NoteText id="podcasts">
      <a className="note-cta" href={PODCAST_LINK} target="_blank" rel="noreferrer">
        Explore my podcast work <ArrowUpRight size={19} aria-hidden /><span className="sr-only">(opens in a new tab)</span>
      </a>
    </NoteText>
  )
}
