import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as I from 'lucide-react'
import { useStore, get, set, today, streak } from '../lib/store.js'
import { BADGES, LEAGUES, earned, league, missions, points, week } from '../lib/badges.js'
import { recommend } from '../lib/data.js'

/** The league shield. The number of stripes shows the league. */
export const Shield = ({ i, size = 72, off }) => { const [name, , dark, light] = LEAGUES[i]
  return <svg width={size} height={size * 1.12} viewBox="0 0 100 112" role="img" aria-label={name + ' league'} className={off ? 'opacity-35 grayscale' : ''}><path d="M50 4 92 18v36c0 28-18 44-42 54C26 98 8 82 8 54V18z" fill={light} stroke={dark} strokeWidth="6" strokeLinejoin="round" /><path d="M50 17 80 27v27c0 21-13 33-30 41-17-8-30-20-30-41V27z" fill={dark} opacity=".16" />{Array.from({ length: Math.min(i + 1, 4) }, (_, k) => <path key={k} d={`M28 ${74 - k * 13} 50 ${61 - k * 13}l22 13`} fill="none" stroke={dark} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />)}{i > 3 && Array.from({ length: i - 3 }, (_, k) => <circle key={k} cx={50 + (k - (i - 4) / 2) * 16} cy="86" r="4.5" fill={dark} />)}</svg> }
/** A round medal with a ribbon. */
export const Medal = ({ b, on, size = 64 }) => { const Icon = I[b[3]]
  return <span className={`a-${b[4]} relative grid flex-none place-items-center`} style={{ width: size, height: size * 1.2 }} aria-hidden="true"><svg viewBox="0 0 64 77" className="absolute inset-0 h-full w-full"><path d="M19 44 12 75l11-6 8 7 3-30zM45 44l7 31-11-6-8 7-3-30z" fill="var(--deep)" opacity={on ? .75 : .15} /><circle cx="32" cy="31" r="28" fill={on ? 'var(--tint)' : 'transparent'} stroke="var(--deep)" strokeWidth="3.5" opacity={on ? 1 : .35} strokeDasharray={on ? undefined : '5 6'} /></svg><Icon size={size * .4} className="relative text-deep" style={{ marginTop: -size * .23, opacity: on ? 1 : .4 }} /></span> }
export const WeekDots = ({ s }) => <ol className="flex justify-between gap-1" aria-label="This week">{week(s).map((d, i) => <li key={i} className="a-java flex flex-col items-center gap-1 text-sm font-semibold" aria-label={`${d.l}: ${d.star ? 'perfect day' : d.on ? 'studied' : 'nothing yet'}`}><span className={'grid h-9 w-9 place-items-center rounded-full border-2 ' + (d.on ? 'border-deep bg-tint text-deep' : d.now ? 'border-deep border-dashed' : 'border-line')}>{d.star ? <I.Star size={17} fill="currentColor" /> : d.on ? <I.Flame size={17} /> : null}</span>{d.l}</li>)}</ol>

export function Today() {
  const s = useStore(), ms = missions(s, recommend(s)?.page), done = ms.filter(m => m.done).length, p = points(s), l = league(p), days = streak(s), all = done === 3, key = 'star:' + today()
  useEffect(() => { if (all && !get(key)) set(key, 1) }, [all, key])
  return <section className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
    <div className="a-nlp card p-5"><div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="text-[22px] font-bold">Today's three missions</h2><span className="text-soft">{done} of 3</span></div>
      <ul>{ms.map(m => <li key={m.name} className="border-b border-line last:border-0"><Link to={m.to} className="flex min-h-16 items-center gap-3 py-2 hover:text-deep"><span className={'grid h-8 w-8 flex-none place-items-center rounded-full border-2 border-deep ' + (m.done ? 'bg-deep text-card' : '')}>{m.done && <I.Check size={18} aria-label="Done" />}</span><span className="flex-1"><span className="block font-bold leading-tight">{m.name}: {m.text}</span><span className="text-[15px] text-soft">{m.done ? 'Done for today' : m.hint}</span></span><I.ArrowRight size={18} className="flex-none text-deep" /></Link></li>)}</ul>
      <p className="mt-3 font-semibold" aria-live="polite">{all ? 'Perfect day! You earned a star and 15 points.' : 'Do all three and get a star with 15 points.'}</p></div>
    <Link to="/badges" className="a-java card flex flex-col gap-4 p-5"><span className="flex items-center gap-4"><Shield i={l.i} size={64} /><span><strong className="block font-display text-[22px] leading-tight">{l.name} league</strong><span className="text-soft">{p} points</span></span></span>
      <span className="block"><span className="block h-2.5 overflow-hidden rounded-full bg-tint"><span className="block h-full rounded-full bg-deep" style={{ width: Math.max(2, l.part) + '%' }} /></span><span className="mt-1 block text-[15px] text-soft">{l.next ? `${l.need} more points to ${l.next}` : 'You are at the top'}</span></span>
      <WeekDots s={s} /><span className="mt-auto flex items-center gap-2 font-bold text-deep">{days ? `${days} day${days > 1 ? 's' : ''} in a row. See all badges` : 'Start your streak today'}<I.ArrowRight size={18} /></span></Link></section>
}
/** Tells the learner about a new badge or league, once. */
export function NewBadge() {
  const s = useStore(), have = earned(s), lg = league(points(s)).i, seen = s['pref:badges']?.v, sign = have.join() + lg, [show, setShow] = useState(null)
  useEffect(() => {
    const old = seen || { ids: [], lg: 0 }, fresh = have.filter(x => !old.ids.includes(x)), up = lg > old.lg
    if (!fresh.length && !up) return
    set('pref:badges', { ids: [...new Set([...old.ids, ...have])], lg: Math.max(lg, old.lg) })
    setShow({ fresh, up })
  }, [sign]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!show) return; const t = setTimeout(() => setShow(null), 9000); return () => clearTimeout(t) }, [show])
  if (!show) return null
  const b = BADGES.find(x => x[0] === show.fresh[0])
  return <div role="status" className="card fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-md items-center gap-4 p-4 shadow-2xl">{show.up ? <Shield i={lg} size={56} /> : <Medal b={b} on size={56} />}<span className="flex-1"><strong className="block font-display text-lg leading-tight">{show.up ? `Welcome to the ${LEAGUES[lg][0]} league!` : show.fresh.length > 1 ? `${show.fresh.length} new badges!` : 'New badge: ' + b[1]}</strong><Link to="/badges" onClick={() => setShow(null)} className="font-semibold text-deep underline">See my badges</Link></span><button aria-label="Close" className="grid h-11 w-11 place-items-center" onClick={() => setShow(null)}><I.X size={20} /></button></div>
}
