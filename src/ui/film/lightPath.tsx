import { DepthScene } from '../DepthScene'
import { imageUrl, srcSet } from '../Photo'
import type { FilmScript } from './Film'
import s from './lightPath.module.css'

/**
 * From a moment, through the camera, to a photo. For the lesson on how a photo forms.
 * The optics are drawn as they are: light from the top of the scene lands at the bottom of the sensor, light from
 * its bottom lands at the top, so the picture forms upside down and the camera turns it.
 */
const lion = <DepthScene value={3} animate={false} className={s.fill} alt="" />
const place = (x: number, turn: number, flip: number, scale: number) => `perspective(900px) translate(${x ? 'var(--sensor), -9cqh' : flip ? '0px, -9cqh' : '0px, 0px'}) rotateY(${turn}deg) rotateZ(${flip}deg) scale(${scale})`

export const lightPath: FilmScript = {
  duration: 10000,
  label: 'סרטון קצר: אור מהאריה עובר דרך העדשה, מגיע אל החיישן, נוצרת עליו תמונה הפוכה, והמצלמה מיישרת אותה.',
  captions: [
    { at: 0, still: 0.12, text: 'רגע אחד.' },
    { at: 0.22, still: 0.32, text: 'לחיצה אחת קטנה.' },
    { at: 0.45, still: 0.56, text: 'האור נכנס דרך העדשה,' },
    { at: 0.61, still: 0.65, text: 'ומגיע אל החיישן.' },
    { at: 0.72, still: 0.78, text: 'התמונה נוצרת הפוכה, והמצלמה מיישרת.' },
    { at: 0.9, still: 1, text: 'והרגע נשאר.' },
  ],
  layers: [
    { id: 'scene', content: lion, frames: [
      { offset: 0, opacity: 0, transform: 'scale(1)' }, { offset: 0.05, opacity: 1 }, { offset: 0.2, opacity: 1 },
      { offset: 0.26, opacity: 0, transform: 'scale(1.09)' }, { offset: 1, opacity: 0, transform: 'scale(1.09)' },
    ] },
    { id: 'photographer', className: s.push, content: <img src={imageUrl('photographer-1280.webp')} srcSet={srcSet('photographer')} sizes="max(108vw, 130vh)" alt="" />, frames: [
      { offset: 0, opacity: 0, transform: 'scale(1)' }, { offset: 0.2, opacity: 0, transform: 'scale(1)' }, { offset: 0.26, opacity: 1 },
      { offset: 0.34, opacity: 1, transform: 'scale(1.12)', easing: 'cubic-bezier(.6,0,.9,.5)' },
      { offset: 0.43, opacity: 1 }, { offset: 0.48, opacity: 0, transform: 'scale(11)' }, { offset: 1, opacity: 0, transform: 'scale(11)' },
    ] },
    { id: 'camera', className: s.inside, content: (
      <svg viewBox="0 0 360 240">
        <defs><clipPath id="film-lion"><circle cx="300" cy="120" r="44" /></clipPath></defs>
        <path className={s.body} d="M36 62h30l12 -16h40l12 16h14v116H36z" /><path className={s.barrel} d="M144 74h38v92h-38z" />
        <image href={imageUrl('hero-640.webp')} x="236" y="70" width="150" height="100" preserveAspectRatio="xMidYMid slice" clipPath="url(#film-lion)" /><circle className={s.ring} cx="300" cy="120" r="44" />
        <ellipse className={s.glass} cx="150" cy="120" rx="10" ry="36" /><rect className={s.sensor} x="66" y="84" width="5" height="72" rx="1.5" />
      </svg>
    ), frames: [
      { offset: 0, opacity: 0, transform: 'scale(1.25)' }, { offset: 0.44, opacity: 0, transform: 'scale(1.25)', easing: 'cubic-bezier(.2,.8,.3,1)' }, { offset: 0.53, opacity: 1, transform: 'scale(1)' },
      { offset: 0.72, opacity: 1 }, { offset: 0.78, opacity: 0.12 }, { offset: 0.88, opacity: 0, transform: 'scale(1)' }, { offset: 1, opacity: 0, transform: 'scale(1)' },
    ] },
    // Two points of the scene. Each one's light spreads to the whole lens, and meets again on the other side.
    { id: 'light', className: s.inside, content: (
      <svg viewBox="0 0 360 240">
        <path className={s.warm} d="M300 80L150 86L70 141.3L150 154z" /><path className={s.cool} d="M300 160L150 154L70 98.7L150 86z" />
      </svg>
    ), frames: [
      { offset: 0, opacity: 0, clipPath: 'inset(0 0 0 84%)' }, { offset: 0.5, opacity: 0, clipPath: 'inset(0 0 0 84%)' }, { offset: 0.52, opacity: 1, clipPath: 'inset(0 0 0 84%)' },
      { offset: 0.65, opacity: 1, clipPath: 'inset(0 0 0 18%)' }, { offset: 0.72, opacity: 1 }, { offset: 0.78, opacity: 0.08 }, { offset: 0.88, opacity: 0, clipPath: 'inset(0 0 0 18%)' }, { offset: 1, opacity: 0, clipPath: 'inset(0 0 0 18%)' },
    ] },
    { id: 'picture', className: s.picture, content: lion, frames: [
      { offset: 0, opacity: 0, transform: place(1, 80, 180, 0.13) }, { offset: 0.63, opacity: 0, transform: place(1, 80, 180, 0.13) },
      { offset: 0.67, opacity: 1, transform: place(1, 80, 180, 0.13), easing: 'cubic-bezier(.3,.7,.2,1)' },
      { offset: 0.76, opacity: 1, transform: place(0, 0, 180, 0.46) }, { offset: 0.81, opacity: 1, transform: place(0, 0, 180, 0.46), easing: 'cubic-bezier(.5,0,.15,1)' },
      { offset: 0.92, opacity: 1, transform: place(0, 0, 0, 1) }, { offset: 1, opacity: 1, transform: place(0, 0, 0, 1) },
    ] },
    { id: 'finder', className: s.finder, content: <><i /><i /><i /><i /></>, frames: [
      { offset: 0, opacity: 0, transform: 'scale(1.12)', color: '#f1eeea' }, { offset: 0.05, opacity: 0, transform: 'scale(1.12)' }, { offset: 0.11, opacity: 1, transform: 'scale(1)', color: '#f1eeea' }, { offset: 0.13, color: '#86c796' },
      { offset: 0.2, opacity: 1 }, { offset: 0.24, opacity: 0 }, { offset: 0.92, opacity: 0 }, { offset: 0.95, opacity: 1 }, { offset: 1, opacity: 1, transform: 'scale(1)', color: '#86c796' },
    ] },
  ],
}
