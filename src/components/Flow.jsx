import { useState } from 'react'
import { ArrowRight, ArrowDown } from 'lucide-react'
import { rows, pair } from '../lib/parse.js'
import { Rich } from './ui.jsx'
/** Flowchart. When steps carry an explanation, tapping a step shows it. */
export default function Flow({ text }) {
  const steps = rows(text).map(pair), explained = steps.some(s => s[1])
  const [at, setAt] = useState(0)
  return <div>
    <ol className="flex flex-col items-stretch gap-1 sm:flex-row sm:flex-wrap sm:items-center">
      {steps.map(([t], i) => <li key={i} className="flex flex-col items-center gap-1 sm:flex-row">
        {explained
          ? <button aria-pressed={at === i} onClick={() => setAt(i)} className={'min-h-11 w-full rounded-xl border-2 px-4 py-2 text-[15px] font-semibold sm:w-auto sm:max-w-56 ' + (at === i ? 'border-deep bg-deep text-card' : 'border-transparent bg-tint text-deep')}><Rich>{t}</Rich></button>
          : <span className="w-full rounded-xl bg-tint px-4 py-2 text-center text-[15px] font-semibold text-deep sm:w-auto sm:max-w-64"><Rich>{t}</Rich></span>}
        {i < steps.length - 1 && <><ArrowRight size={20} className="hidden flex-none text-deep sm:block" aria-hidden="true" /><ArrowDown size={18} className="text-deep sm:hidden" aria-hidden="true" /></>}
      </li>)}
    </ol>
    {explained && <div aria-live="polite" className="mt-3 rounded-xl border-2 border-tint p-4"><strong className="font-display text-lg text-deep">{steps[at][0]}</strong><p className="mt-1"><Rich>{steps[at][1]}</Rich></p>
      <p className="mt-2 text-sm text-soft">Step {at + 1} of {steps.length}. Tap any box to read about it.</p></div>}
  </div>
}
