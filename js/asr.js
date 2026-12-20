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
  const buf = await blob.arrayBuffer();
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const audio = await new Promise((res, rej) => ctx.decodeAudioData(buf, res, rej));
  ctx.close?.();
  const len = Math.ceil(audio.duration * 16000);
  const off = new OfflineAudioContext(1, len, 16000);
  const src = off.createBufferSource(); src.buffer = audio; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}

export const asrReady = () => !!pipe;
export const asrSupported = () => typeof WebAssembly === 'object' && !!(window.OfflineAudioContext);

export async function transcribe(blob, onProgress) {
  const [p, pcm] = await Promise.all([load(onProgress), toPCM(blob)]);
  const out = await p(pcm);
  return String(out?.text || '').trim();
}
export const warmup = onProgress => load(onProgress);
