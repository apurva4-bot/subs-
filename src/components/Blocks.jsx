import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Lightbulb, Check, X, Sparkles, FolderCode } from 'lucide-react'
import { rows, pair, quizOf, questions, withIds } from '../lib/parse.js'
import { subject } from '../lib/data.js'
import { useStore, toggle, logStudy } from '../lib/store.js'
import { Rich, StarBtn } from './ui.jsx'
import Code from './Code.jsx'
import Flow from './Flow.jsx'
import Quiz from './Quiz.jsx'
import Fig from './Figures.jsx'
import Diagram from './Diagram.jsx'

const TITLES = { def: 'Simple definition', why: 'Why you need it', detail: 'Detailed explanation', how: 'How it works', fig: 'Diagram', dia: 'Diagram', world: 'Real-world example', code: 'Technical example', table: 'Comparison', prob: 'Similar problem', iq: 'Interview questions', mis: 'Common mistakes', rev: 'Quick revision', quiz: 'Mini quiz', try: 'Practice', pro: 'Advantages', con: 'Disadvantages', pull: 'Question bank', fact: 'Did you know?', ex: 'Small program', mine: 'In your project' }
const ORDER = ['def', 'why', 'detail', 'how', 'fig', 'dia', 'world', 'fact', 'code', 'out', 'ex', 'mine', 'pro', 'con', 'table', 'mis', 'guess', 'prob', 'iq', 'try', 'rev', 'quiz']
export const blockTitle = b => (['code', 'quiz', 'fig', 'dia', 'pull', 'def', 'why', 'world', 'fact'].includes(b.k) ? TITLES[b.k] : b.arg || TITLES[b.k]) || b.arg

const Prose = ({ t }) => t.split(/\n\s*\n|\n/).filter(Boolean).map((p, i) => p.startsWith('- ')
  ? <div key={i} className="mt-1 flex gap-3"><span aria-hidden="true" className="mt-[.65em] h-2 w-2 flex-none rounded-full bg-deep" /><span><Rich>{p.slice(2)}</Rich></span></div>
  : <p key={i} className={i ? 'mt-3' : ''}><Rich>{p}</Rich></p>)
const List = ({ t, icon: I }) => <ul className="space-y-2">{rows(t).map((l, i) => <li key={i} className="flex gap-3">{I ? <I size={18} className="mt-1 flex-none text-deep" aria-hidden="true" /> : <span aria-hidden="true" className="mt-[.65em] h-2 w-2 flex-none rounded-full bg-deep" />}<span><Rich>{l.replace(/^- /, '')}</Rich></span></li>)}</ul>
export const QA = ({ q, a, tag }) => <details className="group border-b border-line last:border-0"><summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-3 font-semibold"><span className="flex-1"><Rich>{q}</Rich></span><ChevronDown size={18} className="flex-none text-deep transition-transform group-open:rotate-180" /></summary><div className="pb-4"><Rich>{a}</Rich>{tag}</div></details>

