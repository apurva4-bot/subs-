import { all, merge, whenChanged } from './store.js'
// When the site is opened from claude.ai it can also keep a private copy of progress in the page's
// database, so phone and laptop match. Anywhere else (localhost, Vercel) only localStorage is used.
let status = 'device'
const subs = new Set()
export const syncStatus = { sub: f => (subs.add(f), () => subs.delete(f)), get: () => status }
const setStatus = s => { status = s; subs.forEach(f => f()) }

export async function startSync() {
  try {
    if (!window.claude?.use) return
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')])
    const id = user && await user.id()
    if (!db || !id) return
    const part = k => (k.startsWith('note:') ? 'notes' : 'main')
    const docs = { main: db.doc(`data/users/${id}/main`), notes: db.doc(`data/users/${id}/notes`) }
    const timers = {}, ready = {}, busy = {}
    const mine = p => Object.fromEntries(Object.entries(all()).filter(([k]) => part(k) === p))
    const push = p => {
      if (!ready[p]) return
      clearTimeout(timers[p])
      timers[p] = setTimeout(async () => {
        if (busy[p]) return push(p)
        busy[p] = true
        try { await docs[p].set({ json: JSON.stringify(mine(p)) }); setStatus('synced') } catch { setStatus('device') }
        busy[p] = false
      }, 1200)
    }
    for (const p of ['main', 'notes']) docs[p].onSnapshot(snap => {
      if (snap.metadata?.fromCache) return
      let remote = {}
      try { remote = snap.exists ? JSON.parse(snap.data().json) : {} } catch { /* unreadable copy: keep ours */ }
      ready[p] = true
      setStatus('synced')
      const theirs = Object.fromEntries(Object.entries(remote).filter(([k]) => part(k) === p))
      merge(theirs)
      const ours = mine(p)
      if (Object.keys(ours).some(k => !theirs[k] || ours[k].t > theirs[k].t)) push(p)
    }, () => setStatus('device'))
    whenChanged(k => push(part(k)))
  } catch { setStatus('device') }
}
