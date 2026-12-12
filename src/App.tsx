import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Chrome } from './components/Chrome'
import { CommandPalette } from './components/CommandPalette'
import { CursorTag } from './components/CursorTag'
import { TransitionProvider } from './components/Transition'
import Home from './pages/Home'
import Work from './pages/Work'

function Shell() {
  const [palette, setPalette] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // images and fonts change layout height after first paint — keep pin positions honest
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600)
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    return () => window.clearTimeout(t)
  }, [pathname])

  return (
    <>
      <Chrome onOpenPalette={() => setPalette(true)} />
      <CursorTag />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/works" element={<Navigate to="/#works" replace />} />
          <Route path="/works/:slug" element={<Work />} />
          <Route path="*" element={<Work />} />
        </Routes>
      </main>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <TransitionProvider>
        <Shell />
      </TransitionProvider>
    </BrowserRouter>
  )
}
