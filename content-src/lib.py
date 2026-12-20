"""Formato compacto para escribir unidades. build.py lo convierte a content/units/uN.json."""
import re

def _slug(s):
    return '-'.join(re.findall(r"[a-z0-9]+", s.lower())[:4])

def P(en, es, note, gap=None):
    d = {"en": en, "es": es, "note": note}
    if gap: d["gap"] = gap
    return d

def T(title, body, examples=()):
    return {"title": title, "body": list(body), "examples": [{"en": e, "es": s} for e, s in examples]}

def D(title, setting, lines):
    out = []
    for ln in lines:
        if len(ln) == 3:
            out.append({"who": ln[0], "en": ln[1], "es": ln[2]})
        else:
            who, en, es, why, bad, badwhy = ln
            out.append({"who": who, "en": en, "es": es, "choices": [
                {"en": en, "ok": True, "why": why}, {"en": bad, "ok": False, "why": badwhy}]})
    return {"title": title, "setting": setting, "lines": out}

def L(title, phrases, tip=None, dialogue=None, minutes=20):
    return {"title": title, "minutes": minutes, "phrases": phrases, "tip": tip, "dialogue": dialogue}

def CH(kicker, title, paragraphs, questions):
    return {"kicker": kicker, "title": title,
            "paragraphs": [{"en": e, "es": s} for e, s in paragraphs],
            "questions": [{"q": q, "options": o, "answer": a} for q, o, a in questions]}

def unit(uid, title, chapter, lessons):
    seen = set()
    for i, l in enumerate(lessons, 1):
        l["id"] = f"{uid}l{i}"
        for p in l["phrases"]:
            pid = f"{uid}-{_slug(p['en'])}"
            while pid in seen: pid += "x"
            seen.add(pid); p["id"] = pid
        if not l["tip"]: del l["tip"]
        if not l["dialogue"]: del l["dialogue"]
    return {"id": uid, "title": title, "chapter": chapter, "lessons": lessons}
