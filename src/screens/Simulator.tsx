import { useParams } from 'react-router'
import { simulators } from '../content/practice'
import { ApertureLab } from '../ui/ApertureLab'
import { PageTitle, Screen } from '../ui/Layout'
import { NotFound } from './Fallback'

export function Simulator() {
  const { simulatorId } = useParams()
  const simulator = simulators.find((x) => x.id === simulatorId && x.ready)
  if (!simulator) return <NotFound />
  return (
    <Screen title={simulator.title} narrow>
      <PageTitle title={simulator.title} back={{ to: '/practice/simulators', label: 'סימולטורים' }}>הדמיה על תמונה אחת, לא צילום בעדשה.</PageTitle>
      <ApertureLab />
    </Screen>
  )
}
