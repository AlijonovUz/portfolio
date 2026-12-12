import { useEffect, useRef } from 'react'
import { NAV, SITE } from '../data/site'
import { setSound, useSound } from '../lib/sound'
import { GoLink } from './Transition'

/** Fixed corner labels + navigation, the "design-tool HUD" that frames every page. */
export function Chrome({ onOpenPalette }: { onOpenPalette: () => void }) {
  const timecode = useRef<HTMLSpanElement>(null)
  const sound = useSound()

  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const pad = (n: number) => String(n).padStart(2, '0')
    const tick = () => {
      const t = performance.now() - start
      const m = Math.floor(t / 60000)
      const s = Math.floor(t / 1000) % 60
      const f = Math.floor((t % 1000) / 33.34)
      if (timecode.current) timecode.current.textContent = `${pad(m)}:${pad(s)}:${pad(f)}`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="chrome" aria-label="Site navigation">
      <GoLink to="/#top" className="chrome-brand">
        {SITE.handle}
        <i>♥</i>
      </GoLink>

      <nav className="chrome-nav">
        {NAV.map((n) => (
          <GoLink key={n.label} to={`/${n.target}`} className="chrome-link">
            {n.label}
          </GoLink>
        ))}
        <a href={SITE.resume} className="chrome-link" target="_blank" rel="noopener noreferrer">
          Resume
        </a>
        <button type="button" className="chrome-btn" onClick={onOpenPalette} aria-label="Open command palette">
          <kbd>⌘K</kbd>
        </button>
      </nav>

      <span className="chrome-time" ref={timecode} aria-hidden>
        00:00:00
      </span>

      <div className="chrome-right">
        <button
          type="button"
          className="chrome-btn"
          onClick={() => setSound(!sound)}
          aria-pressed={sound}
          aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
        >
          Sound {sound ? 'on' : 'off'}
        </button>
        <span>PORTFOLIO '26</span>
      </div>
    </div>
  )
}
