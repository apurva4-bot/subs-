import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useStore, keys } from '../lib/store.js'
import { SUBJECTS, subject, doneCount, pct } from '../lib/data.js'
import { blockText, questions, quizOf, rows, slugify } from '../lib/parse.js'
import { Bar, Chips, DoneBox, Empty, Head, PageRow, Rich } from '../components/ui.jsx'
import { QA } from '../components/Blocks.jsx'
import Sorting from '../components/Sorting.jsx'
import Cover from '../components/Cover.jsx'
import Quiz from '../components/Quiz.jsx'

export function MyLearning() {
  const s = useStore(), [f, setF] = useState('all')
  const list = SUBJECTS.filter(b => { const n = doneCount(s, b.pages); return f === 'all' || (f === 'going' ? n > 0 && n < b.pages.length : f === 'new' ? !n : n === b.pages.length) })
  return <><Head title="My Learning">All {SUBJECTS.length} subjects. Filter to see what you have started.</Head><div className="mb-5"><Chips label="Filter subjects" value={f} onChange={setF} items={[['all', 'All'], ['going', 'In progress'], ['new', 'Not started'], ['done', 'Finished']]} /></div>
    {!list.length && <Empty>No subjects here yet. Finish a chapter and this list will change.</Empty>}
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map(b => { const n = doneCount(s, b.pages), next = b.pages.find(p => !s['done:' + p.id]?.v); return <article key={b.id} className={`a-${b.id} card overflow-hidden`}><Link to={'/learn/' + b.id} className="block bg-tint text-deep"><Cover id={b.id} className="mx-auto h-32" /></Link><div className="p-5"><h2 className="text-xl font-bold"><Link to={'/learn/' + b.id} className="hover:text-deep">{b.name}</Link></h2><p className="mb-3 mt-1 text-[15px] text-soft">{n} of {b.pages.length} chapters done</p><Bar value={pct(n, b.pages.length)} label={b.name} />{next && <Link className="mt-3 flex min-h-11 items-center font-semibold text-deep underline" to={'/' + next.id}>Next: {next.title}</Link>}</div></article> })}</div></>
}
const TABS = [['chapters', 'Chapters'], ['questions', 'Interview questions'], ['practice', 'Practice'], ['revision', 'Revision summary'], ['quiz', 'Subject quiz']]

