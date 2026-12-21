// Getting the next things ready without getting in the way of what is on screen now.

type IdleWindow = Window & {
  requestIdleCallback?: (job: () => void, options?: { timeout: number }) => number
  cancelIdleCallback?: (id: number) => void
}

/** Runs `job` once the browser has a quiet moment (at the latest after `timeout` ms).
 *  Returns a function that calls it off. */
export function whenIdle(job: () => void, timeout = 2000) {
  const w = window as IdleWindow
  if (w.requestIdleCallback && w.cancelIdleCallback) {
    const id = w.requestIdleCallback(job, { timeout })
    return () => w.cancelIdleCallback!(id)
  }
  const id = window.setTimeout(job, 200)
  return () => window.clearTimeout(id)
}

/** Runs `job` once the visitor has paused (no scrolling, keys or taps for `quiet` ms)
 *  and the browser is idle, or after `timeout` ms whatever happens. Returns a function
 *  that calls it off. For work that would show as a hitch in the middle of a gesture. */
export function whenStill(job: () => void, quiet = 700, timeout = 6000) {
  const events = ['scroll', 'wheel', 'touchmove', 'keydown', 'pointerdown'] as const
  let done = false
  let wait = 0
  let cancelIdle = () => {}
  const stop = () => {
    window.clearTimeout(wait)
    window.clearTimeout(latest)
    cancelIdle()
    events.forEach((type) => window.removeEventListener(type, arm, true))
  }
  const finish = () => {
    if (done) return
    done = true
    stop()
    job()
  }
  function arm() {
    window.clearTimeout(wait)
    cancelIdle()
    wait = window.setTimeout(() => (cancelIdle = whenIdle(finish, 1000)), quiet)
  }
  const latest = window.setTimeout(finish, timeout)
  events.forEach((type) => window.addEventListener(type, arm, { capture: true, passive: true }))
  arm()
  return () => {
    done = true
    stop()
  }
}

/** The visitor is saving data, or on a 2G/3G connection: fetch only what they ask for. */
export function savingData() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!conn && (!!conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType ?? ''))
}

/** Fetches code the visitor is likely to want soon, once the browser is quiet; never
 *  when they are saving data. Errors are left for the real load to report. */
export function prefetchWhenIdle(...loaders: (() => Promise<unknown>)[]) {
  if (savingData()) return () => {}
  return whenIdle(() => loaders.forEach((load) => load().catch(() => {})))
}
