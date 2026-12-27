import { useState, useSyncExternalStore } from 'react'
import { useStore, set, all } from '../lib/store.js'
import { syncStatus } from '../lib/sync.js'
import { Chips, Head } from '../components/ui.jsx'


export default function Profile() {
  const s = useStore(), st = useSyncExternalStore(syncStatus.sub, syncStatus.get), [ask, setAsk] = useState(false), mode = document.documentElement.dataset.mode
  const reset = () => { Object.keys(all()).filter(k => /^(done|hard|quiz|day|seen|solved|card|bug|guide):/.test(k)).forEach(k => set(k, null)); setAsk(false) }
  return <><Head title="Your settings">Your goal, theme and saved progress.</Head>
    <div className="grid gap-5 md:grid-cols-2"><section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">My goal</h2><textarea id="goal" className="field min-h-28" aria-label="My goal" placeholder="For example: finish SQL and Python beginner chapters before the next drive." value={s['pref:goal']?.v || ''} onChange={e => set('pref:goal', e.target.value)} /></section>
      <section className="card p-5"><h2 className="mb-3 text-[22px] font-bold">Theme</h2><Chips label="Theme" value={s['pref:mode']?.v || mode} onChange={m => set('pref:mode', m)} items={[['light', 'Light'], ['dark', 'Dark']]} /><h2 className="mb-2 mt-6 text-[22px] font-bold">Where progress is saved</h2><p>{st === 'synced' ? 'In this browser and in your private copy online, so your phone and laptop match when you open this page signed in to Claude.' : 'In this browser only.'}</p></section>
      <section className="card p-5 md:col-span-2"><h2 className="mb-2 text-[22px] font-bold">Start over</h2><p className="mb-3">Clears completed chapters, quiz scores, streak and flashcards. Your notes and bookmarks stay.</p>{ask ? <div className="flex flex-wrap gap-2"><button className="btn a-hr" onClick={reset}>Yes, clear progress</button><button className="btn alt" onClick={() => setAsk(false)}>Keep it</button></div> : <button className="btn alt" onClick={() => setAsk(true)}>Clear progress</button>}</section></div></>
}
