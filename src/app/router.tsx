import { createBrowserRouter } from 'react-router'
import { Shell } from './Shell'
import { Camera } from '../screens/Camera'
import { Chapter } from '../screens/Chapter'
import { Course } from '../screens/Course'
import { Credits } from '../screens/Credits'
import { Guide } from '../screens/Guide'
import { Home } from '../screens/Home'
import { Lesson } from '../screens/Lesson'
import { Me } from '../screens/Me'
import { CrashScreen, NotFound } from '../screens/Fallback'
import { Practice } from '../screens/Practice'
import { Missions, Quizzes, Simulators } from '../screens/PracticeLists'
import { Quiz } from '../screens/Quiz'
import { Simulator } from '../screens/Simulator'

export const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: <CrashScreen />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/course', element: <Course /> },
      { path: '/course/:chapterId', element: <Chapter /> },
      { path: '/course/:chapterId/:lessonId', element: <Lesson /> },
      { path: '/camera', element: <Camera /> },
      { path: '/camera/:guideId', element: <Guide /> },
      { path: '/practice', element: <Practice /> },
      { path: '/practice/simulators', element: <Simulators /> },
      { path: '/practice/quizzes', element: <Quizzes /> },
      { path: '/practice/missions', element: <Missions /> },
      { path: '/practice/simulators/:simulatorId', element: <Simulator /> },
      { path: '/practice/quiz/:quizId', element: <Quiz /> },
      { path: '/me', element: <Me /> },
      { path: '/me/credits', element: <Credits /> },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL })
