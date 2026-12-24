import { Link, useParams } from 'react-router-dom'
import { Dices, Timer } from 'lucide-react'
import { useStore } from '../lib/store.js'
import { TRACKS, doneCount } from '../lib/data.js'
import { blockText } from '../lib/parse.js'
import { Head, PageRow } from '../components/ui.jsx'
import Cover from '../components/Cover.jsx'

export function Interview() {
  const s = useStore()
  return <><Head title="Interview Preparation">Read a track, then practise out loud with the random question or the mock interview.</Head>
    <div className="mb-6 grid gap-4 sm:grid-cols-2"><Link to="/interview/random" className="a-nlp flex items-center gap-4 rounded-[18px] bg-tint p-5"><Dices size={34} className="flex-none text-deep" /><span><strong className="font-display text-xl">Random question</strong><span className="block">One question at a time from any topic</span></span></Link><Link to="/interview/mock" className="a-web flex items-center gap-4 rounded-[18px] bg-tint p-5"><Timer size={34} className="flex-none text-deep" /><span><strong className="font-display text-xl">Mock interview</strong><span className="block">Eight questions with a timer and self-rating</span></span></Link></div>
    <div className="space-y-4">{TRACKS.map(t => <Link key={t.id} to={'/interview/' + t.id} className={`a-${t.accent} card flex items-center gap-4 p-5 hover:border-deep`}><span className="h-14 w-3 flex-none rounded-full bg-deep" /><span className="flex-1"><strong className="font-display text-xl">{t.name}</strong><span className="block text-soft">{t.blurb}</span></span><span className="text-[15px] text-soft">{doneCount(s, t.pages)} of {t.pages.length}</span></Link>)}</div></>
}
export function Track() {
  const { id } = useParams(), t = TRACKS.find(x => x.id === id)
  if (!t) return <Head title="No such track">Go back to Interview Preparation.</Head>
  return <div className={`a-${t.accent}`}><Head title={t.name}>{t.blurb}</Head><div className="card mb-6 px-3 py-2">{t.pages.map(p => <PageRow key={p.id} page={p} note={p.mins + ' min'} />)}</div><div className="flex flex-wrap gap-3"><Link to="/interview/mock" className="btn">Start a mock interview</Link><Link to="/interview/random" className="btn alt">Random question</Link></div></div>
}
export function Topics({ title, intro, pages, accent }) {
  const s = useStore()
  return <div className={`a-${accent}`}><header className="mb-6 flex items-center gap-4 rounded-[24px] bg-tint p-6 sm:p-8"><div className="flex-1"><h1 className="text-[32px] font-bold sm:text-[42px]">{title}</h1><p className="mt-2 max-w-[55ch] text-[17px]">{intro}</p><p className="mt-3 font-semibold text-deep">{doneCount(s, pages)} of {pages.length} done</p></div><Cover id={accent} className="hidden w-64 text-deep md:block" /></header><div className="grid gap-4 md:grid-cols-2">{pages.map(p => <div key={p.id} className="card p-3"><PageRow page={p} note={blockText(p, 'def').replace(/\*\*|`/g, '')} /></div>)}</div></div>
}
