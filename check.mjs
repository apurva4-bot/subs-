// Content checks: structure, quizzes, figures, and the printed output of every Python example.
import fs from 'fs'; import { execFileSync } from 'child_process'
import { parse, quizOf, questions, rows, pair } from './src/lib/parse.js'
const figs = fs.readFileSync('src/components/Figures.jsx', 'utf8')
let bad = 0, n = 0, q = 0, ran = 0, iq=0; const say = m => { bad++; console.log(m) }
for (const f of fs.readdirSync('src/content')) {
  const ps = parse(fs.readFileSync('src/content/' + f, 'utf8'), f), seen = new Set(); n += ps.length
  for (const p of ps) {
    if (seen.has(p.slug)) say(f + ' duplicate ' + p.slug); seen.add(p.slug)
    const has = k => p.blocks.some(b => b.k === k)
    if (!has('def')) p.id.startsWith('questions.txt') || say(p.id + ' no def')
    if (!p.title.startsWith('Practice: ') && /^(python|java|sql|web|ai|nlp|dsa|os|node|data|stats|dl|cv|cloud|oop|ds|nosql|ir|git|rm|dm|adl|ml|lib|skill)/.test(f)) for (const k of ['iq', 'mis', 'rev', 'quiz','world']) if (!has(k)) say(p.id + ' missing ' + k)
    iq += questions(p).length
    for (const x of questions(p)) if (!x.a) say(p.id + ' no answer: ' + x.q)
    for (const x of quizOf(p)) { q++; if (x.opts.length < 3 || new Set(x.opts).size !== x.opts.length || !x.why) say(p.id + ' bad quiz ' + x.q) }
    for (const b of p.blocks) {
      if (b.k === 'fig' && !new RegExp('\\b' + b.arg + ':').test(figs)) say(p.id + ' no figure ' + b.arg)
      if (b.k === 'table') { const w = rows(b.text).filter(r => r.includes('|')).map(r => r.split('|').length); if (new Set(w).size > 1) { say(p.id + ' uneven table: ' + b.arg + ' ' + w) } }
      if (b.k === 'dia') { const ty = b.arg.split(' ')[0], R = rows(b.text); if (!['chain', 'loop', 'split', 'versus', 'nest', 'fit', 'fig', 'map', 'uml'].includes(ty)) say(p.id + ' diagram type ' + ty); if (ty === 'versus' && R.some(l => l.split('|').length !== 2)) say(p.id + ' versus'); if (['chain', 'loop', 'split', 'map'].includes(ty) && R.some((l, i) => !l.includes(' :: ') && !l.startsWith('# ') && !(ty === 'split' && !i))) say(p.id + ' dia row: ' + R.find((l, i) => !l.includes(' :: ') && !l.startsWith('# ') && !(ty === 'split' && !i))); if (ty === 'uml' && R.some(l => l.split('|').length !== 3)) say(p.id + ' uml') }
      if (['how', 'flow'].includes(b.k) && rows(b.text).length < 2) say(p.id + ' short flow')
    }
    const run = c => { try { return execFileSync('python3', ['-'], { input: c, cwd: '/tmp', encoding: 'utf8', timeout: 90000, stdio: ['pipe', 'pipe', 'pipe'] }).trimEnd() } catch (e) { return 'ERR ' + e.stderr.slice(-300) } }
    const norm = s => s.split('\n').map(l => l.trimEnd()).join('\n').trim()
    const at = p.blocks.findIndex((b, i) => b.k === 'code' && p.blocks[i + 1]?.k === 'out'), code = at < 0 ? p.blocks.find(b => b.k === 'code') : p.blocks[at], out = at < 0 ? p.blocks.find(b => b.k === 'out') : p.blocks[at + 1]
    if (code && out && (code.arg || 'python') === 'python') { ran++; const r = run(code.text); if (norm(r) !== norm(out.text)) say(p.id + ' OUTPUT\n--got\n' + r + '\n--want\n' + out.text) }
    if (code && out && code.arg === 'js') { ran++; let r; try { const f = /^import |^(const .*= )?await /m.test(code.text) ? '/tmp/chk.mjs' : '/tmp/chk.cjs'; fs.writeFileSync(f, code.text); r = execFileSync('node', [f], { encoding: 'utf8', timeout: 20000, stdio: ['pipe', 'pipe', 'pipe'] }) } catch (e) { r = 'ERR ' + e.stderr.slice(-300) } if (norm(r) !== norm(out.text)) say(p.id + ' JS OUTPUT\n--got\n' + r + '\n--want\n' + out.text) }
    p.blocks.forEach((b, i) => { if (b.k === 'code' && b !== code && p.blocks[i + 1]?.k === 'out' && (b.arg || 'python') === 'python') { ran++; const r = run(b.text); if (norm(r) !== norm(p.blocks[i + 1].text)) say(p.id + ' OUTPUT ' + r) } })
    for (const b of p.blocks) {
      if (b.k === 'ex' && b.lang === 'python' && !/seed|sleep|not run here/.test(b.text)) { ran++; const r = run(b.text); if (norm(r) !== norm(b.out)) say(p.id + ' EX ' + b.arg + ' got ' + r) }
      if (b.k === 'guess') { ran++; const [c, a] = b.text.split(/^---$/m); const r = run(c); if (norm(r) !== norm(a)) say(b.arg + ' OUTPUT got ' + r) }
      if (b.k === 'prob') { ran++; const r = run(b.text.split(/^---$/m)[2]); console.log('  ', b.arg, '=>', r.replace(/\n/g, ' ; ')) }
    }
  }
}
const figSrc = fs.readFileSync('src/components/Figures.jsx', 'utf8'), qb = parse(fs.readFileSync('src/content/questions.txt', 'utf8'), 'q')
for (const q of qb) { for (const k of ['say', 'dia', 'easy', 'iq']) if (!q.blocks.some(b => b.k === k)) say('question without ' + k + ': ' + q.title); const d = q.blocks.find(b => b.k === 'dia'), [ty, fg] = (d?.arg || '').split(' '); if (!['chain', 'loop', 'split', 'versus', 'nest', 'fit', 'fig', 'map', 'uml'].includes(ty) || (ty === 'fig' && !new RegExp('\\b' + fg + ':').test(figSrc))) say('diagram ' + q.title); if (ty === 'versus' && d.text.split('\n').some(l => l.split('|').length !== 2)) say('versus ' + q.title); for (const b of q.blocks.filter(b => b.k === 'iq')) for (const l of b.text.split('\n')) if (!l.includes(' :: ')) say('follow-up ' + l) }
if (new Set(qb.map(q => q.id)).size !== qb.length) say('duplicate question id')
console.log({ bank: qb.length, pages: n, quiz: q, questions: iq, ran, problems: bad })
