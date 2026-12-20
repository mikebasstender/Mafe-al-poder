// Motor de sesiones: arma la sesión diaria y dibuja cada ejercicio.
import * as store from './store.js';
import * as voice from './speech.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const words = s => s.replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean);
const same = (a, b) => words(a).join(' ').toLowerCase() === words(b).join(' ').toLowerCase();

const ICON_PLAY = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const PHASES = [['Repaso', 'Review'], ['Frases', 'Phrases'], ['Graba', 'Speak'], ['Diálogo', 'Dialogue'], ['Prueba', 'Quiz'], ['Examen', 'Unit test']];
// Inmersión: 0 = apoyo en español, 1 = instrucciones en inglés y traducción al tocar, 2 = casi todo en inglés
let LV = 0;
const t = (es, en) => LV ? en : es;
const trans = es => LV ? `<button class="reveal" type="button" data-es="${esc(es)}">${LV > 1 ? 'Show translation' : 'Ver traducción'}</button>` : `<span class="es">${esc(es)}</span>`;
document.addEventListener('click', e => { const b = e.target.closest('.reveal'); if (b) { const s = document.createElement('span'); s.className = 'es'; s.textContent = b.dataset.es; b.replaceWith(s); } });

// ---------- Armar la sesión ----------
export function buildSession(lesson, bank) {
  const steps = [];
  const pool = lesson.phrases;
  const others = id => shuffle(Object.values(bank).filter(p => p.id !== id));
  if (lesson.exam) { // examen de unidad: solo preguntas calificadas, sin fase de aprendizaje
    shuffle(pool).slice(0, 12).forEach((p, i) => steps.push({ phase: 5, type: ['listen', 'choose', 'build', 'gap'][i % 4], p, others: others(p.id) }));
    return steps;
  }

  const reviewIds = shuffle(store.dueItems(Object.keys(bank)).filter(id => !pool.some(p => p.id === id))).slice(0, 5);
  reviewIds.forEach((id, i) => steps.push({ phase: 0, type: ['listen', 'choose', 'build'][i % 3], p: bank[id] }));

  pool.forEach(p => {
    steps.push({ phase: 1, type: 'learn', p });
    steps.push({ phase: 1, type: 'listen', p });
  });
  if (lesson.tip) steps.push({ phase: 1, type: 'tip', tip: lesson.tip });

  shuffle(pool).slice(0, 3).forEach(p => steps.push({ phase: 2, type: 'speak', p }));
  if (lesson.dialogue) steps.push({ phase: 3, type: 'dialogue', d: lesson.dialogue });
  shuffle(pool).slice(0, 4).forEach((p, i) => steps.push({ phase: 4, type: ['build', 'gap', 'choose', 'build'][i], p }));

  steps.forEach(s => { if (s.p) s.others = others(s.p.id); });
  return steps;
}

// ---------- Reproductor de sesión ----------
export function runSession(root, { lesson, bank, onExit, onDone, level = 0 }) {
  LV = level;
  const steps = buildSession(lesson, bank);
  const t0 = Date.now();
  let i = 0, right = 0, total = 0, missed = [];
  // Evaluación en vivo y persecución: Mafe avanza con el progreso; cada error acerca al zombi, cada acierto lo aleja.
  let good = 0, bad = 0, gap = 24, shown = 0;
  const onAnswer = e => {
    e.detail ? good++ : bad++;
    gap = e.detail ? Math.min(24, gap + 3) : Math.max(4, gap - 7);
    const tr = root.querySelector('.chase'); if (!tr) return;
    tr.style.setProperty('--gap', gap + '%');
    tr.classList.remove('hit', 'nice'); void tr.offsetWidth; tr.classList.add(e.detail ? 'nice' : 'hit');
    root.querySelector('.live').innerHTML = scoreHtml();
  };
  const scoreHtml = () => `<b class="g">✓ ${good}</b><b class="b">✗ ${bad}</b>`;
  document.addEventListener('answer', onAnswer);
  const stop = () => document.removeEventListener('answer', onAnswer);

  const frame = () => {
    const s = steps[i], pct = Math.round(i / steps.length * 100);
    root.innerHTML = `
      <div class="top"><button id="x" aria-label="Salir de la sesión"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.5"/></svg></button>
        <div class="chase" style="--p:${shown}%;--gap:${gap}%" aria-hidden="true"><div class="bar"><i></i></div>${ZOMBIE}${RUNNER}</div><span class="live" aria-label="Aciertos y errores">${scoreHtml()}</span></div>
      <p class="phase">${t(...PHASES[s.phase])} · ${i + 1}/${steps.length}</p><div id="ex" class="enter"></div>`;
    root.querySelector('#x').onclick = () => { stop(); voice.speak(''); onExit(); };
    window.scrollTo(0, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => root.querySelector('.chase')?.style.setProperty('--p', pct + '%')));
    shown = pct;
    EX[s.type](root.querySelector('#ex'), s, result);
  };

  const result = (ok, p) => {
    if (ok !== null && ok !== undefined) {
      total++; if (ok) right++; else if (p) missed.push(p);
      if (p) store.grade(p.id, ok);
    }
    i++;
    if (i < steps.length) frame();
    else {
      stop();
      const minutes = Math.max(1, Math.round((Date.now() - t0) / 60000));
      store.addMinutes(minutes);
      const score = total ? Math.round(right / total * 100) : 100;
      store.finishLesson(lesson.id, score);
      onDone({ score, minutes, right, total, missed, caught: gap <= 4 });
    }
  };
  frame();
}

