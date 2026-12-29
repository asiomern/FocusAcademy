import type { QuestionVisual as Visual } from '../../content/types'
import { useGear } from '../../lib/course'
import { DepthScene } from '../DepthScene'
import { Photo } from '../Photo'
import { ApertureBlades } from './ApertureBlades'
import { CameraDisplay } from './CameraDisplay'
import { Marked } from './Marked'
import { SideView } from './SideView'
import { Exposed, Journey, Opening, Shutter } from './Visuals'
import s from './QuestionVisual.module.css'

/** The picture that belongs to a question. The summary shows the same one again. */
export function QuestionVisual({ visual }: { visual: Visual }) {
  const { lens } = useGear()
  switch (visual.type) {
    case 'scene': return <DepthScene value={visual.position} alt={visual.alt} className={s.scene} />
    case 'exposed': return <Exposed level={visual.level} />
    case 'opening': return <Opening size={visual.size} />
    case 'time': return <Shutter length={visual.length} />
    case 'journey': return <Journey part={visual.part} cap={visual.cap} />
    case 'photo': return <Marked markers={visual.marker && [visual.marker]}><Photo image={visual.image} alt={visual.alt} ratio="4 / 3" sizes="(min-width: 56rem) 38rem, 100vw" /></Marked>
    case 'view': return <SideView view={visual.view} label={visual.alt} />
    case 'display': return <div role="img" aria-label={visual.alt}><CameraDisplay value={visual.display.position} stop={lens.stops[visual.display.position]} shutter={visual.display.shutter} warn={visual.display.warn} wide /></div>
    case 'blades': return <div className={s.blades}>{visual.positions.map((p) => <figure key={p}><ApertureBlades value={p} /><figcaption dir="ltr">f/{lens.stops[p]}</figcaption></figure>)}</div>
  }
}