function Chapters({ sub, s }) {
  const levels = ['Beginner', 'Intermediate', 'Advanced'], groups = [...new Set(sub.pages.map(p => p.group))], byGroup = sub.view === 'groups' && groups.length > 1
  const [lv, setLv] = useState('all'), pages = sub.pages.filter(p => lv === 'all' || p.level === lv), sets = byGroup ? groups : levels
  const link = p => <Link to={'/' + p.id} className="flex min-h-11 flex-1 flex-col justify-center hover:text-deep"><span className="font-semibold leading-tight">{p.title}</span><span className="text-sm text-soft">{byGroup ? p.level + ', ' : ''}{p.mins} min{s['quiz:' + p.id]?.v ? `, quiz ${s['quiz:' + p.id].v.best}/${s['quiz:' + p.id].v.total}` : ''}</span></Link>
  return <><div className="mb-5"><Chips label="Level" value={lv} onChange={setLv} items={[['all', 'All levels'], ...levels.map(l => [l, l])]} /></div>
    {sets.map(g => { const ps = pages.filter(p => (byGroup ? p.group : p.level) === g); if (!ps.length) return null
      return <section key={g} className="mb-8"><div className="mb-3 flex items-baseline gap-3"><h2 className="text-2xl font-bold">{g}</h2><span className="text-soft">{doneCount(s, ps)} of {ps.length}</span></div>
        {sub.view === 'path' ? <ol className="relative ml-5 border-l-4 border-tint">{ps.map(p => <li key={p.id} className="relative -ml-[25px] flex items-center gap-2 py-1"><span className="rounded-xl bg-page"><DoneBox page={p} /></span>{link(p)}</li>)}</ol>
          : sub.view === 'table' ? <div className="card divide-y divide-line overflow-hidden">{ps.map((p, i) => <div key={p.id} className={'flex items-center gap-2 px-3 py-1.5 ' + (i % 2 ? '' : 'bg-tint/25')}><DoneBox page={p} />{link(p)}</div>)}</div>
            : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{ps.map(p => <div key={p.id} className="card flex items-start gap-1 p-3">{<DoneBox page={p} />}<Link to={'/' + p.id} className="flex-1 pt-2 hover:text-deep"><span className="block font-semibold leading-tight">{p.title}</span><span className="mt-1 line-clamp-2 text-[15px] leading-snug text-soft">{blockText(p, 'def').replace(/\*\*|`/g, '')}</span><span className="mt-1 block text-sm text-soft">{p.mins} min</span></Link></div>)}</div>}</section> })}</>
}
/** One tab for each topic, with its chapters in learning order. */
function Topics({ sub, s, topic }) {
  const go = useNavigate(), all = Object.entries(sub.topics), [group, name] = all.find(([, n]) => slugify(n) === topic) || all[0], ps = sub.pages.filter(p => p.group === group)
  return <><div className="mb-6"><Chips label="Topic" value={slugify(name)} onChange={v => go(`/learn/${sub.id}/topic/${v}`)} items={all.map(([, n]) => [slugify(n), n])} /></div>
    {name === 'Sorting' ? <Sorting pages={ps} s={s} /> : <section><div className="mb-3 flex items-baseline gap-3"><h2 className="text-2xl font-bold">{name}</h2><span className="text-soft">{doneCount(s, ps)} of {ps.length} done</span></div>
      <ol className="card divide-y divide-line px-4">{ps.map((p, i) => <li key={p.id} className="flex items-start gap-3 py-3"><span aria-hidden="true" className="grid h-11 w-6 flex-none place-items-center font-display text-lg font-bold text-deep">{i + 1}</span><Link to={'/' + p.id} className="min-w-0 flex-1 hover:text-deep"><span className="block font-semibold leading-tight">{p.title}</span><span className="mt-0.5 line-clamp-2 text-[15px] leading-snug text-soft">{blockText(p, 'def').replace(/\*\*|`/g, '')}</span><span className="text-sm text-soft">{p.level}, {p.mins} min</span></Link><DoneBox page={p} /></li>)}</ol></section>}</>
}
export function Subject() {
  const { id, topic } = useParams(), sub = subject(id), s = useStore()
  if (!sub) return <Head title="No such subject">Pick one from the menu.</Head>
  return <SubjectView key={id} sub={sub} s={s} topic={topic} />
}
/** All programs of a subject, chapter by chapter, with a tick for the solved ones. */
function Programs({ sub, s }) {
  const list = sub.pages.map(p => [p, p.blocks.filter(b => b.k === 'prob' || b.k === 'guess')]).filter(x => x[1].length)
  if (!list.length) return null
  const ok = (p, b) => !!s['solved:' + p.id + '#' + b.arg]?.v, probs = list.flatMap(([p, bs]) => bs.filter(b => b.k === 'prob').map(b => [p, b]))
  return <><h2 className="text-2xl font-bold">Programs to write</h2><p className="text-soft">{probs.filter(x => ok(...x)).length} of {probs.length} solved. Each one has a hint, a solution and a step-by-step run.</p>
    <div className="grid gap-4 md:grid-cols-2">{list.map(([p, bs]) => <section key={p.id} className="card p-5"><h3 className="text-lg font-bold"><Link className="text-deep underline" to={'/' + p.id}>{p.title.replace('Practice: ', '')}</Link></h3><ul className="mt-2 space-y-1 text-[15px]">{bs.map(b => <li key={b.arg} className="flex gap-2"><span aria-hidden="true" className="w-4 flex-none font-bold text-deep">{b.k === 'guess' ? '?' : ok(p, b) ? '✓' : '•'}</span><span>{b.arg}{ok(p, b) && <span className="sr-only"> (solved)</span>}</span></li>)}</ul></section>)}</div>
    <h2 className="pt-3 text-2xl font-bold">Small tasks</h2></>
}
function SubjectView({ sub, s, topic }) {
  const [tab, setTab] = useState('chapters'), [seed, setSeed] = useState(0), n = doneCount(s, sub.pages), hard = keys(s, 'hard:').filter(k => k.startsWith('learn/' + sub.id + '/')).length
  const quiz = useMemo(() => sub.pages.flatMap(quizOf).map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]), [sub, seed])
  const qs = sub.pages.flatMap(questions), next = sub.pages.find(p => !s['done:' + p.id]?.v)
  return <div className={`a-${sub.id}`}>
    {topic ? <><Link to={'/learn/' + sub.id} className="mb-2 inline-flex min-h-11 items-center gap-2 font-semibold text-deep"><ArrowLeft size={18} />{sub.name}</Link></> : <><header className="mb-6 grid items-center gap-4 overflow-hidden rounded-[24px] bg-tint p-6 sm:grid-cols-[1.3fr_1fr] sm:p-8"><div><h1 className="text-[36px] font-bold sm:text-[46px]">{sub.name}</h1><p className="mt-2 text-[17px]">{sub.intro}</p><div className="mt-5 max-w-sm rounded-xl bg-card p-3"><div className="mb-2 flex justify-between text-[15px] font-semibold"><span>{n} of {sub.pages.length} chapters</span><span>{pct(n, sub.pages.length)}%</span></div><Bar value={pct(n, sub.pages.length)} label="Subject progress" /></div>{next && <Link to={'/' + next.id} className="btn mt-4">{n ? 'Continue' : 'Start'}: {next.title}</Link>}</div><Cover id={sub.id} className="hidden w-full text-deep sm:block" /></header>
    <section className="mb-6"><h2 className="mb-2 text-xl font-bold">What you will be able to do</h2><ul className="grid gap-3 md:grid-cols-3">{sub.goals.map(g => <li key={g} className="border-t-4 border-tint pt-2">{g}</li>)}</ul>{hard > 0 && <p className="mt-3 text-soft">You marked {hard} chapter{hard > 1 ? 's' : ''} here as difficult.</p>}</section></>}
    {!topic && <div className="mb-6 border-b border-line pb-5"><Chips label="Subject sections" value={tab} onChange={setTab} items={sub.exam ? TABS.map(t => t[0] === 'questions' ? ['questions', 'Exam questions'] : t) : TABS} /></div>}
    {tab === 'chapters' && (sub.topics ? <Topics sub={sub} s={s} topic={topic} /> : <Chapters sub={sub} s={s} />)}
    {tab === 'questions' && <div className="card px-5">{qs.map((x, i) => <QA key={i} q={x.q} a={x.a} tag={<Link className="mt-2 block font-semibold text-deep underline" to={'/' + x.page.id}>From {x.page.title}</Link>} />)}</div>}
    {tab === 'practice' && <div className="space-y-4"><Programs sub={sub} s={s} /><p className="text-soft">Try each one in your own editor first. Open it for a hint or the answer.</p><div className="card px-5">{sub.pages.flatMap(p => rows(blockText(p, 'try')).map((l, i) => { const [q, a] = l.split(' :: '); return <QA key={p.id + i} q={q} a={a || ''} tag={<Link className="mt-2 block font-semibold text-deep underline" to={'/' + p.id}>From {p.title}</Link>} /> }))}</div>{['python', 'sql', 'dsa', 'node', 'oop'].includes(sub.id) && <Link className="btn" to="/interview/coding">More in Coding practice</Link>}</div>}
    {tab === 'revision' && <div className="columns-1 gap-5 md:columns-2">{sub.pages.map(p => <section key={p.id} className="card mb-5 break-inside-avoid p-5"><h2 className="text-lg font-bold"><Link className="hover:text-deep" to={'/' + p.id}>{p.title}</Link></h2><ul className="mt-2 space-y-1.5 text-[15px]">{rows(blockText(p, 'rev')).map((l, i) => <li key={i}><Rich>{l.replace(/^- /, '')}</Rich></li>)}</ul></section>)}</div>}
    {tab === 'quiz' && <div className="card p-5 sm:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">10 questions from this subject</h2><button className="btn alt" onClick={() => setSeed(seed + 1)}>New set</button></div><Quiz key={seed} id={'subject/' + sub.id} items={quiz} /></div>}
  </div>
}
export { PageRow }
