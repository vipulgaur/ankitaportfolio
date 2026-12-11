// Her films play silently: the hero videos carry no audio track, and every
// media element is kept muted (which also lets browsers autoplay them).
// `bindMedia` and `playMedia` are the one place videos are started from.

/** Keep a media element silent. Returns the unbind. */
export function bindMedia(el: HTMLMediaElement | null) {
  if (!el) return () => {}
  el.muted = true
  el.defaultMuted = true
  return () => {}
}

/** Play silently. Rejects only if the browser refuses even muted playback. */
export async function playMedia(el: HTMLMediaElement) {
  el.muted = true
  await el.play()
}
