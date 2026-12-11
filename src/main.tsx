import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/dm-sans'
import '@fontsource/caveat/500.css'
import './index.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import App from './App.tsx'

// her film plays on every load, so every load starts at the top of the page
// (through ScrollTrigger, which otherwise puts the browser's setting back)
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.clearScrollMemory('manual')
window.scrollTo(0, 0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
