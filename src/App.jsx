import { useEffect, useRef } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { hashToPath, pathToHash } from './lib/hash.js'
import Shell from './components/Shell.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { MyLearning, Subject } from './pages/Learn.jsx'
import Reader from './pages/Reader.jsx'
import { Interview, Track, Topics } from './pages/Hubs.jsx'
import { RandomQuestion, MockInterview } from './pages/Practice.jsx'
import Revision from './pages/Revision.jsx'
import Progress from './pages/Progress.jsx'
import { CodeHub, CodeOne, CodeMock } from './pages/CodePractice.jsx'
import { QuestionBank, OneQuestion } from './pages/Questions.jsx'
import { DebugHub, DebugOne, DebugMock, GuidedOne } from './pages/Debug.jsx'
import Dictionary from './pages/Dictionary.jsx'
import BadgesPage from './pages/BadgesPage.jsx'
import Profile from './pages/Profile.jsx'
import { Head } from './components/ui.jsx'
import { APTITUDE, COMM } from './lib/data.js'

function HashSync() { // keeps the address bar and the back button in step with the router
  const { pathname } = useLocation(), go = useNavigate(), here = useRef(pathname)
  useEffect(() => { here.current = pathname; const h = pathToHash(pathname); if (location.hash.slice(1) !== h) location.hash = h; scrollTo(0, 0) }, [pathname])
  useEffect(() => { const f = () => { const p = hashToPath(location.hash); if (p !== here.current) go(p) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [go])
  return null
}
export default function App() {
  return <Shell><HashSync /><Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/my-learning" element={<MyLearning />} />
    <Route path="/badges" element={<BadgesPage />} />
    <Route path="/questions" element={<QuestionBank />} />
    <Route path="/questions/:slug" element={<OneQuestion />} />
    <Route path="/dictionary" element={<Dictionary />} />
    <Route path="/debug" element={<DebugHub />} />
    <Route path="/debug/mock" element={<DebugMock />} />
    <Route path="/debug/ai/:id" element={<GuidedOne />} />
    <Route path="/debug/:id" element={<DebugOne />} />
    <Route path="/code" element={<CodeHub />} />
    <Route path="/code/mock" element={<CodeMock />} />
    <Route path="/code/:h" element={<CodeOne />} />
    <Route path="/learn/:id" element={<Subject />} />
    <Route path="/learn/:id/topic/:topic" element={<Subject />} />
    <Route path="/learn/:id/:slug" element={<Reader />} />
    <Route path="/interview" element={<Interview />} />
    <Route path="/interview/random" element={<RandomQuestion />} />
    <Route path="/interview/mock" element={<MockInterview />} />
    <Route path="/interview/:id" element={<Track />} />
    <Route path="/interview/:id/:slug" element={<Reader />} />
    <Route path="/aptitude" element={<Topics key="a" accent="apt" title="Aptitude & Reasoning" pages={APTITUDE} intro="The first filter in most campus drives. Learn the shortcut, then solve the quiz with a timer in your head." />} />
    <Route path="/aptitude/:slug" element={<Reader />} />
    <Route path="/communication" element={<Topics key="c" accent="hr" title="Communication & HR" pages={COMM} intro="Clear, correct sentences and a calm plan. Read these aloud, not silently." />} />
    <Route path="/communication/:slug" element={<Reader />} />
    <Route path="/revision" element={<Revision />} />
    <Route path="/progress" element={<Progress />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="*" element={<Head title="That page does not exist">Pick a section from the menu, or search for the topic.</Head>} />
  </Routes></Shell>
}
