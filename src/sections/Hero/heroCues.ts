// Every moment the website reacts to in the hero video, in media seconds.
// Source: public/media/ankita-hero-intro.mp4 (Ankita searching her tote: a
// yellow book, a tripod, then her laptop).
// Measured frame by frame from the source video (24 fps, frame n is at (n-1)/24 s).
// The GSAP master timeline is laid out on these times and then driven by the
// video's own clock, so the page can never drift from what Ankita is doing.

export const VIDEO = { duration: 10, fps: 24, width: 1920, height: 1080 } as const

export const HERO_CUES = {
  introNote: 0.3,
  /** she is looking into the tote, and says what for */
  laptopSearchNote: 1.2,
  /** the yellow book comes up out of the tote (frame 59) */
  bookFound: 2.42,
  /** the book leaves her hand (frame 72) */
  nameThrow: 2.96,
  /** book at the top of its arc, upper left (frame 79) */
  nameApex: 3.25,
  nameSettled: 4.15,
  /** the tripod comes out of the tote (frame 110) */
  tripodFound: 4.54,
  /** tripod leaves her hand (frame 120) */
  flowerThrow: 4.96,
  /** tripod at the top of its arc, upper middle (frame 127) */
  flowerApex: 5.25,
  flowersSettled: 6.1,
  identityReveal: 6.0,
  /** laptop comes out of the tote (frame 159) */
  laptopFound: 6.58,
  /** laptop leaves her hands (frame 182) */
  laptopThrow: 7.54,
  /** lid starts to open mid-air (frame 200) */
  laptopOpening: 8.29,
  /** screen is front-facing and trackable (frame 205) */
  desktopReveal: 8.5,
  finalHold: 9.95,
} as const

export type HeroPhase = 'loading' | 'intro' | 'identity' | 'flowers' | 'laptop' | 'ready'

export function phaseAt(t: number): Exclude<HeroPhase, 'loading'> {
  if (t < HERO_CUES.nameThrow) return 'intro'
  if (t < HERO_CUES.flowerThrow) return 'identity'
  if (t < HERO_CUES.laptopFound) return 'flowers'
  if (t < HERO_CUES.finalHold) return 'laptop'
  return 'ready'
}
