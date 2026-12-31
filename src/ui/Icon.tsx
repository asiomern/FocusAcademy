import {
  Aperture, BookOpenCheck, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleDot, Clock3, House, ImageOff, Menu, Play,
  RotateCcw, Route, SlidersHorizontal, Target, UserRound, X, Gauge, type LucideIcon,
} from 'lucide-react'

/** The single icon set of the app. Screens ask for a name, so the drawing style can change in one place. */
const icons = {
  home: House, course: Route, camera: Camera, practice: Target, me: UserRound,
  aperture: Aperture, quiz: BookOpenCheck, mission: Camera, dial: CircleDot, menu: Menu, modes: Gauge,
  settings: SlidersHorizontal, check: Check, close: X, play: Play, soon: Clock3, reset: RotateCcw, missing: ImageOff,
  down: ChevronDown, up: ChevronUp,
  forward: ChevronLeft, back: ChevronRight, // RTL: forward points left
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof icons

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  const Glyph = icons[name]
  return <Glyph size={size} strokeWidth={1.6} aria-hidden className={className} style={{ flex: 'none' }} />
}
