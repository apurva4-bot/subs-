import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Check } from 'lucide-react'
import { GLOSSARY, pct } from '../lib/data.js'
import { useStore, toggle, logStudy } from '../lib/store.js'
import { Bar, Chips, Empty, Head } from '../components/ui.jsx'

const ACCENT = ['ai', 'data', 'sql', 'python', 'java', 'dl', 'web', 'nlp', 'node', 'ir', 'nosql', 'ds']
/** Every AI word with a one-line meaning and an example. Hide the meanings to test yourself. */
export default function Dictionary() {
  const s = useStore(), [g, setG] = useState('all'), [w, setW] = useState(''), [test, setTest] = useState(false), [open, setOpen] = useState({}), [left, setLeft] = useState(false)
  const all = GLOSSARY.flatMap(x => x.terms), know = all.filter(t => s['term:' + t[0]]?.v).length, q = w.trim().toLowerCase()
  const show = GLOSSARY.map((x, i) => ({ ...x, i, terms: x.terms.filter(t => (g === 'all' || g === i) && (!q || t.join(' ').toLowerCase().includes(q)) && (!left || !s['term:' + t[0]]?.v)) })).filter(x => x.terms.length)
  return <><Head title="AI Dictionary">{all.length} words of AI, ML, deep learning, NLP, RAG, search, NoSQL and data science. One line each, with an example. New here? <Link className="font-semibold text-deep underline" to="/learn/ai/how-ai-ml-dl-nlp-and-rag-connect">See how they connect</Link></Head>
    <div className="card mb-6 space-y-4 p-5"><div className="relative"><Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-[13px] text-soft" /><input id="dict-find" type="search" className="field !pl-10" aria-label="Find a word" placeholder="Find a word, such as gradient" value={w} onChange={e => setW(e.target.value)} /></div>
      <Chips label="Group" value={g} onChange={setG} items={[['all', 'All'], ...GLOSSARY.map((x, i) => [i, x.name])]} />
      <div className="flex flex-wrap gap-2"><button className="btn alt" aria-pressed={test} onClick={() => { setTest(!test); setOpen({}) }}>{test ? 'Show all meanings' : 'Hide meanings and test me'}</button><button className="btn alt" aria-pressed={left} onClick={() => setLeft(!left)}>{left ? 'Show known words too' : 'Only words I don’t know'}</button></div>
      <div><p className="mb-1 text-[15px]">You know {know} of {all.length}</p><Bar value={pct(know, all.length)} label="Known words" /></div></div>
    {!show.length && <Empty>No word fits. Try a shorter one.</Empty>}
    <div className="space-y-8">{show.map(x => <section key={x.name} className={'a-' + ACCENT[x.i]}><h2 className="mb-3 text-2xl font-bold">{x.name}</h2><dl className="grid gap-3 md:grid-cols-2">{x.terms.map(([t, m, e]) => { const on = !!s['term:' + t]?.v, vis = !test || open[t]
      return <div key={t} className="card flex items-start gap-2 p-4"><div className="flex-1"><dt className="font-display text-lg font-bold leading-tight text-deep">{t}</dt>{vis ? <dd className="mt-1">{m}{e && <span className="mt-1 block text-[15px] text-soft">Example: {e}</span>}</dd> : <dd><button className="min-h-11 font-semibold underline" onClick={() => setOpen({ ...open, [t]: true })}>Show the meaning</button></dd>}</div><button aria-pressed={on} aria-label={'I know ' + t} title="I know this" onClick={() => { toggle('term:' + t); if (!on) logStudy() }} className={'grid h-11 w-11 flex-none place-items-center rounded-xl border-2 border-deep/40 ' + (on ? 'bg-deep text-card' : 'text-deep')}><Check size={18} /></button></div> })}</dl></section>)}</div></>
}
