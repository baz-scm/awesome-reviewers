"""Build the Lineage data files. usage: build.py MODEL_DIR EMB.npy OUT_DIR [LEX.npy]"""
import collections as C, datetime as dt, json, math, os, re, sys
import numpy as np
from embed import Model
from load import load
from ontology import FAMILIES, LINKS
from classify import PRIMS, classify, lexical

MODEL, EMB, OUT = sys.argv[1:4]
LEX = sys.argv[4] if len(sys.argv) > 4 else None

GROUPS = ['JS and TS', 'Rust', 'Go', 'Python', 'Ruby, PHP, functional', 'JVM, .NET, Swift', 'C family', 'Config and prose']
LANGS = [
 ('TypeScript', 0, 'ts tsx mts cts'), ('JavaScript', 0, 'js jsx mjs cjs gjs gts hbs coffee'), ('Vue and Svelte', 0, 'vue svelte astro'),
 ('Rust', 1, 'rs'), ('Go', 2, 'go mod tmpl templ'), ('Python', 3, 'py pyi ipynb pyx'),
 ('Ruby', 4, 'rb erb haml rake gemspec'), ('PHP', 4, 'php'), ('Lua', 4, 'lua'), ('Clojure', 4, 'clj cljs cljc'), ('OCaml', 4, 'ml mli'),
 ('Java', 5, 'java'), ('Kotlin', 5, 'kt kts'), ('Scala', 5, 'scala'), ('C#', 5, 'cs'), ('Swift', 5, 'swift'), ('Dart', 5, 'dart'), ('Groovy', 5, 'groovy gradle'),
 ('C++', 6, 'cpp cc hpp c++ cxx hh mm ipp inl hxx'), ('C', 6, 'c h m'), ('Zig', 6, 'zig'), ('V', 6, 'v vv'), ('CUDA and shaders', 6, 'cu cuh glsl metal wgsl cl hlsl comp'),
 ('Markdown', 7, 'md mdx rst adoc txt mdoc mdc'), ('YAML', 7, 'yml yaml'), ('JSON', 7, 'json jsonc json5 jsonl'), ('TOML', 7, 'toml'), ('Shell', 7, 'sh bash zsh ps1 fish bats'),
 ('SQL', 7, 'sql prisma'), ('HTML and CSS', 7, 'html css scss less svg'), ('Infrastructure', 7, 'tf bicep hcl nix'), ('Protobuf', 7, 'proto'), ('Build files', 7, 'cmake bzl mk bazel'), ('Other formats', 7, ''),
]
EXT = {e: i for i, l in enumerate(LANGS) for e in l[2].split()}
BASE = {'dockerfile': 30, 'makefile': 32, 'cmakelists.txt': 32, 'build': 32, 'gemfile': 6, 'rakefile': 6, 'jenkinsfile': 17}
BOT = re.compile(r'\[bot\]$|^copilot|-bot$|^qwen-code-ci|^gemini-code-assist|^coderabbit|^github-advanced|^codecov|^greptile|^cursor$|bugbot', re.I)

SECRET = re.compile(r'AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|sk-[A-Za-z0-9_-]*[A-Z0-9][A-Za-z0-9_-]{30,}|xox[bap]-[0-9A-Za-z-]{20,}|AIza[0-9A-Za-z_-]{35}|sk_live_\w{16,}|hf_[A-Za-z0-9]{30,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}(?:\.[A-Za-z0-9_-]*)?|(?<=PRIVATE KEY-----)[\sA-Za-z0-9+/=]{60,}|\b[A-Za-z0-9._%+-]+@(?:gmail|outlook|hotmail|yahoo|proton)[a-z]*\.(?:com|me)\b')

def mask(s):
    return SECRET.sub('[masked]', s)

def lang(path):
    b = path.rsplit('/', 1)[-1].lower()
    if b in BASE or b.startswith('dockerfile'):
        return BASE.get(b, 30)
    return EXT.get(b.rsplit('.', 1)[-1] if '.' in b else '', len(LANGS) - 1)

def intern(xs):
    ix = {}
    return ix, [ix.setdefault(x, len(ix)) for x in xs]

def dump(name, rows):
    with open(os.path.join(OUT, name), 'w', encoding='utf8') as f:
        f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n')

def day(s):
    return dt.date.fromisoformat(s[:10]).toordinal() - dt.date(2011, 1, 1).toordinal()

