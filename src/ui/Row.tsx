import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from './cx'
import { Icon, type IconName } from './Icon'
import { SoonTag } from './SoonTag'
import s from './Row.module.css'

interface Props {
  title: string
  detail?: ReactNode
  icon?: IconName
  /** Without `to` the row is plain text, marked as "in preparation" when `soon` is set. */
  to?: string
  soon?: boolean
  done?: boolean
}

export const Rows = ({ children }: { children: ReactNode }) => <ul className={s.rows}>{children}</ul>

export function Row({ title, detail, icon, to, soon, done }: Props) {
  const body = (
    <>
      {icon && <Icon name={icon} className={s.icon} />}
      <span className={s.text}><span className={s.title}>{title}</span>{detail && <span className={s.detail}>{detail}</span>}</span>
      {soon && <SoonTag />}
      {done && <><Icon name="check" size={20} className={s.done} /><span className="sr-only">הושלם</span></>}
      {to && <Icon name="forward" size={20} className={s.chevron} />}
    </>
  )
  return <li>{to ? <Link className={cx(s.row, s.link)} to={to} viewTransition>{body}</Link> : <div className={s.row}>{body}</div>}</li>
}
