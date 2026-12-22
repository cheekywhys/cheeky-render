// tools/arena/final_art.js — long_squid_g4 drawing pieces (world 1920×1080 = notes/refs/squid/squid_final_ai.png scaled from 2048×1152):
// the background + life (sand dust drifting in the sun), the lines lighting up one by one (square → triangle → circle, the chalk glows along its path),
// the tower rails redrawn over the guards, the board (LEFT + the two flags with their numbers, as in games 1–3), the big «LEFT» card,
// a soft vignette in slow motion. Needs d2/art.js, fr_art.js, fu_art.js, lib/clib.js, squid_art.js, final_model.js.
window.FNA = (() => {
  const { ease, cl, lerp } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { rgrad } = CLIB.U, seg = (t, a, b) => cl((t - a) / (b - a)), M = FNM, K = M.K;
  const IMG = {}, load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });
  // ---------------- background + life: sand dust drifting low over the field, a few motes in the sun (top left)
  function bg(c, t) {
    c.drawImage(IMG.bg, 0, 0, 1920, 1080);
    c.save();
    for (let i = 0; i < 40; i++) { const h = hash(i * 3.7), x = ((h * 2100 + t * (14 + 18 * hash(i * 1.9))) % 2100) - 90, y = 240 + hash(i * 5.1) * 780 + 8 * sin(t * .6 + i), r = 1.2 + 2.2 * hash(i * 7.3);
      c.fillStyle = `rgba(255,236,190,${.18 + .2 * (.5 + .5 * sin(t * 1.1 + i))})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const h = hash(i * 9.3), x = 40 + h * 260 + 10 * sin(t * .5 + i), y = 10 + ((hash(i * 2.2) * 200 + t * 9) % 200), a = .25 + .3 * (.5 + .5 * sin(t * 1.7 + i * 2));
      c.fillStyle = `rgba(255,250,220,${a})`; c.beginPath(); c.arc(x, y, 1.3, 0, TAU); c.fill(); }
    c.restore(); }
  // ---------------- the lines lighting up: a bright glow runs along each shape's path (1.3 s each), then all glow softly and fade by 5.6 s
  const L = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const PATHS = { sq: [M.SQ.TL, M.SQ.TR, M.SQ.BR, M.SQ.BL, M.SQ.TL], tri: [M.TRI.B1, M.TRI.A, M.TRI.B2, M.TRI.B1] };
  const LIT = [['sq', 1.0, 2.3], ['tri', 2.3, 3.6], ['circ', 3.6, 4.9]], FADE = [4.9, 5.6];
  function strokePart(c, key, u) {   // the path of one shape up to the fraction u
    c.beginPath();
    if (key === 'circ') { const a0 = PI, a1 = PI + u * TAU; c.ellipse(M.CIRC.cx, M.CIRC.cy, M.CIRC.rx, M.CIRC.ry, 0, a0, a1); return; }
    const P = PATHS[key], tot = P.slice(1).reduce((s, p, i) => s + L(P[i], p), 0); let left = u * tot; c.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length && left > 0; i++) { const d = L(P[i - 1], P[i]), k = Math.min(1, left / d); c.lineTo(lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)); left -= d; } }
  function lines(c, t) {
    if (t < LIT[0][1] || t > FADE[1]) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
    const fade = 1 - seg(t, FADE[0], FADE[1]);
    for (const [key, a, b] of LIT) { if (t < a) continue; const u = ease.io(seg(t, a, b)), hot = t < b + .25 ? 1 : .55;
      c.shadowColor = 'rgba(255,255,230,.9)'; c.shadowBlur = 26;
      strokePart(c, key, u); c.strokeStyle = `rgba(255,250,215,${.55 * hot * fade})`; c.lineWidth = 30; c.stroke();
      c.shadowBlur = 0; strokePart(c, key, u); c.strokeStyle = `rgba(255,255,255,${.75 * hot * fade})`; c.lineWidth = 12; c.stroke();
      // the spark at the head while it runs
      if (t < b) { c.save(); strokePart(c, key, u); c.restore(); const head = headAt(key, u); c.fillStyle = rgrad(c, head[0], head[1], 0, 46, [[0, `rgba(255,255,240,${.95 * fade})`], [1, 'rgba(255,240,180,0)']]); c.fillRect(head[0] - 46, head[1] - 46, 92, 92); } }
    c.restore(); }
  function headAt(key, u) {
    if (key === 'circ') { const a = PI + u * TAU; return [M.CIRC.cx + M.CIRC.rx * cos(a), M.CIRC.cy + M.CIRC.ry * sin(a)]; }
    const P = PATHS[key], tot = P.slice(1).reduce((s, p, i) => s + L(P[i], p), 0); let left = u * tot;
    for (let i = 1; i < P.length; i++) { const d = L(P[i - 1], P[i]); if (left <= d) { const k = left / d; return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; } left -= d; } return P[P.length - 1]; }
  // ---------------- the tower cabins' front rails, redrawn over the guards (source px of the picture, measured on out/long_squid_g4/towers.png)
  const RAILS = [[685, 148, 108, 21], [1273, 148, 110, 21], [27, 993, 115, 24], [1912, 993, 113, 24]];
  function rails(c) { for (const [x, y, w, h] of RAILS) c.drawImage(IMG.bg, x, y, w, h, x * K, y * K, w * K, h * K); }
  // ---------------- the board (as games 1–3): one plate [LEFT: N] [the flags, the player numbers under them]; 5 % from the top
  const BY = 54, BH = 62, PX = [96, 520];
  function board(c, t, o) {   // o = { ids, out: {id: t}, alpha }
    c.save(); c.globalAlpha = o.alpha ?? 1;
    c.fillStyle = 'rgba(14,16,22,.9)'; c.beginPath(); c.roundRect(PX[0], BY, PX[1] - PX[0], BH, 10); c.fill(); c.strokeStyle = 'rgba(255,59,48,.55)'; c.lineWidth = 2; c.stroke();
    if (window.TL && TL.box && (o.alpha ?? 1) > .7) TL.box(c, 'opaque:board', PX[0], BY, PX[1], BY + BH);
    const ids = o.ids, left = ids.filter(id => !(o.out[id] != null && t >= o.out[id])).length, last = Math.max(-9, ...ids.map(id => o.out[id] != null && t >= o.out[id] ? o.out[id] : -9)), pop = cl(1 - (t - last) / .5);
    const sc = 1 + .2 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1);
    c.save(); c.translate(114, BY + BH / 2); c.scale(sc, sc); SQA.label(c, 'LEFT:', 0, 0, 26, { align: 'left', fill: '#FFFFFF' }); SQA.label(c, String(left), 88, 0, 32, { align: 'left', fill: pop > .3 ? '#FF3B30' : '#FFD21A' }); c.restore();
    const fw = 70, fh = 34, X0 = 290;
    ids.forEach((id, i) => { const cx = X0 + i * (fw + 34), fy = BY + 5, te = o.out[id], u = te != null ? cl((t - te) / .8) : 0;
      c.save(); c.beginPath(); c.roundRect(cx, fy, fw, fh, 3); c.clip(); const aw = fh * FUA.ASP[id]; FUA.FLAG[id](c, cx + fw / 2 - Math.max(aw, fw) / 2, fy, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(cx, fy, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(10,10,16,${.45 * u})`; c.fillRect(cx, fy, fw, fh); }
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.1; c.beginPath(); c.roundRect(cx, fy, fw, fh, 3); c.stroke();
      SQA.label(c, String(M.NUM[id]).padStart(3, '0'), cx + fw / 2, BY + BH - 11, 15, { fill: u > 0 ? '#8A8E98' : '#FFE6A0' });
      if (u > 0) { const s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5)); c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 3.4; c.shadowColor = 'rgba(255,0,0,.7)'; c.shadowBlur = 4;
        c.beginPath(); c.moveTo(cx - 2, fy - 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s1), lerp(fy - 2, fy + fh + 2, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(cx - 2, fy + fh + 2); c.lineTo(lerp(cx - 2, cx + fw + 2, s2), lerp(fy + fh + 2, fy - 2, s2)); c.stroke(); } c.restore(); }
      if (te != null && t > te - .1 && t < te + .25) { c.strokeStyle = '#FFD21A'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(cx - 3, fy - 3, fw + 6, fh + 6, 4); c.stroke(); } });
    if (window.TL && TL.text) TL.text(c, 'LEFT', PX[0], BY, PX[1], BY + BH);
    c.restore(); }
  function card(c, t, t0, n, x, y, t1 = 1e9) {   // the big «LEFT: N» card (as game 3)
    if (t < t0 || t > t1) return; const u = seg(t, t0, t0 + .35), sc = .9 * (.5 + .5 * ease.o(u) + .1 * sin(PI * u)), a = cl(u * 3) * (1 - seg(t, t1 - .4, t1));
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(10,11,16,.84)'; c.beginPath(); c.roundRect(-280, -95, 560, 190, 26); c.fill(); c.strokeStyle = 'rgba(255,59,48,.8)'; c.lineWidth = 5; c.stroke();
    if (window.TL && TL.box) TL.box(c, 'opaque:card', -280, -95, 280, 95);
    SQA.label(c, 'LEFT:', -95, 0, 96, { fill: '#FFFFFF' }); SQA.label(c, String(n), 165, 0, 120, { fill: '#FFD21A', glow: 'rgba(255,200,40,.35)' }); c.restore(); }
  function vignette(c, k) {   // slow motion: the edges darken a little
    if (k <= 0) return; c.save(); c.fillStyle = rgrad(c, 960, 540, 380, 1150, [[0, 'rgba(0,0,0,0)'], [1, `rgba(8,6,20,${.5 * k})`]]); c.fillRect(0, 0, 1920, 1080); c.restore(); }
  return { IMG, load, bg, lines, rails, board, card, vignette, RAILS, LIT };
})();
