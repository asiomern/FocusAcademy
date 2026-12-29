import type { Mission } from '../content/types'
import { actions, useStore } from '../lib/store'
import { Button } from './Button'

export function MissionDone({ mission }: { mission: Mission }) {
  const done = useStore().completedMissions.includes(mission.id)
  return <Button variant="quiet" icon="check" pressed={done} onClick={() => actions.toggleMission(mission.id)}>{done ? 'המשימה הושלמה' : 'סימון כהושלמה'}</Button>
}
