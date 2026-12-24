import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from 'lucide-react'
import { highlight } from './Code.jsx'
import { Rich } from './ui.jsx'

const BORDERS = ['lo', 'hi', 'low', 'high', 'left', 'right', 'l', 'r', 'start', 'end', 'mid']
/** Names used as an index of a list in the code, for example lo, mid and hi for a. */
function pointers(code, list) {
  const out = new Set()
  for (const m of code.matchAll(new RegExp('\\b' + list + '\\[([^\\]:]*)\\]', 'g'))) for (const w of m[1].match(/[A-Za-z_]\w*/g) || []) out.add(w)
  if (out.size) BORDERS.forEach(b => out.add(b))
  return out
}
function Cells({ name, v, old, vars, code }) {
  const ps = pointers(code, name), at = {}
  for (const p of ps) if (/^-?\d+$/.test(vars[p] ?? '') && +vars[p] >= 0 && +vars[p] < v.length) (at[+vars[p]] ||= []).push(p)
  const ch = Array.isArray(old) && old.length === v.length
  return <div className="flex items-start gap-2 overflow-x-auto"><span className="w-14 flex-none truncate pt-1.5 font-mono text-sm text-[#b9aed4]">{name}</span><div className="flex gap-1">{v.length ? v.map((x, i) => <div key={i} className="flex-none text-center"><div className={'grid min-h-9 min-w-9 place-items-center rounded-lg border-2 px-1.5 font-mono text-sm ' + (at[i] ? 'border-[#ffd76a] ' : 'border-white/25 ') + (ch && old[i] !== x ? 'bg-[#ffd76a] font-bold text-[#231a3d]' : '')}>{x}</div><div className="text-[11px] leading-4 text-[#9d91bd]">{i}</div>{at[i]?.map(p => <div key={p} className="font-mono text-xs font-bold leading-4 text-[#ffd76a]">{p}</div>)}</div>) : <span className="pt-1.5 font-mono text-sm">[]</span>}</div></div>
}
function Tree({ t, marks }) { // places nodes by inorder position, so the drawing never overlaps
  const ns = [], es = []; let col = 0, id = 0
  const walk = (n, d) => { if (!n) return null; const me = { v: n[0], d, id: id++ }; const l = walk(n[1], d + 1); me.x = col++; ns.push(me); const r = walk(n[2], d + 1); for (const c of [l, r]) if (c) es.push([me, c]); return me }
  walk(t, 0)
  const X = n => n.x * 46 + 26, Y = n => n.d * 54 + 34, w = col * 46 + 10, h = Math.max(...ns.map(n => n.d)) * 54 + 62
  return <div className="overflow-x-auto"><svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label="Tree at this step">{es.map(([a, b], i) => <path key={i} d={`M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}`} stroke="#ffffff55" strokeWidth="2" />)}{ns.map(n => { const m = marks[n.id]; return <g key={n.id}><circle cx={X(n)} cy={Y(n)} r="17" fill={m ? '#ffd76a' : '#4a3d75'} stroke="#fff5" strokeWidth="1.5" /><text x={X(n)} y={Y(n) + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={m ? '#231a3d' : '#fff'}>{n.v}</text>{m && <text x={X(n)} y={Y(n) + 30} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffd76a">{m.slice(0, 2).join(', ')}</text>}</g> })}</svg></div>
}
/** Plays back a recorded run. Step format: [line, stack, variables, output length, tree?, returned value?] */
export default function Tracer({ code, run, notes = {} }) {
  const [i, setI] = useState(0), [play, setPlay] = useState(false), box = useRef(), n = run.s.length, s = run.s[i], prev = run.s[i - 1]
  const [line, stackAt, varsAt, outAt, treeAt, ret] = s, vars = run.t[varsAt], old = prev && prev[1] === stackAt ? run.t[prev[2]] : {}, stack = run.t[stackAt], tree = treeAt ? run.t[treeAt] : null
  useEffect(() => { if (!play) return; if (i >= n - 1) { setPlay(false); return } const t = setTimeout(() => setI(i + 1), 1100); return () => clearTimeout(t) }, [play, i, n])
  useEffect(() => { const b = box.current, el = b?.querySelector('[data-now]'); if (el) b.scrollTop = el.offsetTop - b.clientHeight / 2 }, [line])
  const go = k => { setPlay(false); setI(Math.max(0, Math.min(n - 1, k))) }
  const names = Object.keys(vars), lists = names.filter(k => Array.isArray(vars[k])), rest = names.filter(k => !Array.isArray(vars[k]))
  const B = ({ label, onClick, off, children }) => <button aria-label={label} onClick={onClick} disabled={off} className="grid h-11 min-w-11 place-items-center rounded-xl bg-white/15 px-2 font-semibold disabled:opacity-35">{children}</button>
  return <div>
    <div ref={box} className="relative max-h-[300px] overflow-auto pb-2 font-mono text-[14px] leading-6">{code.split('\n').map((l, k) => <div key={k} data-now={k + 1 === line ? '' : undefined} aria-current={k + 1 === line ? 'step' : undefined} className={'w-max min-w-full whitespace-pre pr-4 ' + (k + 1 === line ? 'bg-[#ffd76a]/25 shadow-[inset_4px_0_#ffd76a]' : '')}><span className="inline-block w-10 select-none pr-3 text-right text-[#9d91bd]">{k + 1}</span>{highlight(l, 'python')}</div>)}</div>
    <div className="border-t border-white/15 p-3 sm:px-4">
      <div className="flex items-center gap-2"><B label="Back to the start" onClick={() => go(0)} off={!i}><RotateCcw size={18} /></B><B label="Previous step" onClick={() => go(i - 1)} off={!i}><ChevronLeft size={20} /></B><button aria-label="Next step" onClick={() => go(i + 1)} disabled={i === n - 1} className="flex h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-[#ffd76a] px-3 font-bold text-[#231a3d] disabled:opacity-40">Next step<ChevronRight size={20} /></button><B label={play ? 'Pause' : 'Play'} onClick={() => { if (i === n - 1) setI(0); setPlay(!play) }}>{play ? <Pause size={18} /> : <Play size={18} />}</B></div>
      <label className="mt-1 flex items-center gap-3 text-sm text-[#b9aed4]"><span className="flex-none tabular-nums">Step {i + 1} of {n}</span><input type="range" aria-label="Step" min="0" max={n - 1} value={i} onChange={e => go(+e.target.value)} className="h-8 w-full accent-[#ffd76a]" /></label>
      {ret !== undefined ? <p className="mt-1 rounded-xl bg-[#7fcfae]/20 px-3 py-2">Goes back with the value <strong className="font-mono">{ret}</strong></p> : notes[line] && <p className="mt-1 rounded-xl bg-white/10 px-3 py-2"><strong>Line {line}: </strong><Rich>{notes[line]}</Rich></p>}
      {stack.length > 0 && <p className="mt-3 break-words text-sm"><span className="text-[#b9aed4]">Inside </span>{stack.slice(-4).map((f, k, a) => <span key={k}><code className={'font-mono ' + (k === a.length - 1 ? 'font-bold text-[#ffd76a]' : 'text-[#b9aed4]')}>{f}</code>{k < a.length - 1 && ' › '}</span>)}</p>}
      {tree && <div className="mt-3"><Tree t={tree[0]} marks={tree[1]} /></div>}
      <div className="mt-3 space-y-2">{lists.map(k => <Cells key={k} name={k} v={vars[k]} old={old[k]} vars={vars} code={code} />)}</div>
      <div className="mt-3 flex min-h-9 flex-wrap gap-2">{rest.map(k => <span key={k} className={'break-all rounded-lg px-2.5 py-1 font-mono text-sm ' + (i && old[k] !== vars[k] ? 'bg-[#ffd76a] font-bold text-[#231a3d]' : 'bg-white/10')}>{k} = {vars[k]}</span>)}{!names.length && <span className="text-sm text-[#b9aed4]">No variables yet.</span>}</div>
      {outAt > 0 && <div className="mt-3 border-t border-white/15 pt-2"><span className="text-sm text-[#b9aed4]">Printed so far</span><pre className="whitespace-pre-wrap">{run.o.slice(0, outAt).trimEnd()}</pre></div>}
      {i === n - 1 && <p className="mt-3 text-sm text-[#b9aed4]">{run.f ? `The program continues. Only the first ${n} steps are recorded.` : run.e ? `It stops with ${run.e}` : 'End of the program.'}{!run.f && run.o && outAt < run.o.length && <pre className="mt-1 whitespace-pre-wrap text-[#efe9fb]">{run.o.trimEnd()}</pre>}</p>}
      <p className="mt-3 text-[13px] text-[#9d91bd]">The marked line runs next. Yellow values have just changed.</p>
    </div></div>
}
