import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bot, Bug, Check, ChevronRight, IndentIncrease, LoaderCircle, Play, RotateCcw, Timer, X } from 'lucide-react'
import { BUGS, GUIDED, runTests, same } from '../lib/debug.js'
import { demo } from '../lib/demo.js'
import { shuffle } from '../lib/parse.js'
import { pct } from '../lib/data.js'
import { useStore, set, get, logStudy, keys } from '../lib/store.js'
import Code, { Line, lines } from '../components/Code.jsx'
import { Bar, Chips, Head, Rich } from '../components/ui.jsx'

const NAMES = { java: 'Java', py: 'Python' }, HL = { java: 'java', py: 'python' }
const Say = ({ good, children }) => <p role="status" className={(good ? 'a-sql' : 'a-hr') + ' mt-3 flex items-start gap-2 rounded-xl bg-tint/60 p-3'}>{good ? <Check className="flex-none text-deep" size={20} /> : <X className="flex-none text-deep" size={20} />}<span>{children}</span></p>
const Part = ({ n, title, children }) => <section className="card p-4 sm:p-6"><h2 className="mb-3 flex items-center gap-3 text-[22px] font-bold"><span aria-hidden="true" className="grid h-8 w-8 flex-none place-items-center rounded-full bg-tint text-base text-deep">{n}</span>{title}</h2>{children}</section>
const value = (v, lang) => lang === 'java' ? v.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null').replaceAll("'", '"') : v

