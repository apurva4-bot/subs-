import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import * as I from 'lucide-react'
import { useStore, set, streak } from '../lib/store.js'
import { CHAPTERS, doneCount, pct, search } from '../lib/data.js'
import { Ring } from './ui.jsx'
import { NewBadge, Shield } from './Badges.jsx'
import { league, points } from '../lib/badges.js'

const NAV = [
  ['', [['/', 'Dashboard', I.LayoutDashboard], ['/badges', 'Leagues & Badges', I.Trophy, 'java'], ['/my-learning', 'All Subjects', I.BookOpen]]],
  ['Coding round', [['/learn/python', 'Python', I.Code, 'python'], ['/learn/dsa', 'Data Structures & Algorithms', I.Network, 'dsa'], ['/learn/dsa/topic/sorting', 'Sorting', I.ArrowDownNarrowWide, 'dsa'], ['/learn/oop', 'OOP (Python & Java)', I.Boxes, 'oop'], ['/learn/sql', 'SQL & DBMS', I.Database, 'sql'], ['/learn/git', 'Git & GitHub', I.GitBranch, 'git'], ['/code', 'Code Practice', I.Dumbbell, 'python'], ['/debug', 'Debug & AI Round', I.Bug, 'hr']]],
  ['AI and data', [['/learn/ai', 'AI & Machine Learning', I.BrainCircuit, 'ai'], ['/learn/ml', 'ML Algorithms (easy)', I.Shapes, 'ml'], ['/learn/lib', 'Python Libraries', I.LibraryBig, 'lib'], ['/learn/dl', 'Deep Learning', I.Waypoints, 'dl'], ['/learn/nlp', 'NLP & RAG', I.MessageSquareText, 'nlp'], ['/learn/ir', 'Information Retrieval', I.FileSearch, 'ir'], ['/learn/cv', 'Computer Vision', I.ScanEye, 'cv'], ['/learn/ds', 'Data Science', I.FlaskConical, 'ds'], ['/learn/data', 'Data Analytics', I.ChartPie, 'data'], ['/learn/stats', 'Probability & Statistics', I.Sigma, 'stats'], ['/dictionary', 'AI Dictionary', I.BookA, 'ai']]],
  ['More subjects I studied', [['/learn/adl', 'Advanced Deep Learning', I.Grid3x3, 'adl'], ['/learn/dm', 'Data Mining', I.Pickaxe, 'dm'], ['/learn/rm', 'Research Methodology', I.Microscope, 'rm']]],
  ['Development and core', [['/learn/skill', 'Tech Skills Explained', I.Orbit, 'skill'], ['/learn/web', 'Web Development', I.Globe, 'web'], ['/learn/node', 'Node.js & Express.js', I.Server, 'node'], ['/learn/nosql', 'NoSQL Databases', I.DatabaseZap, 'nosql'], ['/learn/cloud', 'Cloud, MLOps & Tools', I.Cloud, 'cloud'], ['/learn/os', 'Operating Systems', I.Cpu, 'os'], ['/learn/java', 'Java', I.Coffee, 'java']]],
  ['Interview', [['/questions', 'Question Bank', I.MessageCircleQuestionMark, 'java'], ['/interview', 'Interview Preparation', I.Mic], ['/aptitude', 'Aptitude & Reasoning', I.Calculator, 'apt'], ['/communication', 'Communication & HR', I.Users, 'hr'], ['/revision', 'Revision Centre', I.Layers], ['/progress', 'Progress Tracker', I.ChartColumn]]],
]
export const Logo = () => <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect x="3" y="5" width="8" height="25" rx="2.5" fill="#a78bf0" /><rect x="13" y="9" width="8" height="21" rx="2.5" fill="#7fcfae" /><rect x="23.5" y="6" width="8" height="24" rx="2.5" fill="#f59cbb" transform="rotate(8 27 18)" /></svg>

