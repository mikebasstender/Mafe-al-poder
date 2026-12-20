"""Uso: python3 content-src/build.py  -> escribe content/units/uN.json y activa las unidades en course.json"""
import json, importlib.util, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
course = json.loads((root / 'content/course.json').read_text())
for f in sorted((root / 'content-src').glob('u*.py')):
    spec = importlib.util.spec_from_file_location(f.stem, f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    for u in m.UNITS:
        (root / f"content/units/{u['id']}.json").write_text(json.dumps(u, ensure_ascii=False, indent=1))
        course['units'].setdefault(u['id'], {"week": 0, "title": u['title']})
        course['units'][u['id']]['file'] = f"content/units/{u['id']}.json"
        print('ok', u['id'], len(u['lessons']), 'lecciones', sum(len(l['phrases']) for l in u['lessons']), 'frases')
(root / 'content/course.json').write_text(json.dumps(course, ensure_ascii=False, indent=1))
