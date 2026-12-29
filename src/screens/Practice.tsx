import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { missions, quizzes, simulators } from '../content/practice'
import { actions, useStore } from '../lib/store'
import { Button } from '../ui/Button'
import { DepthScene } from '../ui/DepthScene'
import { Icon } from '../ui/Icon'
import { PageTitle, Screen, Section } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import { Row, Rows } from '../ui/Row'
import s from './Practice.module.css'

export function Practice() {
  const { hash } = useLocation()
  const { quizResults, completedMissions } = useStore()
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  const [open, ...rest] = [...simulators].sort((a, b) => Number(b.ready) - Number(a.ready))

  return (
    <Screen title="תרגול">
      <PageTitle title="תרגול">לנסות, לטעות ולנסות שוב.</PageTitle>
      <div id="simulators" className={s.anchor}>
        <Section title="סימולטורים">
          <div className={s.simulators}>
            <Link to={`/practice/simulators/${open.id}`} className={s.feature} viewTransition>
              <DepthScene value={0} className={s.scene} />
              <div className={s.featureText}><div><h3>{open.title}</h3><p>{open.summary}</p></div><Icon name="forward" /></div>
            </Link>
            <Rows>{rest.map((x) => <Row key={x.id} title={x.title} detail={x.summary} soon />)}</Rows>
          </div>
        </Section>
      </div>
      <div id="quizzes" className={s.anchor}>
        <Section title="מבחנים">
          <Rows>
            {quizzes.map((q) => {
              const last = quizResults.find((r) => r.quizId === q.id)
              const detail = q.questions && (last ? `בפעם האחרונה: ${last.correct} מתוך ${last.total}` : `${q.questions.length} שאלות, התשובות בסוף`)
              return <Row key={q.id} icon="quiz" title={q.title} detail={detail} to={q.questions && `/practice/quiz/${q.id}`} soon={!q.questions} />
            })}
          </Rows>
        </Section>
      </div>
      <div id="missions" className={s.anchor}>
        <Section title="משימות צילום">
          <ul className={s.missions}>
            {missions.map((m) => {
              const done = completedMissions.includes(m.id)
              return (
                <li key={m.id}>
                  <Photo image={m.image} ratio="3 / 2" sizes="(min-width: 56rem) 36rem, 100vw" />
                  <h3>{m.title}</h3>
                  <p className={s.sample}>משימה לדוגמה</p>
                  <ol>{m.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                  <Button variant="quiet" icon="check" pressed={done} onClick={() => actions.toggleMission(m.id)}>{done ? 'המשימה הושלמה' : 'סימון כהושלמה'}</Button>
                </li>
              )
            })}
          </ul>
        </Section>
      </div>
    </Screen>
  )
}
