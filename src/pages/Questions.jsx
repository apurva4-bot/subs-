import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronDown, ThumbsUp, RotateCcw, Search } from 'lucide-react'
import { QTOPICS, QROLES, QUESTIONS, pageById, pct } from '../lib/data.js'
import { block, blockText, rows, pair } from '../lib/parse.js'
import { useStore, set, get, logStudy } from '../lib/store.js'
import { Bar, Chips, Empty, Head, Rich, StarBtn } from '../components/ui.jsx'
import { QA } from '../components/Blocks.jsx'
import Diagram from '../components/Diagram.jsx'

const H = ({ children }) => <h3 className="mb-2 mt-6 text-lg font-bold">{children}</h3>
/** The full answer: what to say, the diagram, the easy version, an example and follow-ups. */
function Answer({ q }) {
  const s = useStore(), v = s['qb:' + q.id]?.v, dia = block(q, 'dia'), eg = blockText(q, 'eg'), mis = block(q, 'mis')
  const rate = n => { set('qb:' + q.id, v === n ? 1 : n); if (v !== n) logStudy() }
  return <div className="pb-5">
    <div className="rounded-xl bg-tint/60 p-4"><h3 className="mb-1 font-bold text-deep">Say this</h3><p className="text-[17px]"><Rich>{blockText(q, 'say')}</Rich></p></div>
    <H>See it</H><Diagram b={dia} />
    <H>In easy words</H><ul className="space-y-2">{rows(blockText(q, 'easy')).map((l, i) => <li key={i} className="flex gap-3"><span aria-hidden="true" className="mt-[.65em] h-2 w-2 flex-none rounded-full bg-deep" /><span><Rich>{l}</Rich></span></li>)}</ul>
    {eg && <><H>Example</H><p><Rich>{eg}</Rich></p></>}
    {mis && <div className="a-hr mt-5 rounded-xl bg-tint/60 p-4"><strong className="text-deep">Be careful: </strong><Rich>{rows(mis.text).join('. ')}</Rich>.</div>}
    <H>They may ask next</H><div className="border-t border-line">{rows(blockText(q, 'iq')).map(pair).map(([a, b], i) => <QA key={i} q={a} a={b} />)}</div>
    <div className="mt-4 flex flex-wrap items-center gap-2"><button className={'btn ' + (v === 2 ? 'on' : '')} aria-pressed={v === 2} onClick={() => rate(2)}><ThumbsUp size={16} />I can answer this</button><button className="btn alt" aria-pressed={v === 3} onClick={() => rate(3)}><RotateCcw size={16} />{v === 3 ? 'Marked to repeat' : 'Repeat later'}</button><StarBtn k={q.id} label={q.title} /></div></div>
}
const seen = q => { if (!get('qb:' + q.id)) set('qb:' + q.id, 1) }
const TAG = { 1: 'Viewed', 2: 'Can answer', 3: 'Repeat' }
function Item({ q, s }) {
  const [open, setOpen] = useState(false), v = s['qb:' + q.id]?.v
  return <article className={`a-${q.accent} card relative px-5 sm:px-6`}>
    <button aria-expanded={open} onClick={() => { setOpen(!open); if (!open) seen(q) }} className="flex w-full items-start gap-3 py-5 text-left"><span className="flex-1"><span className="mb-1 flex flex-wrap gap-2 text-sm font-semibold"><span className="text-deep">{q.topicName}</span>{v && <span className="rounded-md bg-tint px-2 text-deep">{TAG[v]}</span>}</span><span className="block font-display text-[19px] font-bold leading-snug">{q.title}</span>{!open && <span className="mt-1.5 line-clamp-2 text-[15px] text-soft">{blockText(q, 'say').replace(/\*\*|`/g, '')}</span>}</span><ChevronDown className={'mt-6 flex-none text-deep transition-transform ' + (open ? 'rotate-180' : '')} /></button>
    {open && <Answer q={q} />}</article>
}
export function QuestionBank() {
  const s = useStore(), role = s['pref:qrole']?.v || 'ml', [t, setT] = useState('all'), [f, setF] = useState('all'), [w, setW] = useState('')
  const R = QROLES.find(r => r[0] === role) || QROLES[0], common = QUESTIONS.filter(q => R[2].includes(q.group)).sort((a, b) => R[2].indexOf(a.group) - R[2].indexOf(b.group))
  const val = q => s['qb:' + q.id]?.v, okState = q => f === 'all' || (f === 'new' ? !val(q) : f === 'repeat' ? val(q) === 3 : val(q) === 2), find = q => (q.title + ' ' + q.blocks.map(b => b.text).join(' ')).toLowerCase().includes(w.trim().toLowerCase())
  const list = common.filter(q => (t === 'all' || q.group === t) && okState(q) && find(q)), all = common, can = all.filter(q => val(q) === 2).length
  return <><Head title="Question Bank">Real interview-style questions with an answer you can say, a picture, and the idea in easy words.</Head>
    <div className="card mb-6 space-y-4 p-5"><div><h2 className="mb-2 text-lg font-bold">I'm preparing for</h2><Chips label="Role" value={role} onChange={r => { set('pref:qrole', r); setT('all') }} items={QROLES} /></div>
      <div className="relative"><Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-[13px] text-soft" /><input id="q-find" type="search" className="field !pl-10" aria-label="Find a question" placeholder="Find a question, such as overfitting" value={w} onChange={e => setW(e.target.value)} /></div>
      <Chips label="Status" value={f} onChange={setF} items={[['all', 'All'], ['new', 'Not opened'], ['repeat', 'To repeat'], ['can', 'I can answer']]} />
      <div><p className="mb-1 text-[15px]">You can answer {can} of {all.length}</p><Bar value={pct(can, all.length)} label="Questions you can answer" /></div></div>
    <h2 className="mb-3 text-2xl font-bold">Common questions</h2><div className="mb-4"><Chips label="Topic" value={t} onChange={setT} items={[['all', `All (${common.length})`], ...R[2].map(id => [id, QTOPICS[id][0]])]} /></div>
    <div className="space-y-3">{list.map(q => <Item key={q.id} q={q} s={s} />)}</div>{!list.length && <Empty>No question fits. Try another word, topic or status.</Empty>}</>
}
export function OneQuestion() {
  const { slug } = useParams(), q = pageById('questions/' + slug), i = QUESTIONS.indexOf(q), next = QUESTIONS[(i + 1) % QUESTIONS.length]
  useEffect(() => { if (q) seen(q) }, [q])
  if (!q) return <Head title="That question does not exist"><Link className="font-semibold text-deep underline" to="/questions">See all questions</Link></Head>
  return <div className={`a-${q.accent}`}><Link to="/questions" className="inline-flex min-h-11 items-center gap-2 font-semibold text-deep"><ArrowLeft size={18} />Question Bank</Link><p className="font-semibold text-deep">{q.topicName}</p><h1 className="mb-5 text-[28px] font-bold sm:text-[36px]">{q.title}</h1><section className="card p-5 sm:p-6"><Answer q={q} /></section><Link to={'/' + next.id} className="card mt-5 flex items-center gap-3 p-4 hover:border-deep"><span className="flex-1"><span className="block text-sm text-soft">Next question</span><strong>{next.title}</strong></span><ArrowRight className="text-deep" /></Link></div>
}
