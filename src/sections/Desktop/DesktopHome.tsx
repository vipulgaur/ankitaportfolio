// One composition for the laptop preview, reveal and interactive desktop.
import { motion } from 'motion/react'
import { DESKTOP_APPS } from './desktopApps'
import { DesktopMenuBar, DesktopWallpaper, FolderIcon } from './DesktopParts'

type DesktopHomeProps = {
  /** Opens a folder window; a no-op in the non-interactive previews. */
  open?: (id: string) => void
  /** Open windows, used for the dock's running dots. */
  wins?: { id: string }[]
  narrow?: boolean
  /** Non-interactive copy for the laptop screen and the reveal veil. */
  preview?: boolean
  /** Desktop mode is on: the page is locked, and the wallpaper drifts with the pointer. */
  locked?: boolean
}

export function DesktopHome({ open = () => {}, wins = [], narrow = false, preview = false, locked = false }: DesktopHomeProps) {
  return <div data-testid="desktop-home" className="relative h-full w-full [--folder-col:clamp(7rem,6.4vw,9rem)]" inert={preview ? true : undefined}>
      <DesktopWallpaper parallax={locked} />
      <DesktopMenuBar>
        <nav aria-label="Desktop menu" className="hidden items-center gap-4 sm:flex">
          {[
            ['Work', 'strategy'],
            ['About', 'about'],
            ['Playground', 'lore'],
            ['Let’s talk', 'contact'],
          ].map(([label, id]) => (
            <button key={id} type="button" onClick={() => open(id)} className="rounded px-1.5 py-0.5 hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-aqua-deep">
              {label}
            </button>
          ))}
        </nav>
      </DesktopMenuBar>

      {/* its own scrolling only while locked: otherwise the browser's scrolling and the
          site's smooth scrolling both move the page, and it jumps back and forth */}
      <div data-lenis-prevent={locked || undefined} className="absolute inset-x-0 bottom-0 top-9 flex flex-col overflow-y-auto overscroll-contain lg:items-center lg:justify-evenly lg:overflow-hidden lg:pb-28 lg:pt-2">
        <div className="pointer-events-none relative shrink-0 px-6 pt-6 sm:pt-10 md:px-14 md:pt-16 lg:p-0 lg:text-center">
          <p data-hand className="font-hand text-[clamp(1.6rem,3.3vw,5.5rem)] lg:text-[length:min(2.6vw,5.2svh)] leading-none text-aqua-deep">Ankita Pahwa</p>
          <h2 id={preview ? undefined : "world-title"} className="mt-2 max-w-[15ch] font-display text-[clamp(2rem,4.8vw,4.6rem)] uppercase md:max-w-none md:whitespace-nowrap md:text-[length:calc((100vw-7rem)/17.9)] lg:text-[length:min(4.4vw,8.6svh)] leading-[0.95] tracking-[-0.01em]" style={{ fontVariationSettings: "'wght' 560, 'SOFT' 60, 'opsz' 144" }}>
            She lives, breathe &amp; build stories.
          </h2>
          <p data-sub className="mt-4 max-w-[46ch] text-[clamp(1.05rem,1.6vw,2.1rem)] leading-snug md:mt-6 lg:mx-auto lg:mt-[1.8svh] lg:max-w-[76vw] lg:text-[length:min(2.2vw,4.4svh)] lg:leading-[1.25] lg:text-balance text-ink/80">
            <span className="block text-[1.14em] lg:text-[1em] font-medium text-aqua-deep lg:whitespace-nowrap">Brand &amp; Content Strategist | Creative Producer | Storyteller</span>
            <span className="mt-3 block font-hand text-[1.65em] leading-none text-aqua-deep md:mt-5 lg:mt-[2.4svh]">Hi buttercup,</span>
            <span className="mt-1 block">I'm Ankita Pahwa, a strategist, creator, producer and storyteller building brands, shaping narratives and turning ideas into things people connect with.</span>
          </p>
        </div>

        {/* folders */}
        <ul
          aria-label="Folders"
          className="relative mx-3 mb-[max(1.5rem,env(safe-area-inset-bottom))] mt-auto grid shrink-0 grid-cols-3 gap-x-1 gap-y-3 pt-6 sm:grid-cols-4 sm:mx-10 sm:mb-32 sm:gap-y-5 lg:m-0 lg:flex lg:flex-wrap lg:justify-center lg:[--gap:clamp(1rem,2.6vw,4rem)] lg:max-w-[calc(6*var(--folder-col)+5*var(--gap)+2px)] lg:gap-x-(--gap) lg:gap-y-[clamp(0.25rem,1.4svh,1.25rem)] lg:p-0"
        >
          {DESKTOP_APPS.map((a, i) => (
            <motion.li
              key={a.id}
              // quick pop-in as soon as the desktop starts to show; never waits on
              // each folder being mostly on screen
              initial={false}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.05 + i * 0.025 }}
            >
              <button
                type="button"
                onClick={() => open(a.id)}
                data-folder={a.id}
                className="group flex w-full flex-col items-center gap-1 rounded-xl p-1.5 outline-none focus-visible:bg-aqua/20 lg:w-(--folder-col)"
                aria-label={`Open ${a.title}`}
              >
                <motion.span whileHover={{ y: -4, rotate: -3 }} whileTap={{ scale: 0.94 }} className="block lg:[&>svg]:h-auto lg:[&>svg]:w-[clamp(64px,min(3.9vw,7.6svh),84px)]">
                  <FolderIcon app={a} size={narrow ? 48 : 64} />
                </motion.span>
                <span className="max-w-full break-words text-center leading-tight rounded px-0.5 text-[12px] lg:break-normal lg:text-[length:clamp(12px,min(0.8vw,1.55svh),16px)] font-medium group-hover:bg-aqua-deep group-hover:text-cream group-focus-visible:bg-aqua-deep group-focus-visible:text-cream">
                  {a.title}
                </span>
              </button>
            </motion.li>
          ))}
        </ul>

        

        {/* dock */}
        <nav aria-label="Dock" className="absolute hidden sm:block bottom-5 left-1/2 z-[500] max-w-[96vw] -translate-x-1/2">
          <ul className="flex items-end gap-1.5 overflow-x-auto rounded-[22px] border border-white/60 bg-cream/85 px-3 py-2 shadow-[0_18px_40px_rgba(13,70,68,0.18)]">
            {DESKTOP_APPS.map((a) => {
              const running = wins.some((w) => w.id === a.id)
              return (
                <li key={a.id} className="relative flex flex-col items-center">
                  <motion.button
                    type="button"
                    whileHover={{ y: -8, scale: 1.18 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    onClick={() => open(a.id)}
                    title={a.title}
                    aria-label={`${a.title}${running ? ' (open)' : ''}`}
                    className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-aqua-deep"
                  >
                    <FolderIcon app={a} size={narrow ? 34 : 44} />
                  </motion.button>
                  <span aria-hidden className={`mt-0.5 size-1 rounded-full ${running ? 'bg-ink/70' : 'bg-transparent'}`} />
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </div>
}
