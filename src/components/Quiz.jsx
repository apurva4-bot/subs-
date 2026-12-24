import { useMemo, useState } from 'react'
import { Check, X, RotateCcw } from 'lucide-react'
import { shuffle } from '../lib/parse.js'
import { saveQuiz, useStore } from '../lib/store.js'
import { Rich } from './ui.jsx'
/** Multiple-choice quiz with instant feedback. Saves the score under quiz:<id> when every question is answered. */
export default function Quiz({ id, items }) {
  const s = useStore(), best = s['quiz:' + id]?.v
  const [round, setRound] = useState(0), [picks, setPicks] = useState({})
  const qs = useMemo(() => items.map(q => ({ ...q, opts: shuffle(q.opts, q.q + round) })), [items, round])
  const n = Object.keys(picks).length, score = qs.filter((q, i) => picks[i] === q.answer).length
  const pick = (i, o) => {
    if (picks[i]) return
    const next = { ...picks, [i]: o }; setPicks(next)
    if (Object.keys(next).length === qs.length) saveQuiz(id, qs.filter((q, j) => next[j] === q.answer).length, qs.length)
  }
  return <div>
    <ol className="space-y-6">{qs.map((q, i) => <li key={q.id}>
      <p className="mb-2 font-semibold">{i + 1}. <Rich>{q.q}</Rich></p>
      <div className="grid gap-2">{q.opts.map(o => {
        const done = picks[i], right = o === q.answer, mine = done === o
        return <button key={o} disabled={!!done} onClick={() => pick(i, o)} className={'flex min-h-11 items-center gap-3 rounded-xl border-2 px-4 py-2 text-left ' + (done && right ? 'a-sql border-deep bg-tint' : mine ? 'a-hr border-deep bg-tint' : 'border-line bg-card' + (done ? ' opacity-60' : ' hover:border-deep'))}>
          <span className="flex-1"><Rich>{o}</Rich></span>{done && right && <Check size={18} aria-label="Correct answer" />}{mine && !right && <X size={18} aria-label="Your answer, wrong" />}</button>
      })}</div>
      {picks[i] && <p aria-live="polite" className="mt-2 text-[15px]"><strong>{picks[i] === q.answer ? 'Correct. ' : 'Not quite. '}</strong><Rich>{q.why}</Rich></p>}
    </li>)}</ol>
    <div className="mt-5 flex flex-wrap items-center gap-4">
      <strong className="font-display text-xl">{n === qs.length ? `Score: ${score} out of ${qs.length}` : `${n} of ${qs.length} answered`}</strong>
      {best && <span className="text-soft">Best: {best.best}/{best.total}</span>}
      {n > 0 && <button className="btn alt" onClick={() => { setPicks({}); setRound(round + 1) }}><RotateCcw size={16} />Try again</button>}
    </div>
  </div>
}
