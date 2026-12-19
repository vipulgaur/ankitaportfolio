import { Component, lazy, StrictMode, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/dm-sans'
import '@fontsource/caveat/500.css'
import './index.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// The heavy site (three.js, video, physics) loads as its own chunk so the
// splash below paints straight away instead of a blank screen.
const App = lazy(() => import('./App.tsx'))

// her film plays on every load, so every load starts at the top of the page
// (through ScrollTrigger, which otherwise puts the browser's setting back)
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.clearScrollMemory('manual')
window.scrollTo(0, 0)

function Splash() {
  return (
    <div
      role="status"
      aria-label="Loading"
      style={{ minHeight: '100svh', background: '#f6f1e4', display: 'grid', placeItems: 'center', color: '#1d1b17' }}
    >
      <style>{`@keyframes ap-pulse{0%,100%{opacity:.35;transform:scale(.96)}50%{opacity:1;transform:scale(1)}}@keyframes ap-bar{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}`}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: "'Fraunces Variable', serif", fontSize: 34, fontWeight: 600, animation: 'ap-pulse 1.6s ease-in-out infinite' }}>
          ankita<span style={{ color: '#2a9d8f' }}>.</span>
        </div>
        <div style={{ margin: '14px auto 0', width: 120, height: 3, borderRadius: 3, background: 'rgba(29,27,23,.1)', overflow: 'hidden' }}>
          <div style={{ width: '40%', height: '100%', background: '#2a9d8f', animation: 'ap-bar 1.2s ease-in-out infinite' }} />
        </div>
      </div>
    </div>
  )
}

/** If the heavy site fails to load or crashes, show a simple page instead of a blank screen. */
class SafetyNet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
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
      <Suspense fallback={<Splash />}>
        <App />
      </Suspense>
    </SafetyNet>
  </StrictMode>,
)
