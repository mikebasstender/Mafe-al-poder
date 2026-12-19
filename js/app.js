import * as store from './store.js';
import { runSession, esc } from './engine.js';
import { speak } from './speech.js';
import { heroStation } from './art.js';

const $ = s => document.querySelector(s);
const view = $('#view'), app = $('#app');
let course, units = {}, bank = {}, songs = [];

// ---------- Datos ----------
async function loadCourse() {
  course = await (await fetch('content/course.json', { cache: 'no-cache' })).json();
  const ids = course.stages.flatMap(s => s.units).filter(u => course.units[u]?.file);
  await Promise.all(ids.map(async id => {
    try { units[id] = await (await fetch(course.units[id].file, { cache: 'no-cache' })).json(); } catch { /* unidad aún no publicada */ }
  }));
  try { songs = await (await fetch('content/songs.json', { cache: 'no-cache' })).json(); } catch { songs = []; }
  for (const u of Object.values(units)) for (const l of u.lessons) for (const p of l.phrases) bank[p.id] = p;
}

const allLessons = () => course.stages.flatMap(s => s.units).filter(id => units[id]).flatMap(id => units[id].lessons.map(l => ({ ...l, unit: units[id] })));
const nextLesson = () => { const done = store.get().lessons; return allLessons().find(l => !done[l.id]) || allLessons().at(-1); };
const unitProgress = id => { const u = units[id]; if (!u) return 0; const d = store.get().lessons; return u.lessons.filter(l => d[l.id]).length / u.lessons.length; };

// ---------- Vistas ----------
const views = {
  hoy() {
    const l = nextLesson(), t = store.day(), st = store.streak();
    const doneToday = t.sessions > 0;
    const d = new Date();
    const dayN = Math.floor((d - new Date(store.get().started + 'T00:00')) / 864e5) + 1;
    const weekday = d.toLocaleDateString('es-CO', { weekday: 'long' });
    return `<header class="hi"><div><p class="mute small">${weekday[0].toUpperCase() + weekday.slice(1)}, día ${dayN}</p><h1>Hola, Mafe</h1></div>
        <div class="streak" aria-label="Racha de ${st} días"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z" fill="var(--or)"/></svg>${st} ${st === 1 ? 'día' : 'días'}</div></header>
      <div class="hero">${heroStation}<a class="cap" href="#capitulo-${esc(l.unit.id)}" style="text-decoration:none"><small>${esc(l.unit.chapter?.kicker || 'Capítulo 1, Day Zero')}</small><h2>${esc(l.unit.chapter?.title || 'Tu primer día en la estación')}</h2></a></div>
      <main><div class="today">
        <div class="row"><div><p style="opacity:.7" class="small">${doneToday ? 'Sesión de hoy completa. Puedes hacer otra' : 'Sesión de hoy'}</p><h2>${esc(l.title)}</h2></div><div class="min">${l.minutes || 20}<span style="font-size:20px"> min</span></div></div>
        <div class="steps">${['Repaso', 'Frases', 'Graba', 'Diálogo', 'Prueba'].map(s => `<div class="${doneToday ? 'done' : ''}"><i></i>${s}</div>`).join('')}</div>
        <a class="btn pri wide" href="#leccion-${esc(l.id)}">${doneToday ? 'Practicar otra vez' : 'Empezar sesión'}</a>
      </div>
      <section class="pad"><div class="list">${extras()}</div></section></main>`;
  },

  ruta() {
    const d = store.get().lessons;
    return `<div class="pad"><h1>Tu ruta a mayo</h1><p class="mute">Cuatro etapas, una unidad por semana.</p></div><main>${course.stages.map(s => `
      <div class="stage"><h2>${esc(s.title)}</h2><p class="mute small">Semanas ${esc(s.weeks)} · ${esc(s.level)}. ${esc(s.goal)}</p>
      ${s.units.map(id => {
        const u = units[id], meta = course.units[id], pct = unitProgress(id);
        return `<div class="unit ${u ? (pct < 1 ? 'on' : '') : 'lock'}"><span class="n">${esc(meta.week)}</span>
          <div><b>${esc(meta.title)}</b>${u ? `<div class="meter"><i style="width:${pct * 100}%"></i></div>` : '<p class="small mute">Se abre más adelante</p>'}</div>
          ${u ? `<a class="btn sec" style="min-height:40px;padding:0 12px" href="#leccion-${esc((u.lessons.find(l => !d[l.id]) || u.lessons[0]).id)}">${pct >= 1 ? 'Repasar' : 'Abrir'}</a>` : ''}</div>`;
      }).join('')}</div>`).join('')}</main>`;
  },

  canciones() {
    const wk = currentWeek();
    return `<div class="pad"><h1>Canciones</h1><p class="mute">Una por semana: vocabulario antes, cacería de palabras mientras escuchas, y prueba después.</p></div>
      <main><section class="pad" style="padding-top:0"><div class="list">${songs.map(g => `<a class="item" href="#cancion-${esc(g.id)}">${NOTE_ICON}
        <div><h3>${esc(g.title)}</h3><p>${esc(g.artist)}</p></div><span class="tag">${g.week <= wk ? 'Semana ' + esc(g.week) : 'Pronto'}</span></a>`).join('')}</div></section></main>`;
  },

  progreso() {
    const t = store.totals(), hard = store.difficult();
    return `<div class="pad"><h1>Progreso</h1>
      <div class="stats"><div><b>${store.streak()}</b><span>días seguidos</span></div><div><b>${t.minutes}</b><span>minutos</span></div><div><b>${t.learned}</b><span>frases firmes</span></div></div>
      <h3>Frases que te cuestan</h3>
      ${hard.length ? `<div class="word-list" style="margin-top:10px">${hard.map(id => `<span>${esc(bank[id]?.en || id)}</span>`).join('')}</div>` : '<p class="mute" style="margin-top:6px">Aún nada. Aparecerán aquí las que falles.</p>'}
      <h3 style="margin-top:28px">Copia de seguridad</h3>
      <p class="mute small" style="margin:6px 0 12px">Guarda tu progreso si vas a cambiar de celular.</p>
      <div class="btns"><button class="sec" id="bk">Copiar código</button><button class="sec" id="rs">Restaurar</button></div>
      <p class="small" id="bkmsg" style="margin-top:10px"></p></div><main></main>`;
  }
};

