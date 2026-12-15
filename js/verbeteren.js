/* =====================================================================
   AUTOMATISCH VERBETEREN (Python, draait in de browser via Pyodide)
   Hier hoef je normaal niets aan te veranderen. De tests per opdracht
   staan in vragen.js. Een nieuw soort test voeg je onderaan toe in
   de functie toets_... en in de tabel SOORTEN.
   ===================================================================== */
window.VERBETER_PY = String.raw`
import sys, io, ast, json, re, tokenize

# ---------- programma uitvoeren met vaste invoer ----------
def run(code, inputs):
    it = iter(inputs); con = []; outbuf = io.StringIO(); prompts = []
    def inp(prompt=""):
        prompt = str(prompt)
        try:
            v = next(it)
        except StopIteration:
            con.append(("p", prompt))
            raise EOFError("de gebruiker typte niets meer in. Zet meer antwoorden in het vak Invoer.")
        con.append(("p", prompt)); con.append(("t", v + "\n")); prompts.append(prompt)
        return v
    class W:
        def write(self, s):
            con.append(("o", s)); outbuf.write(s); return len(s)
        def flush(self): pass
    g = {"__name__": "__main__", "input": inp}
    old = sys.stdout; sys.stdout = W(); err = None
    try:
        exec(compile(code, "programma.py", "exec"), g)
    except SyntaxError as e:
        err = 'File "programma.py", line %s\n%s: %s' % (e.lineno, type(e).__name__, e.msg)
    except BaseException as e:
        tb = e.__traceback__; ln = "?"
        while tb:
            if tb.tb_frame.f_code.co_filename == "programma.py": ln = tb.tb_lineno
            tb = tb.tb_next
        err = 'Traceback (most recent call last):\n  File "programma.py", line %s\n%s: %s' % (ln, type(e).__name__, e)
    finally:
        sys.stdout = old
    return {"con": con, "out": outbuf.getvalue(), "prompts": prompts, "err": err}

def run_json(code, inputs):
    return json.dumps(run(code, inputs))

# ---------- hulpfuncties ----------
def parse(code):
    try: return ast.parse(code)
    except Exception: return None

def is_call(n, name):
    return isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == name

def input_assigns(tree):
    res = []
    if not tree: return res
    for n in ast.walk(tree):
        if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
            v = n.value
            if isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id in ("int", "float", "str") and v.args and is_call(v.args[0], "input"): v = v.args[0]
            if not is_call(v, "input"): continue
            pr = None
            if v.args and isinstance(v.args[0], ast.Constant) and isinstance(v.args[0].value, str): pr = v.args[0].value
            res.append((n.targets[0].id, pr))
    return res

def top_prints(tree):
    return [s.value for s in tree.body if isinstance(s, ast.Expr) and is_call(s.value, "print")] if tree else []

def kind(c):
    if len(c.args) > 1: return "komma"
    if len(c.args) == 1 and isinstance(c.args[0], ast.JoinedStr): return "fstring"
    if len(c.args) == 1 and isinstance(c.args[0], ast.BinOp) and isinstance(c.args[0].op, ast.Add): return "plus"
    return "ander"

def lines(s):
    return [l.rstrip() for l in s.rstrip("\n").split("\n")] if s.strip() else []

def comments(code):
    out = []
    try:
        for t in tokenize.generate_tokens(io.StringIO(code).readline):
            if t.type == tokenize.COMMENT: out.append(t.string)
    except Exception:
        out = [l[l.index("#"):] for l in code.split("\n") if "#" in l]
    return out

def half(x):
    return round(x * 2) / 2

def kreeg(r):
    o = " | ".join(lines(r["out"])) or "niets"
    if r["err"]: o += " · Fout: " + r["err"].split("\n")[-1]
    return o

BAD = {"x","y","a","b","c","v","i","n","s","t","var","variabele"}

# ---------- soorten tests ----------
# Elke functie krijgt (code, boom, test) en geeft (behaalde punten, opmerking).

def toets_input(code, tree, t):
    # aantal: hoeveel input()-variabelen nodig; betekenisvol: geen namen als x of a; metVraag: vraag niet leeg
    n = t.get("aantal", 1); ia = input_assigns(tree); seen = set(); good = 0
    for v, p in ia:
        if v in seen: continue
        if t.get("betekenisvol") and (v.lower() in BAD or len(v) < 3): continue
        if t.get("metVraag") and not (p and p.strip()): continue
        seen.add(v); good += 1
    got = half(t["punten"] * min(good, n) / n)
    note = ""
    if not ia: note = "Geen variabele = input(...) gevonden."
    elif got < t["punten"] and t.get("betekenisvol"): note = "Kies een naam die zegt wat erin zit, bv. voornaam."
    return got, note

def toets_vraag(code, tree, t):
    n = t.get("aantal", 1)
    good = len([p for v, p in input_assigns(tree) if p and p.endswith(" ") and len(p.strip()) >= 5])
    got = half(t["punten"] * min(good, n) / n)
    return got, "" if got == t["punten"] else "De vraag ontbreekt of eindigt niet op een spatie."

def toets_gebruikt(code, tree, t):
    wat = t["wat"]
    if wat == "fstring": ok = tree is not None and any(isinstance(x, ast.JoinedStr) for x in ast.walk(tree))
    else: ok = any(kind(c) == wat for c in top_prints(tree))
    return (t["punten"] if ok else 0), ""

def toets_uitvoer(code, tree, t):
    r = run(code, t["invoer"]); exp = t["verwacht"]
    ok = lines(r["out"]) == exp and not r["err"]
    if ok and t.get("met"): ok = any(kind(c) == t["met"] for c in top_prints(tree))
    note = "" if ok else "Getest met " + ", ".join(t["invoer"]) + ". Verwacht: " + " | ".join(exp) + " · Kreeg: " + kreeg(r)
    return (t["punten"] if ok else 0), note

def toets_regels(code, tree, t):
    r = run(code, t["invoer"]); o = lines(r["out"]); want = t["regels"]
    found = len([w for w in want if w in o])
    got = half(t["punten"] * found / len(want))
    return got, "" if got == t["punten"] else "Verwacht de regel(s): " + " en ".join(want)

def toets_rand(code, tree, t):
    r = run(code, t["invoer"]); o = lines(r["out"]); ch = t.get("teken", "*")
    rand = lambda s: len(s.strip()) >= 5 and set(s.strip()) == {ch}
    ok = len(o) >= 2 and rand(o[0]) and rand(o[-1])
    return (t["punten"] if ok else 0), ""

def toets_woorden(code, tree, t):
    r = run(code, t["invoer"]); o = lines(r["out"]); txt = "\n".join(o)
    ok = len(o) >= t.get("minRegels", 1) and all(w in txt for w in t["invoer"]) and not r["err"]
    return (t["punten"] if ok else 0), "" if ok else "Getest met " + ", ".join(t["invoer"]) + "."

def toets_netjes(code, tree, t):
    r = run(code, t["invoer"]); o = lines(r["out"]); txt = "\n".join(o)
    ok = len(o) >= t.get("minRegels", 1) and not r["err"] and "  " not in txt and all(
        re.search(r"(?<![A-Za-z])" + re.escape(w) + r"(?![A-Za-z])", txt) for w in t["invoer"])
    return (t["punten"] if ok else 0), "" if ok else "Een antwoord plakt aan een woord of er staan dubbele spaties."

def toets_printzin(code, tree, t):
    ps = top_prints(tree); r = run(code, t["invoer"]); outs = lines(r["out"])
    idx = [i for i, c in enumerate(ps) if kind(c) == t["wat"]]
    if not idx: return 0, "Deze manier ontbreekt."
    paired = len(ps) == len(outs) and not r["err"]
    if paired and any(outs[i] == t["verwacht"] for i in idx): return t["punten"], ""
    return half(t["punten"] / 2), "Getest met " + " en ".join(t["invoer"]) + ". Kreeg: " + (outs[idx[0]] if paired else "geen uitvoer") + " (kijk naar spaties en leestekens)"

def toets_commentaar(code, tree, t):
    cm = " ".join(comments(code)).lower()
    if not cm.strip(): return 0, "Geen commentaarregel gevonden."
    if any(re.search(w, cm) for w in t.get("woorden", [])): return t["punten"], "Je leerkracht leest je uitleg nog na."
    return half(t["punten"] / 2), "Er staat uitleg, maar de verwachte woorden ontbreken. Je leerkracht leest je uitleg na."

def toets_regex(code, tree, t):
    src = code.replace("'", '"')
    ok = any(re.search(p, src) for p in t["patronen"])
    if not ok and t.get("ofUitvoer"):
        u = t["ofUitvoer"]; r = run(code, u["invoer"]); ok = lines(r["out"]) == u["verwacht"] and not r["err"]
    return (t["punten"] if ok else 0), ""

def toets_info(code, tree, t):
    r = run(code, t["invoer"])
    if lines(r["out"]) == t["verwacht"] and not r["err"]: return None
    return 0, "Uitvoer: " + kreeg(r)

SOORTEN = {
    "input": toets_input, "vraag": toets_vraag, "gebruikt": toets_gebruikt, "uitvoer": toets_uitvoer,
    "regels": toets_regels, "rand": toets_rand, "woorden": toets_woorden, "netjes": toets_netjes,
    "printzin": toets_printzin, "commentaar": toets_commentaar, "regex": toets_regex, "info": toets_info,
}

# ---------- één opdracht en de hele toets ----------
def grade(code, tests):
    tree = parse(code); res = []
    for t in tests:
        f = SOORTEN.get(t.get("soort"))
        if not f:
            res.append({"nr": t.get("nr", ""), "label": t.get("label", ""), "max": t.get("punten", 0), "got": 0, "note": "Onbekend soort test: " + str(t.get("soort"))}); continue
        try:
            out = f(code, tree, t)
        except Exception as e:
            out = (0, "Verbeteren mislukt: " + str(e))
        if out is None: continue
        res.append({"nr": t.get("nr", ""), "label": t.get("label", ""), "max": t.get("punten", 0), "got": out[0], "note": out[1]})
    return res

def check_one(code, tests_json):
    return sum(c["got"] for c in grade(code, json.loads(tests_json)))

def grade_all(items_json):
    out = []
    for it in json.loads(items_json):
        code = it["code"]
        if not code.strip():
            crit = [{"nr": t.get("nr", ""), "label": t.get("label", ""), "max": t.get("punten", 0), "got": 0, "note": "Niet gemaakt."} for t in it["tests"] if t.get("punten", 0)]
            out.append({"id": it["id"], "crit": crit, "empty": True}); continue
        out.append({"id": it["id"], "crit": grade(code, it["tests"]), "empty": False})
    return json.dumps(out)
`;
