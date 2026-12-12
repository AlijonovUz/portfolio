import { useEffect, useLayoutEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import gsap from 'gsap'
import { GoLink } from '../components/Transition'
import { HandUnderline } from '../components/Underline'
import { WORKS, bySlug } from '../data/works'
import { drawPaths, hidePaths } from '../lib/draw'
import { motionBlur } from '../lib/motionblur'
import { setChrome } from '../lib/scroll'

export default function Work() {
  const { slug } = useParams()
  const work = bySlug(slug)
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = work ? `${work.title} — Abdulbosit Alijonov` : 'Not found — Abdulbosit Alijonov'
    setChrome('light')
    document.body.dataset.page = 'work'
    return () => void delete document.body.dataset.page
  }, [work])

  useLayoutEffect(() => {
    if (!work) return
    const el = root.current!
    const ctx = gsap.context(() => {
      const title = el.querySelector<HTMLElement>('.cs-title')!
      gsap
        .timeline({ delay: 0.75, defaults: { ease: 'expo.out' } })
        .from('.cs-top > *', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.8 })
        .call(() => void motionBlur(title, { from: 70, duration: 1.1 }), [], 0)
        .from(title, { x: () => -window.innerWidth * 0.3, autoAlpha: 0, duration: 1.1 }, 0)
        .from('.cs-tagline', { y: 20, autoAlpha: 0, duration: 0.8 }, 0.45)
        .from('.cs-cover', { y: 80, autoAlpha: 0, scale: 0.96, duration: 1.2 }, 0.5)

      gsap.utils.toArray<HTMLElement>('.cs-reveal').forEach((n) =>
        gsap.from(n, {
          y: 50,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: n, start: 'top 88%', once: true },
        }),
      )

      gsap.utils.toArray<HTMLElement>('.cs-result').forEach((n, i) => {
        const paths = n.querySelectorAll<SVGGeometryElement>('.ul path')
        hidePaths(paths)
        gsap.from(n.children, {
          y: 40,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: n,
            start: 'top 88%',
            once: true,
            onEnter: () => void drawPaths(paths, 0.7, 0.14, 0.5 + i * 0.1),
          },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [work])

  if (!work) {
    return (
      <section className="cs cs-missing">
        <h1 className="cs-title">404</h1>
        <p>That project does not exist.</p>
        <GoLink to="/#works" className="btn btn-primary">
          Back to works
        </GoLink>
      </section>
    )
  }

  const next = WORKS[(WORKS.indexOf(work) + 1) % WORKS.length]

  return (
    <article className="cs" ref={root}>
      <header className="cs-head">
        <div className="cs-top">
          <GoLink to="/#works" className="cs-back" data-cursor="Back">
            ← All works
          </GoLink>
          <span className="pill">{work.category}</span>
          {work.year && <span className="cs-year">{work.year}</span>}
        </div>
        <h1 className="cs-title">
          {work.title}
          <i className="dot" />
        </h1>
        <p className="cs-tagline">{work.tagline}</p>
      </header>

      <div className="cs-cover">
        <img src={work.image} alt={`${work.title} cover`} width={1600} height={800} />
      </div>

      <dl className="cs-meta cs-reveal">
        {work.role && (
          <div>
            <dt>Role</dt>
            <dd>{work.role}</dd>
          </div>
        )}
        {work.duration && (
          <div>
            <dt>Timeline</dt>
            <dd>{work.duration}</dd>
          </div>
        )}
        <div>
          <dt>Stack</dt>
          <dd>{work.stack.join(' · ')}</dd>
        </div>
        <div>
          <dt>Links</dt>
          <dd className="cs-links">
            {work.links.live && (
              <a href={work.links.live} target="_blank" rel="noopener noreferrer">
                Live site ↗
              </a>
            )}
            {work.links.repo && (
              <a href={work.links.repo} target="_blank" rel="noopener noreferrer">
                Source ↗
              </a>
            )}
          </dd>
        </div>
      </dl>

      <p className="cs-lead cs-reveal">{work.summary}</p>

      {(work.challenge || work.features) && (
        <div className="cs-cols">
          {work.challenge && (
            <section className="cs-reveal">
              <h2 className="cs-h">The challenge</h2>
              <p>{work.challenge}</p>
            </section>
          )}
          {work.features && (
            <section className="cs-reveal">
              <h2 className="cs-h">Key features</h2>
              <ol className="cs-steps">
                {work.features.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      {work.results && (
        <section className="cs-results" aria-label="Results">
          {work.results.map((r) => (
            <div className="cs-result" key={r.label}>
              <span className="cs-rv">{r.value}</span>
              <span className="cs-rl">{r.label}</span>
              <HandUnderline />
            </div>
          ))}
        </section>
      )}

      {work.gallery && (
        <section className="cs-gallery" aria-label="Details">
          {work.gallery.map((shot, i) => (
            <figure key={shot.src} className={`cs-shot cs-reveal${i === 0 ? ' wide' : ''}`}>
              <img src={shot.src} alt={shot.alt} loading="lazy" width={1600} height={800} />
            </figure>
          ))}
        </section>
      )}

      <GoLink to={`/works/${next.slug}`} className="cs-next" data-cursor="Next">
        <span className="eyebrow">Next project</span>
        <span className="cs-next-title">
          {next.title} <span aria-hidden>→</span>
        </span>
      </GoLink>
    </article>
  )
}
