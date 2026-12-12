import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import 'lenis/dist/lenis.css'
import './index.css'
import App from './App.tsx'
import { initScroll } from './lib/scroll'

// Scroll must exist before the first section mounts (the intro locks and unlocks it).
// StrictMode is intentionally off: its double-mount would replay the GSAP intro twice in dev.
initScroll()

createRoot(document.getElementById('root')!).render(<App />)
