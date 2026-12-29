import type { ImageId } from '../../content/images'
import { cx } from '../cx'
import { DepthScene } from '../DepthScene'
import { Photo } from '../Photo'
import s from './CameraDisplay.module.css'

interface Props {
  value: number; stop: number; shutter: string; iso?: number; warn?: boolean
  /** Another photo instead of the demo scene. `smear` blurs it, to illustrate a long shutter time. */
  photo?: ImageId; smear?: number
  /** Points at the number the learner should look for. */
  mark?: 'aperture' | 'shutter'
  wide?: boolean
}

/** A simplified camera screen: the scene and the row of settings under it. */
export function CameraDisplay({ value, stop, shutter, iso = 100, warn, photo, smear = 0, mark, wide }: Props) {
  const scene = cx(s.scene, wide && s.wide)
  return (
    <div className={s.display}>
      <span className={s.mode} dir="ltr">A</span>
      {photo ? <div className={scene}><Photo image={photo} sizes="(min-width: 56rem) 40rem, 100vw" style={{ filter: smear ? `blur(${smear}px)` : undefined }} /></div> : <DepthScene value={value} className={scene} />}
      <div className={s.row} dir="ltr">
        <span className={cx(s.shutter, warn && s.warn)} data-mark={mark === 'shutter'}>{shutter}</span><span data-mark={mark === 'aperture'}>F{stop}</span><span>ISO {iso}</span>
      </div>
    </div>
  )
}
