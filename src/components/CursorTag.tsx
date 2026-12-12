import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/** Figma-style name tag that follows the pointer over any [data-cursor] element. */
export function CursorTag() {
  const tag = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = tag.current!
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })
    gsap.set(el, { autoAlpha: 0, scale: 0.6 })

    const move = (e: PointerEvent) => {
      x(e.clientX + 14)
      y(e.clientY + 16)
    }
    const over = (e: PointerEvent) => {
      const t = (e.target as Element).closest<HTMLElement>('[data-cursor]')
      if (t) {
        label.current!.textContent = t.dataset.cursor ?? ''
        gsap.to(el, { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'back.out(2)', overwrite: 'auto' })
      } else {
        gsap.to(el, { autoAlpha: 0, scale: 0.6, duration: 0.2, overwrite: 'auto' })
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [])

  return (
    <div className="ctag" ref={tag} aria-hidden>
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M2 1.5 14 7.2 8.2 8.8 6.6 14.5z" fill="currentColor" />
      </svg>
      <span ref={label} />
    </div>
  )
}
