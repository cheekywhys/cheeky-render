// d2/zin_scenes.js — flags_zoomed_in_remake_1 «FLAGS ZOOMED IN 🔍» (remake of the old Part 5 on our engine), STORYBOARD_flags_zoomed_in_remake_1.md.
// 4 pairs × 8 beats of PR FUNK (owner's recording, video 0 = track 0:15.6): RUSSIA→HAITI · PANAMA→MONACO · THAILAND→NETHERLANDS · COSTA RICA→NETHERLANDS.
// The video starts in the middle of pair 1 (the window is already travelling); the 1st reveal = the main drop; the end flows into frame 0.
// The window math (views, TRAVEL curve, zpan, drift, ball texture in sync, spin back at the reveal) is ported 1:1 from the old Remotion code
// (CheekyWhys/remotion/src/flagszoom/zin/ZoomedIn.tsx + ZoomedIn5.tsx); flag geometry and crops from flags.tsx / ZoomedIn5.tsx.
// ZIN.draw(c, T, ks) draws the frame at T s (ks = output width / 1080).
window.ZIN = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const bump = (u) => u < 0 ? 0 : cos(u * 26) * exp(-u * 9);

  // ================= beat grid (tools/beat_grid.py on music_lib/записи/pr_funk_rec.m4a from track 0:15.6) =================
  const BEAT = .6078, B0 = .279;                    // beats of the video: B0 + k·BEAT
  const DROP = B0 + 2 * BEAT;                       // 1.4946 = track 0:17.09 = the main drop
  const PAIR = 8 * BEAT, STAND = 4 * BEAT, R1 = 5 * BEAT, R2 = 6 * BEAT, TRD = .25, TR0 = PAIR - TRD;
  const S0 = STAND - DROP;                          // pair-1 local time at frame 0 (0.937)
  const END = 4 * PAIR - S0;                        // 18.513 — the end of pair 4
  const REV = [0, 1, 2, 3].map(n => DROP + n * PAIR);

  // ================= flags in their own units (exact ratios; bands drawn top→bottom, each covering the rest: no seams) =================
  const bands = (W, H, rows) => c => { rows.forEach(([col, y]) => { c.fillStyle = col; c.fillRect(0, y, W, H - y); }); };
  const starP = (c, cx, cy, Rr, n = 5, ri = .382) => { c.beginPath(); for (let k = 0; k < 2 * n; k++) { const a = -PI / 2 + k * PI / n, r = k % 2 ? Rr * ri : Rr; c.lineTo(cx + cos(a) * r, cy + sin(a) * r); } c.closePath(); };
  const FL = {
    russia: { W: 9, H: 6, name: 'RUSSIA', draw: bands(9, 6, [['#FFFFFF', 0], ['#0039A6', 2], ['#D52B1E', 4]]) },
    haiti: { W: 50, H: 30, name: 'HAITI', draw: bands(50, 30, [['#00209F', 0], ['#D21034', 15]]) },          // civil flag (no arms) — the window and the box
    panama: { W: 30, H: 20, name: 'PANAMA', draw: c => { const Rs = 5 / 1.809;                               // star height = 1/4 of the flag, centred in its quarter
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 30, 20); c.fillStyle = '#DA121A'; c.fillRect(15, 0, 15, 10); c.fillStyle = '#072357'; c.fillRect(0, 10, 15, 10);
      starP(c, 7.5, 2.5 + Rs, Rs); c.fillStyle = '#072357'; c.fill(); starP(c, 22.5, 12.5 + Rs, Rs); c.fillStyle = '#DA121A'; c.fill(); } },
    monaco: { W: 5, H: 4, name: 'MONACO', draw: bands(5, 4, [['#CE1126', 0], ['#FFFFFF', 2]]) },
    thailand: { W: 9, H: 6, name: 'THAILAND', draw: bands(9, 6, [['#A51931', 0], ['#F4F5F8', 1], ['#2D2A4A', 2], ['#F4F5F8', 4], ['#A51931', 5]]) },
    netherlands: { W: 3, H: 2, name: 'NETHERLANDS', draw: bands(3, 2, [['#AE1C28', 0], ['#FFFFFF', 2 / 3], ['#21468B', 4 / 3]]) },
    costarica: { W: 10, H: 6, name: 'COSTA RICA', draw: bands(10, 6, [['#002B7F', 0], ['#FFFFFF', 1], ['#CE1126', 2], ['#FFFFFF', 4], ['#002B7F', 5]]) },
  };

  // ================= the 4 pairs (crops = ZoomedIn5.tsx) =================
  const PAIRS = [
    { a: 'russia', b: 'haiti', A: 'RU', B: 'HT', crop: { x: 1.5, y: 2, w: 6, h: 4 }, hue: 228, dr: .04, fit: 'contain' },
    { a: 'panama', b: 'monaco', A: 'PA', B: 'MC', crop: { x: 19.2, y: 7.8, w: 6.6, h: 4.4 }, hue: 168, dr: .03 },
    { a: 'thailand', b: 'netherlands', A: 'TH', B: 'NL3', crop: { x: 2.25, y: 0, w: 4.5, h: 3 }, hue: 284, dr: .04 },
    { a: 'costarica', b: 'netherlands', A: 'CR', B: 'NL4', crop: { x: 2.75, y: 3, w: 4.5, h: 3 }, hue: 12, dr: .03 },
  ];

  // ================= layout (1080 × 1920) =================
  const PO = { x: 100, y: 168, w: 880, h: 600 }, PB = 20, PI_ = { x: PO.x + PB, y: PO.y + PB, w: PO.w - 2 * PB, h: PO.h - 2 * PB };   // window: inner 840 × 560 (3:2)
  const ASP = PI_.w / PI_.h;
  const ROW_Y = 806, BOX = { w: 360, h: 240 }, AXB = 90, BXB = 1080 - 90 - 360, NAME_Y = 1092;   // fix1: boxes and names inside the 5 % margin even at the +5.6 % zoom
  const R = 255, GY = 1670, AX = .22 * 1080, BX = .78 * 1080;   // balls Ø 510, centres 22 % / 78 %, bottom 87 %
  const CAMC = [540, 300];   // fix1: zoom centre high — the window never slides under the title

  // ================= honest window: views of flag A (port of ZoomedIn.tsx) =================
  const coverView = p => { const f = FL[p.a];
    if (p.fit === 'contain') { let w = f.W, h = w / ASP; if (h < f.H) { h = f.H; w = h * ASP; } return { x: (f.W - w) / 2, y: (f.H - h) / 2, w, h }; }
    let h = f.H, w = h * ASP; if (w > f.W) { w = f.W; h = w / ASP; } return { x: (f.W - w) * .5, y: (f.H - h) / 2, w, h }; };
  const standView = p => { const c = p.crop, h = Math.min(c.h, c.w / ASP) * .98, w = h * ASP; return { x: c.x + c.w / 2 - w / 2, y: c.y + c.h / 2 - h / 2, w, h }; };
  const clampView = (v, code) => { const f = FL[code]; return { ...v, x: v.w > f.W ? (f.W - v.w) / 2 : cl(v.x, 0, f.W - v.w), y: v.h > f.H ? (f.H - v.h) / 2 : cl(v.y, 0, f.H - v.h) }; };
  const lerpView = (a, b, u, code, zpan) => { const h = Math.pow(a.h, 1 - u) * Math.pow(b.h, u), w = h * ASP;
    if (zpan && abs(a.h - b.h) > 1e-9) u = (a.h - h) / (a.h - b.h);
    const cx = lerp(a.x + a.w / 2, b.x + b.w / 2, u), cy = lerp(a.y + a.h / 2, b.y + b.h / 2, u); return clampView({ x: cx - w / 2, y: cy - h / 2, w, h }, code); };
  // TRAVEL (remake): the old curve had short dips (0.12–0.18 s) and a rush at the start; now real soft stops ≥ 0.3 s on beats 2 and 3
  // (speed < 35 % of the peak for ≥ 0.3 s), an even glide between them and a soft landing on the reveal beat
  // fix1: pair 1 (the hook, seen from its local 0.937 s) glides without stops — only the soft landing before the drop
  const mkTravel = (stops) => { const N = 600, v = [], STOPS = stops ? [[2 * BEAT - .12, 2 * BEAT + .12], [3 * BEAT - .12, 3 * BEAT + .12]] : [], RAMP = .12;
    const gate = t => { let g = 1; for (const [a, b] of STOPS) { const d = t < a ? a - t : t > b ? t - b : 0; g = Math.min(g, d >= RAMP ? 1 : .04 + .96 * (.5 - .5 * cos(PI * d / RAMP))); } return g; };
    for (let k = 0; k < N; k++) { const x = (k + .5) / N, t = x * STAND, land = STAND - t < .32 ? .5 - .5 * cos(PI * (STAND - t) / .32) : 1;
      v.push(gate(t) * land * (.7 + .3 * Math.min(1, t / .25))); }    const cum = [0]; for (let k = 0; k < N; k++) cum.push(cum[k] + v[k]); return cum.map(c => c / cum[N]); };
  const TRAVELS = [mkTravel(false), mkTravel(true)];
  const TRAVEL_PA = (() => { const N = 600, R = .45 / STAND, v = []; for (let k = 0; k < N; k++) { const x = (k + .5) / N;
    v.push(x < R ? .5 - .5 * cos(PI * x / R) : x > 1 - R ? .5 - .5 * cos(PI * (1 - x) / R) : 1); }
    const cum = [0]; for (let k = 0; k < N; k++) cum.push(cum[k] + v[k]); return cum.map(c => c / cum[N]); })();
  const travel = (x, TR) => { const k = cl(x) * (TR.length - 1), i = Math.min(TR.length - 2, Math.floor(k)); return lerp(TR[i], TR[i + 1], k - i); };
  function viewAt(p, s) {
    const V0 = coverView(p), Vf = standView(p);
    if (s <= 0) return V0;
    // fix2: Panama — zoom and pan stretched over the whole pair: even log-zoom speed with soft 0.45 s ramps in and out, no stops
    // (zpan keeps the pan even on screen). Same final window (standView).
    if (s < STAND && p.A === 'PA') return lerpView(V0, Vf, travel(s / STAND, TRAVEL_PA), p.a, true);
    if (s < STAND) return lerpView(V0, Vf, travel(s / STAND, TRAVELS[p.A === 'RU' ? 0 : 1]), p.a, true);
    const d = (Math.min(s, PAIR) - STAND) * p.dr;   // keeps drifting along flag B's bands (the picture never freezes)
    return clampView({ ...Vf, x: Vf.x + Vf.w * d }, p.a);
  }
  const BACK0 = STAND - .12, BACK1 = STAND + .13;   // ball A rolls back to its own flag with a spin, centred on the reveal beat
  const ballFit = (v, code) => { const f = FL[code]; if (v.h <= f.H && v.w <= f.W) return v; const h = Math.min(v.h, f.H, f.W / ASP), w = h * ASP;
    return clampView({ x: v.x + v.w / 2 - w / 2, y: v.y + v.h / 2 - h / 2, w, h }, code); };
  function ballViewAt(p, s) { const cov = ballFit(coverView(p), p.a); if (s >= BACK1) return cov;
    const v = ballFit(viewAt(p, Math.min(s, BACK0)), p.a), back = sm(s, BACK0, BACK1); return back > 0 ? lerpView(v, cov, back, p.a, false) : v; }

  // ================= which pair is on screen =================
  // pair n has local time s = T + S0 − n·PAIR; during its last TRD s it slides out and the next one slides in (pair 4 → pair 1 = the loop)
  function stateAt(T) {
    const g = T + S0, n = Math.min(3, Math.max(0, Math.floor(g / PAIR))), s = g - n * PAIR;
    const out = { n, s, k: 0, next: null };
    if (s >= TR0) { out.k = sm(s, TR0, PAIR); out.next = { n: (n + 1) % 4, s: n === 3 ? s - PAIR + S0 : s - PAIR }; }
    return out;
  }

  // ================= camera: soft push-in on the reveal (+5 %, 0.6 s), slow creep, pull-out on the transition =================
  function camZ(T) { const st = stateAt(T), s = st.s;
    if (s < STAND) return 1;
    const z = 1 + .05 * sm(s, STAND, STAND + .6) + .006 * seg(s, STAND + .6, TR0);
    return s < TR0 ? z : lerp(z, 1, ease.io(seg(s, TR0, PAIR))); }

  // ================= background: saturated, depth, light, bokeh; its own hue per pair =================
  const BOKEH = Array.from({ length: 16 }, (_, i) => ({ x: hash(i * 3 + 1) * 1080, y: hash(i * 5 + 2) * 1920, r: 40 + 110 * hash(i * 7 + 3), dh: [-40, 30, 60, -20][i % 4], sp: 8 + 14 * hash(i * 11), a: .18 + .22 * hash(i * 13) }));
  function background(c, hue, T, al = 1) {
    if (al <= 0) return; c.save(); c.globalAlpha = al;
    const g = c.createLinearGradient(0, 0, 200, 1920);
    g.addColorStop(0, `hsl(${hue + 8},70%,52%)`); g.addColorStop(.45, `hsl(${hue + 22},72%,36%)`); g.addColorStop(1, `hsl(${hue + 40},76%,17%)`);
    c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320);
    // key light behind the window
    let rg = c.createRadialGradient(540, 470, 40, 540, 470, 980); rg.addColorStop(0, 'rgba(255,250,235,.42)'); rg.addColorStop(.45, `hsla(${hue - 20},90%,70%,.16)`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg; c.fillRect(-200, -200, 1480, 2320);
    // bokeh: soft discs of light drifting up
    c.globalCompositeOperation = 'lighter';
    for (const b of BOKEH) { const y = ((b.y - b.sp * T) % 2100 + 2100) % 2100 - 90, x = b.x + 30 * sin(T * .35 + b.y), r = b.r * (1 + .06 * sin(T * 1.3 + b.x));
      const bg = c.createRadialGradient(x, y, r * .55, x, y, r); bg.addColorStop(0, `hsla(${hue + b.dh},95%,78%,${b.a * .55})`); bg.addColorStop(.8, `hsla(${hue + b.dh},95%,80%,${b.a * .7})`); bg.addColorStop(1, `hsla(${hue + b.dh},95%,80%,0)`);
      c.fillStyle = bg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    // light pool on the floor under the balls
    rg = c.createRadialGradient(540, GY + 10, 30, 540, GY + 10, 640); rg.addColorStop(0, 'rgba(255,240,220,.22)'); rg.addColorStop(1, 'rgba(255,240,220,0)');
    c.save(); c.translate(540, GY + 10); c.scale(1, .26); c.translate(-540, -(GY + 10)); c.fillStyle = rg; c.fillRect(-200, GY - 700, 1480, 1400); c.restore();
    c.restore();
  }

  // ================= the window =================
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function windowContent(c, p, v, dx) {   // flag A seen through the window: view v fills the inner rect exactly
    const f = FL[p.a], z = PI_.w / v.w;
    c.save(); c.translate(PI_.x + dx - v.x * z, PI_.y - v.y * z); c.scale(z, z); f.draw(c); c.restore();
  }
  function windowFrame(c, T, st) {
    // soft shadow of the window on the background
    c.save(); c.shadowColor = 'rgba(8,0,30,.5)'; c.shadowBlur = 46; c.shadowOffsetY = 22; rrect(c, PO.x, PO.y, PO.w, PO.h, 26); c.fillStyle = '#F3F0EA'; c.fill(); c.restore();
    // light frame with a little bevel
    const fg = c.createLinearGradient(0, PO.y, 0, PO.y + PO.h); fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(.5, '#EEEAF2'); fg.addColorStop(1, '#D9D4E2');
    rrect(c, PO.x, PO.y, PO.w, PO.h, 26); c.fillStyle = fg; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(40,20,70,.35)'; c.stroke();
    // inner: letterbox colour, then flag A (and the next pair sliding in)
    c.save(); rrect(c, PI_.x, PI_.y, PI_.w, PI_.h, 8); c.clip();
    c.fillStyle = '#ECEAF2'; c.fillRect(PI_.x, PI_.y, PI_.w, PI_.h);
    const p = PAIRS[st.n], off = -(PI_.w + 40) * st.k;
    windowContent(c, p, viewAt(p, st.s), off);
    if (st.next) { const q = PAIRS[st.next.n]; c.fillStyle = '#ECEAF2'; c.fillRect(PI_.x + off + PI_.w, PI_.y, PI_.w + 40, PI_.h); windowContent(c, q, viewAt(q, st.next.s), off + PI_.w + 40); }
    // cloth: soft light / dark folds moving across (screen space, colour only — the geometry stays honest)
    const cg = c.createLinearGradient(PI_.x, 0, PI_.x + PI_.w, 0);
    for (let i = 0; i <= 24; i++) { const u = i / 24, v = sin(u * 6.5 - T * 3.1); cg.addColorStop(u, v > 0 ? `rgba(255,255,255,${.1 * v})` : `rgba(20,0,40,${.12 * -v})`); }
    c.fillStyle = cg; c.fillRect(PI_.x, PI_.y, PI_.w, PI_.h);
    // glass: a top sheen + a glint sweeping across on the reveal
    const sg = c.createLinearGradient(0, PI_.y, 0, PI_.y + PI_.h); sg.addColorStop(0, 'rgba(255,255,255,.16)'); sg.addColorStop(.25, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(0,0,30,.12)');
    c.fillStyle = sg; c.fillRect(PI_.x, PI_.y, PI_.w, PI_.h);
    const gl = seg(st.s, STAND - .04, STAND + .4);
    if (gl > 0 && gl < 1) { const x = PI_.x - 300 + (PI_.w + 600) * ease.o(gl); c.save(); c.globalAlpha = .55 * sin(PI * gl); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x, PI_.y); c.lineTo(x + 70, PI_.y); c.lineTo(x - 90, PI_.y + PI_.h); c.lineTo(x - 160, PI_.y + PI_.h); c.closePath(); c.fill();
      c.globalAlpha = .35 * sin(PI * gl); c.beginPath(); c.moveTo(x + 110, PI_.y); c.lineTo(x + 135, PI_.y); c.lineTo(x - 25, PI_.y + PI_.h); c.lineTo(x - 50, PI_.y + PI_.h); c.closePath(); c.fill(); c.restore(); }
    c.restore();
    c.lineWidth = 5; c.strokeStyle = 'rgba(30,15,60,.55)'; rrect(c, PI_.x, PI_.y, PI_.w, PI_.h, 8); c.stroke();
    if (window.TL) TL.box(c, 'window', PI_.x, PI_.y, PI_.x + PI_.w, PI_.y + PI_.h);
  }

  // ================= the row «A = B» =================
  function flagBox(c, code, x, y, sc, id) {
    if (sc <= .001) return; const f = FL[code], k = Math.min(BOX.w / f.W, BOX.h / f.H), w = f.W * k, h = f.H * k, cx = x + BOX.w / 2, cy = y + BOX.h / 2;
    c.save(); c.translate(cx, cy); c.scale(sc, sc); c.translate(-w / 2, -h / 2);
    c.save(); c.shadowColor = 'rgba(8,0,30,.45)'; c.shadowBlur = 20; c.shadowOffsetY = 10; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.scale(k, k); f.draw(c); c.restore();
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.14)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(0, 0, w, h);
    if (window.TL) TL.box(c, id, 0, 0, w, h);
    c.restore();
  }
  function equals(c, sc) { if (sc <= .001) return; c.save(); c.translate(540, ROW_Y + BOX.h / 2); c.scale(sc, sc);
    for (const y of [-24, 24]) { rrect(c, -62, y - 15, 124, 30, 14); c.fillStyle = '#FFE14D'; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); }
    c.restore(); }
  // names: smaller for long ones; kept ≥ 80 px from the left and ≤ 918 px on the right (after the +5.6 % zoom: inside the 5 % margin and left of the YouTube icons x 950)
  const nameSize = n => n.length > 9 ? 32 : n.length > 6 ? 36 : 40;
  function nameX(c, n, cx, side) { c.save(); c.font = `900 ${nameSize(n)}px "Arial Black", Arial, sans-serif`; const w = c.measureText(n).width + 10; c.restore();
    return side > 0 ? Math.min(cx, 918 - w / 2) : Math.max(cx, 82 + w / 2); }
  function row(c, p, s, dx) {
    c.save(); c.translate(dx, 0);
    flagBox(c, p.a, AXB, ROW_Y, 1, 'flagA');
    ART.txt(c, FL[p.a].name, nameX(c, FL[p.a].name, AXB + BOX.w / 2, -1), NAME_Y, { size: nameSize(FL[p.a].name), stroke: 8 });
    const pb = s >= STAND ? ease.back(seg(s, STAND, STAND + .3)) : 0, pe = s >= STAND ? ease.back(seg(s, STAND + .05, STAND + .3)) : 0;
    equals(c, pe); flagBox(c, p.b, BXB, ROW_Y, pb, 'flagB');
    if (pb > .3) { c.save(); c.globalAlpha = cl((pb - .3) / .5); ART.txt(c, FL[p.b].name, nameX(c, FL[p.b].name, BXB + BOX.w / 2, 1), NAME_Y, { size: nameSize(FL[p.b].name), stroke: 8 }); c.restore(); }
    c.restore();
  }

  // ================= balls =================
  const GLV = FUF.glove;
  const hand = (sd, hx, hy, a, kind, o = {}) => (c, r) => GLV(c, sd * .84 * r, (o.ay ?? .2) * r, hx * r, hy * r, .3 * r * (o.k || 1), a, kind, o);
  const sweat = (x, y, a, T) => (c, r) => { if (a <= 0) return; const yy = y + .12 * ((T * .9) % 1); c.save(); c.globalAlpha *= a * (1 - .5 * ((T * .9) % 1)); c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .1 * r;
    c.beginPath(); c.moveTo(x * r, yy * r - s); c.quadraticCurveTo(x * r + s * .75, yy * r + s * .2, x * r, yy * r + s * .55); c.quadraticCurveTo(x * r - s * .75, yy * r + s * .2, x * r, yy * r - s); c.fill(); c.stroke(); c.restore(); };
  const shakeLines = (k, T) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd > 0 ? -.5 + i * .3 : PI + .5 - i * .3, j = .02 * r * sin(T * 40 + i), r0 = 1.1 * r + j; c.beginPath(); c.moveTo(cos(a) * r0, sin(a) * r0); c.lineTo(cos(a) * (r0 + .16 * r), sin(a) * (r0 + .16 * r)); c.stroke(); } c.restore(); };
  const fearTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.1 * r); g.addColorStop(0, `rgba(80,50,120,${.75 * k})`); g.addColorStop(1, 'rgba(80,50,120,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .9 * r); };
  const angryTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.05 * r); g.addColorStop(0, `rgba(235,30,20,${.55 * k})`); g.addColorStop(1, 'rgba(235,30,20,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .95 * r); };
  const blushK = k => (c, r) => { if (k <= 0) return; c.fillStyle = `rgba(255,90,120,${.45 * k})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .5 * r, .14 * r, .13 * r, .075 * r, 0, 0, TAU); c.fill(); } };
  // own small closed mouths (not in the shared library): a small «o» and a wide flat «o»
  const ownMouth = (kind) => (c, r, b) => { if (kind !== 'oSmallP' && kind !== 'oWideP' && kind !== 'oTinyP') return; const x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .36 * r + .05 * r;
    c.save(); c.beginPath(); kind === 'oSmallP' ? c.ellipse(x0, y0, .06 * r, .08 * r, 0, 0, TAU) : kind === 'oTinyP' ? c.ellipse(x0, y0, .055 * r, .055 * r, 0, 0, TAU) : c.ellipse(x0, y0, .11 * r, .06 * r, 0, 0, TAU);
    c.fillStyle = '#4A0E1C'; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  const blink = (T, s) => { const u = (T + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };
  const breathe = (T, s) => .016 * sin(T * 2.6 + s * 1.9);

  // a flag drawn on a ball: view v of flag `code` sliced into the ball's square (2.1 r), rolled by `rot`
  const flagOnBall = (code, v, rot) => (c, r) => { const f = FL[code]; c.save(); c.rotate(rot); const k = 2.1 * r / v.h; c.scale(k, k); c.translate(-(v.x + v.w / 2), -(v.y + v.h / 2)); f.draw(c); c.restore(); };
  const fullView = code => { const f = FL[code], h = Math.min(f.H, f.W / ASP), w = h * ASP; return { x: (f.W - w) / 2, y: (f.H - h) / 2, w, h }; };

  // ----- Monaco's sunglasses (props layer: over the eyes) -----
  const shades = (lift, T, glint) => (c, r) => { c.save(); c.translate(0, -.12 * r - lift * r);
    c.lineWidth = .05 * r; c.strokeStyle = INK; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-.5 * r, -.06 * r); c.lineTo(-.92 * r, -.1 * r); c.moveTo(.5 * r, -.06 * r); c.lineTo(.92 * r, -.1 * r); c.stroke();   // temples to the sides
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .07 * r, -.1 * r); c.lineTo(s * .52 * r, -.12 * r); c.quadraticCurveTo(s * .52 * r, .12 * r, s * .32 * r, .14 * r); c.quadraticCurveTo(s * .09 * r, .12 * r, s * .07 * r, -.1 * r); c.closePath();
      const g = c.createLinearGradient(0, -.12 * r, 0, .14 * r); g.addColorStop(0, '#2A2D3A'); g.addColorStop(1, '#0B0C12'); c.fillStyle = g; c.fill(); c.lineWidth = .045 * r; c.stroke();
      c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(s * .14 * r, -.1 * r); c.lineTo(s * .24 * r, -.1 * r); c.lineTo(s * .14 * r, .1 * r); c.lineTo(s * .08 * r, .08 * r); c.fill();
      if (glint > 0) { const gx = s * lerp(.05, .55, glint) * r; c.globalAlpha = sin(PI * glint); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(gx, -.12 * r); c.lineTo(gx + .06 * r, -.12 * r); c.lineTo(gx - .04 * r, .14 * r); c.lineTo(gx - .1 * r, .14 * r); c.fill(); }
      c.restore(); }
    c.lineWidth = .06 * r; c.beginPath(); c.moveTo(-.08 * r, -.08 * r); c.quadraticCurveTo(0, -.13 * r, .08 * r, -.08 * r); c.stroke();   // bridge
    if (window.TL) TL.obj(c, 'glasses', 0, 0, .55 * r);
    c.restore(); };

  // ----- cheese wedge (held at the grip point; bite = 0..1 bitten off) -----
  function cheese(c, s, bite, crumbs, T) {
    c.save(); c.scale(s, s); c.lineJoin = 'round';
    // a classic wedge: triangular top converging to the tip (right), the rind face at the back (left), the cut side with holes
    const top = new Path2D(); top.moveTo(-58, -44); top.lineTo(-26, -20); top.lineTo(70, -8); top.closePath();
    const face = new Path2D(); face.moveTo(-58, -44); face.lineTo(-26, -20); face.lineTo(-26, 44); face.lineTo(-58, 20); face.closePath();
    const side = new Path2D(); side.moveTo(-26, -20); side.lineTo(70, -8); side.lineTo(70, 30); side.lineTo(-26, 44); side.closePath();
    c.save();
    if (bite > 0) {   // the bite: two overlapping arcs cut out of the tip (evenodd clip)
      const cut = new Path2D(); cut.rect(-200, -200, 400, 400); for (const [x, y, r] of [[70, -6, 20], [68, 26, 18], [74, 10, 16]]) { cut.moveTo(x + r * bite, y); cut.arc(x, y, r * bite, 0, TAU); }
      c.clip(cut, 'evenodd'); }
    c.fillStyle = '#FFD54A'; c.fill(side); c.fillStyle = '#FFE58A'; c.fill(top); c.fillStyle = '#F2B92E'; c.fill(face);
    c.fillStyle = 'rgba(190,120,10,.75)'; for (const [x, y, rx, ry] of [[-6, 6, 8, 7], [22, 2, 6, 5], [46, 6, 5, 4], [6, 30, 6, 5], [34, 22, 5, 4], [-44, 0, 5, 7], [-46, 26, 4, 5]]) { c.beginPath(); c.ellipse(x, y, rx, ry, -.2, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(190,120,10,.6)'; for (const [x, y] of [[-30, -28], [10, -14]]) { c.beginPath(); c.ellipse(x, y, 6, 3, -.25, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 5; c.stroke(side); c.stroke(top); c.stroke(face);
    c.restore();
    if (bite > 0) { c.strokeStyle = INK; c.lineWidth = 4; for (const [x, y, r] of [[70, -6, 20], [68, 26, 18], [74, 10, 16]]) { c.beginPath(); c.arc(x, y, r * bite, PI * .55, PI * 1.45); c.stroke(); } }
    if (window.TL) TL.obj(c, 'cheese', 5, 4, 70);
    c.restore();
    for (const cr of crumbs) { c.save(); c.globalAlpha *= cr.a; c.fillStyle = '#FFD54A'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.rect(cr.x - 6, cr.y - 5, 12, 10); c.fill(); c.stroke(); c.restore(); }
  }

  // ================= per-pair reactions =================
  // mouths (stop-list p.10, every ball its own set; open mouths only inside SPEECH):
  // RU tightT/oSmallP/gaspP«я?!»/flatP · HT smileT/sideTongueP · PA tightT/oSmallP/wavyP/hmP · MC smugP/tightT · TH smileT/oSmallP/ohP«ой»/flatP
  // NL3 tightT→chewT · CR pressP/oSmallP/gaspP/oWideP · NL4 smileT/puffP · TH (peek) oSmallP · CR finale oTinyP (both small «o», different kinds for p.10)
  const SPEECH = [];
  const SP = (n, who, a, b) => SPEECH.push({ who, start: +(REV[n] - STAND + a).toFixed(3), end: +(REV[n] - STAND + b).toFixed(3) });
  SP(0, 'RU', R1 + .02, R1 + .44); SP(2, 'TH', R1 + .02, R1 + .44); SP(3, 'CR', R1 + .02, R1 + .44);

  // ball A — watches the window, shock on the reveal (its texture spins back to its own flag), then two reactions on the beats
  function ballA(c, p, n, s, T, dx) {
    const id = p.A, side = 1;
    const v = ballViewAt(p, s), roll = (3 * sin(T * 1.2 + n) + 360 * sm(s, BACK0, BACK1)) * PI / 180;
    const ph = s < 2 * BEAT ? 0 : s < 3 * BEAT ? 1 : s < STAND ? 2 : s < R1 ? 3 : s < R2 ? 4 : 5;
    const since = [0, 2 * BEAT, 3 * BEAT, STAND, R1, R2][ph], bp = ph ? bump(s - since) : 0;
    const br = breathe(T, n), lean = sm(s, 2 * BEAT, STAND - .05) * (1 - sm(s, STAND, STAND + .25));
    // pupils follow the window centre / the flag while it travels
    const wv = s < STAND ? viewAt(p, s) : null, track = wv ? .25 * sin(T * 2.2) : 0;
    const b = { id, x: AX + dx, y: GY, r: R, t: T, sx: 1 - br + .05 * bp, sy: 1 + br - .05 * bp + .03 * lean, rot: .07 * lean, air: 0,
      flagDraw: flagOnBall(p.a, v, roll), look: [.45 + track, -.95], brow: 'sly', lid: blink(T, n + 1), wide: 0, mouth: 'pressP', inside: [], props: [], over: [] };
    if (ph === 1) Object.assign(b, { brow: 'up', wide: .3, lid: 0 });
    if (ph === 2) Object.assign(b, { brow: 'up', wide: .6, lid: 0, squint: .05 });
    if (ph >= 3) { const hop = sin(PI * seg(s, STAND, STAND + .34)); b.air = 70 * hop; b.sy += .08 * hop - .08 * pulse(s - STAND - .34, .03, .1); b.sx -= .05 * hop; }
    const shockFace = { brow: 'up', wide: 1, lid: 0, squint: 0, look: [.6, -.35], dots: true };
    const U = s - (ph === 5 ? R2 : R1);
    if (p.A === 'RU') {
      b.mouth = ph <= 2 ? 'tightT' : ph === 3 ? 'oSmallP' : ph === 4 ? (U < .44 ? 'gaspP' : 'oSmallP') : 'flatP';
      if (ph === 3) Object.assign(b, shockFace);
      if (ph === 4) { Object.assign(b, shockFace, { look: [.15, 0], dots: false }); b.over.push(shakeLines(pulse(U, .03, .3), T)); b.rot -= .1 * pulse(U, .06, .25); b.air += 30 * sin(PI * seg(U, 0, .3)); b.x += 3 * sin(T * 90) * exp(-U * 3); }
      if (ph === 5) { Object.assign(b, { brow: 'angry', browK: 1.2, lid: .42, wide: 0, look: [0, 0] }); b.inside.push(angryTop(sm(s, R2, R2 + .3))); b.x += 4 * sin(T * 70);
        b.sy -= .03 * sm(s, R2, R2 + .2); b.sx += .03 * sm(s, R2, R2 + .2); }
    } else if (p.A === 'PA') {
      b.mouth = ph <= 2 ? 'tightT' : ph === 3 ? 'oSmallP' : ph === 4 ? 'wavyP' : 'hmP';
      if (ph === 3) Object.assign(b, shockFace);
      if (ph === 4) { const dart = sin(U * 2 * PI / (BEAT * .5)) > 0; Object.assign(b, { brow: 'worried', wide: .4, lid: 0, look: dart ? [.9, -.2] : [.35, -.95] }); b.over.push(sweat(-.62, -.45, 1, T)); b.rot += .06 * sin(U * 2 * PI / (BEAT * .5)); }
      if (ph === 5) { Object.assign(b, { brow: 'worried', wide: .2, lid: .1, look: [0, 0] }); b.rot += -.1 * sm(s, R2, R2 + .3); b.over.push(sweat(-.62, -.45, 1, T)); const sh = sin(PI * seg(s, R2 + .05, R2 + .45)); b.air += 26 * sh; b.sy += .05 * sh; }
    } else if (p.A === 'TH') {
      b.mouth = ph <= 2 ? 'smileT' : ph === 3 ? 'oSmallP' : ph === 4 ? (U < .44 ? 'ohP' : 'oSmallP') : 'flatP';
      if (ph === 3) Object.assign(b, shockFace);
      if (ph === 4) { Object.assign(b, shockFace, { look: [.5, -.4] }); b.x += 5 * sin(T * 95); b.inside.push(fearTop(sm(s, R1, R1 + .2))); b.over.push(shakeLines(1, T)); b.air += 34 * sin(PI * seg(U, 0, .32)); }
      if (ph === 5) { Object.assign(b, { brow: 'up', wide: .9, lid: 0, look: [0, 0], dots: true }); b.inside.push(fearTop(1 - .4 * sm(s, R2, R2 + .4))); b.sy -= .05 * sm(s, R2, R2 + .25); b.sx += .04 * sm(s, R2, R2 + .25); b.x += 1.5 * sin(T * 60); }
    } else {   // CR
      b.mouth = ph <= 2 ? 'pressP' : ph === 3 ? 'oSmallP' : ph === 4 ? (U < .44 ? 'gaspP' : 'oSmallP') : 'oTinyP';
      if (ph === 3) Object.assign(b, shockFace);
      if (ph === 4) { Object.assign(b, shockFace, { look: [.6, -.3] }); b.x += 4 * sin(T * 92); b.over.push(shakeLines(pulse(U, .03, .4), T)); b.air += 34 * sin(PI * seg(U, 0, .32)); }
      if (ph === 5) { Object.assign(b, { brow: 'up', wide: 1, lid: 0, look: [1, -.9], dots: true }); b.x += 2 * sin(T * 80); b.inside.push(fearTop(.6)); b.rot += .06 * sm(s, R2, R2 + .3); }
    }
    b.props.push(ownMouth(b.mouth));
    FUF.ball(c, b);
  }

  // ball B — pops in on the reveal (from the right, a hop), then its two reactions
  function ballB(c, p, n, s, T, dx) {
    if (s < STAND - .05) return;
    const id = p.B, u = seg(s, STAND - .05, STAND + .5), br = breathe(T, n + 5);
    const ph = s < R1 ? 0 : s < R2 ? 1 : 2, since = [STAND, R1, R2][ph], bp = bump(s - since);
    const land = pulse(s - STAND - .5, .03, .12);
    const b = { id, x: lerp(1330, BX, ease.o(u)) + dx, y: GY, r: R, t: T, air: 140 * sin(PI * u), sx: 1 - br + .05 * bp + .07 * land, sy: 1 + br - .05 * bp - .09 * land, rot: -.25 * (1 - ease.o(u)),
      flagDraw: flagOnBall(p.b, fullView(p.b), (2 * sin(T * 1.3 + n)) * PI / 180), look: [-.9, -.2], brow: 'up', lid: blink(T, n + 7), wide: .3, mouth: 'smileT', inside: [], props: [], over: [] };
    const U = s - since;
    if (p.B === 'HT') {
      b.mouth = ph < 2 ? 'smileT' : 'sideTongueP';
      if (ph >= 1) { const hp = abs(sin(PI * U / BEAT)); b.air += 55 * hp; b.sy += .06 * hp; b.sx -= .04 * hp; Object.assign(b, { happy: 1, brow: 'up', wide: 0, look: ph === 1 ? [-1, 0] : [0, 0] }); b.inside.push(blushK(.8)); }
      if (ph === 2) { b.happy = 0; b.lid = .15; b.rot += .07 * sin(PI * U / BEAT); }
    } else if (p.B === 'MC') {
      // sunglasses on from the entry; adjusts them at the temple on b1 and again (into the camera) on b2
      const adj = ph === 1 ? seg(s, R1 + .05, R1 + .95) : ph === 2 ? seg(s, R2 + .05, R2 + .9) : 0, push = sin(PI * seg(adj, .3, .75));
      b.mouth = ph < 2 ? 'smugP' : 'tightT'; Object.assign(b, { brow: 'sly', wide: 0, lid: .3, look: ph === 2 ? [0, 0] : [-1, 0] });
      b.rot += ph >= 1 ? -.08 * sm(s, R1, R1 + .3) : 0;   // chin up
      b.props.push(shades(.05 * push, T, seg(s, R2 + .5, R2 + .85)));
      const hx = lerp(1.15, .78, sin(PI * adj)), hy = lerp(.35, -.3, sin(PI * adj)) - .05 * push;
      if (adj > 0 && adj < 1) b.over.push(hand(1, hx, hy, lerp(.4, -.7, sin(PI * adj)), 'pinch', { bend: 25 }));   // fix1: the hand only while adjusting
    } else if (p.B === 'NL3') {
      // b1: raises the cheese to the mouth, bites (bite stays visible), chews with a full cheek; b2: chewing into the camera, thumb up
      const up = sm(s, R1, R1 + .4) * (1 - sm(s, R1 + .62, R1 + 1.0)), BT = R1 + .45, bitten = s >= BT ? 1 : 0;
      b.mouth = s < BT ? 'tightT' : 'chewT'; Object.assign(b, { brow: 'sly', wide: 0, happy: ph === 2 ? 1 : 0, lid: ph === 1 && s > BT ? .35 : b.lid, look: ph === 2 ? [0, 0] : [-.8, -.1] });
      if (s > BT) b.sy += .012 * sin(T * 17);
      const hx = lerp(-1.12, -.42, up), hy = lerp(.5, .5, up);
      b.over.push((c, r) => { GLV(c, -.84 * r, .2 * r, hx * r, hy * r, .3 * r, -.3, 'fist', { bend: -20 });
        c.save(); c.translate(hx * r, hy * r - .06 * r); c.rotate(-.3 + .18 * up); const cr = [];
        for (let i = 0; i < 4; i++) { const cu = seg(s, BT + i * .03, BT + .7 + i * .05); if (cu > 0 && cu < 1) cr.push({ x: 60 + 20 * i - 30 * cu, y: -10 + 240 * cu * cu, a: 1 - seg(cu, .7, 1) }); }
        cheese(c, 1.3, bitten * sm(s, BT, BT + .06), cr, T); c.restore(); });
    } else {   // NL4 — swells with pride («again me»)
      const pf = .06 * sm(s, R1, R1 + .4) + .05 * sm(s, R2, R2 + .4) + .01 * sin(T * 7) * (ph >= 1 ? 1 : 0);
      b.sx += pf; b.sy += pf; b.mouth = ph < 2 ? 'smileT' : 'puffP';
      Object.assign(b, { brow: 'sly', wide: 0, lid: ph >= 1 ? .38 : b.lid, look: ph === 2 ? [0, 0] : [-1, 0] });
      if (ph >= 1) { b.rot += -.06 * sm(s, R1, R1 + .3); b.inside.push(blushK(.5)); }
    }
    b.props.push(ownMouth(b.mouth));
    FUF.ball(c, b);
  }

  // the finale (fix1): THAILAND (r = 60 % of a big ball) rises from BEHIND, up between Costa Rica and the Netherlands (the main balls stay put);
  // Thailand and Costa Rica turn their pupils on each other — both in shock, huge eyes, small «o»
  function peek(c, s, T, dx) {
    if (s < R2) return; const u = ease.o(seg(s, R2, R2 + .3)), r = .6 * R;
    const b = { id: 'TH2', x: 528 + dx, y: lerp(1160 + 330, 1160, u) + r, r, t: T, shadow: 0, sx: 1 + breathe(T, 9) + .04 * pulse(s - R2 - .3, .03, .12), sy: 1 - breathe(T, 9) - .05 * pulse(s - R2 - .3, .03, .12), rot: -.04 + .02 * sin(T * 3),
      flagDraw: flagOnBall('thailand', fullView('thailand'), 0), look: [-1, .9], brow: 'up', wide: 1, lid: 0, dots: true, mouth: 'oSmallP', jit: [1.5 * sin(T * 70), 0], props: [], over: [] };
    b.props.push(ownMouth('oSmallP'));
    FUF.ball(c, b);
  }

  function pairActors(c, i, s, T, dx) {
    const p = PAIRS[i];
    if (i === 3) peek(c, s, T, dx);   // behind the row and both balls
    row(c, p, s, dx);
    ballA(c, p, i, s, T, dx);
    ballB(c, p, i, s, T, dx);
  }

  // ================= title =================
  function title(c, ks) {
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    ART.txt(c, 'FLAGS ZOOMED IN', 470, 135, { size: 62, stroke: 13, fill: '#FFFFFF' });   // fix1: top of the title = 5 % of the height
    c.save(); c.translate(896, 132); c.rotate(-.25); c.scale(.5, .5); c.lineCap = 'round';   // magnifier (vector — no emoji font in the cloud)
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(36, 36); c.lineTo(78, 78); c.stroke(); c.strokeStyle = '#8A4B16'; c.lineWidth = 18; c.stroke();
    c.fillStyle = 'rgba(170,220,255,.6)'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#E8EEF5'; c.lineWidth = 11; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-16, -16, 13, 7, -.8, 0, TAU); c.fill(); c.restore();
    if (window.TL) TL.overlay(c, 'magnifier', 866, 102, 946, 170);
    c.restore();
  }

  // ================= frame =================
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    const st = stateAt(T), z = camZ(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(z);
    // background with parallax (30 % of the camera), cross-fade on the transition
    const zb = 1 + (z - 1) * .3;
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.translate(CAMC[0], CAMC[1]); c.scale(zb, zb); c.translate(-CAMC[0], -CAMC[1]);
    background(c, PAIRS[st.n].hue, T, 1);
    if (st.next) background(c, PAIRS[st.next.n].hue, T, st.k);
    c.restore();
    // the world through the camera
    c.save(); c.translate(CAMC[0], CAMC[1]); c.scale(z, z); c.translate(-CAMC[0], -CAMC[1]);
    windowFrame(c, T, st);
    pairActors(c, st.n, st.s, T, -1080 * st.k);
    if (st.next) pairActors(c, st.next.n, st.next.s, T, 1080 * (1 - st.k));
    c.restore();
    // soft vignette
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 900, 620, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,0,24,.42)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    title(c, ks);
  }

  const pStart = n => REV[n] - STAND;   // video time of pair n's local 0 (pair 1: negative)
  const tlMeta = () => {
    const scenes = [1, 2, 3].map(n => +(pStart(n)).toFixed(3)), actions = [], effects = [];
    PAIRS.forEach((p, n) => { const t0 = pStart(n);
      actions.push({ start: +Math.max(0, t0).toFixed(3), end: +(t0 + STAND).toFixed(3), name: `window_zoom_${p.a}` });
      actions.push({ start: +(t0 + R1).toFixed(3), end: +(t0 + R1 + 1.0).toFixed(3), name: `${p.B}_reaction_1` });
      effects.push({ start: +(t0 + STAND - .12).toFixed(3), end: +(t0 + STAND + .5).toFixed(3), name: `reveal_pop_${n + 1}` });
      if (n < 3) effects.push({ start: +(t0 + TR0).toFixed(3), end: +(t0 + PAIR).toFixed(3), name: `slide_${n + 1}` }); });
    effects.push({ start: +(END - TRD).toFixed(3), end: +END.toFixed(3), name: 'slide_loop' });
    return { end: +END.toFixed(4), cuts: [], scenes, firstEvent: +(B0 + 0).toFixed(3), title: { present: true, required: true }, speech: SPEECH, actions, effects,
      mustSee: [{ id: 'window', from: 0, to: END }, { id: 'flagB', from: REV[0] + .3, to: REV[0] + 2 }] };
  };
  return { draw, END, tlMeta, BEAT, B0, DROP, PAIR, STAND, R1, R2, REV, S0, TR0, PAIRS, FL, viewAt, stateAt, camZ, PI_, CAMC, coverView, standView, SPEECH };
})();
