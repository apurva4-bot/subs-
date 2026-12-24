"""Runs every Python example line by line and saves what really happened (src/traces.json).
Input on stdin: JSON list of {h, code}. Used by `npm run trace`."""
import sys, json, subprocess, re, os
MAX = 260
CHILD = r'''
import sys, io, json, types
from collections import deque
MAX = %d
code = sys.stdin.read(); lines = code.split("\n"); FN = "<ex>"
steps, tabs, idx, labels = [], [], {}, {}
def intern(o):
    k = json.dumps(o, ensure_ascii=False)
    if k not in idx: idx[k] = len(tabs); tabs.append(o)
    return idx[k]
def kind(o):
    d = getattr(o, "__dict__", None)
    if not isinstance(d, dict) or isinstance(o, (type, types.FunctionType, types.ModuleType)): return
    if {"left", "right"} <= d.keys() and "val" in d: return ("val", "left", "right")
    if {"l", "r"} <= d.keys() and "v" in d: return ("v", "l", "r")
def nxt(o):
    d = getattr(o, "__dict__", None)
    if isinstance(d, dict) and "next" in d and not isinstance(o, type): return "next"
def cut(s, n=80): return s if len(s) <= n else s[:n - 1] + "…"
def short(v, d=0):
    if kind(v): return "node " + str(getattr(v, kind(v)[0]))
    if nxt(v):
        out, seen = [], set()
        while v is not None and len(out) < 9:
            if id(v) in seen: out.append("…"); break
            seen.add(id(v)); dd = v.__dict__; out.append(str(next((dd[k] for k in ("val", "v", "data", "value") if k in dd), "?"))); v = v.next
        return " → ".join(out)
    if d > 3: return "…"
    if isinstance(v, (list, tuple, deque)):
        b = ", ".join(short(x, d + 1) for x in list(v)[:30])
        return "(" + b + ("," if len(v) == 1 else "") + ")" if isinstance(v, tuple) else "[" + b + "]"
    if type(v) is dict: return "{" + ", ".join(short(k, d + 1) + ": " + short(x, d + 1) for k, x in list(v.items())[:12]) + "}"
    if isinstance(v, (int, float, str, bytes, bool, complex, set, frozenset)) or v is None: return repr(v)
    if isinstance(v, dict): return type(v).__name__ + "(" + short(dict(v), d) + ")"
    if getattr(v, "__dict__", None) is not None and type(v).__module__ == "__main__": return type(v).__name__ + "(" + ", ".join(k + "=" + short(x, d + 1) for k, x in v.__dict__.items()) + ")"
    r = repr(v); return type(v).__name__ if " at 0x" in r else r
def hidden(k, v): return k.startswith("_") or isinstance(v, (type, types.FunctionType, types.ModuleType, types.BuiltinFunctionType, types.GeneratorType, types.MethodType)) or type(v).__name__ in ("_lru_cache_wrapper", "partial") or hasattr(v, "__next__")
def val(v):
    if isinstance(v, (list, deque)) and 0 < len(v) <= 14 and all(isinstance(x, (int, float, str)) or x is None or kind(x) for x in v): return [cut(short(x), 14) for x in v]
    return cut(short(v), 90)
def tree(o, ids, depth=0):
    k = kind(o)
    if not k or id(o) in ids or depth > 6: return None
    ids[id(o)] = len(ids)
    return [str(getattr(o, k[0])), tree(getattr(o, k[1]), ids, depth + 1), tree(getattr(o, k[2]), ids, depth + 1)]
buf = io.StringIO(); full = [False]
def snap(f, ret=None, isret=False):
    if len(steps) >= MAX: full[0] = True; return
    stack, g, nodes = [], f, []
    while g and g.f_code.co_filename == FN:
        if g.f_code.co_name != "<module>": stack.append(labels.get(id(g), g.f_code.co_name))
        nodes += [v for v in g.f_locals.values() if kind(v)]; g = g.f_back
    nodes += [v for k, v in f.f_globals.items() if kind(v)]
    loc = {k: v for k, v in f.f_locals.items() if not hidden(k, v)}
    best, bids = None, {}
    for n in nodes:
        ids = {}; t = tree(n, ids)
        if len(ids) > len(bids): best, bids = t, ids
    marks = {}
    for k, v in loc.items():
        if kind(v) and id(v) in bids: marks.setdefault(str(bids[id(v)]), []).append(k)
    vs = {k: val(v) for k, v in loc.items()}
    s = [f.f_lineno, intern(stack[::-1]), intern(vs), len(buf.getvalue())]
    if best and len(bids) > 1 or isret: s.append(intern([best, marks]) if best and len(bids) > 1 else 0)
    if isret: s.append(cut(short(ret), 70))
    steps.append(s)
def tr(f, ev, arg):
    if f.f_code.co_filename != FN: return None
    n = f.f_code.co_name
    if n.startswith("<") and n != "<module>": return None
    if ev == "call":
        if n != "<module>":
            if f.f_code.co_flags & 0x20: return None
            c = f.f_code; a = [cut(short(f.f_locals[x]), 22) for x in c.co_varnames[:c.co_argcount] if x in f.f_locals and x != "self"]
            labels[id(f)] = n + "(" + cut(", ".join(a), 40) + ")"
            f_loc = f.f_locals
            if "__module__" in f_loc: return None
        return tr
    if n not in ("<module>",) and (f.f_locals.get("__qualname__") or f.f_code.co_flags & 0x2 == 0): return tr
    if ev == "line":
        t = lines[f.f_lineno - 1].strip()
        if t.startswith(("def ", "class ", "import ", "from ", "@", '"""')): return tr
        snap(f)
    elif ev == "return" and n != "<module>" and (arg is not None or n in "".join(labels[id(f)])) and arg is not None: snap(f, arg, True)
    return tr
intern([])
out = sys.stdout; sys.stdout = buf; err = None
g = {"__name__": "__main__"}
co = compile(code, FN, "exec")
sys.setrecursionlimit(400)
def last(f): pass
try:
    sys.settrace(tr); exec(co, g)
except BaseException as e: err = type(e).__name__ + ": " + str(e)
sys.settrace(None); sys.stdout = out
print(json.dumps({"t": tabs, "s": steps, "o": buf.getvalue()[:3000], "e": err, "f": full[0]}, ensure_ascii=False, separators=(",", ":")))
''' % MAX
STD = {'collections','functools','itertools','math','copy','re','json','heapq','bisect','string','random','time','datetime','contextlib','dataclasses','abc','typing','statistics','sqlite3','logging','operator','enum'}
res, skipped = {}, 0
for x in json.load(sys.stdin):
    mods = set(re.findall(r'^\s*(?:from|import)\s+(\w+)', x['code'], re.M))
    if mods - STD or 'input(' in x['code'] or 'open(' in x['code'] or 'async ' in x['code']: skipped += 1; continue
    try: p = subprocess.run([sys.executable, '-c', CHILD], input=x['code'], capture_output=True, text=True, timeout=20, env={**os.environ, 'PYTHONHASHSEED': '0'})
    except subprocess.TimeoutExpired: skipped += 1; continue
    if p.returncode: skipped += 1; print(x['h'], p.stderr[-200:], file=sys.stderr); continue
    r = json.loads(p.stdout)
    if len(r['s']) < 4: skipped += 1; continue
    res[x['h']] = r
print(json.dumps(res, ensure_ascii=False, separators=(',', ':')))
print(len(res), 'traced,', skipped, 'skipped,', sum(r['f'] for r in res.values()), 'cut at', MAX, 'steps', file=sys.stderr)
