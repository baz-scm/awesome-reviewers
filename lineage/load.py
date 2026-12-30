"""Read the reviewer corpus into unique discussions and lessons."""
import glob, json, os, re, yaml

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '_reviewers')

def load():
    lessons, disc = [], {}
    for f in sorted(glob.glob(os.path.join(ROOT, '*.md'))):
        t = open(f, encoding='utf8').read()
        end = t.index('\n---', 3)
        fm = yaml.safe_load(t[4:end])
        slug = os.path.basename(f)[:-3]
        li = len(lessons)
        lessons.append(dict(slug=slug, title=str(fm['title']), label=fm['label'], repo=fm['repository'],
                            stars=fm['repository_stars'], body=t[end + 4:].strip()))
        j = f[:-2] + 'json'
        if not os.path.exists(j):
            continue
        for x in json.load(open(j, encoding='utf8')):
            k = str(x['discussion_id'])
            if k in disc:
                disc[k]['lessons'].append(li)
                continue
            cs = sorted(x['discussion_comments'], key=lambda c: c['comment_created_at'])
            if not cs:
                continue
            hunk = max((c['commented_code'] or '' for c in cs), key=len)
            m = re.match(r'@@ -(\d+)(?:,\d+)? \+(\d+)', hunk)
            disc[k] = dict(id=k, pr=x['pr_number'], file=x['pr_file'] or '', at=x['created_at'],
                           repo=x['repo_full_name'], line=int(m.group(2)) if m else 0, hunk=hunk or x['commented_code'] or '',
                           comments=[(c['comment_author'] or 'ghost', c['comment_created_at'], c['comment_body'] or '', str(c['comment_id'])) for c in cs],
                           lessons=[li])
    return lessons, sorted(disc.values(), key=lambda d: (d['at'], d['id']))

def clean(s):
    s = re.sub(r'<!--.*?-->', ' ', s, flags=re.S)
    s = re.sub(r'<details>.*?</details>', ' ', s, flags=re.S)
    s = re.sub(r'!\[[^\]]*\]\([^)]*\)|https?://\S+|<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def text(d, lessons):
    l = lessons[d['lessons'][0]]
    human = ' '.join(clean(c[2])[:700] for c in d['comments'][:3])[:1100]
    code = ' '.join(x[1:].strip() for x in d['hunk'].split('\n')[-5:])[:260]
    return f"{l['title']}. {human} Code: {code}"