function Problem({ b, page }) {
  const [desc, hint, code, res] = b.text.split(/^---$/m).map(x => x.trim()), id = page.id + '#' + b.arg
  const s = useStore(), solved = !!s['solved:' + id]?.v, [show, setShow] = useState(0)
  const lang = page.lang || (/SELECT/.test(code) ? 'sql' : 'python')
  return <div><div className="whitespace-pre-line"><Rich>{desc}</Rich></div>
    <div className="my-4 flex flex-wrap gap-2">
      <button className="btn alt" onClick={() => setShow(show === 1 ? 0 : 1)}><Lightbulb size={16} />{show === 1 ? 'Hide hint' : 'Show hint'}</button>
      <button className="btn alt" onClick={() => setShow(show === 2 ? 0 : 2)}>{show === 2 ? 'Hide solution' : 'Show solution'}</button>
      <button className={'btn ' + (solved ? 'on' : '')} aria-pressed={solved} onClick={() => { toggle('solved:' + id); if (!solved) logStudy() }}><Check size={16} />{solved ? 'Solved' : 'Mark as solved'}</button></div>
    {show === 1 && <p className="rounded-xl bg-tint/50 p-4"><Rich>{hint}</Rich></p>}{show === 2 && <Code text={code} lang={lang} out={res} />}</div>
}
function Output({ b }) { // guess the output, then check
  const [code, ans, why] = b.text.split(/^---$/m).map(x => x.trim()), [open, setOpen] = useState(false)
  return <div><Code text={code} />{open ? <div className="mt-3 rounded-xl bg-tint/50 p-4"><pre className="mb-2">{ans}</pre><Rich>{why}</Rich></div> : <button className="btn alt mt-3" onClick={() => setOpen(true)}>Show the answer</button>}</div>
}
const langOf = c => (/^(SELECT|WITH)\b/m.test(c) ? 'sql' : /^git /m.test(c) ? 'bash' : /\bconst |=>|\bapp\.|mongoose|createdAt/.test(c) ? 'js' : 'python')
/** A small program: what it does, the code, the result, and every important line in words. */
function Example({ b }) {
  const lines = b.text.split('\n'), notes = Object.entries(b.notes || {})
  return <>{b.intro && <p className="mb-3"><Rich>{b.intro}</Rich></p>}<Code text={b.text} lang={b.lang} out={b.out} notes={b.notes} />
    {!!notes.length && <details open className="group mt-4 rounded-xl bg-tint/40 px-4 py-1"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold">Line by line<ChevronDown size={18} className="text-deep transition-transform group-open:rotate-180" /></summary><ol className="space-y-2.5 pb-3">{notes.map(([l, t]) => <li key={l}><code className="i">{lines[l - 1].trim().replace(/^(.{52}).+$/, '$1…')}</code><span className="block"><Rich>{t}</Rich></span></li>)}</ol></details>}</>
}
function Pull({ ids }) {
  const [f, setF] = useState('')
  const qs = ids.split(' ').flatMap(id => subject(id).pages.flatMap(questions)), m = qs.filter(x => (x.q + x.page.title).toLowerCase().includes(f.toLowerCase()))
  return <><input id="pull-filter" className="field mb-2" aria-label="Filter questions" placeholder={`Filter ${qs.length} questions`} value={f} onChange={e => setF(e.target.value)} />
    {m.map((x, i) => <QA key={x.page.id + i} q={x.q} a={x.a} tag={<Link className="mt-2 block font-semibold text-deep underline" to={'/' + x.page.id}>Study {x.page.title}</Link>} />)}</>
}
export function Table({ t }) {
  const all = rows(t), notes = all.filter(l => !l.includes('|')) // a line without | is a note under the table
  const [h, ...r] = all.filter(l => l.includes('|')).map(l => l.split('|').map(x => x.trim()))
  return <><div className="overflow-x-auto rounded-xl border border-line"><table className="tbl"><thead><tr>{h.map((c, i) => <th key={i}><Rich>{c}</Rich></th>)}</tr></thead><tbody>{r.map((x, i) => <tr key={i}>{x.map((c, j) => <td key={j} className={j ? '' : 'font-semibold'}><Rich>{c}</Rich></td>)}</tr>)}</tbody></table></div>{notes.map(n => <p key={n} className="mt-3"><Rich>{n}</Rich></p>)}</>
}
function Body({ b, page, out }) {
  const t = [b.k === 'code' || b.k === 'prob' || b.k === 'guess' ? '' : ['p', 'list', 'flow', 'how', 'table', 'detail', 'fig', 'dia', 'pull', 'mis', 'rev', 'iq', 'try'].includes(b.k) ? '' : b.arg, b.text].filter(Boolean).join('\n')
  switch (b.k) {
    case 'how': case 'flow': return <Flow text={t} />
    case 'fig': return <><Fig name={b.arg} />{b.text && <p className="mt-3 text-[15px] text-soft"><Rich>{b.text}</Rich></p>}</>
    case 'code': return <Code text={b.text} lang={b.arg || 'python'} out={out} notes={b.notes} open={!!b.notes} />
    case 'ex': return <Example b={b} />
    case 'mine': return <><p className="mb-3"><Rich>{b.intro}</Rich></p><Code text={b.code} lang={langOf(b.code)} plain /></>
    case 'fact': return rows(b.text).map((l, i) => <p key={i} className={i ? 'mt-2' : ''}><Rich>{l}</Rich></p>)
    case 'dia': return <Diagram b={b} plain />
    case 'table': return <Table t={b.text} />
    case 'iq': return rows(b.text).map(pair).map(([q, a], i) => <QA key={i} q={q} a={a} />)
    case 'try': return rows(b.text).map(pair).map(([q, a], i) => <QA key={i} q={q} a={a || 'Try it in your editor first.'} />)
    case 'quiz': return <Quiz id={page.id} items={page.quiz} />
    case 'mis': return <List t={t} icon={X} />
    case 'rev': case 'list': return <List t={t} icon={b.k === 'rev' ? Check : null} />
    case 'prob': return <Problem b={b} page={page} />
    case 'guess': return <Output b={b} />
    case 'pull': return <Pull ids={b.arg} />
    default: return <Prose t={t} />
  }
}
/** Renders every section of a page. Chapters are put into the standard order; other pages keep their own. */
export default function Blocks({ page: raw }) {
  const page = { ...raw, quiz: quizOf(raw) }
  let bs = raw.blocks
  if (raw.subject) bs = [...bs].sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k))
  // each result belongs to the code directly before it; if there is none, to the first code
  const own = new Map(raw.blocks.flatMap((b, i) => b.k === 'code' && raw.blocks[i + 1]?.k === 'out' ? [[b, raw.blocks[i + 1].text]] : []))
  if (!own.size) { const c = bs.find(b => b.k === 'code'), o = bs.find(b => b.k === 'out'); if (c && o) own.set(c, o.text) }
  const pros = bs.find(b => b.k === 'pro'), cons = bs.find(b => b.k === 'con')
  const joined = new Set(), ids = withIds(bs).map(x => x[1])
  return <div className="space-y-5">{bs.map((b, i) => {
    if (b.k === 'out' || b.k === 'con') return null
    const id = ids[i]
    if (b.k === 'def') return <section key={id} id={id} className="rounded-[18px] bg-tint p-5 sm:p-6"><div className="flex items-start gap-2"><div className="flex-1"><h2 className="mb-2 text-lg font-bold text-deep">Simple definition</h2><p className="text-[19px] leading-snug"><Rich>{[b.arg, b.text].filter(Boolean).join(' ')}</Rich></p></div><StarBtn k={page.id + '#' + id} label="Simple definition" /></div></section>
    if (b.k === 'fact') return <section key={id} id={id} className="a-nlp flex gap-4 rounded-[18px] bg-tint/70 p-5"><Sparkles className="mt-0.5 flex-none text-deep" aria-hidden="true" /><div><h2 className="mb-1 text-lg font-bold text-deep">Did you know?</h2><Body b={b} page={page} /></div></section>
    if (b.k === 'mine') return <section key={id} id={id} className="a-java rounded-[18px] border-2 border-dashed border-deep bg-card p-5 sm:p-6"><p className="mb-1 flex items-center gap-2 font-bold text-deep"><FolderCode size={20} aria-hidden="true" />In your project: {b.project}</p><h2 className="mb-2 text-[22px] font-bold">{b.arg}</h2><Body b={b} page={page} /></section>
    if (b.k === 'pro') return <section key={id} id={id} className="grid gap-5 sm:grid-cols-2"><div className="a-sql rounded-[18px] bg-tint/60 p-5"><h2 className="mb-3 text-xl font-bold">Advantages</h2><List t={[b.arg, b.text].join('\n')} icon={Check} /></div>{cons && <div className="a-hr rounded-[18px] bg-tint/60 p-5"><h2 className="mb-3 text-xl font-bold">Disadvantages</h2><List t={[cons.arg, cons.text].join('\n')} icon={X} /></div>}</section>
    const outOf = j => (raw.subject ? own.get(bs[j]) ?? null : bs[j + 1]?.k === 'out' ? bs[j + 1].text : null)
    if (joined.has(i)) return null
    const o = outOf(i), extra = [] // a heading, its code and the result belong in one card
    if (!raw.subject && b.k === 'p' && bs[i + 1]?.k === 'code') for (let j = i + 1; j < bs.length && (bs[j].k === 'code' || bs[j].k === 'out' || (bs[j].k === 'table' && bs[j].arg === 'Result')); j++) { joined.add(j); if (bs[j].k !== 'out') extra.push(j) }
    return <section key={id} id={id} className={'card p-5 sm:p-6 ' + (b.k === 'rev' ? '!bg-tint/40' : '')}><div className="mb-3 flex items-center gap-2"><h2 className="flex-1 text-[22px] font-bold">{b.k === 'guess' || b.k === 'prob' ? b.arg : b.k === 'dia' ? b.arg.replace(/^\w+\s*/, '') || 'Diagram' : blockTitle(b)}{raw.subject && b.k === 'prob' && !raw.title.startsWith('Practice: ') && <span className="block text-sm font-semibold text-deep">Similar problem</span>}</h2><StarBtn k={page.id + '#' + id} label={blockTitle(b) || b.arg} /></div><Body b={b} page={page} out={o} />{extra.map(j => <div key={j} className="mt-4">{bs[j].k === 'table' && <h3 className="mb-2 font-bold">Result</h3>}<Body b={bs[j]} page={page} out={outOf(j)} /></div>)}</section>
  })}</div>
}
export const sectionTitle = (page, id) => {
  let bs = page.blocks; if (page.subject) bs = [...bs].sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k))
  const b = withIds(bs).find(x => x[1] === id)?.[0]; return b ? blockTitle(b) || b.arg : 'Section'
}
export const sections = page => { let bs = page.blocks; if (page.subject) bs = [...bs].sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k)); const inCard = i => { if (page.subject) return false; let j = i; while (j > 0 && (bs[j].k === 'code' || bs[j].k === 'out' || (bs[j].k === 'table' && bs[j].arg === 'Result'))) j--; return j < i && bs[j].k === 'p' }; const ids = withIds(bs).map(x => x[1]); return bs.map((b, i) => [ids[i], b.k === 'mine' ? 'Your project: ' + b.arg : b.k === 'pro' ? 'Pros and cons' : b.k === 'prob' ? b.arg : b.k === 'dia' ? b.arg.replace(/^\w+\s*/, '') || 'Diagram' : blockTitle(b) || b.arg, b.k]).filter((x, i) => !['out', 'con'].includes(x[2]) && !inCard(i)) }
