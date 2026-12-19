import * as store from './store.js';
import { runSession, esc } from './engine.js';
import { heroStation } from './art.js';

const $ = s => document.querySelector(s);
const view = $('#view'), app = $('#app');
let course, units = {}, bank = {};

// ---------- Datos ----------
async function loadCourse() {
  course = await (await fetch('content/course.json', { cache: 'no-cache' })).json();
  const ids = course.stages.flatMap(s => s.units).filter(u => course.units[u]?.file);
  await Promise.all(ids.map(async id => {
    try { units[id] = await (await fetch(course.units[id].file, { cache: 'no-cache' })).json(); } catch { /* unidad aún no publicada */ }
  }));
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
      <div class="hero">${heroStation}<div class="cap"><small>${esc(l.unit.chapter?.kicker || 'Capítulo 1, Day Zero')}</small><h2>${esc(l.unit.chapter?.title || 'Tu primer día en la estación')}</h2></div></div>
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
    return `<div class="pad"><h1>Canciones</h1><p class="mute">Una canción por semana, con su vocabulario y ejercicios.</p></div>
      <p class="empty">Las canciones llegan en la próxima actualización.</p>`;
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

function extras() {
  const t = course.extras || {};
  return (t.items || []).map(x => `<div class="item"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--yel)"/><path d="M15 13h18v24H15z" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M19 20h10M19 25h10M19 30h6" stroke="var(--ink)" stroke-width="2.5"/></svg>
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
