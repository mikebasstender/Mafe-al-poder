// Pictogramas originales (SVG) del mundo de la historia: objetos para sobrevivir y acciones con gesto.
// Trazo grueso de tinta + un acento de color. viewBox 64x64.
const S = 'fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
const A = c => `fill="${c}" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"`;
const OR = 'var(--or)', YE = '#ffd23f', BL = '#5aa9e6', GR = '#7cc36b', RD = '#e5484d', BR = '#b07a4a';

// Figura de palitos a partir de puntos: h cabeza, s hombros, p cadera, manos (lh, rh) con codos (le, re), pies (lf, rf) con rodillas (lk, rk)
const fig = ({ h, s, p, le, lh, re, rh, lk, lf, rk, rf }, extra = '') =>
  `<circle cx="${h[0]}" cy="${h[1]}" r="5.5" ${A(OR)}/><path ${S} d="M${s}L${p}M${s}L${le}L${lh}M${s}L${re}L${rh}M${p}L${lk}L${lf}M${p}L${rk}L${rf}"/>${extra}`;

const OBJ = {
  water: `<path ${A(BL)} d="M26 10h12v6l5 6v30a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V22l5-6z"/><path ${S} d="M21 32h22"/>`,
  food: `<rect x="16" y="16" width="32" height="38" rx="4" ${A(RD)}/><path ${S} d="M16 24h32M16 46h32"/><ellipse cx="32" cy="16" rx="16" ry="4" ${A('#ddd')}/>`,
  apple: `<path ${A(RD)} d="M32 22c-6-5-18-3-18 11 0 12 9 21 14 21 2 0 3-1 4-1s2 1 4 1c5 0 14-9 14-21 0-14-12-16-18-11z"/><path ${S} d="M32 22c0-6 2-10 6-12"/><path ${A(GR)} d="M34 16c4-6 10-6 12-4-2 5-8 6-12 4z"/>`,
  bread: `<path ${A(BR)} d="M10 30c0-10 10-14 22-14s22 4 22 14c0 3-2 5-5 5v15H15V35c-3 0-5-2-5-5z"/>`,
  flashlight: `<path ${A('#555')} d="M10 26h24v12H10z"/><path ${A(YE)} d="M34 22l10-6v32l-10-6z"/><path ${S} d="M50 22l6-4M52 32h7M50 42l6 4"/>`,
  battery: `<rect x="10" y="20" width="40" height="24" rx="3" ${A(GR)}/><rect x="50" y="27" width="5" height="10" fill="currentColor"/><path ${S} d="M22 32h10M27 27v10"/>`,
  radio: `<rect x="8" y="22" width="48" height="32" rx="4" ${A(OR)}/><circle cx="22" cy="38" r="8" ${A('#fff')}/><path ${S} d="M36 32h12M36 40h12M16 22l26-12"/>`,
  map: `<path ${A(YE)} d="M8 16l16-6 16 6 16-6v38l-16 6-16-6-16 6z"/><path ${S} d="M24 10v38M40 16v38"/><path stroke="${RD}" stroke-width="3" fill="none" d="M14 36l6-6 8 4 8-8 8 6"/>`,
  key: `<circle cx="20" cy="32" r="10" ${A(YE)}/><path ${S} d="M30 32h26M48 32v8M54 32v6"/>`,
  door: `<rect x="16" y="8" width="32" height="50" rx="2" ${A(BR)}/><circle cx="40" cy="34" r="2.5" fill="currentColor"/>`,
  window: `<rect x="10" y="12" width="44" height="40" rx="2" ${A(BL)}/><path ${S} d="M32 12v40M10 32h44"/>`,
  stairs: `<path ${A('#999')} d="M8 56V46h12V36h12V26h12V16h12v40z"/>`,
  house: `<path ${A(OR)} d="M10 30L32 10l22 20v26H10z"/><rect x="27" y="38" width="10" height="18" fill="currentColor"/>`,
  car: `<path ${A(BL)} d="M6 40l6-14h30l10 10h6v10H6z"/><circle cx="18" cy="46" r="6" ${A('#fff')}/><circle cx="46" cy="46" r="6" ${A('#fff')}/><path ${S} d="M16 30h12v6H14M32 30h8l6 6H32z"/>`,
  bike: `<circle cx="16" cy="42" r="10" ${S}/><circle cx="48" cy="42" r="10" ${S}/><path ${S} d="M16 42l10-16h16l6 16M26 26l8 16 8-16M22 20h8M40 20l2 6"/>`,
  phone: `<rect x="20" y="6" width="24" height="52" rx="5" ${A('#333')}/><rect x="24" y="12" width="16" height="34" fill="${BL}"/><circle cx="32" cy="52" r="2" fill="#fff"/>`,
  backpack: `<path ${A(GR)} d="M16 24a16 16 0 0 1 32 0v30a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z"/><path ${S} d="M24 8h16v8M22 38h20v12H22z"/>`,
  rope: `<path ${S} d="M32 8c-14 0-14 10 0 10s14 10 0 10-14 10 0 10 14 10 0 10M32 48v10"/>`,
  fire: `<path ${A(OR)} d="M32 6c4 10 16 14 16 30a16 16 0 0 1-32 0c0-8 4-12 8-16 0 6 2 8 4 8 0-8 0-14 4-22z"/><path ${A(YE)} d="M32 34c3 4 6 6 6 11a6 6 0 0 1-12 0c0-5 3-7 6-11z"/><path ${S} d="M14 58h36"/>`,
  candle: `<rect x="24" y="26" width="16" height="30" ${A('#f4efe2')}/><path ${A(YE)} d="M32 8c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/><path ${S} d="M32 20v6"/>`,
  medicine: `<rect x="18" y="18" width="28" height="38" rx="3" ${A('#fff')}/><rect x="16" y="8" width="32" height="10" rx="2" ${A(RD)}/><path stroke="${RD}" stroke-width="5" d="M32 28v20M22 38h20"/>`,
  bandage: `<rect x="6" y="22" width="52" height="20" rx="10" transform="rotate(-30 32 32)" ${A('#f2c9a0')}/><rect x="24" y="24" width="16" height="16" transform="rotate(-30 32 32)" ${A('#fff')}/>`,
  clock: `<circle cx="32" cy="32" r="24" ${A('#fff')}/><path ${S} d="M32 18v14l10 6"/>`,
  book: `<path ${A(RD)} d="M10 12h20a4 4 0 0 1 4 4v40a4 4 0 0 0-4-4H10z"/><path ${A(BL)} d="M54 12H38a4 4 0 0 0-4 4v40a4 4 0 0 1 4-4h16z"/>`,
  chair: `<path ${S} d="M20 8v48M20 34h24v22M20 34h24"/><rect x="20" y="30" width="24" height="6" ${A(BR)}/>`,
  table: `<rect x="6" y="24" width="52" height="7" ${A(BR)}/><path ${S} d="M12 31v25M52 31v25"/>`,
  bed: `<path ${A(BL)} d="M6 36h52v12H6z"/><path ${S} d="M6 20v36M58 30v26"/><rect x="10" y="28" width="14" height="8" rx="3" ${A('#fff')}/>`,
  blanket: `<path ${A('#9b6bd6')} d="M8 14h48v36c-8 4-16-4-24 0s-16 4-24 0z"/><path ${S} d="M8 24h48"/>`,
  shoes: `<path ${A(BR)} d="M6 44V30h14l4 8 26 4c4 1 8 4 8 8v2H6z"/><path ${S} d="M20 30v8M26 40l4-4M32 41l4-4"/>`,
  jacket: `<path ${A(GR)} d="M22 8h20l14 10-6 10-6-4v32H20V24l-6 4-6-10z"/><path ${S} d="M32 12v44M22 8c2 6 6 8 10 8s8-2 10-8"/>`,
  hat: `<path ${A(OR)} d="M14 40c0-14 8-24 18-24s18 10 18 24z"/><path ${S} d="M6 40h52"/>`,
  glasses: `<circle cx="18" cy="34" r="10" ${A(BL)}/><circle cx="46" cy="34" r="10" ${A(BL)}/><path ${S} d="M28 32c2-2 6-2 8 0M8 30L4 24M56 30l4-6"/>`,
  dog: `<path ${A(BR)} d="M14 30h30v16H14z"/><path ${A(BR)} d="M42 22h12l4 8-6 4h-8z"/><path ${S} d="M16 46v10M24 46v10M36 46v10M42 46v10M14 32l-8-6M46 22l-2-8 6 6"/><circle cx="51" cy="27" r="1.6" fill="currentColor"/>`,
  cat: `<path ${A('#888')} d="M18 34a14 14 0 0 1 28 0v18H18z"/><path ${A('#888')} d="M20 26l2-12 8 8M44 26l-2-12-8 8"/><path ${S} d="M46 50c8 0 10-8 6-12"/><circle cx="27" cy="32" r="1.8" fill="currentColor"/><circle cx="37" cy="32" r="1.8" fill="currentColor"/>`,
  tree: `<path ${A(GR)} d="M32 6c12 0 20 8 20 18s-8 16-20 16-20-6-20-16 8-18 20-18z"/><path ${A(BR)} d="M28 40h8v18h-8z"/>`,
  sun: `<circle cx="32" cy="32" r="12" ${A(YE)}/><path ${S} d="M32 6v8M32 50v8M6 32h8M50 32h8M14 14l6 6M44 44l6 6M14 50l6-6M44 20l6-6"/>`,
  moon: `<path ${A(YE)} d="M40 8a24 24 0 1 0 16 36A20 20 0 0 1 40 8z"/>`,
  rain: `<path ${A('#bbb')} d="M16 36a10 10 0 0 1 2-20 14 14 0 0 1 26-2 10 10 0 0 1 4 22z"/><path stroke="${BL}" stroke-width="3.2" stroke-linecap="round" d="M20 44l-3 8M32 44l-3 8M44 44l-3 8"/>`,
  ladder: `<path ${S} d="M20 6v52M44 6v52M20 14h24M20 26h24M20 38h24M20 50h24"/>`,
  hammer: `<rect x="14" y="10" width="28" height="12" rx="2" ${A('#777')}/><path ${A(BR)} d="M28 22h6v36h-6z"/>`,
  box: `<path ${A(BR)} d="M8 22l24-10 24 10v26L32 58 8 48z"/><path ${S} d="M8 22l24 10 24-10M32 32v26"/>`,
  zombie: `<path ${A('#6f8f5a')} d="M22 22a10 10 0 0 1 20 0v6H22z"/><circle cx="32" cy="18" r="11" ${A('#8fb174')}/><circle cx="28" cy="17" r="2" fill="${RD}"/><circle cx="36" cy="18" r="2" fill="${RD}"/><path ${S} d="M28 24l2-1 2 1 2-1 2 1M24 32v24M40 32v24M24 36L6 34M40 36l18-2M26 56l-4 4M38 56l4 4"/>`,
};

