import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { HandUnderline } from '../components/Underline'
import { SERVICES } from '../data/site'
import { drawPaths, hidePaths } from '../lib/draw'
import { motionBlur } from '../lib/motionblur'
import { setChrome } from '../lib/scroll'
import { play } from '../lib/sound'

/** Pinned: scrolling swaps "Building ___" through five services, alternating light / violet. */
export default function Services() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const q = <T extends Element>(s: string) => el.querySelector<T>(s)!
    const total = SERVICES.length

    const ctx = gsap.context(() => {
      const word = q<HTMLElement>('.sv-word')
      const num = q<HTMLElement>('.sv-num')
      const line = q<HTMLElement>('.sv-line')
      const tags = q<HTMLElement>('.sv-tags')
      const ul = q<SVGElement>('.sv-a .ul')
      const dots = Array.from(el.querySelectorAll<HTMLElement>('.sv-dot'))
      let current = -1

      const show = (i: number, animate: boolean) => {
        const s = SERVICES[i]
        el.dataset.theme = s.theme
        setChrome(s.theme === 'violet' ? 'dark' : 'light')
        num.textContent = String(i + 1).padStart(2, '0')
        word.textContent = s.word
        line.textContent = s.line
        tags.replaceChildren(
          ...s.tags.map((t) => {
            const span = document.createElement('span')
            span.textContent = t
            return span
          }),
        )
        dots.forEach((d, k) => d.classList.toggle('on', k === i))
        if (!animate) return

        gsap.fromTo(word, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out' })
        motionBlur(word, { from: 16, axis: 'y', duration: 0.8 })
        gsap.fromTo(
          [line, ...Array.from(tags.children)],
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.07, delay: 0.12, ease: 'power3.out' },
        )
        drawPaths(ul.querySelectorAll('path'), 0.7, 0.16, 0.1)
        play('whoosh', 0.28)
      }

      show(0, false)
      hidePaths(ul.querySelectorAll('path'))

      const update = (progress: number, force = false) => {
        const i = Math.min(total - 1, Math.floor(progress * total))
        if (i !== current || force) {
          const first = current === -1
          current = i
          show(i, !first || force)
        }
      }

      gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: `+=${total * 90}%`,
          pin: true,
          scrub: true,
          onEnter: (s) => {
            current = -1
            update(s.progress, true)
          },
          onEnterBack: (s) => {
            current = -1
            update(s.progress, true)
          },
          onUpdate: (s) => s.isActive && update(s.progress),
        },
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section className="services" id="services" ref={root} data-theme="light" aria-label="Services">
      <div className="sv-stage">
        <span className="sv-count">
          <b className="sv-num">01</b> / {String(SERVICES.length).padStart(2, '0')}
        </span>
        <h2 className="sv-title">
          <span className="sv-a">
            Building
            <HandUnderline />
          </span>
          <span className="sv-word">{SERVICES[0].word}</span>
        </h2>
        <p className="sv-line">{SERVICES[0].line}</p>
        <div className="sv-tags" />
        <div className="sv-dots" aria-hidden>
          {SERVICES.map((s) => (
            <i key={s.word} className="sv-dot" />
          ))}
        </div>
      </div>
    </section>
  )
}
