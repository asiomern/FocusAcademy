import type { Dial, Tone } from '../content/types'

/** The beginner simulators count in doublings around a good exposure. Dials run 0 to 4 and 2 is the middle. */
export type Dials = Partial<Record<Dial, number>>
export const DIAL_MAX = 4
export const levelOf = (dials: Dials) => Object.values(dials).reduce((sum, v) => sum + v - 2, 0)
export const toneOf = (level: number): Tone => (level < -0.6 ? 'dark' : level > 0.7 ? 'bright' : 'right')
export const toneName: Record<Tone, string> = { dark: 'כהה מדי', right: 'תמונה טובה', bright: 'בהירה מדי' }
/** CSS brightness for a level. An illustration, not a measured exposure. */
export const brightness = (level: number) => (level < -8 ? 0 : 2 ** (level * 0.8))
/** Share of the clock for each time dial position. Each step is twice the one before. */
export const timeShare = (length: number) => 0.05 * 2 ** length
