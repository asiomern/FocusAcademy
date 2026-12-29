import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from './cx'
import { Icon } from './Icon'
import s from './Layout.module.css'

/** Screen frame: sets the tab title and the reading width. `bleed` lets a photo start at the very top. */
export function Screen({ title, bleed, narrow, children }: { title: string; bleed?: boolean; narrow?: boolean; children: ReactNode }) {
  useEffect(() => { document.title = title === 'Focus Academy' ? title : `${title} | Focus Academy` }, [title])
  return <div className={cx(s.screen, !bleed && s.padded, narrow && s.narrow)}>{children}</div>
}

export function PageTitle({ title, children, back }: { title: string; children?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className={s.pageTitle}>
      {back && <BackLink {...back} />}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  )
}

export const BackLink = ({ to, label }: { to: string; label: string }) => (
  <Link className={s.back} to={to} viewTransition><Icon name="back" size={20} />{label}</Link>
)

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className={s.section}>
      <div className={s.head}><h2>{title}</h2>{aside}</div>
      {children}
    </section>
  )
}
