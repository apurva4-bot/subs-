import { useState } from 'react'
import { ArrowDown, ArrowRight, RotateCw } from 'lucide-react'
import { rows, pair } from '../lib/parse.js'
import { Rich } from './ui.jsx'
import Fig from './Figures.jsx'

const Node = ({ s: [t, n], k }) => <div className="h-full w-full rounded-xl bg-tint px-4 py-3 text-deep">{k !== undefined && <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-deep text-[13px] font-bold text-card">{k + 1}</span>}<strong className="leading-tight"><Rich>{t}</Rich></strong>{n && <span className="mt-1 block text-[15px] leading-snug text-ink"><Rich>{n}</Rich></span>}</div>
function Chain({ s, loop }) {
  return <><ol className="grid gap-1 sm:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] sm:gap-y-3">{s.map((x, i) => <li key={i} className="flex flex-col items-center sm:flex-row"><Node s={x} k={i} />{i < s.length - 1 ? <><ArrowDown size={18} className="my-0.5 text-deep sm:hidden" aria-hidden="true" /><ArrowRight size={20} className="mx-0.5 hidden flex-none text-deep sm:block" aria-hidden="true" /></> : <span className="hidden w-6 flex-none sm:block" />}</li>)}</ol>
    {loop && <p className="mt-2 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-deep px-3 py-2 font-semibold text-deep"><RotateCw size={18} aria-hidden="true" />Back to step 1, again and again</p>}</>
}
function Split({ s: [root, ...kids] }) {
  return <div><div className="mx-auto w-fit rounded-xl bg-deep px-5 py-2.5 text-center font-bold text-card">{root[0]}</div><div aria-hidden="true" className="mx-auto h-4 w-0.5 bg-deep" />
    <ul className="grid gap-3 border-t-2 border-deep pt-3 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">{kids.map((k, i) => <li key={i}><Node s={k} /></li>)}</ul></div>
}
function Versus({ t }) {
  const [h, ...r] = rows(t).map(l => l.split('|').map(x => x.trim()))
  return <div className="grid grid-cols-2 gap-2 text-[15px] leading-snug">{h.map((x, i) => <strong key={i} className={`rounded-xl px-3 py-2.5 text-center text-base ${i ? 'border-2 border-deep text-deep' : 'bg-deep text-card'}`}>{x}</strong>)}{r.flatMap((l, i) => l.map((c, j) => <span key={i + '-' + j} className={`flex items-center justify-center rounded-lg px-3 py-2 text-center ${j ? 'border-2 border-tint' : 'bg-tint/70'}`}><span><Rich>{c}</Rich></span></span>))}</div>
}
function Nest({ s: [a, ...rest] }) {
  return <div className="rounded-2xl border-2 border-deep bg-tint/35 p-3 text-center"><strong className="text-deep">{a[0]}</strong><span className="block text-[15px]">{a[1]}</span>{rest.length > 0 && <div className="mt-2"><Nest s={rest} /></div>}</div>
}
/** Layers of a system. Tap a part to read its job. Lines starting with # open a new layer. */
function SystemMap({ t }) {
  const layers = []
  for (const l of rows(t)) if (l.startsWith('# ')) layers.push([l.slice(2), []]); else layers.at(-1)[1].push(pair(l))
  const [on, setOn] = useState('0-0'), [a, b] = on.split('-').map(Number), [name, job] = layers[a][1][b]
  return <div>{layers.map(([h, ps], i) => <div key={h}>{i > 0 && <ArrowDown size={20} className="mx-auto my-1 text-deep" aria-hidden="true" />}<section className="rounded-2xl border-2 border-tint bg-tint/25 p-3"><h3 className="mb-2 text-[15px] font-bold text-deep">{h}</h3><div className="flex flex-wrap gap-2">{ps.map(([n], j) => <button key={n} aria-pressed={on === i + '-' + j} onClick={() => setOn(i + '-' + j)} className={'min-h-11 rounded-xl border-2 px-3 py-1.5 text-left text-[15px] font-semibold ' + (on === i + '-' + j ? 'border-deep bg-deep text-card' : 'border-deep/30 bg-card hover:border-deep')}>{n}</button>)}</div>{a === i && <p aria-live="polite" className="mt-3 rounded-xl bg-card p-3 text-[15px]"><strong>{name}: </strong><Rich>{job}</Rich></p>}</section></div>)}</div>
}
/** Class boxes: "Name | attributes | methods". "Child < Parent" draws the child under its parent, "obj : Class" an object. */
function Uml({ t }) {
  const all = rows(t).map(l => l.split('|').map(x => x.trim())).map(([n, a, m]) => { const k = n.match(/^(.+?) (<|:) (.+)$/); return { n: k ? k[1] : n, rel: k?.[2], up: k?.[3], a, m } }), tops = all.filter(x => !all.some(y => y.n === x.up))
  const Bx = ({ x }) => <div className="overflow-hidden rounded-xl border-2 border-deep bg-card text-[15px] leading-snug"><div className={'px-3 py-1.5 text-center font-bold ' + (x.rel === ':' ? 'bg-tint text-deep' : 'bg-deep text-card')}>{x.n}{x.rel && <span className="block text-xs font-semibold opacity-90">{x.rel === '<' ? (/^[AEIOU]/.test(x.up) ? 'is an ' : 'is a ') : 'object of '}{x.up}</span>}</div>{x.a && <div className="px-3 py-1.5">{x.a.split(', ').map(v => <div key={v}>{v}</div>)}</div>}{x.m && <div className="border-t-2 border-deep/40 px-3 py-1.5 font-mono text-sm">{x.m.split(', ').map(v => <div key={v}>{v}</div>)}</div>}</div>
  return <div className="space-y-5">{tops.filter(x => all.some(y => y.up === x.n)).map(x => { const kids = all.filter(y => y.up === x.n); return <div key={x.n}><div className="mx-auto w-fit min-w-44"><Bx x={x} /></div><svg viewBox="0 0 20 26" className="mx-auto block h-7" aria-hidden="true"><path d="M10 26V12M3 12L10 2L17 12Z" fill="var(--card)" stroke="var(--deep)" strokeWidth="2" /></svg><div className="grid gap-3 border-t-2 border-deep pt-3 [grid-template-columns:repeat(auto-fit,minmax(140px,1fr))]">{kids.map(k => <Bx key={k.n} x={k} />)}</div></div> })}
    {tops.some(x => !all.some(y => y.up === x.n)) && <div className="grid items-start gap-3 [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">{tops.filter(x => !all.some(y => y.up === x.n)).map(x => <Bx key={x.n} x={x} />)}</div>}</div>
}
const PTS = [[14, 92], [30, 66], [46, 60], [62, 38], [80, 46], [98, 40], [114, 62], [130, 70]]
const FITS = [['Underfitting', 'Too simple. Misses the pattern.', 'M8 72L136 52'], ['Good fit', 'Follows the pattern, not every point.', 'M10 96Q72 -2 136 78'], ['Overfitting', 'Goes through every point, also the noise.', 'M14 92C22 60 24 66 30 66S42 66 46 60S54 34 62 38S74 50 80 46S92 34 98 40S108 60 114 62S126 64 130 70']]
const Fit = () => <div className="grid gap-3 sm:grid-cols-3">{FITS.map(([t, n, d]) => <figure key={t} className="rounded-xl bg-tint/45 p-3 text-center"><svg viewBox="0 0 144 108" role="img" aria-label={t} className="mx-auto block w-full max-w-[210px]"><path d="M6 4V102H140" fill="none" stroke="var(--ink)" strokeWidth="1.5" />{PTS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="var(--ink)" opacity=".55" />)}<path d={d} fill="none" stroke="var(--deep)" strokeWidth="3" strokeLinecap="round" /></svg><figcaption><strong className="text-deep">{t}</strong><span className="block text-[15px]">{n}</span></figcaption></figure>)}</div>

export const DIAGRAMS = ['chain', 'loop', 'split', 'versus', 'nest', 'fit', 'fig', 'map', 'uml']
/** ~dia <type> <title>. For fig, the title is the name of an interactive figure. */
export default function Diagram({ b, plain }) {
  const [, type, title] = b.arg.match(/^(\w+)\s*(.*)$/), s = rows(b.text).map(pair)
  if (type === 'fig') return <Fig name={title} />
  return <figure aria-label={title}>{title && !plain && <figcaption className="mb-3 font-semibold">{title}</figcaption>}{type === 'versus' ? <Versus t={b.text} /> : type === 'split' ? <Split s={s} /> : type === 'nest' ? <Nest s={s} /> : type === 'fit' ? <Fit /> : type === 'map' ? <SystemMap t={b.text} /> : type === 'uml' ? <Uml t={b.text} /> : <Chain s={s} loop={type === 'loop'} />}</figure>
}
