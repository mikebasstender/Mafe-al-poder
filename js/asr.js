// Reconocedor de voz dentro del app: Whisper tiny.en (abierto, MIT) corriendo en el teléfono.
// Archivos en models/ y vendor/ (unos 55 MB, se descargan una sola vez y quedan guardados).
let pipe = null, loading = null;
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';

async function load(onProgress) {
  if (pipe) return pipe;
  if (loading) return loading;
  loading = (async () => {
    const base = new URL('../', import.meta.url).href;
    // La librería se carga desde jsDelivr (npm oficial, misma versión fija) y el service worker la guarda
    const { pipeline, env } = await import(LIB);
    env.allowRemoteModels = false; env.allowLocalModels = true; env.useBrowserCache = false;
    env.localModelPath = new URL('models/', base).pathname; // ruta sin dominio: así la librería sí revisa qué archivos existen
    env.backends.onnx.wasm.wasmPaths = { mjs: base + 'vendor/transformers/ort-wasm-simd-threaded.mjs', wasm: base + 'vendor/transformers/ort-wasm-simd-threaded.wasm' };
    env.backends.onnx.wasm.numThreads = 1;
    const seen = {};
    pipe = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => {
        if (p.status === 'progress' && p.total) { seen[p.file] = [p.loaded, p.total];
          const v = Object.values(seen), l = v.reduce((a, x) => a + x[0], 0), t = v.reduce((a, x) => a + x[1], 0);
          onProgress?.(l / t); }
      }
    });
    return pipe;
  })();
  try { return await loading; } finally { loading = null; }
}

// Blob grabado (mp4/webm) -> Float32Array mono a 16 kHz
export async function toPCM(blob) {
  let mono, rate;
  if (blob.pcm) { mono = blob.pcm.data; rate = blob.pcm.rate; } // grabación propia: ya tenemos el sonido crudo
  else {
    const { audioCtx } = await import('./speech.js');
    const buf = await blob.arrayBuffer();
    const audio = await new Promise((res, rej) => audioCtx().decodeAudioData(buf, res, e => rej(e || new Error('no se pudo leer el audio'))));
    const ch = audio.numberOfChannels; mono = new Float32Array(audio.length); rate = audio.sampleRate;
    for (let c = 0; c < ch; c++) { const d = audio.getChannelData(c); for (let i = 0; i < mono.length; i++) mono[i] += d[i] / ch; }
  }
  const n = mono.length;
  // re-muestrea a 16 kHz en JavaScript (sin OfflineAudioContext, que en iOS da problemas)
  const ratio = rate / 16000, len = Math.floor(n / ratio), out = new Float32Array(len);
  for (let i = 0; i < len; i++) { const a = Math.floor(i * ratio), b = Math.max(a + 1, Math.floor((i + 1) * ratio)); let sum = 0; for (let k = a; k < b && k < n; k++) sum += mono[k]; out[i] = sum / (b - a); } // promedio por ventana = filtro simple anti-alias
  return out;
}

export const asrReady = () => !!pipe;
export const asrSupported = () => typeof WebAssembly === 'object';

// Recorta silencios y sube el volumen: el micrófono del iPhone a veces graba muy bajo
function prepare(x) {
  const W = 320; let a = 0, b = x.length, peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  const th = Math.max(0.01, peak * 0.08), loud = i => { let m = 0; for (let k = i; k < i + W && k < x.length; k++) m = Math.max(m, Math.abs(x[k])); return m > th; };
  while (a < b && !loud(a)) a += W; while (b > a && !loud(Math.max(a, b - W))) b -= W;
  a = Math.max(0, a - 3200); b = Math.min(x.length, b + 3200);
  const y = x.slice(a, b), g = peak > 0 ? Math.min(30, 0.9 / peak) : 1; for (let i = 0; i < y.length; i++) y[i] *= g;
  return { y, peak, secs: y.length / 16000 };
}
export let lastInfo = '';
export async function transcribe(blob, onProgress) {
  const [p, raw] = await Promise.all([load(onProgress), toPCM(blob)]);
  const { y, peak, secs } = prepare(raw);
  lastInfo = `${(raw.length / 16000).toFixed(1)} s, nivel ${Math.round(peak * 100)}%`;
  if (peak < 0.004 || secs < 0.25) return ''; // silencio: no le pedimos a Whisper que adivine (inventa "you")
  const out = await p(y);
  const t = String(out?.text || '').trim();
  return /^(you|thank you\.?|\.+|\[.*\]|\(.*\))$/i.test(t) && peak < 0.03 ? '' : t;
}
export const warmup = onProgress => load(onProgress);
