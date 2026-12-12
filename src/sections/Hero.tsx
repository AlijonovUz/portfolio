import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GoLink } from '../components/Transition'
import { SILHOUETTE_PATH, SILHOUETTE_VIEWBOX } from '../data/silhouette'
import { SITE } from '../data/site'
import { dashLength } from '../lib/draw'
import { motionBlur } from '../lib/motionblur'
import { lockScroll } from '../lib/scroll'
import { play, setSound } from '../lib/sound'

const SEEN_KEY = 'intro-seen'
const HANDLES = ['tl', 'tm', 'tr', 'ml', 'mr', 'bl', 'bm', 'br']

// deep links (/#works, /works) go straight to the content — no intro gate in the way
const hasHash = () => window.location.hash.length > 1

/**
 * Intro, in order:
 *  A. "HELLO." is typed on a design canvas, then selected into a frame
 *  B. a pen tool traces the silhouette point by point, then fills it
 *  C. the name smears in; text inverts wherever it crosses the silhouette
 * The intro plays once per session and can be skipped.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const [awaitingStart, setAwaitingStart] = useState(() => {
    try {
      return (
        sessionStorage.getItem(SEEN_KEY) !== '1' &&
        !hasHash() &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
    } catch {
      return true
    }
  })

  useLayoutEffect(() => {
    const el = root.current!
    const q = <T extends Element>(s: string) => el.querySelector<T>(s)!
    const qa = <T extends Element>(s: string) => Array.from(el.querySelectorAll<T>(s))

    const stage = q<HTMLElement>('.stage-a')
    const hello = q<HTMLElement>('.hello')
    const helloText = q<HTMLElement>('.hello-text')
    const letters = qa<HTMLElement>('.hl')
    const dot = q<HTMLElement>('.hello-dot')
    const caret = q<HTMLElement>('.hello-caret')
    const dimW = q<HTMLElement>('.dim-w')
    const dimH = q<HTMLElement>('.dim-h')
    const drag = q<HTMLElement>('.sel-drag')
    const frame = q<HTMLElement>('.sel-frame')
    const frameSize = q<HTMLElement>('.sel-size')
    const cursor = q<HTMLElement>('.ucursor')
    const dark = q<HTMLElement>('.hero-dark')
    const silWrap = q<HTMLElement>('.sil-wrap')
    const svg = q<SVGSVGElement>('.sil')
    const stroke = q<SVGPathElement>('.sil-stroke')
    const fill = q<SVGPathElement>('.sil-fill')
    const pen = q<HTMLElement>('.pen')
    const vec = q<HTMLElement>('.vec-label')
    const vecPoints = q<HTMLElement>('.vec-points')
    const im = q<HTMLElement>('.im')
    const nameText = q<HTMLElement>('.name-text')
    const nameDot = q<HTMLElement>('.name-dot')
    const role = q<HTMLElement>('.role-line')
    const meta = qa<HTMLElement>('.hero-meta > *')
    const cue = q<HTMLElement>('.scroll-cue')
    const skip = q<HTMLElement>('.skip')
    const enter = el.querySelector<HTMLButtonElement>('.intro-enter')
    const mute = el.querySelector<HTMLButtonElement>('.intro-mute')
    const gate = el.querySelector<HTMLElement>('.intro-gate')

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = sessionStorage.getItem(SEEN_KEY) === '1'
    const instant = reduced || seen || hasHash()
    const blurs: gsap.core.Tween[] = []
    let onMove: ((e: PointerEvent) => void) | null = null
    let onEnable: (() => void) | null = null
    let onMute: (() => void) | null = null

    const ctx = gsap.context(() => {
      const len = stroke.getTotalLength() // SVG units: for locating the pen tip
      const dash = dashLength(stroke) // stroke units: for the dash animation (see draw.ts)

      // ── initial state ────────────────────────────────────────────
      // reserve the final width so the word types left-to-right without re-centering
      gsap.set([...letters, dot], { display: 'inline-block' })
      gsap.set(caret, { display: 'none' })
      hello.style.width = `${helloText.offsetWidth}px`
      gsap.set(caret, { display: 'inline-block' })
      gsap.set(letters, { display: 'none' })
      gsap.set(dot, { display: 'none' })
      gsap.set([dimW, dimH, frame, drag, cursor, pen, vec], { autoAlpha: 0 })
      gsap.set(hello, { '--ink': '#ffffff', '--guide': 'rgba(255,255,255,.32)', '--caret': '#d6ff3d' })
      gsap.set(fill, { opacity: 0 })
      gsap.set(stroke, { strokeDasharray: dash, strokeDashoffset: dash, opacity: 1 })
      gsap.set(silWrap, { autoAlpha: 0, xPercent: -50 })
      gsap.set([im, nameText, nameDot, role, cue, ...meta], { autoAlpha: 0 })

      const syncDims = () => {
        dimW.textContent = `${Math.round(helloText.offsetWidth)} px`
        dimH.textContent = `${Math.round(helloText.offsetHeight)} px`
      }
      const typeLetter = (i: number) => {
        gsap.set(letters[i], { display: 'inline-block' })
        syncDims()
        play(i % 2 ? 'key' : 'key2', 0.5)
      }
      const at = (target: Element, corner: 'tl' | 'br') => {
        const r = target.getBoundingClientRect()
        const s = stage.getBoundingClientRect()
        return corner === 'tl' ? { x: r.left - s.left, y: r.top - s.top } : { x: r.right - s.left, y: r.bottom - s.top }
      }

      const finish = () => {
        sessionStorage.setItem(SEEN_KEY, '1')
        document.body.dataset.intro = 'done'
        lockScroll(false)
        gsap.set(skip, { autoAlpha: 0 })
        ScrollTrigger.refresh()
      }

      // ── timeline ─────────────────────────────────────────────────
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onComplete: finish })

      // A · HELLO.
      tl.call(() => typeLetter(0), [], 0.25)
        .set(dark, { autoAlpha: 0 }, 0.4)
        .set(hello, { '--ink': '#0b0b0f', '--guide': 'rgba(11,11,15,.26)', '--caret': '#6b4eff' }, 0.4)
        .to([dimW, dimH], { autoAlpha: 1, duration: 0.15 }, 0.45)
        .call(() => typeLetter(1), [], 0.52)
        .call(() => typeLetter(2), [], 0.6)
        .call(() => typeLetter(3), [], 0.68)
        .call(() => typeLetter(4), [], 0.76)
        .call(
          () => {
            gsap.set(dot, { display: 'inline-block' })
            syncDims()
            play('pop', 0.5)
          },
          [],
          0.9,
        )
        .fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' }, 0.9)
        // pointer arrives, drags a selection, it becomes a frame
        .set(
          cursor,
          { autoAlpha: 1, x: () => stage.offsetWidth * 0.78, y: () => stage.offsetHeight * 0.72 },
          0.5,
        )
        .to(
          cursor,
          { x: () => at(frame, 'tl').x - 6, y: () => at(frame, 'tl').y - 6, duration: 0.7, ease: 'power3.inOut' },
          1.0,
        )
        .set(caret, { display: 'none' }, 1.7)
        .set(drag, { autoAlpha: 1, scaleX: 0, scaleY: 0, transformOrigin: '0 0' }, 1.75)
        .to(drag, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'power2.inOut' }, 1.75)
        .to(
          cursor,
          { x: () => at(frame, 'br').x + 2, y: () => at(frame, 'br').y + 2, duration: 0.5, ease: 'power2.inOut' },
          1.75,
        )
        .call(
          () => {
            frameSize.textContent = `${Math.round(frame.offsetWidth)} × ${Math.round(frame.offsetHeight)}`
            play('pop', 0.45)
          },
          [],
          2.28,
        )
        .to(frame, { autoAlpha: 1, duration: 0.12 }, 2.28)
        .to(drag, { autoAlpha: 0, duration: 0.2 }, 2.28)
        .from(frame.querySelectorAll('.hd'), { scale: 0, stagger: 0.02, duration: 0.25, ease: 'back.out(3)' }, 2.28)
        .to(stage, { autoAlpha: 0, duration: 0.14, ease: 'none' }, 3.0)

      // B · pen tool traces the silhouette
      const drawState = { p: 0 }
      const penTo = () => {
        const pt = stroke.getPointAtLength(drawState.p * len)
        const m = svg.getScreenCTM()
        const wr = silWrap.getBoundingClientRect()
        if (m) gsap.set(pen, { x: pt.x * m.a + pt.y * m.c + m.e - wr.left, y: pt.x * m.b + pt.y * m.d + m.f - wr.top })
      }
      tl.set(silWrap, { autoAlpha: 1 }, 3.05)
        .to([pen, vec], { autoAlpha: 1, duration: 0.2 }, 3.1)
        .to(
          drawState,
          {
            p: 1,
            duration: 2.1,
            ease: 'sine.inOut',
            onUpdate: () => {
              stroke.style.strokeDashoffset = String(dash * (1 - drawState.p))
              penTo()
              vecPoints.textContent = `${Math.round(3 + drawState.p * 55)} points`
            },
          },
          3.15,
        )
      for (let t = 3.2; t < 5.2; t += 0.16) tl.call(() => play('tick', 0.22), [], t)
      tl.to(fill, { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, 5.25)
        .to(stroke, { opacity: 0, duration: 0.4 }, 5.3)
        .to([pen, vec], { autoAlpha: 0, duration: 0.25 }, 5.25)

      // C · name smears in, silhouette slides right
      tl.to(
        silWrap,
        { x: () => (window.innerWidth > 900 ? window.innerWidth * 0.14 : 0), duration: 0.95, ease: 'power3.inOut' },
        5.75,
      )
        .call(() => play('whoosh', 0.5), [], 5.8)
        .fromTo(im, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'back.out(2)' }, 5.95)
        .set(nameText, { autoAlpha: 1 }, 6.05)
        .call(() => blurs.push(motionBlur(nameText, { from: 90, duration: 1.15 })), [], 6.05)
        .fromTo(nameText, { x: () => -window.innerWidth * 0.34 }, { x: 0, duration: 1.15, ease: 'expo.out' }, 6.05)
        .call(() => (document.body.dataset.intro = 'done'), [], 6.6)
        .fromTo(nameDot, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' }, 6.85)
        .fromTo(role, { y: 12 }, { y: 0, autoAlpha: 1, duration: 0.6 }, 6.95)
        .fromTo(meta, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12 }, 7.05)
        .to(cue, { autoAlpha: 1, duration: 0.6 }, 7.5)
        .set(skip, { autoAlpha: 0 }, 7.3)

      const skipIntro = () => {
        tl.progress(1, true)
        blurs.forEach((b) => b.progress(1))
        gsap.set([stage, dark], { autoAlpha: 0 })
        finish()
      }
      skip.addEventListener('click', skipIntro)

      if (instant) {
        skipIntro()
      } else {
        document.body.dataset.intro = 'playing'
        lockScroll(true)
        // Either button is the user gesture browsers require before audio can play.
        const begin = (withSound: boolean) => {
          setSound(withSound)
          tl.play(0)
          gsap.to(gate, { autoAlpha: 0, duration: 0.5, ease: 'power2.out', onComplete: () => setAwaitingStart(false) })
        }
        onEnable = () => begin(true)
        onMute = () => begin(false)
        enter?.addEventListener('click', onEnable, { once: true })
        mute?.addEventListener('click', onMute, { once: true })
        enter?.focus({ preventScroll: true })
      }

      // ── after the intro: gentle parallax ─────────────────────────
      gsap.to(svg, {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      })
      const sx = gsap.quickTo(svg, 'x', { duration: 0.8, ease: 'power3' })
      onMove = (e: PointerEvent) => sx((e.clientX / window.innerWidth - 0.5) * -22)
      window.addEventListener('pointermove', onMove)
    }, el)

    return () => {
      if (onEnable) enter?.removeEventListener('click', onEnable)
      if (onMute) mute?.removeEventListener('click', onMute)
      if (onMove) window.removeEventListener('pointermove', onMove)
      ctx.revert()
      blurs.forEach((b) => b.kill())
      lockScroll(false)
      document.body.dataset.intro = 'done'
    }
  }, [])

  return (
    <section className="hero" id="top" ref={root} data-chrome="light">
      {awaitingStart && (
        <div className="intro-gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
          <h2 className="intro-title" id="gate-title">
            Allow sound?
          </h2>
          <p>Best experienced with sound. You can continue muted.</p>
          <button type="button" className="btn btn-primary btn-xl intro-enter">
            Enable sound <span aria-hidden>↗</span>
          </button>
          <button type="button" className="intro-mute">
            Continue muted
          </button>
        </div>
      )}
      <div className="hero-bg" />
      <div className="hero-dark" />

      {/* A · canvas */}
      <div className="stage-a" aria-hidden>
        <div className="hello">
          <div className="hello-box">
            <div className="guides">
              <i className="g gh t" />
              <i className="g gh b" />
              <i className="g gv l" />
              <i className="g gv r" />
            </div>
            <h2 className="hello-text">
              {'HELLO'.split('').map((c, i) => (
                <span className="hl" key={i}>
                  {c}
                </span>
              ))}
              <i className="hello-dot" />
              <i className="hello-caret" />
            </h2>
            <span className="dim dim-w">0 px</span>
            <span className="dim dim-h">0 px</span>
            <div className="sel-drag" />
            <div className="sel-frame">
              {HANDLES.map((h) => (
                <i key={h} className={`hd ${h}`} />
              ))}
              <span className="sel-tag">Frame · Hello</span>
              <span className="sel-size">0 × 0</span>
            </div>
          </div>
        </div>
        <div className="ucursor">
          <svg width="18" height="18" viewBox="0 0 16 16">
            <path d="M2 1.5 14 7.2 8.2 8.8 6.6 14.5z" fill="currentColor" />
          </svg>
          <span>Alijonov</span>
        </div>
      </div>

      {/* B · silhouette */}
      <div className="sil-wrap">
        <svg className="sil" viewBox={SILHOUETTE_VIEWBOX} preserveAspectRatio="xMidYMax meet" role="img" aria-label="Silhouette portrait">
          <path className="sil-fill" d={SILHOUETTE_PATH} />
          <path className="sil-stroke" d={SILHOUETTE_PATH} fill="none" />
        </svg>
        <div className="pen">
          <svg width="22" height="22" viewBox="0 0 22 22">
            <path d="M3 19 5 12 14 3l5 5-9 9z" fill="#fff" stroke="#0b0b0f" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M14 3l5 5" stroke="#0b0b0f" strokeWidth="1.5" />
          </svg>
          <span>Pen P</span>
        </div>
        <div className="vec-label">
          <b>Vector · alijonov.svg</b>
          <span className="vec-points">3 points</span>
        </div>
      </div>

      {/* C · name */}
      <div className="hero-copy">
        <span className="im">I'M</span>
        <h1 className="name">
          <span className="name-text">{SITE.handle}</span>
          <i className="name-dot" />
        </h1>
        <p className="role-line">{SITE.roleLine}</p>
      </div>

      <div className="hero-meta">
        <p>{SITE.intro}</p>
        <div className="hero-cta">
          <GoLink to="/#works" className="btn btn-primary" data-cursor="Go">
            View works <span aria-hidden>↗</span>
          </GoLink>
          <GoLink to="/#contact" className="btn btn-ghost">
            Say hello
          </GoLink>
        </div>
      </div>

      <div className="scroll-cue" aria-hidden>
        <span>Scroll</span>
        <i />
      </div>
      <button type="button" className="skip">
        Skip intro →
      </button>
    </section>
  )
}
