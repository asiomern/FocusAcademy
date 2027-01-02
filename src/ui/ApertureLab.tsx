import { useGear } from '../lib/course'
import { ApertureRing } from './ApertureRing'
import { DepthScene } from './DepthScene'
import { useRemembered } from './Entry'
import s from './ApertureLab.module.css'

/** Photo plus aperture ring: the small demo shared by the sample lesson and the practice area. */
export function ApertureLab() {
  const { lens } = useGear()
  const [value, setValue] = useRemembered('ring', 0)
  const stop = lens.stops[Math.round(value)]
  return (
    <div className={s.lab}>
      <DepthScene value={value} className={s.scene} />
      <div className={s.readout} aria-live="polite">
        <strong dir="ltr">f/{stop}</strong>
        <span>{stop <= 2 ? 'פתח רחב, רקע רך' : stop <= 5.6 ? 'פתח בינוני, הרקע מתבהר' : 'פתח צר, הרקע חד'}</span>
      </div>
      <ApertureRing stops={lens.stops} value={value} onChange={setValue} />
    </div>
  )
}
