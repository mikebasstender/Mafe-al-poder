// Entrenamiento visual: tarjetas imagen + voz, gestos y escenas para encontrar y nombrar.
import * as store from './store.js';
import { speak } from './speech.js';
import { pic, picSrc } from './pics.js';
import { holdButton, review } from './say.js';
import { esc } from './util.js';
import { noteBtn } from './engine.js';
import { log } from './sync.js';

let data = null;
const load = async () => data || (data = await (await fetch('content/visual.json')).json());
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const top = (back, label) => `<div class="top"><a class="btn sec" href="${back}" aria-label="Volver" style="min-height:44px;width:44px;padding:0">‹</a><span class="small mute">${label}</span></div>`;

export async function visualHub(view) {
  const d = await load(), v = store.vis(), t = store.today();
  const due = d.words.filter(w => v[w.id] && v[w.id].due <= t).length, fresh = d.words.filter(w => !v[w.id]).length;
  view.innerHTML = `${top('#hoy', 'Entrenamiento visual')}
    <div class="pad" style="padding-top:0"><h1>Ver, decir, recordar</h1>
    <p class="mute" style="margin-top:6px">Vocabulario para sobrevivir al apocalipsis, con imágenes y voz.</p>
    <div class="vgrid">
      <a class="vcard" href="#visual-tarjetas">${pic('flashlight', 56)}<h3>Tarjetas</h3><p>${due ? `${due} para repasar hoy` : `${fresh} palabras nuevas`}</p></a>
      <a class="vcard" href="#visual-gestos">${pic('run', 56)}<h3>Gestos</h3><p>Haz el gesto y dilo</p></a>
      ${d.scenes.map(s => `<a class="vcard" href="#visual-escena-${s.id}">${pic(s.items[0][0], 56)}<h3>${esc(s.title)}</h3><p>Encuentra y nombra</p></a>`).join('')}
    </div></div>`;
}

// ---- Tarjetas: ve la imagen, dilo, compara. Repaso 1-3-7 días ----
export async function visualCards(view) {
  const d = await load(), v = store.vis(), t = store.today();
  const due = shuffle(d.words.filter(w => v[w.id] && v[w.id].due <= t));
  const deck = [...due, ...shuffle(d.words.filter(w => !v[w.id])).slice(0, Math.max(0, 10 - due.length))].slice(0, 12);
  let i = 0, ok = 0;
  const card = () => {
    if (i >= deck.length) {
      if (!localStorage.getItem('mafe.teacher')) log({ type: 'visual', title: 'Tarjetas', score: deck.length ? Math.round(ok / deck.length * 100) : 0, right: ok, total: deck.length });
      view.innerHTML = `<div class="done-screen"><p class="mute">Tarjetas</p><div class="big">${ok}/${deck.length}</div><h2 style="margin-top:8px">${ok === deck.length ? 'Memoria de sobreviviente' : 'Las que fallaste vuelven mañana'}</h2><a class="btn pri wide" style="margin-top:24px" href="#visual">Volver</a></div>`;
      return;
    }
    const w = deck[i];
    view.innerHTML = `${top('#visual', `Tarjeta ${i + 1} de ${deck.length}`)}
      <div class="pad flash" style="padding-top:0">
        <div class="bigpic">${pic(w.id, 180)}</div>
        <p class="ask">¿Cómo se dice en inglés?</p>
        <div class="ans" hidden><h2>${esc(w.en)}</h2><p class="mute">${esc(w.es)}</p><p class="ex">${esc(w.ex)}</p><p class="keeprow" style="justify-content:center;display:flex;align-items:center;gap:6px">${noteBtn({ id: 'v-' + w.id, en: w.en, es: w.es, note: w.ex }, 'Tarjetas visuales')} Guardar en mi cuaderno</p></div>
        <p id="rv"></p>
        <button class="pri wide" id="hb"></button>
        <button class="sec wide" id="show" style="margin-top:10px">No sé, muéstrame</button>
        <div class="btns" id="gr" hidden style="margin-top:12px"><button class="sec" id="no">No la sabía</button><button class="pri" id="yes">La sabía</button></div>
      </div>`;
    const reveal = pct => {
      view.querySelector('.ans').hidden = false; view.querySelector('#gr').hidden = false; view.querySelector('#show').hidden = true;
      view.querySelector('.ask').hidden = true; view.querySelector('#hb').hidden = true; speak(w.en);
      if (pct != null) view.querySelector(pct >= 70 ? '#yes' : '#no').classList.add('suggest');
    };
    holdButton(view.querySelector('#hb'), { idle: 'Mantén y dilo', onError: m => { view.querySelector('#rv').textContent = m; },
      onBlob: async (blob, short) => { const rv = view.querySelector('#rv');
        if (short) { rv.textContent = 'Mantén el botón mientras hablas.'; return; }
        const r = await review(blob, w.en, rv); reveal(r?.pct ?? null); } });
    view.querySelector('#show').onclick = () => reveal(0);
    view.querySelector('.bigpic').onclick = () => { if (!view.querySelector('.ans').hidden) speak(w.en); };
    const next = good => { store.gradeVis(w.id, good); if (good) ok++; i++; card(); };
    view.querySelector('#yes').onclick = () => next(true);
    view.querySelector('#no').onclick = () => next(false);
  };
  card();
}

