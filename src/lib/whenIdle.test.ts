import { afterEach, describe, expect, it, vi } from 'vitest'
import { prefetchWhenIdle, whenStill } from './whenIdle'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('prefetchWhenIdle', () => {
  it('fetches once the browser is quiet, and can be called off before then', () => {
    vi.useFakeTimers()
    const load = vi.fn(() => Promise.resolve())
    prefetchWhenIdle(load)
    expect(load).not.toHaveBeenCalled()
    vi.advanceTimersByTime(300)
    expect(load).toHaveBeenCalledOnce()
    const later = vi.fn(() => Promise.resolve())
    prefetchWhenIdle(later)()
    vi.advanceTimersByTime(300)
    expect(later).not.toHaveBeenCalled()
  })
  it('fetches nothing for a visitor saving data', () => {
    vi.useFakeTimers()
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: true } })
    const load = vi.fn(() => Promise.resolve())
    prefetchWhenIdle(load)
    vi.advanceTimersByTime(3000)
    expect(load).not.toHaveBeenCalled()
  })
})

describe('whenStill', () => {
  it('waits for the visitor to pause, however long they keep scrolling, up to a limit', () => {
    vi.useFakeTimers()
    const job = vi.fn()
    whenStill(job, 700, 6000)
    // scrolling every half second keeps putting it off
    for (let i = 0; i < 6; i++) {
      vi.advanceTimersByTime(500)
      window.dispatchEvent(new Event('wheel'))
    }
    expect(job).not.toHaveBeenCalled()
    // a pause (plus a quiet moment for the browser) lets it run, once
    vi.advanceTimersByTime(700 + 300)
    expect(job).toHaveBeenCalledOnce()
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(10000)
    expect(job).toHaveBeenCalledOnce()
  })
  it('runs anyway once the limit is up, and not at all once called off', () => {
    vi.useFakeTimers()
    const job = vi.fn()
    whenStill(job, 700, 2000)
    for (let i = 0; i < 5; i++) {
      vi.advanceTimersByTime(400)
      window.dispatchEvent(new Event('keydown'))
    }
    expect(job).toHaveBeenCalledOnce()
    const never = vi.fn()
    const cancel = whenStill(never, 700, 2000)
    cancel()
    vi.advanceTimersByTime(5000)
    expect(never).not.toHaveBeenCalled()
  })
})
