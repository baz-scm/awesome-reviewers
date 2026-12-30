"""Assign each discussion to primitives: lexical evidence plus embedding similarity."""
import re, numpy as np
from ontology import FAMILIES
from load import clean

PRIMS = [dict(id=p[0], name=p[1], definition=p[2], rx=re.compile(p[3], re.I),
              cx=re.compile(p[4], re.M) if p[4] else None, fam=i)
         for i, f in enumerate(FAMILIES) for p in f[3]]

def lexical(disc, lessons):
    n = len(disc)
    M = np.zeros((n, len(PRIMS)), 'f4')
    for i, d in enumerate(disc):
        first = clean(re.sub(r'```.*?```', ' ', d['comments'][0][2], flags=re.S))[:1200]
        rest = clean(' '.join(c[2] for c in d['comments'][1:4]))[:1200]
        ti = ' . '.join(lessons[l]['title'] for l in d['lessons'])
        code = '\n'.join(x[1:] for x in d['hunk'].split('\n')[-6:])[-500:]
        sug = ' '.join(re.findall(r'```.*?```', d['comments'][0][2], flags=re.S))[:500]
        for j, p in enumerate(PRIMS):
            s = 1.0 * min(3, len(p['rx'].findall(first))) ** .5 + .4 * min(3, len(p['rx'].findall(rest))) ** .5
            s += 1.1 * bool(p['rx'].search(ti))
            if p['cx']:
                s += .3 * bool(p['cx'].search(code)) + .35 * bool(p['cx'].search(sug))
            M[i, j] = s
    idf = np.log(n / (1 + (M > .7).sum(0)))
    return M * (.45 + idf / idf.max() * .75)

def z(S):
    S = S - S.mean(0)
    S = S / S.std(0)
    return (S - S.mean(1, keepdims=True)) / S.std(1, keepdims=True)

def classify(emb, proto, lex):
    sem = z(emb @ proto.T)
    score = sem + 1.15 * lex
    for _ in range(2):
        top = score.argmax(1)
        cent = np.zeros_like(proto)
        for j in range(len(PRIMS)):
            ix = np.where((top == j) & (lex[:, j] > .3))[0]
            ix = ix[np.argsort(-score[ix, j])[:120]]
            c = emb[ix].mean(0) if len(ix) else proto[j]
            cent[j] = .5 * proto[j] + .5 * c / np.linalg.norm(c)
        cent /= np.linalg.norm(cent, axis=1, keepdims=True)
        sem = z(emb @ cent.T)
        score = sem + 1.15 * lex
    return score, sem
