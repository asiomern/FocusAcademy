import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from './cx'
import { Icon, type IconName } from './Icon'
import s from './Button.module.css'

interface Props {
  children: ReactNode
  /** `text` is for a side option, such as skipping. `on` is a switch-like action that is active now. */
  variant?: 'primary' | 'quiet' | 'danger' | 'text' | 'on'
  /** Full width on a phone, for the main action inside a step. */
  wide?: boolean
  icon?: IconName
  to?: string
  onClick?: () => void
  disabled?: boolean
}

/** With `to` it is a link, otherwise a button. */
export function Button({ children, variant = 'primary', wide, icon, to, onClick, disabled }: Props) {
  const className = cx(s.button, s[variant], wide && s.wide)
  const content = <>{icon && <Icon name={icon} size={20} />}<span>{children}</span></>
  if (to) return <Link className={className} to={to} viewTransition>{content}</Link>
  return <button type="button" className={className} onClick={onClick} disabled={disabled}>{content}</button>
}