/** Every test with what should come out and what really comes out. */
function Tests({ c, got, lang }) {
  const ok = got.filter((g, i) => same(g, c.tests[i][1])).length
  return <><p className="mb-2 font-semibold">{ok} of {got.length} tests pass</p><ul className="divide-y divide-line">{c.tests.map(([t, want], i) => { const good = same(got[i], want), err = got[i][0] === '!'
    return <li key={i} className={(good ? 'a-sql' : 'a-hr') + ' flex gap-3 py-3'}><span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full bg-tint text-deep">{good ? <Check size={17} aria-label="Pass" /> : <X size={17} aria-label="Fail" />}</span><div className="min-w-0 flex-1 [overflow-wrap:anywhere]"><code className="font-mono text-[14px]">solve({value(t, lang)})</code><dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 text-[15px]"><dt className="text-soft">Should be</dt><dd className="font-mono text-[14px] font-bold">{value(want, lang)}</dd>{!good && <><dt className="text-soft">We get</dt><dd className="font-mono text-[14px] font-bold text-deep">{err ? got[i].slice(1) : value(got[i], lang)}</dd></>}</dl></div></li> })}</ul></>
}
/** Tap the wrong line. Each place that needs a change must be found once. */
function Find({ code, lang, hint, help, onDone }) {
  const nodes = useMemo(() => lines(code.bug, HL[lang]), [code, lang]), raw = code.bug.split('\n'), [hit, setHit] = useState([]), [miss, setMiss] = useState([]), [tip, setTip] = useState(false), n = code.lines.length, done = hit.length === n
  const tap = l => { if (done) return; const g = code.lines.findIndex(x => x.includes(l)); if (g < 0) return setMiss(m => m.includes(l) ? m : [...m, l]); if (!hit.includes(g)) { const h = [...hit, g]; setHit(h); if (h.length === n) onDone() } }
  const last = miss.at(-1)
  return <><p className="mb-3">{n > 1 ? `Tap the ${n} places that are wrong. ${hit.length} found.` : 'Tap the line that is wrong.'}</p>
    <div className="overflow-hidden rounded-2xl py-3 font-mono text-[13px] leading-6 text-[#efe9fb] sm:text-[14px]" style={{ background: 'var(--codebg)' }}>{nodes.map((l, i) => { const g = code.lines.findIndex(x => x.includes(i + 1)), on = hit.includes(g), no = miss.includes(i + 1)
      return raw[i].trim() ? <button key={i} onClick={() => tap(i + 1)} aria-label={`Line ${i + 1}: ${raw[i].trim()}`} className={'block w-full py-1 text-left hover:bg-white/10 ' + (on ? 'bg-[#ff8f7f]/30 shadow-[inset_4px_0_#ff8f7f]' : no ? 'opacity-50' : '')}><Line n={i + 1} nodes={l} raw={raw[i]} /></button> : <Line key={i} n={i + 1} nodes={l} raw={raw[i]} /> })}</div>
    {done ? <Say good>Found it: line {code.lines.map(x => x.join(', ')).join(' and ')}.</Say> : last && <Say>Line {last} is fine. Take a failing test and go through the code with it.</Say>}
    {!done && help && <div className="mt-4 flex flex-wrap gap-2"><button className="btn alt" onClick={() => setTip(true)}>Hint</button><button className="btn alt" onClick={() => { setHit(code.lines.map((_, i) => i)); onDone() }}>Show me the line</button></div>}
    {tip && !done && <p className="mt-3 rounded-xl bg-tint/50 p-3"><Rich>{hint}</Rich></p>}</>
}
/** Python: change the code and run it against the tests. */
function Editor({ c, code, help, onDone }) {
  const [t, setT] = useState(code.bug), [state, setState] = useState(''), [got, setGot] = useState(null), box = useRef(), flat = x => x.split('\n').map(l => l.trimEnd()).filter(Boolean).join('\n').replaceAll('"', "'"), rows = Math.min(24, t.split('\n').length + 1)
  const run = async () => { setState('run'); setGot(null); try { const r = await runTests(t, c.tests); setGot(r); setState(''); if (r.every((x, i) => same(x, c.tests[i][1]))) onDone() } catch { setState('off') } }
  const indent = () => { const a = box.current, p = a.selectionStart, q = a.selectionEnd; setT(t.slice(0, p) + '    ' + t.slice(q)); requestAnimationFrame(() => { a.focus(); a.selectionStart = a.selectionEnd = p + 4 }) }
  return <><p className="mb-3">Change the code, then run it. Change as little as possible.</p>
    <textarea ref={box} id="fix" wrap="off" rows={rows} spellCheck="false" autoCapitalize="off" autoCorrect="off" autoComplete="off" aria-label="Your code" value={t} onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === 'Tab' && !e.shiftKey && t !== code.bug) { e.preventDefault(); indent() } }} className="block w-full overflow-x-auto rounded-2xl p-4 font-mono text-[16px] leading-6 text-[#efe9fb] sm:text-[14px]" style={{ background: 'var(--codebg)' }} />
    <div className="mt-3 flex flex-wrap gap-2"><button className="btn" disabled={state === 'run'} onClick={run}>{state === 'run' ? <LoaderCircle size={18} className="animate-spin" /> : <Play size={18} />}{state === 'run' ? 'Running' : 'Run the tests'}</button><button className="btn alt" onClick={indent}><IndentIncrease size={18} />Indent</button><button className="btn alt" onClick={() => { setT(code.bug); setGot(null) }}><RotateCcw size={17} />Reset</button>{help && <button className="btn alt" onClick={onDone}>Show the fix</button>}</div>
    {state === 'run' && <p className="mt-3 text-soft" role="status">The first run loads Python, so it takes a little longer.</p>}
    {state === 'off' && (flat(t) === flat(code.fix) ? <Say good>Python can't start here, but your code is the same as the fix. <button className="font-bold underline" onClick={onDone}>Go on</button></Say> : <Say>Python can't start here. It needs internet, and some apps block it. Your code is different from my fix, but it can still be right. Compare it with “Show the fix”.</Say>)}
    {got && <div className="mt-5"><Tests c={c} got={got} lang="py" /></div>}</>
}
/** Java: choose the fix. The wrong ones were really compiled and run, and each fails a test. */
function Choose({ c, help, onDone }) {
  const opts = useMemo(() => shuffle([[c.right, ''], ...c.wrong], c.id + 'j'), [c]), [no, setNo] = useState([]), trim = x => { const l = x.split('\n'), p = Math.min(...l.filter(y => y.trim()).map(y => y.match(/^ */)[0].length)); return l.map(y => y.slice(p)).join('\n') }
  return <><p className="mb-3">Which change repairs {c.java.lines[0].length > 1 ? `lines ${c.java.lines[0].join(', ')}` : `line ${c.java.lines[0][0]}`}?</p><div className="space-y-3">{opts.map(([o, why], i) => <div key={i}><button disabled={no.includes(i)} onClick={() => why ? setNo([...no, i]) : onDone()} className={'block min-h-12 w-full rounded-xl border-2 bg-card px-3 py-2 text-left font-mono text-[14px] ' + (no.includes(i) ? 'a-hr border-deep' : 'border-line hover:border-deep')}><span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{o.trim() ? trim(o) : <span className="font-sans">Delete this line</span>}</span></button>{no.includes(i) && <Say><Rich>{why}</Rich></Say>}</div>)}</div>
    {help && <button className="btn alt mt-4" onClick={onDone}>Show the fix</button>}</>
}
/** The whole way: see it fail, find the line, repair it, understand it. */
function Repair({ c, lang, help = true, first = 1, onSolved, children }) {
  const code = c[lang], [found, setFound] = useState(false), [fixed, setFixed] = useState(false), solve = () => { setFixed(true); onSolved() }
  return <div className="space-y-4"><Part n={first} title="See it fail"><Tests c={c} got={code.got} lang={lang} />{c.pre && <details className="mt-3"><summary className="cursor-pointer py-2 font-semibold">What do chain and tree mean?</summary><p>They build the input. chain([1, 2, 3]) is the linked list 1 → 2 → 3. tree([5, 3, 8]) is a tree with 5 on top, then 3 and 8 below it, row by row. A node has val and next, or val, left and right.</p></details>}</Part>
    <Part n={first + 1} title="Find the mistake"><Find code={code} lang={lang} hint={c.hint} help={help} onDone={() => setFound(true)} /></Part>
    {found && !fixed && <Part n={first + 2} title="Fix it">{lang === 'py' ? <Editor c={c} code={code} help={help} onDone={solve} /> : c.wrong.length ? <Choose c={c} help={help} onDone={solve} /> : <><p className="mb-3">Say aloud how you would write each line. Then compare.</p><button className="btn" onClick={solve}>Show the fix</button></>}</Part>}
    {fixed && <Part n={first + 2} title="Fixed"><p className="text-[17px]"><Rich>{c.why}</Rich></p>
      <div className="my-4 rounded-xl bg-tint/50 p-4"><strong className="block">{c.kind && first === 1 ? `Remember (${c.kind})` : 'Remember'}</strong><Rich>{c.rule}</Rich></div>
      <Code text={lang === 'py' && !c.pre ? demo(c, 'py', 'fix') : code.fix} lang={HL[lang]} hideLink />
      {lang === 'py' && !c.pre && <details className="mt-3"><summary className="cursor-pointer py-3 font-semibold">Watch the broken code step by step</summary><Code text={demo(c, 'py', 'bug')} lang="python" hideLink open /></details>}
      <div className="mt-4 rounded-xl border-2 border-line p-4"><strong className="block">How to say it in the interview</strong><p className="mt-1">“{c.say}”</p></div>{children}</Part>}</div>
}
const useLang = c => { const s = useStore(), want = s['pref:dbg']?.v || 'java'; return c[want] ? want : c.java ? 'java' : 'py' }
const Back = ({ children = 'Debug & AI Round' }) => <Link to="/debug" className="inline-flex min-h-11 items-center gap-2 font-semibold text-deep"><ArrowLeft size={18} />{children}</Link>
const Lang = ({ c, lang }) => c.java && c.py ? <Chips label="Language" value={lang} onChange={v => set('pref:dbg', v)} items={[['java', 'Java'], ['py', 'Python']]} /> : <p className="text-soft">{NAMES[lang]} only</p>
const save = k => { if (!get(k)) logStudy(); set(k, 2) }
export function DebugOne() {
  const { id } = useParams(), c = BUGS.find(b => b.id === id)
  return c ? <One key={id} c={c} /> : <Head title="This bug does not exist"><Link className="font-semibold text-deep underline" to="/debug">See all bugs</Link></Head>
}
function One({ c }) {
  const lang = useLang(c), next = BUGS[(BUGS.indexOf(c) + 1) % BUGS.length]
  return <div className="a-hr"><Back /><h1 className="text-[32px] font-bold sm:text-[40px]">{c.title}</h1><p className="mb-4 mt-2 text-[17px]"><strong>Task: </strong><Rich>{lang === 'java' ? c.task.replace(/\bTrue\b/g, 'true') : c.task}</Rich></p><div className="mb-5"><Lang c={c} lang={lang} /></div>
    <Repair key={lang} c={c} lang={lang} onSolved={() => save('bug:' + c.id)}><Link className="btn mt-4" to={'/debug/' + next.id}>Next bug<ArrowRight size={17} /></Link></Repair></div>
}
export function DebugMock() {
  const [c, setC] = useState(null), [left, setLeft] = useState(1200), [end, setEnd] = useState(false), lang = useLang(c || BUGS[0]), run = c && !end && left > 0
  useEffect(() => { if (!run) return; const x = setInterval(() => setLeft(v => v - 1), 1000); return () => clearInterval(x) }, [run])
  const start = () => { const pool = BUGS.filter(b => b.level !== 'Easy' && b[get('pref:dbg') || 'java'] && b !== c), fresh = pool.filter(b => !get('bug:' + b.id)), p = fresh.length ? fresh : pool; setC(p[Math.floor(Math.random() * p.length)]); setLeft(1200); setEnd(false) }
  if (!c) return <div className="a-hr"><Back /><Head title="Debugging mock">One broken program, 20 minutes, no hints. Choose your language first.</Head><div className="card space-y-5 p-5"><Chips label="Language" value={lang} onChange={v => set('pref:dbg', v)} items={[['java', 'Java'], ['py', 'Python']]} /><button className="btn" onClick={start}><Timer size={18} />Start 20 minutes</button></div></div>
  return <div className="a-hr"><div className="mb-3 flex items-center justify-between"><Back>Stop</Back><span className="font-mono text-2xl font-bold" role="timer" aria-label="Time left">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span></div><h1 className="text-[32px] font-bold">{c.title}</h1><p className="mb-5 mt-2 text-[17px]"><strong>Task: </strong><Rich>{lang === 'java' ? c.task.replace(/\bTrue\b/g, 'true') : c.task}</Rich></p>{left === 0 && <p className="mb-4 rounded-xl bg-tint p-4 font-semibold">Time is up. Hints are open now, so finish it calmly.</p>}
    <Repair key={c.id} c={c} lang={lang} help={left === 0} onSolved={() => { setEnd(true); save('bug:' + c.id) }}><p className="mt-4 font-semibold">{left ? `Finished in ${Math.max(1, Math.round((1200 - left) / 60))} min.` : 'Finished after the time.'}</p><button className="btn mt-3" onClick={start}>Another one</button></Repair></div>
}

