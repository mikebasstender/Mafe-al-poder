"""Uso: python3 content-src/build.py  -> escribe content/units/uN.json y activa las unidades en course.json"""
import json, importlib.util, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
course = json.loads((root / 'content/course.json').read_text())
_sp = importlib.util.spec_from_file_location('story', root / 'content-src/story.py'); story = importlib.util.module_from_spec(_sp)
import sys; sys.path.insert(0, str(root / 'content-src')); _sp.loader.exec_module(story)
# u1 y u2 se escribieron a mano en JSON: solo se les cambia el capítulo
for uid in ('u1', 'u2'):
    f = root / f'content/units/{uid}.json'; u = json.loads(f.read_text()); u['chapter'] = story.C[uid]
    f.write_text(json.dumps(u, ensure_ascii=False, indent=1))
for f in sorted((root / 'content-src').glob('[uw]*.py')):
    spec = importlib.util.spec_from_file_location(f.stem, f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    for u in m.UNITS:
        if u['id'] in story.C: u['chapter'] = story.C[u['id']]
        (root / f"content/units/{u['id']}.json").write_text(json.dumps(u, ensure_ascii=False, indent=1))
        course['units'].setdefault(u['id'], {"week": 0, "title": u['title']})['title'] = u['title']
        course['units'][u['id']]['file'] = f"content/units/{u['id']}.json"
        print('ok', u['id'], len(u['lessons']), 'lecciones', sum(len(l['phrases']) for l in u['lessons']), 'frases')
# Unidades semanales 'wNN': semana NN, se ubican en la etapa cuyo rango la contiene
for uid, meta in course['units'].items():
    if uid.startswith('w') and meta.get('file'):
        meta['week'] = int(uid[1:])
        for st in course['stages']:
            a, b = map(int, st['weeks'].split('-'))
            if a <= meta['week'] <= b and uid not in st['units']: st['units'].append(uid)
for st in course['stages']: st['units'].sort(key=lambda u: course['units'][u]['week'])
(root / 'content/course.json').write_text(json.dumps(course, ensure_ascii=False, indent=1))
# Revisión: la palabra del ejercicio de completar debe estar en la frase
import re
for f in sorted((root / 'content/units').glob('[uw]*.json')):
    for l in json.loads(f.read_text())['lessons']:
        for p in l['phrases']:
            g = p.get('gap')
            if g and not re.search(r'\b' + re.escape(g) + r'\b', p['en']): print('AVISO gap', f.name, p['en'], g)
