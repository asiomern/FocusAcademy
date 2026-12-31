import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { followScreen } from '../lib/page'
import { cx } from './cx'
import { Icon } from './Icon'
import s from './Layout.module.css'

/** Screen frame: sets the tab title and the reading width. `bleed` lets a photo start at the very top, and `full` fills the window by itself and needs no room under it. */
export function Screen({ title, bleed, full, narrow, children }: { title: string; bleed?: boolean; full?: boolean; narrow?: boolean; children: ReactNode }) {
  useEffect(() => { document.title = title === 'Focus Academy' ? title : `${title} | Focus Academy` }, [title])
  const frame = useRef<HTMLDivElement>(null), tail = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => followScreen(frame.current!, tail.current), [full])
  return <div ref={frame} className={cx(s.screen, !bleed && s.padded, narrow && s.narrow)}>{children}{!full && <div ref={tail} className={s.tail} />}</div>
}

interface Back { to: string; label: string; /** Handed to the screen that opens. */ state?: unknown }
export function PageTitle({ title, children, back }: { title: string; children?: ReactNode; back?: Back }) {
  return (
    <header className={s.pageTitle}>
      {back && <BackLink {...back} />}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  )
}

export const BackLink = ({ to, label, state }: Back) => (
  <Link className={s.back} to={to} state={state} viewTransition><Icon name="back" size={20} />{label}</Link>
)

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className={s.section}>
      <div className={s.head}><h2>{title}</h2>{aside}</div>
      {children}
    </section>
  )
}
