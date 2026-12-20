import * as store from './store.js';
import { runSession, esc, noteBtn } from './engine.js';
import { speak, canRecord, startRecording, stopRecording, playBlob, englishVoices, setVoice, usesHuman } from './speech.js';
import { heroStation } from './art.js';

const $ = s => document.querySelector(s);
const view = $('#view'), app = $('#app');
let course, units = {}, bank = {}, songs = [], teacher = { assignments: [], challenges: {} };

// ---------- Datos ----------
async function loadCourse() {
  course = await (await fetch('content/course.json', { cache: 'no-cache' })).json();
  const ids = course.stages.flatMap(s => s.units).filter(u => course.units[u]?.file);
  await Promise.all(ids.map(async id => {
    try { units[id] = await (await fetch(course.units[id].file, { cache: 'no-cache' })).json(); } catch { /* unidad aún no publicada */ }
  }));
  try { teacher = await (await fetch('content/teacher.json', { cache: 'no-cache' })).json(); } catch { /* sin tareas */ }
  try { songs = await (await fetch('content/songs.json', { cache: 'no-cache' })).json(); } catch { songs = []; }
  for (const sp of course.specials || []) for (const p of sp.phrases) bank[p.id] = p;
  for (const a of teacher.assignments) for (const p of a.phrases || []) bank[p.id] = p;
  for (const u of Object.values(units)) for (const l of u.lessons) for (const p of l.phrases) bank[p.id] = p;
}

const allLessons = () => course.stages.flatMap(s => s.units).filter(id => units[id]).flatMap(id => units[id].lessons.map(l => ({ ...l, unit: units[id] })));
const nextLesson = () => { const done = store.get().lessons; return allLessons().find(l => !done[l.id]) || allLessons().at(-1); };
const storyUnit = u => { const ids = course.stages.flatMap(s => s.units).filter(id => units[id]); let best = units[ids[0]]; for (const id of ids) { if (units[id].chapter?.paragraphs) best = units[id]; if (id === u.id) break; } return best; };
const unitProgress = id => { const u = units[id]; if (!u) return 0; const d = store.get().lessons; return u.lessons.filter(l => d[l.id]).length / u.lessons.length; };

