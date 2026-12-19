// A project's cover: its name, its colour, nothing else. The same design is
// drawn on canvas for the ring in Featured Highlights (Work/covers.ts).
import type { Project } from '../../content/projects'
import { journey } from './journey'
import { nameSize } from './coverType'

export function ProjectCover({ project, number }: { project: Project; number: number }) {
  return (
    <button
      type="button"
      className="project-cover"
      style={{ background: project.accent, color: project.ink, '--name': `${nameSize(project.name)}cqw` } as React.CSSProperties}
      onClick={(e) => journey.openNote(project.id, e.currentTarget)}
    >
      <span className="project-cover-ghost" aria-hidden>{project.name[0]}</span>
      <span className="project-cover-top" aria-hidden>{String(number).padStart(2, '0')}</span>
      <span className="project-cover-name">{project.name}</span>
      <span className="project-cover-category">{project.category}</span>
      <span className="project-cover-open" aria-hidden>Open note →</span>
    </button>
  )
}
