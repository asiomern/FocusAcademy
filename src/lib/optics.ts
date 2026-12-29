/**
 * Textbook depth-of-field and exposure arithmetic, used only to illustrate the idea.
 * These are not measurements of a real lens.
 */
const CIRCLE_MM = 0.03 // customary circle of confusion for a full-frame sensor

/** The exact value behind the rounded number on the ring: position 0 is f/1.4, and each stop multiplies by the square root of two. */
export const exactStop = (position: number) => Math.SQRT2 ** (position + 1)

export function depthOfField(focalMm: number, position: number, distanceM: number) {
  const n = exactStop(position), f = focalMm / 1000
  const hyperfocal = (focalMm * focalMm) / (n * CIRCLE_MM) / 1000 + f
  const near = (distanceM * (hyperfocal - f)) / (hyperfocal + distanceM - 2 * f)
  const far = distanceM >= hyperfocal ? Infinity : (distanceM * (hyperfocal - f)) / (hyperfocal - distanceM)
  return { near, far, total: far - near }
}

/** Whole-stop shutter speeds, keyed by the power of two they stand for (13 = 1/8000). */
const SPEEDS: Record<number, string> = {
  13: '1/8000', 12: '1/4000', 11: '1/2000', 10: '1/1000', 9: '1/500', 8: '1/250', 7: '1/125', 6: '1/60', 5: '1/30', 4: '1/15', 3: '1/8', 2: '1/4', 1: '0.5"', 0: '1"', [-1]: '2"', [-2]: '4"',
}
const FASTEST = 13

/** What aperture priority would choose at a fixed ISO. `light` is the exposure value of the scene at ISO 100. */
export function shutterFor(position: number, light: number, iso = 100) {
  const power = light - 1 - Math.round(position) + Math.round(Math.log2(iso / 100))
  const label = SPEEDS[Math.min(FASTEST, power)]
  return { power, label, spoken: spoken(label), tooBright: power > FASTEST, handheldRisk: power < 7 }
}

/** How to read a shutter speed out loud, for someone who has never seen one. */
function spoken(label: string) {
  if (label.startsWith('1/')) return `חלק אחד מתוך ${label.slice(2)} של שנייה`
  return { '0.5"': 'חצי שנייה', '1"': 'שנייה שלמה', '2"': 'שתי שניות שלמות' }[label] ?? `${label.replace('"', '')} שניות שלמות`
}
