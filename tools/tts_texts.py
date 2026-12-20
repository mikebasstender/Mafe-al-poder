import json,glob,re
R=''
def norm(t): return re.sub(r'\s+',' ',t.strip())
phr,other=set(),set()
for f in glob.glob(R+'content/units/[uw]*.json'):
    u=json.load(open(f))
    for l in u['lessons']:
        for p in l['phrases']: phr.add(norm(p['en']))
        d=l.get('dialogue')
        if d:
            for ln in d['lines']:
                other.add(norm(ln['en']))
                for c in ln.get('choices',[]): other.add(norm(c['en']))
        tp=l.get('tip')
        if tp:
            for e in tp.get('examples',[]): other.add(norm(e['en']))
    for p in (u.get('chapter') or {}).get('paragraphs', []): other.add(norm(p['en']))
c=json.load(open(R+'content/course.json'))
for sp in c.get('specials',[]):
    for p in sp['phrases']: phr.add(norm(p['en']))
    d=sp.get('dialogue')
    if d:
        for ln in d['lines']:
            other.add(norm(ln['en']))
            for ch in ln.get('choices',[]): other.add(norm(ch['en']))
t=json.load(open(R+'content/teacher.json'))
for a in t['assignments']:
    for p in a.get('phrases',[]): phr.add(norm(p['en']))
    for h in a.get('hint',[]): other.add(norm(h))
for g in json.load(open(R+'content/songs.json')):
    for v in g['vocab']+g['expressions']: other.add(norm(v['en']))
vz=json.load(open(R+'content/visual.json'))
for w in vz['words']: phr.add(norm(w['en'])); other.add(norm(w['ex']))
for sc in vz['scenes']: other.add(norm(sc['title']))
other-=phr
