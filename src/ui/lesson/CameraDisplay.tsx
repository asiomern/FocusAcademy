import { cx } from '../cx'
import { DepthScene } from '../DepthScene'
import s from './CameraDisplay.module.css'

/** A simplified camera screen: the scene and the row of settings under it. */
export function CameraDisplay({ value, stop, shutter, warn }: { value: number; stop: number; shutter: string; warn?: boolean }) {
  return (
    <div className={s.display}>
      <span className={s.mode} dir="ltr">A</span>
      <DepthScene value={value} className={s.scene} />
      <div className={s.row} dir="ltr">
        <span className={cx(s.shutter, warn && s.warn)}>{shutter}</span><span className={s.f}>F{stop}</span><span>ISO 100</span>
      </div>
    </div>
  )
}
