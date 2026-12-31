import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useStore } from '../lib/store'
import { Welcome } from '../screens/Welcome'
import { ScrollCue } from '../ui/ScrollCue'
import { Icon, type IconName } from '../ui/Icon'
import s from './Shell.module.css'

const areas: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'בית', icon: 'home' },
  { to: '/course', label: 'מסלול', icon: 'course' },
  { to: '/camera', label: 'המצלמה שלי', icon: 'camera' },
  { to: '/practice', label: 'תרגול', icon: 'practice' },
  { to: '/me', label: 'האזור שלי', icon: 'me' },
]

export function Shell() {
  const { pathname } = useLocation()
  const { met } = useStore()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    main.current?.focus({ preventScroll: true }) // screen readers continue from the new screen
  }, [pathname])

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 24)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])

  // The first visit to the home screen starts with an introduction. A direct link to a lesson opens the lesson.
  if (pathname === '/' && !met) return <><main ref={main} tabIndex={-1}><Welcome /></main><ScrollCue /></>
  return (
    <>
      <a className={s.skip} href="#main">דילוג לתוכן</a>
      <header className={s.bar} data-solid={scrolled}>
        <Link to="/" className={s.brand} dir="ltr" viewTransition>Focus Academy</Link>
        <nav aria-label="אזורים" className={s.nav}>
          {areas.map((a) => (
            <NavLink key={a.to} to={a.to} end={a.to === '/'} viewTransition>
              <Icon name={a.icon} size={23} /><span>{a.label}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1} className={s.main}><Outlet /></main>
      <ScrollCue />
      {/* Every direct visit has the key 'default'. The path keeps one screen from opening at the depth another was left at. */}
      <ScrollRestoration getKey={(at) => (at.key === 'default' ? at.pathname + at.search : at.key)} />
    </>
  )
}
