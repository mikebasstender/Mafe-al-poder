import * as store from './store.js';
import { runSession, esc, noteBtn } from './engine.js';
import { nowPlaying, pauseAudio, speak, canRecord, startRecording, stopRecording, playBlob, englishVoices, setVoice, usesHuman } from './speech.js';
import { heroStation } from './art.js';
import { visualHub, visualCards, visualGestures, visualScene } from './visual.js';
import { pic } from './pics.js';
import * as sync from './sync.js';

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
  sync.setSyncUrl(teacher.sync);
  if (!sessionStorage.getItem('mafe.open')) { sessionStorage.setItem('mafe.open', 1); if (!localStorage.getItem('mafe.teacher')) sync.log({ type: 'entró', week: currentWeek() }); }
}
const logDone = (type, title, r) => { if (localStorage.getItem('mafe.teacher')) return; // el celular del profe no reporta
  sync.log({ type, title, week: currentWeek(), score: r.score, right: r.right, total: r.total, minutes: r.minutes, missed: [...new Set((r.missed || []).map(p => p.en))] }); };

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
    return `<header class="hi"><div><p class="mute small outbreak">${weekday[0].toUpperCase() + weekday.slice(1)} · ${currentWeek() > 1 ? `Day ${dayN} since the outbreak` : `Día ${dayN} desde el brote`}</p><h1>${currentWeek() > 1 ? 'Hi, Mafe' : 'Hola, Mafe'}</h1></div>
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
      <p class="small" id="bkmsg" style="margin-top:10px"></p>
      <a class="btn sec wide" style="margin-top:28px" href="#profe">Panel del profe</a></div><main></main>`;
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
      onDone: r => { logDone('tarea', a.title, r); view.innerHTML = `<div class="done-screen"><p class="mute">Tarea completa</p><div class="big">${r.score}%</div><h2 style="margin-top:8px">${esc(a.title)}</h2><p class="mute" style="margin:12px 0 24px">Tu profe la verá en tu próximo reporte.</p><a class="btn pri wide" href="#hoy">Volver al inicio</a></div>`; } });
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
        st.challenges[wk] = Math.max(prev ?? 0, pts); store.save(); logDone('reto', '60 segundos', { score: pts });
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

