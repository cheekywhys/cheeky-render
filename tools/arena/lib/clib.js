// tools/arena/lib/clib.js — the COUNTRY LIBRARY of the arena videos (LONG_RULES §3).
// Each country = BASE (exact flag, name, short code, idle face: mouth / brows, ball size) + WARDROBE (outfit sets by name)
// + THEMES (which outfit set a video wears: national, winter, football, historical …). A drawn country stays forever;
// new outfits are added with CLIB.wear(id, theme, fn). Load order: d2/art.js, d2/fr_art.js, d2/fu_art.js, d2/fu_face.js,
// then this file, then lib/flags_*.js and lib/<theme>_*.js, then arena_art.js.
//   CLIB.add(id, { name, code, flag, asp, ballw, mouth, brow, mouthY, r, halo, face:[dx,dy] })   — base (flag registered into FUA.FLAG)
//   CLIB.wear(id, theme, t => ({ under:[], over:[], props:[] }))                 — one outfit of the wardrobe
//   CLIB.outfit(id, t, theme?) → { under, over, props, mouth, brow, mouthY }       — what a scene draws (falls back to 'national')
window.CLIB = (() => {
  const { lerp, INK } = ART, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const base = {}, ward = {}, NAME = {}, CODE = {};
  const THEMES = { national: 'national costume', winter: 'winter', football: 'football', historical: 'historical' };
  let theme = 'national';
  function add(id, o) {
    base[id] = Object.assign(base[id] || {}, o);
    if (o.name) NAME[id] = o.name; if (o.code) CODE[id] = o.code;
    if (o.flag) FUA.FLAG[id] = o.flag; if (o.asp) FUA.ASP[id] = o.asp; if (o.ballw) FUA.BALLW[id] = o.ballw;
    if (o.face) (FUA.FACEOFF = FUA.FACEOFF || {})[id] = o.face;   // 12.12: face moved off the flag's emblem ([dx, dy]·r, d2/fu_face.js)
  }
  function wear(id, th, fn) { (ward[id] = ward[id] || {})[th] = fn; }
  function outfit(id, t, th = theme) {
    const w = ward[id] || {}, f = w[th] || w.national, o = f ? f(t) : {}, b = base[id] || {};
    return Object.assign({ mouth: b.mouth, brow: b.brow, mouthY: b.mouthY }, o);
  }
  const has = (id, th = theme) => !!(ward[id] && ward[id][th]);
  // shared drawing helpers of the library
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st, x1 = x, y1 = y) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const mixHex = (h1, h2, u) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), m = s => Math.round(lerp(a >> s & 255, b >> s & 255, u));
    return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`; };
  const V3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + i * w / 3, y, w / 3 + 1, h); });
  const H3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 1); });
  const starN = (c, x, y, R, n, inner = .45, rot = -PI / 2) => { c.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = rot + i * PI / n, rr = i % 2 ? R * inner : R; c[i ? 'lineTo' : 'moveTo'](x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); };
  const stroke = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
  const U = { grad, rgrad, hexA, mixHex, V3, H3, starN, stroke };
  return { add, wear, outfit, has, base, ward, NAME, CODE, THEMES, U, get theme() { return theme; }, set theme(v) { theme = v; } };
})();
