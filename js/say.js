// Herramientas compartidas para hablar: botón de mantener para grabar, revisión automática y curva de entonación.
import * as voice from './speech.js';
import * as asr from './asr.js';
import { esc } from './util.js';

// Botón de mantener presionado (como un audio de WhatsApp). onBlob recibe la grabación al soltar.
export function holdButton(btn, { idle = 'Mantén y dilo', live = 'Suelta al terminar', onBlob, onError } = {}) {
  btn.textContent = idle; btn.classList.add('hold');
  if (!voice.canRecord()) { btn.disabled = true; btn.textContent = 'Grabación no disponible'; return; }
  let held = false, starting = null, on = false, t0 = 0;
  const release = async () => {
    if (!held) return; held = false; btn.classList.remove('on'); btn.textContent = idle;
    if (starting) { try { await starting; } catch { return; } }
    if (!on) return; on = false;
    const short = Date.now() - t0 < 500, blob = await voice.stopRecording();
    onBlob?.(short ? null : blob, short);
  };
  btn.onpointerdown = e => {
    if (btn.disabled) return; e.preventDefault(); held = true; t0 = Date.now();
    try { btn.setPointerCapture(e.pointerId); } catch {}
    btn.classList.add('on'); btn.textContent = live; voice.speak('');
    starting = voice.startRecording(() => {}).then(() => { on = true; t0 = Date.now(); if (!held) release(); })
      .catch(() => { held = false; btn.classList.remove('on'); btn.textContent = idle; onError?.('Permite el micrófono en Ajustes > Safari para grabarte.'); throw 0; })
      .finally(() => { starting = null; });
    starting.catch(() => {});
  };
  btn.onpointerup = btn.onpointercancel = () => { release(); };
  btn.oncontextmenu = e => e.preventDefault();
  if (asr.asrSupported()) asr.warmup().catch(() => {});
}

// Transcribe y puntúa contra el texto esperado; pinta el resultado en box. Devuelve { pct, said } o null.
export async function review(blob, target, box) {
  if (!asr.asrSupported()) { box.textContent = ''; return null; }
  box.className = 'review'; box.textContent = asr.asrReady() ? 'Revisando…' : 'Preparando el revisor (solo la primera vez)…';
  try {
    const said = await asr.transcribe(blob, f => { box.textContent = `Preparando el revisor (solo la primera vez): ${Math.round(f * 100)}%`; });
    if (!said) { box.innerHTML = `No te escuché. Habla más fuerte y cerca del micrófono. <small class="mute">(${esc(asr.lastInfo)})</small>`; return { pct: 0, said: '' }; }
    const r = voice.similarity(target, said), pct = Math.round(r.score * 100);
    box.className = 'review ' + (pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low');
    box.innerHTML = `<b class="pct">${pct}%</b> Entendí: “${esc(said)}”` + (r.missing.length ? `<br>Practica: <b>${r.missing.map(esc).join(', ')}</b>` : '');
    return { pct, said };
  } catch (e) {
    console.warn(e);
    box.className = 'review';
    box.innerHTML = `No pude calificarte esta vez <small class="mute">(${esc(String(e?.message || e).slice(0, 90))})</small>. Escucha y compara: primero el modelo, luego tú.`;
    await voice.speak(target); await voice.playBlob(blob);
    return null;
  }
}

// ---- Curva de entonación (tono de voz en el tiempo) ----
async function pcmOf(src) {
  const blob = typeof src === 'string' ? await (await fetch(src)).blob() : src;
  return asr.toPCM(blob);
}
function pitchTrack(x) {
  const N = 640, H = 320, minL = 40, maxL = 213, out = [];
  for (let i = 0; i + N + maxL < x.length; i += H) {
    let e = 0; for (let k = 0; k < N; k++) e += x[i + k] * x[i + k];
    if (e / N < 2e-4) { out.push(null); continue; }
    let best = 0, lag = 0;
    for (let L = minL; L <= maxL; L++) {
      let c = 0, e2 = 0; for (let k = 0; k < N; k++) { c += x[i + k] * x[i + k + L]; e2 += x[i + k + L] * x[i + k + L]; }
      const r = c / Math.sqrt(e * e2 + 1e-9); if (r > best) { best = r; lag = L; }
    }
    out.push(best > 0.55 ? 16000 / lag : null);
  }
  const v = out.map((f, i) => f ? i : -1).filter(i => i >= 0); if (v.length < 3) return [];
  const seg = out.slice(v[0], v[v.length - 1] + 1), hz = seg.filter(Boolean).sort((a, b) => a - b), med = hz[hz.length >> 1];
  return seg.map(f => f ? 12 * Math.log2(f / med) : null).map((s, i, a) => { // quita saltos de octava y suaviza
    if (s == null) return null; if (Math.abs(s) > 9) return null;
    const w = [a[i - 1], s, a[i + 1]].filter(z => z != null && Math.abs(z) <= 9).sort((p, q) => p - q); return w[w.length >> 1];
  });
}
export async function intonation(modelSrc, mine, canvas) {
  const [a, b] = await Promise.all([pcmOf(modelSrc).then(pitchTrack), pcmOf(mine).then(pitchTrack)]);
  if (!a.length || !b.length) return false;
  const c = canvas, g = c.getContext('2d'), W = c.width, Ht = c.height;
  g.clearRect(0, 0, W, Ht);
  g.strokeStyle = '#3a3c40'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, Ht / 2); g.lineTo(W, Ht / 2); g.stroke();
  const line = (arr, color, width) => {
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.beginPath(); let pen = false;
    arr.forEach((s, i) => { if (s == null) { pen = false; return; } const x = 8 + i / (arr.length - 1) * (W - 16), y = Ht / 2 - s / 9 * (Ht / 2 - 8);
      pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; });
    g.stroke();
  };
  line(a, '#b9bbbf', 6 * devicePixelRatio);
  line(b, '#ff5b14', 4 * devicePixelRatio);
  return true;
}
