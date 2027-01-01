import { useId, useState, type CSSProperties } from 'react'
import type { RecapCard } from '../../content/types'
import { cx } from '../cx'
import { QuestionVisual } from './QuestionVisual'
import s from './Recap.module.css'

/** *Stars* around the words that matter. */
const Marks = ({ text }: { text: string }) => <>{text.split('*').map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>

const Picture = ({ card }: { card: RecapCard }) => <span className={cx(s.picture, card.visuals.length > 1 && s.two)} aria-hidden>{card.visuals.map((v, i) => <span key={i}><QuestionVisual visual={v} /></span>)}</span>
const order = (i: number) => ({ '--i': i }) as CSSProperties

/** The end of a lesson: every idea as a picture with one sentence. The words are there from the first moment, and only the pictures develop, one after the other. */
export const RecapCards = ({ cards }: { cards: RecapCard[] }) => (
  <ul className={s.cards}>{cards.map((c, i) => <li key={c.name} style={order(i)}><Picture card={c} /><div><b>{c.name}</b><p><Marks text={c.text} /></p></div></li>)}</ul>
)

/** The start of the next lesson: the same pictures, as a reminder. The sentence opens on a tap, so it does not answer the question below before it was asked for. */
export function RecapPeek({ cards }: { cards: RecapCard[] }) {
  const id = useId()
  const [open, setOpen] = useState<number>()
  return (
    <div className={s.peek}>
      <div className={s.tiles}>
        {cards.map((c, i) => <button key={c.name} type="button" style={order(i)} aria-expanded={open === i} aria-controls={id} onClick={() => setOpen(open === i ? undefined : i)}><Picture card={c} /><span>{c.name}</span></button>)}
      </div>
      <p id={id} className={s.said} role="status" data-open={open !== undefined}>{open === undefined ? 'לחיצה על תמונה מזכירה.' : <span key={open}><Marks text={cards[open].text} /></span>}</p>
    </div>
  )
}
