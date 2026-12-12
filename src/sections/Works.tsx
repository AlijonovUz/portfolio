import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GoLink } from '../components/Transition'
import { CATEGORIES, WORKS, type Category } from '../data/works'
import { chromeOnEnter } from '../lib/scroll'
import { play } from '../lib/sound'

export default function Works() {
  const root = useRef<HTMLElement>(null)
  const [filter, setFilter] = useState<'All' | Category>('All')
  const list = filter === 'All' ? WORKS : WORKS.filter((w) => w.category === filter)

  useLayoutEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      chromeOnEnter(el, 'light')
      gsap.from('.works-head > *', {
        y: 46,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el.querySelector('.works-head'), start: 'top 82%' },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  // cards rise in as they scroll into view — re-run whenever the filter changes the list
  useLayoutEffect(() => {
    const el = root.current!
    const cards = Array.from(el.querySelectorAll<HTMLElement>('.card'))
    const ctx = gsap.context(() => {
      gsap.set(cards, { autoAlpha: 0, y: 64, scale: 0.97 })
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 1, ease: 'expo.out', stagger: 0.12 }),
      })
    }, el)
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(raf)
      ctx.revert()
    }
  }, [filter])

  return (
    <section className="works" id="works" ref={root} aria-label="Selected works">
      <header className="works-head">
        <p className="eyebrow">(Selected works)</p>
        <h2 className="works-title">
          Works<sup>{String(WORKS.length).padStart(2, '0')}</sup>
        </h2>
        <p className="works-sub">
          Products I designed, built and shipped. Open any project for the full story.
        </p>
      </header>

      <div className="filters" role="tablist" aria-label="Filter works by category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={filter === c}
            className={`chip${filter === c ? ' on' : ''}`}
            onClick={() => {
              setFilter(c)
              play('pop', 0.35)
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid">
        {list.map((w) => (
          <GoLink key={w.slug} to={`/works/${w.slug}`} className="card" data-cursor="View">
            <div className="card-media">
              <img src={w.image} alt={`${w.title} — ${w.tagline}`} width={1600} height={800} loading="lazy" />
            </div>
            <div className="card-info">
              <span className="card-n">{String(WORKS.indexOf(w) + 1).padStart(2, '0')}</span>
              <div className="card-text">
                <h3>{w.title}</h3>
                <p>{w.tagline}</p>
              </div>
              <div className="card-meta">
                <span className="pill">{w.category}</span>
                {w.year && <span>{w.year}</span>}
              </div>
            </div>
          </GoLink>
        ))}
      </div>
    </section>
  )
}
