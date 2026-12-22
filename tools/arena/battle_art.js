// tools/arena/battle_art.js — BART: shared drawing helpers of the battle engine (icons, metals, glows, flag palettes, crowd sprites).
// Used by every battle_w_* / battle_a_* / battle_arena_* module. Ball-local convention as in d2/fu_face.js: centre 0,0, radius r, y down, eye line −0.13 r.
window.BART = (() => {
  const INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rad = (c, x, y, r0, r1, st, x1 = x, y1 = y) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const ink = (c, w, P) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; P ? c.stroke(P) : c.stroke(); };
  const fillInk = (c, P, fill, w) => { c.fillStyle = fill; c.fill(P); ink(c, w, P); };
  // metals and woods along a direction (x0,y0)→(x1,y1)
  const STEEL = [[0, '#F4F7FB'], [.35, '#B9C3D2'], [.6, '#7D889B'], [1, '#495266']], GOLD = [[0, '#FFF4B8'], [.4, '#F5C542'], [.75, '#C8901A'], [1, '#7A5208']];
  const WOOD = [[0, '#C98B4E'], [.5, '#9A5B2A'], [1, '#5E3416']];
  const glow = (c, x, y, r, col, a = .8) => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, x, y, 0, r, [[0, hexA(col, a)], [.4, hexA(col, a * .45)], [1, hexA(col, 0)]]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
  function hexA(hex, a) { if (hex[0] !== '#') return hex; const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
  const sparkle = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.restore(); };
  // ---------- ICON TILE: rounded gem-like square (size s, centred), a coloured glow behind, bevel, gloss, the picture drawn by pic(c, s) inside
  const RARITY = { gold: ['#FFE27A', '#E08A12', '#6B3A00'], purple: ['#D9A4FF', '#7A2BD6', '#2A0A55'], blue: ['#9FE0FF', '#1F7FE0', '#0A2A66'], red: ['#FF9C8A', '#D8322A', '#5A0A0A'],
    green: ['#B8F59A', '#2EA84A', '#0A4A1C'], teal: ['#9FF5E6', '#14A89A', '#063F3A'], grey: ['#D5D9E0', '#8A93A3', '#3A4050'] };
  function tile(c, s, rar, pic, t = 0, o = {}) {
    const [hi, mid, lo] = RARITY[rar] || RARITY.blue, h = s / 2, rr = s * .2;
    c.save();
    if (!o.noGlow) { const a = .55 + .2 * sin(t * 4); glow(c, 0, 0, s * .95, mid, a); }
    const box = new Path2D(); box.roundRect(-h, -h, s, s, rr);
    c.fillStyle = lin(c, 0, -h, 0, h, [[0, hi], [.45, mid], [1, lo]]); c.fill(box);
    // inner vignette + rays
    const ga = c.globalAlpha; c.save(); c.clip(box); c.globalAlpha = ga * .28; c.fillStyle = '#FFFFFF'; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .3; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s, a, a + .14); c.closePath(); c.fill(); }
    c.globalAlpha = ga; c.fillStyle = rad(c, 0, 0, s * .2, s * .75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); c.fillRect(-h, -h, s, s);
    pic(c, s * .82, t);
    // gloss across the top
    c.globalCompositeOperation = 'source-over'; c.fillStyle = lin(c, 0, -h, 0, 0, [[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.ellipse(-s * .05, -h * .62, s * .5, s * .24, -.12, 0, TAU); c.fill();
    c.restore();
    // bevel rim: light top-left, dark bottom-right, then the ink edge
    c.lineWidth = s * .07; c.strokeStyle = lin(c, -h, -h, h, h, [[0, 'rgba(255,255,255,.85)'], [.5, hexA(mid, .9)], [1, 'rgba(0,0,0,.55)']]); c.stroke(box);
    c.lineWidth = s * .045; c.strokeStyle = INK; c.stroke(box);
    if (o.grey) { c.fillStyle = 'rgba(40,44,56,.62)'; c.fill(box); }
    sparkle(c, h * .62, -h * .62, s * .09, .65 + .35 * sin(t * 5 + s));
    c.restore(); }
  // a cooldown ring around a tile: u = 0..1 charged (grey veil over the uncharged part, a bright edge)
  function cooldown(c, s, u) { if (u >= 1) return; const h = s / 2; c.save(); const box = new Path2D(); box.roundRect(-h, -h, s, s, s * .2); c.clip(box);
    c.fillStyle = 'rgba(20,24,34,.68)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s, -Math.PI / 2 + u * TAU, -Math.PI / 2 + TAU); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = s * .05; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(-Math.PI / 2 + u * TAU) * s, sin(-Math.PI / 2 + u * TAU) * s); c.stroke(); c.restore(); }
  // ---------- flag palettes (crit paint, crowd banners)
  const PAL = { UA: ['#0057B7', '#FFD700'], EG: ['#CE1126', '#FFFFFF', '#000000'], US: ['#B22234', '#FFFFFF', '#3C3B6E'], JP: ['#FFFFFF', '#BC002D'], MX: ['#006847', '#FFFFFF', '#CE1126'],
    FR: ['#0055A4', '#FFFFFF', '#EF4135'], AU: ['#012169', '#FFFFFF', '#E4002B'], KR: ['#FFFFFF', '#CD2E3A', '#0047A0'] };
  const paint = id => (PAL[id] || ['#FFFFFF', '#888888']).filter(c => c !== '#FFFFFF' || id === 'JP' || id === 'KR');
  // ---------- crowd: little flag balls pre-rendered once per country (two looks), drawn with drawImage
  const SPR = {};
  function sprite(id, k) { const key = id + k; if (SPR[key]) return SPR[key]; const S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
    const r = 38; c.save(); c.translate(S / 2, S / 2); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.save(); c.clip();
    const fl = FUA.FLAG[id]; if (fl) { const asp = (FUA.ASP && FUA.ASP[id]) || 1.5, h = 2 * r, w = Math.max(2 * r, h * asp); fl(c, -w / 2, -r, w, h); } else { c.fillStyle = '#999'; c.fillRect(-r, -r, 2 * r, 2 * r); }
    c.fillStyle = rad(c, -r * .35, -r * .45, r * .1, r * 1.3, [[0, 'rgba(255,255,255,.35)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.35)']]); c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    const lx = k ? 4 : -4; if (k !== 2) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 12, -6, 8.5, 10.5, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(s * 12 + lx, -4, 4.4, 0, TAU); c.fillStyle = INK; c.fill(); }
    c.restore(); SPR[key] = cv; return cv; }
  // big outlined number (crit), centred at x, y
  function bigNum(c, s, x, y, size, fill = '#FF2B2B', a = 1) { c.save(); c.globalAlpha *= a; c.font = `900 ${size}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = '#2A0408'; c.strokeText(s, x, y); c.fillStyle = lin(c, 0, y - size / 2, 0, y + size / 2, [[0, '#FFD0C8'], [.35, fill], [1, '#8E0A10']]); c.fillText(s, x, y); c.restore(); }
  // a hand at (hx, hy) holding at angle a (ball-local), arm from the ball's edge — FUF.glove
  const hand = (c, r, hx, hy, a, kind = 'grip', o = {}) => FUF.glove(c, o.ax ?? (hx > 0 ? .78 : -.78) * r, o.ay ?? .32 * r, hx, hy, (o.s || .44) * r, a, kind, { sleeve: o.sleeve, bend: o.bend || 0 });
  // a melee swing: rest a0 → wound up a1 at the strike moment w (phase 0..1) → follow-through a2 quickly → back to a0. Returns [angle, strike flash 0..1]
  const eo = u => 1 - (1 - u) * (1 - u), ei = u => u * u;
  function swing(p, w, a0, a1, a2) { if (p < 0) return [a0, 0]; if (p < w) return [a0 + (a1 - a0) * eo(p / w), 0];
    const q = (p - w) / Math.max(.01, 1 - w); if (q < .22) return [a1 + (a2 - a1) * eo(q / .22), 1 - q / .22]; return [a2 + (a0 - a2) * ei((q - .22) / .78), 0]; }
  // a motion trail arc (the blade's path) from angle b0 to b1 at radius rr, fading
  function trail(c, rr, b0, b1, col, wdt, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = wdt; c.beginPath(); c.arc(0, 0, rr, Math.min(b0, b1), Math.max(b0, b1)); c.stroke();
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = wdt * .35; c.stroke(); c.restore(); }
  return { swing, trail, eo, ei, INK, TAU, lin, rad, ink, fillInk, STEEL, GOLD, WOOD, glow, hexA, sparkle, tile, cooldown, RARITY, PAL, paint, sprite, bigNum, hand };
})();
