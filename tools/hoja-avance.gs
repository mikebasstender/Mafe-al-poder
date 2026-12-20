// Pega esto en Extensiones > Apps Script de tu hoja de Google. Luego Implementar > Nueva implementación > Aplicación web
// (Ejecutar como: yo · Quién tiene acceso: cualquier persona). Copia la URL que termina en /exec.
// Cambia CLAVE por una palabra secreta tuya: la escribes una sola vez en el Panel del profe para leer el avance.
const CLAVE = 'cambia-esta-clave';
const HOJA = 'Avance';

function hoja_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) { sh = ss.insertSheet(HOJA); sh.appendRow(['Fecha', 'Tipo', 'Qué', 'Semana', 'Puntaje', 'Aciertos', 'Total', 'Minutos', 'Falló']); sh.setFrozenRows(1); }
  return sh;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  const rows = (d.events || []).slice(0, 300).map(v => [new Date(v.t), v.type || '', String(v.title || '').slice(0, 120), v.week ?? '', v.score ?? '', v.right ?? '', v.total ?? '', v.minutes ?? '', (v.missed || []).slice(0, 12).join(' | ')]);
  if (rows.length) { const sh = hoja_(); sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows); }
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  if ((e.parameter.k || '') !== CLAVE) return ContentService.createTextOutput(JSON.stringify({ error: 'clave' })).setMimeType(ContentService.MimeType.JSON);
  const v = hoja_().getDataRange().getValues().slice(1).slice(-400).map(r => ({ t: r[0], type: r[1], title: r[2], week: r[3], score: r[4], right: r[5], total: r[6], minutes: r[7], missed: r[8] }));
  return ContentService.createTextOutput(JSON.stringify({ rows: v })).setMimeType(ContentService.MimeType.JSON);
}