const ACT = {
  run: fig({ h: [38, 12], s: [36, 20], p: [30, 36], le: [44, 26], lh: [50, 20], re: [28, 26], rh: [20, 30], lk: [40, 44], lf: [36, 56], rk: [22, 42], rf: [12, 44] }),
  walk: fig({ h: [32, 10], s: [32, 18], p: [32, 36], le: [36, 28], lh: [38, 36], re: [28, 28], rh: [26, 36], lk: [36, 46], lf: [40, 58], rk: [28, 46], rf: [24, 58] }),
  hide: `<rect x="34" y="18" width="24" height="40" ${A(BR)}/>` + fig({ h: [26, 22], s: [26, 30], p: [24, 44], le: [32, 30], lh: [34, 26], re: [30, 36], rh: [34, 34], lk: [30, 50], lf: [26, 58], rk: [18, 50], rf: [20, 58] }),
  jump: fig({ h: [32, 8], s: [32, 16], p: [32, 32], le: [24, 10], lh: [20, 4], re: [40, 10], rh: [44, 4], lk: [24, 38], lf: [26, 46], rk: [40, 38], rf: [38, 46] }, `<path ${S} d="M16 58h32"/>`),
  climb: `<path ${S} d="M22 4v56M44 4v56M22 12h22M22 24h22M22 36h22M22 48h22"/>` + fig({ h: [33, 14], s: [33, 21], p: [33, 36], le: [26, 16], lh: [24, 12], re: [40, 20], rh: [44, 24], lk: [26, 42], lf: [24, 48], rk: [40, 40], rf: [44, 36] }),
  sleep: `<path ${A(BL)} d="M4 46h56v8H4z"/>` + `<circle cx="12" cy="40" r="5.5" ${A(OR)}/><path ${S} d="M18 42h34M30 42l4-6"/><path ${S} d="M40 10h8l-8 8h8M50 22h6l-6 6h6"/>`,
  eat: fig({ h: [32, 14], s: [32, 22], p: [32, 40], le: [24, 30], lh: [30, 20], re: [40, 30], rh: [44, 36], lk: [28, 50], lf: [26, 58], rk: [36, 50], rf: [38, 58] }, `<circle cx="30" cy="20" r="3" fill="${RD}"/>`),
  drink: fig({ h: [32, 14], s: [32, 22], p: [32, 40], le: [24, 28], lh: [28, 18], re: [40, 30], rh: [42, 38], lk: [28, 50], lf: [26, 58], rk: [36, 50], rf: [38, 58] }, `<path ${A(BL)} d="M26 10l4-2 4 8-4 2z"/>`),
  look: fig({ h: [30, 14], s: [30, 22], p: [30, 40], le: [36, 18], lh: [36, 12], re: [24, 30], rh: [22, 38], lk: [26, 50], lf: [24, 58], rk: [34, 50], rf: [36, 58] }, `<path ${S} d="M42 12l12-4M42 16h14"/>`),
  listen: fig({ h: [30, 14], s: [30, 22], p: [30, 40], le: [36, 18], lh: [34, 12], re: [24, 30], rh: [22, 38], lk: [26, 50], lf: [24, 58], rk: [34, 50], rf: [36, 58] }, `<path ${S} d="M42 10c4 3 4 9 0 12M48 6c7 5 7 15 0 20"/>`),
  shout: fig({ h: [24, 16], s: [24, 24], p: [24, 42], le: [30, 20], lh: [28, 14], re: [18, 32], rh: [16, 40], lk: [20, 50], lf: [18, 58], rk: [28, 50], rf: [30, 58] }, `<path ${S} d="M36 10l14-6M36 16h18M36 22l14 6"/>`),
  quiet: `<circle cx="32" cy="30" r="20" ${A(YE)}/><path ${S} d="M24 24h4M36 24h4M26 40h12"/><path ${A('#f2c9a0')} d="M29 58V30c0-4 6-4 6 0v28z"/>`,
  open: `<path ${A(BR)} d="M18 8l18 6v44l-18-6z"/><path ${S} d="M36 8h12v50H36"/>` + `<circle cx="52" cy="24" r="4" ${A(OR)}/><path ${S} d="M52 28v14l-12-4"/>`,
  close: `<rect x="14" y="8" width="26" height="50" ${A(BR)}/><path ${S} d="M46 32h12M50 26l-6 6 6 6"/>`,
  push: `<rect x="44" y="18" width="16" height="40" ${A('#999')}/>` + fig({ h: [24, 16], s: [26, 24], p: [22, 40], le: [34, 26], lh: [44, 26], re: [34, 32], rh: [44, 34], lk: [16, 48], lf: [8, 58], rk: [28, 48], rf: [30, 58] }),
  pull: `<rect x="4" y="26" width="16" height="30" ${A(BR)}/>` + fig({ h: [42, 14], s: [40, 22], p: [44, 38], le: [30, 28], lh: [20, 32], re: [30, 34], rh: [20, 38], lk: [50, 46], lf: [56, 58], rk: [40, 48], rf: [36, 58] }),
  carry: `<rect x="20" y="22" width="24" height="18" ${A(BR)}/>` + fig({ h: [32, 10], s: [32, 18], p: [32, 40], le: [24, 26], lh: [22, 34], re: [40, 26], rh: [42, 34], lk: [28, 50], lf: [26, 58], rk: [36, 50], rf: [38, 58] }),
  throw: fig({ h: [26, 14], s: [26, 22], p: [26, 40], le: [20, 14], lh: [24, 6], re: [34, 28], rh: [40, 24], lk: [20, 50], lf: [16, 58], rk: [32, 50], rf: [36, 58] }, `<circle cx="50" cy="14" r="5" ${A(YE)}/><path ${S} d="M30 6c8-4 14 0 16 4"/>`),
  wait: `<path ${A('#f2c9a0')} d="M20 58V30c0-3 5-3 5 0V12c0-3 5-3 5 0v16-20c0-3 5-3 5 0v20-16c0-3 5-3 5 0v20-8c0-3 5-3 5 0v16c0 10-6 18-14 18z"/>`,
  call: fig({ h: [30, 14], s: [30, 22], p: [30, 40], le: [36, 22], lh: [36, 14], re: [24, 30], rh: [22, 38], lk: [26, 50], lf: [24, 58], rk: [34, 50], rf: [36, 58] }, `<rect x="35" y="8" width="6" height="12" rx="1" fill="currentColor"/><path ${S} d="M46 8c3 2 3 6 0 8M50 4c5 4 5 12 0 16"/>`),
  write: `<path ${A('#fff')} d="M10 14h32v44H10z"/><path ${S} d="M16 24h20M16 32h20M16 40h12"/><path ${A(YE)} d="M50 8l6 6-22 22-8 2 2-8z"/>`,
  read: `<path ${A('#fff')} d="M6 20c10-4 18-2 26 4 8-6 16-8 26-4v32c-10-4-18-2-26 4-8-6-16-8-26-4z"/><path ${S} d="M32 24v32"/>`,
  cook: `<path ${A('#777')} d="M12 30h40v8a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12z"/><path ${S} d="M4 32h8M52 32h8M24 22c0-4 4-4 4-8M36 22c0-4 4-4 4-8"/><path ${A(OR)} d="M20 58c2-4 6-4 6-8 3 3 4 5 6 8 2-3 4-5 6-8 0 4 4 4 6 8z"/>`,
  wash: `<path ${A(BL)} d="M8 34h48l-6 20H14z"/><path ${S} d="M22 30c0-8 6-10 6-18M36 30c0-8 6-10 6-18"/><circle cx="48" cy="16" r="3" ${S}/><circle cx="54" cy="24" r="2" ${S}/>`,
  help: fig({ h: [32, 14], s: [32, 22], p: [32, 40], le: [22, 14], lh: [18, 4], re: [42, 14], rh: [46, 4], lk: [28, 50], lf: [26, 58], rk: [36, 50], rf: [38, 58] }, `<path ${S} d="M10 10l4 4M54 10l-4 4"/>`),
  think: fig({ h: [28, 22], s: [28, 30], p: [28, 46], le: [34, 34], lh: [32, 26], re: [22, 38], rh: [22, 44], lk: [24, 54], lf: [22, 60], rk: [32, 54], rf: [34, 60] }, `<circle cx="44" cy="10" r="6" ${S}/><circle cx="38" cy="20" r="2.5" ${S}/>`),
  cry: `<circle cx="32" cy="30" r="20" ${A(YE)}/><path ${S} d="M24 26h4M36 26h4M26 42c4-4 8-4 12 0"/><path fill="${BL}" d="M24 30c2 4 3 6 3 8a3 3 0 0 1-6 0c0-2 1-4 3-8zM40 30c2 4 3 6 3 8a3 3 0 0 1-6 0c0-2 1-4 3-8z"/>`,
  laugh: `<circle cx="32" cy="30" r="20" ${A(YE)}/><path ${S} d="M22 26c2-3 6-3 8 0M34 26c2-3 6-3 8 0"/><path ${A(RD)} d="M22 34h20c0 8-4 12-10 12s-10-4-10-12z"/>`,
  point: fig({ h: [20, 14], s: [20, 22], p: [20, 40], le: [32, 22], lh: [44, 22], re: [14, 30], rh: [12, 38], lk: [16, 50], lf: [14, 58], rk: [24, 50], rf: [26, 58] }, `<path ${S} d="M50 22h8M54 18l4 4-4 4"/>`),
};

// Ilustraciones 3D de Fluent Emoji (Microsoft, licencia MIT) en img/pics; los SVG de abajo quedan de respaldo.
const IMG = new Set('apple backpack bandage battery bed bike book box bread bucket call candle car cat chair climb clock cook cry dance dog door drink eat fire flashlight food glasses hammer hat help hide house jacket key ladder laugh lift listen lock look map medicine moon phone play point quiet radio rain read rope run shoes shout sleep socks sun swim tent think tree wait walk wash water window write zombie'.split(' '));
export const picSrc = id => IMG.has(id) ? `img/pics/${id}.png` : null;
export const pic = (id, size = 64) => {
  if (IMG.has(id)) return `<img class="pic" src="img/pics/${id}.png" width="${size}" height="${size}" alt="" draggable="false">`;
  const b = OBJ[id] || ACT[id]; if (!b) return '';
  return `<svg class="pic" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${b}</svg>`;
};
export const picIds = { objects: Object.keys(OBJ), actions: Object.keys(ACT) };
