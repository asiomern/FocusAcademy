import { useParams } from 'react-router'
import { useGear } from '../lib/course'
import { PageTitle, Screen } from '../ui/Layout'
import { Row, Rows } from '../ui/Row'
import { NotFound } from './Fallback'

export function Guide() {
  const { guideId } = useParams()
  const { camera } = useGear()
  const guide = camera.guides.find((g) => g.id === guideId)
  if (!guide) return <NotFound />
  return (
    <Screen title={guide.title} narrow>
      <PageTitle title={guide.title} back={{ to: '/camera', label: 'המצלמה שלי' }}>אלה הנושאים שיקבלו מדריך מצולם. המדריכים עצמם עוד לא נכתבו.</PageTitle>
      <Rows>{guide.items.map((item) => <Row key={item} title={item} soon />)}</Rows>
    </Screen>
  )
}
