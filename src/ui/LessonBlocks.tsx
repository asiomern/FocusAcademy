import type { Block } from '../content/types'
import { ApertureLab } from './ApertureLab'
import { Compare } from './Compare'
import { Entry } from './Entry'
import { Photo } from './Photo'
import { VideoFrame } from './VideoFrame'
import s from './LessonBlocks.module.css'

function LessonBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'text': return <div className={s.text}>{block.heading && <h2>{block.heading}</h2>}<p>{block.body}</p></div>
    case 'photo': return <figure><Photo image={block.image} ratio="3 / 2" className={s.photo} />{block.caption && <figcaption>{block.caption}</figcaption>}</figure>
    case 'compare': return <figure><Compare image={block.image} before={block.before} after={block.after} /><figcaption>{block.caption}</figcaption></figure>
    case 'aperture': return <figure><ApertureLab /><figcaption>{block.caption}</figcaption></figure>
    case 'video': return <VideoFrame image={block.image} title={block.title} src={block.src} />
    case 'takeaway': return <p className={s.takeaway}>{block.body}</p>
  }
}

export const LessonBlocks = ({ blocks }: { blocks: Block[] }) => (
  <div className={s.blocks}>{blocks.map((block, i) => <Entry key={i} name={i}><LessonBlock block={block} /></Entry>)}</div>
)
