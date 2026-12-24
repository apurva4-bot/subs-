import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Check, Footprints, Dumbbell } from 'lucide-react'
import { hash } from '../lib/parse.js'
import TRACES from '../traces.json'
import Tracer from './Tracer.jsx'
const KW = {
  python: 'and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield self',
  java: 'abstract boolean break case catch char class continue default do double else extends final finally float for if implements import instanceof int interface long new null package private protected public return static super switch this throw throws true false try void while String var byte short',
  sql: 'SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER ADD PRIMARY KEY FOREIGN REFERENCES NOT NULL UNIQUE CHECK DEFAULT GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AS AND OR IN IS LIKE BETWEEN EXISTS DISTINCT COUNT SUM AVG MIN MAX CASE WHEN THEN ELSE END VIEW INDEX TRIGGER PROCEDURE BEGIN COMMIT ROLLBACK SAVEPOINT GRANT REVOKE TRUNCATE INT INTEGER VARCHAR DECIMAL DATE UNION ALL OVER PARTITION WITH FOR EACH ROW AFTER BEFORE CALL DELIMITER CASCADE CONSTRAINT DENSE_RANK RANK ROW_NUMBER START TRANSACTION',
  js: 'async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var while',
}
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
export const langName = l => ({ js: 'JavaScript', jsx: 'React', sql: 'SQL', html: 'HTML', css: 'CSS', bash: 'Terminal and config', text: 'Formulas and settings' }[l] || l[0].toUpperCase() + l.slice(1))
/** A code box. Python examples with a recorded run can also be stepped through line by line. */
export default function Code({ text, lang = 'python', out, notes, open, plain, hideLink }) {
  const [ok, setOk] = useState(false), h = hash(text), run = !plain && lang === 'python' && TRACES[h], [step, setStep] = useState(!!open && !!run)
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500) }).catch(() => {})
  return <div><div className="overflow-hidden rounded-2xl text-[#efe9fb]" style={{ background: 'var(--codebg)' }}>
    <div className="flex items-center justify-between pl-4 pr-1 text-sm text-[#b9aed4]"><span>{langName(lang)}</span>
      <button onClick={copy} className="flex min-h-11 items-center gap-2 px-3 font-semibold">{ok ? <Check size={16} /> : <Copy size={16} />}{ok ? 'Copied' : 'Copy'}</button></div>
    {!step && <pre className="px-4 pb-4" tabIndex="0">{highlight(text, lang)}</pre>}
    {step && <Tracer key={h} code={text} run={run} notes={notes} />}
    {out && !step && <div className="border-t border-white/15 px-4 py-3"><div className="mb-1 text-sm text-[#b9aed4]">Output</div><pre>{out}</pre></div>}
  </div>
  {!plain && !['bash', 'text'].includes(lang) && <div className="mt-3 flex flex-wrap gap-2">{run && <button className="btn alt" aria-pressed={step} onClick={() => setStep(!step)}><Footprints size={16} />{step ? 'Show plain code' : 'Run step by step'}</button>}{!hideLink && <Link className="btn alt" to={'/code/' + h}><Dumbbell size={16} />Practise this code</Link>}</div>}</div>
}
