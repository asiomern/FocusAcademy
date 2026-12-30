import { COLS, SIZE, type Clip } from './clips'
import { timing } from './config'

const PAD = 8
export const BOX = SIZE + 2 * PAD

/**
 * One canvas for the whole app. It moves with Focus from place to place, so there can never be two of him.
 * Every change starts from whatever is on the canvas at that moment and melts into the next clip, even in the middle of a move.
 */
class Player {
  readonly canvas = document.createElement('canvas')
  private ctx = this.canvas.getContext('2d')!
  private before = document.createElement('canvas')
  private clip?: Clip
  private loop = false
  private still = false
  private onEnd?: () => void
  private time = 0
  private fade = 1
  private last = 0
  private frame = 0
  private running = false

  constructor() {
    for (const c of [this.canvas, this.before]) c.width = c.height = BOX
    this.canvas.setAttribute('aria-hidden', 'true')
  }

  get ready() { return Boolean(this.clip) }

  /** `loop` repeats, `still` holds the first frame. Otherwise it plays once and then calls `onEnd`. */
  play(clip: Clip, { loop = false, still = false, onEnd }: { loop?: boolean; still?: boolean; onEnd?: () => void } = {}) {
    if (clip === this.clip && loop === this.loop && still === this.still && !onEnd) return
    if (this.clip) {
      const b = this.before.getContext('2d')!
      b.clearRect(0, 0, BOX, BOX)
      b.drawImage(this.canvas, 0, 0)
      this.fade = 0
    }
    Object.assign(this, { clip, loop, still, onEnd, time: 0 })
    this.draw()
    this.wake()
  }

  /** Runs only while he can be seen. A clip that is stopped goes on from the same frame. */
  setRunning(on: boolean) { this.running = on; if (on) this.wake(); else { cancelAnimationFrame(this.frame); this.frame = 0 } }

  private wake() {
    if (!this.running || this.frame || !this.clip) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    const passed = Math.min(100, now - this.last)
    if (passed < 30) { this.frame = requestAnimationFrame(this.tick); return } // about 30 pictures a second are plenty
    this.last = now
    this.fade = Math.min(1, this.fade + passed / timing.fade)
    if (!this.still) this.time += passed
    this.draw()
    const { clip, onEnd } = this
    if (clip && !this.loop && !this.still && this.time >= (clip.frames - 1) * clip.ms) { this.still = true; this.time = (clip.frames - 1) * clip.ms; this.onEnd = undefined; onEnd?.() }
    // Resting on a single frame costs nothing.
    if (this.running && !this.frame && (this.fade < 1 || !this.still)) this.frame = requestAnimationFrame(this.tick)
  }

  private put(index: number, share: number) {
    const { sheet, k, dx, dy } = this.clip!
    this.ctx.globalAlpha = share
    this.ctx.drawImage(sheet, (index % COLS) * SIZE, Math.floor(index / COLS) * SIZE, SIZE, SIZE, PAD + dx, PAD + dy, SIZE * k, SIZE * k)
  }

  /** Two pictures added by their shares make a true blend: he never turns see-through in the middle. */
  private draw() {
    const { ctx, clip } = this
    if (!clip) return
    const at = this.time / clip.ms, i = Math.floor(at), mix = at - i, n = clip.frames
    const now = this.loop ? i % n : Math.min(i, n - 1), next = this.loop ? (now + 1) % n : Math.min(now + 1, n - 1)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, BOX, BOX)
    ctx.globalCompositeOperation = 'lighter'
    if (this.fade < 1) { ctx.globalAlpha = 1 - this.fade; ctx.drawImage(this.before, 0, 0) }
    this.put(now, this.fade * (1 - mix))
    if (mix) this.put(next, this.fade * mix)
  }
}

let one: Player | undefined
export const player = () => (one ??= new Player())
