// d2/gt_scenes.js — greece_turkey_1 «Greece vs Turkey: Constantinople» (short, 20.0 s). Props: d2/gt_art.js; map B: d2/map_style.js.
// v2 (owner's edit 16.12): the WHOLE video is ONE map-B shot (top view) from frame 0 to the end — no side sets, no cuts; transitions only by the
// camera (push-ins / pull-outs / pans). Geography: the strait Lesbos (GR) — Ayvalık coast (TR) = the border (hook, argue, humiliation,
// transformation); Istanbul = the 1453 model, the ghost, the city label ISTANBUL → CONSTANTINOPLE, the loop.
// Old street version: out/greece_turkey_1/v1_street/gt_scenes_v1.js.
// Capture mechanics 1:1 with the old «Who's the real Rus?» (CheekyWhys remotion/src/ukraine/scenes/map.tsx, read-only).
// Music: ELECTROSOULS (Mega Slowed), owner's recording from 7.156 s (track 1:01.226): the drop = 10.000 s. Grid: beat 0.4262 s; g(k) = 0.197 + k·beat.
window.GTS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;
  const BT = .4262, g = k => .197 + k * BT, DROP = 10, b = n => DROP + n * BT, END = 20.0;
  // scenes = meaning boundaries (no cuts): hook · outrage · 1453 · argue · humiliation · ghost A · ghost B · transformation ·
  // capture 1 · capture 2 · capture 3 + Bosphorus · Istanbul + the label cracks · CONSTANTINOPLE falls · the loop
  // v3 (owner 16.12): the flights to Istanbul and back take ≥ 1.0 s each (zoom never below 1.3) → the first 8 s re-timed
  const FLY1 = [2.45, 3.45], FLY2 = [4.35, 5.35], FIRE = g(8), HIT = FIRE + .27;
  const ARG1 = g(11.5), ARG2 = g(12.5), HUM0 = 5.95, FLICK = 7.40, GH0 = 7.55;
  const SB = [0, g(3), FLY1[0], FLY1[1], FLY2[0], HUM0, GH0, 8.75, DROP, b(3), b(5.5), b(8), b(11), b(14), 17.185, g(43), END];
  const CUTS = [];
  const sceneAt = T => { let i = 0; while (i < SB.length - 2 && T >= SB[i + 1]) i++; return i; };
  // ---- lines (video time; words appear when spoken; k = keyword colour) ----
  const COL = { gr: '#5AB0FF', tr: '#FF4A4A', gh: '#FFD34A' };
  const LINES = [
    { who: 'TR', s: 0.0, e: 1.49, w: [[-.15, 'Mmm…'], [.40, 'TURKISH', 1], [.76, 'baklava!']] },
    { who: 'GR', s: 1.50, e: 2.62, w: [[1.50, 'TURKISH?!', 1], [2.09, "It's"], [2.19, 'GREEK!', 1]] },
    { who: 'TR', s: 2.62, e: 4.53, w: [[2.62, 'Like'], [2.95, 'your'], [3.36, 'CONSTANTINOPLE?', 1]] },
    { who: 'GR', s: ARG1, e: ARG1 + .64, w: [[ARG1, 'GREEK!', 1]] },
    { who: 'TR', s: ARG2, e: ARG2 + .73, w: [[ARG2, 'TURKISH!', 1]] },
    { who: 'TR', s: 6.30, e: 7.92, w: [[6.30, 'Cry'], [6.62, 'about'], [7.02, 'it,'], [7.28, 'little'], [7.40, 'GREECE.', 1]] },
    { who: 'GH', s: 7.92, e: 11.22, w: [[7.92, 'Greece…'], [8.75, 'REMEMBER…', 1], [9.75, 'CONSTANTINOPLE!', 1]] },
    { who: 'GR', s: 11.25, e: 12.65, w: [[11.25, 'AERAAA!', 1]] },
    { who: 'TR', s: 12.79, e: 13.55, w: [[12.79, 'Wait-'], [13.05, 'wait-'], [13.3, 'WAIT!', 1]] },
    { who: 'TR', s: 15.0, e: 16.13, w: [[15.0, 'NOT'], [15.3, 'ISTANBUL!!', 1]] },
    { who: 'GR', s: 17.05, e: 18.40, w: [[17.05, 'CONSTANTINOPLE!', 1]] },
    { who: 'GR', s: 18.40, e: 19.45, w: [[18.40, 'Greek', 1], [18.80, 'baklava.']] },
    { who: 'TR', s: 19.46, e: 20.0, w: [[19.46, '…Turkish.', 1]] },
  ];
  // voice placement (tools/gt_mix.py reads this): [line index, take file, src from, src to, video time, tempo]
  const VOICE = [
    [0, '01_tr_t1.wav', 0, .40, 0, 1], [0, '01_tr_t1.wav', 1.46, 2.80, .38, 1.2],
    [1, '02_gr_t1.wav', 0, .59, 1.50, 1], [1, '02_gr_t1.wav', 1.01, 1.65, 1.98, 1],
    [2, '03_tr_t3.wav', .69, 1.40, 2.62, 1], [2, '03_tr_t3.wav', 1.81, 2.98, 3.36, 1],
    [3, '04_gr_t3.wav', .06, .70, ARG1, 1], [4, '05_tr_t3.wav', .04, .77, ARG2, 1],
    [5, '06_tr_t2.wav', .04, 1.92, 6.30, 1.15],
    [6, '07_gh_t6.wav', 0, .91, 7.92, 1.1], [6, '07_gh_t6.wav', 1.35, 2.53, 8.75, 1.2], [6, '07_gh_t6.wav', 2.68, 4.30, 9.75, 1.1],
    [7, '08_gr_t6.wav', 0, 1.45, 11.25, 1], [8, '09_tr_t2.wav', .04, .79, 12.79, 1], [9, '10_tr_t2.wav', .04, 1.17, 15.0, 1],
    [10, '11_gr_t2.wav', .12, 1.47, 17.05, 1], [11, '12_gr_t2.wav', .04, 1.10, 18.40, 1], [12, '13_tr_t2.wav', .77, 1.39, 19.46, 1.15],
  ];
  const SPEECH = LINES.map(l => ({ who: l.who, start: l.s, end: l.e }));
  const talking = (who, T) => LINES.some(l => l.who === who && T >= l.s && T <= l.e);
  const lip = T => .4 + .6 * Math.abs(sin(T * 14.5));
  // ---- helpers ----
  const pulse = (u, a = .03, d = .12) => u < 0 ? 0 : u < a ? u / a : Math.exp(-(u - a) / d);
  const punch = (u, amp, d = .18) => u < 0 || u > d * 2.2 ? 0 : amp * (u < .05 ? u / .05 : Math.exp(-(u - .05) / d * 1.6));
  const step = (T, t0, a, d = .25) => a * ease.o(seg(T, t0, t0 + d));
  const blinkK = (t, s) => { const u = (t + s * 1.7) % (2.7 + s % .8); return u < .08 ? 1 : 0; };
  const shake = (T, hits, amp, d = .3) => { let x = 0, y = 0; for (const h of hits) { const u = T - h; if (u >= 0 && u < d) { const k = (1 - u / d) * amp; x += k * sin(u * 95 + h); y += k * cos(u * 83 + h * 2); } } return [x, y]; };
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bxl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const hopAir = (t, t0, dur, h) => { const w = (t - t0) / dur; return w > 0 && w < 1 ? 4 * w * (1 - w) * h : 0; };
  const mixE = (T, t0, t1) => ease.io(seg(T, t0, t1));

  // ====================================================================================================================
  // BALL LAYERS
  // ====================================================================================================================
  const tears = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= cl(k);
    for (const s of [-1, 1]) { const x = s * .3 * r, y0 = .05 * r, L = (.35 + .35 * k) * r;
      c.fillStyle = 'rgba(120,200,255,.9)'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(x - .05 * r, y0); c.quadraticCurveTo(x - .07 * r + .02 * r * sin(t * 9 + s), y0 + L * .6, x - .02 * r, y0 + L); c.lineTo(x + .05 * r, y0 + L); c.quadraticCurveTo(x + .07 * r, y0 + L * .6, x + .05 * r, y0); c.closePath(); c.fill(); c.stroke();
      const dy = ((t * 2.2 + (s > 0 ? .5 : 0)) % 1) * .5 * r; c.beginPath(); c.ellipse(x + s * .1 * r, y0 + L + dy, .04 * r, .06 * r, 0, 0, TAU); c.fill(); c.stroke(); }
    c.restore(); };
  const anger = k => (c, r) => { if (k <= 0) return; const gr = c.createLinearGradient(0, -r, 0, .1 * r); gr.addColorStop(0, `rgba(220,20,30,${.65 * k})`); gr.addColorStop(1, 'rgba(220,20,30,0)'); c.fillStyle = gr; c.fillRect(-r, -r, 2 * r, 2 * r); };
  const sweat = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; const y = -.55 * r + ((t * .9) % 1) * .4 * r; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r;
    c.beginPath(); c.moveTo(.72 * r, y - .14 * r); c.quadraticCurveTo(.84 * r, y + .02 * r, .74 * r, y + .06 * r); c.quadraticCurveTo(.62 * r, y + .02 * r, .72 * r, y - .14 * r); c.fill(); c.stroke(); c.restore(); };
  const glowEyes = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { const x = s * .3 * r, y = -.12 * r; c.fillStyle = GTA.rgrad(c, x, y, 0, .42 * r * (1 + .08 * sin(t * 20)), [[0, `rgba(255,255,255,${k})`], [.25, `rgba(120,210,255,${.9 * k})`], [1, 'rgba(60,140,255,0)']]); c.beginPath(); c.arc(x, y, .45 * r, 0, TAU); c.fill(); }
    c.restore(); };
  const trayHat = (k, rot, t) => (c, r) => { if (k <= 0) return; c.save(); c.translate(0, -.98 * r - (1 - ease.o(k)) * 1.2 * r); c.rotate(rot); GTA.tray(c, 0, 0, 1.45 * r, { empty: true, t, id: k >= 1 ? 'tray_on_head' : null }); c.restore(); };
  const fezL = (t, sw = 0, tilt = -.12) => GTA.fez(t, sw, tilt);
  function put(c, o) {
    const br = 1 + .018 * sin(o.t * 3.1 + (o.ph || 0));
    const bb = Object.assign({ shadow: 1 }, o, { sx: (o.sx || 1) / Math.sqrt(br), sy: (o.sy || 1) * br });
    if (blinkK(o.t, o.ph || 1) && !o.happy && !o.wide && !o.noBlink) bb.lid = 1;
    FUF.ball(c, bb); return bb;
  }
  function GR(c, o) {
    const t = o.t, kit = o.kit || {};
    const under = [], over = [], mid = [];
    if (kit.cape > 0) under.push(GTA.cape(t, kit.cape, o.wind ?? .5));
    if (o.anger) mid.push(anger(o.anger));
    if (o.tears) over.push(tears(o.tears, t));
    if (kit.helmet > 0) over.push(GTA.helmet(t, kit.helmet, o.crestSw || 0));
    if (o.glow) over.push(glowEyes(o.glow, t));
    if (o.trayHat) over.push(trayHat(o.trayHat, o.trayRot || 0, t));
    if (o.sweat) over.push(sweat(o.sweat, t));
    return put(c, Object.assign({ id: 'GR', ph: 1.3, under, over, inside: mid }, o));
  }
  function TR(c, o) {
    const t = o.t, over = [], mid = [];
    if (o.anger) mid.push(anger(o.anger));
    if (o.tears) over.push(tears(o.tears, t));
    if (o.sweat) over.push(sweat(o.sweat, t));
    over.push(fezL(t, o.tassel || 0, o.fezTilt ?? -.12));
    return put(c, Object.assign({ id: 'TR', ph: 2.6, over, inside: mid }, o));
  }
  function BYZ(c, o) {
    const over = [GTA.crown(o.t, o.crown ?? 1)];
    return put(c, Object.assign({ id: 'BYZ', ph: 3.3, flagDraw: GTA.byzFlag, over }, o));
  }
  const BP = (o, u, v) => [o.x + u * o.r * (o.sx || 1), o.y - (o.air || 0) - o.r * (o.sy || 1) + v * o.r * (o.sy || 1)];
  const glove = (c, o, au, av, hx, hy, s, a, kind, op) => { const [ax, ay] = BP(o, au, av); FUF.glove(c, ax, ay, hx, hy, s, a, kind, op || {}); };

  // ====================================================================================================================
  // CAPTIONS: Impact, black outline, words pop in when spoken; keyword in the speaker's colour
  // ====================================================================================================================
  function caption(c, T) {
    const L = LINES.filter(l => T >= l.s - .02 && T <= l.e + .35).pop(); if (!L) return;   // the latest line wins
    const y = L.who === 'GH' ? 240 : L.s > 2.5 && L.s < 4.5 ? 560 : 300, wrap = L.who === 'GH' ? 1000 : 820;
    const col = COL[L.who.toLowerCase()], words = L.w.filter(w => T >= w[0] - .01);
    if (!words.length) return;
    const fs = 104; c.save(); c.font = `${fs}px Anton, sans-serif`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
    const all = L.w.map(w => ({ s: w[1], k: w[2], t: w[0], w: c.measureText(w[1]).width })), sp = fs * .26, rows = [[]]; let rw = 0;
    for (const a of all) { if (rw && rw + sp + a.w > wrap) { rows.push([]); rw = 0; } rows[rows.length - 1].push(a); rw += (rw ? sp : 0) + a.w; }
    const fade = 1 - seg(T, L.e + .2, L.e + .35);
    // fix 7 (overlay check): a row wider than the safe zone 56…948 is scaled down; the pop overshoot never leaves it either
    rows.forEach((row, ri) => { const W = row.reduce((s, a) => s + a.w, 0) + sp * (row.length - 1), rk = Math.min(1, 880 / W); let x = 540 - W * rk / 2; const yy = y + ri * fs * 1.02;
      for (const a of row) { if (T >= a.t - .01) { const u = T - a.t, cx = x + a.w * rk / 2, hw = a.w / 2 + fs * .09, sc = Math.min((u < .12 ? .6 + .55 * ease.back(cl(u / .12)) : 1) * rk, (948 - cx) / hw, (cx - 56) / hw);
        c.save(); c.globalAlpha *= fade; c.translate(cx, yy - fs * .35); c.scale(sc, sc); c.rotate(a.k ? -.03 : 0);
        c.lineWidth = fs * .17; c.strokeStyle = '#000'; c.strokeText(a.s, -a.w / 2, fs * .35);
        c.fillStyle = a.k ? col : '#FFFFFF'; c.fillText(a.s, -a.w / 2, fs * .35);
        if (a.k && L.who === 'GR') { c.save(); c.beginPath(); c.rect(-a.w / 2, -fs * .4, a.w, fs * .32); c.clip(); c.fillStyle = '#FFFFFF'; c.fillText(a.s, -a.w / 2, fs * .35); c.restore(); }
        if (window.TL && c.globalAlpha >= .05) TL.text(c, a.s, -a.w / 2 - fs * .09, -fs * .5, a.w / 2 + fs * .09, fs * .45);
        c.restore(); }
        x += (a.w + sp) * rk; } });
    c.restore();
  }

  // ====================================================================================================================
  // SCREEN EFFECTS
  // ====================================================================================================================
  const OFF = [];
  const off = (k, W, H) => { let o = OFF[k]; if (!o) o = OFF[k] = document.createElement('canvas'); if (o.width !== W || o.height !== H) { o.width = W; o.height = H; } return o; };
  function rgbSplit(c, ks, k, fn) {
    const W = c.canvas.width, H = c.canvas.height, O = off(0, W, H), o = O.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(ks, 0, 0, ks, 0, 0);
    const keep = window.TL; window.TL = null; try { fn(o); } finally { window.TL = keep; }
    for (const [n, col, dx] of [[1, '#FF0000', -6], [2, '#00FFFF', 6]]) {
      const Q = off(n, W, H), q = Q.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(O, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-in'; q.drawImage(O, 0, 0); q.globalCompositeOperation = 'source-over';
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .9 * k; c.globalCompositeOperation = 'screen'; c.drawImage(Q, dx * ks, 0); c.restore();
    }
  }
  function darkVignette(c, ks, k, cx, cy) {   // edges almost black, centre ≈ 70 % brightness at k = 1
    if (k <= 0) return; c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha = k;
    c.translate(cx, cy); c.scale(1, 1920 / 1080);
    const gr = c.createRadialGradient(0, 0, 0, 0, 0, 720); gr.addColorStop(0, 'rgba(0,0,0,.3)'); gr.addColorStop(.38, 'rgba(0,0,0,.38)'); gr.addColorStop(.6, 'rgba(0,0,0,.7)'); gr.addColorStop(.85, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,.95)');
    c.fillStyle = gr; c.fillRect(-1400, -1400, 2800, 2800); c.restore();
  }
  function rays(c, x, y, k, t, col = '200,230,255') {
    if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(t * .25);
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, w = .07 + .05 * hash(i); c.fillStyle = `rgba(${i % 2 ? '255,255,255' : col},${.32 * k})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a - w) * 1500, sin(a - w) * 1500); c.lineTo(cos(a + w) * 1500, sin(a + w) * 1500); c.closePath(); c.fill(); }
    c.fillStyle = GTA.rgrad(c, 0, 0, 0, 520, [[0, `rgba(255,255,255,${.7 * k})`], [1, 'rgba(160,210,255,0)']]); c.beginPath(); c.arc(0, 0, 520, 0, TAU); c.fill();
    c.restore();
  }
  function shockRing(c, x, y, u, R, col = '255,250,220', w = 14) { if (u < 0 || u > 1) return; c.save(); c.strokeStyle = `rgba(${col},${1 - u})`; c.lineWidth = w * (1 - u) + 2; c.beginPath(); c.arc(x, y, R * ease.o(u), 0, TAU); c.stroke(); c.restore(); }
  function sparks(c, x, y, u, n, spread, seed, col = '255,236,150') { if (u < 0 || u > 1) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const a = hash(i + seed) * TAU, v = spread * (.5 + .7 * hash(i * 3 + seed)), px = x + cos(a) * v * ease.o(u), py = y + sin(a) * v * ease.o(u) + 120 * u * u;
      c.strokeStyle = `rgba(${col},${1 - u})`; c.lineWidth = 4 * (1 - u) + 1; c.beginPath(); c.moveTo(px, py); c.lineTo(px - cos(a) * 18 * (1 - u), py - sin(a) * 18 * (1 - u)); c.stroke(); }
    c.restore(); }
  function burst(c, x, y, u, R) { if (u < 0 || u > 1) return; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = GTA.rgrad(c, x, y, 0, R * (.4 + .6 * u), [[0, `rgba(255,255,255,${1 - u})`], [.4, `rgba(255,240,180,${.6 * (1 - u)})`], [1, 'rgba(255,240,180,0)']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.restore(); }
  function dust(c, x, y, s, u, seed = 1) { GTA.smokePuffs(c, x, y, s, u, 8, seed, '214,196,170'); }

  // ====================================================================================================================
  // WORLD: map B projection, anchors, the camera
  // ====================================================================================================================
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * cl(lat, -89, 89) * D));
  const W = (lon, lat) => [lon * D, -MY(lat)];
  const P0 = 15500;                      // screen px per world unit at camera z = 1 (z ≥ 1.00 always)
  const GY = 1450;                       // «stage» ground line: the old street layout is placed on the map by an anchor + a scale
  const Kw = 2.9e-5;                     // world units per stage px (so a ball of stage radius 175 ≈ the capture ball 125·z/1.6)
  const S0 = W(26.66, 39.17);            // the strait Lesbos ↔ Ayvalık coast = stage point (540, GY)
  const IST = W(28.97, 41.01);           // Istanbul (the city dot)
  const S1 = [IST[0] + (540 - 380) * Kw, IST[1]];   // stage for Istanbul scenes: stage x 380 = the city
  const MC = W(28.95, 41.02);            // the 1453 model
  const LBL = [IST[0], IST[1] - .0160];     // the city label ISTANBUL / CONSTANTINOPLE (world)
  const SW = (S, x, y) => [S[0] + (x - 540) * Kw, S[1] + (y - GY) * Kw];
  const fin = o => Object.assign(o, { p: P0 * o.z, ox: 540 + (o.sx || 0), oy: 960 + (o.sy || 0) });
  const SX = (cam, [X, Y]) => [cam.ox + (X - cam.cx) * cam.p, cam.oy + (Y - cam.cy) * cam.p];
  const setW = (c, cam, ks) => c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox - cam.cx * cam.p), ks * (cam.oy - cam.cy * cam.p));
  // camera shots: (cx, cy) = world point at the screen centre (540, 960)
  const stCam = (S, fx, gyS, z) => { const k = Kw * P0 * z, w = SW(S, fx, GY - (gyS - 960) / k); return { cx: w[0], cy: w[1], z }; };   // stage x fx at screen x 540, stage ground at screen y gyS
  const camMix = (A, B, e) => ({ cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e), z: Math.exp(lerp(Math.log(A.z), Math.log(B.z), e)) });
  const fly = (A, B, u, zMin) => { const m = camMix(A, B, ease.io(u)), d = Math.max(0, Math.log(Math.min(A.z, B.z) / zMin)); m.z = Math.exp(Math.log(m.z) - d * sin(PI * u)); return m; };

  // ====================================================================================================================
  // STAGE SCENES ON THE MAP (old street layouts; positions blend so the single shot never jumps)
  // ====================================================================================================================
  const R0 = 165, GX = 330, TX = 750;
  // --- 0 / 1: the hook (Turkey's long arm yanks the tray across the strait, bites) + Greece outraged ---
  function hook(c, T, outr) {
    const yank = ease.io(seg(T, 0, .3)), bite = .45;
    const gr = { x: GX, y: GY, r: R0, t: T, look: [.6, -.05], wide: outr ? 0 : 1, brow: outr ? 'angry' : 'worried', browK: 1, mouth: talking('GR', T) ? (T > 2.17 ? 'roarT' : 'yellT') : 'wavyP', mouthK: talking('GR', T) ? lip(T) : 1,
      anger: outr ? .3 + .5 * seg(T, 2.14, 2.29) : 0, sx: 1 + .06 * punch(T - 2.19, 1), sy: 1 - .06 * punch(T - 2.19, 1), jit: outr ? [3 * sin(T * 90), 3 * cos(T * 77)] : [0, 0], rot: outr ? .1 : .05 * sin(T * 2) };
    GR(c, gr);
    const sp = talking('TR', T), tr = { x: TX, y: GY, r: R0, t: T, look: [-.3, 0], happy: !outr && T > bite && T < bite + .3 ? 1 : 0, brow: 'up', lidL: .35, lidR: .35,
      mouth: sp ? (Math.floor(T * 9) % 3 === 0 ? 'chewT' : 'grinT') : outr ? 'smugP' : 'chewT', mouthK: sp ? lip(T) : 1, rot: -.05 + .03 * sin(T * 3) };
    // the tray: at frame 0 still in Greece's hands with Turkey's glove on it → yanked over the water to Turkey's left side
    const t0x = GX + 205, t0y = GY - 185, t1x = TX - R0 * 1.05, t1y = GY - R0 * .55;
    const tx = lerp(t0x, t1x, yank), ty = lerp(t0y, t1y, yank) - 70 * sin(PI * yank);
    const eaten = new Set(T > .3 ? [3, 9, 15] : [9, 15]);
    // Greece's hands (under the tray): holding it at frame 0, then grabbing at the air
    const reach = outr ? 0 : 1 - ease.io(seg(T, .35, 1.2)), hold = 1 - yank;
    const hx = lerp(lerp(GX + 150, GX + 260, reach), tx - 85, hold), hy = lerp(GY - 250 - 30 * sin(T * 8) * reach, ty + 40, hold);
    glove(c, gr, .85, .05, hx, hy, 52, -.2, outr ? 'fist' : 'open');
    glove(c, gr, .7, .35, hx - 20, hy + 70, 50, .2, outr ? 'fist' : 'open');
    TR(c, tr);
    GTA.tray(c, tx, ty, R0 * 1.25, { t: T, eaten, id: 'baklava', rot: .25 * sin(PI * yank) });   // in front of Turkey: he holds it at his side
    glove(c, tr, -.82, .15, tx + R0 * .3, ty + R0 * .18, R0 * .34, -.3, 'palmUp');
    // the piece: picked from the tray (0.30) → to the mouth → bite (0.45), chewing, crumbs
    if (T > .3) { const pu = ease.o(seg(T, .3, bite)), mx = TX - 85, my = GY - R0 * .85 + 10 * sin(T * 6);
      const px = lerp(tx + 10, mx, pu), py = lerp(ty - 20, my, pu);
      GTA.piece(c, px - 40, py, 54, { bite: T > bite ? 1 : 0, rot: -.4, seed: 3 }); ob(c, 'baklava_piece', px - 40, py, 54);
      glove(c, tr, -.6, .45, px + 10, py + 30, 50, .4, 'pinch');
      GTA.crumbs(c, TX - 30, GY - R0 * .8, T - bite, 9, 1); }
    if (outr) GTA.crumbs(c, TX - 30, GY - R0 * .8, T - 2.19, 6, 5);
  }
  // --- 3: argue nose to nose across the strait (Greek! / TURKISH!) ---
  function argue(c, T) {
    const p1 = ARG1, p2 = ARG2, sq = .5 + .5 * sin(T * 9);
    // edit 3 (owner 16.12): forehead to forehead — the balls only touch at the edges, both faces fully visible
    const push = 24 * sin(T * 7), RA = 165, gx = 540 - 161 + push, tx = 540 + 161 + push;
    const gr = { x: gx, y: GY, r: RA, t: T, look: [1, 0], brow: 'angry', anger: .35 + .4 * seg(T, p1, p1 + .2), mouth: talking('GR', T) ? 'yellT' : 'clenchP', mouthK: talking('GR', T) ? lip(T) : 1, sx: .97, sy: 1.03, rot: .1 };
    const tr = { x: tx, y: GY, r: RA, t: T, look: [-1, 0], brow: 'angry', anger: .2 + .5 * seg(T, p2, p2 + .2), mouth: talking('TR', T) ? 'grinT' : 'tightT', mouthK: talking('TR', T) ? lip(T) : 1, sx: .97, sy: 1.03, rot: -.1, tassel: .3 * sin(T * 9) };
    TR(c, tr); GR(c, gr);
    GTA.tray(c, tx + 205, GY - 110, 150, { t: T, eaten: new Set(GTA.BK_PIECES.map((_, i) => i).filter(i => i > 1)), id: 'baklava' });
    glove(c, tr, .85, .45, tx + 190, GY - 130, 48, 0, 'palmUp');
    glove(c, gr, -.85, .3, gx - 190 - 15 * sq, GY - 330 + 20 * sq, 50, -.4, 'fist');   // Greece shakes her fist on the outer side    for (const [t0, x0, dir] of [[p1, gx + 100, 1], [p2, tx - 100, -1]]) { const u = T - t0; if (u > 0 && u < .5) for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(200,235,255,.9)'; c.beginPath(); c.arc(x0 + dir * (60 + 300 * u) * (.6 + .4 * hash(k)), GY - 230 - 80 * hash(k * 3) + 300 * u * u, 7, 0, TAU); c.fill(); } }
  }
  // --- 4: the empty tray on Greece's head + the flick ---
  function humil(c, T) {
    const e = mixE(T, HUM0, HUM0 + .26);   // from the argue layout
    const put0 = HUM0 + .05, put1 = put0 + .85, shrink = ease.io(seg(T, FLICK, FLICK + .4));
    const hk = ease.io(seg(T, put0, put1)), gx = lerp(379, 380, e), txb = lerp(701, 720, e), rr = lerp(165, 180, e);
    const gr = { x: gx, y: GY, r: rr * (1 - .12 * shrink), t: T, look: [.5, -.4 + .3 * hk], brow: 'worried', mouth: 'wavyP', tears: shrink + .3 * hk, sy: 1 - .08 * shrink, sx: 1 + .04 * shrink, rot: -.06 * shrink, jit: shrink > 0 ? [2 * sin(T * 70), 0] : [0, 0],
      trayHat: hk >= 1 ? 1 : 0, trayRot: -.12 + .25 * pulse(T - FLICK, .02, .2) * sin((T - FLICK) * 40) };
    GR(c, gr);
    const tr = { x: txb, y: GY, r: rr, t: T, look: [-.6, -.3], lidL: .4, lidR: .4, brow: 'up', happy: T > FLICK + .1 && !talking('TR', T) ? 1 : 0, mouth: talking('TR', T) ? 'laughP' : 'sideTongueP', mouthK: talking('TR', T) ? lip(T) : 1, rot: -.1 + .04 * sin(T * 4) };
    TR(c, tr);
    if (hk < 1) { const x = lerp(txb - 200, gx, hk), y = lerp(GY - 300, GY - gr.r * 2 - 5, hk) - 160 * sin(PI * hk); GTA.tray(c, x, y, gr.r * 1.45, { empty: true, t: T, rot: (1 - hk) * .6, id: 'tray_on_head' }); ob(c, 'tray', x, y, gr.r * .7);
      glove(c, tr, -.7, -.2, x + 90, y + 30, 54, PI, 'palmUp'); glove(c, tr, -.5, .2, x + 40, y + 60, 52, PI, 'palmUp'); }
    else { const fu = seg(T, FLICK - .45, FLICK + .1), fx = lerp(560, 470, ease.i(fu)), fy = GY - gr.r * 2 - 10;
      glove(c, tr, -.75, -.3, fx, fy, 54, PI + .3, T < FLICK ? 'pinch' : 'open');
      const u = T - FLICK; if (u > 0 && u < .5) for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(255,255,255,${1 - u / .5})`; c.lineWidth = 6; c.beginPath(); c.arc(gx, GY - gr.r * 2 - 20, 60 + k * 40 + 200 * u, -2.4, -.7); c.stroke(); } }
  }
  // --- 5–6: the two balls under the ghost (the ghost itself is over Istanbul, drawn in world space) ---
  // v3 (owner 16.12): the camera is CLOSE on Greece; the huge ghost rises from the haze and looms BEHIND Greece (stage coords)
  const GHOST_IN = 8.0, MEM = [7.92, 8.75, 9.75], MEM_D = .23, GHX = 440, GHY = 740, GHR = 330;
  function ghostFig(c, T, a) {
    const ga = ease.io(seg(T, GHOST_IN, GHOST_IN + 1.0)) * a;
    GTA.haze(c, GHX, GHY + 160, 520, Math.max(seg(T, GH0, GH0 + 1.2) * a, ga), T);
    if (ga <= 0) return;
    const sp = talking('GH', T), gy = GHY + 520 * (1 - ga) - 22 * sin(T * 1.4);
    c.save(); c.globalAlpha = .15 + .65 * ga;
    BYZ(c, { id: 'GH', x: GHX + 12 * sin(T * .9), y: gy + GHR, r: GHR * (.75 + .25 * ga), t: T, look: [-.25, .55], shadow: 0, brow: 'angry', browK: .7, mouth: sp ? 'roarT' : 'tightT', mouthK: sp ? .5 + .5 * lip(T) : 1, glow: 'rgba(190,120,255,.9)', crown: 1, noBlink: true });
    c.restore();
  }
  function ghostActors(c, T) {
    const e = mixE(T, GH0, GH0 + .45);
    const gl = ease.io(seg(T, 9.0, 9.85)), shakeK = seg(T, 8.0, 9.9), ga = ease.io(seg(T, GHOST_IN, GHOST_IN + 1.0));
    ghostFig(c, T, 1);
    const gr = { x: lerp(380, 360, e), y: GY, r: lerp(158.4, 160, e), t: T, look: gl > .2 ? [.5, -.1] : ga > .4 ? [-.3, -.7] : [.3, .2], brow: gl > .2 ? 'angry' : 'worried', browK: 1, mouth: gl > .3 ? 'clenchP' : 'wavyP', tears: 1 - gl, glow: gl, sy: .92 + .08 * gl, jit: [6 * shakeK * sin(T * 60), 3 * shakeK * cos(T * 55)], trayHat: 1, trayRot: -.1 + .1 * shakeK * sin(T * 40), anger: gl * .5, ph: 1.3 };
    GR(c, gr);
    const fe = seg(T, 9.1, 9.85), txp = lerp(720, 790, e);
    const tr = { x: txp, y: GY, r: lerp(180, 160, e), t: T, look: fe > 0 ? [-.8, -.6] : [.2, 0], happy: fe <= 0 && T < 8.8 ? 1 : 0, wide: fe > .3 ? 1 : 0, brow: fe > 0 ? 'worried' : 'up', mouth: fe > .3 ? 'pressP' : 'chewT', fear: fe, sweat: fe, rot: .05 * sin(T * 3), jit: fe > .3 ? [3 * sin(T * 90), 0] : [0, 0] };
    TR(c, tr);
    GTA.piece(c, txp - 130, GY - 210, 30, { bite: .6, rot: .3, seed: 4 }); glove(c, tr, -.75, .2, txp - 120, GY - 180, 46, PI, 'pinch');
  }
  // --- 7: the transformation on the strait ---
  const KIT = { helmet: b(.5), shield: b(1), cape: b(1.5), spear: b(2) }, BASH = b(2.7);
  const SPEAR_AT = [360 + 220, GY + 10];
  function transform(c, T) {
    const s = T - DROP, slow = s < .12 ? 1 : s < .85 ? .15 : 1;
    ghostFig(c, T, 1 - ease.io(seg(T, 10.9, 11.3)));   // the ghost still roars «CONSTANTINOPLE!» over the drop, then fades
    rays(c, 360, GY - 190, (1 - ease.io(seg(T, b(2), b(2.9)))) * cl(s / .1), T * (slow < 1 ? .3 : 1));
    const arr = n => ease.o(seg(T, KIT[n] - .2, KIT[n]));
    const slam = T - KIT.spear, kick = punch(slam, 1, .15);
    const kit = { helmet: arr('helmet'), shield: arr('shield'), cape: arr('cape'), spear: arr('spear') };
    const tu = seg(T, DROP, DROP + .7); if (tu < 1) { c.save(); c.translate(360 + 500 * tu, GY - 330 - 700 * tu + 900 * tu * tu); c.rotate(tu * 9); GTA.tray(c, 0, 0, 230, { empty: true, t: T }); c.restore(); }
    const rise = ease.back(seg(T, DROP, DROP + .5));
    const gr = { x: 360, y: GY, r: 160 + 20 * rise, t: T, look: [.6, 0], brow: 'angry', browK: 1.2, glow: 1 - .6 * seg(T, b(2), b(3)), mouth: talking('GR', T) ? 'roarT' : 'tightT', mouthK: talking('GR', T) ? .6 + .4 * lip(T) : 1, kit, crestSw: .3 * sin(T * 6),
      sx: 1 + .1 * kick, sy: 1 - .1 * kick, rot: .04 * sin(T * 3), noBlink: true, wind: .8 };
    const sk = kit.spear; if (sk > 0) { const sx0 = SPEAR_AT[0], sy0 = SPEAR_AT[1] - (1 - sk) * 600; GTA.spear(c, sx0, sy0, sx0 + 30, sy0 - 640, 14); ob(c, 'spear', sx0 + 15, sy0 - 320, 60); }
    GR(c, gr);
    if (sk > 0) glove(c, gr, .85, .2, 360 + 222, GY - 260 - (1 - sk) * 600, 56, 0, 'fist');
    const shk = kit.shield; if (shk > 0) { const bash = ease.o(seg(T, BASH - .12, BASH)) * (1 - ease.io(seg(T, BASH + .05, BASH + .3)));
      const sx = 360 + 130 + 260 * bash - (1 - shk) * 700, sy = GY - 170 - (1 - shk) * 300; GTA.shield(c, sx, sy, 125, { rot: (1 - shk) * 6, glint: pulse(T - KIT.shield, .03, .2) }); ob(c, 'shield', sx, sy, 125);
      glove(c, gr, .5, .4, sx - 40, sy + 30, 54, 0, 'fist'); }
    const fl = seg(T, BASH, BASH + .3);
    const tr = { x: 820 + 600 * ease.i(fl), y: GY - 900 * fl, r: 150, t: T, look: [-.8, -.2], wide: 1, brow: 'worried', mouth: fl > 0 ? 'ohP' : 'pressP', fear: 1, sweat: 1, tears: fl > 0 ? 1 : .4, rot: fl * 6, jit: [4 * sin(T * 85), 3 * cos(T * 70)], noBlink: true, tassel: 1.2 * sin(T * 12) };
    if (fl < 1) TR(c, tr);
    dust(c, 360 + 230, GY, 220, slam, 4);
    shockRing(c, 360 + 230, GY - 20, seg(T, KIT.spear, KIT.spear + .5), 520);
    for (const n of ['helmet', 'shield', 'cape']) sparks(c, 360, GY - 230, seg(T, KIT[n], KIT[n] + .4), 14, 240, n.length * 5, '210,235,255');
  }
  // --- 11 / 12: Istanbul — the hoplite smashes the label; 13: the loop ---
  const KICK = b(15) + .08, LAND = b(18.5);
  function signActors(c, T) {
    const hop = hopAir(T, KICK - .3, .6, 170), kick = punch(T - KICK, 1, .15), gx = 380, sp = talking('GR', T);
    const gr = { x: gx, y: GY, air: hop, r: 175, t: T, look: T < LAND ? [.5, -.9] : [.6, -.2], brow: 'angry', mouth: sp ? 'roarT' : 'tightT', mouthK: sp ? .6 + .4 * lip(T) : 1, kit: { helmet: 1, shield: 0, cape: 1, spear: 0 }, crestSw: .2 * sin(T * 5),
      sx: 1 + .08 * kick, sy: 1 - .08 * kick, glow: .25, wind: 1 };
    GR(c, gr);
    const bash = ease.o(seg(T, KICK - .2, KICK)) * (1 - ease.io(seg(T, KICK + .1, KICK + .4)));
    const shx = gx + 175 * 1.12 + 40 * bash, shy = GY - hop - 175 * .55 - 230 * bash; GTA.shield(c, shx, shy, 175 * .62, { rot: -.5 * bash }); ob(c, 'shield', shx, shy, 108);
    glove(c, gr, .75, .25, shx - 40, shy + 30, 52, 0, 'fist');
    { const hx = gx - 172, hy = GY - hop - 185; GTA.spear(c, hx + 40, hy + 170, hx - 70, hy - 350, 15); glove(c, gr, -.9, .45, hx, hy, 54, 0, 'fist'); }   // v3: the spear in the other hand
    const run = seg(T, LAND + .05, LAND + .9);
    const tr = { x: 790 + 480 * ease.i(run), y: GY - 30 * Math.abs(sin(T * 18)) * (run > 0 ? 1 : 0), r: 136, t: T, look: run > 0 ? [.9, 0] : [-.6, -.7], wide: 1, brow: 'worried', mouth: run > 0 ? 'wavyP' : 'pressP', fear: .8, tears: run > 0 ? 1 : .3, sweat: 1, rot: run > 0 ? .35 : -.05, tassel: run > 0 ? 1.4 * sin(T * 16) : .3 * sin(T * 6), jit: [3 * sin(T * 80), 0] };
    if (tr.x < 1260) TR(c, tr);
  }
  function loopActors(c, T) {
    const bite = 18.4 + .2, sp = talking('GR', T), gx = 380;
    const gr = { x: gx, y: GY, r: 175, t: T, look: [.5, .1], lidL: .3, lidR: .3, brow: 'up', happy: T > 19.1 && !sp ? 1 : 0, mouth: sp ? 'chewT' : 'tightT', mouthK: sp ? lip(T) : 1, kit: { helmet: 1, shield: 0, cape: 1, spear: 0 }, crestSw: .15 * sin(T * 4), rot: .04 * sin(T * 2) };
    // v3 (owner 16.12): helmet on; the spear in one hand, the shield on the other arm; she eats straight from the tray in that hand
    { const hx = gx - 172, hy = GY - 190; GTA.spear(c, hx + 30, hy + 175, hx - 60, hy - 360, 15); }
    GR(c, gr);
    glove(c, gr, -.9, .45, gx - 172, GY - 190, 54, 0, 'fist');
    GTA.shield(c, gx + 120, GY - 95, 100, { rot: .2 });
    const lift = ease.io(seg(T, g(43) - .05, bite)) * (1 - ease.io(seg(T, bite + .15, bite + .5)));
    const tx = lerp(600, gx + 215, lift), ty = lerp(GY - 190, GY - 215, lift), eaten = new Set(T > bite ? [2, 3] : [2]);
    GTA.tray(c, tx, ty, 230, { t: T, eaten, id: 'baklava', rot: -.15 * lift });
    glove(c, gr, .85, .4, tx - 60, ty + 34, 54, 0, 'palmUp');
    GTA.crumbs(c, gx + 130, GY - 220, T - bite, 8, 2);
    // Turkey: sobbing in from the right edge, his hand reaches for the tray (→ frame 0: his long arm on the tray)
    const re = ease.io(seg(T, 19.2, 20.0));
    const tr = { x: 1180 - 400 * ease.io(seg(T, 19.4, 20.0)), y: GY, r: 150, t: T, look: [-.9, -.2], brow: 'worried', mouth: talking('TR', T) ? 'ohP' : 'wavyP', mouthK: talking('TR', T) ? lip(T) : 1, tears: 1, rot: -.1, jit: [2 * sin(T * 50), 0] };
    if (T > 19.2) { TR(c, tr); glove(c, tr, -.85, .1, lerp(1000, tx + 70, re), lerp(GY - 240, ty - 10, re), 52, PI, 'open'); }
  }
  // draw a stage function on the map: stage point (540, GY) = world S, scale Kw·p
  function stage(c, ks, cam, S, fn) { const k = Kw * cam.p, [ax, ay] = SX(cam, S); c.save(); c.setTransform(ks * k, 0, 0, ks * k, ks * (ax - 540 * k), ks * (ay - GY * k)); fn(c); c.restore(); }

  // ====================================================================================================================
  // MAP B: countries, relief, provinces, captures
  // ====================================================================================================================
  let G = null;
  function geo() {
    if (G) return G;
    const GEO = window.TZGEO, RV = window.RELIEF_VEC, PRV = window.GT_PROV;
    const pathOf = rings => { const p = new Path2D(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } return p; };
    const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;
    const MC0 = MAPSTYLE.mapColors(rings, { '300': 'GR' });
    const ctry = [], NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() }, LAND = new Path2D();
    for (const [id, o] of Object.entries(GEO.countries)) { if (id === '010') continue; let lo0 = 1e9, la0 = 1e9, lo1 = -1e9, la1 = -1e9; for (const r of o.r) for (const [lo, la] of r) { lo0 = Math.min(lo0, lo); lo1 = Math.max(lo1, lo); la0 = Math.min(la0, la); la1 = Math.max(la1, la); }
      if (lo1 < 10 || lo0 > 50 || la1 < 28 || la0 > 52) continue;
      const col = MC0.col[id] || '#CCCCCC', p = pathOf(o.r); ctry.push({ id, p, col, hero: id === '300' }); if (id !== '300') { NH.addPath(p); K[MAPSTYLE.forestKind(col)].addPath(p); } }
    for (const r of GEO.land) { let ok = false; for (const [lo, la] of r) if (lo > 5 && lo < 55 && la > 25 && la < 55) { ok = true; break; } if (!ok) continue; r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? LAND.lineTo(x, y) : LAND.moveTo(x, y); }); LAND.closePath(); }
    const prov = PRV.order.map(id => { const o = PRV.prov[id]; const c0 = W(...o.city); let cx = 0, cy = 0, n = 0; for (const r of o.r) for (const [lo, la] of r) { const q = W(lo, la); cx += q[0]; cy += q[1]; n++; }
      return { id, name: o.name, p: pathOf(o.r), city: c0, cen: [cx / n, cy / n] }; });
    G = { ctry, NH, K, LAND, BORDS: MAPSTYLE.smoothLines(GEO.borders, W), RIV: MAPSTYLE.riverPaths(RV, W), LK: MAPSTYLE.lakePaths(RV, W), prov, GRP: ctry.find(o => o.hero).p };
    return G;
  }
  // captures (beat from the drop): İzmir b4, Manisa b6, Balıkesir b8, Bursa b9, Yalova b10, Kocaeli b11, İstanbul b14
  const CAPS = [b(4), b(6), b(8), b(9), b(10), b(11), b(14)];
  const LABEL = { izmir: ['IZMIR', 'SMYRNA'], bursa: ['BURSA', 'PRUSA'], kocaeli: ['IZMIT', 'NICOMEDIA'] };
  const START = SW(S0, 360, GY), BOS = W(29.06, 41.03), FLEE = SW(S1, 790, GY);
  const RG = 125, RT = 98;
  function mapActors(T) {
    const g0 = geo(), Q = [START, ...g0.prov.map(p => p.city)];
    let i = CAPS.findIndex(c => T < c); if (i < 0) i = CAPS.length;
    const t0 = i === 0 ? b(3) : CAPS[i - 1], t1 = i < CAPS.length ? CAPS[i] : t0 + BT, u = seg(T, t0, t1), done = i >= CAPS.length;
    const from = Q[i] || Q[Q.length - 1], to = Q[i + 1] || Q[Q.length - 1];
    let gp, air = 0;
    if (i === 6) { const st = W(29.3, 40.86), a = seg(T, CAPS[5], CAPS[5] + .3), pushThrough = seg(T, CAPS[6] - .12, CAPS[6]);
      gp = [lerp(lerp(from[0], st[0], ease.io(a)), to[0], ease.i(pushThrough)), lerp(lerp(from[1], st[1], ease.io(a)), to[1], ease.i(pushThrough))]; air = hopAir(T, CAPS[5], .3, .004); }
    else if (done) gp = to;
    else { gp = [lerp(from[0], to[0], ease.io(u)), lerp(from[1], to[1], ease.io(u))]; air = 4 * u * (1 - u) * .0075; }
    let tp, facing = 1;
    if (i === 6 || done) { const st = W(28.84, 41.13); if (!done) tp = st; else { const fu = ease.io(seg(T, CAPS[6], CAPS[6] + .4)); tp = [lerp(st[0], FLEE[0], fu), lerp(st[1], FLEE[1], fu)]; } }
    else { const ahead = Q[Math.min(i + 2, Q.length - 1)], cur = Q[Math.min(i + 1, Q.length - 1)]; const ru = .35 + .45 * u; tp = [lerp(cur[0], ahead[0], ru), lerp(cur[1], ahead[1], ru)]; facing = ahead[0] >= cur[0] ? 1 : -1; }
    if (T < b(3) + .45) { const lu = seg(T, b(3), b(3) + .45), land = W(27.6, 38.75); tp = [lerp(land[0] + .03, tp[0], ease.o(lu)), lerp(land[1] - .05, tp[1], ease.o(lu))]; }
    const dx = tp[0] - gp[0], dy = tp[1] - gp[1], d = Math.hypot(dx, dy), minD = .0062;
    if (i !== 6 && !done && d < minD && d > 1e-6) { tp = [gp[0] + dx / d * minD, gp[1] + dy / d * minD]; }
    return { i, u, gp, air, tp, done, facing, Q };
  }
  function mapCam(T) {   // follows the hero with a 0.12 s lag, looks 30 % to the rival; zoom 1.35 → 1.5 + steps + the Istanbul push
    const A = mapActors(Math.max(b(3), T - .12)), B = mapActors(T);
    const f = [lerp(A.gp[0], B.tp[0], .3), lerp(A.gp[1], B.tp[1], .3)];
    const est = ease.o(seg(T, b(3), b(3) + .9)), stepZ = .08 * ease.o(seg(T, b(7), b(7) + .3)) + .08 * ease.o(seg(T, b(11), b(11) + .3));
    const ist = ease.o(seg(T, CAPS[6], CAPS[6] + .3));
    const z = lerp(1.35, 1.5, est) + stepZ + .25 * ist, p = P0 * z;
    return { cx: lerp(START[0], f[0], est), cy: lerp(START[1], f[1], est) - 100 / p, z };   // focus shown at screen y 1060
  }
  const LOG3 = Math.log(3);
  function waveCells(p) { const out = []; for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); } return out; }
  // owner 16.12 (edit 3): Turkey (home colour, saturated red) gets a SOFT light/shade only on real mountains (Taurus, Pontic, the eastern
  // highlands): the shared relief.png shading × its «mountainness» A (plains and the plateau stay smooth), blurred wide, hard-light ≤ .25
  const RELIEF_HL = .25;
  let RBC = null;
  function reliefBoost() {
    if (RBC) return RBC; const R = MAPSTYLE.RELIEF; if (!R || !R.img) return null; const M = R.meta, lo0 = 15, lo1 = 50, la0 = 30, la1 = 48;
    const sx = Math.round((lo0 - M.x0) * M.ppd), sw = Math.round((lo1 - lo0) * M.ppd), yA = Math.round((-MY(la1) / D - M.y0) * M.ppd), yB = Math.round((-MY(la0) / D - M.y0) * M.ppd), sh = yB - yA;
    const c0 = document.createElement('canvas'); c0.width = sw; c0.height = sh; const g0 = c0.getContext('2d'); g0.drawImage(R.img.relief, sx, yA, sw, sh, 0, 0, sw, sh);
    const im = g0.getImageData(0, 0, sw, sh), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const m = d[i + 3] / 255, L = cl(128 + (d[i] - 128) * 1.8 * m * m, 0, 255); d[i] = d[i + 1] = d[i + 2] = L; d[i + 3] = 255; }
    g0.putImageData(im, 0, 0);
    const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh; const g = cv.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, sw, sh); g.filter = 'blur(2.5px)'; g.drawImage(c0, 0, 0);
    return RBC = { cv, x: (M.x0 + sx / M.ppd) * D, y: (M.y0 + yA / M.ppd) * D, w: sw / M.ppd * D, h: sh / M.ppd * D };
  }  function relief(c, cam, ks, G0) {
    const R = MAPSTYLE.RELIEF; if (!R || !R.img) return; const M = R.meta, y0 = M.y0 * D, hh = M.h / M.ppd * D;
    const putR = (img, clip, a = 1, op = 'source-over') => { c.save(); setW(c, cam, ks); c.clip(G0.NH); if (clip) c.clip(clip); c.globalAlpha = a; c.globalCompositeOperation = op; c.imageSmoothingQuality = 'low'; c.drawImage(img, -PI, y0, 2 * PI, hh); c.restore(); };
    putR(R.img.dark, G0.K.light, .35); putR(R.img.dark, G0.K.dark); putR(R.img.tint, G0.K.green); putR(R.img.relief, null, 1, 'soft-light');
    const RB = reliefBoost(); if (RB) { c.save(); setW(c, cam, ks); c.clip(G0.NH); c.globalAlpha = RELIEF_HL; c.globalCompositeOperation = 'hard-light'; c.imageSmoothingQuality = 'high'; c.drawImage(RB.cv, RB.x, RB.y, RB.w, RB.h); c.restore(); }   // owner 16.12: mountains must read on saturated red Turkey too (soft-light keeps G = B = 0)
    setW(c, cam, ks);
  }
  function flagGR(c, x0, y0, x1, y1) { const w = Math.max(x1 - x0, (y1 - y0) * 1.5) * 1.05, h = w / 1.5, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; const k = w / 600; c.save(); c.translate(cx - w / 2, cy - h / 2); c.scale(k, k); FUA.FLAG.GR(c, 0, 0, 600, 400); c.restore(); }
  function mapLayer(c, T, ks, cam) {
    const G0 = geo(), p = cam.p, SP = cl(p * D * 14.6, 150, 600), us = SP / p;
    const vb = [cam.cx - cam.ox / p, cam.cy - cam.oy / p, cam.cx + (1080 - cam.ox) / p, cam.cy + (1920 - cam.oy) / p];
    const V = { P3: (x, y) => { const [sx, sy] = SX(cam, [x, y]); return [sx, sy, SP, 1]; }, plane: (c2, k2, x, y) => { const [sx, sy] = SX(cam, [x, y]); c2.setTransform(k2 * p, 0, 0, -k2 * p, k2 * sx, k2 * sy); }, eye: [cam.cx, cam.cy] };
    c.setTransform(ks, 0, 0, ks, 0, 0);
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, { dark: 0, rough: 0 }, V, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    const all = new Path2D(); all.addPath(G0.LAND, new DOMMatrix([p, 0, 0, p, cam.ox - cam.cx * p, cam.oy - cam.cy * p]));
    const pulseB = Math.exp(-(((T - DROP) % BT + BT) % BT) * 9), mute = 1, dA = seg(T, b(2.6), b(3.2));
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      setW(c, cam, ks); c.lineJoin = 'round';
      for (const o of G0.ctry) { c.fillStyle = o.col; c.fill(o.p); }
      relief(c, cam, ks, G0);
      for (const o of G0.ctry) MAPSTYLE.countryVolume(c, o.p, us, 1);
      MAPSTYLE.rivers(c, G0.RIV, us, vb, G0.NH); MAPSTYLE.borders(c, G0.BORDS, us);
      c.save(); c.clip(G0.NH); MAPSTYLE.lakes(c, G0.LK.all, us); c.restore(); MAPSTYLE.lakes(c, G0.LK.big, us);
      // neighbours muted; Turkey muted in ALL scenes (owner 16.12: the red ball must stand out from its land); Greece = the clean flag
      c.save(); c.fillStyle = 'rgba(40,36,60,.3)'; c.fill(G0.NH); const trk = G0.ctry.find(o => o.id === '792');
      if (trk && mute > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${.6 * mute})`; c.fill(trk.p); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(60,50,70,${.25 * mute})`; c.fill(trk.p); } c.restore();
      c.save(); c.clip(G0.GRP); const gb = [W(19.3, 41.8), W(28.3, 34.8)]; flagGR(c, gb[0][0], gb[0][1], gb[1][0], gb[1][1]); c.restore(); MAPSTYLE.countryVolume(c, G0.GRP, us, 1); c.strokeStyle = INK; c.lineWidth = 3.5 / p; c.stroke(G0.GRP);
      // the transformation: a ring of light runs over Greek territory from the spear slam
      const ru = seg(T, KIT.spear, KIT.spear + 1.2);
      if (ru > 0 && ru < 1) { const o = START, R = .002 + .075 * ease.io(ru), w = .006 + .014 * ru;
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,250,210,${.45 * (1 - ru)})`; c.lineWidth = w * 1.2; c.beginPath(); c.arc(o[0], o[1], R, 0, TAU); c.stroke(); c.restore();   // a pale wave over everything
        c.save(); c.clip(G0.GRP); c.globalCompositeOperation = 'lighter';
        c.fillStyle = `rgba(255,255,240,${.35 * (1 - ru)})`; c.fill(G0.GRP);
        const gg = c.createRadialGradient(o[0], o[1], Math.max(0, R - w), o[0], o[1], R + w); gg.addColorStop(0, 'rgba(255,250,210,0)'); gg.addColorStop(.5, `rgba(255,250,210,${.95 * (1 - ru * .6)})`); gg.addColorStop(1, 'rgba(255,250,210,0)');
        c.fillStyle = gg; c.beginPath(); c.arc(o[0], o[1], R + w, 0, TAU); c.fill(); c.restore(); }
      // provinces: dashed targets (from the bash on) → captured (wave, flash, bounce, edge glow)
      if (dA > 0) G0.prov.forEach((pv, k) => {
        const T0 = CAPS[k];
        if (T < T0) { c.save(); c.globalAlpha = dA; c.setLineDash([9 / p, 7 / p]); c.strokeStyle = 'rgba(255,170,170,.85)'; c.lineWidth = 3 / p; c.stroke(pv.p); c.restore(); return; }
        const d = T - T0, R = .2 * ease.o(cl(d / .38)), bounce = 1 + .08 * sin(PI * cl(d / .32)) * Math.exp(-d * 2), flash = cl(1 - d / .25), edge = .35 + .65 * Math.exp(-d * 3) + .35 * pulseB;
        c.save(); c.translate(pv.cen[0], pv.cen[1]); c.scale(bounce, bounce); c.translate(-pv.cen[0], -pv.cen[1]);
        c.save(); c.clip(pv.p); c.beginPath(); c.arc(pv.city[0], pv.city[1], Math.max(1e-5, R), 0, TAU); c.clip();
        flagGR(c, pv.cen[0] - .03, pv.cen[1] - .02, pv.cen[0] + .03, pv.cen[1] + .02); c.restore();
        c.save(); c.clip(pv.p);
        if (d < .45) { c.strokeStyle = `rgba(255,251,224,${1 - d / .45})`; c.lineWidth = 16 / p; c.beginPath(); c.arc(pv.city[0], pv.city[1], Math.max(1e-5, R), 0, TAU); c.stroke(); }
        c.fillStyle = `rgba(255,255,255,${.85 * flash})`; c.fill(pv.p);
        const sw = ((T * .9 + k * .3) % 1.6) - .8, gx = pv.cen[0] + sw * .03; const gg = c.createLinearGradient(gx - .006, pv.cen[1] - .006, gx + .006, pv.cen[1] + .006); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,.3)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fill(pv.p);
        c.restore();
        c.strokeStyle = `rgba(255,225,74,${cl(edge) * .7})`; c.lineWidth = 14 / p; c.stroke(pv.p); c.strokeStyle = 'rgba(255,246,192,.95)'; c.lineWidth = (2.5 + 2 * pulseB) / p; c.stroke(pv.p);
        c.restore();
      });
      c.setTransform(ks, 0, 0, ks, 0, 0);
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  function provMarks(c, T, cam) {   // city dots, capture effects, the Turkish → Greek name labels (screen space)
    const G0 = geo(), dA = seg(T, b(2.6), b(3.2)); if (dA <= 0) return; const zz = cam.z / 1.6;
    c.save(); c.globalAlpha = dA;
    G0.prov.forEach((pv, k) => { const [x, y] = SX(cam, pv.city), d = T - CAPS[k];
      if (d < 0) { c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.stroke(); }
      else { c.fillStyle = '#FFD700'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.stroke();
        shockRing(c, x, y, cl(d / .6), 300 * zz, '255,246,192', 10); sparks(c, x, y, cl(d / .6), 22, 220, k * 13 + 5); burst(c, x, y, cl(d / .3), 170); } });
    G0.prov.forEach((pv, k) => { const lb = LABEL[pv.id]; if (!lb) return; const d = T - CAPS[k]; if (d < 0) return;
      const [x, y] = SX(cam, pv.city), out = ease.back(cl(d / .25)), fl = seg(d, .35, .6), name = fl < .5 ? lb[0] : lb[1], sxk = Math.abs(cos(PI * fl)), shrink = 1 - .4 * ease.io(seg(d, .9, 1.4));
      const of = pv.id === 'kocaeli' ? [-80, 130] : k === 0 ? [-150, 40] : k === 3 ? [-170, 60] : [40, -120];   // fix 8 (owner): NICOMEDIA below its city, pushed inside the frame, the whole flip visible
      const lx0 = x + of[0] * out, ly0 = y + of[1] * out, fs = 70 * shrink * zz;
      // edit 5 (stop-list p.7): a label is never cut by the frame edge — pushed inside, faded out when its city is far off screen
      c.save(); c.font = `${fs}px Anton, sans-serif`; const hw = (c.measureText(name).width / 2 + 8 + fs * .1) * out, hh = fs * .62 * out; c.restore();
      const lx = cl(lx0, hw + 56, 948 - hw), ly = cl(ly0, hh + 98, 1498 - hh), /* fix 7 (overlay check): inside the 5 % margin and out of the YouTube UI zone (x > 950 / y > 1500) */ push = Math.hypot(lx - lx0, ly - ly0), la = pv.id === 'kocaeli' ? 1 : 1 - cl((push - 15) / 45);
      if (la <= .01) return;
      c.save(); c.globalAlpha *= la; c.translate(lx, ly); c.scale(Math.max(.02, sxk) * out, out);
      c.font = `${fs}px Anton, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = fs * .16; c.strokeStyle = '#000'; c.strokeText(name, 0, 0); c.fillStyle = fl < .5 ? '#FF8A8A' : '#FFFFFF'; c.fillText(name, 0, 0);
      if (fl >= .5) { c.save(); c.beginPath(); c.rect(-400, -fs * .55, 800, fs * .5); c.clip(); c.fillStyle = '#7CC0FF'; c.fillText(name, 0, 0); c.restore(); }
      const mw = c.measureText(name).width; if (window.TL) TL.text(c, name, -mw / 2 - 8, -fs * .5, mw / 2 + 8, fs * .5);
      c.restore();
      const fu = seg(d, .4, .62); if (fu > 0 && fu < 1) burst(c, lx, ly, fu, 160);
    });
    c.restore();
  }
  function mapBalls(c, T, cam) {   // the chase (b3 … b15): standing on the map, contact point = position
    const A = mapActors(T), z = cam.z / 1.6;
    const gs = SX(cam, A.gp), ts = SX(cam, A.tp), landK = (() => { const last = CAPS.filter(cc => cc <= T).pop(); return last === undefined ? 0 : Math.exp(-(T - last) * 12) * cos((T - last) * 40); })();
    const inAir = A.air > 0, stall = A.i === 6 && !A.done;
    const trv = { x: ts[0], y: ts[1], r: RT * z, t: T, look: stall ? [-.8, .2] : A.done ? [.8, -.2] : [-.7 * A.facing, -.2], wide: 1, brow: 'worried', mouth: talking('TR', T) ? 'ohP' : 'wavyP', mouthK: talking('TR', T) ? lip(T) : 1, tears: 1, fear: .7, sweat: .8,
      rot: (stall ? -.25 : .25 * A.facing) + .05 * sin(T * 22), sy: 1 - .05 * sin(T * 44), sx: 1 + .05 * sin(T * 44), tassel: 1.2 * sin(T * 16), jit: [2 * sin(T * 70), 0], air: Math.abs(sin(T * 22)) * 14 * z };
    if (T < b(3) + .45) { const lu = seg(T, b(3), b(3) + .45); trv.air = 600 * (1 - ease.o(lu)) * z; trv.rot = 5 * (1 - lu); }
    const grv = { x: gs[0], y: gs[1], air: A.air * cam.p, r: RG * z, t: T, look: [ts[0] > gs[0] ? .6 : -.6, -.2], brow: 'angry', mouth: talking('GR', T) ? 'roarT' : 'tightT', mouthK: talking('GR', T) ? .6 + .4 * lip(T) : 1, kit: { helmet: 1, shield: 0, cape: 1, spear: 0 }, crestSw: .25 * sin(T * 7),
      sx: 1 + .18 * landK - (inAir ? .06 : 0), sy: 1 - .18 * landK + (inAir ? .08 : 0), glow: .3, wind: 1 };
    const drawT = () => TR(c, trv);
    const drawG = () => { const R = grv.r, side = ts[0] > gs[0] ? 1 : -1, shx = gs[0] + side * R * 1.12, shy = gs[1] - grv.air - R * .55;
      const hx = gs[0] - side * R * .98, hy = gs[1] - grv.air - R * 1.05, tilt = side * (.3 + .1 * sin(T * 7));   // v3: the spear in the other hand, the whole chase
      GTA.spear(c, hx - tilt * R * .9, hy + R * .95, hx + tilt * R * 1.9, hy - R * 2.0, R * .085); ob(c, 'spear', hx, hy - R * .5, R * .5);
      GR(c, grv); glove(c, grv, -side * .9, .45, hx, hy, R * .32, 0, 'fist');
      GTA.shield(c, shx, shy, R * .62, { rot: 0, glint: pulse(T - (CAPS.filter(cc => cc <= T).pop() ?? -9), .03, .2) }); ob(c, 'shield', shx, shy, R * .62); };
    if (ts[1] < gs[1]) { drawT(); drawG(); } else { drawG(); drawT(); }
    if (stall && T > CAPS[5] + .3) { const mx = (gs[0] + ts[0]) / 2, my = (gs[1] + ts[1]) / 2 - 60 * z; for (const h of [b(12), b(13)]) sparks(c, mx, my, seg(T, h, h + .4), 16, 160, 3); }
  }

  // ====================================================================================================================
  // 1453 — v4 (owner's edit №4, 16.12): Constantinople as a 3-D model standing on the map, built with the technique of the Japan wall
  // (cmj_scenes.js drawWall / stoneFace): volume in one map perspective, ashlar in courses (light stone + red brick bands — Byzantine),
  // light/shade, cracks, moss, merlons, banners in the wind. Plan = the triangular cape (Golden Horn N, Marmara S, apex E), the double
  // Theodosian land wall W (outer lower, inner higher) + the moat. Hagia Sophia (NO minarets — before 1453), dense houses with tiled roofs,
  // 3 small domed churches, the hippodrome, the column. The ball breaks a ragged hole in the land wall: masonry flies off in pieces + dust.
  // ====================================================================================================================
  const CY = { yaw: -1.15, E: .6, pp: .12 }, cyC = cos(CY.yaw), cyS = sin(CY.yaw);
  const LT = (() => { const l = Math.hypot(-.85, .35); return [-.85 / l, .35 / l]; })();   // sun from the W-SW (plan)
  const L3 = (() => { const v = [-.6, .3, .75], l = Math.hypot(...v); return v.map(x => x / l); })();
  const VC = [cyS * .857, cyC * .857, .515];   // towards the camera (u, v, h)
  let CX = { ax: 0, ay: 0, R: 1, up: 1 }, CITY = null;
  const pr = (u, v, h) => { const a = u * cyC - v * cyS, d = u * cyS + v * cyC, f = 1 + CY.pp * d; return [CX.ax + a * CX.R * f, CX.ay + (d * CY.E - h * CX.up) * CX.R * f]; };
  const dep = (u, v) => u * cyS + v * cyC;
  const visN = n => dep(n[0], n[1]) > .015;
  const shN = n => .74 + .34 * Math.max(0, n[0] * LT[0] + n[1] * LT[1]);
  const shc = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(x * k))); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const pth = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const LWc = () => Math.max(.6, CX.R * .0026), EDGE = 'rgba(40,30,22,.85)';
  // plan: u east, v south (units of R)
  const CP_LAND = [[-.95, -.62], [-1.02, -.31], [-1.05, 0], [-1.0, .31], [-.9, .62]];   // the Theodosian wall, Golden Horn → Marmara
  const CP_MARM = [[-.9, .62], [-.4, .72], [.2, .62], [.7, .42], [1.05, .15], [1.15, -.12]];
  const CP_HORN = [[1.15, -.12], [.9, -.38], [.4, -.55], [-.2, -.66], [-.6, -.7], [-.95, -.62]];
  const CP_POLY = [...CP_LAND, ...CP_MARM.slice(1), ...CP_HORN.slice(1, -1)], CPC = [.05, -.02];
  const HSP = [.5, .02], HSK = 1.4, HIPP = { c: [0, .4], a: Math.atan2(-.6, .8), L: .2, W: .072 }, COLM = [-.18, .14], CHURCH = [[-.52, -.3], [.12, -.36], [-.58, .3]];
  const MESE = [[[-.92, .55], [-.6, .33], [-.18, .14], [.2, .1], [.32, .1]], [[-1.0, -.31], [-.6, -.12], [-.18, .14]]];
  const dens = (P, mx) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b2 = P[i], n = Math.ceil(Math.hypot(b2[0] - a[0], b2[1] - a[1]) / mx); for (let k = 1; k <= n; k++) o.push([lerp(a[0], b2[0], k / n), lerp(a[1], b2[1], k / n)]); } return o; };
  const nOut = (a, b2, ctr) => { const dx = b2[0] - a[0], dy = b2[1] - a[1], L = Math.hypot(dx, dy) || 1; let n = [-dy / L, dx / L]; if (n[0] * ((a[0] + b2[0]) / 2 - ctr[0]) + n[1] * ((a[1] + b2[1]) / 2 - ctr[1]) < 0) n = [-n[0], -n[1]]; return n; };
  const ctrOf = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  const offL = (P, d) => P.map((p, i) => { const n = nOut(P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)], CPC); return [p[0] + n[0] * d, p[1] + n[1] * d]; });
  const inPoly = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
  const dSeg = (p, a, b2) => { const dx = b2[0] - a[0], dy = b2[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const dLine = (P, p, closed) => { let m = 9; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) m = Math.min(m, dSeg(p, P[i], P[(i + 1) % P.length])); return m; };
  const WL = {   // the wall runs: height, thickness, tower step / half-size / height
    horn: { P: CP_HORN, H: .15, TH: .05, tw: .2, ts: .042, tH: .23, seed: 11 },
    marm: { P: CP_MARM, H: .15, TH: .05, tw: .2, ts: .042, tH: .23, seed: 23 },
    landI: { P: CP_LAND, H: .26, TH: .065, tw: .16, ts: .05, tH: .36, seed: 37 },
    landO: { P: offL(CP_LAND, .11), H: .15, TH: .04, tw: .16, ts: .034, tH: .21, seed: 53 } };
  const STN = ['#E8DEC6', '#DED2B6', '#ECE3CD', '#D5C8AA', '#E3D8BE', '#DACDB0'], BRK = ['#B5563A', '#A84B33', '#BF6041', '#9F4731'];
  const WALLC = ['#EFE3C8', '#E6D5B0', '#DCC79E', '#F2EADA', '#E3CDA6'], ROOFC = ['#B5512E', '#A3452A', '#C4643C', '#9A3E26'], LEAD = '#9AA7B6', PINK = '#D9A27E';
  const COURSES = H => { const o = []; let h = 0, i = 0; while (h < H - 1e-4) { const br = i % 5 >= 3, d = br ? .0095 : .026; o.push([h, Math.min(H, h + d), br, i]); h += d; i++; } return o; };
  const jag = a => .22 * sin(a * 5 + 1.3) + .12 * sin(a * 9 + .4);
  const inHole = (dm, s, h) => { if (!dm || dm.k <= 0) return false; const x = (s - dm.s) / dm.rs, y = (h - dm.h) / dm.rh; return Math.hypot(x, y) < dm.k * (1 + jag(Math.atan2(y, x))); };

  // a face of ashlar courses between ground points P0 → P1 (the face plane), h 0 … H; dm = the breach {s (from P0), h, rs, rh, k}
  function masonry(c, P0, P1, H, seed, sh, dm) {
    const du = P1[0] - P0[0], dv = P1[1] - P0[1], L = Math.hypot(du, dv), lw = LWc();
    if (L < 1e-4 || H * CX.up * CX.R < 1) return;
    const at = (s, h) => pr(P0[0] + du / L * s, P0[1] + dv / L * s, h);
    for (const [a, b2, br, r] of COURSES(H)) { let s = br ? -.012 * (r % 2) : -.028 * (r % 2), j = 0;
      while (s < L - 1e-4) { const hs = hash(seed * 31 + r * 7 + j), wv = br ? .022 + .012 * hs : .046 + .03 * hs, sa = Math.max(0, s), sb = Math.min(L, s + wv);
        if (!inHole(dm, (sa + sb) / 2, (a + b2) / 2)) {
          const q = [at(sa, a), at(sb, a), at(sb, b2), at(sa, b2)], k = sh * (.9 + .17 * hash(seed + r * 3 + j * 11)) * (r === 0 ? .86 : 1);
          pth(c, q); c.fillStyle = shc(br ? BRK[Math.floor(hs * 4)] : STN[Math.floor(hash(seed * 13 + r * 5 + j * 3) * 6)], k); c.fill();
          c.strokeStyle = shc(br ? '#5E2C20' : '#6E604E', sh); c.lineWidth = lw; c.stroke();
          if (!br) { c.strokeStyle = 'rgba(255,250,236,.4)'; c.beginPath(); c.moveTo(q[3][0] + lw, q[3][1] + lw * 1.2); c.lineTo(q[2][0] - lw, q[2][1] + lw * 1.2); c.stroke();
            if (hash(j * 7 + r * 3 + seed * 5) > .9) { const m = [lerp(q[0][0], q[2][0], .35), lerp(q[3][1], q[0][1], .2)], e = Math.max(3, Math.abs(q[0][1] - q[3][1])); c.strokeStyle = 'rgba(55,45,35,.6)'; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + e * .3, m[1] + e * .35); c.lineTo(m[0] + e * .12, m[1] + e * .75); c.stroke(); }
            if (r < 3 && hash(j * 5 + r * 9 + seed * 2) > .84) { const m = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], e = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); c.fillStyle = 'rgba(92,130,52,.75)'; c.beginPath(); c.ellipse(m[0], m[1] - 1, e * .45, Math.max(1.3, e * .16), 0, 0, TAU); c.fill(); } } }
        s += wv; j++; } }
    // ambient occlusion at the foot + rain streaks under the merlons
    const m0 = at(L / 2, 0), m1 = at(L / 2, H * .5), g2 = c.createLinearGradient(m0[0], m0[1], m1[0], m1[1]); g2.addColorStop(0, 'rgba(30,22,14,.3)'); g2.addColorStop(1, 'rgba(30,22,14,0)');
    pth(c, [at(0, 0), at(L, 0), at(L, H), at(0, H)]); c.fillStyle = g2; c.fill();
    for (let i = 0; i < 2; i++) { const s = L * (.2 + .6 * hash(seed * 3 + i)); if (inHole(dm, s, H * .8) || inHole(dm, s, H * .5)) continue; const p0 = at(s, H), p1 = at(s, H * (.35 + .3 * hash(seed + i)));
      const g3 = c.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); g3.addColorStop(0, 'rgba(70,58,44,.25)'); g3.addColorStop(1, 'rgba(70,58,44,0)'); c.strokeStyle = g3; c.lineWidth = CX.R * .009; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); }
  }
  // a convex prism: visible side faces (plain fill or a face function) + the top
  function prism(c, B, h0, h1, side, top, face) {
    const C = ctrOf(B), lw = LWc();
    for (let i = 0; i < B.length; i++) { const a = B[i], b2 = B[(i + 1) % B.length], n = nOut(a, b2, C); if (!visN(n)) continue;
      if (face) face(a, b2, n, i); else { pth(c, [pr(...a, h0), pr(...b2, h0), pr(...b2, h1), pr(...a, h1)]); c.fillStyle = shc(side, shN(n)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke(); } }
    if (top) { pth(c, B.map(p => pr(...p, h1))); c.fillStyle = shc(top, 1.04); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke(); }
  }
  const sq = (u, v, hu, hv = hu) => [[u - hu, v - hv], [u + hu, v - hv], [u + hu, v + hv], [u - hu, v + hv]];
  // a dome (an ellipsoid cap r × dh on a circle at h0), shaded patch by patch; o.th = [θ0, θ1] for a semi-dome; o.ribs, o.win
  function domeMesh(c, u, v, h0, r, dh, col, o = {}) {
    const NT = o.nt || 28, NP = o.np || 7, [t0, t1] = o.th || [0, TAU], P = [];
    const pt = (t, p) => pr(u + r * cos(t) * cos(p), v + r * sin(t) * cos(p), h0 + dh * sin(p));
    for (let i = 0; i < NT; i++) for (let j = 0; j < NP; j++) {
      const ta = lerp(t0, t1, i / NT), tb = lerp(t0, t1, (i + 1) / NT), pa = j / NP * PI / 2, pb = (j + 1) / NP * PI / 2, tm = (ta + tb) / 2, pm = (pa + pb) / 2;
      let nx = cos(tm) * cos(pm) / r, ny = sin(tm) * cos(pm) / r, nz = sin(pm) / dh; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const vis = nx * VC[0] + ny * VC[1] + nz * VC[2]; if (vis < -.05) continue;
      P.push({ q: [pt(ta, pa), pt(tb, pa), pt(tb, pb), pt(ta, pb)], k: .6 + .55 * Math.max(0, nx * L3[0] + ny * L3[1] + nz * L3[2]), z: vis, i, j, w: [pt(tm, pa + (pb - pa) * .2), pt(tm, pa + (pb - pa) * .85)], dw: Math.hypot(pt(tb, pa)[0] - pt(ta, pa)[0], pt(tb, pa)[1] - pt(ta, pa)[1]) }); }
    P.sort((a, b2) => a.z - b2.z);
    for (const p of P) { pth(c, p.q); c.fillStyle = shc(col, p.k); c.fill(); c.strokeStyle = shc(col, p.k); c.lineWidth = 1; c.stroke(); }
    if (o.ribs) for (const p of P) if (p.i % o.ribs === 0 && p.z > 0) { c.strokeStyle = shc(col, p.k * .72); c.lineWidth = Math.max(.8, CX.R * .0035); c.beginPath(); c.moveTo(p.q[0][0], p.q[0][1]); c.lineTo(p.q[3][0], p.q[3][1]); c.stroke(); }
    if (o.win) for (const p of P) if (p.j === 0 && p.i % 2 === 0 && p.z > .12) { const [a, b2] = p.w, ww = p.dw * .28; c.fillStyle = '#2A2630'; c.beginPath(); c.moveTo(a[0] - ww, a[1]); c.lineTo(a[0] + ww, a[1]); c.lineTo(b2[0] + ww, b2[1] + ww * .6); c.arc(b2[0], b2[1] + ww * .6, ww, 0, PI, true); c.closePath(); c.fill(); }
    // the rim (visible part) in ink
    c.strokeStyle = EDGE; c.lineWidth = LWc(); c.beginPath(); let on = false;
    for (let i = 0; i <= 48; i++) { const t = lerp(t0, t1, i / 48), vis = cos(t) * VC[0] + sin(t) * VC[1]; if (vis > 0) { const q = pt(t, 0); on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; }
    c.stroke();
  }
  // a cylinder (drum / column), visible half shaded strip by strip; o.win = arched windows
  function cylMesh(c, u, v, h0, h1, r, col, o = {}) {
    const N = o.n || 28;
    for (let i = 0; i < N; i++) { const ta = i / N * TAU, tb = (i + 1) / N * TAU, tm = (ta + tb) / 2, n = [cos(tm), sin(tm)]; if (dep(n[0], n[1]) <= 0) continue;
      const q = [pr(u + r * cos(ta), v + r * sin(ta), h0), pr(u + r * cos(tb), v + r * sin(tb), h0), pr(u + r * cos(tb), v + r * sin(tb), h1), pr(u + r * cos(ta), v + r * sin(ta), h1)];
      pth(c, q); c.fillStyle = shc(col, shN(n) * (.92 + .1 * dep(n[0], n[1]))); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1; c.stroke();
      if (o.win && i % 2 === 0 && dep(n[0], n[1]) > .2) { const a = pr(u + r * 1.001 * cos(tm), v + r * 1.001 * sin(tm), lerp(h0, h1, .22)), b2 = pr(u + r * 1.001 * cos(tm), v + r * 1.001 * sin(tm), lerp(h0, h1, .7)), ww = Math.abs(q[1][0] - q[0][0]) * .3;
        c.fillStyle = '#2A2630'; c.beginPath(); c.moveTo(a[0] - ww, a[1]); c.lineTo(a[0] + ww, a[1]); c.lineTo(b2[0] + ww, b2[1] + ww); c.arc(b2[0], b2[1] + ww, ww, 0, PI, true); c.closePath(); c.fill(); } }
    c.strokeStyle = EDGE; c.lineWidth = LWc(); c.beginPath(); let on = false;
    for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU; if (dep(cos(t), sin(t)) > 0) { const q = pr(u + r * cos(t), v + r * sin(t), h0); on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; }
    c.stroke();
    if (o.cap) { const P = []; for (let i = 0; i < 32; i++) { const t = i / 32 * TAU; P.push(pr(u + r * cos(t), v + r * sin(t), h1)); } pth(c, P); c.fillStyle = shc(o.cap, 1.04); c.fill(); c.strokeStyle = EDGE; c.stroke(); }
  }
  function goldCross(c, x, y, s) { c.save(); c.strokeStyle = INK; c.lineWidth = s * .5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 3); c.moveTo(x - s, y - s * 2.1); c.lineTo(x + s, y - s * 2.1); c.stroke();
    c.strokeStyle = '#F2C230'; c.lineWidth = s * .28; c.stroke(); c.restore(); }
  // a purple Byzantine banner with the gold double-headed eagle, waving to the east; (x, y) = pole foot
  function banner(c, T, x, y, seed) {
    const R = CX.R * CX.up, ph = .15 * R, w = .15 * R, hg = .1 * R, N = 12, amp = .016 * R, w0 = T * 7 + seed * 1.7, top = y - ph + .004 * R;
    c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .012 * R; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - ph - .02 * R); c.stroke();
    c.strokeStyle = '#7A5230'; c.lineWidth = .006 * R; c.stroke(); c.fillStyle = '#F2C230'; c.beginPath(); c.arc(x, y - ph - .022 * R, .011 * R, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .004 * R; c.stroke();
    const dy = u => amp * sin(w0 - u * 4.5) * u, dx = u => -.05 * w * u * (1 - cos(w0 - u * 4.5)) * .5;
    const edge = [];
    for (let i = 0; i <= N; i++) { const u = i / N; edge.push([x + w * u + dx(u), top + dy(u)]); }
    for (let i = N; i >= 0; i--) { const u = i / N; edge.push([x + w * u + dx(u), top + hg + dy(u) + .2 * amp * sin(w0 * 1.3 + u * 7) * u]); }
    for (let i = 0; i < N; i++) { const a = edge[i], b2 = edge[i + 1], cB = edge[2 * N + 1 - i - 1], dB = edge[2 * N + 1 - i];
      pth(c, [a, [b2[0] + .6, b2[1]], [cB[0] + .6, cB[1]], dB]); c.fillStyle = shc('#5E2A8C', .82 + .3 * cos(w0 - (i + .5) / N * 4.5 - .8)); c.fill(); }
    pth(c, edge); c.strokeStyle = INK; c.lineWidth = .006 * R; c.stroke();
    c.beginPath(); for (let i = N + 1; i <= 2 * N + 1; i++) { const p = edge[i]; i === N + 1 ? c.moveTo(p[0], p[1] - .006 * R) : c.lineTo(p[0], p[1] - .006 * R); } c.strokeStyle = '#E9B93A'; c.lineWidth = .006 * R; c.stroke();
    GTA.eagle(c, x + w * .52 + dx(.52), top + hg * .5 + dy(.52), hg * .42);
    c.restore();
  }
  // the breach: ragged outline in face coordinates
  const holePts = (dm, sc, at, off) => { const P = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, r = dm.k * (1 + jag(a)) * sc; P.push(at(dm.s + cos(a) * dm.rs * r - off, dm.h + sin(a) * dm.rh * r)); } return P; };
  function wallSeg(c, T, r, sg) {
    const w = r.w, H = w.H, q = w.TH / 2, lw = LWc();   // mitred at the bends (no gap between the faces)
    const oA = [sg.a[0] + sg.na[0] * q, sg.a[1] + sg.na[1] * q], oB = [sg.b[0] + sg.nb[0] * q, sg.b[1] + sg.nb[1] * q], iA = [sg.a[0] - sg.na[0] * q, sg.a[1] - sg.na[1] * q], iB = [sg.b[0] - sg.nb[0] * q, sg.b[1] - sg.nb[1] * q];
    const dm = r.k === 'landI' && CITY.hole.k > 0 && Math.abs(CITY.hole.s - sg.off - sg.L / 2) < CITY.hole.rs * 1.7 + sg.L ? CITY.hole : null;
    if (visN(sg.n)) {
      const at = (s, h) => pr(lerp(oA[0], oB[0], s / sg.L), lerp(oA[1], oB[1], s / sg.L), h), face = [at(0, 0), at(sg.L, 0), at(sg.L, H), at(0, H)];
      if (dm) { c.save(); pth(c, face); c.clip(); const hc = at(dm.s - sg.off, dm.h), g2 = GTA.rgrad(c, hc[0], hc[1], 0, dm.rs * CX.R, [[0, '#120D0A'], [.7, '#2A201A'], [1, '#4A3A2E']]);
        pth(c, holePts(dm, 1.08, at, sg.off)); c.fillStyle = g2; c.fill(); c.restore(); }
      masonry(c, oA, oB, H, w.seed + sg.off * 50, shN(sg.n), dm ? Object.assign({}, dm, { s: dm.s - sg.off }) : null);
      if (dm) { c.save(); pth(c, face); c.clip(); pth(c, holePts(dm, 1.12, at, sg.off)); c.strokeStyle = 'rgba(25,18,12,.45)'; c.lineWidth = CX.R * .012; c.stroke();
        c.strokeStyle = 'rgba(35,26,18,.85)'; c.lineWidth = lw * 1.5;
        for (let i = 0; i < 9; i++) { const a0 = i / 9 * TAU + hash(i * 1.7) * .5; c.beginPath();
          for (let j = 0; j <= 4; j++) { const rr = dm.k * ((1 + jag(a0)) * .97 + j * (.22 + .14 * hash(i * 3 + j))), aa = a0 + (hash(i * 5 + j) - .5) * .5, q = at(dm.s + cos(aa) * dm.rs * rr - sg.off, dm.h + sin(aa) * dm.rh * rr); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
          c.stroke(); }
        c.restore(); }
    } else masonry(c, iA, iB, H, w.seed + 7 + sg.off * 50, shN([-sg.n[0], -sg.n[1]]), null);
    // the walkway
    pth(c, [pr(...oA, H), pr(...oB, H), pr(...iB, H), pr(...iA, H)]); c.fillStyle = shc('#D3C7AB', 1.02); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke();
    // merlons on the outer edge (gone above the breach after the hit)
    const nm = Math.max(1, Math.round(sg.L / .036));
    for (let m = 0; m < nm; m++) { const s0 = (m + .18) / nm * sg.L, s1 = (m + .62) / nm * sg.L;
      if (r.k === 'landI' && CITY.hole.k > 0 && Math.abs(sg.off + (s0 + s1) / 2 - CITY.hole.s) < CITY.hole.rs * .85) continue;
      const P = (s, k) => [lerp(oA[0], oB[0], s / sg.L) - sg.n[0] * k, lerp(oA[1], oB[1], s / sg.L) - sg.n[1] * k];
      prism(c, [P(s0, 0), P(s1, 0), P(s1, .02), P(s0, .02)], H, H + .028, '#CFC3A6', '#E6DCC6'); }
  }
  function tower(c, T, tw) {
    const { p, n, oct, hs, H, seed } = tw, t = [-n[1], n[0]];
    let B;
    if (oct) { B = []; const a0 = Math.atan2(n[1], n[0]) + PI / 8; for (let i = 0; i < 8; i++) { const a = a0 + i * PI / 4; B.push([p[0] + cos(a) * hs * 1.08, p[1] + sin(a) * hs * 1.08]); } }
    else B = [[p[0] - t[0] * hs - n[0] * hs, p[1] - t[1] * hs - n[1] * hs], [p[0] + t[0] * hs - n[0] * hs, p[1] + t[1] * hs - n[1] * hs], [p[0] + t[0] * hs + n[0] * hs, p[1] + t[1] * hs + n[1] * hs], [p[0] - t[0] * hs + n[0] * hs, p[1] - t[1] * hs + n[1] * hs]];
    prism(c, B, 0, H, null, '#D6CAAE', (a, b2, nn, i) => { masonry(c, a, b2, H, seed + i * 5, shN(nn), null);
      const L = Math.hypot(b2[0] - a[0], b2[1] - a[1]), m = [(a[0] + b2[0]) / 2 + nn[0] * .001, (a[1] + b2[1]) / 2 + nn[1] * .001], e = [(b2[0] - a[0]) / L * .006, (b2[1] - a[1]) / L * .006];
      for (const [h0, h1] of [[H * .45, H * .58], [H * .72, H * .84]]) { pth(c, [pr(m[0] - e[0], m[1] - e[1], h0), pr(m[0] + e[0], m[1] + e[1], h0), pr(m[0] + e[0], m[1] + e[1], h1), pr(m[0] - e[0], m[1] - e[1], h1)]); c.fillStyle = '#231A14'; c.fill(); } });
    // merlons around the top (back ones first)
    const C = ctrOf(B), M = [];
    for (let i = 0; i < B.length; i++) { const a = B[i], b2 = B[(i + 1) % B.length], nn = nOut(a, b2, C), k = oct ? 1 : 2;
      for (let m = 0; m < k; m++) { const f0 = (m + .2) / k, f1 = (m + .7) / k, P = f => [lerp(a[0], b2[0], f), lerp(a[1], b2[1], f)], A0 = P(f0), A1 = P(f1);
        M.push({ q: [A0, A1, [A1[0] - nn[0] * .014, A1[1] - nn[1] * .014], [A0[0] - nn[0] * .014, A0[1] - nn[1] * .014]], z: dep(...P((f0 + f1) / 2)) }); } }
    M.sort((a, b2) => a.z - b2.z); for (const m of M) prism(c, m.q, H, H + .03, '#CFC3A6', '#E6DCC6');
    if (tw.flag) { const f = pr(p[0], p[1], H); banner(c, T, f[0], f[1], seed); }
  }
  function house(c, o) {
    const { p, w, d, H, a, rh, wc, rc } = o, ca = cos(a), sa = sin(a), lw = LWc() * .8;
    const P = (x, y) => [p[0] + x * ca - y * sa, p[1] + x * sa + y * ca];
    const B = [P(-w, -d), P(w, -d), P(w, d), P(-w, d)];
    prism(c, B, 0, H, null, null, (A0, A1, n) => { pth(c, [pr(...A0, 0), pr(...A1, 0), pr(...A1, H), pr(...A0, H)]); c.fillStyle = shc(wc, shN(n)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke();
      const L = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]); if (L < .028 || H < .03) return;
      for (const f of [.3, .7]) { const m = [lerp(A0[0], A1[0], f) + n[0] * .001, lerp(A0[1], A1[1], f) + n[1] * .001], e = [(A1[0] - A0[0]) / L * .004, (A1[1] - A0[1]) / L * .004];
        pth(c, [pr(m[0] - e[0], m[1] - e[1], H * .45), pr(m[0] + e[0], m[1] + e[1], H * .45), pr(m[0] + e[0], m[1] + e[1], H * .72), pr(m[0] - e[0], m[1] - e[1], H * .72)]); c.fillStyle = 'rgba(40,28,20,.8)'; c.fill(); } });
    const e = 1.15, g0 = P(-w, 0), g1 = P(w, 0);
    for (const G of [{ q: [[B[0], H], [B[3], H], [g0, H + rh]], n: [-ca, -sa] }, { q: [[B[1], H], [B[2], H], [g1, H + rh]], n: [ca, sa] }]) if (visN(G.n)) {
      pth(c, G.q.map(([pt, h]) => pr(...pt, h))); c.fillStyle = shc(wc, shN(G.n)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke(); }
    const r0 = P(-w * e, 0), r1 = P(w * e, 0);
    const sl = [{ q: [P(-w * e, -d * e), P(w * e, -d * e), r1, r0], n: [sa, -ca] }, { q: [P(-w * e, d * e), P(w * e, d * e), r1, r0], n: [-sa, ca] }].sort((A, B2) => dep(...A.n) - dep(...B2.n));
    for (const S of sl) { const q = [pr(...S.q[0], H), pr(...S.q[1], H), pr(...S.q[2], H + rh), pr(...S.q[3], H + rh)]; pth(c, q);
      c.fillStyle = shc(rc, .84 + .3 * Math.max(0, S.n[0] * LT[0] + S.n[1] * LT[1]) + (visN(S.n) ? .05 : 0)); c.fill(); c.strokeStyle = 'rgba(50,25,15,.85)'; c.lineWidth = lw; c.stroke();
      c.strokeStyle = 'rgba(60,25,12,.35)'; for (const f of [.35, .7]) { c.beginPath(); c.moveTo(lerp(q[0][0], q[3][0], f), lerp(q[0][1], q[3][1], f)); c.lineTo(lerp(q[1][0], q[2][0], f), lerp(q[1][1], q[2][1], f)); c.stroke(); } }
  }
  function church(c, o) {
    const [u, v] = o.p, s = .042, H = .055;
    cylMesh(c, u + s, v, 0, H * .8, s * .45, '#D8B48E');   // the apse (east)
    prism(c, sq(u, v, s), 0, H, null, '#B5512E', (a, b2, n, i) => masonry(c, a, b2, H, o.seed + i, shN(n), null));
    for (const [du, dv] of [[-s * .55, -s * .55], [s * .55, -s * .55], [-s * .55, s * .55], [s * .55, s * .55]]) domeMesh(c, u + du, v + dv, H, s * .2, s * .18, '#B5512E', { nt: 12, np: 3 });
    cylMesh(c, u, v, H, H + .024, s * .5, '#E2D2B2', { win: 1, n: 20 });
    domeMesh(c, u, v, H + .024, s * .52, s * .46, o.lead ? LEAD : '#B5512E', { ribs: 2, nt: 20, np: 5 });
    const tp = pr(u, v, H + .024 + s * .46); goldCross(c, tp[0], tp[1], CX.R * .006 * CX.up);
  }
  function hagia(c) {   // scaled by HSK (the landmark reads at once): buttresses, the main block, semi-domes, the drum + the great ribbed dome, NO minarets
    const [u, v] = HSP, K = HSK, BND = '#B57A58', S = (du, dv, hu, hv) => sq(u + du * K, v + dv * K, hu * K, hv * K), H = x => x * K;
    for (const du of [-.09, .09]) prism(c, S(du, -.178, .03, .028), 0, H(.135), PINK, '#C98E6A');   // the great buttresses, N (behind)
    prism(c, S(.2, 0, .03, .1), 0, H(.06), PINK, '#B5512E');   // east end
    prism(c, S(0, 0, .19, .16), 0, H(.085), null, '#BE8564', (a, b2, n) => {
      pth(c, [pr(...a, 0), pr(...b2, 0), pr(...b2, H(.085)), pr(...a, H(.085))]); c.fillStyle = shc(PINK, shN(n)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.stroke();
      const L = Math.hypot(b2[0] - a[0], b2[1] - a[1]), t = [(b2[0] - a[0]) / L, (b2[1] - a[1]) / L];
      for (const h of [H(.028), H(.062)]) { const p0 = pr(...a, h), p1 = pr(...b2, h); c.strokeStyle = shc(BND, shN(n)); c.lineWidth = CX.R * .005; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); }
      const nw = Math.floor(L / .036); for (let i = 0; i < nw; i++) { const s = (i + .5) / nw * L, m = [a[0] + t[0] * s, a[1] + t[1] * s], e = [t[0] * .008, t[1] * .008];
        for (const [h0, h1] of [[H(.035), H(.055)], [H(.068), H(.08)]]) { const q0 = pr(m[0] - e[0], m[1] - e[1], h0), q1 = pr(m[0] + e[0], m[1] + e[1], h0), q2 = pr(m[0] + e[0], m[1] + e[1], h1), q3 = pr(m[0] - e[0], m[1] - e[1], h1), ww = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / 2;
          c.fillStyle = '#2E2224'; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1] + ww); c.arc((q2[0] + q3[0]) / 2, (q2[1] + q3[1]) / 2 + ww, Math.max(ww, 1), 0, PI, true); c.closePath(); c.fill(); } } });
    domeMesh(c, u + .1 * K, v, H(.085), H(.095), H(.07), LEAD, { th: [-PI / 2, PI / 2], ribs: 3 });   // the east semi-dome
    cylMesh(c, u, v, H(.085), H(.108), H(.118), PINK, { win: 1, n: 36 });                                 // the drum
    domeMesh(c, u, v, H(.108), H(.118), H(.085), LEAD, { ribs: 2, win: 1, nt: 40, np: 8 });                // the great dome with ribs
    const tp = pr(u, v, H(.193)); goldCross(c, tp[0], tp[1], CX.R * .009 * CX.up);
    domeMesh(c, u - .1 * K, v, H(.085), H(.095), H(.07), LEAD, { th: [PI / 2, 3 * PI / 2], ribs: 3 });   // the west semi-dome
    for (const dv of [-.07, .07]) domeMesh(c, u - .16 * K, v + dv * K, H(.07), H(.04), H(.035), LEAD, { th: [PI / 2, 3 * PI / 2], nt: 12, np: 4 });   // exedrae
    prism(c, S(-.235, 0, .028, .14), 0, H(.06), PINK, '#B5512E');   // the narthex (west)
    for (const du of [-.09, .09]) prism(c, S(du, .178, .03, .028), 0, H(.135), PINK, '#C98E6A');   // the great buttresses, S (front)
  }
  function hippo(c) {
    const { c: C0, a, L, W } = HIPP, ca = cos(a), sa = sin(a);
    const cap = (l, w2) => { const P = []; for (let i = 0; i <= 12; i++) { const t = -PI / 2 + PI * i / 12; P.push([l + w2 * cos(t), w2 * sin(t)]); } P.push([-l, w2], [-l, -w2]); return P.map(([x, y]) => [C0[0] + x * ca - y * sa, C0[1] + x * sa + y * ca]); };
    const out = cap(L, W), inn = cap(L - .028, W - .028), Hh = .035;
    prism(c, out, 0, Hh, null, '#E2D6BC', (A0, A1, n) => { pth(c, [pr(...A0, 0), pr(...A1, 0), pr(...A1, Hh), pr(...A0, Hh)]); c.fillStyle = shc('#D9CBAE', shN(n)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.stroke();
      const m = [(A0[0] + A1[0]) / 2, (A0[1] + A1[1]) / 2], q0 = pr(...m, Hh * .15), q1 = pr(...m, Hh * .65); c.strokeStyle = 'rgba(40,28,20,.7)'; c.lineWidth = Math.max(1, CX.R * .006); c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); });
    for (const k of [.009, .018]) { pth(c, cap(L - k, W - k).map(p => pr(...p, Hh))); c.strokeStyle = 'rgba(120,100,70,.5)'; c.lineWidth = LWc(); c.stroke(); }
    c.save(); pth(c, inn.map(p => pr(...p, Hh))); c.clip(); c.fillStyle = '#A8977A'; c.fill(); pth(c, inn.map(p => pr(...p, .004))); c.fillStyle = '#E2C28A'; c.fill(); c.restore();
    pth(c, inn.map(p => pr(...p, Hh))); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.stroke();
    const ax = (k, y = 0) => [C0[0] + k * ca - y * sa, C0[1] + k * sa + y * ca];
    prism(c, [ax(-.13, -.006), ax(.13, -.006), ax(.13, .006), ax(-.13, .006)], 0, .012, '#CDBF9F', '#E0D4BA');   // the spina
    for (const k of [-.09, .09]) { const [ou, ov] = ax(k); prism(c, sq(ou, ov, .007), .012, .085, '#C99A72', null); const tp = pr(ou, ov, .1), b0 = pr(ou - .007, ov + .007, .085), b1 = pr(ou + .007, ov - .007, .085);
      c.fillStyle = '#E3B98C'; c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(tp[0], tp[1]); c.lineTo(b1[0], b1[1]); c.closePath(); c.fill(); c.strokeStyle = EDGE; c.stroke(); }   // obelisks
    { const [ou, ov] = ax(0); cylMesh(c, ou, ov, .012, .06, .005, '#7A6238', { n: 12 }); }   // the serpent column (bronze)
  }
  function column(c) {
    const [u, v] = COLM; prism(c, sq(u, v, .022), 0, .03, '#D8CCB2', '#E6DCC6');
    cylMesh(c, u, v, .03, .21, .0135, '#7E3D52', { n: 16 });   // porphyry drums …
    for (let i = 1; i < 7; i++) { const h = .03 + .18 * i / 7, P = []; for (let k = 0; k <= 16; k++) { const t = k / 16 * TAU; if (dep(cos(t), sin(t)) > 0) P.push(pr(u + .0138 * cos(t), v + .0138 * sin(t), h)); }
      c.strokeStyle = '#E9B93A'; c.lineWidth = Math.max(1, CX.R * .004); c.beginPath(); P.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }   // … with gold laurel bands
    prism(c, sq(u, v, .018), .21, .222, '#D8CCB2', '#E6DCC6');
    const tp = pr(u, v, .222), s = CX.R * .012 * CX.up; c.fillStyle = '#F2C230'; c.strokeStyle = INK; c.lineWidth = s * .18;
    c.beginPath(); c.moveTo(tp[0] - s * .5, tp[1]); c.lineTo(tp[0] + s * .5, tp[1]); c.lineTo(tp[0] + s * .35, tp[1] - s * 1.6); c.lineTo(tp[0] - s * .35, tp[1] - s * 1.6); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(tp[0], tp[1] - s * 2.0, s * .42, 0, TAU); c.fill(); c.stroke();   // the statue
  }
  function cityGround(c, cam) {
    const R = CX.R;
    // the Thracian field west of the moat (edit 6, owner 16.12): LAND in the colour of Turkey's land on the map (dark burgundy #612D38),
    // no slab, no edge — it fades into the map; grass tufts, trodden earth in front of the moat, wheel ruts, stones
    const FO = offL(CP_LAND, .27), FIELD = [...FO, [-1.0, 1.15], [-1.7, 1.55], [-2.6, 1.45], [-3.2, .7], [-3.3, -.5], [-2.3, -.85], [-1.35, -.86]];
    const FP = FIELD.map(p => pr(...p, 0));
    // fix 7 (owner 16.12): the field never goes onto the sea — clipped by the map's coastline (the same LAND path the map draws)
    const LS = new Path2D(); LS.addPath(geo().LAND, new DOMMatrix([cam.p, 0, 0, cam.p, cam.ox - cam.cx * cam.p, cam.oy - cam.cy * cam.p]));
    c.save(); c.clip(LS);
    c.save(); c.filter = `blur(${(R * .07).toFixed(1)}px)`; pth(c, FP); c.fillStyle = '#612D38'; c.fill();
    c.globalAlpha = .55; pth(c, offL(CP_LAND, .3).concat(offL(CP_LAND, .62).reverse()).map(p => pr(...p, 0))); c.fillStyle = '#7A4638'; c.fill();   // trodden earth before the moat
    c.restore();
    c.save(); pth(c, FP); c.clip(); c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const u = -1.5 - 1.7 * hash(i * 3.1), v = -.8 + 1.9 * hash(i * 5.7), q = pr(u, v, 0), rr = R * (.05 + .07 * hash(i * 1.9));   // tonal patches
      c.fillStyle = hash(i) > .5 ? 'rgba(40,14,22,.16)' : 'rgba(140,84,78,.14)'; c.beginPath(); c.ellipse(q[0], q[1], rr, rr * .45, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 520; i++) { const u = -1.55 - 1.65 * hash(i * 1.37 + 3), v = -.8 + 2.1 * hash(i * 2.71 + 7), q = pr(u, v, 0);   // grass tufts (not on the trodden strip)
      if (dLine(CP_LAND, [u, v]) < .62 || Math.abs(v - .2) < .12 && u > -3.2) continue;
      const h = R * (.012 + .014 * hash(i * 5.3)), g2 = hash(i * 9.1);
      c.strokeStyle = g2 > .66 ? 'rgba(118,128,62,.75)' : g2 > .33 ? 'rgba(92,104,48,.7)' : 'rgba(150,96,70,.6)'; c.lineWidth = Math.max(1, R * .0035);
      c.beginPath(); for (const dx of [-.5, 0, .5]) { c.moveTo(q[0] + dx * h * .4, q[1]); c.lineTo(q[0] + dx * h * .9, q[1] - h); } c.stroke(); }
    c.strokeStyle = 'rgba(30,10,14,.45)'; c.lineWidth = R * .008;   // wheel ruts from the camp to the bombard
    for (const dv of [.13, .27]) { c.beginPath(); for (let k = 0; k <= 12; k++) { const u = -1.7 - 1.6 * k / 12, q = pr(u, dv + .1 * sin(k * .5), 0); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); }
    for (let i = 0; i < 30; i++) { const q = pr(-1.4 - 1.8 * hash(i * 7.3), -.8 + 1.8 * hash(i * 9.1), 0), rr = R * (.008 + .012 * hash(i * 4.4));   // stones
      c.fillStyle = '#7E7066'; c.beginPath(); c.ellipse(q[0], q[1], rr, rr * .65, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,240,230,.45)'; c.beginPath(); c.ellipse(q[0] - rr * .25, q[1] - rr * .25, rr * .45, rr * .28, 0, 0, TAU); c.fill(); }
    c.restore();
    c.restore();   // the coastline clip
    // the model's shadow on the map
    c.save(); c.translate(R * .05, R * .04); pth(c, [...offL(CP_LAND, .29), ...CP_MARM.slice(1), ...CP_HORN.slice(1, -1)].map(p => pr(...p, 0))); c.fillStyle = 'rgba(15,10,5,.28)'; c.fill(); c.restore();
    // the moat + the terraces between the walls
    const ring = (d0, d1) => [...offL(CP_LAND, d0), ...offL(CP_LAND, d1).reverse()].map(p => pr(...p, 0));
    pth(c, ring(0, .17)); c.fillStyle = '#B9A67E'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.stroke();
    pth(c, ring(.17, .27)); c.fillStyle = '#6E4A3C'; c.fill();
    pth(c, ring(.19, .255)); c.fillStyle = GTA.grad(c, 0, CX.ay - R * .4, 0, CX.ay + R * .8, [[0, '#3E7FA6'], [1, '#2D6A90']]); c.fill(); c.strokeStyle = 'rgba(200,235,255,.5)'; c.lineWidth = LWc(); c.stroke();
    // the plinth along the sea (front edges)
    for (let i = 0; i < CP_POLY.length; i++) { const a = CP_POLY[i], b2 = CP_POLY[(i + 1) % CP_POLY.length], n = nOut(a, b2, CPC); if (!visN(n)) continue;
      pth(c, [pr(...a, 0), pr(...b2, 0), pr(...b2, -.035), pr(...a, -.035)]); c.fillStyle = shc('#8C7454', shN(n)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.stroke(); }
    // the city ground + the Mese (main street)
    pth(c, CP_POLY.map(p => pr(...p, 0))); c.fillStyle = '#CDBD97'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.stroke();
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const P of MESE) { c.beginPath(); P.forEach((p, i) => { const q = pr(...p, 0); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.strokeStyle = '#E3D6B4'; c.lineWidth = R * .03; c.stroke(); }
  }
  function cityBuild() {
    const runs = {};
    for (const [k, w] of Object.entries(WL)) { const D2 = dens(w.P, .07), segs = []; let off = 0;
      for (let i = 0; i < D2.length - 1; i++) { const a = D2[i], b2 = D2[i + 1], L = Math.hypot(b2[0] - a[0], b2[1] - a[1]); segs.push({ a, b: b2, L, off, n: nOut(a, b2, CPC), t: [(b2[0] - a[0]) / L, (b2[1] - a[1]) / L] }); off += L; }
      segs.forEach((sg, i) => { const nn = (p, q) => { const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y); return [x / l, y / l]; }; sg.na = i ? nn(segs[i - 1].n, sg.n) : sg.n; sg.nb = i < segs.length - 1 ? nn(sg.n, segs[i + 1].n) : sg.n; });
      const along = s => { let sg = segs[0]; for (const q of segs) if (s >= q.off) sg = q; const x = s - sg.off; return { p: [sg.a[0] + sg.t[0] * x, sg.a[1] + sg.t[1] * x], n: sg.n, t: sg.t }; };
      runs[k] = { k, w, segs, len: off, along }; }
    const hole = { s: runs.landI.len * .5, h: .15, rs: .175, rh: .088, k: 0 }, items = [];
    for (const r of Object.values(runs)) {
      for (const sg of r.segs) items.push({ z: dep((sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2), f: (c, T) => wallSeg(c, T, r, sg) });
      const w = r.w, n = Math.round(r.len / w.tw), S = [];
      if (r.k === 'horn') for (let i = 0; i <= n; i++) S.push(r.len * i / n);
      else if (r.k === 'marm') for (let i = 0; i < n; i++) S.push(r.len * i / n);
      else for (let i = 1; i < n + (r.k === 'landO' ? 1 : 0); i++) S.push(r.len * (i - (r.k === 'landO' ? .5 : 0)) / n);
      S.forEach((s, i) => { if (r.k === 'landI' && Math.abs(s - hole.s) < .2) return; if (r.k === 'landO' && Math.abs(s - r.len * .5) < .2) return;
        const A = r.along(s), hs = w.ts, tw = { p: [A.p[0] + A.n[0] * hs * .35, A.p[1] + A.n[1] * hs * .35], n: A.n, oct: i % 2 === 1, hs, H: w.tH, seed: w.seed * 3 + i * 17,
          flag: r.k === 'landI' ? i % 2 === 1 : r.k === 'landO' ? false : i % 3 === 1 };
        items.push({ z: dep(...tw.p) + .012, f: (c, T) => tower(c, T, tw) }); }); }
    { const A = runs.landI.along(hole.s); items.push({ z: dep(...A.p) + .05, f: c => holeFill(c, A, runs.landI.w.TH / 2) }); }
    items.push({ z: -99, f: c => hippo(c) }, { z: dep(...HSP), f: c => hagia(c) }, { z: dep(...COLM), f: c => column(c) });
    CHURCH.forEach((p, i) => items.push({ z: dep(...p), f: c => church(c, { p, seed: 300 + i * 9, lead: i === 1 }) }));
    const hipSeg = [[HIPP.c[0] + cos(HIPP.a) * HIPP.L, HIPP.c[1] + sin(HIPP.a) * HIPP.L], [HIPP.c[0] - cos(HIPP.a) * HIPP.L, HIPP.c[1] - sin(HIPP.a) * HIPP.L]];
    const EXC = [[HSP, .42], [COLM, .06], ...CHURCH.map(p => [p, .1])];
    let id = 0;
    for (let gu = -1.1; gu < 1.2; gu += .062) for (let gv = -.75; gv < .78; gv += .058) { id++;
      const p = [gu + (hash(id * 1.3) - .5) * .03, gv + (hash(id * 2.7) - .5) * .03];
      if (!inPoly(CP_POLY, p[0], p[1]) || dLine(CP_POLY, p, true) < .085) continue;
      if (EXC.some(([q, r]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r) || dSeg(p, ...hipSeg) < HIPP.W + .05 || MESE.some(P => dLine(P, p) < .03)) continue;
      const big = hash(id * 8.1) > .9, o = { p, w: .016 + .01 * hash(id * 4.4), d: .013 + .007 * hash(id * 5.5), H: big ? .075 : .028 + .035 * hash(id * 3.9), a: (hash(id * 6.6) - .5) * .4 + (hash(id * 9.9) > .5 ? PI / 2 : 0), rh: .02,
        wc: WALLC[Math.floor(hash(id * 7.1) * 5)], rc: ROOFC[Math.floor(hash(id * 7.9) * 4)] };
      items.push({ z: dep(...p), f: c => house(c, o) }); }
    items.sort((a, b2) => a.z - b2.z);
    // the masonry that flies out of the breach (start in face coords, velocities in plan units / s)
    const chunks = []; for (let i = 0; i < 36; i++) { const a = hash(i * 3.7) * TAU, rr = Math.sqrt(hash(i * 5.3)) * .9;
      chunks.push({ s: hole.s + cos(a) * hole.rs * rr, h: hole.h + sin(a) * hole.rh * rr, sz: .012 + .018 * hash(i * 2.1), vn: .45 + .75 * hash(i * 1.3), vt: (hash(i * 4.1) - .5) * .6 + cos(a) * .3, vh: .2 + .65 * hash(i * 6.7) + sin(a) * .15, spin: (hash(i * 8.9) - .5) * 14, brick: hash(i * 9.1) > .62 }); }
    return { runs, hole, items, chunks, nItems: items.length };
  }
  function holeFill(c, A, fo) {   // the breach drawn once more over the joints: dark core + the lighter broken lip at the bottom
    const dm = CITY.hole; if (dm.k <= 0) return;
    const at = (s, h) => pr(A.p[0] + A.n[0] * fo + A.t[0] * s, A.p[1] + A.n[1] * fo + A.t[1] * s, h), hc = at(0, dm.h);
    const P = holePts(dm, .97, at, dm.s); pth(c, P); c.fillStyle = GTA.rgrad(c, hc[0], hc[1], 0, dm.rs * CX.R, [[0, '#120D0A'], [.75, '#2A201A'], [1, '#3E3026']]); c.fill();
    c.save(); pth(c, P); c.clip(); const L = holePts(dm, .97, (s, h) => at(s, h + .018), dm.s); c.beginPath(); for (let i = 28; i <= 44; i++) { const p = L[i]; i === 28 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); }
    c.strokeStyle = '#8E7C64'; c.lineWidth = CX.R * .02; c.stroke(); c.restore();
  }
  function chunk(c, T, k) {
    const tau = T - HIT; if (tau < 0) return; const gr = 2.4, A = CITY.runs.landI.along(k.s), TH = CITY.runs.landI.w.TH / 2 + .01, base = [A.p[0] + A.n[0] * TH, A.p[1] + A.n[1] * TH];
    const tl = (k.vh + Math.sqrt(k.vh * k.vh + 2 * gr * k.h)) / gr, tt = Math.min(tau, tl);
    const u = base[0] + A.n[0] * k.vn * tt + A.t[0] * k.vt * tt, v = base[1] + A.n[1] * k.vn * tt + A.t[1] * k.vt * tt, h = Math.max(0, k.h + k.vh * tt - gr * tt * tt / 2);
    const [x, y] = pr(u, v, h), s = k.sz * CX.R, col = k.brick ? '#B5563A' : '#DDD1B5';
    c.save(); c.translate(x, y); c.rotate(k.spin * tt);
    c.fillStyle = shc(col, .82); c.fillRect(-s, -s * .6, 2 * s, 1.2 * s); c.strokeStyle = EDGE; c.lineWidth = LWc(); c.strokeRect(-s, -s * .6, 2 * s, 1.2 * s);
    c.fillStyle = shc(col, 1.08); c.beginPath(); c.moveTo(-s, -s * .6); c.lineTo(s, -s * .6); c.lineTo(s * .7, -s * .98); c.lineTo(-s * 1.3, -s * .98); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function breachDust(c, x, y, u) {
    if (u < 0 || u > 2.2) return; const R = CX.R, k = Math.pow(1 - u / 2.2, 1.3), e = ease.o(Math.min(1, u / .7));
    for (let i = 0; i < 18; i++) { const a = PI * .72 + (hash(i * 3.3) - .5) * 2.8, d = R * (.13 + (.1 + .24 * hash(i * 5.1)) * (.35 + e)),
      px = x + cos(a) * d, py = y + sin(a) * d * .7 - R * .14 * u * hash(i * 7.7), rr = R * (.035 + .05 * hash(i * 2.9)) * (.5 + 1.1 * e);
      c.fillStyle = GTA.rgrad(c, px - rr * .3, py - rr * .3, rr * .1, rr, [[0, `rgba(230,214,188,${.9 * k})`], [1, 'rgba(205,186,156,0)']]); c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill(); }
  }
  let LAY = null;
  function fadeLayer(c, a, fn) {
    if (a >= .999) { fn(c); return; } if (a <= .003) return;
    const cv = c.canvas; if (!LAY || LAY.width !== cv.width || LAY.height !== cv.height) { LAY = document.createElement('canvas'); LAY.width = cv.width; LAY.height = cv.height; }
    const lc = LAY.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, LAY.width, LAY.height); lc.setTransform(c.getTransform()); lc.globalAlpha = 1;
    fn(lc);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= a; c.drawImage(LAY, 0, 0); c.restore();
  }
  const BGX = -.9, BGY = .1;   // fix 8: the bombard base relative to the wall foot under the breach (screen, × R); the field is clipped by the coastline
  function city1453(c, T, cam) {
    const up = ease.o(seg(T, 2.7, 3.5)) * (1 - ease.io(seg(T, 4.4, 4.75)));   // edit 5: the rise lasts 0.8 s
    if (up <= 0) return;
    if (!CITY) CITY = cityBuild();
    const [mx, my] = SX(cam, MC), R = .0155 * cam.p;   // edit 5: bigger (city ≈ 60–65 % of the width)
    CX = { ax: mx - .3 * R, ay: my - .5 * R, R, up: Math.max(.02, up) };
    const hole = CITY.hole; hole.k = ease.o(seg(T, HIT, HIT + .1));
    c.save(); c.globalAlpha *= cl(up * 3); c.lineJoin = 'round';
    cityGround(c, cam);
    for (const it of CITY.items) it.f(c, T);
    // the breach: masonry in pieces, dust, sparks
    const HL = CITY.runs.landI, A = HL.along(hole.s), fo = HL.w.TH / 2, [hx, hy] = pr(A.p[0] + A.n[0] * fo, A.p[1] + A.n[1] * fo, hole.h);
    for (const k of CITY.chunks) chunk(c, T, k);
    breachDust(c, hx, hy, T - HIT);
    sparks(c, hx, hy, seg(T, HIT, HIT + .5), 24, R * .7, 7);
    c.restore();
    // Byzantium (alive) on the inner land wall above the breach: proud → hit → flies off up-right (≥ 0.8 s)
    const [fx, fy] = pr(A.p[0], A.p[1], HL.w.H), fl = seg(T, HIT + .05, HIT + .9), br = R * .24, bx0 = fx, by0 = fy - br * .92;
    const bx = bx0 + 2.6 * R * ease.o(fl), by = by0 - 1.5 * R * sin(PI * Math.min(1, fl * .85)) + .6 * R * fl * fl;
    const bya = fl > 0 ? 1 : cl((up - .78) / .1);   // fix 8 (stop-list p.7): Byzantium shows up once the camera fly has carried it below the caption «Like your»
    if (fl < 1 && bya > 0) { c.save(); c.globalAlpha *= bya; BYZ(c, { x: bx, y: by, r: br, t: T, rot: fl * 5, look: fl > 0 ? [-.4, -.4] : [-.8, .1], wide: fl > 0 ? 1 : 0, brow: fl > 0 ? 'worried' : 'up', mouth: fl > 0 ? 'wavyP' : 'tightT', crown: 1, jit: fl > 0 ? [4 * sin(T * 80), 4 * cos(T * 70)] : [0, 0], shadow: fl > 0 ? 0 : 1 }); c.restore(); }
    // the big bronze bombard on the Thracian field WEST of the moat (edit 5: on land), its barrel along the ground towards the land wall
    // (a shear keeps the wheels upright: the gun reads as set obliquely in the map perspective); Turkey lights it, recoil throws him back over the field
    // fix 8 (owner 16.12): the whole gun (bed + barrel) is TURNED ON THE GROUND towards the foot of the land wall under the breach, in the
    // map perspective (plan direction → screen, foreshortened by CY.E), and the barrel is elevated just enough for its axis to pass through
    // the breach: the ball flies from the muzzle straight into the hole
    const s = .55 * R, rec = punch(T - FIRE, 1, .2), wf = pr(A.p[0] + A.n[0] * fo, A.p[1] + A.n[1] * fo, 0), bmx = wf[0] + BGX * R, bmy = wf[1] + BGY * R;   // the gun stands on the Thracian field W of the moat, in front of the breach
    const th = Math.atan2(wf[1] - bmy, wf[0] - bmx), dc = cos(th), ds = sin(th);
    const ph = Math.atan2(Math.tan(th), CY.E), ff = Math.sqrt(cos(ph) ** 2 + (CY.E * sin(ph)) ** 2);   // ground foreshortening of that direction
    const W = (lx, ly) => [bmx + lx * dc * ff, bmy + lx * ds * ff + ly];
    const hlx = (hx - bmx) / (dc * ff), hly = hy - bmy - hlx * ds * ff, BT0 = cl(Math.atan2(hly + .2 * s, hlx + .05 * s), -.35, 0), bc = cos(BT0), bs = sin(BT0);   // barrel pivot (−.05 s, −.2 s) in the gun's own frame
    const BL = (x, y) => W(-.05 * s + (x * bc - y * bs) * s, -.2 * s + (x * bs + y * bc) * s);   // a point of the barrel (units of s) → screen
    if (up > .3) { c.save(); c.globalAlpha *= cl((up - .3) / .4); c.fillStyle = 'rgba(40,26,12,.3)'; c.beginPath(); c.ellipse(bmx, bmy + .01 * s, .6 * s * ff, .11 * s, th, 0, TAU); c.fill();
      c.transform(dc * ff, ds * ff, 0, 1, bmx, bmy); GTA.bombard(c, 0, 0, s, rec, BT0); c.restore(); }
    const [mzx, mzy] = BL(.52 - rec * .12, 0), [m2x, m2y] = BL(-.4, 0), ang = Math.atan2(mzy - m2y, mzx - m2x);
    c.save(); c.translate(mzx, mzy); c.rotate(ang + .12); GTA.muzzleFlash(c, 0, 0, .58 * s, T - FIRE); c.restore();
    GTA.smokePuffs(c, mzx + .06 * s * cos(ang), mzy + .06 * s * sin(ang), .3 * s, T - FIRE, 9, 2);
    const cu = seg(T, FIRE, HIT); if (cu > 0 && cu < 1) GTA.cannonball(c, lerp(mzx, hx, cu), lerp(mzy, hy, cu) - R * .03 * sin(PI * cu), R * .045);
    const THP = BL(-.45, -.1);
    if (up > .72) fadeLayer(c, cl((up - .72) / .12), lc => gunner(lc, T, R, s, W, dc, ds, THP));   // fix 8: Turkey fades in once the fly has carried him below the caption
  }
  // v3 (owner 16.12): Turkey (fez) lights the bombard's touch-hole with a linstock and is thrown back by the recoil (v5: stands on the field behind the breech, recoil along the ground)
  function gunner(c, T, R, s, W, dc, ds, THP) {
    const rT = .22 * R, [x00, by0] = W(-.6 * s - rT * .8, 0), rk = ease.o(seg(T, FIRE, FIRE + .6)), land = T - (FIRE + .6);
    const x = x00 - .2 * R * rk * dc, bmy = by0 - .2 * R * rk * ds, air = .38 * R * sin(PI * Math.min(1, rk)), dizzy = land > 0 ? Math.exp(-land * 3) : 0, sp = talking('TR', T);
    const tr = { x, y: bmy, air, r: rT, t: T, look: rk > 0 && rk < 1 ? [-.3, -.8] : [.85, -.15], lidL: rk > 0 ? 0 : .35, lidR: rk > 0 ? 0 : .35, wide: rk > 0 && rk < 1 ? 1 : 0, brow: rk > 0 && rk < 1 ? 'worried' : 'up',
      mouth: sp ? 'grinT' : rk > 0 && rk < 1 ? 'ohP' : 'smugP', mouthK: sp ? lip(T) : 1, rot: -2 * PI * rk + .15 * dizzy * sin(land * 20), tassel: rk > 0 ? 1.4 * sin(T * 18) : .3 * sin(T * 5), shadow: 1 };
    const TH = THP, reach = ease.io(seg(T, 2.9, 3.45)), lit = T < FIRE;
    TR(c, tr);
    // the linstock: a stick with a smouldering match; held to the touch-hole until the shot, then it flies off with him
    const hx = x + .95 * rT, hy = bmy - air - 1.15 * rT;
    let tx, ty; if (lit) { tx = lerp(x + .9 * rT, TH[0], reach); ty = lerp(bmy - 2.4 * rT, TH[1], reach); } else { const a = -1.2 - 6 * rk; tx = hx + cos(a) * 1.4 * rT; ty = hy + sin(a) * 1.4 * rT; }
    c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .1 * rT; c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
    c.strokeStyle = '#8A5A2E'; c.lineWidth = .06 * rT; c.stroke(); c.restore();
    if (lit) { c.save(); c.globalCompositeOperation = 'lighter'; const fl = .8 + .2 * sin(T * 40);
      c.fillStyle = GTA.rgrad(c, tx, ty, 0, .3 * rT * fl, [[0, 'rgba(255,255,220,1)'], [.4, 'rgba(255,170,40,.9)'], [1, 'rgba(255,80,0,0)']]); c.beginPath(); c.arc(tx, ty, .3 * rT * fl, 0, TAU); c.fill(); c.restore();
      if (reach >= 1) sparks(c, TH[0], TH[1], ((T - 3.45) * 2.5) % 1, 10, .9 * rT, Math.floor(T * 5)); }
    glove(c, tr, .85, .25, hx, hy, .32 * rT, -.6, 'fist');
  }

  // ====================================================================================================================
  // THE GHOST over Istanbul; the city label ISTANBUL → CONSTANTINOPLE
  // ====================================================================================================================
  function ghost(c, T, cam) {
    return;   // v3: the ghost is drawn behind Greece (ghostFig, stage coords)
    if (T < GHOST_IN - .1 || T > DROP + .02) return;
    const ga = ease.io(seg(T, GHOST_IN, GHOST_IN + 1.0)), sc = cam.z / 1.08, [ix, iy] = SX(cam, IST);
    GTA.haze(c, ix - 160 * sc, iy - 120 * sc, 330 * sc, ga, T);
    if (ga <= 0) return;
    const r = 220 * sc, gx = ix - 330 * sc, gyG = iy + (126 + 260 * (1 - ga)) * sc - 25 * sc * sin(T * 1.4), sp = talking('GH', T);
    c.save(); c.globalAlpha = .2 + .6 * ga;
    BYZ(c, { x: gx, y: gyG, r: r * (.6 + .4 * ga), t: T, look: [-.55, .35], shadow: 0, brow: 'angry', browK: .6, mouth: sp ? 'roarT' : 'tightT', mouthK: sp ? .5 + .5 * lip(T) : 1, glow: 'rgba(190,120,255,.9)', crown: 1, noBlink: true });
    c.restore();
  }
  function labelText(c, txt, fs, gold) {   // centred at (0, 0); returns width
    c.font = `${fs}px Anton, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(txt).width;
    c.lineWidth = fs * .2; c.strokeStyle = '#000'; c.strokeText(txt, 0, 0);
    if (gold) { c.fillStyle = GTA.grad(c, 0, -fs * .45, 0, fs * .45, [[0, '#FFF6B8'], [.45, '#FFC926'], [1, '#B87A00']]); c.fillText(txt, 0, 0); c.lineWidth = fs * .035; c.strokeStyle = '#6E4600'; c.strokeText(txt, 0, 0); }
    else { c.fillStyle = '#FF8A8A'; c.fillText(txt, 0, 0); }
    return w;
  }
  function cityLabel(c, T, cam) {
    const vis = 1 - ease.io(seg(T, 2.7, 2.9)) * (1 - ease.io(seg(T, 4.75, 4.95)));   // hidden while the 1453 model stands; fix 7: back only after the city has gone down (4.75)
    const [lx0, ly] = SX(cam, LBL), fsI = 50 * cam.z, F0 = LAND - .7, lx = cl(lx0, 60 + fsI * 2.4, 1020 - fsI * 2.4);   // ISTANBUL ≈ 4.8·fs wide: keep it inside the frame
    if (lx0 < -700 || lx > 1780 || ly < -400 || ly > 2300) return;
    c.save();
    if (T < KICK) { const edgeA = cl((ly - fsI * .6 - 60) / 50);   /* fix 8 (owner): ISTANBUL is either wholly in the frame (top ≥ 60 px) or not shown */ if (vis * edgeA > .01) { c.globalAlpha = vis * edgeA; c.translate(lx, ly); c.rotate(.015 * sin(T * 2)); const w = labelText(c, 'ISTANBUL', fsI, false); bxl(c, 'sign_ist', -w / 2, -fsI * .5, w / 2, fsI * .5); } }
    else { // cracks (0.12 s), then the shards fly apart (0.8 s)
      const u = T - KICK, fly = seg(u, .12, .95);
      if (fly < 1) { c.save(); c.font = `${fsI}px Anton, sans-serif`; const w = c.measureText('ISTANBUL').width, h = fsI * 1.1, N = 7; c.restore();
        const cut = k => { const pts = []; for (let j = 0; j <= 4; j++) pts.push([-w / 2 + (k / N) * w + (k > 0 && k < N ? (hash(k * 7 + j) - .5) * w * .07 : 0), -h / 2 + j * h / 4]); return pts; };
        for (let k = 0; k < N; k++) { const A = cut(k), B = cut(k + 1), cxk = -w / 2 + (k + .5) * w / N, dir = cxk / (w / 2);
          const vx = dir * 520 + (hash(k * 3) - .5) * 200, vy = -260 - 320 * hash(k * 5), rot = (hash(k * 11) - .5) * 5;
          c.save(); c.globalAlpha = 1 - ease.i(fly); c.translate(lx + vx * fly, ly + vy * fly + 1500 * fly * fly); c.rotate(rot * fly);
          c.beginPath(); A.forEach(([px, py], j) => j ? c.lineTo(px, py) : c.moveTo(px, py)); for (let j = B.length - 1; j >= 0; j--) c.lineTo(B[j][0], B[j][1]); c.closePath(); c.clip();
          labelText(c, 'ISTANBUL', fsI, false); c.restore(); }
        if (u < .3) { c.save(); c.translate(lx, ly); c.strokeStyle = `rgba(255,255,255,${1 - u / .3})`; c.lineWidth = 5; for (let k = 1; k < N; k++) { const A = cut(k); c.beginPath(); A.forEach(([px, py], j) => j ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); } c.restore(); }
        if (u < .35) bxl(c, 'sign_ist', lx - w / 2, ly - fsI * .5, lx + w / 2, ly + fsI * .5); } }
    if (T >= F0) { // CONSTANTINOPLE (bigger, gold) falls from above and slams down on LAND
      const uu = seg(T, F0, LAND), land = T - LAND, bo = land > 0 ? -22 * Math.exp(-land * 9) * Math.abs(sin(land * 30)) : 0;
      c.save(); c.font = `${62 * cam.z}px Anton, sans-serif`; const w0 = c.measureText('CONSTANTINOPLE').width; c.restore();
      const fsC = 62 * cam.z * Math.min(1, 960 / w0), wC = Math.min(w0, 960), lx = cl(lx0, 60 + wC / 2, 1020 - wC / 2), sc = lerp(1.7, 1, ease.i(uu)), yy = lerp(ly - 1100, ly, ease.i(uu)) + bo;
      // edit 3 (owner 16.12): the dust is BELOW and at the SIDES of the label and drawn under it — the letters read right after the impact
      dust(c, lx, ly + fsC * .95, 150, land, 5); dust(c, lx - wC * .5 - 40, ly + fsC * .2, 150, land, 6); dust(c, lx + wC * .5 + 40, ly + fsC * .2, 150, land, 7);
      sparks(c, lx, ly + fsC * .5, seg(T, LAND, LAND + .5), 24, 360, 9);
      c.save(); c.translate(lx, yy); c.scale(sc, sc); c.rotate((1 - uu) * .12);
      const w = labelText(c, 'CONSTANTINOPLE', fsC, true); c.restore();
      if (land >= 0) { bxl(c, 'sign_con', lx - w / 2, yy - fsC * .5, lx + w / 2, yy + fsC * .5); } }
    c.restore();
  }

  // ====================================================================================================================
  // THE CAMERA (one shot)
  // ====================================================================================================================
  const C_HOOK = T => { const o = ease.io(seg(T, g(3), g(3) + .3)); return stCam(S0, lerp(540, 470, o), 1380, 2.5 * (1 + .03 * ease.io(seg(T, 0, g(5.5)))) * (1 + .06 * o) * (1 + punch(T - 2.19, .07))); };
  const C14Z = 1.26, C14X = 340, C14Y = 400;
  const C_1453 = T => { const z = C14Z + .05 * ease.io(seg(T, FLY1[1], FLY2[0])); return { cx: MC[0] - C14X / (P0 * C14Z), cy: MC[1] - C14Y / (P0 * z), z }; };   // fix 8: a bit wider + the city right of centre → room for the gun on the field W of the moat   // edit 5: the city in the centre of the frame   // the strait (the two balls) stays below the frame; Turkey + the whole bombard + the city in frame
  const C_ARG = T => stCam(S0, 540, 1380, 2.5 * (1 + step(T, ARG1, .1, .22) + step(T, ARG2, .1, .22)));
  const C_HUM = T => stCam(S0, 520, 1380, 2.5 * (1 + .04 * ease.io(seg(T, HUM0, GH0))));
  const C_G = T => stCam(S0, 480, 1660, 2.9 * (1 + .04 * ease.io(seg(T, 8.7, DROP))));   // v3: close on Greece, the ghost looms behind her
  const C_TB = T => stCam(S0, 420, 1380, 2.2 * (1 + punch(T - DROP, .08, .12) + punch(T - KIT.spear, .06, .15)));
  const C_TW = stCam(S0, 360, 1060, 1.35);
  const C_SIGN = T => stCam(S1, 520, 1400, 2.2 * (1 + punch(T - KICK, .05) + punch(T - LAND, .06)));
  const C_LOOP = T => stCam(S1, 480, 1420, 2.45 * (1 + .04 * ease.io(seg(T, g(43), END))));
  function camAt(T) {
    if (T < FLY1[0]) return C_HOOK(T);
    if (T < FLY1[1]) return fly(C_HOOK(FLY1[0]), C_1453(FLY1[1]), seg(T, FLY1[0], FLY1[1]), 1.3);
    if (T < FLY2[0]) return C_1453(T);
    if (T < FLY2[1]) return fly(C_1453(FLY2[0]), C_ARG(FLY2[1]), seg(T, FLY2[0], FLY2[1]), 1.3);
    if (T < HUM0) return C_ARG(T);
    if (T < GH0) return camMix(C_ARG(T), C_HUM(T), mixE(T, HUM0, HUM0 + .35));
    if (T < DROP) return camMix(C_HUM(T), C_G(T), mixE(T, GH0, GH0 + 1.0));
    if (T < b(3)) { const a = camMix(C_G(DROP), C_TB(T), ease.o(seg(T, DROP, DROP + .15))); return camMix(a, C_TW, mixE(T, 10.85, b(3))); }
    if (T < b(15)) return mapCam(T);
    if (T < g(43)) return camMix(mapCam(T), C_SIGN(T), mixE(T, b(15), b(15) + .3));
    return camMix(C_SIGN(T), C_LOOP(T), mixE(T, g(43), g(43) + .35));
  }
  function shakeAt(T) {
    const parts = [shake(T, [2.19], 8), shake(T, [FIRE], 14, .35), shake(T, [HIT], 10, .3), shake(T, [ARG1, ARG2], 9), shake(T, [FLICK], 5),
      shake(T, [DROP, KIT.spear, BASH], 26, .4), shake(T, CAPS, 10, .3), shake(T, [b(12), b(13)], 16, .35), shake(T, [KICK, LAND], 22, .35)];
    let x = 0, y = 0; for (const [a, bb] of parts) { x += a; y += bb; }
    if (T < DROP) { const k = seg(T, 8.0, 9.9); x += 26 * k * k * sin(T * 47); y += 18 * k * k * cos(T * 41); }
    return [x, y];
  }

  // ====================================================================================================================
  // FRAME
  // ====================================================================================================================
  function world(c, T, ks, cam) {
    mapLayer(c, T, ks, cam);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    provMarks(c, T, cam);
    city1453(c, T, cam);
    ghost(c, T, cam);
    const sa = 1 - ease.io(seg(T, 2.6, 2.85)) * (1 - ease.io(seg(T, 4.4, 4.65)));   // edit 5: the strait actors are hidden while the camera stands on the 1453 city (they would peek in at the bottom-left)
    fadeLayer(c, sa, c => {
    if (T < b(3)) stage(c, ks, cam, S0, cc => {
      if (T < 3.9) hook(cc, T, T >= g(3));   // the strait is out of frame 3.45–4.35: the layout switches unseen
      else if (T < HUM0) argue(cc, T);
      else if (T < GH0) humil(cc, T);
      else if (T < DROP) ghostActors(cc, T);
      else transform(cc, T);
    });
    else {
      if (T < b(15)) mapBalls(c, T, cam);
      else stage(c, ks, cam, S1, cc => (T < g(43) ? signActors : loopActors)(cc, T));
    }
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
    cityLabel(c, T, cam);
  }
  // memory flashes (red, 0.25 s each): the same map at an earlier moment — 0 the wall falls (1453), 1 the label ISTANBUL, 2 baklava in Turkey's mouth
  const MEMV = [
    () => [HIT + .35, fin({ cx: MC[0] - .004, cy: MC[1], z: 2.0 })],
    () => [6.5, fin({ cx: LBL[0] - .002, cy: LBL[1] + .004, z: 2.4 })],
    () => [.62, fin(stCam(S0, 700, 1250, 3.4))],
  ];
  function memory(c, k, ks) {
    const [Tm, cam] = MEMV[k]();
    world(c, Tm, ks, cam);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,70,60,.85)'; c.fillRect(0, 0, 1080, 1920);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,0,0,.25)'; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const vg = c.createRadialGradient(540, 960, 300, 540, 960, 1100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,0,0,.8)'); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920); c.restore();
  }
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const mk = MEM.findIndex(m => T >= m && T < m + MEM_D);
    if (mk >= 0) { if (window.TL) TL.cam(1); const keep = window.TL; window.TL = null; try { memory(c, mk, ks); } finally { window.TL = keep; } c.setTransform(ks, 0, 0, ks, 0, 0); caption(c, T); return; }
    const sh = shakeAt(T), cam = fin(Object.assign(camAt(T), { sx: sh[0], sy: sh[1] }));
    if (window.TL) TL.cam(cam.z);
    const gl = T >= DROP && T < DROP + .12 ? 1 - (T - DROP) / .12 : 0;
    if (gl > 0) rgbSplit(c, ks, gl, cc => world(cc, T, ks, cam));
    world(c, T, ks, cam);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // darkness from the ghost on: up over 1.2 s, stays after the drop, the light releases smoothly into the chase
    const dv = T < GH0 ? 0 : T < DROP ? ease.io(seg(T, GH0, GH0 + 1.2)) : (1 - .45 * ease.io(seg(T, b(2), b(2.9)))) * (1 - ease.io(seg(T, b(3), b(4.2))));
    darkVignette(c, ks, dv, 540, 1080);
    if (gl > 0) { c.fillStyle = `rgba(255,255,255,${.8 * gl})`; c.fillRect(0, 0, 1080, 1920); }
    if (T >= b(3) && T < b(16)) { const vg = c.createRadialGradient(540, 960, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(5,10,30,${.45 * ease.io(seg(T, b(3), b(4.2)))})`); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920); }
    for (const tt of [b(14), b(15) - .001]) if (T >= tt && T < tt + .25) { c.fillStyle = `rgba(255,255,255,${.75 * cl(1 - (T - tt) / .22)})`; c.fillRect(0, 0, 1080, 1920); }
    { const a = ease.o(seg(T, 3.1, 3.35)) * (1 - ease.io(seg(T, 4.35, 4.6))); if (a > 0) { c.save(); c.globalAlpha = a; c.font = '150px Anton, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
      c.lineWidth = 24; c.strokeStyle = '#000'; c.strokeText('1453', 90, 300); c.fillStyle = '#FFD34A'; c.fillText('1453', 90, 300); if (window.TL) TL.text(c, '1453', 78, 170, 430, 320); c.restore(); } }
    caption(c, T);
  }

  // ====================================================================================================================
  // TIMELINE META
  // ====================================================================================================================
  const f3 = v => +v.toFixed(3);
  const tlMeta = () => {
    const actions = [
      { start: 0, end: f3(g(3)), name: 'TR_long_arm_yanks_the_tray_across_the_strait_and_bites_GR_hands_reach' },   // edit 5: one continuous action (the 0.3 s yank flows into the bite)
      { start: f3(g(3)), end: f3(FLY1[0]), name: 'GR_outraged_TURKISH_its_GREEK' },
      { start: FLY1[0], end: FLY1[1], name: 'camera_flies_to_istanbul' },
      { start: 2.7, end: 3.5, name: '1453_model_rises_from_the_map' },
      { start: 2.8, end: f3(FIRE), name: 'TR_lights_the_bombard_fuse' },
      { start: f3(FIRE), end: f3(HIT + .9), name: '1453_bombard_fires_wall_breaks' },
      { start: f3(FIRE), end: f3(FIRE + .85), name: 'TR_thrown_back_by_the_recoil_and_dizzy' },
      { start: f3(HIT + .05), end: f3(HIT + .9), name: 'byzantium_flies_off_the_wall' },
      { start: FLY2[0], end: FLY2[1], name: 'camera_flies_back_to_the_strait' },
      { start: f3(ARG1), end: HUM0, name: 'argue_nose_to_nose_pushing' },
      { start: f3(HUM0 + .05), end: f3(HUM0 + .9), name: 'TR_puts_the_empty_tray_on_GR_head' },
      { start: f3(FLICK - .45), end: f3(FLICK + .4), name: 'flick_GR_shrinks_cries' },
      { start: GH0, end: f3(GH0 + 1.2), name: 'darkening_camera_pushes_in_on_GR' },
      { start: GHOST_IN, end: f3(GHOST_IN + 1.0), name: 'ghost_of_byzantium_rises_behind_GR' },
      { start: 9.0, end: 9.85, name: 'GR_eyes_light_up' },
      { start: f3(DROP), end: f3(b(3)), name: 'transformation_helmet_shield_cape_spear_pose' },
      { start: f3(KIT.spear), end: f3(KIT.spear + 1.2), name: 'ring_of_light_over_greece' },
      { start: f3(b(3)), end: f3(b(14) + .5), name: 'map_capture_izmir_to_istanbul' },
      { start: f3(KICK - .3), end: f3(KICK + .95), name: 'ISTANBUL_label_smashed_shards_fly' },
      { start: f3(LAND - .7), end: f3(LAND + .2), name: 'CONSTANTINOPLE_label_falls' },
      { start: f3(LAND + .05), end: f3(LAND + .9), name: 'TR_runs_away_east' },
      { start: f3(g(43)), end: f3(END), name: 'GR_eats_baklava_TR_reaches' },
    ];
    const effects = [];
    MEM.forEach((t, k) => effects.push({ start: f3(t), end: f3(t + MEM_D), name: `memory_flash_${k}` }));
    effects.push({ start: 2.19, end: 2.49, name: 'punch_7_GREEK' }, { start: f3(FIRE), end: f3(FIRE + .6), name: 'bombard_shot_shake' }, { start: f3(FIRE), end: f3(HIT + .1), name: 'cannonball' });
    effects.push({ start: f3(ARG1), end: f3(ARG1 + .3), name: 'step_GREEK' }, { start: f3(ARG2), end: f3(ARG2 + .3), name: 'step_TURKISH' }, { start: f3(FLICK), end: f3(FLICK + .5), name: 'flick_ring' });
    effects.push({ start: f3(DROP), end: f3(DROP + .15), name: 'drop_glitch_flash_zoom_in' }, { start: f3(DROP), end: f3(DROP + .7), name: 'tray_flies_off' });
    for (const n of Object.keys(KIT)) effects.push({ start: f3(KIT[n] - .2), end: f3(KIT[n] + .4), name: `kit_${n}_flies_in` });
    effects.push({ start: f3(BASH), end: f3(BASH + .3), name: 'shield_bash_TR_flies' });
    CAPS.forEach((t, k) => effects.push({ start: f3(t), end: f3(t + .6), name: `capture_${k}` }));
    effects.push({ start: f3(b(14)), end: f3(b(15) + .25), name: 'istanbul_double_flash' }, { start: f3(LAND), end: f3(LAND + .4), name: 'label_lands_shake' });
    const mustSee = [
      { id: 'TR', from: 0, to: f3(g(3) - .05), name: 'Turkey with the fez' }, { id: 'baklava', from: 0, to: .28, name: 'the tray yanked across the strait', key: true },
      { id: 'baklava_piece', from: .46, to: 1.2, name: 'the bitten baklava', key: true },
      { id: 'GR', from: f3(g(3)), to: f3(FLY1[0] - .05), name: 'Greece outraged' },
      { id: 'TR', from: 3.5, to: f3(FIRE - .02), name: 'Turkey lights the bombard', key: true },
      { id: 'BYZ', from: 3.45, to: f3(HIT + .3), name: 'Byzantium on the wall' },
      { id: 'tray_on_head', from: f3(HUM0 + .95), to: f3(GH0 - .05), name: 'the empty tray on Greece', key: true },
      { id: 'GH', from: 9.0, to: f3(MEM[2] - .02), name: 'the ghost behind Greece' },
      { id: 'GR', from: 9.2, to: f3(MEM[2] - .02), name: 'Greece close, eyes glowing', key: true },
      { id: 'shield', from: f3(b(3) + .05), to: f3(b(4) - .05), name: 'the hoplite shield', key: true },
      { id: 'sign_ist', from: f3(b(15) + .02), to: f3(KICK + .2), name: 'ISTANBUL label', key: true },
      { id: 'sign_con', from: f3(LAND), to: f3(g(43)), name: 'CONSTANTINOPLE label', key: true },
      { id: 'baklava', from: f3(g(43) + .1), to: 19.75, name: 'baklava tray in the loop (then the hand of Turkey reaches for it)', key: true },
    ];
    return { end: f3(END), cuts: CUTS.map(f3), scenes: SB.slice(1, -1).map(f3), firstEvent: 0, title: { present: false, required: false }, speech: SPEECH.map(s => ({ who: s.who, start: f3(s.start), end: f3(s.end) })), actions, effects, mustSee };
  };

  return { draw, END, tlMeta, BT, g, b, DROP, SB, CUTS, LINES, CAPS, VOICE };
})();