const RUNNER = '<svg class="runner" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="var(--or)"/><path d="M8 18a8 8 0 0 1 16 0z" fill="#fff"/><path d="M6 18h20" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M15 10h2v4h-2z" fill="var(--or)"/></svg>';
const ZOMBIE = '<svg class="zombie" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#6f8f5a"/><circle cx="11" cy="14" r="3" fill="#fff"/><circle cx="21" cy="14" r="3" fill="#fff"/><path d="M10 22l3-2 3 2 3-2 3 2" stroke="#2a3324" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>';

// ---------- Piezas comunes ----------
const sayBox = (p, showEs) => `<div class="say"><button class="play" data-say="${esc(p.en)}" aria-label="Escuchar">${ICON_PLAY}</button>
  <div><strong>${esc(p.en)}</strong>${showEs ? trans(p.es) : ''}</div></div>`;

function wirePlay(el) { el.querySelectorAll('[data-say]').forEach(b => b.onclick = () => voice.speak(b.dataset.say)); }

const answered = ok => document.dispatchEvent(new CustomEvent('answer', { detail: ok }));
function feedback(el, ok, p, extra = '') {
  answered(ok);
  const box = document.createElement('div');
  box.className = 'fb ' + (ok ? 'good' : 'bad');
  box.innerHTML = ok
    ? `<h3>${t('Correcto', 'Correct')}</h3>${p?.note ? `<p>${esc(p.note)}</p>` : ''}${extra}`
    : `<h3>${t('Así no', 'Not quite')}</h3>${extra}<p>${t('Correcto', 'Answer')}: <b>${esc(p.en)}</b><br><span class="mute">${esc(p.es)}</span></p>${p.note ? `<p>${esc(p.note)}</p>` : ''}`;
  el.append(box);
}

function footer(el, label, fn) {
  const f = document.createElement('div'); f.className = 'foot';
  f.innerHTML = `<button class="pri">${label}</button>`;
  f.firstChild.onclick = fn; el.append(f); f.firstChild.focus({ preventScroll: true });
}

