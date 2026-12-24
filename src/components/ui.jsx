import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Star, Flame } from 'lucide-react'
import { useStore, toggle, logStudy, set } from '../lib/store.js'
import { pct } from '../lib/data.js'

/** Inline marks: **key term**, `code`, [[VERIFY]]. */
export function Rich({ children }) {
  return String(children).split(/(\*\*.+?\*\*|`[^`]+`|\[\[VERIFY\]\])/g).map((t, i) =>
    t.startsWith('**') ? <mark key={i}>{t.slice(2, -2)}</mark>
      : t.startsWith('`') && t.length > 1 ? <code className="i" key={i}>{t.slice(1, -1)}</code>
        : t === '[[VERIFY]]' ? <Verify key={i} /> : <Fragment key={i}>{t}</Fragment>)
}
export const Verify = () => <span className="a-nlp inline-block rounded-md bg-tint px-2 text-[13px] font-bold text-deep">Verify with source code</span>

export function Bar({ value, label, h = 10 }) {
  return <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" className="w-full overflow-hidden rounded-full bg-tint" style={{ height: h }}>
    <div className="h-full rounded-full bg-deep transition-[width] duration-500" style={{ width: value + '%' }} /></div>
}
export function Ring({ value, size = 44, children }) {
  const r = 18, c = 2 * Math.PI * r
  return <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
    <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx="22" cy="22" r={r} fill="none" stroke="var(--tint)" strokeWidth="5" /><circle cx="22" cy="22" r={r} fill="none" stroke="var(--deep)" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} opacity={value ? 1 : 0} /></svg>
    <span className="text-[13px] font-bold">{children}</span></span>
}
export function DoneBox({ page, big }) {
  const s = useStore(), on = !!s['done:' + page.id]?.v
  const flip = e => { e.preventDefault(); e.stopPropagation(); toggle('done:' + page.id); if (!on) logStudy() }
  if (big) return <button className={'btn ' + (on ? 'on' : '')} aria-pressed={on} onClick={flip}><Check size={18} />{on ? 'Completed' : 'Mark as completed'}</button>
  return <button role="checkbox" aria-checked={on} aria-label={`Completed: ${page.title}`} onClick={flip} className="grid h-11 w-11 flex-none place-items-center">
    <span className={'grid h-6 w-6 place-items-center rounded-lg border-2 border-deep ' + (on ? 'bg-deep text-card' : '')}>{on && <Check size={16} strokeWidth={3} />}</span></button>
}
export function StarBtn({ k, label }) {
  const s = useStore(), on = !!s['bm:' + k]?.v
  return <button aria-pressed={on} aria-label={(on ? 'Remove bookmark: ' : 'Bookmark: ') + label} title="Bookmark" onClick={() => toggle('bm:' + k)} className="grid h-11 w-11 flex-none place-items-center rounded-xl text-deep hover:bg-tint"><Star size={19} fill={on ? 'currentColor' : 'none'} /></button>
}
export function PageRow({ page, note }) {
  const s = useStore(), hard = s['hard:' + page.id]?.v, q = s['quiz:' + page.id]?.v
  return <div className={`a-${page.accent} flex items-center gap-1 border-b border-line py-1 last:border-0`}>
    <DoneBox page={page} />
    <Link to={'/' + page.id} className="flex min-h-11 flex-1 flex-col justify-center rounded-lg px-1 hover:text-deep">
      <span className="font-semibold leading-snug">{page.title}</span>
      <span className="text-sm text-soft">{note || page.subjectName}{q ? `, quiz ${q.best}/${q.total}` : ''}</span>
    </Link>
    {hard && <Flame size={18} className="a-hr text-deep" aria-label="Marked difficult" />}
  </div>
}
export const Empty = ({ children }) => <p className="rounded-xl bg-tint/40 px-4 py-5 text-soft">{children}</p>
export const Head = ({ title, children }) => <header className="mb-6"><h1 className="text-[34px] font-bold sm:text-[40px]">{title}</h1>{children && <p className="mt-2 max-w-[65ch] text-soft">{children}</p>}</header>
export const Chips = ({ items, value, onChange, label }) => <div role="group" aria-label={label} className="flex flex-wrap gap-2">{items.map(([id, name]) => <button key={id} className="chip" aria-pressed={value === id} onClick={() => onChange(id)}>{name}</button>)}</div>
export function NoteBox({ page }) {
  const s = useStore()
  return <textarea id="my-note" aria-label={`My notes on ${page.title}`} className="field min-h-32" placeholder="Write it in your own words. That is what you will say in the interview." value={s['note:' + page.id]?.v || ''} onChange={e => set('note:' + page.id, e.target.value)} />
}
export const SubjectBar = ({ subject, s }) => { const n = subject.pages.filter(p => s['done:' + p.id]?.v).length; return <div className={`a-${subject.id}`}><div className="mb-1 flex justify-between gap-3 text-[15px]"><Link className="font-semibold hover:text-deep" to={'/learn/' + subject.id}>{subject.name}</Link><span className="text-soft">{n} of {subject.pages.length}</span></div><Bar value={pct(n, subject.pages.length)} label={subject.name + ' progress'} /></div> }
