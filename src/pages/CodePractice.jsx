import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, X, Undo2 } from 'lucide-react'
import { CODES, CODE_TOPICS, dueCodes, nextBox, pct } from '../lib/data.js'
import { shuffle } from '../lib/parse.js'
import { useStore, set, get, logStudy } from '../lib/store.js'
import { parts, gaps, compare } from '../lib/recall.js'
import Code, { highlight, langName } from '../components/Code.jsx'
import { Bar, Chips, Empty, Head, Rich } from '../components/ui.jsx'

const STAGE = ['Not started', 'Learning', 'Remembered once', 'Good', 'Strong', 'Very strong']
const Dark = ({ children }) => <div className="overflow-x-auto rounded-2xl p-3 font-mono text-[14px] text-[#efe9fb]" style={{ background: 'var(--codebg)' }}>{children}</div>
const Result = ({ good, children }) => <p role="status" className={(good ? 'a-sql' : 'a-hr') + ' mt-4 flex items-start gap-2 rounded-xl bg-tint/60 p-4 font-semibold'}>{good ? <Check className="flex-none text-deep" /> : <X className="flex-none text-deep" />}<span>{children}</span></p>

/** Missing pieces. onDone(right, total) runs once, when the answers are checked. */
function Fill({ lines, lang, seed, onDone }) {
  const gs = useMemo(() => gaps(lines, lang, seed), [lines, lang, seed]), [pick, setPick] = useState({}), [done, setDone] = useState(false), right = gs.filter((g, n) => pick[n] === g.t).length
  return <><Dark>{lines.map((l, i) => { const n = gs.findIndex(g => g.i === i), g = gs[n]; if (!g) return <div key={i} className="w-max whitespace-pre leading-9">{highlight(l, lang)}</div>
    const ok = pick[n] === g.t
    return <div key={i} className="w-max whitespace-pre leading-9">{highlight(l.slice(0, g.a), lang)}<select aria-label={`Missing piece in line ${i + 1}`} disabled={done} value={pick[n] ?? ''} onChange={e => setPick({ ...pick, [n]: e.target.value })} className={'h-9 max-w-[260px] rounded-lg border-2 bg-[#efe9fb] px-1 font-mono text-[14px] font-bold text-[#231a3d] ' + (done ? ok ? 'border-[#5fd39d] !bg-[#c9f2dc]' : 'border-[#ff8f7f] !bg-[#ffd3cc]' : 'border-[#ffd76a]')}><option value="">choose</option>{g.opts.map(o => <option key={o} value={o}>{o}</option>)}</select>{highlight(l.slice(g.a + g.t.length), lang)}{done && !ok && <div className="pb-1 pl-6 font-bold leading-6 text-[#8fe3bb]">✓ {g.t}</div>}</div> })}</Dark>
    {done ? <Result good={right === gs.length}>{right} of {gs.length} correct.{right < gs.length && ' The green pieces are from the original code. Ask yourself what would go wrong with your choice.'}</Result>
      : <button className="btn mt-4" disabled={gs.some((_, n) => !pick[n])} onClick={() => { setDone(true); onDone(right, gs.length) }}>Check</button>}</>
}
/** Mixed-up lines. Lines with the same text can be used in either place. */
function Order({ lines, lang, seed, onDone }) {
  const mixed = useMemo(() => { const m = shuffle(lines.map((t, id) => ({ t, id })), seed + 'o'); return m.every((x, i) => x.id === i) ? m.reverse() : m }, [lines, seed]), [got, setGot] = useState([]), [miss, setMiss] = useState(0), [bad, setBad] = useState(null), full = got.length === lines.length
  const tap = x => { if (x.t === lines[got.length]) { const g = [...got, x.id]; setGot(g); setBad(null); if (g.length === lines.length) onDone(Math.max(0, lines.length - miss), lines.length) } else { setMiss(miss + 1); setBad(x.id) } }
  return <><Dark>{got.length ? lines.slice(0, got.length).map((l, i) => <div key={i} className="w-max whitespace-pre leading-7">{highlight(l, lang)}</div>) : <span className="font-sans text-[#b9aed4]">Tap the first line of the program.</span>}</Dark>
    {full ? <Result good={miss < 2}>{miss ? `Finished with ${miss} wrong ${miss === 1 ? 'tap' : 'taps'}.` : 'Perfect order.'}</Result> : <><p className="mb-2 mt-4 font-semibold">Which line comes next?{bad !== null && <span className="a-hr ml-2 text-deep">Not that one yet.</span>}</p><div className="flex flex-col gap-2">{mixed.filter(x => !got.includes(x.id)).map(x => <button key={x.id} onClick={() => tap(x)} className={'min-h-11 overflow-x-auto whitespace-pre rounded-xl border-2 bg-card px-3 py-2 text-left font-mono text-[14px] ' + (bad === x.id ? 'a-hr border-deep' : 'border-line hover:border-deep')}>{x.t.trim()}</button>)}</div></>}</>
}
function Type({ lines, lang, onDone }) {
  const [t, setT] = useState(''), [ok, setOk] = useState(null)
  return <>{!ok && <><textarea id="recall" className="field min-h-64 font-mono !text-[14px]" spellCheck="false" autoCapitalize="off" autoCorrect="off" aria-label="Write the code from memory" placeholder={'Write it from memory. First line:\n' + lines[0]} value={t} onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === 'Tab' && !e.shiftKey && t) { e.preventDefault(); const a = e.target, p = a.selectionStart; setT(t.slice(0, p) + '    ' + t.slice(a.selectionEnd)); requestAnimationFrame(() => { a.selectionStart = a.selectionEnd = p + 4 }) } }} /><button className="btn mt-4" disabled={!t.trim()} onClick={() => { const r = compare(lines, t); setOk(r); onDone(r.size, lines.length) }}>Compare with the original</button></>}
    {ok && <><Dark>{lines.map((l, i) => <div key={i} className={'w-max whitespace-pre leading-7 ' + (ok.has(i) ? '' : 'bg-[#ff8f7f]/25 shadow-[inset_4px_0_#ff8f7f]')}><span className="inline-block w-6 pl-2">{ok.has(i) ? '✓' : ''}</span> {highlight(l, lang)}</div>)}</Dark><Result good={ok.size / lines.length >= .8}>{ok.size} of {lines.length} lines match. Marked lines were missing or different. Different names can also be right, so run your version to be sure.</Result><details className="mt-3"><summary className="cursor-pointer py-2 font-semibold">Show what I wrote</summary><Dark><pre>{t}</pre></Dark></details></>}</>
}
const MODES = [['read', '1. Understand'], ['fill', '2. Fill the gaps'], ['order', '3. Put in order'], ['type', '4. Write it']]
export function CodeOne() {
  const { h } = useParams(), c = CODES.find(x => x.h === h)
  if (!c) return <Head title="This code isn't in the practice list">Very short examples are left out. <Link className="font-semibold text-deep underline" to="/code">See all programs</Link></Head>
  return <One key={h} c={c} />
}
function One({ c }) {
  const s = useStore(), v = s[c.key]?.v, [mode, setMode] = useState('read'), [part, setPart] = useState(0), [round, setRound] = useState(0), [saved, setSaved] = useState(null), ps = useMemo(() => parts(c.text), [c]), same = CODES.filter(x => x.topic === c.topic), next = same[(same.indexOf(c) + 1) % same.length]
  const reset = f => { f(); setSaved(null); setRound(r => r + 1) }
  const done = (right, total) => { const good = right / total >= .8, b = nextBox(get(c.key), good); set(c.key, b); logStudy(); setSaved(b) }
  const P = { lines: ps[part], lang: c.lang, seed: c.h + part + '-' + round, onDone: done }
  return <div className={`a-${c.page.accent}`}><Link to="/code" className="inline-flex min-h-11 items-center gap-2 font-semibold text-deep"><ArrowLeft size={18} />Code Practice</Link>
    <header className="mb-5"><h1 className="text-[32px] font-bold sm:text-[40px]">{c.name}</h1><p className="mt-1 text-soft">{langName(c.lang)}, from <Link className="font-semibold text-deep underline" to={'/' + c.page.id}>{c.page.title}</Link>. {STAGE[v ? Math.max(1, v.lv) : 0]}.</p>{c.task && <p className="mt-3 whitespace-pre-line rounded-xl bg-tint/50 p-4"><Rich>{c.task}</Rich></p>}</header>
    <div className="mb-4"><Chips label="Practice step" value={mode} onChange={m => reset(() => setMode(m))} items={MODES} /></div>
    {mode !== 'read' && ps.length > 1 && <div className="mb-4"><Chips label="Part" value={part} onChange={p => reset(() => setPart(p))} items={ps.map((_, i) => [i, `Part ${i + 1} of ${ps.length}`])} /></div>}
    <section key={mode + part + round} className="card p-4 sm:p-6">{mode === 'read' ? <><Code text={c.text} lang={c.lang} notes={c.notes} open hideLink /><button className="btn mt-4" onClick={() => reset(() => setMode('fill'))}>I understand it. Fill the gaps</button></> : mode === 'fill' ? <Fill {...P} /> : mode === 'order' ? <Order {...P} /> : <Type {...P} />}
      {saved && <div className="mt-4 border-t border-line pt-4"><p>Next repeat: <strong>{new Date(saved.due).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</strong></p><div className="mt-3 flex flex-wrap gap-2"><button className="btn alt" onClick={() => reset(() => {})}><Undo2 size={16} />Again</button>{mode !== 'type' && <button className="btn" onClick={() => reset(() => setMode(mode === 'fill' ? 'order' : 'type'))}>Next step</button>}<Link className={'btn ' + (mode === 'type' ? '' : 'alt')} to={'/code/' + next.h}>Next program</Link></div></div>}</section></div>
}
export function CodeHub() {
  const s = useStore(), [t, setT] = useState('dsa'), due = dueCodes(s), list = CODES.filter(c => c.topic === t), know = list.filter(c => s[c.key]?.v?.lv >= 2).length
  const Row = ({ c }) => { const v = s[c.key]?.v; return <li><Link to={'/code/' + c.h} className={`a-${c.page.accent} flex min-h-14 items-center gap-3 py-2 hover:text-deep`}><span className="flex flex-none gap-0.5" role="img" aria-label={STAGE[v ? Math.max(1, v.lv) : 0]}>{[1, 2, 3, 4, 5].map(i => <span key={i} className={'h-5 w-1.5 rounded-full ' + (v?.lv >= i ? 'bg-deep' : 'bg-tint')} />)}</span><span className="flex-1"><span className="block font-semibold leading-tight">{c.name}</span><span className="text-sm text-soft">{c.name === c.page.title ? langName(c.lang) : c.page.title}, {c.text.split('\n').filter(x => x.trim()).length} lines</span></span></Link></li> }
  return <><Head title="Code Practice">Read it, fill the gaps, put the lines in order, then write it from memory. Each program comes back after 1, 3, 7, 16 and 35 days, so it stays in your head.</Head>
    <Link to="/code/mock" className="a-python mb-6 block rounded-[18px] bg-tint p-5"><strong className="font-display text-xl">Code mock</strong><span className="mt-1 block">Five programs with missing pieces, against the clock.</span></Link>
    <section className="mb-7"><h2 className="mb-3 text-2xl font-bold">Repeat today</h2>{due.length ? <ul className="card divide-y divide-line px-4">{due.slice(0, 12).map(c => <Row key={c.h} c={c} />)}</ul> : <Empty>Nothing to repeat today. Start a new program below.</Empty>}</section>
    <h2 className="mb-3 text-2xl font-bold">All programs ({CODES.length})</h2><div className="mb-4"><Chips label="Topic" value={t} onChange={setT} items={CODE_TOPICS} /></div><div className="mb-3 max-w-md"><p className="mb-1 text-[15px]">{know} of {list.length} remembered</p><Bar value={pct(know, list.length)} label="Remembered" /></div><ul className="card divide-y divide-line px-4">{list.map(c => <Row key={c.h} c={c} />)}</ul></>
}
export function CodeMock() {
  const [t, setT] = useState('dsa'), [qs, setQs] = useState(null), [i, setI] = useState(0), [res, setRes] = useState([]), [sec, setSec] = useState(0), go = useNavigate(), live = qs && i < qs.length && !res[i]
  useEffect(() => { if (!live) return; const x = setInterval(() => setSec(v => v + 1), 1000); return () => clearInterval(x) }, [live, i])
  const start = () => { const seed = String(Math.random()); setQs(shuffle(CODES.filter(c => t === 'all' || c.topic === t), seed).slice(0, 5).map(c => { const p = parts(c.text), k = Math.floor(Math.random() * p.length); return { c, lines: p[k], seed: seed + c.h, part: p.length > 1 ? `Part ${k + 1} of ${p.length}` : '' } })); setI(0); setRes([]); setSec(0) }
  if (!qs) return <><Head title="Code mock">Five programs with missing pieces. Choose a subject, then complete the code as fast as you can without guessing.</Head><div className="card space-y-5 p-6"><Chips label="Subject" value={t} onChange={setT} items={[['all', 'Everything'], ...CODE_TOPICS]} /><button className="btn" onClick={start}>Start the code mock</button></div></>
  const time = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, right = res.reduce((n, r) => n + r[0], 0), total = res.reduce((n, r) => n + r[1], 0)
  if (i >= qs.length) return <><Head title="Code mock finished">{right} of {total} pieces correct in {time}.</Head><ul className="card mb-5 divide-y divide-line px-5">{qs.map((q, k) => <li key={k} className="flex items-center gap-3 py-3"><span className={res[k][0] === res[k][1] ? 'a-sql text-deep' : 'a-hr text-deep'}>{res[k][0] === res[k][1] ? <Check /> : <X />}</span><Link className="flex-1 font-semibold text-deep underline" to={'/code/' + q.c.h}>{q.c.name}</Link><span>{res[k][0]} of {res[k][1]}</span></li>)}</ul><div className="flex flex-wrap gap-2"><button className="btn" onClick={start}>Try five more</button><button className="btn alt" onClick={() => go('/code')}>All programs</button></div></>
  const q = qs[i]
  return <div className={`a-${q.c.page.accent}`}><div className="mb-3 flex justify-between"><strong>Program {i + 1} of {qs.length}</strong><span className="font-mono text-xl">{time}</span></div><h1 className="text-[28px] font-bold sm:text-[36px]">{q.c.name}</h1><p className="mb-4 text-soft">{q.c.page.subjectName}{q.part && ', ' + q.part}</p>{q.c.task && <p className="mb-4 whitespace-pre-line rounded-xl bg-tint/50 p-4"><Rich>{q.c.task}</Rich></p>}<section className="card p-4 sm:p-6"><Fill key={i} lines={q.lines} lang={q.c.lang} seed={q.seed} onDone={(a, b) => { setRes([...res, [a, b]]); set(q.c.key, nextBox(get(q.c.key), a / b >= .8)); logStudy() }} />{res[i] && <button className="btn mt-4" onClick={() => setI(i + 1)}>{i + 1 < qs.length ? 'Next program' : 'See the result'}</button>}</section></div>
}
