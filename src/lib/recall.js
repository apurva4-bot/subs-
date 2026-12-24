import { shuffle } from './parse.js'
const flat = l => l.trim().replace(/\s+/g, ' ')
/** Long programs are practised in parts of up to 12 lines, cut where a new function or block starts. */
export function parts(text) {
  const ls = text.split('\n').filter(l => l.trim()), out = []; let cur = []
  if (ls.length <= 14) return [ls]
  for (const l of ls) {
    const top = /^\S/.test(l) && !/^[})\]]/.test(l)
    if (cur.length >= 12 || (top && cur.length >= 5)) { out.push(cur); cur = [] }
    cur.push(l)
  }
  if (cur.length < 3 && out.length) out[out.length - 1].push(...cur); else out.push(cur)
  return out
}
const FIND = {
  python: [/^\s*return (.+)$/, /^\s*(?:while|if|elif) (.+?):/, / in (.+?):\s*$/, /^[^=(]*[^=!<>] [+\-*/]?=\s(?!=)(.+)$/],
  sql: [/\b(LEFT JOIN|INNER JOIN|JOIN|GROUP BY|HAVING|WHERE|ORDER BY|PARTITION BY|PRIMARY KEY|REFERENCES|COUNT\([^)]*\)|AVG\([^)]*\)|SUM\([^)]*\)|DISTINCT|NOT NULL|UNIQUE|LIMIT|DENSE_RANK\(\)|EXISTS|DEFAULT|COMMIT|ROLLBACK)/],
  code: [/^\s*return ([^;]+);?$/, /\b(?:while|if) ?\((.+?)\)(?: [\w{].*)?$/, /[^=!<>]=\s(?!=|>)([^;]+);?$/, /\bfor ?\((.+)\)/],
}
const SWAP = [[/ - 1\b/, ' + 1'], [/ \+ 1\b/, ' - 1'], [/<=/, '<'], [/>=/, '>'], [/ < /, ' <= '], [/ > /, ' >= '], [/ == /, ' != '], [/ and /, ' or '], [/ && /, ' || '], [/^(?!.*\bhi\b)(.*)\blo\b/, '$1hi'], [/^(?!.*\blo\b)(.*)\bhi\b/, '$1lo'], [/^(?!.*\bright\b)(.*)\bleft\b/, '$1right'], [/^(?!.*\bleft\b)(.*)\bright\b/, '$1left'], [/^(?!.*\bj\b)(.*)\bi\b/, '$1j'], [/^(?!.*\bi\b)(.*)\bj\b/, '$1i'], [/\bTrue\b/, 'False'], [/\bFalse\b/, 'True'], [/\btrue\b/, 'false'], [/\bfalse\b/, 'true'], [/ \/\/ /, ' / '], [/\bNone\b/, '0'], [/\[\]/, '{}'], [/\{\}/, '[]'], [/^0$/, '1'], [/^-?1$/, '0'], [/, 0$/, ', 1'], [/ \+ /, ' - '], [/\bmax\b/, 'min'], [/\bmin\b/, 'max']]
const SQL = ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY', 'JOIN', 'LEFT JOIN', 'DISTINCT', 'NOT NULL', 'UNIQUE', 'LIMIT', 'COUNT(*)', 'PRIMARY KEY', 'REFERENCES']
const LITERAL = /^[[({]*\s*["'\d-][^A-Za-z(]*["'\]]|^\[?[("]|; |^\{ \w+ |^["']/, SKIP = new Set(['import', 'from', 'print', 'console', 'const', 'class', 'public', 'static', 'void', 'function'])
const even = t => ['()', '[]', '{}'].every(([a, b]) => t.split(a).length === t.split(b).length)
/** Hides up to six important pieces. Each gap gets the right piece and look-alikes such as mid - 1 and mid + 1. */
export function gaps(lines, lang, seed) {
  const rules = FIND[lang] || FIND.code, found = []
  lines.forEach((l, i) => {
    if (/^\s*(#|\/\/|--)/.test(l)) return
    const src = l.replace(/\s+(#|\/\/|--) .*$/, '')
    for (const r of rules) { const m = src.match(r); if (m && m[1].length <= 44 && !LITERAL.test(m[1]) && even(m[1]) && /\w|\[\]|\{\}/.test(m[1])) { found.push({ i, a: src.lastIndexOf(m[1]), t: m[1] }); break } }
  })
  if (found.length < 2) lines.forEach((l, i) => { if (found.some(f => f.i === i)) return; const ws = [...l.matchAll(/[A-Za-z][\w-]{2,}/g)].filter(w => !SKIP.has(w[0])); if (ws.length) { const m = ws[Math.floor(ws.length / 2)]; found.push({ i, a: m.index, t: m[0] }) } })
  const words = [...new Set((lines.join('\n').match(/[A-Za-z][\w.]{2,}/g) || []).filter(w => !SKIP.has(w)))].concat(['value', 'result', 'None'])
  const keep = shuffle(found, seed).slice(0, Math.min(6, Math.max(2, Math.ceil(lines.length * .55)))).sort((x, y) => x.i - y.i)
  return keep.map((g, n) => {
    const wrong = [...SWAP.filter(([r]) => r.test(g.t)).map(([r, to]) => g.t.replace(r, to)), ...shuffle(lang === 'sql' ? SQL : found.map(f => f.t), seed + n), ...shuffle(words, seed + n + 'w')].filter((x, k, a) => x !== g.t && a.indexOf(x) === k).slice(0, 3)
    return { ...g, opts: shuffle([g.t, ...wrong], seed + g.t + n) }
  })
}
/** Lines of the original that are missing from what was typed, in order (spaces ignored). */
export function compare(want, got) {
  const a = want.map(flat), b = got.split('\n').filter(l => l.trim()).map(flat), L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  const eq = (x, y) => x.replace(/\s/g, '').replace(/"/g, "'") === y.replace(/\s/g, '').replace(/"/g, "'")
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = eq(a[i], b[j]) ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1])
  const ok = new Set(); let i = 0, j = 0
  while (i < a.length && j < b.length) if (eq(a[i], b[j])) { ok.add(i); i++; j++ } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++
  return ok
}
