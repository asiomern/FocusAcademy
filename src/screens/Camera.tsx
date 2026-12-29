import { useState } from 'react'
import { useGear } from '../lib/course'
import { Segmented } from '../ui/Controls'
import { PageTitle, Screen, Section } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import { Row, Rows } from '../ui/Row'
import s from './Camera.module.css'

export function Camera() {
  const { camera, lens } = useGear()
  const [view, setView] = useState<'camera' | 'lens'>('camera')
  const item = view === 'camera' ? camera : lens
  return (
    <Screen title="המצלמה שלי">
      <PageTitle title="המצלמה שלי" />
      <div className={s.stage}>
        <div className={s.photo} key={item.id}><Photo image={item.image} alt={item.alt} eager sizes="(min-width: 56rem) 48rem, 100vw" /></div>
        <div className={s.info}>
          <Segmented label="מה להציג" hideLabel value={view} onChange={setView} options={[{ value: 'camera', label: 'מצלמה' }, { value: 'lens', label: 'עדשה' }]} />
          <h2><bdi>{item.brand} {item.name}</bdi></h2>
          <dl>{item.specs.map((x) => <div key={x.label}><dt>{x.label}</dt><dd><bdi>{x.value}</bdi></dd></div>)}</dl>
        </div>
      </div>
      <Section title="להכיר את המצלמה">
        <Rows>{camera.guides.map((g) => <Row key={g.id} icon={g.icon} title={g.title} detail={g.summary} to={`/camera/${g.id}`} />)}</Rows>
      </Section>
    </Screen>
  )
}
