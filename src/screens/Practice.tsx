import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { missions, quizzes, simulators } from '../content/practice'
import { useStore } from '../lib/store'
import { cx } from '../ui/cx'
import { DepthScene } from '../ui/DepthScene'
import { Icon } from '../ui/Icon'
import { PageTitle, Screen } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import s from './Practice.module.css'

function Goal({ to, look, title, text, status, action, picture }: { to: string; look: string; title: string; text: string; status: string; action: string; picture: ReactNode }) {
  return (
    <li>
      <Link to={to} className={cx(s.goal, look)} viewTransition>
        <div className={s.picture}>{picture}</div>
        <div className={s.text}>
          <h2>{title}</h2>
          <p>{text}</p>
          <p className={s.status}>{status}</p>
          <span className={s.go}>{action}<Icon name="forward" size={20} /></span>
        </div>
      </Link>
    </li>
  )
}

/** Three reasons to be here. Each has its own look and its own screen. */
export function Practice() {
  const { quizResults, completedMissions } = useStore()
  const open = quizzes.filter((q) => q.questions)
  const taken = open.filter((q) => quizResults.some((r) => r.quizId === q.id)).length
  const done = missions.filter((m) => completedMissions.includes(m.id)).length
  const ready = simulators.filter((x) => x.ready).length
  return (
    <Screen title="תרגול">
      <PageTitle title="תרגול">מה עושים עכשיו?</PageTitle>
      <ul className={s.goals}>
        <Goal to="/practice/simulators" look={s.play} title="להתנסות" text="סימולטורים: משנים הגדרה ורואים מיד מה קורה לתמונה. בלי מצלמה." action="לסימולטורים"
          status={ready === 1 ? 'סימולטור אחד פתוח' : `${ready} סימולטורים פתוחים`}
          picture={<><DepthScene value={7} alt="" className={s.scene} /><div className={s.half}><DepthScene value={0} alt="" className={s.scene} /></div></>} />
        <Goal to="/practice/quizzes" look={s.check} title="לבדוק את עצמי" text="מבחני ידע: כמה שאלות קצרות, וההסברים בסוף." action="למבחנים"
          status={taken ? `הושלמו ${taken} מתוך ${open.length} מבחנים` : `${open.length} מבחנים פתוחים`} picture={<Photo image="closeup" sizes="(min-width: 56rem) 26rem, 45vw" />} />
        <Goal to="/practice/missions" look={s.shoot} title="לצאת לצלם" text="משימות קצרות עם המצלמה שלכם, בעולם האמיתי." action="למשימות"
          status={done ? `הושלמו ${done} מתוך ${missions.length} משימות` : `${missions.length} משימות מחכות`} picture={<><Photo image="cyclist" sizes="(min-width: 56rem) 40rem, 100vw" /><i className={s.frame} aria-hidden /></>} />
      </ul>
    </Screen>
  )
}
