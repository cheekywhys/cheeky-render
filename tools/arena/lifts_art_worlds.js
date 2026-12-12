// tools/arena/lifts_art_worlds.js — «ЛИФТЫ» long_lifts_1: what differs per world (on top of lifts_art.js, which stays the volcano art):
// platforms in the world's tone (volcano glass | jungle mossy stone | ice floe | space glowing slab), the rails' colour, the threats with
// their warnings (lava = LFA; parrots: leaves+feathers along the band → the flock; icicles: shaking + a growing shadow → the fall → shards;
// black hole: stardust swirling along the band → the pull streaks), the end of a fall (water / ice splash / the vortex), particles.
// Every warning must read WITHOUT sound (card «ЧТО МОЖЕТ ПОЙТИ НЕ ТАК»).
window.LFW = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const C = LIFTS_CORE, { grad, rgrad } = CLIB.U, seg = (t, a, b) => cl((t - a) / (b - a));
  const RAIL = { volcano: null, jungle: ['rgba(40,30,16,.85)', 'rgba(150,230,120,', 'rgba(120,220,90,.3)'], ice: ['rgba(40,60,90,.75)', 'rgba(200,240,255,', 'rgba(170,230,255,.35)'], space: ['rgba(30,14,60,.8)', 'rgba(230,140,255,', 'rgba(170,120,255,.4)'] };
  function rails(c, R, t) {
    const w = C.W_(R); if (R.world === 'volcano') return LFA.rails(c, R, t); const P = RAIL[R.world];
    for (let k = 0; k < w.cols; k++) { const x = w.colX[k], d = w.dirs[k], v = C.speedOf(w, k); c.save();
      c.fillStyle = P[0]; c.fillRect(x - 13, -10, 6, 1100); c.fillRect(x + 7, -10, 6, 1100);
      if (R.world === 'jungle') { c.strokeStyle = 'rgba(60,110,40,.8)'; c.lineWidth = 4; c.beginPath(); for (let y = -20; y < 1100; y += 20) c.lineTo(x + 9 * sin(y * .05 + k), y); c.stroke(); }   // a liana wound round the girder
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let n = -1; n < 14; n++) { const y = ((n * 84 + t * v * d) % 1176 + 1176) % 1176 - 48, a = .22 + .14 * sin(t * 3 + n);
        c.strokeStyle = P[1] + a + ')'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 10, y + d * 8); c.lineTo(x, y - d * 4); c.lineTo(x + 10, y + d * 8); c.stroke(); }
      c.restore(); }
  }
  const slab = (w, h, rr) => { const hw = w / 2, hh = h / 2, b = new Path2D(); b.moveTo(-hw + rr, -hh); b.arcTo(hw, -hh, hw, hh, rr); b.arcTo(hw, hh, -hw, hh, rr); b.arcTo(-hw, hh, -hw, -hh, rr); b.arcTo(-hw, -hh, hw, -hh, rr); b.closePath(); return b; };
  // ---------------- platforms ----------------
  function platform(c, p, t, world, o = {}) {
    if (world === 'volcano') return LFA.platform(c, p, t, o);
    const { x, y, w, h } = p, fadeLow = 1 - seg(y, 960, 1030); if (fadeLow <= 0) return;
    const hw = w / 2, hh = h / 2; c.save(); c.translate(x, y + hh); c.rotate(p.tilt); c.globalAlpha *= fadeLow;
    c.fillStyle = '#2A2228'; c.fillRect(-14, hh - 2, 28, 16); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-14, hh - 2, 28, 16);
    if (world === 'jungle') {   // a carved stone slab, moss on top hanging over the edges
      const b = slab(w, h, 6); c.fillStyle = grad(c, 0, -hh, 0, hh, [[0, '#B9A684'], [.5, '#8C7A5C'], [1, '#5E5040']]); c.fill(b);
      c.save(); c.clip(b); c.strokeStyle = 'rgba(60,45,30,.55)'; c.lineWidth = 2; for (const u of [-.45, .05, .5]) { c.beginPath(); c.moveTo(u * hw, -hh + 8); c.lineTo(u * hw + 4, hh); c.stroke(); }
      c.beginPath(); c.moveTo(-hw, 3); c.lineTo(hw, 3); c.stroke(); c.restore();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(b);
      c.fillStyle = '#5DA83A'; c.beginPath(); c.moveTo(-hw - 2, -hh + 7); for (let i = 0; i <= 14; i++) { const u = -hw + i / 14 * w; c.quadraticCurveTo(u - 6, -hh - 6 - 3 * hash(i), u, -hh + 2); } c.lineTo(hw + 2, -hh + 7); c.closePath(); c.fill();
      c.fillStyle = '#7CC84A'; for (let i = 0; i < 6; i++) { const u = -hw + 12 + i * (w - 24) / 5; c.beginPath(); c.ellipse(u, -hh + 1, 10, 3.5, 0, 0, TAU); c.fill(); }
      c.strokeStyle = '#4C8C2E'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * (hw - 10), -hh + 4); c.quadraticCurveTo(s * (hw + 4), 0, s * (hw - 2), hh + 10 + 4 * sin(t * 2 + s)); c.stroke(); }   // moss hanging over the ends
    } else if (world === 'ice') {   // a floe: glassy blue ice, a snow cap, little icicles underneath
      const b = slab(w, h, 9); c.fillStyle = grad(c, 0, -hh, 0, hh, [[0, 'rgba(235,250,255,.95)'], [.35, 'rgba(150,215,245,.85)'], [1, 'rgba(70,150,210,.8)']]); c.fill(b);
      c.save(); c.clip(b); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(-hw + 30, -hh); c.lineTo(-hw + 50, -hh); c.lineTo(-hw + 30, hh); c.lineTo(-hw + 12, hh); c.fill(); c.restore();
      c.strokeStyle = 'rgba(30,60,100,.9)'; c.lineWidth = 2.5; c.stroke(b);
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-hw + 2, -hh + 4); for (let i = 0; i <= 10; i++) { const u = -hw + i / 10 * w; c.quadraticCurveTo(u - 9, -hh - 7, u, -hh + 2); } c.lineTo(hw - 2, -hh + 4); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120,170,210,.8)'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = 'rgba(200,240,255,.9)'; for (let i = 0; i < 7; i++) { const u = -hw + 16 + i * (w - 32) / 6, L = 10 + 12 * hash(i * 2.2); c.beginPath(); c.moveTo(u - 5, hh - 2); c.lineTo(u, hh + L); c.lineTo(u + 5, hh - 2); c.fill(); }
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.8)'; const gx = -hw * .3 + 20 * sin(t * .7); c.beginPath(); c.ellipse(gx, -hh + 3, 18, 2.5, 0, 0, TAU); c.fill(); c.restore();
    } else {   // space: a dark crystal slab with a neon edge and an inner glow
      const b = slab(w, h, 8), pul = .6 + .4 * sin(t * 3 + x * .01);
      c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = 'rgba(120,230,255,.9)'; c.shadowBlur = 18 * pul; c.strokeStyle = `rgba(120,230,255,${.6 + .3 * pul})`; c.lineWidth = 4; c.stroke(b); c.restore();
      c.fillStyle = grad(c, 0, -hh, 0, hh, [[0, '#4A3A8A'], [.5, '#2A1E5A'], [1, '#160E34']]); c.fill(b);
      c.save(); c.clip(b); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, -hw, 0, hw, 0, [[0, 'rgba(255,90,220,0)'], [.5, `rgba(255,90,220,${.35 * pul})`], [1, 'rgba(255,90,220,0)']]); c.fillRect(-hw, -2, w, 6);
      for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(255,255,255,${.5 * (.5 + .5 * sin(t * 4 + i * 1.9))})`; c.beginPath(); c.arc(-hw + 20 + i * 37, -hh + 9 + 8 * hash(i), 1.6, 0, TAU); c.fill(); } c.restore();
      c.strokeStyle = 'rgba(200,250,255,.95)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-hw + 6, -hh + 1.5); c.lineTo(hw - 6, -hh + 1.5); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2; c.stroke(b);
    }
    c.restore();
  }
  // ---------------- threats ----------------
  const PAR = ['#E8322A', '#2E9BE8', '#F2C21B', '#36B54A'];
  function parrot(c, x, y, s, dir, t, i) {   // a chunky cartoon parrot, flapping
    c.save(); c.translate(x, y); c.scale(dir * s, s); const fl = sin(t * 26 + i * 1.7), col = PAR[i % 4];
    c.lineWidth = 2.5; c.strokeStyle = INK;
    c.fillStyle = PAR[(i + 2) % 4]; c.beginPath(); c.moveTo(-18, 2); c.lineTo(-44, 10); c.lineTo(-40, -2); c.closePath(); c.fill(); c.stroke();   // tail
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 22, 13, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(18, -6, 10, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#FFE9A8'; c.beginPath(); c.moveTo(26, -8); c.quadraticCurveTo(38, -4, 28, 4); c.closePath(); c.fill(); c.stroke();   // beak
    c.fillStyle = '#fff'; c.beginPath(); c.arc(20, -9, 3.6, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(21, -9, 1.8, 0, TAU); c.fill();
    c.fillStyle = PAR[(i + 1) % 4]; c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(0, -30 * fl - 6, 14, -4); c.closePath(); c.fill(); c.stroke();   // the wing
    c.restore(); }
  function feather(c, x, y, a, s, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 10 * s, 3.5 * s, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-10 * s, 0); c.lineTo(10 * s, 0); c.stroke(); c.restore(); }
  function leaf(c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#4FA83A'; c.strokeStyle = '#1F4A18'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-12 * s, 0); c.quadraticCurveTo(0, -8 * s, 12 * s, 0); c.quadraticCurveTo(0, 8 * s, -12 * s, 0); c.fill(); c.stroke(); c.restore(); }
  function threat(c, h, t) {
    if (h.kind === 'lava') { if (h.ph === 'warn') LFA.lavaWarn(c, h, t); else LFA.lavaJet(c, h, t); return; }
    if (h.kind === 'parrots') { const ym = (h.y0 + h.y1) / 2, hb = (h.y1 - h.y0) / 2, side = h.dir > 0 ? h.xa - 120 : h.xb + 120;
      if (h.ph === 'warn') {   // leaves + feathers sweep along the band from the flock's side; a faint green band
        c.save(); c.fillStyle = `rgba(150,255,120,${.10 * ease.o(h.u)})`; c.fillRect(h.xa - 40, h.y0, h.xb - h.xa + 80, h.y1 - h.y0); c.restore();
        for (let i = 0; i < 22; i++) { const q = (h.u * 1.3 + hash(i * 3.3)) % 1, x = side + h.dir * q * (h.xb - h.xa + 240), y = ym + (hash(i * 7.7) - .5) * 1.7 * hb + 10 * sin(t * 6 + i);
          i % 3 ? leaf(c, x, y, t * 5 + i, .9 + .4 * hash(i)) : feather(c, x, y, t * 7 + i, 1, PAR[i % 4]); } return; }
      for (let i = 0; i < 11; i++) { const dx = (hash(i * 5.1) - .5) * 260 - h.dir * i * 8, dy = (hash(i * 2.9) - .5) * 1.5 * hb;   // the flock
        parrot(c, h.x + dx, ym + dy + 6 * sin(t * 13 + i), .95 + .3 * hash(i * 1.3), h.dir, t, i); }
      for (let i = 0; i < 10; i++) { const x = h.x - h.dir * (160 + 70 * i * hash(i)), y = ym + (hash(i * 9.1) - .5) * 1.6 * hb; feather(c, x, y + 30 * (1 - h.u), t * 9 + i, .9, PAR[i % 4]); }
      return; }
    if (h.kind === 'icicles') { const x = h.x, L = 150, base = h.tip - L;
      if (h.ph === 'warn') {   // the icicle shakes at the top; its shadow grows on the band below
        const sh = 4 * sin(t * 60) * ease.i(h.u); icicle(c, x + sh, -40 + 30 * h.u, L);
        c.save(); c.fillStyle = `rgba(20,40,80,${.45 * h.u})`; c.beginPath(); c.ellipse(x, h.y1 - 10, 30 + 40 * h.u, 9 + 5 * h.u, 0, 0, TAU); c.fill();
        c.strokeStyle = `rgba(160,220,255,${.5 * h.u})`; c.setLineDash([10, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, h.y1 - 20); c.stroke(); c.restore(); return; }
      if (h.ph === 'hit') { icicle(c, x, base, L); for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(230,250,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 18 + i * 12, base - 20 - 60 * hash(i)); c.lineTo(x - 18 + i * 12, base - 90 - 60 * hash(i)); c.stroke(); } return; }
      const u = seg(h.v - .3, 0, .6); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (hash(i * 3.7) - .5) * 2.8, d = 140 * ease.o(u); c.save(); c.globalAlpha = 1 - u; c.translate(x + cos(a) * d, h.y1 + sin(a) * d * .6 + 220 * u * u); c.rotate(i + u * 6); c.fillStyle = '#E6F8FF'; c.strokeStyle = 'rgba(40,80,130,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -12); c.lineTo(6, 0); c.lineTo(0, 12); c.lineTo(-6, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      return; }
    if (h.kind === 'blackhole') { const ym = (h.y0 + h.y1) / 2, hb = (h.y1 - h.y0) / 2, k = h.ph === 'warn' ? ease.o(h.u) : 1, fade = h.ph === 'fade' ? 1 - seg(h.v - .9, 0, .6) : 1, HX = 938;
      c.save(); c.globalCompositeOperation = 'lighter';
      // the band glow with SOFT edges (owner 12.12: no hard stripe): a blurred fill, blur in device px (follows the camera zoom)
      c.save(); c.filter = `blur(${Math.max(2, 34 * c.getTransform().a).toFixed(1)}px)`; c.fillStyle = `rgba(170,110,255,${.14 * k * fade})`; c.fillRect(h.xa + 30, h.y0 + 24, h.xb - h.xa - 60, h.y1 - h.y0 - 48); c.restore();
      for (let i = 0; i < 70; i++) { const q = hash(i * 1.37), x0 = h.xa + q * (h.xb - h.xa), sp = h.ph === 'warn' ? 1 : 3, a = t * 4 * sp + i;
        const x = x0 + 28 * cos(a) * k + (h.ph === 'hit' ? (HX - x0) * .25 * ((t * 1.5 + q) % 1) : 0), y = ym + (hash(i * 4.4) - .5) * 1.8 * hb + 18 * sin(a) * k;
        c.fillStyle = i % 3 ? `rgba(220,180,255,${.7 * k * fade})` : `rgba(120,240,255,${.8 * k * fade})`; c.beginPath(); c.arc(x, y, 2 + 1.5 * hash(i), 0, TAU); c.fill(); }
      if (h.ph !== 'warn') { c.strokeStyle = `rgba(210,160,255,${.45 * fade})`; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = h.xa + (i + .5) / 9 * (h.xb - h.xa), y = ym + (hash(i) - .5) * hb; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(lerp(x, HX, .5), y + 80, lerp(x, HX, .8), 860); c.stroke(); } }
      c.restore(); }
  }
  function icicle(c, x, top, L) { c.save(); c.fillStyle = grad(c, x - 18, 0, x + 18, 0, [[0, '#BFE8FF'], [.5, '#F4FCFF'], [1, '#8CCBF0']]); c.strokeStyle = 'rgba(30,70,120,.95)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x - 20, top); c.lineTo(x + 20, top); c.lineTo(x + 6, top + L * .7); c.lineTo(x, top + L); c.lineTo(x - 7, top + L * .6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  // ---------------- the end of a fall + the world's particles ----------------
  function splash(c, world, x, y, u) {
    if (u <= 0 || u >= 1) return;
    if (world === 'volcano') return LFA.puff(c, x, y, u, 1.3, true);
    if (world === 'space') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + u * 8, d = 90 * (1 - u); c.fillStyle = `rgba(230,180,255,${1 - u})`; c.beginPath(); c.arc(x + cos(a) * d, y + sin(a) * d * .5, 4, 0, TAU); c.fill(); } c.restore(); return; }
    const col = world === 'jungle' ? ['#9FE9E0', '#E8FFFF'] : ['#CFF2FF', '#FFFFFF'];
    c.save(); for (let i = 0; i < 12; i++) { const a = -PI / 2 + (hash(i * 4.1) - .5) * 2.2, d = 130 * ease.o(u) * (.5 + hash(i)); c.globalAlpha = 1 - u; c.fillStyle = col[i % 2]; c.strokeStyle = 'rgba(30,80,110,.7)'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(x + cos(a) * d, y + sin(a) * d * .9 + 300 * u * u, 8 * (1 - u * .4), 0, TAU); c.fill(); c.stroke(); }
    c.globalAlpha = .8 * (1 - u); c.strokeStyle = col[1]; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 8, 40 + 90 * u, 10 + 16 * u, 0, 0, TAU); c.stroke(); c.restore();
  }
  function particles(c, world, t) {
    if (world === 'volcano') return LFA.embers(c, t);
    c.save(); const n = world === 'space' ? 40 : 26;
    for (let i = 0; i < n; i++) { const h1 = hash(i * 1.7), h2 = hash(i * 2.9);
      if (world === 'jungle') { const x = (h1 * 2100 + t * 40 * (.5 + h2)) % 2100 - 90, y = (h2 * 1100 + t * 25 + 30 * sin(t + i)) % 1100; leaf(c, x, y, t * 2 + i, .7); }
      else if (world === 'ice') { const x = (h1 * 2000 + 30 * sin(t * .7 + i)) % 2000 - 40, y = (h2 * 1150 + t * (30 + 40 * h1)) % 1150 - 40; c.fillStyle = `rgba(255,255,255,${.5 + .4 * h2})`; c.beginPath(); c.arc(x, y, 2 + 2.5 * h1, 0, TAU); c.fill(); }
      else { const x = h1 * 1920, y = h2 * 1080, tw = .5 + .5 * sin(t * 3 + i * 2.1); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(220,200,255,${.5 * tw})`; c.beginPath(); c.arc(x, y + 10 * sin(t * .5 + i), 1.5 + 1.5 * tw, 0, TAU); c.fill(); } }
    c.restore();
  }
  // a mark «by the place of the fall» kept on a ball after its world (transitions, the award): soot / wet + leaves / frost / spin stars
  function mark(kind) { return (c, rr) => {
    if (kind === 'soot') { c.fillStyle = 'rgba(40,30,35,.4)'; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(20,15,20,.5)'; c.beginPath(); c.arc((hash(i * 3) - .5) * 1.4 * rr, (hash(i * 7) - .5) * 1.4 * rr, (.12 + .1 * hash(i)) * rr, 0, TAU); c.fill(); } }
    if (kind === 'wet') { c.fillStyle = 'rgba(120,200,255,.18)'; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); for (let i = 0; i < 3; i++) leaf(c, (hash(i * 5) - .5) * 1.2 * rr, (-.75 + .3 * i) * rr, i * 2, rr / 40); }
    if (kind === 'frost') { c.fillStyle = 'rgba(220,245,255,.35)'; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = rr * .05; for (let i = 0; i < 5; i++) { const a = i * 1.3, x = cos(a) * rr * .6, y = sin(a) * rr * .6; c.beginPath(); c.moveTo(x - rr * .1, y); c.lineTo(x + rr * .1, y); c.moveTo(x, y - rr * .1); c.lineTo(x, y + rr * .1); c.stroke(); } }
    if (kind === 'stars') { c.fillStyle = 'rgba(150,100,255,.2)'; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); } }; }
  return { rails, platform, threat, splash, particles, mark, parrot, icicle };
})();
