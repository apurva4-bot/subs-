import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Trash2, CalendarPlus, Sparkles, Shuffle } from 'lucide-react'
import { BUGS, GUIDED } from '../lib/debug.js'
import { useStore, set, streak, keys, daysAgo, today } from '../lib/store.js'
import { SUBJECTS, CHAPTERS, TRACKS, doneCount, pct, pageById, recommend, CODES, dueCodes, QUESTIONS, FACTS } from '../lib/data.js'
import { Today } from '../components/Badges.jsx'
import { Bar, Empty, Rich, SubjectBar } from '../components/ui.jsx'

/** Books lying flat in a pile, one per subject. Longer books have more chapters; the cover fills from the left as you finish them. */
function Shelf({ s }) {
  const most = Math.max(...SUBJECTS.map(b => b.pages.length)), half = Math.ceil(SUBJECTS.length / 2)
  const pile = books => <div className="flex flex-1 flex-col justify-end gap-1">{books.map(b => {
    const n = doneCount(s, b.pages), p = pct(n, b.pages.length)
    return <Link key={b.id} to={'/learn/' + b.id} aria-label={`${b.name}: ${n} of ${b.pages.length} chapters done`} className={`a-${b.id} relative flex min-h-12 items-center gap-3 overflow-hidden rounded-r-lg rounded-l-sm border-2 border-deep/30 bg-tint pl-8 pr-3 text-deep transition-transform hover:translate-x-1.5`} style={{ width: 84 + b.pages.length / most * 16 + '%' }}>
      <span className="absolute inset-y-0 left-0 bg-deep/25 transition-[width] duration-700" style={{ width: p + '%' }} /><span className="absolute inset-y-0 left-3 w-1.5 bg-deep/45" /><span className="absolute inset-y-0 left-[22px] w-0.5 bg-deep/45" />
      <span className="relative flex-1 font-display text-[17px] font-bold leading-tight">{b.name}</span><span className="relative text-[15px] font-bold">{p}%</span>
    </Link> })}</div>
  return <div className="px-4 sm:px-8"><div className="flex flex-col gap-1 md:flex-row md:gap-8">{pile(SUBJECTS.slice(0, half))}{pile(SUBJECTS.slice(half))}</div><div className="-mx-4 h-4 bg-[#8d6fce] sm:-mx-8" /></div>
}
function Interviews({ s }) {
  const list = s['pref:interviews']?.v || [], [name, setName] = useState(''), [date, setDate] = useState('')
  const save = l => set('pref:interviews', l)
  const left = d => { const [y, m, x] = d.split('-').map(Number), n = new Date(); return Math.round((new Date(y, m - 1, x) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5) }
  return <section className="card a-dsa p-5"><h2 className="text-[22px] font-bold">Upcoming interviews</h2>
    {list.length ? <ul className="my-3">{[...list].sort((a, b) => (a.date || '9').localeCompare(b.date || '9')).map(x => { const d = x.date && left(x.date); return <li key={x.id} className="flex items-center gap-3 border-b border-line py-2"><span className="flex-1 font-semibold">{x.name}</span><span className="text-[15px] text-soft">{!x.date ? 'No date yet' : d < 0 ? 'Done' : d === 0 ? 'Today' : `${d} day${d > 1 ? 's' : ''} left`}</span><button aria-label={'Remove ' + x.name} className="grid h-11 w-11 place-items-center text-soft" onClick={() => save(list.filter(y => y.id !== x.id))}><Trash2 size={17} /></button></li> })}</ul> : <p className="my-3 text-soft">Add a company and date to start a countdown. You can leave the date empty until it is announced.</p>}
    <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto]" onSubmit={e => { e.preventDefault(); if (!name.trim()) return; save([...list, { id: Date.now(), name: name.trim(), date }]); setName(''); setDate('') }}>
      <input id="iv-name" className="field" placeholder="Company and role" aria-label="Company and role" value={name} onChange={e => setName(e.target.value)} /><input id="iv-date" type="date" min={today()} className="field" aria-label="Interview date" value={date} onChange={e => setDate(e.target.value)} /><button className="btn"><CalendarPlus size={17} />Add</button></form>
    <div className="mt-4 flex flex-wrap gap-2">{TRACKS.slice(0, 2).map(t => <Link key={t.id} className="chip" to={'/interview/' + t.id}>{t.name}</Link>)}<Link className="chip" to="/interview/mock">Mock interview</Link></div></section>
}
/** One surprising fact each day, with the way to its chapter. */
function Fact() {
  const [i, setI] = useState(() => Math.floor(Date.now() / 864e5) * 37 % FACTS.length), f = FACTS[i]
  return <section className="a-nlp rounded-[18px] bg-tint/70 p-5"><h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-deep"><Sparkles size={20} aria-hidden="true" />Did you know?</h2><p className="text-[18px] leading-snug" aria-live="polite"><Rich>{f.t}</Rich></p><div className="mt-3 flex flex-wrap items-center gap-x-5"><Link className="min-h-11 content-center font-semibold text-deep underline" to={'/' + f.page.id}>Read {f.page.title}</Link><button className="flex min-h-11 items-center gap-2 font-semibold text-deep" onClick={() => setI((i + 1 + Math.floor(Math.random() * (FACTS.length - 1))) % FACTS.length)}><Shuffle size={17} />Another one</button></div></section>
}
export function Week({ s, days = 14 }) {
  const d = Array.from({ length: days }, (_, i) => daysAgo(days - 1 - i)), v = d.map(x => s['day:' + x]?.v || 0), m = Math.max(5, ...v)
  return <div role="img" aria-label={`Study actions per day for ${days} days: ${v.join(', ')}`}><div className="flex h-32 items-end gap-1.5">{v.map((x, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end text-center text-[13px]" title={`${d[i]}: ${x}`}>{x > 0 && <span>{x}</span>}<div className={'rounded-t-md ' + (x ? 'bg-deep' : 'bg-tint')} style={{ height: x ? Math.max(6, x / m * 82) + '%' : 5 }} /></div>)}</div><div className="mt-1 flex justify-between text-[13px] text-soft"><span>{days} days ago</span><span>Today</span></div></div>
}
export default function Dashboard() {
  const s = useStore(), done = doneCount(s, CHAPTERS), total = CHAPTERS.length, seen = keys(s, 'seen:').map(pageById).filter(Boolean)
  const cont = seen.find(p => p.subject && !s['done:' + p.id]?.v), rec = recommend(s), quizzes = keys(s, 'quiz:').map(k => s['quiz:' + k].v)
  const right = quizzes.reduce((n, q) => n + q.best, 0), all = quizzes.reduce((n, q) => n + q.total, 0), h = new Date().getHours(), days = streak(s)
  const canSay = QUESTIONS.filter(q => s['qb:' + q.id]?.v === 2).length
  const known = CODES.filter(c => s[c.key]?.v?.lv >= 2).length
  const Next = ({ title, page, note, cta }) => <Link to={'/' + page.id} className={`a-${page.accent} flex flex-col rounded-[18px] bg-tint p-5 text-deep`}><h2 className="text-base font-semibold">{title}</h2><strong className="mt-1 font-display text-2xl font-bold leading-tight text-ink">{page.title}</strong><span className="mb-4 mt-1 text-[15px] text-ink">{note}</span><span className="mt-auto flex items-center gap-2 font-bold">{cta}<ArrowRight size={18} /></span></Link>
  return <div className="space-y-6">
    <h1 className="text-[32px] font-bold sm:text-[44px]">Good {h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}</h1>
    <Today />
    <section className="overflow-hidden rounded-[24px] bg-gradient-to-br from-[#e5d9ff] via-[#ffe0ea] to-[#ffeccb] pt-6 text-[#2a2042] in-data-[mode=dark]:from-[#35285c] in-data-[mode=dark]:via-[#4a2a46] in-data-[mode=dark]:to-[#4a3a20] in-data-[mode=dark]:text-[#f0ebfb] sm:pt-8">
      <div className="mb-6 px-4 sm:px-8"><h2 className="text-[26px] font-bold">My bookshelf</h2><p className="mt-1 max-w-[52ch] text-[17px]">{done ? `${done} of ${total} chapters finished. Your books fill up as you go.` : 'This is your shelf. Pick a book, finish a chapter, and it starts to fill up.'}</p></div>
      <Shelf s={s} />
    </section>
    <Fact />
    <dl className="card grid grid-cols-3 gap-y-4 px-3 py-5 lg:grid-cols-6">{[['Progress', pct(done, total) + '%'], ['Subjects', SUBJECTS.length], ['Chapters done', done], ['Chapters left', total - done], ['Quiz accuracy', all ? pct(right, all) + '%' : 'None yet'], ['Streak', `${days} day${days === 1 ? '' : 's'}`]].map(([k, v]) => <div key={k} className="flex flex-col-reverse justify-end px-2"><dt className="text-sm leading-tight text-soft">{k}</dt><dd className="font-display text-[22px] sm:text-[28px] font-bold leading-tight">{v}</dd></div>)}</dl>
    <div className="grid gap-5 md:grid-cols-2">
      {cont ? <Next title="Continue learning" page={cont} note={cont.subjectName} cta="Pick up where you left" /> : <Next title="Start here" page={SUBJECTS[0].pages[0]} note="The first chapter of your first interview language." cta="Open the chapter" />}
      {rec && <Next title="Recommended next" page={rec.page.id === (cont || SUBJECTS[0].pages[0]).id ? SUBJECTS[2].pages.find(p => !s['done:' + p.id]?.v) || rec.page : rec.page} note={rec.page.id === (cont || SUBJECTS[0].pages[0]).id ? 'SQL comes up often in interviews, so study it alongside.' : rec.why} cta="Study this" />}
    </div>
    <div className="grid gap-5 md:grid-cols-2"><Link to="/questions" className="a-java flex items-center gap-4 rounded-[18px] bg-tint p-5"><span className="flex-1"><strong className="font-display text-xl">Question Bank</strong><span className="mb-2 mt-0.5 block text-[15px]">{canSay} of {QUESTIONS.length} questions ready</span><span className="block rounded-full bg-card p-0.5"><Bar value={pct(canSay, QUESTIONS.length)} label="Questions ready" h={8} /></span></span><ArrowRight className="flex-none text-deep" /></Link>
    <Link to="/code" className="a-python flex items-center gap-4 rounded-[18px] bg-tint p-5"><span className="flex-1"><strong className="font-display text-xl">Code Practice</strong><span className="mb-2 mt-0.5 block text-[15px]">{dueCodes(s).length ? `${dueCodes(s).length} to repeat today` : `${known} of ${CODES.length} programs remembered`}</span><span className="block rounded-full bg-card p-0.5"><Bar value={pct(known, CODES.length)} label="Programs remembered" h={8} /></span></span><ArrowRight className="flex-none text-deep" /></Link></div>
    <Link to="/debug" className="a-hr flex items-center gap-4 rounded-[18px] bg-tint p-5"><span className="flex-1"><strong className="font-display text-xl">Debug & AI Round</strong><span className="mb-2 mt-0.5 block text-[15px]">{keys(s, 'bug:').length} of {BUGS.length} bugs fixed, {keys(s, 'guide:').length} of {GUIDED.length} AI problems done</span><span className="block rounded-full bg-card p-0.5"><Bar value={pct(keys(s, 'bug:').length, BUGS.length)} label="Bugs fixed" h={8} /></span></span><ArrowRight className="flex-none text-deep" /></Link>
    <div className="grid gap-5 lg:grid-cols-2"><Interviews s={s} />
      <section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">Recently studied</h2>{seen.length ? <ul>{seen.slice(0, 5).map(p => <li key={p.id} className={`a-${p.accent} border-b border-line last:border-0`}><Link className="flex min-h-12 items-center gap-3 hover:text-deep" to={'/' + p.id}><span className="h-7 w-2 flex-none rounded-full bg-deep" /><span className="flex-1 font-semibold leading-tight">{p.title}</span><span className="text-sm text-soft">{p.subjectName}</span></Link></li>)}</ul> : <Empty>Chapters you open will show up here.</Empty>}</section></div>
    <div className="grid items-start gap-5 lg:grid-cols-2"><section className="card p-5"><h2 className="mb-4 text-[22px] font-bold">Progress by subject</h2><div className="space-y-4">{SUBJECTS.map(b => <SubjectBar key={b.id} subject={b} s={s} />)}</div></section>
      <section className="card p-5"><h2 className="mb-1 text-[22px] font-bold">Last 14 days</h2><p className="mb-4 text-soft">Each chapter finished, quiz taken or problem solved counts as one.</p><Week s={s} /></section></div>
  </div>
}
