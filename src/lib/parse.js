// Notes are plain text files in src/content. A page starts with "=== Title | level | minutes | group".
// Each section starts with "~key optional title". See README.md for the list of keys.
export const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const LEVEL = { B: 'Beginner', I: 'Intermediate', A: 'Advanced' }
export const rows = t => t.split('\n').map(x => x.trim()).filter(Boolean)
export const pair = l => { const [a, ...b] = l.split(' :: '); return [a.trim(), b.join(' :: ').trim()] }

/** In a code section, "code   ## why" keeps the note for the step-by-step view and leaves clean code. */
function splitNotes(t) {
  const notes = {}
  return { text: t.split('\n').map((l, i) => { const [c, n] = l.split(/\s*## (.*)$/); if (n) notes[i + 1] = n; return n ? c : l }).join('\n'), notes }
}
/** Short id of a piece of code. The recorded runs in traces.json use it. */
export const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; return h.toString(36) }
/** Every code example, problem solution and output question on a page. */
export const codesOf = p => p.blocks.flatMap(b => {
  if (b.k === 'code') return [{ text: b.text, lang: b.arg || 'python', name: p.title, notes: b.notes }]
  if (b.k === 'ex') return [{ text: b.text, lang: b.lang, name: b.arg, notes: b.notes }]
  if (b.k !== 'prob' && b.k !== 'guess') return []
  const t = b.text.split(/^---$/m).map(x => x.trim()), text = b.k === 'prob' ? t[2] : t[0]
  return [{ text, out: b.k === 'prob' ? t[3] : undefined, lang: /SELECT/.test(text) ? 'sql' : 'python', name: b.arg, task: b.k === 'prob' ? t[0] : '', guess: b.k === 'guess' }]
}).map(c => ({ ...c, h: hash(c.text), page: p }))

export function parse(raw, prefix) {
  return raw.replace(/\r/g, '').split(/^=== /m).slice(1).map(chunk => {
    const nl = chunk.indexOf('\n')
    const [title, lv, mins, group, keep] = chunk.slice(0, nl).split('|').map(x => x.trim())
    const blocks = chunk.slice(nl + 1).split(/^~/m).slice(1).map(b => {
      const [, k, arg, text] = b.match(/^(\w+)[ \t]*([^\n]*)\n?([\s\S]*)$/)
      const o = { k, arg: arg.trim(), text: text.replace(/\s+$/, '') }
      if (k === 'ex') { // small program: "lang|title", then text --- code --- result
        const [lang, ...ti] = o.arg.split('|'), [intro, code, res] = o.text.split(/^---$/m).map(x => x.replace(/^\n+|\s+$/g, ''))
        return { ...o, arg: ti.join('|'), lang, intro, out: res || '', ...(lang === 'python' ? splitNotes(code) : { text: code }) }
      }
      if (k === 'mine') { const [project, title] = o.arg.split(' | '), [intro, code] = o.text.split(/^---$/m).map(x => x.replace(/^\n+|\s+$/g, '')); return { ...o, arg: title, project, intro, code } }
      return k === 'code' && o.text.includes(' ## ') ? { ...o, ...splitNotes(o.text) } : o
    })
    const slug = keep || slugify((group ? group + ' ' : '') + title)
    return { id: `${prefix}/${slug}`, slug, title, level: LEVEL[lv] || '', mins: +mins || 0, group: group || '', blocks }
  })
}
/** Sections in reading order with stable ids: newer kinds don't change the ids of older sections, so bookmarks keep working. */
const NEW = ['fact', 'ex', 'mine']
export const withIds = bs => { let i = 0; const c = {}; return bs.map(b => [b, NEW.includes(b.k) ? b.k + (c[b.k] = (c[b.k] || 0) + 1) : b.k + i++]) }
export const block = (p, k) => p.blocks.find(b => b.k === k)
export const blockText = (p, k) => { const b = block(p, k); return b ? [b.arg, b.text].filter(Boolean).join('\n') : '' }
export const questions = p => p.blocks.filter(b => b.k === 'iq').flatMap(b => rows(b.text).map(pair)).map(([q, a]) => ({ q, a, page: p }))
export const quizOf = p => p.blocks.filter(b => b.k === 'quiz').flatMap(b => rows(b.text)).map((l, i) => {
  const x = l.split(' :: ').map(s => s.trim()); const why = x.pop(); const [q, ...opts] = x
  return { id: p.id + '#' + i, q, answer: opts[0], opts, why, page: p }
})
/** Same order every time for the same question, so options do not jump about. */
export function shuffle(a, seed) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  const next = () => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}
