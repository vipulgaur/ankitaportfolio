// The tiny desktop shown on the laptop screen inside the hero video. It is a
// fixed 1280x805 layout (the screen's aspect) mapped onto the screen with a
// homography, so type is set large to stay legible at laptop size.
import { DESKTOP_APPS } from './desktopApps'
import { DesktopMenuBar, DesktopWallpaper, FolderIcon } from './DesktopParts'

export const PREVIEW_W = 1280
export const PREVIEW_H = 805

const SHOWN = ['brand-strategy', 'campaigns', 'social', 'podcasts', 'interviews', 'creator', 'playground', 'contact']

export function DesktopPreview() {
  const apps = SHOWN.map((id) => DESKTOP_APPS.find((a) => a.id === id)!)
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-cream" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <DesktopWallpaper />
      {/* camera notch, like the real screen */}
      <div className="absolute left-1/2 top-0 z-20 h-[30px] w-[150px] -translate-x-1/2 rounded-b-[14px] bg-[#111]" />
      <DesktopMenuBar compact />
      <div className="relative px-[64px] pt-[64px]">
        <p className="font-hand text-[46px] leading-none text-aqua-deep">Ankita Pahwa</p>
        <p className="mt-3 max-w-[740px] font-display text-[66px] uppercase leading-[0.95] tracking-[-0.01em] text-ink" style={{ fontVariationSettings: "'wght' 560, 'SOFT' 60, 'opsz' 144" }}>
          She lives, breathe &amp; build stories.
        </p>
        <p className="mt-5 max-w-[640px] font-sans text-[26px] leading-[1.3] text-ink/70">
          A creative mind with a strategic head. Building brands, shaping narratives and making ideas happen.
        </p>
      </div>
      <div className="absolute right-[56px] top-[78px] grid grid-cols-2 gap-x-[34px] gap-y-[10px]">
        {apps.map((a) => (
          <div key={a.id} className="flex w-[150px] flex-col items-center gap-2">
            <FolderIcon app={a} size={96} />
            <span className="max-w-full truncate rounded-md px-1 text-center font-sans text-[22px] font-medium text-ink">{a.file}</span>
          </div>
        ))}
      </div>
      <div className="absolute bottom-[140px] left-[70px] w-[300px] rotate-[-4deg] bg-lemon px-7 py-6 font-hand text-[44px] leading-[1.05] text-ink shadow-[0_14px_30px_rgba(0,0,0,0.14)]">
        Wait, I have an idea.
      </div>
      <div className="absolute bottom-[150px] left-[430px] flex items-center gap-4 rounded-full bg-ink px-9 py-5 font-sans text-[30px] font-medium text-cream shadow-[0_16px_40px_rgba(13,107,104,0.35)]">
        Explore my world <span aria-hidden>→</span>
      </div>
      <div className="absolute bottom-[26px] left-1/2 flex -translate-x-1/2 gap-[14px] rounded-[28px] bg-cream/85 px-5 py-3">
        {DESKTOP_APPS.slice(0, 9).map((a) => (
          <FolderIcon key={a.id} app={a} size={64} />
        ))}
      </div>
    </div>
  )
}
