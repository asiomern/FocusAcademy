import { useParams } from 'react-router'
import { quizzes } from '../content/practice'
import { actions } from '../lib/store'
import { PageTitle, Screen } from '../ui/Layout'
import { QuizView } from '../ui/QuizView'
import { NotFound } from './Fallback'

export function Quiz() {
  const { quizId } = useParams()
  const quiz = quizzes.find((q) => q.id === quizId)
  if (!quiz?.questions) return <NotFound />
  const { id, questions } = quiz
  return (
    <Screen title={quiz.title} narrow>
      <PageTitle title={quiz.title} back={{ to: '/practice/quizzes', label: 'מבחני ידע' }} />
      <QuizView key={id} questions={questions} onFinish={(correct) => actions.addQuizResult({ quizId: id, correct, total: questions.length, at: Date.now() })} />
    </Screen>
  )
}