// ---------- Vistas ----------
const views = {
  hoy() {
    const l = nextLesson(), t = store.day(), st = store.streak();
    const doneToday = t.sessions > 0;
    const d = new Date();
    const dayN = Math.floor((d - new Date(store.get().started + 'T00:00')) / 864e5) + 1;
    const weekday = d.toLocaleDateString('es-CO', { weekday: 'long' });
    return `<header class="hi"><div><p class="mute small">${weekday[0].toUpperCase() + weekday.slice(1)}, día ${dayN}</p><h1>${currentWeek() > 1 ? 'Hi, Mafe' : 'Hola, Mafe'}</h1></div>
        <div class="streak" aria-label="Racha de ${st} días"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z" fill="var(--or)"/></svg>${st} ${st === 1 ? 'día' : 'días'}</div></header>
      <div class="hero">${heroStation}<a class="cap" href="#capitulo-${esc(storyUnit(l.unit).id)}" style="text-decoration:none"><small>${esc(storyUnit(l.unit).chapter?.kicker)}</small><h2>${esc(storyUnit(l.unit).chapter?.title)}</h2></a></div>
      <main><div class="today">
        <div class="row"><div><p style="opacity:.7" class="small">${currentWeek() > 1 ? (doneToday ? 'Done for today. Want more?' : "Today's session") : (doneToday ? 'Sesión de hoy completa. Puedes hacer otra' : 'Sesión de hoy')}</p><h2>${esc(l.title)}</h2></div><div class="min">${l.minutes || 20}<span style="font-size:20px"> min</span></div></div>
        <div class="steps">${['Repaso', 'Frases', 'Graba', 'Diálogo', 'Prueba'].map(s => `<div class="${doneToday ? 'done' : ''}"><i></i>${s}</div>`).join('')}</div>
        <a class="btn pri wide" href="#leccion-${esc(l.id)}">${currentWeek() > 1 ? (doneToday ? 'Practice again' : 'Start session') : (doneToday ? 'Practicar otra vez' : 'Empezar sesión')}</a>
      </div>
      <section class="pad"><div class="list">${extras()}</div></section></main>`;
  },

  ruta() {
    const d = store.get().lessons;
    return `<div class="pad"><h1>${currentWeek() > 1 ? "Your path to B2" : "Tu ruta a B2"}</h1><p class="mute">${currentWeek() > 1 ? "One unit a week." : "Una unidad por semana."}</p></div><main>${course.stages.map(s => `
      <div class="stage"><h2>${esc(s.title)}</h2><p class="mute small">Semanas ${esc(s.weeks)} · ${esc(s.level)}. ${esc(s.goal)}</p>
      ${s.units.map(id => {
        const u = units[id], meta = course.units[id], pct = unitProgress(id);
        return `<div class="unit ${u ? (pct < 1 ? 'on' : '') : 'lock'}"><span class="n">${esc(meta.week)}</span>
          <div><b>${esc(meta.title)}</b>${u ? `<div class="meter"><i style="width:${pct * 100}%"></i></div>${examOf(id) != null ? `<p class="small mute">Examen: ${examOf(id)}%, ${gradeLabel(examOf(id)).toLowerCase()}</p>` : ''}` : '<p class="small mute">Se abre más adelante</p>'}</div>
          ${u ? `<a class="btn sec" style="min-height:40px;padding:0 12px" href="#leccion-${esc((u.lessons.find(l => !d[l.id]) || u.lessons[0]).id)}">${pct >= 1 ? 'Repasar' : 'Abrir'}</a>` : ''}</div>`;
      }).join('')}</div>`).join('')}</main>`;
  },

  canciones() {
    const wk = currentWeek();
    return `<div class="pad"><h1>Canciones</h1><p class="mute">Una por semana: vocabulario antes, cacería de palabras mientras escuchas, y prueba después.</p></div>
      <main><section class="pad" style="padding-top:0"><div class="list">${songs.map(g => `<a class="item" href="#cancion-${esc(g.id)}">${NOTE_ICON}
        <div><h3>${esc(g.title)}</h3><p>${esc(g.artist)}</p></div><span class="tag">${(wk > 1 ? 'Week ' : 'Semana ') + esc(g.week)}</span></a>`).join('')}</div></section></main>`;
  },

  progreso() {
    const t = store.totals(), hard = store.difficult();
    return `<div class="pad"><h1>Progreso</h1>
      <a class="btn pri wide" style="margin:12px 0 4px" href="https://wa.me/?text=${encodeURIComponent(report())}" target="_blank" rel="noopener">Enviar reporte al profe</a>
      <p class="small mute">Se abre WhatsApp con tu resumen de la semana listo para enviar.</p>
      <div class="stats"><div><b>${store.streak()}</b><span>días seguidos</span></div><div><b>${t.minutes}</b><span>minutos</span></div><div><b>${t.learned}</b><span>frases firmes</span></div></div>
      <h3>Tus notas</h3>${grades()}
      <h3 style="margin-top:28px">Frases que te cuestan</h3>
      ${hard.length ? `<div class="word-list" style="margin-top:10px">${hard.map(id => `<span>${esc(bank[id]?.en || id)}</span>`).join('')}</div>` : '<p class="mute" style="margin-top:6px">Aún nada. Aparecerán aquí las que falles.</p>'}
      <h3 style="margin-top:28px">Voz</h3>
      <p class="mute small" style="margin:6px 0 12px">La app usa siempre su voz natural grabada. La voz del teléfono que elijas aquí solo suena cuando una frase no tiene audio, por ejemplo en tareas nuevas.</p>
      <div id="voices" class="opts" style="padding:0"></div>
      <h3 style="margin-top:28px">Copia de seguridad</h3>
      <p class="mute small" style="margin:6px 0 12px">Guarda tu progreso si vas a cambiar de celular.</p>
      <div class="btns"><button class="sec" id="bk">Copiar código</button><button class="sec" id="rs">Restaurar</button></div>
      <p class="small" id="bkmsg" style="margin-top:10px"></p></div><main></main>`;
  }
};

const TASK_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--yel)"/><path d="M15 13h18v24H15z" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M19 20h10M19 25h10M19 30h6" stroke="var(--ink)" stroke-width="2.5"/></svg>';
const CHAL_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--ink)"/><path d="M14 30l6-12 5 8 4-5 5 9" stroke="var(--or)" stroke-width="3" fill="none" stroke-linejoin="round"/></svg>';
const dueLabel = iso => { if (!iso) return 'Pendiente'; const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); const n = Math.round((dt - new Date(new Date().toDateString())) / 864e5); return n < 0 ? 'Atrasada' : n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n > 6 ? dt.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : dt.toLocaleDateString('es-CO', { weekday: 'long' }).replace(/^./, c => c.toUpperCase()); };
const GIFT_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--or)"/><path d="M14 22h20v14H14zM12 17h24v5H12zM24 17v19M24 17c-3-6-9-4-6 0M24 17c3-6 9-4 6 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg>';
const NOTE_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--or)"/><path d="M20 32a4 4 0 1 1-4-4h4V14l12-3v15a4 4 0 1 1-4-4h4" stroke="#fff" stroke-width="2.5" fill="none"/></svg>';
const PLAY_SM = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/></svg>';
const PASS = 70;
const examId = uid => 'examen-' + uid;
const examOf = uid => store.get().lessons[examId(uid)]?.best;
const gradeLabel = n => n >= 90 ? 'Excelente' : n >= 80 ? 'Muy bien' : n >= PASS ? 'Aprobado' : 'Por repetir';
const examLesson = uid => { const u = units[uid]; return u && { id: examId(uid), title: 'Unit test: ' + u.title, minutes: 8, exam: true, unit: u, phrases: u.lessons.flatMap(l => l.phrases) }; };
const pendingExam = () => Object.keys(units).find(id => unitProgress(id) >= 1 && !(examOf(id) >= PASS));
const currentWeek = () => { const done = store.get().lessons; let w = 1; for (const id of Object.keys(units)) if (units[id].lessons.some(l => done[l.id])) w = Math.max(w, course.units[id].week); return w; };

