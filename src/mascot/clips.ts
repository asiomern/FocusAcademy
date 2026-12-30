import { saveData } from '../lib/preload'
import meta from './clips.json'

/** Loads the packed clips. The files stay in memory once fetched. Only a few are kept unpacked, because each takes about 12 MB then. */
export interface Clip { id: string; sheet: ImageBitmap; frames: number; ms: number; k: number; dx: number; dy: number }
export const SIZE = 312
export const COLS = 8
const OPEN = 4

const base = `${import.meta.env.BASE_URL}mascot/`
export const restUrl = `${base}rest.webp`
export const poseUrl = (clip: string) => `${base}pose/${clip}.webp`

const files = new Map<string, Promise<Blob>>()
const open = new Map<string, Promise<Clip>>()

function file(id: string) {
  let found = files.get(id)
  if (!found) {
    found = fetch(`${base}${id}.webp`, { priority: 'low' } as RequestInit).then((r) => { if (!r.ok) throw new Error(`${id}: ${r.status}`); return r.blob() })
    files.set(id, found)
    // A failed download is forgotten, so the next occasion tries again.
    found.catch(() => files.delete(id))
  }
  return found
}

export function loadClip(id: string): Promise<Clip> {
  const known = open.get(id)
  if (known) { open.delete(id); open.set(id, known); return known } // the most recent goes last
  const info = (meta as Record<string, Omit<Clip, 'id' | 'sheet'>>)[id]
  const next = file(id).then((blob) => createImageBitmap(blob)).then((sheet) => ({ id, sheet, ...info }))
  open.set(id, next)
  next.catch(() => open.delete(id))
  for (const old of open.keys()) {
    if (open.size <= OPEN) break
    if (old === 'idle' || old === 'blink' || old === id) continue
    // Not closed by hand: it may still be on screen for a moment. The browser frees it once nothing draws it.
    open.delete(old)
  }
  return next
}

/** Quietly fetches what may be needed next. Files only, nothing is unpacked. */
export function prepare(ids: string[], posesOnly: boolean) {
  if (saveData()) return
  for (const id of ids) { if (!posesOnly) file(id).catch(() => {}); new Image().src = poseUrl(id) }
}
