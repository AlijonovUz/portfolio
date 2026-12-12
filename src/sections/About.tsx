import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HandUnderline } from '../components/Underline'
import { ABOUT, EDUCATION, EXPERIENCE, LANGUAGES, SITE, SKILLS } from '../data/site'
import { drawPaths, hidePaths } from '../lib/draw'
import { chromeOnEnter } from '../lib/scroll'
import { play } from '../lib/sound'

const LEVEL: Record<string, number> = { Native: 1, C2: 0.95, C1: 0.85, B2: 0.7, B1: 0.55, A2: 0.4, A1: 0.25 }

type Frame = { tag: string; size: string; title: string; sub: string; points?: readonly string[] }

const FRAMES: Frame[] = [
  ...EXPERIENCE.map((x) => ({ tag: `Frame · ${x.role}`, size: x.period, title: x.role, sub: x.company, points: x.points })),
  ...EDUCATION.map((e) => ({ tag: `Frame · Education`, size: e.period, title: e.degree, sub: e.school })),
]

/** Résumé laid out like a design file: frames on a canvas, an inspector panel beside them. */
export default function About() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      chromeOnEnter(el, 'light')

      // statement: words rise in, then the key phrase gets underlined and a name-tag cursor glides to it
      const paths = el.querySelectorAll<SVGGeometryElement>('.ab-mark .ul path')
      hidePaths(paths)
      gsap
        .timeline({ scrollTrigger: { trigger: '.ab-lead', start: 'top 80%', once: true } })
        .from('.ab-head > *', { y: 40, autoAlpha: 0, filter: 'blur(8px)', stagger: 0.08, duration: 0.9, ease: 'expo.out' })
        .call(() => void drawPaths(paths, 0.8, 0.15), [], 0.45)
        .from('.ab-cursor', { x: 260, y: 140, autoAlpha: 0, duration: 1.2, ease: 'expo.out' }, 0.5)

      // the frame under the reading line is "selected" — class-driven so it toggles back on scroll-up
      gsap.utils.toArray<HTMLElement>('.ab-frame').forEach((f) => {
        gsap.from(f, {
          y: 50,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: f, start: 'top 90%', once: true },
        })
        ScrollTrigger.create({
          trigger: f,
          start: 'top 62%',
          end: 'bottom 38%',
          onToggle: (s) => {
            f.classList.toggle('is-sel', s.isActive)
            if (s.isActive) play('tick', 0.3)
          },
        })
      })

      gsap.from('.ab-panel > *', {
        y: 24,
        autoAlpha: 0,
        stagger: 0.05,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.ab-panel', start: 'top 80%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="about" id="about" ref={root} aria-label="About and résumé">
      <header className="ab-head">
        <p className="eyebrow">(About — {SITE.location})</p>
        <h2 className="ab-lead">
          {ABOUT.before}
          <span className="ab-mark">
            {ABOUT.mark}
            <HandUnderline />
            <span className="ab-cursor" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 16 16">
                <path d="M2 1.5 14 7.2 8.2 8.8 6.6 14.5z" fill="currentColor" />
              </svg>
              <span>{SITE.name.split(' ')[0]}</span>
            </span>
          </span>
          {ABOUT.after}
        </h2>
      </header>

      <div className="ab-body">
        <ol className="ab-canvas" aria-label="Experience and education">
          {FRAMES.map((f) => (
            <li className="ab-frame" key={f.tag + f.title} data-cursor="Select">
              <span className="ab-tag">{f.tag}</span>
              <span className="ab-size">{f.size}</span>
              <h3 className="ab-title">
                {f.title} <span>— {f.sub}</span>
              </h3>
              {f.points && (
                <ul className="ab-points">
                  {f.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>

        <aside className="ab-panel" aria-label="Skills and languages">
          <div className="ab-panel-head">
            <span>Inspector</span>
            <span>{SKILLS.reduce((n, s) => n + s.items.length, 0)} layers</span>
          </div>
          {SKILLS.map((s) => (
            <div className="ab-group" key={s.category}>
              <p className="ab-group-name">
                <span aria-hidden>▾</span> {s.category}
                <em>{s.items.length}</em>
              </p>
              <ul>
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
          <div className="ab-group">
            <p className="ab-group-name">
              <span aria-hidden>▾</span> Languages
            </p>
            <dl className="ab-langs">
              {LANGUAGES.map((l) => (
                <div key={l.lang}>
                  <dt>{l.lang}</dt>
                  <dd>
                    <i style={{ '--lv': LEVEL[l.level] ?? 0.5 } as CSSProperties} />
                    {l.level}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <a className="btn btn-primary ab-export" href={SITE.resume} target="_blank" rel="noopener noreferrer" data-cursor="Export">
            Export resume.pdf <span aria-hidden>↓</span>
          </a>
        </aside>
      </div>
    </section>
  )
}
