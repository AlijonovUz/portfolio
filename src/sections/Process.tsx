import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { HandUnderline } from '../components/Underline'
import { PROCESS } from '../data/site'
import { drawPaths, hidePaths } from '../lib/draw'
import { motionBlur } from '../lib/motionblur'
import { setChrome } from '../lib/scroll'
import { play } from '../lib/sound'

function Connector() {
  return (
    <svg className="pr-conn" viewBox="0 0 100 48" aria-hidden>
      <circle cx="3" cy="24" r="3" />
      <path d="M6 24 C 20 2, 36 46, 52 24 S 82 6, 92 24" />
      <path d="M86 18 94 24 86 31" />
    </svg>
  )
}

/** Pinned horizontal flow: each scroll step slides to the next pill with a speed smear. */
export default function Process() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const total = PROCESS.length

    const ctx = gsap.context(() => {
      const track = el.querySelector<HTMLElement>('.pr-track')!
      const steps = Array.from(el.querySelectorAll<HTMLElement>('.pr-step'))
      const conns = Array.from(el.querySelectorAll<SVGElement>('.pr-conn'))
      const bar = el.querySelector<HTMLElement>('.pr-bar i')!
      const title = el.querySelector<SVGElement>('.pr-title .ul')!
      let current = -1

      const xFor = (i: number) => {
        const s = steps[i]
        return window.innerWidth / 2 - (s.offsetLeft + s.offsetWidth / 2)
      }

      const apply = (i: number) => {
        steps.forEach((s, k) => {
          s.classList.toggle('is-past', k < i)
          s.classList.toggle('is-active', k === i)
          s.classList.toggle('is-future', k > i)
        })
        conns.forEach((c, k) => gsap.set(c, { autoAlpha: k < i ? 1 : 0 }))
      }

      hidePaths(title.querySelectorAll('path'))
      apply(0)
      gsap.set(track, { x: xFor(0) })

      const go = (i: number) => {
        const from = current
        current = i
        apply(i)
        gsap.to(bar, { scaleX: (i + 1) / total, duration: 0.6, ease: 'power3.out' })
        if (from === -1) {
          gsap.set(track, { x: xFor(i) })
          drawPaths(title.querySelectorAll('path'), 0.7, 0.15, 0.2)
          gsap.fromTo(steps[i], { scale: 0.7 }, { scale: 1, duration: 0.7, ease: 'back.out(1.6)' })
          return
        }
        play('whoosh', 0.4)
        motionBlur(track, { from: 22, duration: 0.9, ease: 'power3.out' })
        gsap.to(track, { x: xFor(i), duration: 0.9, ease: 'expo.inOut', overwrite: 'auto' })
        if (i > from) {
          gsap.fromTo(steps[i], { scale: 0.85 }, { scale: 1, duration: 0.8, ease: 'back.out(1.8)', delay: 0.2 })
          const c = conns[i - 1]
          if (c) {
            gsap.set(c, { autoAlpha: 1 })
            drawPaths(c.querySelectorAll('path'), 0.55, 0.12, 0.3)
          }
        }
      }

      const update = (p: number) => {
        const i = Math.min(total - 1, Math.floor(p * total))
        if (i !== current) go(i)
      }

      gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: `+=${total * 80}%`,
          pin: true,
          scrub: true,
          onToggle: (s) => s.isActive && setChrome('light'),
          onEnter: (s) => update(s.progress),
          onEnterBack: (s) => update(s.progress),
          onUpdate: (s) => update(s.progress),
          onRefresh: () => current >= 0 && gsap.set(track, { x: xFor(current) }),
        },
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section className="process" id="process" ref={root} aria-label="How I work">
      <div className="pr-stage">
        <h2 className="pr-title">
          How I work
          <HandUnderline />
        </h2>
        <div className="pr-viewport">
          <div className="pr-track">
            {PROCESS.map((s, i) => (
              <Fragment key={s.label}>
                {i > 0 && <Connector />}
                <div className="pr-step is-future">
                  <span className="pr-n">STEP {String(i + 1).padStart(2, '0')}</span>
                  <div className="pr-pill">{s.label}</div>
                  <p className="pr-text">{s.text}</p>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div className="pr-bar" aria-hidden>
          <i />
        </div>
      </div>
    </section>
  )
}