const Bubble = ({ me, children }) => <div className={'flex ' + (me ? 'justify-end' : '')}><div className={'max-w-[88%] rounded-2xl px-4 py-3 ' + (me ? 'rounded-br-md bg-deep text-card' : 'rounded-bl-md bg-tint/70')}>{children}</div></div>
function Step({ st, seed, onDone }) {
  const opts = useMemo(() => shuffle(st.o, seed), [st, seed]), [tried, setTried] = useState([]), done = tried.some(o => o[0])
  return <div className="space-y-3"><Bubble><strong className="block text-[15px]">{st.n}</strong><Rich>{st.q}</Rich></Bubble>{tried.map((o, i) => <div key={i} className="space-y-3"><Bubble me>{o[1]}</Bubble><Bubble>{o[0] ? '' : 'Not quite. '}<Rich>{o[2]}</Rich></Bubble></div>)}
    {!done && <div className="space-y-2 pl-[8%]">{opts.filter(o => !tried.includes(o)).map(o => <button key={o[1]} onClick={() => { setTried([...tried, o]); if (o[0]) onDone() }} className="flex min-h-12 w-full items-center gap-2 rounded-xl border-2 border-line bg-card px-3 py-2 text-left hover:border-deep"><span className="flex-1"><Rich>{o[1]}</Rich></span><ChevronRight size={18} className="flex-none text-deep" /></button>)}</div>}</div>
}
const TICKS = ['Name of the function and language', 'What goes in and what comes out', 'The method, step by step', 'Limits and the time complexity', 'One edge case to test']
export function GuidedOne() {
  const { id } = useParams(), c = GUIDED.find(b => b.id === id)
  return c ? <Guided key={id} c={c} /> : <Head title="This problem does not exist"><Link className="font-semibold text-deep underline" to="/debug">See all problems</Link></Head>
}
function Guided({ c }) {
  const [at, setAt] = useState(0), [mine, setMine] = useState(''), [shown, setShown] = useState(false), [tick, setTick] = useState([]), [code, setCode] = useState(false), next = GUIDED[(GUIDED.indexOf(c) + 1) % GUIDED.length], n = c.steps.length
  return <div className="a-ai"><Back /><h1 className="text-[32px] font-bold sm:text-[40px]">{c.title}</h1>
    <section className="card my-4 space-y-2 p-4 sm:p-6"><p className="text-[17px]"><Rich>{c.task}</Rich></p><p><strong>Example: </strong><Rich>{c.example}</Rich></p><p><strong>Limits: </strong><Rich>{c.limits}</Rich></p></section>
    <div className="space-y-4"><Part n={1} title="Think together"><p className="mb-4 text-soft">A practice chat with fixed questions. Answer them, as you would explain your idea to an AI assistant.</p><div className="space-y-5">{c.steps.slice(0, at + 1).map((st, i) => <Step key={i} st={st} seed={c.id + i} onDone={() => setAt(i + 1)} />)}</div></Part>
      {at >= n && <Part n={2} title="Write your prompt"><label htmlFor="prompt" className="mb-2 block">Now write the message to the AI in your own words.</label><textarea id="prompt" className="field min-h-36" value={mine} onChange={e => setMine(e.target.value)} placeholder="Write solve(...) in Python. It gets ... and returns ..." />
        {!shown ? <button className="btn mt-3" onClick={() => setShown(true)}>Compare with a good prompt</button> : <><h3 className="mb-1 mt-4 text-lg font-bold">What does yours have?</h3><ul>{TICKS.map(t => <li key={t}><label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" className="h-5 w-5 flex-none accent-[var(--deep)]" checked={tick.includes(t)} onChange={() => setTick(tick.includes(t) ? tick.filter(x => x !== t) : [...tick, t])} />{t}</label></li>)}</ul><div className="mt-3 rounded-xl bg-tint/50 p-4"><strong className="block">A good prompt</strong><Rich>{c.prompt}</Rich></div>{!code && <button className="btn mt-4" onClick={() => setCode(true)}>Send it and get the code</button>}</>}</Part>}
      {code && <><Bubble><strong className="block">Here is the code.</strong>It looks good, but don't trust it yet. I ran your tests, and something is wrong.</Bubble><Repair c={c} lang="py" first={3} onSolved={() => save('guide:' + c.id)}><Link className="btn mt-4" to={'/debug/ai/' + next.id}>Next problem<ArrowRight size={17} /></Link></Repair></>}</div></div>
}
const TABS = [['debug', 'Debug code'], ['ai', 'AI-assisted coding'], ['how', 'How the rounds work']]
export function DebugHub() {
  const s = useStore(), [tab, setTab] = useState('debug'), lang = s['pref:dbg']?.v || 'java', bugs = BUGS.filter(b => b[lang]), fixed = bugs.filter(b => s['bug:' + b.id]?.v).length, done = keys(s, 'guide:').length
  const Row = ({ to, k, b }) => <li><Link to={to} className="flex min-h-14 items-center gap-3 py-2 hover:text-deep"><span className={'grid h-8 w-8 flex-none place-items-center rounded-full ' + (s[k + b.id]?.v ? 'bg-deep text-card' : 'bg-tint text-deep')}>{s[k + b.id]?.v ? <Check size={17} aria-label="Done" /> : k === 'bug:' ? <Bug size={17} aria-hidden="true" /> : <Bot size={17} aria-hidden="true" />}</span><span className="flex-1"><span className="block font-semibold leading-tight">{b.title}</span><span className="text-[15px] leading-snug text-soft"><Rich>{b.task.split('. ')[0].replace(/\.$/, '')}</Rich></span></span><ChevronRight size={18} className="flex-none text-soft" /></Link></li>
  return <div className={tab === 'ai' ? 'a-ai' : 'a-hr'}><Head title="Debug & AI Round">Repair broken programs, and learn to work with an AI assistant without trusting it blindly.</Head><div className="mb-6"><Chips label="Section" value={tab} onChange={setTab} items={TABS} /></div>
    {tab === 'debug' && <><Link to="/debug/mock" className="mb-6 flex items-center gap-4 rounded-[18px] bg-tint p-5"><span className="flex-1"><strong className="font-display text-xl">Debugging mock</strong><span className="mt-1 block">One broken program, 20 minutes, no hints.</span></span><Timer className="flex-none text-deep" /></Link>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><Chips label="Language" value={lang} onChange={v => set('pref:dbg', v)} items={[['java', 'Java'], ['py', 'Python']]} /><div className="w-full max-w-xs"><p className="mb-1 text-[15px]">{fixed} of {bugs.length} fixed</p><Bar value={pct(fixed, bugs.length)} label="Bugs fixed" /></div></div>
      {['Easy', 'Medium', 'Hard'].map(l => <section key={l} className="mb-6"><h2 className="mb-2 text-2xl font-bold">{l}</h2><ul className="card divide-y divide-line px-4">{bugs.filter(b => b.level === l).map(b => <Row key={b.id} b={b} k="bug:" to={'/debug/' + b.id} />)}</ul></section>)}</>}
    {tab === 'ai' && <><p className="mb-4 max-w-[62ch]">First you think, then you write the prompt, and then you check the code that comes back. In every problem the code has one mistake for you to find. {done} of {GUIDED.length} done.</p><ul className="card divide-y divide-line px-4">{GUIDED.map(b => <Row key={b.id} b={b} k="guide:" to={'/debug/ai/' + b.id} />)}</ul></>}
    {tab === 'how' && <div className="space-y-4"><section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">Debugging in 5 steps</h2><ol className="list-decimal space-y-2 pl-6 marker:font-bold"><li><strong>Read the task,</strong> not the code. What must come out?</li><li><strong>Take the smallest failing test.</strong></li><li><strong>Follow it line by line.</strong> Write the values on paper: i, lo, hi, total.</li><li><strong>Change one thing.</strong> Don't write the whole program again.</li><li><strong>Test the edges:</strong> empty, one item, two equal items, negative numbers.</li></ol></section>
      <section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">Three kinds of mistakes</h2><dl className="space-y-3"><div><dt className="font-bold">Compile error</dt><dd>The program doesn't start. Example: a missing semicolon. Read the first message.</dd></div><div><dt className="font-bold">Runtime error</dt><dd>It starts and then crashes. Example: index out of range. The message tells you the line.</dd></div><div><dt className="font-bold">Logic error</dt><dd>It runs, but the answer is wrong. No message helps you, so you need tests. This is the hardest kind.</dd></div></dl></section>
      <section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">Working with an AI assistant</h2><ul className="list-disc space-y-2 pl-6"><li><strong>Give:</strong> input, output, method, limits, one edge case.</li><li><strong>Ask in steps:</strong> first the idea, then the code.</li><li><strong>Check:</strong> run your own edge case before you accept the code.</li><li><strong>Never submit</strong> a line that you can't explain.</li></ul></section>
      <section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">What Capgemini candidates should know</h2><p>Prep sites report two such rounds for the 2027 batch. For debugging, FACE Prep describes one question in about 20 minutes, in C, C++ or Java. In the AI-assisted round your way of working counts, not only the last answer: clear prompts, a plan, and checking the code.</p><p className="mt-3">This isn't an official page, and drives differ. Ask your placement cell for the language and the time.</p><p className="mt-3 flex flex-col gap-2"><a className="font-semibold text-deep underline" target="_blank" rel="noreferrer" href="https://faceprep.in/article/capgemini-exceller-debugging-assessment-2026/">FACE Prep: debugging round</a><a className="font-semibold text-deep underline" target="_blank" rel="noreferrer" href="https://faceprep.in/article/capgemini-exceller-ai-assisted-coding-round-2026/">FACE Prep: AI-assisted round</a></p></section></div>}</div>
}