// ---------- Ejercicios ----------
const EX = {
  learn(el, { p }, next) {
    el.innerHTML = `<div class="prompt"><h2>${t('Frase nueva','New phrase')}</h2><p>${t('Escúchala y repítela en voz alta.','Listen and repeat it out loud.')}</p></div>${sayBox(p, true)}
      <div class="accents">${voice.ACCENTS.map(a => `<button class="sec" data-l="${a.lang}">${a.label}</button>`).join('')}</div>
      ${p.note ? `<div class="tip"><p>${esc(p.note)}</p></div>` : ''}`;
    wirePlay(el);
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => voice.speak(p.en, { lang: b.dataset.l }));
    voice.speak(p.en);
    footer(el, t('Entendido','Got it'), () => next(null));
  },

  listen(el, { p, others }, next) {
    const opts = shuffle([p, ...others.slice(0, 2)]);
    el.innerHTML = `<div class="prompt"><h2>${t('Escucha y elige','Listen and choose')}</h2><p>${t('¿Qué significa?','What does it mean?')}</p></div>
      <div class="say"><button class="play" data-say="${esc(p.en)}" aria-label="Escuchar">${ICON_PLAY}</button><strong>${t('Toca para escuchar','Tap to listen')}</strong></div>
      <div class="opts">${opts.map(o => `<button class="sec" data-id="${esc(o.id)}">${esc(o.es)}</button>`).join('')}</div>`;
    wirePlay(el); voice.speak(p.en);
    choice(el, p, next, () => el.querySelector('.say strong').textContent = p.en);
  },

  choose(el, { p, others }, next) {
    const opts = shuffle([p, ...others.slice(0, 2)]);
    el.innerHTML = `<div class="prompt"><h2>${t('¿Cómo se dice?','How do you say it?')}</h2><p>${esc(p.es)}</p></div>
      <div class="opts" style="margin-top:20px">${opts.map(o => `<button class="sec" data-id="${esc(o.id)}">${esc(o.en)}</button>`).join('')}</div>`;
    choice(el, p, next);
  },

  build(el, { p, others }, next) {
    const target = words(p.en);
    const extra = others.length ? words(others[0].en).filter(w => !target.includes(w)).slice(0, 2) : [];
    const tiles = shuffle([...target, ...extra]).map((w, k) => ({ w, k }));
    const picked = [];
    el.innerHTML = `<div class="prompt"><h2>${t('Arma la frase','Build the sentence')}</h2><p>${esc(p.es)}</p></div>
      <div class="answer" id="ans" aria-label="Tu respuesta"></div><div class="tiles" id="tiles"></div>`;
    const draw = () => {
      el.querySelector('#ans').innerHTML = picked.map(t => `<button data-k="${t.k}">${esc(t.w)}</button>`).join('');
      el.querySelector('#tiles').innerHTML = tiles.filter(t => !picked.includes(t)).map(t => `<button class="sec" data-k="${t.k}">${esc(t.w)}</button>`).join('');
    };
    el.onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b || el.dataset.locked) return;
      const t = tiles.find(x => x.k == b.dataset.k);
      b.closest('#ans') ? picked.splice(picked.indexOf(t), 1) : picked.push(t);
      draw();
    };
    draw();
    footer(el, t('Comprobar','Check'), () => {
      if (el.dataset.locked) return; el.dataset.locked = 1;
      const ok = same(picked.map(t => t.w).join(' '), p.en);
      el.querySelector('.foot').remove();
      feedback(el, ok, p, ok ? '' : `<p>Tu respuesta: ${esc(picked.map(t => t.w).join(' ') || '(vacía)')}</p>`);
      voice.speak(p.en);
      footer(el, t('Continuar','Continue'), () => next(ok, p));
    });
  },

  gap(el, { p }, next) {
    const w = words(p.en);
    const target = p.gap || w.reduce((a, b) => b.length > a.length ? b : a, '');
    const shown = p.en.replace(new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`), '<input id="g" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Palabra que falta">');
    el.innerHTML = `<div class="prompt"><h2>${t('Completa','Fill in the gap')}</h2><p>${esc(p.es)}</p></div>
      <div class="say gap"><button class="play" data-say="${esc(p.en)}" aria-label="Escuchar">${ICON_PLAY}</button><strong>${shown}</strong></div>`;
    wirePlay(el);
    const input = el.querySelector('#g'); input.style.width = `${Math.max(4, target.length + 1)}ch`;
    const check = () => {
      if (el.dataset.locked) return; el.dataset.locked = 1;
      const ok = input.value.trim().toLowerCase() === target.toLowerCase();
      input.disabled = true; el.querySelector('.foot').remove();
      feedback(el, ok, p, ok ? '' : `<p>Faltaba: <b>${esc(target)}</b></p>`);
      footer(el, t('Continuar','Continue'), () => next(ok, p));
    };
    input.onkeydown = e => { if (e.key === 'Enter') check(); };
    footer(el, t('Comprobar','Check'), check);
    setTimeout(() => input.focus(), 50);
  },

  speak(el, { p }, next) {
    let mine = null;
    el.innerHTML = `<div class="prompt"><h2>${t('Ahora dilo tú','Now you say it')}</h2><p>${t('Escucha el modelo, grábate y compara.','Listen, record yourself and compare.')}</p></div>${sayBox(p, true)}
      <div class="rec"><div class="wave" id="wave">${'<i></i>'.repeat(32)}</div>
      <div class="btns"><button class="pri" id="r">${t('Grabar', 'Record')}</button><button class="sec" id="c" disabled>${t('Comparar', 'Compare')}</button></div>
      ${voice.canRecognize() ? '<button class="sec wide" id="sr" style="margin-top:10px">Revisar mi pronunciación</button>' : ''}
      <p class="heard" id="heard"></p></div>`;
    wirePlay(el);
    const bars = [...el.querySelectorAll('#wave i')]; let bi = 0;
    const rb = el.querySelector('#r'), cb = el.querySelector('#c');
    if (!voice.canRecord()) { rb.disabled = true; rb.textContent = 'Grabación no disponible'; }
    // Mantener presionado para grabar (como WhatsApp); al soltar, compara solo
    const HOLD = t('Mantén para grabar', 'Hold to record');
    rb.textContent = HOLD; rb.classList.add('hold');
    let held = false, starting = null, t0 = 0;
    const heard = el.querySelector('#heard');
    const release = async () => {
      if (!held) return; held = false; rb.classList.remove('on');
      if (starting) { try { await starting; } catch { return; } }
      if (!rb.dataset.on) return;
      const tooShort = Date.now() - t0 < 600;
      mine = await voice.stopRecording(); delete rb.dataset.on; rb.textContent = HOLD; cb.disabled = !mine;
      if (tooShort) { heard.textContent = 'Mantén el botón presionado mientras hablas y suéltalo al terminar.'; return; }
      if (mine) { heard.textContent = 'Comparando: primero el modelo, luego tú.'; await voice.speak(p.en); await voice.playBlob(mine); heard.textContent = ''; }
    };
    rb.onpointerdown = e => {
      if (rb.disabled) return; e.preventDefault(); held = true; t0 = Date.now();
      try { rb.setPointerCapture(e.pointerId); } catch {}
      rb.classList.add('on'); rb.textContent = t('Suelta para comparar', 'Release to compare');
      voice.speak(''); bars.forEach(b => b.style.height = '3px'); bi = 0;
      starting = voice.startRecording(lv => { bars[bi % bars.length].style.height = `${Math.max(6, lv * 100)}%`; bi++; })
        .then(() => { rb.dataset.on = 1; t0 = Date.now(); if (!held) release(); })
        .catch(() => { held = false; rb.classList.remove('on'); rb.textContent = HOLD; heard.textContent = 'Permite el micrófono en Ajustes > Safari para grabarte.'; throw 0; })
        .finally(() => { starting = null; });
      starting.catch(() => {});
    };
    rb.onpointerup = rb.onpointercancel = () => { release(); };
    rb.oncontextmenu = e => e.preventDefault();
    cb.onclick = async () => { await voice.speak(p.en); await voice.playBlob(mine); };
    const sr = el.querySelector('#sr');
    if (sr) sr.onclick = async () => {
      const h = el.querySelector('#heard');
      if (rb.dataset.on) { mine = await voice.stopRecording(); delete rb.dataset.on; rb.textContent = HOLD; rb.classList.remove('on'); held = false; cb.disabled = !mine; }
      if (localStorage.getItem('mafe.srfail')) return dictate(h);
      h.textContent = 'Escuchando… di la frase.';
      try {
        const alts = await voice.recognize(store.get().settings.accent);
        if (!alts.length) { h.textContent = 'No te escuché. Intenta de nuevo, más cerca del micrófono.'; return; }
        const best = alts.map(a => ({ a, ...voice.similarity(p.en, a) })).sort((x, y) => y.score - x.score)[0];
        const pct = Math.round(best.score * 100);
        h.innerHTML = `Entendí: <b>${esc(best.a)}</b> (${pct}%)` + (best.missing.length ? `<br>Practica: ${best.missing.map(esc).join(', ')}` : '');
      } catch (e) {
        h.innerHTML = /not-allowed|service-not-allowed/.test(e) ? 'El iPhone bloqueó el reconocimiento. Activa <b>Ajustes > General > Teclado > Activar dictado</b> y, si Safari lo pide, permite el reconocimiento de voz. Luego vuelve a intentarlo.'
          : e === 'audio-capture' ? 'El micrófono está ocupado. Cierra otras apps que lo usen e intenta de nuevo.'
          : e === 'network' ? 'El reconocimiento necesita internet. Revisa la conexión.'
          : '';
        if (!/network|audio-capture/.test(e)) { localStorage.setItem('mafe.srfail', e); dictate(h); }
      }
    };
    // Plan B en iPhone: el dictado del teclado (siempre funciona si está activado)
    function dictate(h) {
      h.innerHTML = `Toca el cuadro, luego el <b>micrófono del teclado</b> 🎤 y di la frase. Después toca <b>Revisar</b>.
        <input id="dict" class="dict" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Di la frase aquí…">
        <button class="sec" id="dictgo">Revisar</button><div id="dictout"></div>`;
      const inp = h.querySelector('#dict'), out = h.querySelector('#dictout');
      const check = () => {
        const a = inp.value.trim(); if (!a) { out.textContent = 'No hay texto todavía. Usa el micrófono del teclado.'; return; }
        const r = voice.similarity(p.en, a), pct = Math.round(r.score * 100);
        out.innerHTML = `Entendí: <b>${esc(a)}</b> (${pct}%)` + (r.missing.length ? `<br>Practica: ${r.missing.map(esc).join(', ')}` : '');
        inp.blur();
      };
      h.querySelector('#dictgo').onclick = check;
      inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      inp.focus();
    }
    const f = document.createElement('div'); f.className = 'foot';
    f.innerHTML = `<button class="sec" id="again">${t('Me costó','It was hard')}</button><button class="pri" id="good">${t('Me salió bien','I got it')}</button>`;
    el.append(f);
    f.querySelector('#again').onclick = () => next(false, p);
    f.querySelector('#good').onclick = () => next(true, p);
  },

  dialogue(el, { d }, next) {
    let k = 0, ok = 0, asked = 0;
    el.innerHTML = `<div class="prompt"><h2>${esc(d.title)}</h2><p>${esc(d.setting)}</p></div><div class="chat" id="chat" style="margin-top:16px"></div><div id="pick"></div>`;
    const chat = el.querySelector('#chat'), pick = el.querySelector('#pick');
    const add = (ln, me) => {
      const div = document.createElement('div'); div.className = 'line' + (me ? ' me' : '');
      div.innerHTML = `<small>${esc(ln.who)}</small>${esc(ln.en)}<button data-say="${esc(ln.en)}" aria-label="Escuchar">${ICON_PLAY.replace(/28/g, '18')}</button>${LV ? `<small>${trans(ln.es)}</small>` : `<small>${esc(ln.es)}</small>`}`;
      chat.append(div); wirePlay(div); if (!me) voice.speak(ln.en);
    };
    const step = () => {
      pick.innerHTML = '';
      if (k >= d.lines.length) { footer(el, t('Continuar','Continue'), () => next(null)); return; }
      const ln = d.lines[k];
      if (!ln.choices) { add(ln); k++; footer(pick, t('Siguiente','Next'), step); return; }
      asked++;
      pick.innerHTML = `<p class="phase" style="margin-top:16px">${t('Tu respuesta:','Your answer:')}</p><div class="opts">${shuffle(ln.choices).map(c => `<button class="sec" data-ok="${c.ok ? 1 : ''}" data-why="${esc(c.why || '')}" data-en="${esc(c.en)}">${esc(c.en)}</button>`).join('')}</div>`;
      pick.querySelectorAll('[data-en]').forEach(b => b.onclick = () => {
        const good = !!b.dataset.ok; if (good) ok++; answered(good);
        pick.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.classList.add('ok'); });
        if (!good) b.classList.add('no');
        const why = document.createElement('div'); why.className = 'fb ' + (good ? 'good' : 'bad');
        why.innerHTML = `<h3>${good ? 'Bien dicho' : 'Mejor la otra'}</h3><p>${esc(b.dataset.why)}</p>`;
        pick.append(why);
        footer(pick, t('Seguir','Continue'), () => { add({ ...ln, en: ln.choices.find(c => c.ok).en }, true); k++; step(); });
      });
    };
    step();
  },

  tip(el, { tip }, next) {
    el.innerHTML = `<div class="prompt"><h2>${esc(tip.title)}</h2></div>
      <div class="tip">${tip.body.map(b => `<p>${esc(b)}</p>`).join('<br>')}</div>
      ${tip.examples ? `<div class="chat">${tip.examples.map(x => `<div class="line"><b>${esc(x.en)}</b><button data-say="${esc(x.en)}" aria-label="Escuchar">${ICON_PLAY.replace(/28/g, '18')}</button><small>${esc(x.es)}</small></div>`).join('')}</div>` : ''}`;
    wirePlay(el);
    footer(el, t('Entendido','Got it'), () => next(null));
  }
};

function choice(el, p, next, reveal) {
  el.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
    const ok = b.dataset.id === p.id;
    el.querySelectorAll('.opts button').forEach(x => { x.disabled = true; if (x.dataset.id === p.id) x.classList.add('ok'); });
    if (!ok) b.classList.add('no');
    reveal?.();
    feedback(el, ok, p);
    footer(el, t('Continuar','Continue'), () => next(ok, p));
  });
}

export { esc };