def tail(hunk):
    lines = hunk.split('\n')
    m = re.match(r'@@ -\d+(?:,\d+)? \+(\d+)', lines[0])
    n = int(m.group(1)) if m else 0
    if m:
        lines = lines[1:]
    keep, size = [], 0
    for l in reversed(lines[-26:]):
        size += len(l)
        if size > 2600 and keep:
            break
        keep.append(l[:400])
    skipped = lines[:len(lines) - len(keep)]
    return (n + sum(not l.startswith('-') for l in skipped) if m else 0), '\n'.join(reversed(keep))

def body(s):
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S).replace('\r', '').strip()
    return s[:3200] + (' …' if len(s) > 3200 else '')

os.makedirs(os.path.join(OUT, 't'), exist_ok=True)
lessons, disc = load()
E = np.load(EMB)
lex = np.load(LEX) if LEX else lexical(disc, lessons)
proto = Model(MODEL)([p['name'] + '. ' + p['definition'] for p in PRIMS])
score, sem = classify(E, proto, lex)
n, np_ = len(disc), len(PRIMS)

order = np.argsort(-score, axis=1)
top = order[:, 0]
near = [[int(j) for r, j in enumerate(order[i, :5]) if r == 0 or (score[i, j] > 1.9 and score[i, j] > .45 * score[i, top[i]])] for i in range(n)]
lg = np.array([lang(d['file']) for d in disc])
repo_ix, repo_of = intern([d['repo'] for d in disc])
file_ix, file_of = intern([(repo_of[i], d['file']) for i, d in enumerate(disc)])
repo_np = np.array(repo_of)

nb = []
for a in range(0, n, 2000):
    S = E[a:a + 2000] @ E.T
    for k in range(S.shape[0]):
        i = a + k
        s = S[k]
        s[repo_np == repo_of[i]] = -1
        c = np.argpartition(-s, 60)[:60]
        c = c[np.argsort(-s[c])]
        out, seen = [], set()
        foreign = [j for j in c if lg[j] != lg[i]][:2]
        for j in list(foreign) + list(c):
            if len(out) == 6:
                break
            if repo_of[j] in seen or j in out:
                continue
            seen.add(repo_of[j]); out.append(int(j))
        nb.append(sorted(out, key=lambda j: -s[j]))

# angles: every primitive gets a wedge, every language a slice of it
R0, R1 = 500., 1000.
days = np.array([day(d['at']) for d in disc])
rank = np.argsort(np.argsort(days, kind='stable')) / n
span = (days - days.min()) / (days.max() - days.min())
F = .72 * rank + .28 * span
r = np.sqrt(R0**2 + F * (R1**2 - R0**2))
cnt = np.bincount(top, minlength=np_)
gap, fgap = .0035, .02
w = cnt**.82 + 12
free = 2 * math.pi - gap * np_ - fgap * len(FAMILIES)
w = w / w.sum() * free
ang = np.zeros(n)
wedges, at, slices = [], -math.pi / 2, []
for p in range(np_):
    if p and PRIMS[p]['fam'] != PRIMS[p - 1]['fam']:
        at += fgap
    a0 = at
    ls = C.Counter(lg[top == p].tolist())
    lw = {l: c**.85 + .6 for l, c in ls.items()}
    tot = sum(lw.values()) or 1
    x = at
    for l in sorted(lw):
        d = lw[l] / tot * w[p]
        ix = np.where((top == p) & (lg == l))[0]
        ix = ix[np.argsort(days[ix], kind='stable')]
        q = (np.arange(len(ix)) * .6180339887 + .5) % 1
        ang[ix] = x + d * (.06 + .88 * q)
        slices.append([p, int(l), round(x, 5), round(x + d, 5), len(ix), int(days[ix[0]])])
        x += d
    at += w[p] + gap
    wedges.append([round(a0, 5), round(a0 + w[p], 5)])
X, Y = r * np.cos(ang), r * np.sin(ang)
years = []
for y in range(2011, 2028):
    d0 = dt.date(y, 1, 1).toordinal() - dt.date(2011, 1, 1).toordinal()
    k = np.searchsorted(np.sort(days), d0) / n
    f = .72 * k + .28 * min(1, max(0, (d0 - days.min()) / (days.max() - days.min())))
    years.append([y, d0, round(float(math.sqrt(R0**2 + f * (R1**2 - R0**2))), 2)])

# links: a claim stays only when discussions touch both ends
member = np.zeros((n, np_), bool)
for i, ps in enumerate(near):
    member[i, ps] = True
