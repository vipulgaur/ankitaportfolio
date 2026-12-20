export type HeroProject = {
  /** Display title, rolled in letter by letter at bottom-left. */
  title: string
  /** One-line descriptor shown in mono under the title (scrambles in). */
  subtitle: string
  /** Card image. Portrait ~4:5 works best; any aspect is cover-fitted by the shader. */
  image: string
  /** Hex accent. The whole scene (rims, floor ring, glow) eases to this color when featured. */
  accent: string
  /** Optional link, opened in a new tab on click. */
  href?: string
  /** Optional action on click (takes precedence over href). */
  onOpen?: () => void
}
