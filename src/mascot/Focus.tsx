import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { cx } from '../ui/cx'
import { useStore } from '../lib/store'
import { useNews } from '../ui/Entry'
import { restUrl } from './clips'
import { ON_ENTRY, places, type EventId, type Facts, type PlaceId } from './config'
import { choose, enter, shows, tell, useView } from './director'
import s from './Focus.module.css'

interface Props {
  place: PlaceId
  /** What happened as this place appeared. Read once. A reaction to something from before the screen was opened is not played again: he simply stands there. */
  cue?: EventId
  facts?: Facts
  /** Next to a question: he stands still. */
  calm?: boolean
  className?: string
}

/**
 * A place where Focus may stand. His room is kept from the first moment, so nothing on the screen moves when he arrives, speaks or leaves.
 * Everything here is an extra to the content, so screen readers skip it. Whatever matters is written in the page itself.
 */
export function Focus(props: Props) {
  useStore() // the learner's choice may change
  const news = useNews(), cue = props.cue && (news || ON_ENTRY.has(props.cue)) ? props.cue : undefined
  const [act] = useState(() => (cue ? choose(cue, props.facts) : undefined))
  return shows(props.place, act) ? <Standing {...props} cue={cue} /> : null
}

function Standing({ place, cue, facts, calm = false, className }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [id] = useState(() => Symbol(place))
  const first = useRef({ cue, facts })
  const view = useView()
  const here = view.spot === id
  const { size, bubble } = places[place]
  const line = here ? view.line : undefined
  // The words stay while the bubble fades away.
  const [words, setWords] = useState('')
  if (line && line !== words) setWords(line)

  useEffect(() => {
    const leave = enter({ id, place, host: host.current!, calm })
    if (first.current.cue) tell(place, first.current.cue, first.current.facts)
    return leave
  }, [id, place, calm])

  return (
    <div className={cx(s.focus, className)} style={{ '--size': `${size}rem` } as CSSProperties} aria-hidden data-focus={place} data-bubble={bubble} data-here={here} data-speaking={Boolean(line)}>
      {bubble !== 'none' && <p className={s.bubble}>{words}</p>}
      <div className={s.box}>
        {here && !view.live && <img src={view.still ?? restUrl} alt="" width={312} height={312} draggable={false} onError={(e) => { if (!e.currentTarget.src.endsWith(restUrl)) e.currentTarget.src = restUrl }} />}
        <div ref={host} className={s.host} />
      </div>
    </div>
  )
}
