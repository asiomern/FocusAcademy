import type { Mission } from '../content/types'
import { actions, useStore } from '../lib/store'
import { DoneMark } from './Feedback'

export function MissionDone({ mission }: { mission: Mission }) {
  const done = useStore().completedMissions.includes(mission.id)
  return <DoneMark done={done} mark="סימון כהושלמה" text="המשימה הושלמה" onToggle={() => actions.markMission(mission.id, !done)} />
}
