// Avance automático para el profe: cada sesión se anota en la hoja de Google de Mike (si está configurada en teacher.json "sync").
// Cola local: si no hay internet, se envía después.
const Q = 'mafe.syncq';
let url = '';
export function setSyncUrl(u) { url = u || ''; flush(); }
export function log(ev) {
  const q = JSON.parse(localStorage.getItem(Q) || '[]');
  q.push({ t: new Date().toISOString(), ...ev });
  localStorage.setItem(Q, JSON.stringify(q.slice(-300)));
  flush();
}
let busy = false;
export async function flush() {
  if (!url || busy || !navigator.onLine) return;
  const q = JSON.parse(localStorage.getItem(Q) || '[]'); if (!q.length) return;
  busy = true;
  try {
    // text/plain evita la verificación CORS previa; Apps Script lee el cuerpo igual
    await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ events: q }) });
    const now = JSON.parse(localStorage.getItem(Q) || '[]'); localStorage.setItem(Q, JSON.stringify(now.slice(q.length)));
  } catch { /* se reintenta luego */ } finally { busy = false; }
}
addEventListener('online', flush);
