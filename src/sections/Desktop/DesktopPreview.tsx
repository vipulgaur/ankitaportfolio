// The desktop on the laptop screen inside the hero video. It is laid out at the
// visitor's own window size, so it is the same picture as the real desktop; the hero
// maps its box onto the laptop's glass and opens it out to the window.
import { DesktopHome } from './DesktopHome'

export const DesktopPreview = () => (
  <div data-testid="laptop-desktop-fit" className="h-full w-full bg-cream text-ink">
    <DesktopHome preview />
  </div>
)
