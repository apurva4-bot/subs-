"""Builds src/debug.json from src/debug/*.txt and proves it: the broken code must fail a test, the
fixed code must pass all of them, and each wrong option must fail. Java is compiled and run too."""
import re, ast, json, subprocess, sys, os, tempfile
from concurrent.futures import ThreadPoolExecutor
PRE = '''class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next
class Tree:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None
def chain(a):
    head = None
    for x in reversed(a):
        head = Node(x, head)
    return head
def tree(a):
    nodes = [None if x is None else Tree(x) for x in a]
    rest = iter(nodes[1:])
    for n in nodes:
        if n:
            n.left, n.right = next(rest, None), next(rest, None)
    return nodes[0]
'''
SHOW = '''
def _show(v):
    if type(v).__name__ == 'Node':
        out = []
        while v and len(out) < 20: out.append(v.val); v = v.next
        return repr(out)
    return repr(v.val if type(v).__name__ == 'Tree' else v)
'''
def split(t):
    k = r'@@(.*?)\|\|\|(.*?)@@'
    bug, fix = re.sub(k, lambda m: m[1], t, flags=re.S), re.sub(k, lambda m: m[2], t, flags=re.S)
    lines = []
    for m in re.finditer(k, t, re.S):  # line numbers of the mistake in the broken code
        before = re.sub(k, lambda x: x[1], t[:m.start()], flags=re.S); a = before.count('\n') + 1
        lines.append(list(range(a, a + m[1].count('\n') + 1)))
    return bug, re.sub(r'\n\n(?=    }\n    return true)', '\n', fix), lines
def run_py(code, tests):
    prog = 'import sys, json, threading, traceback\nPRE, CODE, SHOW, T = json.load(sys.stdin)\n' + '''
out = []
for t in T:
    g = {}
    try:
        exec(PRE + SHOW, g); exec(compile(CODE, '<you>', 'exec'), g); out.append(g['_show'](eval('solve(' + t + ')', g)))
    except BaseException as e:
        n = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == '<you>']
        out.append('!' + type(e).__name__ + ': ' + str(e).split(' (')[0] + (f' (line {n[-1]})' if n else ''))
print(json.dumps(out))'''
    res = []
    for t in tests:
        try: res += json.loads(subprocess.run([sys.executable, '-c', prog], input=json.dumps([PRE, code, SHOW, [t]]), capture_output=True, text=True, timeout=4).stdout)
        except subprocess.TimeoutExpired: res.append('!Never stops')
    return res
def jl(n):
    if isinstance(n, ast.Call): return n.func.id + '(new Integer[]{' + ', '.join(jl(x) for x in n.args[0].elts) + '})'
    if isinstance(n, ast.List):
        e = n.elts; ty = 'int[][]' if e and isinstance(e[0], ast.List) else 'String[]' if e and isinstance(getattr(e[0], 'value', 0), str) else 'int[]'
        return f'new {ty}{{' + ', '.join(jl(x) for x in e) + '}'
    if isinstance(n, ast.UnaryOp): return '-' + jl(n.operand)
    v = n.value
    return 'null' if v is None else str(v).lower() if isinstance(v, bool) else json.dumps(v) if isinstance(v, str) else str(v)
JAVA = '''import java.util.*; import java.util.concurrent.*;
class Node { int val; Node next; Node(int v, Node n) { val = v; next = n; } }
class Tree { int val; Tree left, right; Tree(int v) { val = v; } }
class Solution {
//CODE
}
public class Main {
  static Node chain(Integer[] a) { Node h = null; for (int i = a.length - 1; i >= 0; i--) h = new Node(a[i], h); return h; }
  static Tree tree(Integer[] a) { Tree[] t = new Tree[a.length]; for (int i = 0; i < a.length; i++) t[i] = a[i] == null ? null : new Tree(a[i]); int k = 1; for (Tree n : t) if (n != null) { if (k < a.length) n.left = t[k++]; if (k < a.length) n.right = t[k++]; } return t[0]; }
  static String show(Object v) {
    if (v == null) return "None"; if (v instanceof Boolean) return (Boolean) v ? "True" : "False"; if (v instanceof String) return "'" + v + "'";
    if (v instanceof int[]) return Arrays.toString((int[]) v); if (v instanceof int[][]) return Arrays.deepToString((int[][]) v);
    if (v instanceof Node) { List<Integer> o = new ArrayList<>(); Node n = (Node) v; while (n != null && o.size() < 20) { o.add(n.val); n = n.next; } return o.toString(); }
    return v.toString(); }
  static void t(Callable<Object> c) { String[] r = {"!Never stops"}; Thread th = new Thread(null, () -> { try { r[0] = show(c.call()); } catch (Throwable e) { int ln = 0; for (StackTraceElement s : e.getStackTrace()) if (s.getClassName().equals("Solution")) { ln = s.getLineNumber() - 5 + 1; break; } r[0] = "!" + e.getClass().getSimpleName() + (e instanceof StackOverflowError || e.getMessage() == null || e instanceof NullPointerException ? "" : ": " + e.getMessage()) + (ln > 0 ? " (line " + ln + ")" : ""); } }, "t", 1 << 20); th.setDaemon(true); th.start(); try { th.join(1500); } catch (InterruptedException e) {} System.out.println(r[0]); }
  public static void main(String[] a) {
//CALLS
    System.exit(0);
  }
}'''
def run_java(code, tests):
    d = tempfile.mkdtemp(); calls = ''.join(f"    t(() -> Solution.solve({', '.join(jl(x) for x in ast.parse('f(' + t + ')').body[0].value.args)}));\n" for t in tests)
    open(d + '/Main.java', 'w').write(JAVA.replace('//CODE', code, 1).replace('//CALLS', calls, 1))
    env = {k: v for k, v in os.environ.items() if k not in ('JAVA_TOOL_OPTIONS', '_JAVA_OPTIONS')}
    p = subprocess.run(['javac', '-Xlint:none', 'Main.java'], cwd=d, capture_output=True, text=True, env=env)
    if p.returncode:
        errs = re.findall(r'Main\.java:(\d+): error: (.*)', p.stderr); assert errs, p.stderr
        return ['!Does not compile: ' + '; '.join(f'line {int(n) - 4}: {m}' for n, m in errs if 0 < int(n) - 4 <= code.count('\n') + 1)] * len(tests)
    r = subprocess.run(['java', '-Xss1m', 'Main'], cwd=d, capture_output=True, text=True, env=env).stdout.strip('\n').split('\n'); assert len(r) == len(tests), r
    return r
