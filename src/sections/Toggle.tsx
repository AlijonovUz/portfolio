import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { setChrome } from '../lib/scroll'
import { play } from '../lib/sound'

/**
 * Pinned, scroll-driven scene: a toggle pops in, a pointer clicks it, the copy flips from
 * "Just functional." to "Functional + beautiful.", then the thumb swells into a circle
 * that wipes the screen into the next section.
 */
export default function Toggle() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const q = <T extends Element>(s: string) => el.querySelector<T>(s)!

    const ctx = gsap.context(() => {
      const wrap = q<HTMLElement>('.tg-wrap')
      const track = q<HTMLElement>('.tg')
      const thumb = q<HTMLElement>('.tg-thumb')
      const grow = q<HTMLElement>('.tg-grow')
      const line = q<HTMLElement>('.tg-line')
      const lineA = q<HTMLElement>('.tg-a')
      const lineB = q<HTMLElement>('.tg-b')
      const cursor = q<HTMLElement>('.tg-cursor')
      const fade = [q('.tg-label'), q('.tg-off'), q('.tg-on')]
      const pad = () => (track.offsetHeight - thumb.offsetHeight) / 2
      const travel = () => track.offsetWidth - thumb.offsetWidth - pad() * 2
      const diameter = () => thumb.offsetWidth

      let on = false
      const flip = (next: boolean) => {
        if (next === on) return
        on = next
        el.classList.toggle('is-on', on)
        gsap
          .timeline()
          .to(thumb, { scaleX: 1.3, duration: 0.1, ease: 'power1.out', overwrite: true })
          .to(thumb, { x: on ? travel() : 0, scaleX: 1, duration: 0.5, ease: 'back.out(1.7)' })
        gsap.to(lineA, { autoAlpha: on ? 0 : 1, y: on ? -26 : 0, duration: 0.4, overwrite: 'auto' })
        gsap.to(lineB, { autoAlpha: on ? 1 : 0, y: on ? 0 : 26, duration: 0.55, delay: on ? 0.08 : 0, overwrite: 'auto' })
        play('toggle', 0.55)
      }

      gsap.set(lineB, { autoAlpha: 0, y: 26 })
      gsap.set(wrap, { autoAlpha: 0, scale: 0.3 })
      gsap.set([...fade, line], { autoAlpha: 0 })
      gsap.set(cursor, { autoAlpha: 0 })
      gsap.set(grow, { autoAlpha: 0 })

      // pointer path: from below the toggle onto the thumb, click, then drift away
      const thumbCenter = () => {
        const c = el.getBoundingClientRect()
        const t = thumb.getBoundingClientRect()
        return { x: t.left - c.left + t.width / 2 + 4, y: t.top - c.top + t.height / 2 + 6 }
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onToggle: (s) => s.isActive && setChrome('dark'),
          onUpdate: (s) => {
            flip(s.progress > 0.36)
            // the final update fires as the pin is left (e.g. a jump back to the top); it must not touch the HUD
            if (!s.isActive) return
            // once the white circle has swallowed the screen, the HUD must switch to dark ink
            setChrome(s.progress > 0.9 ? 'light' : 'dark')
          },
        },
      })

      tl.to(wrap, { autoAlpha: 1, scale: 1, duration: 0.12, ease: 'back.out(1.6)' }, 0.02)
        .to(fade, { autoAlpha: 1, duration: 0.08 }, 0.08)
        .to(line, { autoAlpha: 1, duration: 0.1 }, 0.12)
        .fromTo(
          cursor,
          { x: () => thumbCenter().x + 170, y: () => thumbCenter().y + 230, autoAlpha: 0 },
          { x: () => thumbCenter().x, y: () => thumbCenter().y, autoAlpha: 1, duration: 0.2, ease: 'power2.inOut' },
          0.14,
        )
        .to(cursor, { scale: 0.84, duration: 0.025, ease: 'power1.out' }, 0.34)
        .to(cursor, { scale: 1, duration: 0.04, ease: 'power1.out' }, 0.365)
        .to(
          cursor,
          { x: () => thumbCenter().x + 210, y: () => thumbCenter().y + 150, duration: 0.18, ease: 'power2.inOut' },
          0.46,
        )
        .to(cursor, { autoAlpha: 0, duration: 0.06 }, 0.58)
        // thumb swells into a full-screen circle
        .to([...fade, line, cursor], { autoAlpha: 0, duration: 0.05 }, 0.74)
        .set(grow, { autoAlpha: 1 }, 0.78)
        .fromTo(
          grow,
          { scale: 1 },
          {
            scale: () => (Math.hypot(window.innerWidth, window.innerHeight) * 2.4) / diameter(),
            duration: 0.22,
            ease: 'power3.in',
          },
          0.78,
        )
        .call(() => play('swell', 0.5), [], 0.79)

    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section className="toggle" ref={root} aria-label="Functional and beautiful">
      <div className="tg-stage">
        <p className="tg-label">Toggle / Alijonov mode</p>
        <div className="tg-row">
          <span className="tg-off">OFF</span>
          <div className="tg-wrap">
            <div className="tg" role="img" aria-label="Toggle switching on">
              <span className="tg-thumb" />
              <span className="tg-grow" />
            </div>
          </div>
          <span className="tg-on">ON</span>
        </div>
        <h3 className="tg-line">
          <span className="tg-a">Just functional.</span>
          <span className="tg-b">
            Functional <em>+</em> beautiful.
          </span>
        </h3>
        <div className="tg-cursor" aria-hidden>
          <svg width="22" height="22" viewBox="0 0 16 16">
            <path d="M2 1.5 14 7.2 8.2 8.8 6.6 14.5z" fill="currentColor" />
          </svg>
          <span>Alijonov</span>
        </div>
      </div>
    </section>
  )
}
