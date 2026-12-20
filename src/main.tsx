import { Component, lazy, StrictMode, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/dm-sans'
import '@fontsource/caveat/500.css'
import './index.css'
import { Logo } from './components/Logo'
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
      {/* the letters are wiped in, the full stop lands, then it breathes while it waits */}
      <style>{`
        .splash-logo{display:block;height:80px;width:auto;margin:0 auto;overflow:visible}
        @keyframes ap-bar{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}
        @media (prefers-reduced-motion:no-preference){
          .splash-bar{animation:ap-bar 1.2s ease-in-out infinite}
          .splash-logo{animation:ap-breathe 2.4s 1.3s ease-in-out infinite}
          .splash-logo .logo-a{animation:ap-wipe .6s cubic-bezier(.6,0,.2,1) both}
          .splash-logo .logo-p{animation:ap-wipe .75s .22s cubic-bezier(.6,0,.2,1) both}
          .splash-logo .logo-dot{transform-box:fill-box;transform-origin:50% 100%;animation:ap-dot .55s .8s cubic-bezier(.2,1.6,.4,1) both}
        }
        @keyframes ap-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 -1% 0 0)}}
        @keyframes ap-dot{from{opacity:0;transform:translateY(-160px) scale(.6)}40%{opacity:1}}
        @keyframes ap-breathe{50%{opacity:.6}}
      `}</style>
      <div>
        <Logo label="" className="splash-logo" />
        <div style={{ marginTop: 14, textAlign: 'center', fontFamily: "'Fraunces Variable', serif", fontSize: 26, lineHeight: 1.2 }}>ankita.</div>
        <div style={{ margin: '14px auto 0', width: 120, height: 3, borderRadius: 3, background: 'rgba(29,27,23,.1)', overflow: 'hidden' }}>
          <div className="splash-bar" style={{ width: '40%', height: '100%', background: '#2a9d8f' }} />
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
