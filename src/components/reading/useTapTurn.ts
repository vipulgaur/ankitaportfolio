// Tap a page to turn it: the right half goes on, the left half goes back. A tap on
// something of the page's own (a link, a button) is left to it, and so is a drag
// that selects words. With a mouse, the half under the pointer shows its arrow.
import type React from 'react'

const OWN = 'a, button, input, textarea, select, label, summary, [role=button], [role=tab], [contenteditable]'

type Can = { back: boolean; next: boolean }

const half = (e: React.MouseEvent<HTMLElement>): 1 | -1 => {
  const box = e.currentTarget.getBoundingClientRect()
  return e.clientX < box.left + box.width / 2 ? -1 : 1
}
const point = (el: HTMLElement, at: 'back' | 'next' | '') => {
  if ((el.dataset.tap ?? '') === at) return
  if (at) el.dataset.tap = at
  else delete el.dataset.tap
}

/** Handlers for the element the pages sit in. */
export function useTapTurn(step: (by: 1 | -1) => void, can: Can) {
  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    if (e.button !== 0 || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if ((e.target as Element).closest(OWN)) return
    const picked = window.getSelection()
    if (picked && !picked.isCollapsed && picked.anchorNode && e.currentTarget.contains(picked.anchorNode)) return
    const by = half(e)
    if (!(by < 0 ? can.back : can.next)) return
    point(e.currentTarget, '')
    step(by)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const by = (e.target as Element).closest(OWN) ? 0 : half(e)
    point(e.currentTarget, by < 0 && can.back ? 'back' : by > 0 && can.next ? 'next' : '')
  }
  const onPointerLeave = (e: React.PointerEvent<HTMLElement>) => point(e.currentTarget, '')
  return { onClick, onPointerMove, onPointerLeave }
}
