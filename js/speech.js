// Voz: modelos con la síntesis del iPhone, grabación con el micrófono, reconocimiento si el navegador lo permite.
import { get, save } from './store.js';

export const ACCENTS = [
  { lang: 'en-US', label: 'US' },
  { lang: 'en-GB', label: 'UK' },
  { lang: 'en-AU', label: 'Australia' }
];

let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

// Voces de juguete de Apple que suenan robóticas: nunca se eligen solas.
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|rocko|eddy|flo|reed|sandy|shelley/i;
const rank = v => (/premium/i.test(v.name) ? 40 : /enhanced|mejorad|natural|neural/i.test(v.name) ? 30 : 0)
  + (/samantha|ava|zoe|evan|nathan|daniel|serena|karen|lee|tom|allison|susan|google/i.test(v.name) ? 10 : 0) + (v.localService ? 1 : 0);
export const englishVoices = () => voices.filter(v => /^en[-_]/i.test(v.lang) && !NOVELTY.test(v.name)).sort((a, b) => rank(b) - rank(a));
const pickVoice = lang => {
  const chosen = get().settings.voice;
  if (chosen && (!lang || lang === get().settings.accent)) { const v = voices.find(x => x.name === chosen); if (v) return v; }
  return englishVoices().filter(v => v.lang.replace('_', '-') === lang)[0];
};
export function setVoice(name) { const s = get().settings; s.voice = name || null; if (!name) { s.accent = 'en-US'; save(); return; } const v = voices.find(x => x.name === name); if (v) s.accent = v.lang.replace('_', '-'); save(); }

// Voces naturales pregeneradas (Kokoro, modelo abierto) en audio/: la app las prefiere; si falta un audio, usa la voz del iPhone.
const HUMAN = { 'en-US': 'af_heart', 'en-GB': 'bf_emma' };
let audioIdx = null;
fetch('audio/index.json').then(r => r.json()).then(j => { audioIdx = Object.fromEntries(Object.entries(j).map(([k, v]) => [k, new Set(v)])); }).catch(() => {});
const player = new Audio(); player.preload = 'auto';
// iOS solo deja sonar audio después de un toque: el primer toque desbloquea el reproductor con un silencio corto.
const unlock = () => { document.removeEventListener('pointerdown', unlock, true); if (!player.src) { player.src = 'audio/silence.mp3'; player.play().catch(() => {}); } };
document.addEventListener('pointerdown', unlock, true);
const enc = new TextEncoder();
export function audioKey(s) {
  const b = enc.encode(s); let out = '';
  for (const seed of [0x811c9dc5, (0x01000193 ^ 0x5bd1e995) >>> 0]) { let x = seed; for (const c of b) x = Math.imul(x ^ c, 0x01000193) >>> 0; out += x.toString(16).padStart(8, '0'); }
  return out;
}
export const usesHuman = () => !get().settings.voice;
let ending = null;
const done = () => { document.body.classList.remove('speaking'); const f = ending; ending = null; f?.(); };

// URL del audio humano de una frase (o null si no existe)
export function audioUrl(text, lang) {
  const L = lang || get().settings.accent, v = HUMAN[L] || HUMAN['en-US'];
  text = String(text || '').trim().replace(/\s+/g, ' ');
  if (!audioIdx?.[v]) return null;
  const key = audioKey(v + '|' + text);
  return audioIdx[v].has(key) ? `audio/${v}/${key}.mp3` : null;
}

// Estado del audio humano en curso (para subtítulos)
export const nowPlaying = () => ({ t: player.currentTime, d: player.duration || 0, on: !player.paused && !!player.src });
export const pauseAudio = () => { player.pause(); try { speechSynthesis.cancel(); } catch {} };

export function speak(text, { lang, rate } = {}) {
  const s = get().settings;
  try { speechSynthesis?.cancel(); } catch {}
  player.pause(); done();
  text = String(text || '').trim().replace(/\s+/g, ' ');
  if (!text) return Promise.resolve();
  const L = lang || s.accent, v = HUMAN[L] || (!lang && HUMAN['en-US']);
  if (v && audioIdx?.[v]) {
    const key = audioKey(v + '|' + text);
    if (audioIdx[v].has(key)) return new Promise(res => {
      ending = res; player.src = `audio/${v}/${key}.mp3`; player.playbackRate = rate ? Math.max(.5, rate / .9) : 1;
      document.body.classList.add('speaking');
      const fallback = () => { if (ending !== res) return; ending = null; document.body.classList.remove('speaking'); deviceSpeak(text, L, rate || s.rate).then(res); };
      player.onended = done; player.onerror = fallback;
      player.play().catch(fallback);
    });
  }
  return deviceSpeak(text, L, rate || s.rate);
}

function deviceSpeak(text, lang, rate) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = rate;
    const v = pickVoice(u.lang); if (v) u.voice = v;
    document.body.classList.add('speaking');
    u.onend = u.onerror = () => { document.body.classList.remove('speaking'); res(); };
    speechSynthesis.speak(u);
  });
}

export function setAccent(lang) { get().settings.accent = lang; save(); }

// ---- Grabación ----
let rec = null, chunks = [], stream = null;
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