// Capítulo como película: escena oscura, voz humana y subtítulos en inglés frase por frase
function movie(c) {
  const ov = document.createElement('div'); ov.className = 'movie';
  ov.innerHTML = `<div class="mv-art">${heroStation}</div><div class="mv-sub"><p class="mv-en" aria-live="polite"></p><p class="mv-es" hidden></p></div>
    <div class="mv-ctl"><button id="mvx" aria-label="Cerrar"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l13 14-1.5 1.5L4.5 6.5zM17.5 5L19 6.5 6.5 19 5 17.5z" fill="currentColor"/></svg></button><button id="mvp" aria-label="Anterior"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg></button><button id="mvpl" aria-label="Pausa"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg></button><button id="mvn" aria-label="Siguiente"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5l11 7-11 7z" fill="currentColor"/></svg></button><button id="mves" aria-pressed="false">ES</button></div>
    <div class="mv-bar"><i></i></div>`;
  document.body.append(ov);
  const en = ov.querySelector('.mv-en'), es = ov.querySelector('.mv-es'), bar = ov.querySelector('.mv-bar i');
  let i = 0, alive = true, paused = false, raf = 0, run = 0;
  const sents = t => t.match(/[^.!?]+[.!?]+["”']?|[^.!?]+$/g)?.map(x => x.trim()) || [t];
  const tick = ss => { if (!alive) return; const { t, d } = nowPlaying();
    if (d) { const tot = ss.reduce((a, x) => a + x.length, 0); let acc = 0, k = 0; for (; k < ss.length - 1; k++) { acc += ss[k].length; if (t / d < acc / tot) break; }
      if (en.dataset.k !== String(k)) { en.dataset.k = k; en.textContent = ss[k]; en.classList.remove('in'); void en.offsetWidth; en.classList.add('in'); } }
    bar.style.width = `${((i + (d ? t / d : 0)) / c.paragraphs.length) * 100}%`;
    raf = requestAnimationFrame(() => tick(ss)); };
  const play = async () => {
    const my = ++run;
    while (alive && my === run && i < c.paragraphs.length) {
      const p = c.paragraphs[i], ss = sents(p.en); en.dataset.k = ''; en.textContent = ss[0]; es.textContent = p.es;
      cancelAnimationFrame(raf); tick(ss);
      await speak(p.en); if (!alive || my !== run || paused) return;
      await new Promise(r => setTimeout(r, 500)); if (my !== run) return; i++;
    }
    if (alive && i >= c.paragraphs.length) { en.textContent = 'The end.'; es.textContent = ''; bar.style.width = '100%'; }
  };
  const ICP = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>', ICL = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';
  const go = d => { i = Math.max(0, Math.min(c.paragraphs.length - 1, i + d)); paused = false; ov.querySelector('#mvpl').innerHTML = ICP; pauseAudio(); play(); };
  ov.querySelector('#mvx').onclick = () => { alive = false; run++; cancelAnimationFrame(raf); pauseAudio(); ov.remove(); };
  ov.querySelector('#mvp').onclick = () => go(-1);
  ov.querySelector('#mvn').onclick = () => go(1);
  ov.querySelector('#mvpl').onclick = e => { paused = !paused; e.currentTarget.innerHTML = paused ? ICL : ICP; if (paused) { run++; pauseAudio(); } else play(); };
  ov.querySelector('#mves').onclick = e => { es.hidden = !es.hidden; e.currentTarget.setAttribute('aria-pressed', !es.hidden); };
  play();
}

function chapter(id) {
  const u = units[id]; if (!u?.chapter?.paragraphs) { location.hash = '#hoy'; return; }
  const c = u.chapter;
  view.innerHTML = `<div class="top"><a class="btn sec" href="#hoy" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">${esc(c.kicker)}</span></div>
    <div class="pad" style="padding-top:0"><h1>${esc(c.title)}</h1><p class="mute" style="margin-top:6px">Lee en inglés. Toca un párrafo para ver la traducción.</p>
    <div class="btns" style="margin-top:12px"><button class="pri" id="movie">Ver con subtítulos</button><button class="sec" id="all">Escuchar todo</button></div></div>
    <main><div class="chat">${c.paragraphs.map((p, i) => `<div class="line" style="max-width:100%"><span data-i="${i}" style="font-size:18px;cursor:pointer">${esc(p.en)}</span><button data-say="${esc(p.en)}" aria-label="Escuchar">${PLAY_SM}</button><small hidden>${esc(p.es)}</small></div>`).join('')}</div>
    <div class="stage"><h2>¿Entendiste?</h2><div id="cq"></div></div></main>`;
  view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  view.querySelectorAll('[data-i]').forEach(s => s.onclick = () => { const t = s.parentElement.querySelector('small'); t.hidden = !t.hidden; });
  view.querySelector('#all').onclick = async () => { for (const p of c.paragraphs) await speak(p.en); };
  view.querySelector('#movie').onclick = () => movie(c);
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
  const vv = store.vis(), vdue = Object.values(vv).filter(x => x.due <= store.today()).length;
  const visItem = `<a class="item" href="#visual"><span class="picbox">${pic('flashlight', 40)}</span><div><h3>Entrenamiento visual</h3><p>Tarjetas, gestos y escenas del apocalipsis</p></div><span class="tag">${vdue ? `${vdue} hoy` : 'Ver'}</span></a>`;
  return spItem + exItem + tasks + chap + visItem + reto + nbItem + songItem + (t.items || []).map(x => `<div class="item"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--yel)"/><path d="M15 13h18v24H15z" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M19 20h10M19 25h10M19 30h6" stroke="var(--ink)" stroke-width="2.5"/></svg>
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
      logDone(l.exam ? 'examen' : 'lección', l.title + (l.unit ? ` (${l.unit.title})` : ''), r);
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

// Dibujar la palabra con el dedo (10 a 20 segundos): imagen propia = mejor memoria
function drawPad(n, after) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<div class="sheet" role="dialog" aria-label="Dibuja la palabra"><h2>${esc(n.en)}</h2><p class="mute">${esc(n.es)}</p>
    <p class="small" style="margin-top:6px">Dibuja lo que significa para ti. Sin texto, solo la imagen. Unos 15 segundos.</p>
    <div class="timer"><i></i></div><canvas class="pad" width="600" height="600"></canvas>
    <div class="btns"><button class="sec" id="dclr">Borrar</button><button class="sec" id="dx">Cancelar</button><button class="pri" id="dok">Guardar</button></div></div>`;
  document.body.append(ov); speak(n.en);
  const c = ov.querySelector('canvas'), g = c.getContext('2d');
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 600, 600); g.lineWidth = 12; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#15171a';
  if (n.draw) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, 600, 600); im.src = n.draw; }
  let down = false, started = false;
  const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 600 / r.height]; };
  c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); down = true; const [x, y] = pt(e); g.beginPath(); g.moveTo(x, y); g.lineTo(x + .1, y); g.stroke();
    if (!started) { started = true; ov.querySelector('.timer i').classList.add('run'); } };
  c.onpointermove = e => { if (!down) return; const [x, y] = pt(e); g.lineTo(x, y); g.stroke(); };
  c.onpointerup = c.onpointercancel = () => { down = false; };
  const close = () => ov.remove();
  ov.querySelector('#dclr').onclick = () => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 600, 600); };
  ov.querySelector('#dx').onclick = close;
  ov.querySelector('#dok').onclick = () => { const t = document.createElement('canvas'); t.width = t.height = 160; t.getContext('2d').drawImage(c, 0, 0, 160, 160);
    store.setNoteDraw(n.id, t.toDataURL('image/jpeg', .7)); close(); speak(n.en); after(); };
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
      <div class="nbside"><button class="drawbtn" data-draw="${esc(n.id)}" aria-label="Dibujar">${n.draw ? `<img src="${n.draw}" alt="Tu dibujo">` : '✎'}</button><button class="del" data-del="${esc(n.id)}" aria-label="Quitar del cuaderno">×</button></div></div>`).join('') : '<p class="mute" style="margin-top:12px">Nada coincide con la búsqueda.</p>';
  };
  draw();
  q.oninput = draw;
  box.onclick = e => {
    const s = e.target.closest('[data-say]'); if (s) return speak(s.dataset.say);
    const dw = e.target.closest('[data-draw]'); if (dw) return drawPad(store.notes()[dw.dataset.draw], draw);
    const d = e.target.closest('[data-del]'); if (d) { store.toggleNote({ id: d.dataset.del }); notebookCount(); draw(); }
  };
  const notebookCount = () => { const n = list().length; view.querySelector('.top .small').textContent = `${n} guardadas`; const g = view.querySelector('#nbgo'); g.disabled = n < 4; g.textContent = n < 4 ? 'Guarda 4 o más para practicar' : `Practicar ${Math.min(12, n)} al azar`; };
  view.querySelector('#nbgo').onclick = () => {
    const phrases = list(); for (const p of phrases) bank[p.id] = bank[p.id] || p;
    runSession(view, { lesson: { id: 'cuaderno', title: 'Mi cuaderno', practice: true, phrases }, bank, level: currentWeek() <= 1 ? 0 : 1,
      onExit: () => { location.hash = '#cuaderno'; notebook(); },
      onDone: r => { logDone('cuaderno', 'Práctica del cuaderno', r); view.innerHTML = `<div class="done-screen"><p class="mute">Práctica del cuaderno</p><div class="big">${r.score}%</div><span class="grade">${gradeLabel(r.score)}</span>
        <div class="stats"><div><b>${r.right}/${r.total}</b><span>aciertos</span></div><div><b>${r.minutes}</b><span>minutos</span></div><div><b>${store.streak()}</b><span>días seguidos</span></div></div>
        <button class="btn pri wide" id="nbback">Volver al cuaderno</button></div>`; view.querySelector('#nbback').onclick = notebook; countUp(view.querySelector('.big'), r.score); } });
  };
}

// ---------- Panel del profe: avance de Mafe y presentaciones de clase ----------
async function teacherPanel() {
  const pin = localStorage.getItem('mafe.teacher');
  if (!pin || sessionStorage.getItem('mafe.pinok') !== '1') {
    view.innerHTML = `<div class="top"><a class="btn sec" href="#progreso" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">Solo para el profe</span></div>
      <div class="pad" style="padding-top:0"><h1>Panel del profe</h1><p class="mute" style="margin:6px 0 16px">${pin ? 'Escribe tu clave.' : 'Primera vez en este celular: crea una clave de 4 o más números. Este celular quedará como el del profe y no enviará avance.'}</p>
      <input id="pin" class="nbq" type="password" inputmode="numeric" autocomplete="off" placeholder="Clave"><button class="btn pri wide" id="pgo" style="margin-top:12px">${pin ? 'Entrar' : 'Crear clave'}</button><p class="small" id="pmsg" style="margin-top:10px"></p></div>`;
    view.querySelector('#pgo').onclick = () => { const v = view.querySelector('#pin').value.trim();
      if (!pin) { if (v.length < 4) { view.querySelector('#pmsg').textContent = 'Usa al menos 4 números.'; return; } localStorage.setItem('mafe.teacher', v); }
      else if (v !== pin) { view.querySelector('#pmsg').textContent = 'Clave incorrecta.'; return; }
      sessionStorage.setItem('mafe.pinok', '1'); teacherPanel(); };
    return;
  }
  let decks = { decks: [] }; try { decks = await (await fetch('content/decks.json', { cache: 'no-cache' })).json(); } catch {}
  const read = JSON.parse(localStorage.getItem('mafe.read') || 'null');
  view.innerHTML = `<div class="top"><a class="btn sec" href="#progreso" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">Panel del profe</span></div>
    <div class="pad" style="padding-top:0"><h1>Panel del profe</h1>
    <h3 style="margin-top:18px">Avance de Mafe</h3><div id="av"></div>
    <h3 style="margin-top:28px">Presentaciones de clase</h3><p class="mute small" style="margin:4px 0 10px">Ábrelas en tu computador o tablet para proyectar. Usa las flechas del teclado para avanzar.</p>
    <div class="decks">${decks.decks.map(d => `<a class="item" href="${esc(d.url)}" target="_blank" rel="noopener"><span class="picbox wk">${esc(d.weeks)}</span><div><h3>${esc(d.label)}</h3><p>Semana${d.weeks.includes('-') ? 's' : ''} ${esc(d.weeks)}</p></div><span class="tag">Abrir</span></a>`).join('')}
    ${decks.radio ? `<a class="item" href="${esc(decks.radio)}" target="_blank" rel="noopener"><span class="picbox">${pic('radio', 34)}</span><div><h3>Radio de dictados</h3><p>Audios para los ejercicios de escucha en clase</p></div><span class="tag">Abrir</span></a>` : ''}</div></div><main></main>`;
  const av = view.querySelector('#av');
  const setup = msg => { av.innerHTML = `${msg ? `<p class="small" style="color:var(--bad);margin:6px 0">${esc(msg)}</p>` : ''}<p class="mute small" style="margin:6px 0 10px">${teacher.sync ? 'Pega el enlace de tu hoja (el que termina en /exec) y tu clave de lectura, una sola vez.' : 'Aún no está conectada la hoja de avance.'}</p>
      ${teacher.sync ? `<input id="ru" class="nbq" placeholder="https://script.google.com/…/exec" value="${esc(read?.u || teacher.sync)}"><input id="rk" class="nbq" style="margin-top:8px" placeholder="Clave de lectura" value="${esc(read?.k || '')}"><button class="btn pri wide" id="rgo" style="margin-top:10px">Ver avance</button>` : ''}`;
    av.querySelector('#rgo')?.addEventListener('click', () => { localStorage.setItem('mafe.read', JSON.stringify({ u: av.querySelector('#ru').value.trim(), k: av.querySelector('#rk').value.trim() })); teacherPanel(); }); };
  if (!read?.u || !read?.k) return setup();
  av.innerHTML = '<p class="mute small">Cargando avance…</p>';
  try {
    const j = await (await fetch(`${read.u}?k=${encodeURIComponent(read.k)}`)).json();
    if (j.error) return setup('La clave no coincide con la de tu hoja.');
    const rows = (j.rows || []).map(r => ({ ...r, d: new Date(r.t) })).sort((a, b) => b.d - a.d);
    const day = d => d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' });
    const last = rows[0], since = last ? Math.floor((Date.now() - last.d) / 864e5) : null;
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const k = d.toDateString(); return { d, on: rows.some(r => r.d.toDateString() === k && r.type !== 'entró'), open: rows.some(r => r.d.toDateString() === k) }; });
    const graded = rows.filter(r => r.score !== '' && r.type !== 'entró' && r.type !== 'reto');
    const avg = graded.slice(0, 10).reduce((a, r) => a + Number(r.score), 0) / Math.max(1, Math.min(10, graded.length));
    const miss = {}; rows.slice(0, 60).forEach(r => String(r.missed || '').split(' | ').filter(Boolean).forEach(m => miss[m] = (miss[m] || 0) + 1));
    const hard = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 8);
    av.innerHTML = `<p style="margin:6px 0 10px">${last ? `Último uso: <b>${since === 0 ? 'hoy' : since === 1 ? 'ayer' : `hace ${since} días`}</b> (${esc(day(last.d))}) · semana ${esc(String(last.week || '–'))}` : 'Todavía no hay actividad registrada.'}</p>
      <div class="week7">${week.map(w => `<div class="${w.on ? 'on' : w.open ? 'open' : ''}"><i></i><span>${w.d.toLocaleDateString('es-CO', { weekday: 'narrow' })}</span></div>`).join('')}</div>
      <p class="small mute" style="margin:6px 0 14px">Naranja: practicó · Gris: solo entró</p>
      <div class="stats"><div><b>${graded.length ? Math.round(avg) + '%' : '–'}</b><span>promedio reciente</span></div><div><b>${rows.filter(r => r.type === 'lección').length}</b><span>lecciones</span></div><div><b>${rows.reduce((a, r) => a + (Number(r.minutes) || 0), 0)}</b><span>minutos</span></div></div>
      ${hard.length ? `<p class="small" style="margin-top:12px"><b>Lo que más falla</b></p><div class="word-list" style="margin-top:6px">${hard.map(([m, n]) => `<span>${esc(m)} ×${n}</span>`).join('')}</div>` : ''}
      <p class="small" style="margin-top:14px"><b>Actividad</b></p>
      <div class="acts">${rows.filter(r => r.type !== 'entró').slice(0, 25).map(r => `<div><span class="mute small">${esc(day(r.d))}</span><b>${esc(r.type)}</b><span>${esc(r.title)}</span><em>${r.score !== '' ? esc(String(r.score)) + (r.type === 'reto' ? ' pts' : '%') : ''}</em></div>`).join('') || '<p class="mute small">Sin ejercicios todavía.</p>'}</div>
      <button class="btn sec" id="chg" style="margin-top:12px">Cambiar enlace o clave</button>`;
    av.querySelector('#chg').onclick = () => setup();
  } catch { setup('No se pudo leer la hoja. Revisa el enlace y que la aplicación web esté publicada para cualquier persona.'); }
}

// ---------- Router ----------
function route() {
  const h = (location.hash || '#hoy').slice(1);
  view.classList.remove('vt'); void view.offsetWidth; view.classList.add('vt'); // transición: luz que parpadea al cambiar de pantalla
  app.classList.remove('focus');
  if (h.startsWith('leccion-')) return lesson(h.slice(8));
  if (h.startsWith('tarea-')) { app.classList.add('focus'); window.scrollTo(0, 0); return task(h.slice(6)); }
  if (h === 'reto') { app.classList.add('focus'); window.scrollTo(0, 0); return challenge(); }
  if (h.startsWith('cancion-')) { app.classList.add('focus'); window.scrollTo(0, 0); return song(h.slice(8)); }
  if (h.startsWith('visual')) { app.classList.add('focus'); window.scrollTo(0, 0);
    if (h === 'visual') return visualHub(view); if (h === 'visual-tarjetas') return visualCards(view);
    if (h === 'visual-gestos') return visualGestures(view); if (h.startsWith('visual-escena-')) return visualScene(view, h.slice(14)); }
  if (h === 'profe') { app.classList.add('focus'); window.scrollTo(0, 0); return teacherPanel(); }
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
intro();
// Animación de inicio: manos que salen de la tierra y la horda al fondo (una vez por apertura)
function intro() {
  if (sessionStorage.getItem('mafe.intro')) return; sessionStorage.setItem('mafe.intro', 1);
  const dayN = Math.floor((new Date() - new Date(store.get().started + 'T00:00')) / 864e5) + 1;
  const hand = (x, d, s = 1) => `<g class="hand" style="animation-delay:${d}s" transform="translate(${x} 250) scale(${s})"><path d="M-9 40V0l-4-22c-1-4 4-6 5-2l3 14-1-22c0-5 6-5 6 0l1 20 1-24c0-5 6-5 6 0l0 24 2-20c1-5 6-4 6 1l-2 26 5-10c2-4 7-2 5 2l-9 22v31z" fill="#6f8f5a" stroke="#15171a" stroke-width="3" stroke-linejoin="round"/><path d="M-9 30h21" stroke="#4d5f40" stroke-width="3"/></g>`;
  const walker = (x, d, s) => `<g class="walker" style="animation-delay:${d}s" transform="translate(${x} 196) scale(${s})"><circle cx="0" cy="-34" r="6" fill="#0d0e10"/><path d="M-5 -28h10l2 20H-7zM-4 -8l-4 14M4 -8l3 14M5 -26l14 2M-5 -26l14 4" stroke="#0d0e10" stroke-width="4" stroke-linecap="round" fill="#0d0e10"/></g>`;
  const ov = document.createElement('div'); ov.className = 'intro'; ov.setAttribute('role', 'button'); ov.setAttribute('aria-label', 'Entrar');
  ov.innerHTML = `<svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs><radialGradient id="ig" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#3a2a22"/><stop offset="1" stop-color="#050506"/></radialGradient></defs>
      <rect width="360" height="300" fill="url(#ig)"/><circle cx="270" cy="70" r="26" fill="#e8d9b0" opacity=".85"/>
      <g class="horde">${walker(30, 0, .8)}${walker(70, .4, .7)}${walker(115, .2, .85)}${walker(250, .6, .75)}${walker(300, .1, .9)}${walker(335, .5, .7)}</g>
      <path d="M0 200h360v100H0z" fill="#17120f"/>
      ${hand(70, .3, .9)}${hand(180, .9, 1.1)}${hand(290, .6, .85)}
      <path d="M0 250h360v50H0z" fill="#0d0a08"/><path d="M40 252l20 -6 12 8M160 254l14-8 20 6M270 252l18-6 14 8" stroke="#2b221c" stroke-width="3" fill="none"/>
    </svg>
    <div class="intro-t"><p class="day">${dayN === 1 ? 'Day one' : `Day ${dayN}`} since the outbreak</p><h1>Mafe al poder</h1><p class="tap">Toca para entrar</p></div>`;
  document.body.append(ov);
  const bye = () => { if (!ov.isConnected) return; ov.classList.add('out'); setTimeout(() => ov.remove(), 450); };
  ov.onclick = bye; setTimeout(bye, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1500 : 3600);
}
loadCourse().then(route).catch(() => { view.innerHTML = '<p class="empty">No se pudo cargar el curso. Revisa tu conexión y vuelve a abrir la app.</p>'; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
