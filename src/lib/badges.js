import { SUBJECTS, CHAPTERS, QUESTIONS, subject, doneCount } from './data.js'
import { today, daysAgo } from './store.js'
// Leagues, badges and daily missions. Everything is worked out from the saved progress, so old work counts too.

const n = (s, p) => Object.keys(s).filter(k => k.startsWith(p) && s[k].v)
export const LEAGUES = [['Bronze', 0, '#b0703c', '#f3d3b5'], ['Silver', 150, '#6f7b8c', '#dfe5ec'], ['Gold', 400, '#a87800', '#ffe48a'], ['Sapphire', 900, '#2358b8', '#c4dbff'], ['Emerald', 1800, '#0f7a55', '#b5f0d6'], ['Ruby', 3200, '#b01f45', '#ffc6d3'], ['Diamond', 5000, '#5a3fc0', '#dcd3ff']]
export const POINTS = [['Finish a chapter', 10], ['Solve a practice problem', 5], ['Remember a program', 4], ['Fix a bug or finish an AI task', 5], ['Get a question ready', 3], ['Each right quiz answer', 2], ['Each day that you study', 5], ['All three missions of a day', 15]]
export function points(s) {
  const quiz = n(s, 'quiz:').reduce((t, k) => t + (s[k].v.best || 0), 0)
  return n(s, 'done:').length * 10 + n(s, 'solved:').length * 5 + n(s, 'code:').filter(k => s[k].v.lv >= 1).length * 4
    + [...n(s, 'qb:'), ...n(s, 'cv:')].filter(k => s[k].v === 2).length * 3 + [...n(s, 'bug:'), ...n(s, 'guide:')].length * 5 + quiz * 2 + n(s, 'day:').length * 5 + n(s, 'star:').length * 15
}
export function league(p) {
  const i = LEAGUES.findLastIndex(l => p >= l[1]), next = LEAGUES[i + 1]
  return { i, name: LEAGUES[i][0], next: next?.[0], need: next ? next[1] - p : 0, part: next ? (p - LEAGUES[i][1]) / (next[1] - LEAGUES[i][1]) * 100 : 100 }
}
export function bestStreak(s) {
  let best = 0, run = 0, last = null
  for (const d of n(s, 'day:').map(k => k.slice(4)).sort()) {
    const [y, m, x] = d.split('-').map(Number), t = Date.UTC(y, m - 1, x) / 864e5
    run = last !== null && t - last === 1 ? run + 1 : 1; last = t; best = Math.max(best, run)
  }
  return best
}
const chapters = (id, goal) => s => [doneCount(s, subject(id).pages), goal || subject(id).pages.length]
const count = (p, goal, f = () => true) => s => [n(s, p).filter(k => f(s[k].v)).length, goal]
/** [id, name, what to do, icon, colour class, state => [now, goal]] */
export const GROUPS = [
  ['Every day', [
    ['s1', 'First flame', 'Study on 1 day', 'Flame', 'java', s => [bestStreak(s), 1]], ['s3', 'Three in a row', 'Study 3 days in a row', 'Flame', 'java', s => [bestStreak(s), 3]],
    ['s7', 'One full week', 'Study 7 days in a row', 'CalendarCheck', 'java', s => [bestStreak(s), 7]], ['s15', 'Half a month', 'Study 15 days in a row', 'CalendarHeart', 'hr', s => [bestStreak(s), 15]],
    ['s30', 'Unstoppable', 'Study 30 days in a row', 'Rocket', 'hr', s => [bestStreak(s), 30]], ['m1', 'Perfect day', 'Finish all three missions once', 'Star', 'nlp', count('star:', 1)], ['m10', 'Ten perfect days', 'Finish all missions on 10 days', 'Stars', 'nlp', count('star:', 10)] ]],
  ['Python and coding round', [
    ['py10', 'Python walker', 'Finish 10 Python chapters', 'Footprints', 'python', chapters('python', 10)], ['pyall', 'Python master', 'Finish every Python chapter', 'Crown', 'python', chapters('python')],
    ['ds10', 'Structure builder', 'Finish 10 DSA chapters', 'Blocks', 'dsa', chapters('dsa', 10)], ['dsall', 'DSA master', 'Finish every DSA chapter', 'Crown', 'dsa', chapters('dsa')],
    ['p10', 'Problem solver', 'Solve 10 problems', 'Puzzle', 'sql', count('solved:', 10)], ['p50', 'Fifty solved', 'Solve 50 problems', 'Trophy', 'sql', count('solved:', 50)], ['p150', 'Drive ready', 'Solve 150 problems', 'Medal', 'sql', count('solved:', 150)],
    ['c25', 'Good memory', 'Remember 25 programs', 'Brain', 'ai', count('code:', 25, v => v.lv >= 1)], ['c100', 'Code in the head', 'Remember 100 programs', 'BrainCircuit', 'ai', count('code:', 100, v => v.lv >= 1)],
    ['bug5', 'Bug hunter', 'Fix 5 broken programs', 'Bug', 'hr', count('bug:', 5)], ['bug20', 'Bug master', 'Fix 20 broken programs', 'BugOff', 'hr', count('bug:', 20)], ['ai4', 'AI co-pilot', 'Finish 4 AI-assisted problems', 'Bot', 'ai', count('guide:', 4)] ]],
  ['Subjects', [
    ['sqlall', 'Query queen', 'Finish every SQL chapter', 'Database', 'sql', chapters('sql')], ['oopall', 'Object thinker', 'Finish every OOP chapter', 'Boxes', 'oop', chapters('oop')], ['gitall', 'Git hero', 'Finish every Git & GitHub chapter', 'GitBranch', 'git', chapters('git')],
    ['mlall', 'I speak ML', 'Finish every ML algorithm', 'Shapes', 'ml', chapters('ml')], ['adlall', 'Semester 7 ready', 'Finish every Advanced Deep Learning chapter', 'Grid3x3', 'adl', chapters('adl')], ['dmall', 'Gold digger', 'Finish every Data Mining chapter', 'Pickaxe', 'dm', chapters('dm')], ['rmall', 'Young researcher', 'Finish every Research Methodology chapter', 'Microscope', 'rm', chapters('rm')],
    ['dlall', 'Deep diver', 'Finish every Deep Learning chapter', 'Waypoints', 'dl', chapters('dl')], ['ch100', 'A hundred chapters', 'Finish 100 chapters', 'Library', 'web', s => [doneCount(s, CHAPTERS), 100]], ['wide', 'Curious mind', 'Finish a chapter in every subject', 'Compass', 'web', s => [SUBJECTS.filter(b => doneCount(s, b.pages)).length, SUBJECTS.length]] ]],
  ['Interview', [
    ['q5', 'Sharp', 'Get 5 quizzes fully right', 'Target', 'web', count('quiz:', 5, v => v.best === v.total)], ['q40', 'Sniper', 'Get 40 quizzes fully right', 'Crosshair', 'web', count('quiz:', 40, v => v.best === v.total)],
    ['a20', 'Good answers', 'Get 20 bank questions ready', 'MessageCircle', 'java', count('qb:', 20, v => v === 2)], ['aall', 'Never speechless', 'Get every bank question ready', 'Mic', 'java', s => [QUESTIONS.filter(q => s['qb:' + q.id]?.v === 2).length, QUESTIONS.length]] ]],
]
export const BADGES = GROUPS.flatMap(g => g[1])
export const earned = s => BADGES.filter(b => { const [a, g] = b[5](s); return a >= g }).map(b => b[0])

