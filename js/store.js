// Progreso guardado en el iPhone (localStorage). Instalada en la pantalla de inicio, Safari no lo borra.
const KEY = 'mafe.v1';
const BOX_DAYS = [0, 1, 2, 4, 8, 16, 32]; // repaso espaciado (cajas de Leitner)

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return today(new Date(y, m - 1, d + n)); };

const blank = () => ({
  version: 1,
  started: today(),
  settings: { accent: 'en-US', rate: 0.9 },
  items: {},        // id -> { box, due, seen, right, wrong, last }
  lessons: {},      // lessonId -> { done, best, date }
  days: {},         // fecha -> { minutes, sessions, right, wrong }
  current: null     // sesión en curso { lessonId, step }
});

let state;
function load() {
  try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { state = blank(); }
  return state;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin espacio o modo privado */ } }
export const get = () => state || load();

export function grade(id, correct) {
  const s = get(), it = s.items[id] || (s.items[id] = { box: 0, due: today(), seen: 0, right: 0, wrong: 0 });
  it.seen++; it.last = today();
  if (correct) { it.right++; it.box = Math.min(it.box + 1, BOX_DAYS.length - 1); }
  else { it.wrong++; it.box = 0; }
  it.due = addDays(today(), BOX_DAYS[it.box]);
  const d = day(); correct ? d.right++ : d.wrong++;
  save();
}

export function day(date = today()) {
  const s = get();
  return s.days[date] || (s.days[date] = { minutes: 0, sessions: 0, right: 0, wrong: 0 });
}

export function addMinutes(min) { day().minutes += min; save(); }

export function finishLesson(lessonId, score) {
  const s = get(), l = s.lessons[lessonId] || (s.lessons[lessonId] = { done: 0, best: 0 });
  l.done++; l.best = Math.max(l.best, score); l.date = today();
  day().sessions++; s.current = null; save();
}

export const dueItems = (ids) => ids.filter(id => { const it = get().items[id]; return it && it.due <= today(); });

export function streak() {
  const s = get(); let n = 0, d = today();
  if (!s.days[d]?.sessions) d = addDays(d, -1); // hoy aún no cuenta si no ha practicado
  while (s.days[d]?.sessions) { n++; d = addDays(d, -1); }
  return n;
}

export function difficult(limit = 12) {
  return Object.entries(get().items)
    .filter(([, it]) => it.wrong > 0)
    .sort((a, b) => (b[1].wrong - b[1].right / 2) - (a[1].wrong - a[1].right / 2))
    .slice(0, limit).map(([id]) => id);
}

export function totals() {
  const s = get(), days = Object.values(s.days);
  return {
    minutes: days.reduce((a, d) => a + d.minutes, 0),
    sessions: days.reduce((a, d) => a + d.sessions, 0),
    learned: Object.values(s.items).filter(i => i.box >= 2).length,
    seen: Object.keys(s.items).length
  };
}

// Copia de seguridad: texto que se puede guardar en Notas o enviar por WhatsApp
// Cuaderno de vocabulario: frases y palabras que ella guarda
export const notes = () => get().notebook || {};
export const isNoted = id => !!notes()[id];
export function toggleNote(p, src = '') {
  const s = get(), nb = s.notebook || (s.notebook = {});
  if (nb[p.id]) delete nb[p.id]; else nb[p.id] = { id: p.id, en: p.en, es: p.es || '', note: p.note || '', gap: p.gap || '', src, added: today() };
  save(); return !!nb[p.id];
}

// Tarjetas visuales: repaso a 1, 3 y 7 días (luego 14 y 30)
const VIS_DAYS = [0, 1, 3, 7, 14, 30];
export const vis = () => get().vis || {};
export function gradeVis(id, ok) {
  const s = get(), v = s.vis || (s.vis = {}), it = v[id] || (v[id] = { box: 0, due: today(), seen: 0 });
  it.seen++; it.box = ok ? Math.min(it.box + 1, VIS_DAYS.length - 1) : 0;
  it.due = addDays(today(), VIS_DAYS[it.box] || 1);
  const d = day(); ok ? d.right++ : d.wrong++;
  save();
}

export function setNoteDraw(id, img) { const n = notes()[id]; if (n) { n.draw = img; save(); } }

export const exportData = () => btoa(unescape(encodeURIComponent(JSON.stringify(get()))));
export function importData(text) {
  const data = JSON.parse(decodeURIComponent(escape(atob(text.trim()))));
  if (!data || data.version !== 1) throw new Error('El código no es una copia válida');
  state = { ...blank(), ...data }; save();
}