// ---- Gestos: ve el pictograma, haz el gesto y dilo en voz alta ----
export async function visualGestures(view) {
  const d = await load(), list = shuffle(d.words.filter(w => w.kind === 'action')).slice(0, 8);
  let i = 0;
  const step = () => {
    if (i >= list.length) { view.innerHTML = `<div class="done-screen"><p class="mute">Gestos</p><div class="big">${list.length}</div><h2 style="margin-top:8px">Cuerpo y palabra, juntos se recuerdan mejor</h2><a class="btn pri wide" style="margin-top:24px" href="#visual">Volver</a></div>`; return; }
    const w = list[i];
    view.innerHTML = `${top('#visual', `Gesto ${i + 1} de ${list.length}`)}
      <div class="pad flash" style="padding-top:0">
        <div class="bigpic">${pic(w.id, 170)}</div>
        <h2 style="text-align:center">${esc(w.en)}</h2><p class="mute" style="text-align:center">${esc(w.es)}</p>
        <p class="ask">Haz el gesto con el cuerpo mientras dices: <b>${esc(w.ex)}</b></p>
        <p id="rv"></p>
        <button class="pri wide" id="hb"></button>
        <button class="sec wide" id="nx" style="margin-top:10px">Siguiente</button>
      </div>`;
    speak(w.ex);
    view.querySelector('.bigpic').onclick = () => speak(w.ex);
    holdButton(view.querySelector('#hb'), { idle: 'Mantén, haz el gesto y dilo', onError: m => { view.querySelector('#rv').textContent = m; },
      onBlob: async (blob, short) => { const rv = view.querySelector('#rv'); if (short) { rv.textContent = 'Mantén el botón mientras hablas.'; return; }
        const r = await review(blob, w.ex, rv); store.gradeVis('g-' + w.id, (r?.pct ?? 0) >= 70); } });
    view.querySelector('#nx').onclick = () => { i++; step(); };
  };
  step();
}