// Un solo AudioContext para todo el app: iOS limita cuántos se pueden crear
let actx = null;
export function audioCtx() {
  if (!actx || actx.state === 'closed') actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume().catch(() => {});
  return actx;
}

// El micrófono queda abierto unos segundos entre grabaciones: no vuelve a pedir permiso ni tarda en arrancar
let idle = 0;
const releaseMic = () => { if (rec) return; stream?.getTracks().forEach(t => t.stop()); stream = null; };
addEventListener('pagehide', releaseMic);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseMic(); });

export async function startRecording(onLevel) {
  clearTimeout(idle);
  if (!stream || !stream.getAudioTracks().some(t => t.readyState === 'live')) stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  chunks = [];
  rec = new MediaRecorder(stream);
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.start(250);
  capture(stream, onLevel);
}

// Captura directa del sonido (PCM) mientras se graba: el revisor no depende de decodificar el archivo del iPhone
let cap = null;
function capture(s, onLevel) {
  try {
    const ctx = audioCtx(), src = ctx.createMediaStreamSource(s);
    const proc = ctx.createScriptProcessor(4096, 1, 1), parts = [];
    const mute = ctx.createGain(); mute.gain.value = 0;
    proc.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); parts.push(new Float32Array(d));
      if (onLevel) { let p = 0; for (let i = 0; i < d.length; i += 16) p = Math.max(p, Math.abs(d[i])); onLevel(Math.min(1, p * 1.6)); } };
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
    cap = { src, proc, mute, parts, rate: ctx.sampleRate };
  } catch { cap = null; }
}
function endCapture() {
  if (!cap) return null; const c = cap; cap = null;
  try { c.src.disconnect(); c.proc.disconnect(); c.mute.disconnect(); } catch {}
  const n = c.parts.reduce((a, p) => a + p.length, 0); if (!n) return null;
  const data = new Float32Array(n); let o = 0; for (const p of c.parts) { data.set(p, o); o += p.length; }
  return { data, rate: c.rate };
}

export function stopRecording() {
  return new Promise(res => {
    if (!rec) return res(null);
    const r = rec;
    r.onstop = () => {
      const blob = new Blob(chunks, { type: r.mimeType || 'audio/mp4' });
      blob.pcm = endCapture();
      rec = null; clearTimeout(idle); idle = setTimeout(releaseMic, 25000); res(blob);
    };
    r.stop();
  });
}

export function playBlob(blob) {
  if (!blob) return Promise.resolve();
  return new Promise(res => {
    const a = new Audio(URL.createObjectURL(blob));
    a.onended = a.onerror = res; a.play().catch(res);
  });
}

// ---- Reconocimiento (opcional; en iPhone puede no estar disponible) ----
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canRecognize = () => !!SR;

// Libera el audio antes de escuchar (iOS aborta el reconocimiento si hay audio activo)
function releaseAudio() {
  try { if (speechSynthesis?.speaking) speechSynthesis.cancel(); } catch {}
  player.pause(); done(); player.removeAttribute('src'); try { player.load(); } catch {}
}

export async function recognize(lang = 'en-US', ms = 6000) {
  releaseAudio();
  try { return await recognizeOnce(lang, ms); }
  catch (e) {
    if (e !== 'aborted') throw e;
    await new Promise(r => setTimeout(r, 400));
    return recognizeOnce(lang, ms);
  }
}

function recognizeOnce(lang, ms) {
  return new Promise((res, rej) => {
    const r = new SR(); r.lang = lang; r.interimResults = false; r.maxAlternatives = 3;
    let done = false; const end = v => { if (!done) { done = true; res(v); } };
    r.onresult = e => end([...e.results[0]].map(a => a.transcript));
    r.onerror = e => { if (!done) { done = true; rej(e.error); } };
    r.onend = () => end([]);
    r.start(); setTimeout(() => { try { r.stop(); } catch {} }, ms);
  });
}

// Palabras casi iguales cuentan (Colombia/Columbia, Mafe/Maffy): el reconocedor a veces escribe parecido
function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
  return d[b.length];
}
const near = (a, b) => a === b || (a.length >= 4 && lev(a, b) <= (a.length >= 8 ? 2 : 1));

// Compara lo reconocido con la frase: % de palabras correctas, en orden
export function similarity(target, heard) {
  const C = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "it's": 'it is', "that's": 'that is', "what's": 'what is', "there's": 'there is', "let's": 'let us', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "i've": 'i have', "we've": 'we have', "i'll": 'i will', "i'd": 'i would', "haven't": 'have not', "couldn't": 'could not', "shouldn't": 'should not' };
  const U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TN = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
  const num = n => n < 20 ? U[n] : n < 100 ? TN[Math.floor(n / 10)] + (n % 10 ? ' ' + U[n % 10] : '') : String(n);
  const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/(\d+)/g, (m, d) => ' ' + num(+d) + ' ').replace(/-/g, ' ').replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean).flatMap(w => (C[w] || w).split(' '));
  const a = norm(target), b = norm(heard);
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = near(a[i - 1], b[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hit = dp[a.length][b.length];
  const missing = a.filter(w => !b.some(x => near(w, x)));
  return { score: a.length ? hit / a.length : 0, missing };
}
