import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type MouseEvent, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToTarget } from '../lib/scroll'
import { play } from '../lib/sound'

type Ctx = { go: (to: string) => void }
const TransitionCtx = createContext<Ctx>({ go: () => {} })

export const useGo = () => useContext(TransitionCtx).go

/** Route changes slide a violet panel over the page instead of a hard cut. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pathRef = useRef(pathname)
  useEffect(() => {
    pathRef.current = pathname
  }, [pathname])
  const wipe = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  const go = useCallback(
    (to: string) => {
      const [rawPath, hash] = to.split('#')
      const path = rawPath || pathRef.current

      if (path === pathRef.current) {
        scrollToTarget(hash ? `#${hash}` : 0)
        return
      }
      if (busy.current || !wipe.current) return
      busy.current = true
      play('whoosh', 0.5)

      gsap
        .timeline({ onComplete: () => void (busy.current = false) })
        .set(wipe.current, { autoAlpha: 1 })
        .fromTo(
          wipe.current,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.inOut' },
        )
        .call(() => {
          navigate(path)
          scrollToTarget(0, true)
        })
        .call(
          () => {
            ScrollTrigger.refresh()
            if (hash) scrollToTarget(`#${hash}`, true)
          },
          [],
          '+=0.3',
        )
        .to(wipe.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' }, '+=0.05')
        .set(wipe.current, { autoAlpha: 0 })
    },
    [navigate],
  )

  const value = useMemo(() => ({ go }), [go])

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div className="wipe" ref={wipe} aria-hidden>
        <span>Alijonov.</span>
      </div>
    </TransitionCtx.Provider>
  )
}

/** Anchor that routes through the page transition. */
export function GoLink({
  to,
  children,
  className,
  onNavigate,
  ...rest
}: {
  to: string
  children: ReactNode
  className?: string
  onNavigate?: () => void
  'data-cursor'?: string
  'aria-label'?: string
}) {
  const go = useGo()
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    onNavigate?.()
    go(to)
  }
  return (
    <a href={to} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}
