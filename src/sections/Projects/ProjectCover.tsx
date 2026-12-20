// A project's cover in the index: its name, its colour, nothing else.
import type { Project } from '../../content/projects'
import { journey } from './journey'
import { nameSize } from './coverType'

export function ProjectCover({ project }: { project: Project }) {
  return (
    <button
      type="button"
      className="project-cover"
      style={{ background: project.accent, color: project.ink, '--name': `${nameSize(project.name)}cqw` } as React.CSSProperties}
      onClick={(e) => journey.openNote(project.id, e.currentTarget)}
    >
      <span className="project-cover-ghost" aria-hidden>{project.name[0]}</span>
      <span className="project-cover-name">{project.name}</span>
      <span className="project-cover-category">{project.category}</span>
      <span className="project-cover-open" aria-hidden>Open note →</span>
    </button>
  )
}