/** Three small jobs for today. They change every day and always point to something unfinished. */
const PROBLEMS = CHAPTERS.filter(p => ['python', 'dsa', 'sql'].includes(p.subject)).flatMap(p => p.blocks.filter(b => b.k === 'prob').map(b => ({ page: p, name: b.arg })))
const seed = [...today()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const pick = a => a[seed % a.length]
export function missions(s, next) {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0)
  const now = p => n(s, p).filter(k => s[k].t >= +t0), open = PROBLEMS.filter(x => !s['solved:' + x.page.id + '#' + x.name]?.v), ask = QUESTIONS.filter(q => s['qb:' + q.id]?.v !== 2)
  const pr = pick(open.length ? open.slice(0, 40) : PROBLEMS), q = pick(ask.length ? ask : QUESTIONS)
  return [
    { name: 'Learn', text: next?.title || 'Repeat any chapter', to: next ? '/' + next.id : '/my-learning', hint: 'Finish one chapter', done: now('done:').length > 0 },
    { name: 'Code', text: pr.name, to: '/' + pr.page.id, hint: `Solve one problem, for example this one in ${pr.page.title}`, done: now('solved:').length + now('code:').length > 0 },
    { name: 'Speak', text: q.title, to: '/' + q.id, hint: 'Say one answer aloud and mark it as ready', done: [...now('qb:'), ...now('cv:')].some(k => s[k].v === 2) },
  ]
}
/** Monday to Sunday of this week. */
export function week(s) {
  const d = (new Date().getDay() + 6) % 7
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => { const day = i <= d ? daysAgo(d - i) : null; return { l, now: i === d, on: !!day && !!s['day:' + day]?.v, star: !!day && !!s['star:' + day]?.v } })
}