// ---- Escenas: toca un objeto y dilo; o encuentra lo que se pide ----
const BG = {
  room: '<rect width="400" height="300" fill="#2a2430"/><rect y="230" width="400" height="70" fill="#3b2f2a"/><path d="M0 230h400" stroke="#15171a" stroke-width="4"/><path d="M300 0l-40 90M330 0l10 60" stroke="#15171a" stroke-width="2" opacity=".5"/>',
  street: '<rect width="400" height="300" fill="#1b2233"/><rect y="200" width="400" height="100" fill="#26272b"/><path d="M0 250h400" stroke="#ffd23f" stroke-width="4" stroke-dasharray="26 18"/><circle cx="60" cy="40" r="1.5" fill="#fff"/><circle cx="140" cy="20" r="1.5" fill="#fff"/><circle cx="250" cy="45" r="1.5" fill="#fff"/>',
  store: '<rect width="400" height="300" fill="#2b2a26"/><g fill="#4a4136"><rect y="104" width="400" height="8"/><rect y="194" width="400" height="8"/><rect y="282" width="400" height="8"/></g><rect x="0" y="0" width="400" height="12" fill="#ff5b14" opacity=".8"/>',
};
export async function visualScene(view, id) {
  const d = await load(), sc = d.scenes.find(s => s.id === id); if (!sc) { location.hash = '#visual'; return; }
  const words = Object.fromEntries(d.words.map(w => [w.id, w]));
  const named = new Set();
  let mode = 'name', target = null, sel = null, order = [];
  view.innerHTML = `${top('#visual', esc(sc.es))}
    <div class="pad" style="padding-top:0"><h2>${esc(sc.title)}</h2>
    <div class="seg" role="tablist"><button class="on" data-m="name">Toca y nombra</button><button data-m="find">Encuentra</button></div>
    <div class="scene"><svg viewBox="0 0 400 300" role="img" aria-label="${esc(sc.title)}">${BG[sc.bg] || ''}
      ${sc.items.map(([k, x, y, s]) => `<g class="obj" data-k="${k}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Objeto"><rect class="hit" x="-6" y="-6" width="${s + 12}" height="${s + 12}" rx="10"/><g class="body">${picSrc(k) ? `<image href="${picSrc(k)}" width="${s}" height="${s}"/>` : pic(k, s).replace('<svg ', '<svg x="0" y="0" style="color:#ece6d6" ')}</g><g class="tag" transform="translate(${s / 2} ${s + 4})"></g></g>`).join('')}
    </svg></div>
    <p class="ask" id="prompt"></p><p id="rv"></p>
    <button class="pri wide" id="hb" hidden></button>
    <p class="small mute" id="cnt" style="margin-top:10px"></p></div>`;
  const svg = view.querySelector('.scene svg'), prompt = view.querySelector('#prompt'), rv = view.querySelector('#rv'), hb = view.querySelector('#hb'), cnt = view.querySelector('#cnt');
  const tag = (k, txt, cls) => { const g = svg.querySelector(`.obj[data-k="${k}"] .tag`); const w = txt.length * 8 + 16;
    g.innerHTML = `<rect x="${-w / 2}" y="0" width="${w}" height="22" rx="6" class="${cls}"/><text x="0" y="15.5" text-anchor="middle">${esc(txt)}</text>`; };
  const count = () => { cnt.textContent = `${named.size} de ${sc.items.length} nombrados`; if (named.size === sc.items.length) { prompt.innerHTML = '<b>¡Escena completa!</b> Ya sabes nombrar todo lo que hay aquí.'; store.gradeVis('scene-' + sc.id, true); } };
  const setMode = m => {
    mode = m; view.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    sel = null; svg.querySelectorAll('.obj').forEach(o => o.classList.remove('sel', 'want')); rv.textContent = ''; rv.className = ''; hb.hidden = true;
    if (m === 'name') { prompt.textContent = 'Toca un objeto y dilo en inglés.'; count(); }
    else { order = shuffle(sc.items.map(x => x[0])); nextFind(); }
  };
  const nextFind = () => {
    target = order.shift();
    if (!target) { prompt.innerHTML = '<b>¡Los encontraste todos!</b>'; return; }
    prompt.innerHTML = `Find the <b>${esc(words[target].en)}</b> <button class="sec mini" id="again" aria-label="Escuchar">▶</button>`;
    prompt.querySelector('#again').onclick = () => speak(`Find the ${words[target].en}`);
    speak(`Find the ${words[target].en}`);
  };
  holdButton(hb, { idle: 'Mantén y dilo', onError: m => { rv.textContent = m; },
    onBlob: async (blob, short) => { if (!sel) return; if (short) { rv.textContent = 'Mantén el botón mientras hablas.'; return; }
      const w = words[sel], r = await review(blob, w.en, rv);
      if ((r?.pct ?? 0) >= 70) { named.add(sel); tag(sel, w.en, 'tok'); store.gradeVis(sel, true); }
      else { tag(sel, w.en, 'thelp'); speak(w.en); }
      count(); } });
  svg.addEventListener('click', e => {
    const o = e.target.closest('.obj'); if (!o) return; const k = o.dataset.k, w = words[k];
    if (mode === 'name') {
      svg.querySelectorAll('.obj').forEach(x => x.classList.toggle('sel', x === o)); sel = k; hb.hidden = false;
      prompt.innerHTML = named.has(k) ? `Ya lo nombraste: <b>${esc(w.en)}</b>. Elige otro.` : '¿Cómo se llama esto? Mantén el botón y dilo.';
      rv.textContent = ''; if (named.has(k)) { speak(w.en); hb.hidden = true; }
    } else {
      if (k === target) { tag(k, w.en, 'tok'); speak(w.en); o.querySelector('.body').classList.add('pop'); setTimeout(nextFind, 700); }
      else { const b = o.querySelector('.body'); b.classList.remove('shake'); void b.getBBox(); b.classList.add('shake'); tag(k, w.en, 'thelp'); }
    }
  });
  view.querySelectorAll('.seg button').forEach(b => b.onclick = () => setMode(b.dataset.m));
  setMode('name');
}