const NOTE_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--or)"/><path d="M20 32a4 4 0 1 1-4-4h4V14l12-3v15a4 4 0 1 1-4-4h4" stroke="#fff" stroke-width="2.5" fill="none"/></svg>';
const PLAY_SM = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/></svg>';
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
    <div class="stage"><h2>Antes de escuchar</h2><div class="chat" style="padding:0;margin-top:12px">${g.vocab.map(v => `<div class="line"><b>${esc(v.en)}</b><button data-say="${esc(v.en)}" aria-label="Escuchar">${PLAY_SM}</button><small>${esc(v.es)}</small></div>`).join('')}</div></div>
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
  const u = nextLesson().unit;
  const chap = u.chapter?.paragraphs ? `<a class="item" href="#capitulo-${esc(u.id)}"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--ink)"/><path d="M13 15h10v20H13zM25 15h10v20H25z" fill="none" stroke="var(--or)" stroke-width="2.5"/></svg><div><h3>Capítulo de la semana</h3><p>${esc(u.chapter.title)}</p></div><span class="tag">Leer</span></a>` : '';
  return chap + songItem + (t.items || []).map(x => `<div class="item"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--yel)"/><path d="M15 13h18v24H15z" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M19 20h10M19 25h10M19 30h6" stroke="var(--ink)" stroke-width="2.5"/></svg>
    <div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : '<span></span>'}</div>`).join('');
}

function lesson(id) {
  const l = allLessons().find(x => x.id === id);
  if (!l) { location.hash = '#hoy'; return; }
  app.classList.add('focus');
  runSession(view, {
    lesson: l, bank,
    onExit: () => { location.hash = '#hoy'; },
    onDone: r => {
      view.innerHTML = `<div class="done-screen"><p class="mute">Sesión completa</p><div class="big">${r.score}%</div>
        <h2 style="margin-top:8px">${r.score >= 85 ? 'Excelente trabajo' : r.score >= 60 ? 'Buen avance' : 'Hoy costó, mañana sale mejor'}</h2>
        <div class="stats"><div><b>${r.right}/${r.total}</b><span>aciertos</span></div><div><b>${r.minutes}</b><span>minutos</span></div><div><b>${store.streak()}</b><span>días seguidos</span></div></div>
        ${r.missed.length ? `<p class="mute small" style="text-align:left">Vuelven mañana en el repaso:</p><div class="word-list" style="margin:8px 0 24px">${[...new Set(r.missed.map(p => p.en))].map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}
        <a class="btn pri wide" href="#hoy">Volver al inicio</a></div>`;
    }
  });
}

// ---------- Router ----------
function route() {
  const h = (location.hash || '#hoy').slice(1);
  app.classList.remove('focus');
  if (h.startsWith('leccion-')) return lesson(h.slice(8));
  if (h.startsWith('cancion-')) { app.classList.add('focus'); window.scrollTo(0, 0); return song(h.slice(8)); }
  if (h.startsWith('capitulo-')) { app.classList.add('focus'); window.scrollTo(0, 0); return chapter(h.slice(9)); }
  const v = views[h] ? h : 'hoy';
  view.innerHTML = views[v]();
  document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === v));
  window.scrollTo(0, 0);
  if (v === 'progreso') wireBackup();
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
