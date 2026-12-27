import D from '../debug.json'
export const BUGS = D.bugs, GUIDED = D.guided
export const same = (a, b) => a.replaceAll('"', "'") === b.replaceAll('"', "'")

// Runs the learner's Python in a separate worker, so an endless loop can be stopped without freezing the page.
const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/'
const PY = `
import json, traceback
def _run(pre, code, t):
    g = {}
    try:
        exec(pre, g); exec(compile(code, '<you>', 'exec'), g)
        return g['_show'](eval('solve(' + t + ')', g))
    except BaseException as e:
        n = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == '<you>']
        if isinstance(e, SyntaxError): n = [e.lineno]
        return '!' + type(e).__name__ + ': ' + str(e).split(' (')[0] + (f' (line {n[-1]})' if n else '')
`
const SRC = `let py; const ready = (async () => { importScripts('${BASE}pyodide.js'); py = await loadPyodide({ indexURL: '${BASE}' }); py.runPython(${JSON.stringify(PY)}); postMessage({ ready: true }) })().catch(e => postMessage({ fail: String(e) }));
onmessage = async e => { await ready; const f = py.globals.get('_run'); postMessage({ out: f(...e.data) }) }`
let worker, loading
function start() {
  return loading ||= new Promise((ok, no) => {
    const fail = () => { worker?.terminate(); worker = loading = null; no(new Error('no python')) }, late = setTimeout(fail, 90000)
    try { worker = new Worker(URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }))) } catch { clearTimeout(late); return fail() }
    worker.onerror = () => { clearTimeout(late); fail() }
    worker.onmessage = e => { clearTimeout(late); e.data.ready ? ok() : fail() }
  })
}
/** One result for each test: the value as text, or "!what went wrong". */
export async function runTests(code, tests) {
  await start()
  const out = []
  for (const [t] of tests) {
    const r = await new Promise(ok => { const stop = setTimeout(() => { worker.terminate(); worker = loading = null; ok(null) }, 4000); worker.onmessage = e => { clearTimeout(stop); ok(e.data.out) }; worker.postMessage([D.pre + D.show, code, t]) })
    out.push(r ?? '!Never stops')
    if (r === null) { while (out.length < tests.length) out.push('!Not run, because the code never stopped'); break }
  }
  return out
}