function song(id) {
  const g = songs.find(x => x.id === id); if (!g) { location.hash = '#canciones'; return; }
  const q = encodeURIComponent(g.query);
  const heard = store.get().songs?.[g.id] || [];
  const quiz = [...g.vocab].sort(() => Math.random() - .5).slice(0, 4);
  view.innerHTML = `<div class="top"><a class="btn sec" href="#canciones" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">${esc(g.artist)}</span></div>
    <div class="pad" style="padding-top:0"><h1>${esc(g.title)}</h1><p class="mute" style="margin-top:6px">${esc(g.why)}</p>
    <div class="btns" style="margin-top:14px"><a class="btn pri" href="https://www.youtube.com/results?search_query=${q}+official+video" target="_blank" rel="noopener">YouTube</a>
      <a class="btn sec" href="https://music.apple.com/search?term=${q}" target="_blank" rel="noopener">Apple Music</a>
      <a class="btn sec" href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">Spotify</a></div>
    <p class="small mute" style="margin-top:8px">La letra completa la ves en Apple Music o Spotify, que tienen la licencia.</p></div>
    <main>
    <div class="stage"><h2>Antes de escuchar</h2><div class="chat" style="padding:0;margin-top:12px">${g.vocab.map(v => `<div class="line"><b>${esc(v.en)}</b><button data-say="${esc(v.en)}" aria-label="Escuchar">${PLAY_SM}</button><small>${esc(v.es)}</small>${noteBtn({ id: `song-${g.id}-${v.en}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), en: v.en, es: v.es }, g.title)}</div>`).join('')}</div></div>
    <div class="stage"><h2>Expresiones</h2>${g.expressions.map(x => `<div class="tip" style="margin:12px 0"><p><b>${esc(x.en)}</b> <button class="sec" style="min-height:32px;padding:0 8px" data-say="${esc(x.en)}" aria-label="Escuchar">${PLAY_SM}</button><br>${esc(x.es)}</p><p class="mute small" style="margin-top:4px">${esc(x.note)}</p></div>`).join('')}</div>
    <div class="stage"><h2>Mientras escuchas</h2><p class="mute small" style="margin:4px 0 12px">Toca cada palabra cuando la oigas.</p>
      <div class="tiles" style="padding:0" id="hunt">${g.hunt.map(w => `<button class="${heard.includes(w) ? 'pri' : 'sec'}" data-w="${esc(w)}" aria-pressed="${heard.includes(w)}">${esc(w)}</button>`).join('')}</div>
      <p class="small" id="huntmsg" style="margin-top:10px"></p></div>
    <div class="stage"><h2>Después de escuchar</h2><div id="quiz"></div></div></main>`;
  view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  const msg = () => { const n = (store.get().songs?.[g.id] || []).length; view.querySelector('#huntmsg').textContent = `${n} de ${g.hunt.length} palabras encontradas.`; };
  view.querySelector('#hunt').onclick = e => {
    const b = e.target.closest('[data-w]'); if (!b) return;
    const st = store.get(); st.songs = st.songs || {}; const list = st.songs[g.id] = st.songs[g.id] || [];
    const i = list.indexOf(b.dataset.w); i < 0 ? list.push(b.dataset.w) : list.splice(i, 1); store.save();
    b.className = i < 0 ? 'pri' : 'sec'; b.setAttribute('aria-pressed', i < 0); msg();
  };
  msg();
  let k = 0, ok = 0; const qz = view.querySelector('#quiz');
  const ask = () => {
    if (k >= quiz.length) { qz.innerHTML = `<p style="margin-top:10px"><b>${ok} de ${quiz.length}</b> correctas.</p>`; return; }
    const v = quiz[k], opts = [v, ...g.vocab.filter(x => x !== v).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
    qz.innerHTML = `<p style="margin:10px 0">¿Qué significa <b>${esc(v.en)}</b>?</p><div class="opts" style="padding:0">${opts.map(o => `<button class="sec" data-ok="${o === v ? 1 : ''}">${esc(o.es)}</button>`).join('')}</div>`;
    qz.querySelectorAll('button').forEach(b => b.onclick = () => {
      qz.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.classList.add('ok'); });
      if (b.dataset.ok) ok++; else b.classList.add('no');
      setTimeout(() => { k++; ask(); }, 900);
    });
  };
  ask();
}

function task(id) {
  const a = teacher.assignments.find(x => x.id === id); if (!a) { location.hash = '#hoy'; return; }
  if (a.type === 'phrases') {
    for (const ph of a.phrases) bank[ph.id] = ph;
    runSession(view, { lesson: { id: 'tarea-' + a.id, title: a.title, phrases: a.phrases }, bank,
      onExit: () => { location.hash = '#hoy'; },
      onDone: r => { view.innerHTML = `<div class="done-screen"><p class="mute">Tarea completa</p><div class="big">${r.score}%</div><h2 style="margin-top:8px">${esc(a.title)}</h2><p class="mute" style="margin:12px 0 24px">Tu profe la verá en tu próximo reporte.</p><a class="btn pri wide" href="#hoy">Volver al inicio</a></div>`; } });
    return;
  }
  let blob = null;
  view.innerHTML = `<div class="top"><a class="btn sec" href="#hoy" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">Tarea del profe · ${esc(dueLabel(a.due))}</span></div>
    <div class="pad" style="padding-top:0"><h1>${esc(a.title)}</h1><p style="margin-top:8px">${esc(a.text)}</p></div>
    ${a.hint ? `<div class="chat">${a.hint.map(h => `<div class="line"><b>${esc(h)}</b><button data-say="${esc(h)}" aria-label="Escuchar">${PLAY_SM}</button></div>`).join('')}</div>` : ''}
    <div class="rec" style="margin-top:18px"><div class="btns"><button class="pri" id="r">Grabar</button><button class="sec" id="pl" disabled>Escuchar</button></div>
    <button class="sec wide" id="send" disabled style="margin-top:10px">Enviar al profe</button><p class="small" id="tm" style="margin-top:10px"></p></div><main></main>`;
  view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  const r = view.querySelector('#r'), pl = view.querySelector('#pl'), send = view.querySelector('#send'), tm = view.querySelector('#tm');
  if (!canRecord()) { r.disabled = true; tm.textContent = 'Este navegador no permite grabar.'; }
  r.onclick = async () => {
    if (r.dataset.on) { blob = await stopRecording(); delete r.dataset.on; r.textContent = 'Grabar de nuevo'; pl.disabled = send.disabled = !blob; tm.textContent = 'Escúchate y, si te gusta, envíala.'; return; }
    try { await startRecording(); r.dataset.on = 1; r.textContent = 'Detener'; tm.textContent = 'Grabando…'; }
    catch { tm.textContent = 'Permite el micrófono en Ajustes > Safari para grabarte.'; }
  };
  pl.onclick = () => playBlob(blob);
  send.onclick = async () => {
    const ext = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm';
    const file = new File([blob], `mafe-${a.id}.${ext}`, { type: blob.type });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `Tarea: ${a.title}` }); }
      else { tm.textContent = 'Tu celular no permite enviar el audio desde aquí. Grábalo como nota de voz en WhatsApp.'; return; }
      store.finishLesson('tarea-' + a.id, 100); tm.textContent = 'Enviada. Tarea completa.';
    } catch { tm.textContent = 'No se envió. Inténtalo de nuevo.'; }
  };
}

function challenge() {
  const wk = currentWeek();
  const ids = Object.keys(units).filter(id => course.units[id].week <= wk).flatMap(id => units[id].lessons.flatMap(l => l.phrases));
  const qs = ids.sort(() => Math.random() - .5);
  let k = 0, pts = 0, left = 60, timer;
  view.innerHTML = `<div class="top"><a class="btn sec" href="#hoy" aria-label="Salir" style="min-height:44px;width:44px;padding:0">‹</a><div class="bar"><i id="tb" style="width:100%"></i></div><b id="sc">0</b></div>
    <div class="pad" style="padding-top:0"><h1>Reto semanal</h1><p class="mute" style="margin-top:6px">60 segundos. Elige cómo se dice en inglés. Cada acierto suma 10, cada error resta 5.</p>
    <button class="pri wide" id="go" style="margin-top:16px">Empezar</button></div><div id="q"></div>`;
  const q = view.querySelector('#q');
  const ask = () => {
    const p = qs[k % qs.length]; k++;
    const opts = [p, ...qs.filter(x => x !== p).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
    q.innerHTML = `<div class="prompt"><h2>${esc(p.es)}</h2></div><div class="opts" style="margin-top:16px">${opts.map(o => `<button class="sec" data-ok="${o === p ? 1 : ''}">${esc(o.en)}</button>`).join('')}</div>`;
    q.querySelectorAll('button').forEach(b => b.onclick = () => {
      q.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.classList.add('ok'); });
      if (b.dataset.ok) pts += 10; else { b.classList.add('no'); pts = Math.max(0, pts - 5); }
      view.querySelector('#sc').textContent = pts;
      setTimeout(() => left > 0 && ask(), 450);
    });
  };
  view.querySelector('#go').onclick = e => {
    e.target.remove(); ask();
    timer = setInterval(() => {
      left--; const tb = view.querySelector('#tb'); if (!tb) return clearInterval(timer);
      tb.style.width = `${left / 60 * 100}%`;
      if (left <= 0) {
        clearInterval(timer);
        const st = store.get(); st.challenges = st.challenges || {}; const prev = st.challenges[wk];
        st.challenges[wk] = Math.max(prev ?? 0, pts); store.save();
        const mike = teacher.challenges?.[wk]?.mike;
        q.innerHTML = `<div class="done-screen"><p class="mute">Tiempo</p><div class="big">${pts}</div>
          <h2 style="margin-top:8px">${mike == null ? 'Ahora le toca al profe' : pts > mike ? 'Le ganaste al profe' : pts === mike ? 'Empate con el profe' : 'El profe va ganando'}</h2>
          <p class="mute" style="margin:10px 0 20px">Tu mejor marca de la semana: ${st.challenges[wk]}${mike == null ? '' : ` · Profe: ${mike}`}</p>
          <a class="btn sec wide" href="https://wa.me/?text=${encodeURIComponent(`Reto semana ${wk}: hice ${pts} puntos. Te toca.`)}" target="_blank" rel="noopener">Retar al profe por WhatsApp</a>
          <a class="btn pri wide" href="#hoy" style="margin-top:10px">Volver al inicio</a></div>`;
      }
    }, 1000);
  };
}

function grades() {
  const s = store.get().lessons, recent = Object.entries(s).filter(([k]) => !k.startsWith('examen-') && !k.startsWith('tarea-')).sort((a, b) => (b[1].date || '').localeCompare(a[1].date || '')).slice(0, 10);
  const avg = recent.length ? Math.round(recent.reduce((a, [, v]) => a + v.best, 0) / recent.length) : null;
  const exams = Object.keys(units).filter(id => examOf(id) != null);
  return `<div class="stats" style="margin-top:10px;grid-template-columns:1fr 1fr"><div><b>${avg ?? '–'}${avg != null ? '%' : ''}</b><span>promedio últimas lecciones</span></div><div><b>${exams.length}</b><span>exámenes presentados</span></div></div>
    ${exams.length ? `<div class="chat" style="padding:0">${exams.map(id => `<div class="line"><b>${esc(units[id].title)}</b><small>${examOf(id)}% · ${gradeLabel(examOf(id))}</small></div>`).join('')}</div>` : '<p class="mute small">Al terminar cada unidad aparece su examen en Hoy.</p>'}`;
}
function wireVoices() {
  const box = view.querySelector('#voices'); if (!box) return;
  const draw = () => {
    const list = englishVoices().slice(0, 6), cur = store.get().settings.voice;
    const human = usesHuman();
    box.innerHTML = `<button class="sec${human ? ' ok' : ''}" data-v="">Voz del teléfono automática</button>` + list.map(v => `<button class="sec${!human && v.name === cur ? ' ok' : ''}" data-v="${esc(v.name)}">${esc(v.name)} <span class="mute small">&nbsp;${esc(v.lang)}</span></button>`).join('');
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { setVoice(b.dataset.v); speak('Hi Mafe, this is how I sound.'); draw(); });
  };
  draw(); setTimeout(draw, 600);
}
function report() {
  const s = store.get(), dates = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return store.today(d); });
  const wkDays = dates.map(d => s.days[d]).filter(Boolean);
  const min = wkDays.reduce((a, d) => a + d.minutes, 0), ses = wkDays.reduce((a, d) => a + d.sessions, 0);
  const r = wkDays.reduce((a, d) => a + d.right, 0), w = wkDays.reduce((a, d) => a + d.wrong, 0);
  const wk = currentWeek(), hard = store.difficult(6).map(id => bank[id]?.en || id);
  const tasks = teacher.assignments.map(a => `${s.lessons['tarea-' + a.id] ? '✔' : '✘'} ${a.title}`);
  return [`Reporte de Mafe (${new Date().toLocaleDateString('es-CO')})`,
    `Últimos 7 días: ${min} min en ${ses} sesiones, ${wkDays.filter(d => d.sessions).length} días practicados`,
    `Aciertos: ${r + w ? Math.round(r / (r + w) * 100) : 0}% (${r} de ${r + w})`,
    `Racha: ${store.streak()} días · Semana del curso: ${wk}`,
    `Reto semanal: ${s.challenges?.[wk] ?? 'sin jugar'}`,
    Object.keys(units).some(id => examOf(id) != null) ? `Exámenes:\n${Object.keys(units).filter(id => examOf(id) != null).map(id => `${units[id].title}: ${examOf(id)}% (${gradeLabel(examOf(id))})`).join('\n')}` : '',
    tasks.length ? `Tareas:\n${tasks.join('\n')}` : '',
    hard.length ? `Le cuestan:\n- ${hard.join('\n- ')}` : 'Sin frases difíciles esta semana'].filter(Boolean).join('\n');
}

function chapter(id) {
  const u = units[id]; if (!u?.chapter?.paragraphs) { location.hash = '#hoy'; return; }
  const c = u.chapter;
  view.innerHTML = `<div class="top"><a class="btn sec" href="#hoy" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">${esc(c.kicker)}</span></div>
    <div class="pad" style="padding-top:0"><h1>${esc(c.title)}</h1><p class="mute" style="margin-top:6px">Lee en inglés. Toca un párrafo para ver la traducción.</p>
    <button class="sec" id="all" style="margin-top:12px">Escuchar todo</button></div>
    <main><div class="chat">${c.paragraphs.map((p, i) => `<div class="line" style="max-width:100%"><span data-i="${i}" style="font-size:18px;cursor:pointer">${esc(p.en)}</span><button data-say="${esc(p.en)}" aria-label="Escuchar">${PLAY_SM}</button><small hidden>${esc(p.es)}</small></div>`).join('')}</div>
    <div class="stage"><h2>¿Entendiste?</h2><div id="cq"></div></div></main>`;
  view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  view.querySelectorAll('[data-i]').forEach(s => s.onclick = () => { const t = s.parentElement.querySelector('small'); t.hidden = !t.hidden; });
  view.querySelector('#all').onclick = async () => { for (const p of c.paragraphs) await speak(p.en); };
  let k = 0, ok = 0; const q = view.querySelector('#cq');
  const ask = () => {
    if (k >= c.questions.length) { q.innerHTML = `<p style="margin-top:10px"><b>${ok} de ${c.questions.length}</b> correctas.</p>`; return; }
    const x = c.questions[k];
    q.innerHTML = `<p style="margin:10px 0">${esc(x.q)}</p><div class="opts" style="padding:0">${x.options.map((o, i) => `<button class="sec" data-ok="${i === x.answer ? 1 : ''}">${esc(o)}</button>`).join('')}</div>`;
    q.querySelectorAll('button').forEach(b => b.onclick = () => {
      q.querySelectorAll('button').forEach(y => { y.disabled = true; if (y.dataset.ok) y.classList.add('ok'); });
      if (b.dataset.ok) ok++; else b.classList.add('no');
      setTimeout(() => { k++; ask(); }, 900);
    });
  };
  ask();
}

function extras() {
  const t = course.extras || {}, wk = currentWeek();
  const g = [...songs].reverse().find(x => x.week <= wk);
  const songItem = g ? `<a class="item" href="#cancion-${esc(g.id)}">${NOTE_ICON}<div><h3>Canción de la semana</h3><p>${esc(g.artist)}, ${esc(g.title)}</p></div><span class="tag">Escuchar</span></a>` : '';
  const u = storyUnit(nextLesson().unit);
  const chap = u.chapter?.paragraphs ? `<a class="item" href="#capitulo-${esc(u.id)}"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--ink)"/><path d="M13 15h10v20H13zM25 15h10v20H25z" fill="none" stroke="var(--or)" stroke-width="2.5"/></svg><div><h3>Capítulo de la semana</h3><p>${esc(u.chapter.title)}</p></div><span class="tag">Leer</span></a>` : '';
  const done = store.get().lessons;
  const tasks = teacher.assignments.filter(a => !done['tarea-' + a.id]).map(a => `<a class="item" href="#tarea-${esc(a.id)}">${TASK_ICON}<div><h3>Tarea del profe</h3><p>${esc(a.title)}</p></div><span class="tag">${esc(dueLabel(a.due))}</span></a>`).join('');
  const best = store.get().challenges?.[wk], mike = teacher.challenges?.[wk]?.mike;
  const reto = `<a class="item" href="#reto">${CHAL_ICON}<div><h3>Reto semanal</h3><p>${best == null ? '60 segundos contra el profe' : 'Tú contra el profe'}</p></div><div class="score">${best ?? '–'} <span>${mike ?? '–'}</span></div></a>`;
  const sp = activeSpecial();
  const spItem = sp ? `<a class="item" href="#leccion-${esc(sp.id)}" style="border:2px solid var(--or)">${GIFT_ICON}<div><h3>${esc(sp.title)}</h3><p>${esc(sp.card)}</p></div><span class="tag">Abrir</span></a>` : '';
  const pe = pendingExam(), exItem = pe ? `<a class="item" href="#leccion-${esc(examId(pe))}" style="border:2px solid var(--ink)">${CHAL_ICON}<div><h3>Examen de unidad</h3><p>${esc(units[pe].title)}${examOf(pe) != null ? ` · última nota ${examOf(pe)}%` : ''}</p></div><span class="tag">12 preguntas</span></a>` : '';
  const nn = Object.keys(store.notes()).length;
  const nbItem = `<a class="item" href="#cuaderno"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--yel)"/><path d="M16 12h16v25l-8-6-8 6z" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/></svg><div><h3>Mi cuaderno</h3><p>${nn ? `${nn} ${nn === 1 ? 'frase guardada' : 'frases y palabras guardadas'}` : 'Guarda frases con el marcador'}</p></div><span class="tag">${nn >= 4 ? 'Practicar' : 'Abrir'}</span></a>`;
  return spItem + exItem + tasks + chap + reto + nbItem + songItem + (t.items || []).map(x => `<div class="item"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--yel)"/><path d="M15 13h18v24H15z" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M19 20h10M19 25h10M19 30h6" stroke="var(--ink)" stroke-width="2.5"/></svg>
    <div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : '<span></span>'}</div>`).join('');
}