function SearchBox({ onGo }) {
  const [q, setQ] = useState(''), [at, setAt] = useState(0), go = useNavigate(), ref = useRef()
  const res = search(q)
  const open = p => { setQ(''); onGo?.(); go('/' + p.id) }
  useEffect(() => { const f = e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); ref.current?.focus() } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  return <div className="relative w-full" onKeyDown={e => { if (e.key === 'Escape') setQ(''); if (!res.length) return; if (e.key === 'ArrowDown') { e.preventDefault(); setAt((at + 1) % res.length) } if (e.key === 'ArrowUp') { e.preventDefault(); setAt((at + res.length - 1) % res.length) } if (e.key === 'Enter') open(res[at] || res[0]) }}>
    <I.Search size={18} className="pointer-events-none absolute left-3 top-[13px] text-soft" aria-hidden="true" />
    <input ref={ref} id="search" type="search" autoComplete="off" className="field !pl-10" placeholder="Search notes and topics" aria-label="Search notes and topics" value={q} onChange={e => { setQ(e.target.value); setAt(0) }} />
    {q.trim() && <div className="card absolute inset-x-0 top-12 z-50 max-h-[65vh] overflow-y-auto p-2 shadow-2xl">
      {res.map((p, i) => <button key={p.id + p.title} onClick={() => open(p)} className={`a-${p.accent} flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-tint/50 ${i === at ? 'bg-tint/50' : ''}`}><span className="h-8 w-2 flex-none rounded-full bg-deep" /><span><span className="block font-semibold leading-tight">{p.title}</span><span className="text-sm text-soft">{p.subjectName}</span></span></button>)}
      {!res.length && <p className="p-3 text-soft">Nothing matches “{q}”. Try one word, such as “join” or “deadlock”.</p>}</div>}
  </div>
}
export function setMode(m) { set('pref:mode', m) }
export default function Shell({ children }) {
  const s = useStore(), loc = useLocation(), [drawer, setDrawer] = useState(false), [find, setFind] = useState(false)
  const slim = !!s['pref:slim']?.v, mode = s['pref:mode']?.v || document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const done = pct(doneCount(s, CHAPTERS), CHAPTERS.length), days = streak(s)
  useEffect(() => { document.documentElement.dataset.mode = mode }, [mode])
  useEffect(() => { setDrawer(false); setFind(false) }, [loc])
  useEffect(() => { const f = e => e.key === 'Escape' && setDrawer(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const nav = small => <nav aria-label="Main" className="flex flex-col gap-0.5 p-3">{NAV.map(([title, items], g) => <div key={g} role="group" aria-label={title || 'Start'} className="flex flex-col gap-0.5">{title && (small ? <hr className="my-2 border-line" /> : <h2 className="px-3 pb-1 pt-4 font-display text-[15px] font-bold text-soft">{title}</h2>)}{items.map(([to, name, Icon, a]) => <NavLink key={to} to={to} end={to === '/'} title={small ? name : undefined} className={({ isActive }) => `a-${a || 'ai'} flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold leading-tight ${isActive ? 'bg-tint text-deep' : 'hover:bg-tint/40'} ${small ? 'justify-center' : ''}`}><Icon size={20} className="flex-none text-deep" aria-hidden="true" /><span className={small ? 'sr-only' : ''}>{name}</span></NavLink>)}</div>)}</nav>
  return <div className="min-h-screen">
    <a href="#main" onClick={e => { e.preventDefault(); document.getElementById('main').focus() }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-xl focus:bg-card focus:p-3">Skip to content</a>
    <header className="sticky top-0 z-30 border-b border-line bg-card">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-4 sm:px-5">
        <button className="grid h-11 w-11 flex-none place-items-center rounded-xl hover:bg-tint/50 lg:hidden" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><I.Menu /></button>
        <Link to="/" className="flex flex-none items-center gap-2 font-display text-[19px] font-bold leading-none"><Logo /><span className="hidden min-[480px]:inline">Subs</span></Link>
        <div className="mx-auto hidden max-w-lg flex-1 md:block"><SearchBox /></div>
        <div className="ml-auto flex flex-none items-center gap-1 sm:gap-3">
          <button className="grid h-11 w-11 place-items-center rounded-xl md:hidden" aria-label="Search" aria-expanded={find} onClick={() => setFind(!find)}><I.Search size={21} /></button>
          <Link to="/badges" className="grid h-11 w-9 place-items-center" title="My league"><Shield i={league(points(s)).i} size={28} /></Link>
          <Link to="/progress" title="Learning streak" aria-label={`Learning streak: ${days} days`} className="a-java flex min-h-11 items-center gap-1 px-1 font-bold text-deep"><I.Flame size={21} aria-hidden="true" />{days}</Link>
          <Link to="/progress" className="hidden sm:block" aria-label={`Overall progress ${done}%`}><Ring value={done}>{done}%</Ring></Link>
          <button className="grid h-11 w-11 place-items-center rounded-xl hover:bg-tint/50" aria-label={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>{mode === 'dark' ? <I.Sun size={21} /> : <I.Moon size={21} />}</button>
          <Link to="/profile" aria-label="Profile" className="grid h-10 w-10 place-items-center rounded-full bg-tint font-bold text-deep"><I.User size={20} /></Link>
        </div>
      </div>
      {find && <div className="px-3 pb-3 md:hidden"><SearchBox onGo={() => setFind(false)} /></div>}
    </header>
    <div className="flex">
      <aside className={'sticky top-16 hidden h-[calc(100vh-4rem)] flex-none overflow-y-auto border-r border-line bg-card lg:block ' + (slim ? 'w-[76px]' : 'w-[264px]')}>
        {nav(slim)}
        <button onClick={() => set('pref:slim', !slim)} aria-expanded={!slim} className="mx-3 mb-4 flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] text-soft hover:bg-tint/40">{slim ? <I.PanelLeftOpen size={20} /> : <I.PanelLeftClose size={20} />}<span className={slim ? 'sr-only' : ''}>Collapse menu</span></button>
      </aside>
      {drawer && <div className="fixed inset-0 z-40 lg:hidden"><button className="absolute inset-0 bg-black/45" aria-label="Close menu" onClick={() => setDrawer(false)} /><div role="dialog" aria-label="Menu" className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] overflow-y-auto bg-card"><div className="flex items-center justify-between p-3 font-display text-lg font-bold"><span className="pl-2">Menu</span><button autoFocus className="grid h-11 w-11 place-items-center" aria-label="Close" onClick={() => setDrawer(false)}><I.X /></button></div>{nav(false)}</div></div>}
      <main id="main" tabIndex="-1" className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 outline-none sm:px-8 sm:py-8">{children}</main>
    </div>
    <NewBadge />
  </div>
}
