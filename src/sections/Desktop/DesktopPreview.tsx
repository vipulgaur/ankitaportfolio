// The desktop on the laptop screen inside the hero video. It is laid out at the
// visitor's own window width, so it is the same picture as the real desktop;
// the hero maps its box onto the laptop's glass and opens it out to the window.
import { useEffect, useState } from 'react'
import { DesktopHome } from './DesktopHome'

const NARROW = '(max-width: 1023px)'

export function DesktopPreview() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)
  useEffect(() => {
    const m = window.matchMedia(NARROW)
    const update = () => setNarrow(m.matches)
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [])
  return (
    <div data-testid="laptop-desktop-fit" className="h-full w-full bg-cream text-ink">
      <DesktopHome preview narrow={narrow} />
    </div>
  )
}