def load(f):
    for p in re.split(r'(?m)^(?==== )', open(f, encoding='utf8').read()):
        if not p.strip(): continue
        head, body = p.split('\n', 1); c = dict(zip(('id', 'title', 'level', 'kind'), [x.strip() for x in head[4:].split('|')]), steps=[], wrong=[]); parts = re.split(r'(?m)^~(\w+) ?', body)[1:]
        for k, v in zip(parts[::2], parts[1::2]):
            v = v.rstrip('\n') if k in ('py', 'java', 'wrong') else v.strip(); v = v.lstrip('\n')
            if k == 'step':
                h, *o = v.split('\n'); n, q = h.split(' | ', 1); c['steps'].append({'n': n, 'q': q, 'o': [[x[0] == '+', *x[2:].split(' :: ', 1)] for x in o]})
                assert [x[0] for x in o].count('+') == 1 and all(len(x) == 3 for x in c['steps'][-1]['o']), h
            elif k == 'wrong': 
                cur = []
                for l in v.split('\n'):
                    if ' :: ' in l: a, b = l.split(' :: ', 1); c['wrong'].append(['\n'.join(cur + [a]), b]); cur = []
                    else: cur.append(l)
            elif k == 'tests': c['tests'] = [[x.strip() for x in l.split('==>')] for l in v.split('\n')]
            elif k == 'pre': c['pre'] = True
            elif k in ('py', 'java'): c['raw_' + k] = v
            else: c[k] = v
        yield c
bad = []
def build(c):
    T = [t for t, _ in c['tests']]; want = [w for _, w in c['tests']]
    for lang, run in (('py', run_py), ('java', run_java)):
        raw = c.pop('raw_' + lang, None)
        if not raw: continue
        bug, fix, lines = split(raw); got, ok = run(bug, T), run(fix, T); norm = lambda x: x.replace('"', "'")
        if [norm(x) for x in ok] != [norm(x) for x in want]: bad.append(f"{c['id']} {lang} FIX {ok} want {want}")
        if [norm(x) for x in got] == [norm(x) for x in want]: bad.append(f"{c['id']} {lang} the bug passes")
        c[lang] = {'bug': bug, 'fix': fix, 'lines': lines, 'got': got}
        if lang == 'java' and c['wrong']:
            m = re.search(r'@@(.*?)\|\|\|(.*?)@@', raw, re.S); c['right'] = m[2]
            for w, why in c['wrong']:
                r = run(re.sub(r'@@(.*?)\|\|\|(.*?)@@', lambda _: w, raw, flags=re.S), T); print(c['id'], '|', w.strip().replace('\n', ' '), '=>', r)
                if [norm(x) for x in r] == [norm(x) for x in want]: bad.append(f"{c['id']} wrong option passes: {w}")
    return c
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as ex: B, G = (list(ex.map(build, load(f'src/debug/{f}.txt'))) for f in ('bugs', 'guided'))
    json.dump({'pre': PRE, 'show': SHOW, 'bugs': B, 'guided': G}, open('src/debug.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    for c in B + G:
        for l in ('py', 'java'):
            if l in c: print(c['id'], l, c[l]['lines'], c[l]['got'])
    print(len(B), 'bugs,', len(G), 'guided,', os.path.getsize('src/debug.json') // 1024, 'KB'); print('PROBLEMS', *bad, sep='\n'); sys.exit(bool(bad))
