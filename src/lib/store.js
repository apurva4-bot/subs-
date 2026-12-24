import { useSyncExternalStore } from 'react'
// Everything the learner does is one flat map: key -> { v: value, t: time saved }.
// Keys: done:<page> hard:<page> bm:<page>[#section] note:<page> quiz:<page> day:<date> seen:<page> solved:<id> pref:<name>
const KEY = 'subs-v1'
let kv = {}
try { kv = JSON.parse(localStorage.getItem(KEY)) || {} } catch { /* storage blocked: progress lasts for this visit */ }
const subs = new Set()
let onLocal = () => {}
const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(kv)) } catch { /* same */ } subs.forEach(f => f()) }

export const all = () => kv
export const get = k => kv[k]?.v
export function set(k, v) { kv = { ...kv, [k]: { v, t: Date.now() } }; emit(); onLocal(k) }
export const toggle = k => set(k, !get(k))
export const whenChanged = f => { onLocal = f }
/** Merge a copy from another device; the newest save of each key wins. Returns true if we hold newer keys. */
export function merge(remote) {
  let changed = false, ahead = false
  const next = { ...kv }
  for (const [k, r] of Object.entries(remote || {})) if (r && typeof r.t === 'number' && (!next[k] || r.t > next[k].t)) { next[k] = r; changed = true }
  for (const k in next) if (!remote?.[k] || next[k].t > remote[k].t) ahead = true
  if (changed) { kv = next; emit() }
  return ahead
}
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), all)

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return today(d) }
/** Count one piece of study for today (feeds the streak and the activity chart). */
export const logStudy = () => set('day:' + today(), (get('day:' + today()) || 0) + 1)
export function streak(s) {
  let n = 0, i = s['day:' + today()]?.v ? 0 : 1
  while (s['day:' + daysAgo(i)]?.v) { n++; i++ }
  return n
}
export function saveQuiz(id, score, total) {
  const old = get('quiz:' + id)
  set('quiz:' + id, { last: score, total, best: Math.max(score, old && old.total === total ? old.best : 0), tries: (old?.tries || 0) + 1 })
  logStudy()
}
export const keys = (s, p) => Object.keys(s).filter(k => k.startsWith(p) && s[k].v).sort((a, b) => s[b].t - s[a].t).map(k => k.slice(p.length))
