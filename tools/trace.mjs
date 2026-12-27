// Collects every Python example from the notes and records how it runs.
import fs from 'fs'; import { execFileSync } from 'child_process'; import { parse, codesOf, hash } from '../src/lib/parse.js'; import { demos } from '../src/lib/demo.js'
const all = fs.readdirSync('src/content').flatMap(f => parse(fs.readFileSync('src/content/' + f, 'utf8'), f).flatMap(codesOf)).filter(c => c.lang === 'python')
// the debugging round: the broken and the fixed program, each with the first test that shows the mistake
for (const c of demos(JSON.parse(fs.readFileSync('src/debug.json', 'utf8')))) all.push({ h: hash(c), text: c })
const seen = new Map(all.map(c => [c.h, { h: c.h, code: c.text }]))
fs.writeFileSync('src/traces.json', execFileSync('python3', ['tools/trace.py'], { input: JSON.stringify([...seen.values()]), stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 1e9 }))
console.log((fs.statSync('src/traces.json').size / 1024).toFixed(0) + ' KB')