const activeSpecial = () => { const t = store.today(); return (course.specials || []).find(sp => sp.from <= t && t <= sp.to && !store.get().lessons[sp.id]); };

function lesson(id) {
  const l = allLessons().find(x => x.id === id) || (course.specials || []).find(x => x.id === id) || (id.startsWith('examen-') && examLesson(id.slice(7)));
  if (!l) { location.hash = '#hoy'; return; }
  app.classList.add('focus');
  const wk = l.unit ? course.units[l.unit.id].week : 2;
  runSession(view, {
    lesson: l, bank, level: wk <= 1 ? 0 : wk <= 10 ? 1 : 2,
    onExit: () => { location.hash = '#hoy'; },
    onDone: r => {
      const ex = !!l.exam, next = !ex && l.unit && unitProgress(l.unit.id) >= 1 && !(examOf(l.unit.id) >= PASS);
      view.innerHTML = `<div class="done-screen"><p class="mute">${ex ? 'Examen de unidad' : 'Sesión completa'}</p><div class="big">${r.score}%</div><span class="grade">${gradeLabel(r.score)}</span>
        <h2 style="margin-top:12px">${ex ? (r.score >= PASS ? 'Unidad aprobada' : 'Repasa y vuelve a intentarlo') : r.caught ? 'El zombi te alcanzó. Mañana corres más' : r.score >= 85 ? 'Excelente trabajo, el zombi quedó atrás' : r.score >= 60 ? 'Buen avance' : 'Hoy costó, mañana sale mejor'}</h2>
        ${next ? `<a class="btn sec wide" style="margin-top:16px" href="#leccion-${esc(examId(l.unit.id))}">Terminaste la unidad: presentar el examen</a>` : ''}
        <div class="stats"><div><b>${r.right}/${r.total}</b><span>aciertos</span></div><div><b>${r.minutes}</b><span>minutos</span></div><div><b>${store.streak()}</b><span>días seguidos</span></div></div>
        ${r.missed.length ? `<p class="mute small" style="text-align:left">Vuelven mañana en el repaso:</p><div class="word-list" style="margin:8px 0 24px">${[...new Set(r.missed.map(p => p.en))].map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}
        <a class="btn pri wide" href="#hoy">Volver al inicio</a></div>`;
      countUp(view.querySelector('.big'), r.score);
    }
  });
}
function countUp(el, to) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now(), tick = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + '%'; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

// ---------- Cuaderno de vocabulario ----------
function notebook() {
  const list = () => Object.values(store.notes()).sort((a, b) => (b.added || '').localeCompare(a.added || ''));
  const all = list();
  view.innerHTML = `<div class="top"><a class="btn sec" href="#hoy" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">${all.length} guardadas</span></div>
    <div class="pad" style="padding-top:0"><h1>Mi cuaderno</h1>
    <p class="mute" style="margin-top:6px">Toca el marcador en cualquier frase o palabra para guardarla aquí.</p>
    ${all.length ? `<input id="nbq" class="nbq" type="search" placeholder="Buscar en inglés o español" autocomplete="off" autocapitalize="off">
    <button class="btn pri wide" id="nbgo" style="margin:12px 0 4px" ${all.length < 4 ? 'disabled' : ''}>${all.length < 4 ? 'Guarda 4 o más para practicar' : `Practicar ${Math.min(12, all.length)} al azar`}</button>
    <div id="nbl" class="nbl"></div>` : '<div class="empty" style="margin-top:24px">Tu cuaderno está vacío. En las lecciones, toca el marcador junto a una frase para guardarla.</div>'}</div>`;
  if (!all.length) return;
  const box = view.querySelector('#nbl'), q = view.querySelector('#nbq');
  const fold = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const draw = () => {
    const f = fold(q.value.trim()), items = list().filter(n => !f || fold(n.en + ' ' + n.es).includes(f));
    box.innerHTML = items.length ? items.map(n => `<div class="nbi"><button class="play sm" data-say="${esc(n.en)}" aria-label="Escuchar">${PLAY_SM}</button>
      <div><b>${esc(n.en)}</b><small>${esc(n.es)}</small>${n.note ? `<small class="mute">${esc(n.note)}</small>` : ''}${n.src ? `<small class="src">${esc(n.src)}</small>` : ''}</div>
      <button class="del" data-del="${esc(n.id)}" aria-label="Quitar del cuaderno">×</button></div>`).join('') : '<p class="mute" style="margin-top:12px">Nada coincide con la búsqueda.</p>';
  };
  draw();
  q.oninput = draw;
  box.onclick = e => {
    const s = e.target.closest('[data-say]'); if (s) return speak(s.dataset.say);
    const d = e.target.closest('[data-del]'); if (d) { store.toggleNote({ id: d.dataset.del }); notebookCount(); draw(); }
  };
  const notebookCount = () => { const n = list().length; view.querySelector('.top .small').textContent = `${n} guardadas`; const g = view.querySelector('#nbgo'); g.disabled = n < 4; g.textContent = n < 4 ? 'Guarda 4 o más para practicar' : `Practicar ${Math.min(12, n)} al azar`; };
  view.querySelector('#nbgo').onclick = () => {
    const phrases = list(); for (const p of phrases) bank[p.id] = bank[p.id] || p;
    runSession(view, { lesson: { id: 'cuaderno', title: 'Mi cuaderno', practice: true, phrases }, bank, level: currentWeek() <= 1 ? 0 : 1,
      onExit: () => { location.hash = '#cuaderno'; notebook(); },
      onDone: r => { view.innerHTML = `<div class="done-screen"><p class="mute">Práctica del cuaderno</p><div class="big">${r.score}%</div><span class="grade">${gradeLabel(r.score)}</span>
        <div class="stats"><div><b>${r.right}/${r.total}</b><span>aciertos</span></div><div><b>${r.minutes}</b><span>minutos</span></div><div><b>${store.streak()}</b><span>días seguidos</span></div></div>
        <button class="btn pri wide" id="nbback">Volver al cuaderno</button></div>`; view.querySelector('#nbback').onclick = notebook; countUp(view.querySelector('.big'), r.score); } });
  };
}

// ---------- Router ----------
function route() {
  const h = (location.hash || '#hoy').slice(1);
  app.classList.remove('focus');
  if (h.startsWith('leccion-')) return lesson(h.slice(8));
  if (h.startsWith('tarea-')) { app.classList.add('focus'); window.scrollTo(0, 0); return task(h.slice(6)); }
  if (h === 'reto') { app.classList.add('focus'); window.scrollTo(0, 0); return challenge(); }
  if (h.startsWith('cancion-')) { app.classList.add('focus'); window.scrollTo(0, 0); return song(h.slice(8)); }
  if (h === 'cuaderno') { app.classList.add('focus'); window.scrollTo(0, 0); return notebook(); }
  if (h.startsWith('capitulo-')) { app.classList.add('focus'); window.scrollTo(0, 0); return chapter(h.slice(9)); }
  const v = views[h] ? h : 'hoy';
  view.innerHTML = views[v]();
  const en = currentWeek() > 1, names = { hoy: ['Hoy', 'Today'], ruta: ['Ruta', 'Path'], canciones: ['Canciones', 'Songs'], progreso: ['Progreso', 'Progress'] };
  document.querySelectorAll('#nav a').forEach(a => { a.toggleAttribute('aria-current', a.dataset.v === v); a.lastChild.textContent = names[a.dataset.v][en ? 1 : 0]; });
  window.scrollTo(0, 0);
  if (v === 'progreso') { wireBackup(); wireVoices(); }
}

function wireBackup() {
  const msg = $('#bkmsg');
  $('#bk').onclick = async () => {
    try { await navigator.clipboard.writeText(store.exportData()); msg.textContent = 'Código copiado. Guárdalo en Notas o envíalo a tu profe.'; }
    catch { msg.textContent = 'No se pudo copiar automáticamente.'; }
  };
  $('#rs').onclick = () => {
    msg.innerHTML = '<input id="rsin" placeholder="Pega aquí el código" style="font:inherit;font-size:16px;width:100%;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:inherit"><button class="pri wide" id="rsgo" style="margin-top:8px">Restaurar progreso</button>';
    $('#rsgo').onclick = () => {
      try { store.importData($('#rsin').value); msg.textContent = 'Progreso restaurado.'; }
      catch (e) { msg.textContent = 'Ese código no sirve. Revisa que esté completo.'; }
    };
  };
}

addEventListener('hashchange', route);
loadCourse().then(route).catch(() => { view.innerHTML = '<p class="empty">No se pudo cargar el curso. Revisa tu conexión y vuelve a abrir la app.</p>'; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
