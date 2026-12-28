import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Check, ArrowRight, Dumbbell } from 'lucide-react'
import { hash } from '../lib/parse.js'
import TRACES from '../traces.json'
import Tracer from './Tracer.jsx'
import { Rich } from './ui.jsx'
const KW = {
  python: 'and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield self',
  java: 'abstract boolean break case catch char class continue default do double else extends final finally float for if implements import instanceof int interface long new null package private protected public return static super switch this throw throws true false try void while String var byte short',
  sql: 'SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER ADD PRIMARY KEY FOREIGN REFERENCES NOT NULL UNIQUE CHECK DEFAULT GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AS AND OR IN IS LIKE BETWEEN EXISTS DISTINCT COUNT SUM AVG MIN MAX CASE WHEN THEN ELSE END VIEW INDEX TRIGGER PROCEDURE BEGIN COMMIT ROLLBACK SAVEPOINT GRANT REVOKE TRUNCATE INT INTEGER VARCHAR DECIMAL DATE UNION ALL OVER PARTITION WITH FOR EACH ROW AFTER BEFORE CALL DELIMITER CASCADE CONSTRAINT DENSE_RANK RANK ROW_NUMBER START TRANSACTION',
  js: 'async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var while',
}
KW.ts = KW.js + ' type interface number string boolean any'; KW.c = 'break case char const continue default do double else float for if int long return short sizeof static struct switch unsigned void while include'
KW.jsx = KW.js; KW.javascript = KW.js
const esc = { html: /(<!--[\s\S]*?-->)|("[^"\n]*")|(<\/?[\w-]+|\/?>)|(\b\d+\b)/g, css: /(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|([.#]?[\w-]+(?=\s*\{)|[\w-]+(?=\s*:))|(#[0-9a-f]{3,6}\b|\b\d+[a-z%]*)/gi }
export function highlight(src, lang) {
  const out = []; let last = 0, i = 0
  const kw = new Set((KW[lang] || KW.python).split(' '))
  const re = esc[lang] || (lang === 'sql' ? /(--[^\n]*)|('[^'\n]*')|([A-Za-z_]\w*)|(\b\d[\d.]*\b)/g
    : ['python', 'bash', 'text'].includes(lang) ? /(#[^\n]*)|("""[\s\S]*?"""|[fr]?"(?:\\.|[^"\\\n])*"|[fr]?'(?:\\.|[^'\\\n])*')|([A-Za-z_]\w*)|(\b\d[\d._]*\b)/g
      : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`[^`]*`)|([A-Za-z_$][\w$]*)|(\b\d[\d._]*\b)/g)
  for (const m of src.matchAll(re)) {
    const word = m[3]
    const cls = m[1] ? 'c' : m[2] ? 's' : m[4] ? 'n' : esc[lang] ? 'k' : kw.has(lang === 'sql' ? word.toUpperCase() : word) ? 'k' : src[m.index + word.length] === '(' ? 'f' : ''
    if (!cls) continue
    out.push(src.slice(last, m.index), <span key={i++} className={cls}>{m[0]}</span>); last = m.index + m[0].length
  }
  out.push(src.slice(last)); return out
}
export const langName = l => ({ js: 'JavaScript', ts: 'TypeScript', jsx: 'React', sql: 'SQL', html: 'HTML', css: 'CSS', bash: 'Terminal and config', text: 'Formulas and settings' }[l] || l[0].toUpperCase() + l.slice(1))
/** Highlighted code as an array of lines, so each line can have a number and wrap on a phone. */
export function lines(src, lang) {
  const out = [[]]
  highlight(src, lang).forEach((n, i) => {
    const t = typeof n === 'string' ? n : n.props.children
    t.split('\n').forEach((part, k) => { if (k) out.push([]); if (part) out.at(-1).push(typeof n === 'string' ? part : <span key={i + '-' + k} className={n.props.className}>{part}</span>) })
  })
  return out
}
/** One numbered line. A long line continues below, a little to the right, so nothing is cut off. */
export function Line({ n, nodes, raw, now, children }) {
  const pad = raw.match(/^ */)[0].length, first = typeof nodes[0] === 'string' ? [nodes[0].slice(pad), ...nodes.slice(1)] : nodes
  return <div data-now={now ? '' : undefined} aria-current={now ? 'step' : undefined} className={'flex pr-3 ' + (now ? 'bg-[#ffd76a]/25 shadow-[inset_4px_0_#ffd76a]' : '')}><span aria-hidden="true" className="w-9 flex-none select-none pr-2.5 text-right text-[13px] text-[#9d91bd]">{n}</span><div className="min-w-0 flex-1"><code className="block whitespace-pre-wrap [overflow-wrap:anywhere]" style={{ paddingLeft: `calc(${pad}ch * var(--indent) + 2ch)`, textIndent: '-2ch' }}>{first}{!raw && ' '}</code>{children}</div></div>
}
const Lines = ({ text, lang, notes }) => { const raw = text.split('\n'); return <div className="pb-3 font-mono text-[13px] leading-6 sm:text-[14px]">{lines(text, lang).map((l, i) => <Line key={i} n={i + 1} nodes={l} raw={raw[i]}>{notes?.[i + 1] && <p className="mb-2 mt-0.5 border-l-2 border-[#ffd76a] pl-2.5 font-sans text-[15px] leading-snug text-[#ffe9ae]"><Rich>{notes[i + 1]}</Rich></p>}</Line>)}</div> }
/** A code box with tabs: the code and its result, every line in words, and a run step by step. */
export default function Code({ text, lang = 'python', out, notes, open, plain, hideLink }) {
  const [ok, setOk] = useState(false), h = hash(text), run = !plain && lang === 'python' && TRACES[h], explain = !!notes && Object.keys(notes).length > 0
  const tabs = [['code', 'Code'], explain && ['explain', 'Explained'], run && ['steps', 'Steps']].filter(Boolean), [tab, setTab] = useState(open && run ? 'steps' : 'code')
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500) }).catch(() => {})
  return <div className="overflow-hidden rounded-2xl text-[#efe9fb]" style={{ background: 'var(--codebg)' }}>
    <div className="flex items-center justify-between pl-4 pr-1 text-sm text-[#b9aed4]"><span>{langName(lang)}</span>
      <button onClick={copy} className="flex min-h-11 items-center gap-2 px-3 font-semibold">{ok ? <Check size={16} /> : <Copy size={16} />}{ok ? 'Copied' : 'Copy'}</button></div>
    {tabs.length > 1 && <div role="group" aria-label="How to read this code" className="mx-3 mb-3 flex gap-1 rounded-xl bg-white/10 p-1">{tabs.map(([k, name]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={'min-h-11 flex-1 rounded-lg px-1 text-[15px] font-semibold ' + (tab === k ? 'bg-[#ffd76a] text-[#231a3d]' : 'text-[#efe9fb]')}>{name}</button>)}</div>}
    {tab === 'steps' ? <Tracer key={h} code={text} run={run} notes={notes} /> : <Lines text={text} lang={lang} notes={tab === 'explain' ? notes : null} />}
    {out && tab === 'code' && <div className="border-t border-white/15 px-4 py-3"><div className="mb-1 text-sm text-[#b9aed4]">Output</div><pre tabIndex="0">{out}</pre></div>}
    {!plain && !hideLink && !['bash', 'text'].includes(lang) && <Link className="flex min-h-12 items-center justify-between border-t border-white/15 px-4 font-semibold text-[#ffd76a]" to={'/code/' + h}><span className="flex items-center gap-2"><Dumbbell size={17} />Practise this code</span><ArrowRight size={17} /></Link>}
  </div>
}
