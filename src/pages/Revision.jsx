import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SUBJECTS, pageById, BANK } from '../lib/data.js'
import { useStore, keys, set, logStudy } from '../lib/store.js'
import { Chips, Empty, Head, PageRow, Rich, StarBtn } from '../components/ui.jsx'
import { sectionTitle } from '../components/Blocks.jsx'

function Cards() {
  const s = useStore(), [b, setB] = useState('python'), [i, setI] = useState(0), [flip, setFlip] = useState(false), [skip, setSkip] = useState(false)
  const all = BANK.find(x => x.id === b).qs, key = q => 'card:' + q.page.id + ':' + q.q.slice(0, 40)
  const deck = useMemo(() => (skip ? all.filter(q => s[key(q)]?.v !== 'know') : all), [b, skip]) // eslint-disable-line
  const q = deck[i % Math.max(1, deck.length)], known = all.filter(x => s[key(x)]?.v === 'know').length
  const go = v => { set(key(q), v); if ((i + 1) % 5 === 0) logStudy(); setI((i + 1) % deck.length); setFlip(false) }
  return <><div className="mb-4 flex flex-wrap items-center gap-3"><Chips label="Deck" value={b} onChange={x => { setB(x); setI(0); setFlip(false) }} items={BANK.map(x => [x.id, x.name])} /></div><label className="mb-4 flex min-h-11 items-center gap-3"><input id="cards-skip" type="checkbox" className="h-5 w-5 accent-[var(--deep)]" checked={skip} onChange={() => { setSkip(!skip); setI(0); setFlip(false) }} />Hide cards I already know ({known} of {all.length})</label>
    {q ? <div className={`a-${q.page.accent}`}><button onClick={() => setFlip(!flip)} className={'flex min-h-64 w-full flex-col items-center justify-center gap-3 rounded-[24px] p-6 text-center sm:p-10 ' + (flip ? 'border-2 border-deep bg-card' : 'bg-tint')}><span className="text-soft">{q.page.title}</span><span className={flip ? 'max-w-[60ch] text-lg' : 'font-display text-[26px] font-bold leading-tight sm:text-[32px]'}><Rich>{flip ? q.a : q.q}</Rich></span><span className="text-sm text-soft">{flip ? 'Tap for the question' : 'Tap for the answer'}</span></button><div className="mt-4 flex flex-wrap items-center gap-2"><button className="btn" onClick={() => go('know')}>I know this</button><button className="btn alt" onClick={() => go('again')}>Show again later</button><span className="ml-auto text-soft">Card {i % deck.length + 1} of {deck.length}</span></div></div> : <Empty>You know every card in this deck. Untick the box to go through them again.</Empty>}</>
}
export default function Revision() {
  const s = useStore(), [tab, setTab] = useState('cards'), P = p => keys(s, p)
  const hard = P('hard:').map(pageById).filter(Boolean), weak = P('quiz:').filter(k => s['quiz:' + k].v.best / s['quiz:' + k].v.total < .7).map(pageById).filter(Boolean)
  const bms = P('bm:').map(k => { const [id, sec] = k.split('#'); return { k, page: pageById(id), sec } }).filter(x => x.page), notes = P('note:').map(pageById).filter(Boolean)
  return <><Head title="Revision Centre">Flashcards, plus everything you starred, found hard or wrote yourself.</Head><div className="mb-6"><Chips label="Revision sections" value={tab} onChange={setTab} items={[['cards', 'Flashcards'], ['hard', `Difficult (${hard.length})`], ['weak', `Low quiz scores (${weak.length})`], ['bm', `Bookmarks (${bms.length})`], ['notes', `My notes (${notes.length})`], ['sheets', 'Summary sheets']]} /></div>
    {tab === 'cards' && <Cards />}
    {tab === 'hard' && (hard.length ? <div className="card px-3 py-2">{hard.map(p => <PageRow key={p.id} page={p} />)}</div> : <Empty>When a chapter feels hard, press “Mark as difficult” on it and it will wait for you here.</Empty>)}
    {tab === 'weak' && (weak.length ? <div className="card px-3 py-2">{weak.map(p => <PageRow key={p.id} page={p} />)}</div> : <Empty>Chapters where your best quiz score is under 70% will appear here.</Empty>)}
    {tab === 'bm' && (bms.length ? <ul className="card divide-y divide-line px-4">{bms.map(({ k, page, sec }) => <li key={k} className={`a-${page.accent} flex items-center gap-2 py-1`}><Link to={'/' + page.id} className="flex min-h-12 flex-1 flex-col justify-center"><strong className="leading-tight">{page.title}</strong><span className="text-sm text-soft">{sec ? sectionTitle(page, sec) : 'Whole page'}, {page.subjectName}</span></Link><StarBtn k={k} label={page.title} /></li>)}</ul> : <Empty>Tap the star on a page or any section to keep it here.</Empty>)}
    {tab === 'notes' && (notes.length ? <div className="grid gap-4 md:grid-cols-2">{notes.map(p => <section key={p.id} className={`a-${p.accent} card p-5`}><h2 className="text-lg font-bold"><Link className="hover:text-deep" to={'/' + p.id}>{p.title}</Link></h2><p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{s['note:' + p.id].v}</p></section>)}</div> : <Empty>Notes you write at the end of any page are collected here.</Empty>)}
    {tab === 'sheets' && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{SUBJECTS.map(b => <Link key={b.id} to={'/learn/' + b.id} className={`a-${b.id} rounded-[18px] bg-tint p-5`}><strong className="font-display text-lg">{b.name}</strong><span className="block text-deep">Open, then choose Revision summary</span></Link>)}</div>}</>
}
