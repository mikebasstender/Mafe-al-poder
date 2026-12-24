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
  const { audioCtx } = await import('./speech.js');
  const buf = await blob.arrayBuffer();
  const audio = await new Promise((res, rej) => audioCtx().decodeAudioData(buf, res, e => rej(e || new Error('no se pudo leer el audio'))));
  // mezcla a mono y re-muestrea a 16 kHz en JavaScript (sin OfflineAudioContext, que en iOS da problemas)
  const n = audio.length, ch = audio.numberOfChannels, mono = new Float32Array(n);
  for (let c = 0; c < ch; c++) { const d = audio.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / ch; }
  const ratio = audio.sampleRate / 16000, len = Math.floor(n / ratio), out = new Float32Array(len);
  for (let i = 0; i < len; i++) { const a = Math.floor(i * ratio), b = Math.max(a + 1, Math.floor((i + 1) * ratio)); let sum = 0; for (let k = a; k < b && k < n; k++) sum += mono[k]; out[i] = sum / (b - a); } // promedio por ventana = filtro simple anti-alias
  return out;
}

export const asrReady = () => !!pipe;
export const asrSupported = () => typeof WebAssembly === 'object';

export async function transcribe(blob, onProgress) {
  const [p, pcm] = await Promise.all([load(onProgress), toPCM(blob)]);
  const out = await p(pcm);
  return String(out?.text || '').trim();
}
export const warmup = onProgress => load(onProgress);
