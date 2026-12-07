import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { AppShell, PageSkeleton } from '@/components/shell/AppShell'
import { Toaster } from '@/components/ui/overlay'
import { useApp } from '@/store/store'

const Onboarding = lazy(() => import('@/pages/Onboarding'))
const Home = lazy(() => import('@/pages/Home'))
const Subjects = lazy(() => import('@/pages/Subjects'))
const SubjectWorkspace = lazy(() => import('@/pages/SubjectWorkspace'))
const TopicPage = lazy(() => import('@/pages/Topic'))
const Tutor = lazy(() => import('@/pages/Tutor'))
const PastPapers = lazy(() => import('@/pages/PastPapers'))
const PaperViewer = lazy(() => import('@/pages/PaperViewer'))
const PrintPaper = lazy(() => import('@/pages/PrintPaper'))
const Practice = lazy(() => import('@/pages/Practice'))
const PracticeSession = lazy(() => import('@/pages/PracticeSession'))
const PracticeResults = lazy(() => import('@/pages/PracticeResults'))
const PaperChecker = lazy(() => import('@/pages/PaperChecker'))
const PaperReport = lazy(() => import('@/pages/PaperReport'))
const Progress = lazy(() => import('@/pages/Progress'))
const Planner = lazy(() => import('@/pages/Planner'))
const Resources = lazy(() => import('@/pages/Resources'))
const ResourceReader = lazy(() => import('@/pages/ResourceReader'))
const Settings = lazy(() => import('@/pages/Settings'))
const NotFound = lazy(() => import('@/pages/NotFound'))

function useAppearance() {
  const { appearance, largeReading, reduceMotion } = useApp().preferences

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = appearance === 'dark' || (appearance === 'system' && media.matches)
      root.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f1013' : '#f6f6f4')
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [appearance])

  useEffect(() => {
    document.documentElement.dataset.reading = largeReading ? 'large' : 'regular'
    document.documentElement.dataset.reduceMotion = String(reduceMotion)
  }, [largeReading, reduceMotion])

  return reduceMotion
}

/** Application screens need a study space; first-time visitors are welcomed. */
function Protected() {
  const { onboarded } = useApp()
  const location = useLocation()
  return onboarded ? <AppShell /> : <Navigate to="/welcome" replace state={{ from: location.pathname + location.search }} />
}

export default function App() {
  const reduceMotion = useAppearance()
  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <BrowserRouter>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/welcome" element={<Onboarding />} />
            <Route path="/print/:paperId/:doc" element={<PrintPaper />} />
            <Route element={<Protected />}>
              <Route index element={<Home />} />
              <Route path="subjects" element={<Subjects />} />
              <Route path="subjects/:subjectId" element={<SubjectWorkspace />} />
              <Route path="subjects/:subjectId/topics/:topicId" element={<TopicPage />} />
              <Route path="tutor/:threadId?" element={<Tutor />} />
              <Route path="past-papers" element={<PastPapers />} />
              <Route path="past-papers/:paperId" element={<PaperViewer />} />
              <Route path="practice" element={<Practice />} />
              <Route path="practice/session" element={<PracticeSession />} />
              <Route path="practice/results/:sessionId" element={<PracticeResults />} />
              <Route path="paper-checker" element={<PaperChecker />} />
              <Route path="paper-checker/:reportId" element={<PaperReport />} />
              <Route path="progress" element={<Progress />} />
              <Route path="planner" element={<Planner />} />
              <Route path="resources" element={<Resources />} />
              <Route path="resources/:resourceId" element={<ResourceReader />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
        <Toaster />
      </BrowserRouter>
    </MotionConfig>
  )
}
