// The giant "Ankita Pahwa", in the rear layer of the stage (stage px): a
// masthead across the top of her room, set in the site's display serif
// (Fraunces). Her head comes up in front of it: the video's foreground
// cut-out is drawn over it.
//
// Wrappers, so the video timeline, scroll and cursor never share a transform:
//   [data-name-mouse] > p[data-name] (font axes) > [data-letter-scroll] > [data-letter] (thrown in)
// The "ı" is dotless; its dot is a sunflower that arrives with the tripod.
import gsap from 'gsap'
import { sunflower } from './flowers'

export const NAME_WORDS = [['A', 'n', 'k', 'ı', 't', 'a'], ['P', 'a', 'h', 'w', 'a']]
export const NAME_LETTER_COUNT = NAME_WORDS.flat().length

/** Placement of the name, stage px. */
export const NAME_BOX = { x: 168, y: 78, fontSize: 228 }

/** Fraunces axes at rest and fully scrolled. */
export const NAME_WGHT = [560, 900] as const
export const NAME_SOFT = [40, 100] as const
export const nameAxes = (w: number, s: number) => `'wght' ${w}, 'SOFT' ${s}, 'opsz' 144`

export function HeroTypography() {
  return (
    <div data-name-mouse aria-hidden className="absolute select-none" style={{ left: NAME_BOX.x, top: NAME_BOX.y }}>
      <p
        data-name
        className="whitespace-nowrap font-display leading-[0.9] tracking-[-0.03em] text-aqua-deep [text-shadow:0_2px_24px_rgba(251,247,234,0.35)]"
        style={{ fontSize: NAME_BOX.fontSize, fontVariationSettings: nameAxes(NAME_WGHT[0], NAME_SOFT[0]) }}
      >
        {NAME_WORDS.map((word, w) => (
          <span key={w}>
            {/* a fixed gap: the letters are inline-blocks, so a plain space would collapse */}
            {w > 0 && <span className="inline-block w-[0.26em]" />}
            {word.map((c, i) => (
              <span key={i} data-letter-scroll className="relative inline-block">
                <span data-letter className="inline-block">
                  {c}
                </span>
                {c === 'ı' && (
                  // centred on Fraunces' own tittle position for this weight
                  <span
                    className="pointer-events-auto absolute left-[calc(50%+0.015em)] top-[0.055em] w-[0.34em] -translate-x-1/2"
                    onMouseEnter={(e) => gsap.to(e.currentTarget.firstElementChild, { rotation: '+=180', duration: 1.2, ease: 'expo.out' })}
                  >
                    <span data-idot className="block">
                      <img
                        src={sunflower}
                        alt=""
                        draggable={false}
                        className="block w-full select-none drop-shadow-[0_6px_8px_rgba(60,40,0,0.25)]"
                      />
                    </span>
                  </span>
                )}
              </span>
            ))}
          </span>
        ))}
      </p>
    </div>
  )
}
