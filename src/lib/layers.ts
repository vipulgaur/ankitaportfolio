// The browser's Back button closes one thing at a time: deck, then note, then
// folder. Every open window or dialog is a layer, and each layer is one entry in
// the history. Opening and closing happen in bursts (React re-runs effects,
// leaving the desktop closes every window), so the history is brought in line
// once the burst is over.
import { useEffect, useRef } from 'react'

type Layer = { close: () => void }
const stack: Layer[] = []
/** Our own history.go() is on its way; its popstate isn't the visitor. */
let going = 0
let timer = 0

const depth = () => Number((history.state as { layer?: number } | null)?.layer ?? 0)

function settle() {
  timer = 0
  if (going) return
  const have = depth()
  const want = stack.length
  if (have > want) {
    going = window.setTimeout(() => ((going = 0), settle()), 600)
    history.go(want - have)
  } else {
    for (let d = have + 1; d <= want; d++) history.pushState({ ...(history.state as object | null), layer: d }, '')
  }
}
const soon = () => {
  if (!timer) timer = window.setTimeout(settle, 0)
}

if (typeof window !== 'undefined') {
  // closing something must not scroll the page to where it once was
  history.scrollRestoration = 'manual'
  // a reload starts with nothing open
  if (depth()) history.replaceState({ ...(history.state as object | null), layer: 0 }, '')
  window.addEventListener('popstate', () => {
    if (going) {
      window.clearTimeout(going)
      going = 0
      return soon()
    }
    while (stack.length > depth()) stack.pop()!.close()
    soon()
  })
}

/** While `open`, the Back button calls `close` instead of leaving the page. */
export function useLayer(open: boolean, close: () => void) {
  const latest = useRef(close)
  useEffect(() => {
    latest.current = close
  })
  useEffect(() => {
    if (!open) return
    const layer: Layer = { close: () => latest.current() }
    stack.push(layer)
    soon()
    return () => {
      const i = stack.indexOf(layer)
      if (i < 0) return
      stack.splice(i, 1)
      soon()
    }
  }, [open])
}
