import type { ReactNode } from 'react'
import { Link, useViewTransitionState } from 'react-router'
import type { ImageId } from '../content/images'
import { cx } from './cx'
import { Cover } from './Cover'
import { Icon } from './Icon'
import { SoonTag } from './SoonTag'
import s from './PictureCard.module.css'

interface Props {
  to: string
  /** Without a picture a drawn cover stands in. */
  image?: ImageId
  title: string
  detail?: ReactNode
  /** Shown large beside the title, and read out as `numberLabel`. */
  number?: number
  numberLabel?: string
  soon?: boolean
  done?: boolean
  eager?: boolean
  /** While a level is closed its pictures are not asked for. */
  held?: boolean
  /** The picture grows into the next screen. */
  grows?: boolean
}

export const PictureCards = ({ children, ordered }: { children: ReactNode; ordered?: boolean }) => { const List = ordered ? 'ol' : 'ul'; return <List className={s.cards}>{children}</List> }

/** A chapter or a lesson: its cover, its name and where it stands. */
export function PictureCard({ to, image, title, detail, number, numberLabel, soon, done, eager, held, grows }: Props) {
  const opening = useViewTransitionState(to)
  return (
    <li>
      <Link to={to} className={cx(s.card, soon && s.soon)} viewTransition>
        {!held && <Cover image={image} sizes="(min-width: 56rem) 25rem, (min-width: 38rem) 46vw, 92vw" eager={eager} style={grows && opening ? { viewTransitionName: 'chapter-photo' } : undefined} />}
        {done && <span className={s.done}><Icon name="check" size={18} /><span className="sr-only">הושלם</span></span>}
        <div className={s.text}>
          {number !== undefined && <span className={s.number} aria-hidden>{number}</span>}
          <div>
            <h3>{numberLabel && <span className="sr-only">{numberLabel}: </span>}{title}</h3>
            {(detail || soon) && <p>{detail}{soon && <SoonTag />}</p>}
          </div>
        </div>
      </Link>
    </li>
  )
}