co = member.T.astype('f4') @ member.astype('f4')
tot = member.sum(0)
pid = {p['id']: i for i, p in enumerate(PRIMS)}
def witnesses(a, b, k=8):
    ix = np.where(member[:, a] & member[:, b])[0]
    v = np.minimum(score[ix, a], score[ix, b]) + .5 * np.minimum(lex[ix, a], lex[ix, b])
    out, seen = [], C.Counter()
    for j in ix[np.argsort(-v)]:
        if seen[repo_of[j]] < 1:
            seen[repo_of[j]] += 1; out.append(int(j))
        if len(out) == k: break
    return out
links, dropped = [], []
have = set()
for a, b, kind, why in LINKS:
    i, j = pid[a], pid[b]
    have.add(frozenset((i, j)))
    if co[i, j] < 2:
        dropped.append((a, b)); continue
    links.append([i, j, kind, why, int(co[i, j]), witnesses(i, j)])
lift = co * n / np.maximum(1, np.outer(tot, tot))
found = sorted(((float(lift[i, j]) * math.log(co[i, j]), i, j) for i in range(np_) for j in range(i + 1, np_)
                if frozenset((i, j)) not in have and co[i, j] >= 25), reverse=True)[:90]
for _, i, j in found:
    links.append([i, j, 'found', '', int(co[i, j]), witnesses(i, j)])

people_ix, pp = {}, []
for d in disc:
    seen = []
    for c in d['comments']:
        k = people_ix.setdefault(c[0], len(people_ix))
        if k not in seen: seen.append(k)
    pp.append(seen)

# shards follow the map, so flying over a region loads its neighbours together
SH = 300
key = np.lexsort((r, lg, top))
shard = np.zeros(n, int)
for s in range(0, n, SH):
    ix = key[s:s + SH]
    shard[ix] = s // SH
    rows = []
    for i in ix:
        d = disc[i]
        start, code = tail(d['hunk'])
        rows.append([int(i), start, mask(code), [[people_ix[c[0]], day(c[1]), mask(body(c[2])), c[3]] for c in d['comments'][:14]]])
    dump(f't/{s // SH}.json', rows)

dump('discussions.json', [[disc[i]['id'], disc[i]['pr'], file_of[i], int(days[i]), int(lg[i]), near[i], nb[i], disc[i]['lessons'], pp[i],
     len(disc[i]['comments']), int(shard[i]), round(float(X[i]), 2), round(float(Y[i]), 2), disc[i]['line']] for i in range(n)])
dump('files.json', [list(k) for k in file_ix])
alias = {}
for d in disc:
    l = lessons[d['lessons'][0]]
    alias.setdefault(d['repo'], (l['stars'], l['repo'].split('#')[0]))
dump('repos.json', [[k, alias[k][0], '' if alias[k][1].lower() == k.lower() else alias[k][1]] for k in repo_ix])
dump('people.json', [[k, 1 if BOT.search(k) else 0] for k in people_ix])
used = C.Counter(l for d in disc for l in d['lessons'])
dump('lessons.json', [[l['slug'], l['title'], re.sub(r'\s+', ' ', re.split(r'\n```|\n\n', mask(l['body']))[0])[:420]] if used[i] else 0 for i, l in enumerate(lessons)])
dump('links.json', links)
dump('slices.json', slices)
prims = [[p['id'], p['name'], p['definition'], p['fam'], *wedges[i], int(cnt[i]), int(tot[i])] for i, p in enumerate(PRIMS)]
json.dump(dict(groups=GROUPS, langs=[[l[0], l[1], int((lg == i).sum())] for i, l in enumerate(LANGS)], families=[f[:3] for f in FAMILIES],
               years=years, prims=prims, r0=R0, r1=R1, last=int(days.max())), open(os.path.join(OUT, 'meta.json'), 'w'), ensure_ascii=False)

par = list(range(n + np_ + len(LANGS)))
def find(x):
    while par[x] != x:
        par[x] = par[par[x]]; x = par[x]
    return x
for i in range(n):
    for j in nb[i]: par[find(i)] = find(j)
comp = C.Counter(find(i) for i in range(n))
print('discussions', n, 'repos', len(repo_ix), 'files', len(file_ix), 'people', len(people_ix), 'comments', sum(len(d['comments']) for d in disc))
print('links kept', len(LINKS) - len(dropped), 'found', len(found), 'dropped', dropped)
print('memberships', int(member.sum()), 'multi', int((member.sum(1) > 1).sum()), 'cross-repo links', sum(map(len, nb)), 'cross-language', sum(lg[i] != lg[j] for i in range(n) for j in nb[i]))
print('similarity-only largest component', comp.most_common(1)[0][1], 'of', n)
