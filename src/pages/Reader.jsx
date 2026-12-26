import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock, Flame } from 'lucide-react'
import { useStore, set, toggle } from '../lib/store.js'
import { pageById, ALL, subject } from '../lib/data.js'
import { slugify } from '../lib/parse.js'
import { DoneBox, Head, NoteBox, StarBtn } from '../components/ui.jsx'
import Blocks, { sections } from '../components/Blocks.jsx'

/** One reading page, used for chapters, project pages, certificates and interview topics. */
export default function Reader() {
  const { pathname } = useLocation(), page = pageById(pathname.slice(1)), s = useStore()
  useEffect(() => { if (page) set('seen:' + page.id, true) }, [page])
  if (!page) return <Head title="That page does not exist">It may have been renamed. Try the search bar.</Head>
  const home = pathname.slice(0, pathname.lastIndexOf('/')), sibs = ALL.filter(p => p.id.startsWith(home.slice(1) + '/')), i = sibs.indexOf(page), hard = !!s['hard:' + page.id]?.v
  const topic = page.subject && subject(page.subject)?.topics?.[page.group]
  const Step = ({ p, back }) => <Link to={'/' + p.id} className={`card flex flex-1 items-center gap-3 p-4 hover:border-deep ${back ? '' : 'justify-end text-right'}`}>{back && <ArrowLeft className="flex-none text-deep" />}<span><span className="block text-sm text-soft">{back ? 'Previous' : 'Next'}</span><strong className="leading-tight">{p.title}</strong></span>{!back && <ArrowRight className="flex-none text-deep" />}</Link>
  return <div key={page.id} className={`a-${page.accent} grid gap-8 xl:grid-cols-[minmax(0,1fr)_200px]`}>
    <article className="min-w-0">
      <Link to={topic ? `${home}/topic/${slugify(topic)}` : home} className="inline-flex min-h-11 items-center gap-2 font-semibold text-deep"><ArrowLeft size={18} />{page.subjectName}{page.group && page.subject ? `: ${topic || page.group}` : ''}</Link>
      <header className="mb-6"><div className="flex items-start gap-2"><h1 className="flex-1 text-[34px] font-bold sm:text-[44px]">{page.title}</h1><StarBtn k={page.id} label={page.title} /></div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">{page.level && <span className="rounded-lg bg-tint px-3 py-1 font-semibold text-deep">{page.level}</span>}{page.mins > 0 && <span className="flex items-center gap-1.5 text-soft"><Clock size={16} />{page.mins} min</span>}<span className="text-soft">{i + 1} of {sibs.length}</span></div>
        <div className="mt-4 flex flex-wrap gap-2"><DoneBox page={page} big /><button className={'btn alt ' + (hard ? 'on' : '')} aria-pressed={hard} onClick={() => toggle('hard:' + page.id)}><Flame size={17} />{hard ? 'Marked difficult' : 'Mark as difficult'}</button></div></header>
      <Blocks page={page} />
      <section className="card mt-5 p-5 sm:p-6"><h2 className="mb-3 text-[22px] font-bold">My notes</h2><NoteBox page={page} /><p className="mt-2 text-sm text-soft">Saved as you type.</p></section>
      <div className="mt-6 flex justify-center"><DoneBox page={page} big /></div>
      <nav aria-label="Chapters" className="mt-6 flex flex-col gap-3 sm:flex-row">{sibs[i - 1] && <Step p={sibs[i - 1]} back />}{sibs[i + 1] && <Step p={sibs[i + 1]} />}</nav>
    </article>
    <nav aria-label="On this page" className="sticky top-24 hidden max-h-[80vh] self-start overflow-y-auto xl:block"><h2 className="mb-2 font-bold">On this page</h2><ul>{sections(page).map(([id, t]) => <li key={id}><button className="w-full rounded-lg px-2 py-1.5 text-left text-[15px] leading-tight text-soft hover:bg-tint/50 hover:text-ink" onClick={() => { const y = document.getElementById(id).getBoundingClientRect().top + scrollY - 84; scrollTo({ top: y, behavior: 'smooth' }) }}>{t}</button></li>)}</ul></nav>
  </div>
}
