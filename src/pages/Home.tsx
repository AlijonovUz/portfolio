import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { chromeOnEnter, scrollToTarget } from '../lib/scroll'
import About from '../sections/About'
import Contact from '../sections/Contact'
import Hero from '../sections/Hero'
import Process from '../sections/Process'
import Services from '../sections/Services'
import Stack from '../sections/Stack'
import Toggle from '../sections/Toggle'
import Works from '../sections/Works'

export default function Home() {
  const wrap = useRef<HTMLDivElement>(null)
  const { hash } = useLocation()

  useEffect(() => {
      document.title = 'Abdulbosit Alijonov — Backend Developer'
  }, [])

  // the hero is the only non-pinned light section without its own trigger
  useLayoutEffect(() => {
    const hero = wrap.current!.querySelector('#top')!
    const st = chromeOnEnter(hero, 'light')
    return () => st.kill()
  }, [])

  // Deep links like /#works or /works. Pin spacers and images keep changing the page height while
  // it loads (each ScrollTrigger.refresh() can undo a jump), so retry until the target sticks
  // or the visitor starts scrolling themselves.
  useEffect(() => {
    if (!hash) return
    let tries = 0
    let stop = false
    const onUser = () => void (stop = true)
    window.addEventListener('wheel', onUser, { passive: true })
    window.addEventListener('touchstart', onUser, { passive: true })
    const timer = window.setInterval(() => {
      const el = document.querySelector(hash)
      if (stop || !el || ++tries > 8) return window.clearInterval(timer)
      if (Math.abs(el.getBoundingClientRect().top) > 4) scrollToTarget(hash, true)
      else if (tries > 3) window.clearInterval(timer)
    }, 500)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('wheel', onUser)
      window.removeEventListener('touchstart', onUser)
    }
  }, [hash])

  return (
    <div ref={wrap}>
      <Hero />
      <About />
      <Toggle />
      <Services />
      <Process />
      <Stack />
      <Works />
      <Contact />
    </div>
  )
}
