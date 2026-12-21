import { Component, lazy, StrictMode, Suspense, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/dm-sans'
import '@fontsource/caveat/500.css'
import './index.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// The heavy site (three.js, video, physics) loads as its own chunk; the loading
// screen in index.html shows until it is up.
const App = lazy(() => import('./App.tsx'))

// her film plays on every load, so every load starts at the top of the page
// (through ScrollTrigger, which otherwise puts the browser's setting back)
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.clearScrollMemory('manual')
window.scrollTo(0, 0)

/** The loading screen is part of the page (index.html), so it shows before any code
 *  has loaded. It fades out once the site is up, or has failed and says so. */
function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  splash.classList.add('splash-out')
  window.setTimeout(() => splash.remove(), 400)
}

/** Takes the loading screen away once what it wraps is on the page. */
function Loaded({ children }: { children: ReactNode }) {
  useEffect(hideSplash, [])
  return children
}

/** If the heavy site fails to load or crashes, show a simple page instead of a blank screen. */
class SafetyNet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    hideSplash()
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div style={{ minHeight: '100svh', background: '#f6f1e4', display: 'grid', placeItems: 'center', padding: 24, color: '#1d1b17', textAlign: 'center' }}>
        <div style={{ maxWidth: 420 }}>
          <img src="/media/ankita-hero-poster.webp" alt="Ankita Pahwa" style={{ width: '100%', borderRadius: 16 }} />
          <h1 style={{ fontFamily: "'Fraunces Variable', serif", fontSize: 32, margin: '20px 0 8px' }}>Ankita Pahwa</h1>
          <p style={{ margin: '0 0 20px' }}>A creative mind with a strategic head. The full experience couldn't load on this device or connection.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ background: '#1d1b17', color: '#f6f1e4', border: 0, borderRadius: 999, padding: '10px 20px', fontSize: 15 }}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SafetyNet>
      <Suspense fallback={null}>
        <Loaded>
          <App />
        </Loaded>
      </Suspense>
    </SafetyNet>
  </StrictMode>,
)
