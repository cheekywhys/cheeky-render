// d2/rot_scenes.js — flags_rotation_remake_1 «FLAG ROTATION 🔄» (remake of the old Part 2 on our engine), STORYBOARD_flags_rotation_remake_1.md.
// Old code (read only): the old Remotion code (flagrot, FlagRotation2.tsx — flags, angles (+ = clockwise), the honest fit, the row «A = B» + skull + mini flag,
// the mug (Switzerland), the sunglasses (Monaco), the peeking FRANCE, Chad/Romania mirror + sweat.
// New order (owner 17.12): NETHERLANDS→FRANCE (hook, the turn is already going on frame 0, coincidence on the drop) · SWITZERLAND (nothing changes) ·
// HUNGARY→ITALY · MONACO→POLAND (180°) · CHAD = ROMANIA (no turn, the peak).
// Music: ECLIPSER (Ultra Slowed) — PINKY SMASH from track 10.367 s: the drop (track 11.267) = video 0.900; grid 0.6937 s (86.5 BPM).
// ROT.draw(c, T, ks) draws the frame at T s (ks = output width / 1080).
window.ROT = (() => {
  const { ease, cl, seg, lerp, INK } = ART, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = 2 * PI, abs = Math.abs, exp = Math.exp;
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const eoc = x => 1 - (1 - x) ** 3;
  const pulse = (u, a = .04, d = .14) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const backO = (x, k = 1.6) => { x = cl(x) - 1; return 1 + (k + 1) * x * x * x + k * x * x; };
  const hash = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ================= beat grid (tools/beat_grid.py on the post-drop part: period 0.6937 s, the drop = track 11.267 s) =================
  const BEAT = .6937, G0 = .9, gb = k => +(G0 + k * BEAT).toFixed(4);   // video beats: 0.900 + k·0.6937 (k = −1 … 23)
  const END = gb(23);                                                     // 16.855
  const TRD = .25;                                                        // slide to the next pair (≤ 0.25 s)
  let KS = 1;

  // ================= flags (native units, colours of the old code) =================
  const hb = (W, H, cols) => c => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(-.01, H * i / cols.length - .004 * H, W + .02, H / cols.length + .008 * H); });
  const vb = (W, H, cols) => c => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(W * i / cols.length - .004 * W, -.01, W / cols.length + .008 * W, H + .02); });
  const FL = {
    netherlands: { W: 3, H: 2, name: 'NETHERLANDS', draw: hb(3, 2, ['#AE1C28', '#FFFFFF', '#21468B']) },
    france: { W: 3, H: 2, name: 'FRANCE', draw: vb(3, 2, ['#0055A4', '#FFFFFF', '#EF4135']) },
    switzerland: { W: 32, H: 32, name: 'SWITZERLAND', draw: c => { c.fillStyle = '#DA291C'; c.fillRect(-.1, -.1, 32.2, 32.2); c.fillStyle = '#FFFFFF'; c.fillRect(13, 6, 6, 20); c.fillRect(6, 13, 20, 6); } },
    hungary: { W: 2, H: 1, name: 'HUNGARY', draw: hb(2, 1, ['#CE2939', '#FFFFFF', '#477050']) },
    italy: { W: 3, H: 2, name: 'ITALY', draw: vb(3, 2, ['#009246', '#FFFFFF', '#CE2B37']) },
    monaco: { W: 5, H: 4, name: 'MONACO', draw: hb(5, 4, ['#CE1126', '#FFFFFF']) },
    poland: { W: 8, H: 5, name: 'POLAND', draw: hb(8, 5, ['#FFFFFF', '#DC143C']) },
    chad: { W: 3, H: 2, name: 'CHAD', draw: vb(3, 2, ['#002664', '#FECB00', '#C60C30']) },
    romania: { W: 3, H: 2, name: 'ROMANIA', draw: vb(3, 2, ['#002B7F', '#FCD116', '#CE1126']) },
  };

  // ================= the 5 pairs (video times) =================
  // turn: [start, coincidence] (the coincidence = a beat); deg + = clockwise (the red top of NL / HU goes to the RIGHT → blue|white|red, green|white|red)
  const PAIRS = [
    { a: 'netherlands', b: 'france', deg: 90, t0: 0, t1: gb(3), turn: [-.12, gb(0)], hue: 218, end: 'revenge', flash: true },
    { a: 'switzerland', b: 'switzerland', deg: 90, t0: gb(3), t1: gb(7), turn: [gb(4) - .12, gb(5)], hue: 354, end: 'cocoa', flash: false, lift: 2 },
    { a: 'hungary', b: 'italy', deg: 90, t0: gb(7), t1: gb(12), turn: [gb(8) - .12, gb(9)], hue: 138, end: 'sly', flash: true },
    { a: 'monaco', b: 'poland', deg: 180, t0: gb(12), t1: gb(17), turn: [gb(13) - .12, gb(14)], hue: 336, end: 'shades', flash: true, lift: 7 },
    { a: 'chad', b: 'romania', deg: 0, t0: gb(17), t1: END, turn: null, hit: gb(18), hue: 46, end: 'mirror', flash: false, lift: 13 },
  ];
  const TC = n => { const p = PAIRS[n]; return p.turn ? p.turn[1] : p.hit; };   // the coincidence / the hit (video s)
  // the turn profile: a short ramp-in, a fast run, then BRAKING over the last ~20° (≈ 0.3 s) — flag B «arrives» in place
  const BRAKE = .3, RAMP = .12;
  PAIRS.forEach(p => { if (!p.turn) return; const D = p.turn[1] - p.turn[0], q = (BRAKE / D) / (1 - RAMP / 2); p.pw = Math.log(20 / p.deg) / Math.log(q); p.D = D; });
  function turnK(p, T) {   // 0 … 1 (eased) of the turn at video time T (T may be < 0 for the hook in the loop slide)
    if (!p.turn) return 0; const u = cl((T - p.turn[0]) / p.D), g = u < RAMP ? u * u / (2 * RAMP) / (1 - RAMP / 2) : (u - RAMP / 2) / (1 - RAMP / 2);
    return 1 - (1 - cl(g)) ** p.pw; }

  // ================= layout (1080 × 1920) =================
  const CARD = { cx: 540, cy: 590, maxW: 840, maxH: 540, b: 14 }, ROW1 = 1040, ROW2 = 1142, GR = 1745, R = 250;
  const dims = code => { const f = FL[code], s = Math.min(CARD.maxW / f.W, CARD.maxH / f.H); return [f.W * s, f.H * s]; };
  // the honest fit: the same drawing, rotated; scaled in its own axes from A's proportions to B's (k = turn progress)
  function fitScale(p, wA, hA, wB, hB, k) { const odd = (p.deg / 90) % 2 === 1, fxT = odd ? hB / wA : wB / wA, fyT = odd ? wB / hA : hB / hA; return [lerp(1, fxT, k), lerp(1, fyT, k)]; }

  // ================= textures =================
  const TEX = {};
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
  function flagTex(code) {   // the flag at its card size × 2 (+ ks), no border
    const key = `${code}|${KS}`; if (TEX[key]) return TEX[key];
    const f = FL[code], [w, h] = dims(code), S = 1.5 * KS, cv = mk(w * S, h * S), c = cv.getContext('2d');
    c.scale(cv.width / f.W, cv.height / f.H); f.draw(c); return (TEX[key] = cv);
  }

  // ================= background: light, saturated in the pair's colour, depth + light (rays, glows, motes, a soft floor) =================
  const MOTES = Array.from({ length: 46 }, (_, i) => ({ x: hash(70 + i), vx: hash(140 + i) * 26 - 13, y: hash(210 + i), vy: 10 + 24 * hash(280 + i), r: 6 + 10 * hash(350 + i), a: .3 + .7 * hash(420 + i) }));
  function glow(c, x, y, r, col, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', Math.min(1, a))); g.addColorStop(.45, col.replace('A', Math.min(1, a) * .35)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function background(c, n, T, al = 1) {
    if (al <= 0) return; const h = PAIRS[n].hue, dL = PAIRS[n].lift || 0, beatK = exp(-(((T - G0) % BEAT + BEAT) % BEAT) / BEAT * 5);
    c.save(); c.globalAlpha = al;
    c.save(); c.translate(540, 700); c.scale(1, 1.75); const bg = c.createRadialGradient(0, 0, 0, 0, 0, 1000);
    bg.addColorStop(0, `hsl(${h},78%,${70 + dL}%)`); bg.addColorStop(.5, `hsl(${h},66%,${54 + dL}%)`); bg.addColorStop(1, `hsl(${h - 8},60%,${38 + dL}%)`); c.fillStyle = bg; c.fillRect(-1200, -1200, 2400, 2400); c.restore();
    c.globalCompositeOperation = 'screen';
    // rays from behind the flag, turning slowly
    c.save(); c.translate(540, CARD.cy); c.rotate(T * .09); const L = 1900, ra = .16 + .06 * beatK;
    const rg = c.createRadialGradient(0, 0, 0, 0, 0, L); rg.addColorStop(0, `rgba(255,255,255,${ra})`); rg.addColorStop(.6, `rgba(255,255,255,${ra * .35})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = rg; for (let i = 0; i < 16; i++) { const a0 = i * TAU / 16; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, a0, a0 + .1); c.closePath(); c.fill(); }
    c.restore();
    glow(c, 540, CARD.cy, 760, `hsla(${h},90%,80%,A)`, .55 + .15 * beatK);
    glow(c, 540, GR - 120, 620, 'rgba(255,250,235,A)', .32);
    c.globalCompositeOperation = 'source-over';
    // floor: a soft darker band under the ball (depth), its edge lit
    const fg = c.createLinearGradient(0, GR - 60, 0, 1920); fg.addColorStop(0, `hsla(${h - 6},55%,36%,0)`); fg.addColorStop(.25, `hsla(${h - 6},55%,34%,.55)`); fg.addColorStop(1, `hsla(${h - 10},55%,26%,.8)`);
    c.fillStyle = fg; c.fillRect(-400, GR - 60, 1880, 800);
    c.globalCompositeOperation = 'screen';
    for (const m of MOTES) { const x = ((m.x * 1080 + T * m.vx) % 1080 + 1080) % 1080, y = ((m.y * 1920 - T * m.vy) % 1920 + 1920) % 1920; glow(c, x, y, m.r, 'rgba(255,255,255,A)', .4 * m.a); }
    c.restore();
  }

  // ================= the flag card =================
  function card(c, n, T, dx) {
    const p = PAIRS[n], [wA, hA] = dims(p.a), [wB, hB] = dims(p.b), k = turnK(p, T), deg = p.deg * k, [fx, fy] = fitScale(p, wA, hA, wB, hB, k);
    // while turning the card dips a little so its corners never cover the title or the row
    const dip = p.turn ? sin(PI * cl((T - p.turn[0]) / p.D)) : 0, cardK = 1 - .27 * dip, wob = .6 * PI / 180 * sin(T * 2.2 + n);
    c.save(); c.translate(CARD.cx + dx, CARD.cy + 4 * sin(T * 1.7 + n)); c.rotate(wob); c.scale(cardK, cardK); c.rotate(deg * PI / 180); c.scale(fx, fy);
    const B = CARD.b;
    c.save(); c.filter = `blur(${14 * KS}px)`; c.fillStyle = 'rgba(10,0,30,.35)'; c.fillRect(-wA / 2 - B + 10, -hA / 2 - B + 22, wA + 2 * B, hA + 2 * B); c.restore();
    c.fillStyle = '#FFFFFF'; c.fillRect(-wA / 2 - B, -hA / 2 - B, wA + 2 * B, hA + 2 * B);
    c.drawImage(flagTex(p.a), -wA / 2, -hA / 2, wA, hA);
    // cloth: soft moving light / shade bands (screen-fixed direction would slide; these ride with the cloth)
    const g = c.createLinearGradient(-wA / 2, 0, wA / 2, 0); for (let i = 0; i <= 8; i++) { const v = sin(i * .9 - T * 2.4); g.addColorStop(i / 8, v > 0 ? `rgba(255,255,255,${.1 * v})` : `rgba(0,0,20,${.1 * -v})`); }
    c.fillStyle = g; c.fillRect(-wA / 2, -hA / 2, wA, hA);
    c.lineWidth = 4 / Math.min(fx, fy); c.strokeStyle = 'rgba(20,14,30,.55)'; c.strokeRect(-wA / 2 - B, -hA / 2 - B, wA + 2 * B, hA + 2 * B);
    if (window.TL) TL.box(c, 'card', -wA / 2, -hA / 2, wA / 2, hA / 2);
    c.restore();
    return deg;
  }

  // ================= props: mug, sunglasses, sweat, skull =================
  function mug(c, x, y, s, rot, T, steam = 1) {   // white mug, red stripes (the old Mug), cocoa, steam; (x, y) = the mug centre
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.strokeStyle = INK;
    c.lineWidth = s * .14; c.beginPath(); c.arc(s * .52, 0, s * .24, -1.2, 1.2); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = s * .07; c.stroke(); c.strokeStyle = INK;
    const body = new Path2D(); body.moveTo(-s * .45, -s * .5); body.lineTo(s * .45, -s * .5); body.lineTo(s * .4, s * .45); body.quadraticCurveTo(s * .38, s * .55, s * .28, s * .55); body.lineTo(-s * .28, s * .55); body.quadraticCurveTo(-s * .38, s * .55, -s * .4, s * .45); body.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(body); c.save(); c.clip(body); c.fillStyle = '#DA291C'; c.fillRect(-s, -s * .22, 2 * s, s * .14); c.fillRect(-s, s * .06, 2 * s, s * .14);
    c.fillStyle = 'rgba(0,0,30,.13)'; c.fillRect(s * .18, -s, s, 2 * s); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-s * .34, -s * .42, s * .09, s * .8); c.restore();
    c.lineWidth = s * .07; c.stroke(body);
    c.fillStyle = '#6B3A1E'; c.beginPath(); c.ellipse(0, -s * .5, s * .45, s * .1, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
    if (steam > 0) { c.save(); c.strokeStyle = `rgba(255,255,255,${.8 * steam})`; c.lineWidth = s * .08; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * s * .26, ph = T * 3 + i * 2; c.beginPath(); for (let k = 0; k <= 9; k++) { const yy = y - s * .66 - k * s * .1, xx = bx + sin(ph + k * .7) * s * .1; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); }
    if (window.TL) TL.obj(c, 'mug', x, y, s * .6);
  }
  const shadesAt = (fall) => (c, r, b) => { if (fall >= 1) return; const op = 1 - Math.max(0, fall - .7) / .3;   // ball units: on the eyes → drop + turn + fade
    c.save(); c.globalAlpha *= op; c.translate(.1 * r * fall, 1.9 * r * fall * fall); c.rotate(.9 * fall);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    c.beginPath(); c.moveTo(-.55 * r, -.2 * r); c.lineTo(-.8 * r, -.26 * r); c.moveTo(.55 * r, -.2 * r); c.lineTo(.8 * r, -.26 * r); c.stroke();
    c.beginPath(); c.moveTo(-.07 * r, -.16 * r); c.quadraticCurveTo(0, -.22 * r, .07 * r, -.16 * r); c.stroke();
    for (const cx of [-.3, .3]) { c.fillStyle = '#141018'; c.beginPath(); c.roundRect((cx - .25) * r, -.32 * r, .5 * r, .34 * r, .12 * r); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo((cx - .16) * r, -.26 * r); c.lineTo((cx - .03) * r, -.26 * r); c.lineTo((cx - .15) * r, -.07 * r); c.closePath(); c.fill(); }
    if (window.TL) TL.obj(c, 'shades', 0, -.15 * r, .6 * r); c.restore(); };
  const drops = (k, T) => (c, r) => { if (k <= .01) return;   // two sweat drops sliding down (the old Drops)
    for (const [x, y, ph, id] of [[.7, -.62, 0, 'sweat_1'], [-.72, -.42, .45, 'sweat_2']]) { const u = (((T * 1.4 + ph) % 1) + 1) % 1, s = .15 * r * k;
      c.save(); c.globalAlpha *= 1 - u * .6; c.translate(x * r, (y + u * .3) * r); c.fillStyle = '#8FD8FF'; c.strokeStyle = INK; c.lineWidth = .03 * r;
      c.beginPath(); c.moveTo(0, -1.5 * s); c.bezierCurveTo(.5 * s, -.55 * s, .9 * s, 0, .9 * s, .5 * s); c.arc(0, .5 * s, .9 * s, 0, PI); c.bezierCurveTo(-.9 * s, 0, -.5 * s, -.55 * s, 0, -1.5 * s); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-.3 * s, .3 * s, .18 * s, .3 * s, -.3, 0, TAU); c.fill();
      if (window.TL) TL.obj(c, id, 0, 0, 1.4 * s); c.restore(); } };
  function skull(c, x, y, s) {   // a vector skull (no emoji font in the cloud)
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = s * .09; c.fillStyle = '#F4F1EA';
    c.beginPath(); c.arc(0, -s * .12, s * .5, PI * .85, PI * .15); c.lineTo(s * .3, s * .3); c.lineTo(-s * .3, s * .3); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-s * .26, s * .22, s * .52, s * .24, s * .06); c.fill(); c.stroke();
    c.fillStyle = INK; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * .19 * s, -s * .1, s * .14, s * .16, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(0, s * .06); c.lineTo(-s * .06, s * .17); c.lineTo(s * .06, s * .17); c.closePath(); c.fill();
    c.lineWidth = s * .05; for (const tx of [-.09, .09]) { c.beginPath(); c.moveTo(tx * s, s * .24); c.lineTo(tx * s, s * .44); c.stroke(); }
    if (window.TL) TL.obj(c, 'skull', 0, 0, s * .5); c.restore();
  }
  function miniFlag(c, code, x, y, h) { const f = FL[code], w = h * f.W / f.H; c.save(); c.translate(x, y);
    c.fillStyle = '#FFFFFF'; c.fillRect(-4, -h / 2 - 4, w + 8, h + 8); c.save(); c.translate(0, -h / 2); c.scale(w / f.W, h / f.H); f.draw(c); c.restore();
    c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-4, -h / 2 - 4, w + 8, h + 8); if (window.TL) TL.obj(c, 'miniflag_' + code, w / 2, 0, w / 2); c.restore(); return w + 8; }

  // ================= the row: «A» on line 1; «= B 💀 [B]» stamped on the hit =================
  const textW = (s, size) => { const c = ROWC.getContext('2d'); c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; return c.measureText(s).width; };
  const ROWC = document.createElement('canvas');
  function eqBars(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#D4E57A'; c.strokeStyle = INK; c.lineWidth = 6;
    for (const yy of [-30, 6]) { c.beginPath(); c.roundRect(-46, yy, 92, 24, 5); c.fill(); c.stroke(); } c.restore(); }
  function row(c, n, T, dx) {
    const p = PAIRS[n], tc = TC(n), size = 84;
    ART.txt(c, FL[p.a].name, 540 + dx, ROW1, { size: Math.min(size, size * 900 / textW(FL[p.a].name, size)), stroke: 16 });
    if (T < tc) return;
    const k = seg(T, tc, tc + .14), al = Math.min(1, k * 3);
    const name = FL[p.b].name, skullOn = p.a !== p.b, fs = Math.min(size, size * 560 / textW(name, size)), nw = textW(name, fs), barW = 112, skW = skullOn ? 104 : 0, fh = 70, fw = skullOn ? fh * FL[p.b].W / FL[p.b].H + 8 : 0;
    const tw = barW + 22 + nw + (skullOn ? 22 + skW + 10 + fw : 0), x0 = 540 + dx - tw / 2, y = ROW2; const sc = lerp(Math.max(1.06, Math.min(1.45, 800 / tw)), 1, eoc(k)) + .06 * sin(PI * seg(T, tc + .14, tc + .3));
    c.save(); c.globalAlpha *= al; c.translate(540 + dx, y); c.scale(sc, sc); c.rotate(-.06 * (1 - eoc(k))); c.translate(-540 - dx, -y);
    eqBars(c, x0 + barW / 2, y, 1.2); ART.txt(c, name, x0 + barW + 22 + nw / 2, y, { size: fs, stroke: fs * .19 });
    if (skullOn) { const k2 = seg(T, tc + .06, tc + .2), s2 = lerp(1.5, 1, eoc(k2)); if (k2 > 0) { c.save(); c.globalAlpha *= Math.min(1, k2 * 3); const sx = x0 + barW + 22 + nw + 22 + skW / 2;
      c.translate(sx + 40, y); c.scale(s2, s2); c.translate(-sx - 40, -y); skull(c, sx, y - 2, 96); miniFlag(c, p.b, sx + skW / 2 + 14, y, fh); c.restore(); } }
    c.restore();
  }

  // ================= balls =================
  const blinkAt = (T, s) => { const u = (T + 1.1 + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };   // +1.1: nobody blinks on frame 0
  const beatBump = T => pulse((((T - G0) % BEAT) + BEAT) % BEAT, .03, .09);   // a bump on every beat
  function base(id, x, T, seed, r = R) { const br = .016 * sin(T * 2.6 + seed * 1.9), bb = beatBump(T);
    return { id, x, y: GR, r, t: T, sx: 1 - br + .05 * bb, sy: 1 + br - .06 * bb, rot: 0, air: 0, look: [0, 0], brow: 'sly', lid: blinkAt(T, seed), wide: 0, mouth: 'pressP', inside: [], props: [], over: [] }; }
  const top = b => b.y - b.air - 2 * b.r * b.sy;
  const lookFlag = (b, deg) => { b.look = [cl((CARD.cx - b.x) / 400 + .25 * sin(deg * PI / 180), -1, 1), -.85]; };
  // the ball's flag = the card's drawing, turned and fitted the same way
  const ballFlag = (p, T) => (c, r) => { const f = FL[p.a], wA = 2.1 * r * f.W / f.H, hA = 2.1 * r, fb = FL[p.b], wB = 2.1 * r * fb.W / fb.H, k = turnK(p, T), [fx, fy] = fitScale(p, wA, hA, wB, 2.1 * r, k);
    c.save(); c.rotate(p.deg * k * PI / 180); c.scale(fx, fy); c.translate(-wA / 2, -hA / 2); c.scale(wA / f.W, hA / f.H); f.draw(c); c.restore(); };
  const plainFlag = code => (c, r) => { const f = FL[code], h = 2.1 * r, w = h * f.W / f.H; c.save(); c.translate(-w / 2, -h / 2); c.scale(w / f.W, h / f.H); f.draw(c); c.restore(); };

  function actors(c, n, T, dx) {
    const p = PAIRS[n], tc = TC(n), s = T - tc;   // s: time after the coincidence / hit
    const A = base(p.a.slice(0, 2).toUpperCase(), 540 + dx, T, n); A.flagDraw = ballFlag(p, T);
    const deg = p.deg * turnK(p, T);
    if (p.turn && T < tc) { lookFlag(A, deg); const turning = T >= p.turn[0]; A.air += 18 * sin(PI * cl((T - p.turn[0]) / p.D)); if (turning) { A.wide = .25; A.brow = 'up'; } }
    let B = null, extra = null;
    const hitSq = pulse(s, .03, .12); A.sx += .1 * hitSq; A.sy -= .1 * hitSq;
    ENDS[p.end](A, p, n, T, s, dx, o => { if (o.B) B = o.B; if (o.extra) extra = o.extra; });
    FUF.ball(c, A); if (A.after) A.after(c);
    if (B) { FUF.ball(c, B); if (B.label) { const a = B.label; c.save(); c.globalAlpha *= a; ART.txt(c, FL[p.b].name, Math.min(B.x, 800), top(B) - 46, { size: 54, stroke: 11 }); c.restore(); } }
    if (extra) extra(c);
  }

  const ENDS = {
    // 1 NETHERLANDS → FRANCE (hook): smug «revenge», leans back; FRANCE pops in from the right, shocked; the Netherlands steps aside and smirks at it
    revenge(A, p, n, T, s, dx, put) {
      const PK = gb(2) - .3, land = gb(2);   // France flies in, lands on Д2
      if (s < 0) A.mouth = 'pressP';
      else { const k1 = sm(s, 0, .18); Object.assign(A, { brow: 'angry', browK: .7, lid: .45, wide: 0, mouth: 'smugP' }); A.rot -= .1 * k1; A.look = [.2, 0]; }
      if (T >= PK) {
        const u = backO(seg(T, PK, land), 1.4), B = base('FR', lerp(1080 + 220, 835, u) + dx, T, 7, 190);
        B.flagDraw = plainFlag('france'); B.air += 150 * sin(PI * cl(seg(T, PK, land))); B.rot = .3 * (1 - cl(seg(T, PK, land)));
        const ld = pulse(T - land, .03, .12); B.sx += .14 * ld; B.sy -= .14 * ld;
        Object.assign(B, { brow: 'up', wide: 1, lid: 0, look: [-.9, -.1], mouth: T > land - .1 && T < land + .38 ? 'gaspP' : 'wavyP', dots: true });   // fix1: open mouth ≤ 0.5 s (p.10)
        if (T >= land) { B.x += 3 * sin(T * 80); }
        B.label = seg(T, land - .05, land + .15);
        const side = sm(T, PK, land + .1); A.x = lerp(540, 395, side) + dx;
        if (T >= land) { Object.assign(A, { brow: 'sly', browK: 1, lid: .4, mouth: 'hmP' }); A.look = [.9, 0]; A.rot -= .04 * sin((T - land) * 3); }
        put({ B });
      }
    },
    // 2 SWITZERLAND: sips cocoa from frame 0 of its pair; the flag turns 90° — nothing changes; it sips again, pleased (no flash)
    cocoa(A, p, n, T, s, dx) {
      const t0 = p.t0, sip = Math.max(sin(PI * seg(T, t0 + .05, t0 + .92)), sin(PI * seg(T, TC(n) + .22, TC(n) + 1.12)));
      const lift = sip;
      Object.assign(A, { brow: 'flat', lid: lerp(.55, .92, lift), wide: 0, mouth: lift > .35 ? 'puffP' : s < 0 ? 'hmP' : 'smileT' });
      if (s < 0 && T >= p.turn[0]) { A.brow = 'up'; A.lid = .5; lookFlag(A, p.deg * turnK(p, T)); A.wide = .1; }
      else A.look = [.15, lift > .3 ? .2 : -.1];
      if (s >= 0 && lift < .3) { A.happy = s > 1.3 ? 1 : 0; A.brow = 'sly'; }
      A.after = c => { const r = A.r, cx = A.x, cy = A.y - A.air - r * A.sy;
        mug(c, lerp(cx + 1.02 * r, cx + .5 * r, lift), lerp(cy + .2 * r, cy + .3 * r, lift), .42 * r, -.62 * lift, T, 1 - .6 * lift); };
    },
    // 3 HUNGARY → ITALY: a sly squint with the tongue at the side, then two happy hops on the beats
    sly(A, p, n, T, s, dx) {
      if (s < 0) { A.mouth = 'pressP'; return; }
      const k1 = sm(s, 0, .18); Object.assign(A, { brow: 'angry', browK: .5, lid: .62, mouth: 'sideTongueP' }); A.look = [.45, 0]; A.rot += .08 * k1;
      for (const b of [1, 2]) { const u = seg(s, b * BEAT - .36, b * BEAT); if (u > 0 && u < 1) { const h = sin(PI * u); A.air += 40 * h; A.sy += .06 * h; A.sx -= .04 * h; }
        const l = pulse(s - b * BEAT, .03, .1); A.sx += .12 * l; A.sy -= .12 * l; }
      if (s >= BEAT - .36) Object.assign(A, { happy: 1, brow: 'up', mouth: 'smileT', lid: 0 });
    },
    // 4 MONACO → POLAND (180°): cool in sunglasses; on the hit the glasses fall off — shock, then sad
    shades(A, p, n, T, s, dx) {
      const fall = s < 0 ? 0 : seg(s, 0, .42);
      if (s < 0) { Object.assign(A, { brow: 'sly', lid: .3, mouth: 'smugP' }); }
      else if (s < .45) { Object.assign(A, { brow: 'up', wide: 1, lid: 0, mouth: 'gaspP', dots: true }); A.look = [0, -.2]; A.x += 3 * sin(T * 80); }
      else if (s < 2 * BEAT) { Object.assign(A, { brow: 'up', wide: .7, lid: 0, mouth: 'wavyP' }); A.look = [0, -.5]; A.x += 2 * sin(T * 60); }
      else { const k = sm(s, 2 * BEAT, 2 * BEAT + .25); Object.assign(A, { brow: 'worried', browK: 1.2, wide: .2, lid: .2, mouth: 'flatP', fear: .5 * k }); A.look = [.1, .5]; A.sy -= .05 * k; A.sx += .03 * k; }
      if (fall < 1) A.over.push(shadesAt(fall));
    },
    // 5 CHAD = ROMANIA (finale): no turn — Romania flies in on Д1 of the pair, the background dims; two identical balls stare at each other,
    // tilt and blink in sync (a mirror); Chad sweats
    mirror(A, p, n, T, s, dx, put) {
      const land = p.hit, PK = land - .42, mv = sm(T, PK, land + .1), MT = mirrorTilt(T, land);
      A.x = lerp(540, 300, mv) + dx; A.r = lerp(R, 232, mv);
      if (T < PK) { Object.assign(A, { brow: 'sly', lid: .2, mouth: 'flatP' }); A.look = [0, -.7]; }
      else if (s < .38) { Object.assign(A, { brow: 'up', wide: 1, lid: 0, mouth: T > land - .1 ? 'ohP' : 'flatP' }); A.look = [.9, 0]; }   // fix1: ohP only 0.48 s (p.10)
      else { Object.assign(A, { brow: 'worried', browK: 1.1, wide: .35, lid: 0, mouth: 'wavyP', blinkSync: 1 }); A.look = [.9, 0]; A.rot += MT; A.lid = mirrorBlink(T, land); A.over.push(drops(sm(T, gb(19), gb(19) + .25), T)); }
      if (T >= PK) {
        const u = backO(seg(T, PK, land), 1.4), B = base('RO', lerp(1080 + 260, 780, u) + dx, T, 9, 232); B.flagDraw = plainFlag('romania');
        B.air += 200 * sin(PI * cl(seg(T, PK, land))); B.rot = .4 * (1 - cl(seg(T, PK, land)));
        const ld = pulse(T - land, .03, .12); B.sx += .14 * ld; B.sy -= .14 * ld;
        if (s < .45) Object.assign(B, { brow: 'up', wide: .5, lid: 0, look: [-.9, 0], mouth: 'hmP' });
        else { Object.assign(B, { brow: 'flat', wide: .35, lid: mirrorBlink(T, land), look: [-.9, 0], mouth: 'pressP' }); B.rot -= MT; }
        put({ B });
      }
    },
  };
  const mirrorTilt = (T, land) => .16 * sin(PI * seg(T, land + BEAT, land + 2 * BEAT)) - .16 * sin(PI * seg(T, land + 2.5 * BEAT, land + 3.5 * BEAT));
  const mirrorBlink = (T, land) => Math.max(0, ...[land + .75 * BEAT, land + 2 * BEAT + .1, land + 3.2 * BEAT, land + 4.3 * BEAT].map(a => 1 - abs(T - a) / .07));

  // ================= title «FLAG ROTATION» + a vector 🔄 =================
  function title(c, ks, punch) {   // fix1 (owner 17.12): Luckiest Guy ~110 px (d2/fonts_ofl, Apache 2.0), the top of the title at 5 % (96 px); the group fits x 60–940 (clear of the YouTube buttons)
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    const TXT = 'FLAG ROTATION', ST = 18, S = 46, GAP = 24; let size = 110; c.font = `${size}px "Luckiest Guy"`; let m = c.measureText(TXT);
    const tot = w => w + GAP + 2 * S + ST; if (tot(m.width) > 850) { size = size * (850 - GAP - 2 * S - ST) / m.width; c.font = `${size}px "Luckiest Guy"`; m = c.measureText(TXT); }
    const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent, x0 = 500 - tot(m.width) / 2 + ST / 2, base = 96 + ST / 2 + 2 + asc, mid = base - (asc - desc) / 2;
    // the beat punch scales the title about its TOP centre (the top stays at 5 %)
    const k = 1 + punch * .3; c.translate(500, 96); c.scale(k, k); c.translate(-500, -96);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.save(); c.fillStyle = 'rgba(0,10,40,.45)'; c.filter = 'blur(6px)'; c.fillText(TXT, x0 + 5, base + 10); c.restore();
    c.lineWidth = ST; c.strokeStyle = INK; c.strokeText(TXT, x0, base); c.fillStyle = '#FFFFFF'; c.fillText(TXT, x0, base);
    if (window.TL) TL.text(c, TXT, x0 - ST / 2, base - asc - ST / 2, x0 + m.width + ST / 2, base + desc + ST / 2);
    c.save(); c.translate(x0 + m.width + ST / 2 + GAP + S, Math.max(mid, 96 + S + 6));
    c.fillStyle = '#3B8CF0'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(-S, -S, 2 * S, 2 * S, 15); c.fill(); c.stroke();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.lineCap = 'round';
    for (const a of [0, PI]) { c.save(); c.rotate(a); c.beginPath(); c.arc(0, 0, 27, PI * 1.08, PI * 1.92); c.stroke();
      c.fillStyle = '#FFFFFF'; c.beginPath(); const ex = 27 * cos(PI * 1.92), ey = 27 * sin(PI * 1.92); c.moveTo(ex + 15, ey - 1); c.lineTo(ex - 7, ey - 14); c.lineTo(ex - 3, ey + 12); c.closePath(); c.fill(); c.restore(); }
    if (window.TL) TL.overlay(c, 'rotate_icon', -S, -S, S, S); c.restore();
    c.restore();
  }
  // ================= state, camera =================
  function stateAt(T) {
    let n = 4; for (let k = 0; k < 5; k++) if (T < PAIRS[k].t1) { n = k; break; }
    const p = PAIRS[n], L = p.t1 - p.t0, s = T - p.t0, o = { n, T, k: 0, next: null };
    if (s >= L - TRD) { o.k = sm(s, L - TRD, L); o.next = { n: (n + 1) % 5, T: n === 4 ? T - END : T }; }
    return o;
  }
  const FIN_P = [gb(19), gb(19) + 1.0];   // the finale's slow push (+6 %)
  function camAt(T) {
    const st = stateAt(T), n = st.n, tc = TC(n); let z = 1, C = [540, 960], punch = 0;
    if (n < 4) { punch = .05 * eoc(seg(T, tc, tc + .15)) * (1 - ease.io(seg(T, tc + .15, tc + .7))); z += punch; }
    else { const k = sm(T, FIN_P[0], FIN_P[1]); z += .06 * k; C = [540, lerp(960, 1330, k)]; }
    if (st.next) { const k = st.k; z = lerp(z, 1, k); C = [540, lerp(C[1], 960, k)]; }
    return { z, C, punch };
  }

  // ================= frame =================
  let GL = null;
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6); KS = ks;
    const st = stateAt(T), cam = camAt(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(cam.z);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.save(); c.translate(540, cam.C[1]); c.scale(cam.z, cam.z); c.translate(-540, -cam.C[1]);
    background(c, st.n, T, 1); if (st.next) background(c, st.next.n, T, st.k);
    // finale: the background dims a little as Romania lands (0.3 s)
    { const dim = st.n === 4 ? .18 * sm(T, PAIRS[4].hit - .05, PAIRS[4].hit + .25) * (1 - st.k) : 0; if (dim > 0) { c.fillStyle = `rgba(10,4,30,${dim})`; c.fillRect(-300, -300, 1680, 2520); } }
    const layer = (n, Tl, dx) => { card(c, n, Tl, dx); row(c, n, Tl, dx); actors(c, n, Tl, dx); };
    layer(st.n, T, -1080 * st.k); if (st.next) layer(st.next.n, st.next.T, 1080 * (1 - st.k));
    c.restore();
    // soft vignette
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .78 * 1080); g.addColorStop(.6, 'rgba(0,0,10,0)'); g.addColorStop(1, 'rgba(0,0,10,.2)');
    c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    title(c, ks, cam.punch);
    // the glitch flash on a real transformation (≤ 0.08 s): slices shifted, colour split, a white flash
    const p = PAIRS[st.n], gu = p.flash && !st.next ? (T - TC(st.n)) / .08 : -1;
    if (gu >= 0 && gu < 1) glitch(c, gu, st.n);
  }
  function glitch(c, u, n) {
    const W = c.canvas.width, H = c.canvas.height; if (!GL || GL.width !== W) { GL = mk(W, H); } const g = GL.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const a = 1 - u;
    for (let i = 0; i < 9; i++) { const y0 = Math.floor(hash(n * 19 + i * 7 + Math.floor(u * 4)) * H), h = Math.floor((.02 + .05 * hash(i * 3 + n)) * H), off = (hash(i * 11 + n * 5 + Math.floor(u * 4)) - .5) * .09 * W * a;
      c.drawImage(GL, 0, y0, W, h, off, y0, W, h); }
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .35 * a; c.drawImage(GL, .012 * W * a, 0); c.globalAlpha = .45 * a; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
    c.restore();
  }

  const tlMeta = () => {
    const scenes = [1, 2, 3, 4].map(n => +PAIRS[n].t0.toFixed(3)).concat([+FIN_P[0].toFixed(3)]), actions = [], effects = [];
    PAIRS.forEach((p, n) => {
      if (p.turn) actions.push({ start: +Math.max(0, p.turn[0]).toFixed(3), end: +p.turn[1].toFixed(3), name: `turn_${p.a}_${p.deg}` });
      if (p.turn) actions.push({ start: +p.turn[1].toFixed(3), end: +(p.turn[1] + .9).toFixed(3), name: `flag_${p.b}_stands` });
      effects.push({ start: +TC(n).toFixed(3), end: +(TC(n) + .15).toFixed(3), name: `hit_${n + 1}` });
      if (p.flash) effects.push({ start: +TC(n).toFixed(3), end: +(TC(n) + .08).toFixed(3), name: `glitch_${n + 1}` });
      effects.push({ start: +(p.t1 - TRD).toFixed(3), end: +p.t1.toFixed(3), name: `slide_${n + 1}` });
    });
    const a = (x, y, name) => actions.push({ start: +x.toFixed(3), end: +y.toFixed(3), name });
    a(gb(2) - .3, gb(2) + 1.0, 'france_pops_in'); a(PAIRS[1].t0 + .05, PAIRS[1].t0 + .92, 'swiss_sip_1'); a(TC(1) + .22, TC(1) + 1.12, 'swiss_sip_2');
    a(TC(2) + BEAT - .36, TC(2) + 2 * BEAT, 'hungary_hops'); a(TC(3), TC(3) + .9, 'shades_fall_shock'); a(PAIRS[4].hit - .42, PAIRS[4].hit + .45, 'romania_flies_in_lands');
    a(PAIRS[4].hit + BEAT, PAIRS[4].hit + 3.5 * BEAT, 'mirror_tilt'); a(FIN_P[0], FIN_P[1], 'camera_push_6pct');
    const mustSee = [0, 2, 3].map(n => ({ id: 'card', from: +(TC(n) + .02).toFixed(3), to: +(TC(n) + .8).toFixed(3), name: `flag ${FL[PAIRS[n].b].name}`, key: true }))
      .concat([{ id: 'mug', from: +(TC(1) + .25).toFixed(3), to: +(TC(1) + 1.0).toFixed(3), name: 'mug', key: true },
        { id: 'skull', from: +(TC(0) + .25).toFixed(3), to: +(PAIRS[0].t1 - TRD).toFixed(3), name: 'skull + mini flag' },
        { id: 'sweat_1', from: +(gb(19) + .5).toFixed(3), to: +(END - TRD).toFixed(3), name: 'Chad sweats' }]);
    return { end: +END.toFixed(4), cuts: [], scenes, firstEvent: G0, title: { present: true, required: true }, speech: [], actions, effects, mustSee };
  };
  return { draw, END, tlMeta, BEAT, G0, gb, PAIRS, FL, TC, turnK, stateAt, camAt, dims };
})();
