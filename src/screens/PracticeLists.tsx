import { Link } from 'react-router'
import { missions, quizzes, simulators } from '../content/practice'
import { useStore } from '../lib/store'
import { DepthScene } from '../ui/DepthScene'
import { Icon } from '../ui/Icon'
import { Focus } from '../mascot/Focus'
import { PageTitle, Screen } from '../ui/Layout'
import { MissionDone } from '../ui/MissionDone'
import { Photo } from '../ui/Photo'
import { Row, Rows } from '../ui/Row'
import s from './PracticeLists.module.css'

const back = { to: '/practice', label: 'תרגול' }

export function Simulators() {
  const [open, ...rest] = [...simulators].sort((a, b) => Number(b.ready) - Number(a.ready))
  return (
    <Screen title="סימולטורים">
      <PageTitle title="סימולטורים" back={back}>משנים הגדרה ורואים מיד מה קורה לתמונה.</PageTitle>
      <div className={s.simulators}>
        <Link to={`/practice/simulators/${open.id}`} className={s.feature} viewTransition>
          <DepthScene value={0} className={s.scene} />
          <div className={s.featureText}><div><h2>{open.title}</h2><p>{open.summary}</p></div><Icon name="forward" /></div>
        </Link>
        <Rows>{rest.map((x) => <Row key={x.id} title={x.title} detail={x.summary} soon />)}</Rows>
      </div>
    </Screen>
  )
}

export function Quizzes() {
  const { quizResults } = useStore()
  const list = [...quizzes].sort((a, b) => Number(Boolean(b.questions)) - Number(Boolean(a.questions)))
  return (
    <Screen title="מבחני ידע" narrow>
      <PageTitle title="מבחני ידע" back={back}>שאלות קצרות. התשובות וההסברים מופיעים בסוף.</PageTitle>
      <Rows>
        {list.map((q) => {
          const last = quizResults.find((r) => r.quizId === q.id)
          const detail = q.questions && (last ? `בפעם האחרונה: ${last.correct} מתוך ${last.total}` : `${q.questions.length} שאלות`)
          return <Row key={q.id} image={q.image} title={q.title} detail={detail} to={q.questions && `/practice/quiz/${q.id}`} soon={!q.questions} />
        })}
      </Rows>
    </Screen>
  )
}

export const Missions = () => (
  <Screen title="משימות צילום">
    <div className={s.top}>
      <PageTitle title="משימות צילום" back={back}>בוחרים משימה, יוצאים עם המצלמה, ומסמנים כשסיימתם.</PageTitle>
      <Focus place="missions" cue="shoot" className={s.focus} />
    </div>
    <ul className={s.missions}>
      {missions.map((m) => (
        <li key={m.id}>
          <Photo image={m.image} ratio="3 / 2" sizes="(min-width: 56rem) 36rem, 100vw" />
          <h2>{m.title}</h2>
          {m.sample && <p className={s.sample}>משימה לדוגמה</p>}
          <ol>{m.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <MissionDone mission={m} />
        </li>
      ))}
    </ul>
  </Screen>
)
