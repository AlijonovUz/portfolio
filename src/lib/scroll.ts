import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let instance: Lenis | null = null

/** Starts Lenis smooth scrolling and drives it from GSAP's ticker. */
export function initScroll() {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
  instance = lenis
  lenis.on('scroll', ScrollTrigger.update)
  // pin spacers change the page height; without this Lenis keeps a stale scroll limit (0 on first paint)
  const onRefresh = () => lenis.resize()
  ScrollTrigger.addEventListener('refresh', onRefresh)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    ScrollTrigger.removeEventListener('refresh', onRefresh)
    gsap.ticker.remove(tick)
    lenis.destroy()
    instance = null
  }
}

export function scrollToTarget(target: string | number | HTMLElement, immediate = false) {
  if (instance) {
    instance.resize()
    instance.scrollTo(target, {
      immediate,
      duration: 1.6,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    })
  } else if (typeof target === 'number') {
    window.scrollTo(0, target)
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView()
  }
}

export function lockScroll(lock: boolean) {
  if (lock) instance?.stop()
  else instance?.start()
}

/** Chrome (fixed corner labels) colour follows the section under it. */
export function setChrome(theme: 'light' | 'dark') {
  document.body.dataset.chrome = theme
}

/** For non-pinned sections: switches the chrome colour while the section is under the top bar. */
export function chromeOnEnter(el: Element, theme: 'light' | 'dark') {
  return ScrollTrigger.create({
    trigger: el,
    start: 'top 40px',
    end: 'bottom 40px',
    onToggle: (s) => s.isActive && setChrome(theme),
  })
}
