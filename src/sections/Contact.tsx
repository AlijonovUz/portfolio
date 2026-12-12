import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { HandUnderline } from '../components/Underline'
import { SITE, STATS } from '../data/site'
import { drawPaths, hidePaths, typeInto } from '../lib/draw'
import { chromeOnEnter, scrollToTarget } from '../lib/scroll'
import { play } from '../lib/sound'

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)

  useLayoutEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      chromeOnEnter(el, 'light')

      // stats: numbers rise, then each gets its hand-drawn underline
      const stats = Array.from(el.querySelectorAll<HTMLElement>('.stat'))
      stats.forEach((s, i) => {
        const paths = s.querySelectorAll<SVGGeometryElement>('.ul path')
        hidePaths(paths)
        gsap.from(s.children, {
          y: 50,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.9,
          delay: i * 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: s,
            start: 'top 86%',
            once: true,
            onEnter: () => void drawPaths(paths, 0.7, 0.14, 0.5 + i * 0.1),
          },
        })
      })

      // closing line is typed once, with a blinking caret
      const target = el.querySelector<HTMLElement>('.ct-text')!
      gsap.from('.ct-name', {
        y: 70,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.ct-name', start: 'top 85%', once: true },
      })
      gsap.from(el.querySelectorAll('.ct-role, .ct-actions, .ct-social, .badge'), {
        y: 24,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.ct-role', start: 'top 90%', once: true },
      })
      gsap.timeline({ scrollTrigger: { trigger: '.ct-type', start: 'top 92%', once: true } }).add(
        typeInto(target, SITE.tagline, {
          speed: 62,
          onChar: (i) => i % 2 === 0 && play('key2', 0.3),
        }),
        0.4,
      )
    }, el)
    return () => ctx.revert()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      play('pop', 0.5)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
  }

  return (
    <section className="contact" id="contact" ref={root} aria-label="Contact">
      <div className="stats">
        {STATS.map((s) => (
          <div className="stat" key={s.unit}>
            <span className="stat-v">
              {s.value}
            </span>
            <span className="stat-u">{s.unit}</span>
            <span className="stat-l">{s.label}</span>
            <HandUnderline />
          </div>
        ))}
      </div>

      <div className="ct-main">
        <h2 className="ct-name">
          {SITE.handle}
          <i className="dot" />
        </h2>
        <p className="ct-role">AI ENGINEER & FULLSTACK DEVELOPER — WEB · APIS · AI</p>
        <p className="ct-type" aria-label={SITE.tagline}>
          <span className="ct-text" aria-hidden />
          <i className="ct-caret" aria-hidden />
        </p>

        <div className="ct-actions">
          <a className="btn btn-primary btn-xl" href={`mailto:${SITE.email}`} data-cursor="Write">
            {SITE.email} <span aria-hidden>↗</span>
          </a>
          <button type="button" className="btn btn-ghost btn-xl" onClick={copy} aria-live="polite">
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
        </div>

        <ul className="ct-social">
          {SITE.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" data-cursor="Open">
                {s.label} <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
          <li>
            <a href={SITE.resume} target="_blank" rel="noopener noreferrer" data-cursor="Open">
              Resume <span aria-hidden>↓</span>
            </a>
          </li>
        </ul>

        <span className="badge">
          <i /> {SITE.availability}
        </span>
      </div>

      <footer className="foot">
        <span>© 2026 {SITE.name} — {SITE.location}</span>
        <span>Built with React, GSAP &amp; Lenis</span>
        <button type="button" onClick={() => scrollToTarget(0)}>
          Back to top ↑
        </button>
      </footer>
    </section>
  )
}
