// tools/arena/race_london.js — «ГОНКА ЧЕРЕЗ МИР», stage 1 RAINY LONDON, drawn in code (no AI picture): a grey sky with light gaps and rays,
// parallax layers (far skyline 0.12 · Big Ben + Parliament 0.22 · terraced houses, red phone boxes, lamp posts, distant double-deckers 0.5),
// the wet road (3 lanes, reflections of the lamps and the cars), puddles with rain rings, Tower Bridge on the road layer (towers, high walkways,
// blue chains, two bascule leaves that rise), the Thames under / behind the bridge, slanted rain in 3 depths, splash crowns on the road.
// World: x along the track (px at zoom 1), y = screen y at zoom 1. Camera { x, y, z } = the world point at the screen centre.
//   RLON.back(c, cam, t, o)   sky → road (before the cars);  RLON.front(c, cam, t, o)  rain + the near kerb (after the cars)
//   o = { rain 0..1, leaf(t) → rad, clock: minutes past 3 (Big Ben's hands), bong 0..1 (the bell glow) }
//   RLON.LANES[k] = { y, s } (k 0 far · 1 mid · 2 near); RLON.groundAt(k, x, t, o) → { y, a } (the road surface incl. the bascules)
window.RLON = (() => {
  const INK = ART.INK, TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, cl = ART.cl, lerp = ART.lerp;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const ln = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
  const LANES = [{ y: 700, s: 1.15 }, { y: 845, s: 1.3 }, { y: 990, s: 1.45 }], KF = 650, KN = 1035;   // 14.12: cars ×1.45 (faces were too small)   // far kerb, near kerb
  // ---- Tower Bridge on the track: tower A at BX, tower B at BX + GAP; leaves hinge at the towers' inner faces and meet in the middle
  const BR = { X: RMODEL.BX, GAP: RMODEL.GAP, TW: RMODEL.TW };   // = race_model.js BX / GAP / TW
  const hingeL = () => BR.X + BR.TW / 2, hingeR = () => BR.X + BR.GAP - BR.TW / 2, LEAF = () => (hingeR() - hingeL()) / 2;
  function groundAt(k, x, t, o) {
    const y0 = LANES[k].y, a = o && o.leaf ? o.leaf(t) : 0;
    if (a > 0) { const L = LEAF(), hl = hingeL(), hr = hingeR();
      if (x >= hl && x <= hl + L * cos(a)) return { y: y0 - (x - hl) * Math.tan(a), a: -a, on: 'L' };
      if (x <= hr && x >= hr - L * cos(a)) return { y: y0 - (hr - x) * Math.tan(a), a: a, on: 'R' };
      if (x > hl + L * cos(a) && x < hr - L * cos(a)) return { y: y0 + 2000, a: 0, gap: true }; }
    return { y: y0, a: 0 }; }
  // screen mapping of a parallax layer: factor f (1 = the road), the layer's zoom follows the camera's partly
  const map = (cam, f) => { const z = 1 + (cam.z - 1) * (.35 + .65 * f); return { z, X: wx => 960 + (wx - cam.x * f) * z, Y: wy => 540 + (wy - cam.y) * z }; };

  // ================= the sky: grey-blue with lighter gaps, drifting clouds, sun rays through one gap
  function sky(c, cam, t, o) {
    const rain = o.rain || 0;
    c.fillStyle = grad(c, 0, 0, 0, 700, [[0, lerp3('#5E6F86', '#4A586C', rain)], [.55, lerp3('#93A3B8', '#77869A', rain)], [1, lerp3('#C9D2DC', '#A8B4C2', rain)]]); c.fillRect(0, 0, 1920, 1080);
    // the light gaps (bright, warm-white) that drift slowly
    const gx = 1250 - ((cam.x * .03 + t * 6) % 2600), G = [[gx, 170, 260], [gx + 1300, 120, 200], [gx + 2600, 170, 260]];
    for (const [x, y, R] of G) { c.fillStyle = rgrad(c, x, y, 10, R * 1.6, [[0, `rgba(255,250,228,${.75 - .35 * rain})`], [.45, `rgba(236,240,240,${.35 - .15 * rain})`], [1, 'rgba(230,235,240,0)']]); c.beginPath(); c.arc(x, y, R * 1.6, 0, TAU); c.fill();
      // rays fanning down from the gap
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = .35 + i * .16 + .03 * sin(t * .5 + i); c.fillStyle = `rgba(255,245,210,${(.06 - .03 * rain).toFixed(3)})`;
        c.beginPath(); c.moveTo(x - 20, y + 20); c.lineTo(x + cos(a + PI / 2) * 900 - 60, y + sin(a + PI / 2) * 900); c.lineTo(x + cos(a + PI / 2) * 900 + 60, y + sin(a + PI / 2) * 900); c.closePath(); c.fill(); } c.restore(); }
    // clouds: three bands of soft blobs, each its own drift
    for (const [k, yb, col, a, sp] of [[0, 90, '#6E7D92', .85, .04], [1, 210, '#7F8DA2', .7, .07], [2, 330, '#9AA7B8', .55, .1]]) {
      const off = (cam.x * sp + t * (8 + 6 * k)) % 900;
      for (let i = -1; i < 4; i++) { const x0 = i * 900 - off; c.fillStyle = hexA(lerp3(col, '#56616F', rain * .6), a);
        for (let j = 0; j < 7; j++) { const x = x0 + j * 140 + 60 * hash(j + k * 9), y = yb + 30 * sin(j * 1.7 + k), R = 70 + 50 * hash(j * 3 + k); c.beginPath(); c.ellipse(x, y, R * 1.6, R * .7, 0, 0, TAU); c.fill(); } } } }
  const lerp3 = (a, b, u) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), m = s => Math.round(lerp(A >> s & 255, B >> s & 255, cl(u))); return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`; };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  // ================= far skyline (0.12): blue-grey silhouettes — a dome, a glass spike, a pickle tower, the big wheel, blocks; a repeating strip of 2400
  function skyline(c, cam, t, o) {
    const M = map(cam, .12), base = 560, col = lerp3('#7D8BA0', '#6C798D', o.rain || 0), W = 2400;
    const start = Math.floor((cam.x * .12 - 1400 / M.z) / W) - 1;
    for (let k = start; k < start + 4; k++) { const ox = k * W;
      c.fillStyle = col; c.strokeStyle = hexA('#3C4658', .5); c.lineWidth = 2;
      for (let i = 0; i < 16; i++) { const x = ox + i * 150 + 40 * hash(i + 3), h = 60 + 120 * hash(i * 1.9), w = 70 + 40 * hash(i * 2.7); const X = M.X(x), Y = M.Y(base - h); c.fillRect(X, Y, w * M.z, (h + 40) * M.z); }
      // the dome (cathedral)
      { const x = ox + 520, X = M.X(x), Yb = M.Y(base - 150); c.beginPath(); c.ellipse(X, Yb, 90 * M.z, 80 * M.z, 0, PI, 0); c.fill(); c.fillRect(X - 110 * M.z, Yb, 220 * M.z, 190 * M.z); c.fillRect(X - 8 * M.z, Yb - 120 * M.z, 16 * M.z, 50 * M.z); c.beginPath(); c.arc(X, Yb - 124 * M.z, 10 * M.z, 0, TAU); c.fill(); }
      // the glass spike
      { const x = ox + 1100, X = M.X(x); c.fillStyle = lerp3('#8E9DB2', '#7A889C', o.rain || 0); c.beginPath(); c.moveTo(X - 70 * M.z, M.Y(base + 20)); c.lineTo(X - 6 * M.z, M.Y(base - 470)); c.lineTo(X + 10 * M.z, M.Y(base - 440)); c.lineTo(X + 70 * M.z, M.Y(base + 20)); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.moveTo(X - 40 * M.z, M.Y(base)); c.lineTo(X - 4 * M.z, M.Y(base - 440)); c.lineTo(X + 2 * M.z, M.Y(base - 430)); c.lineTo(X - 20 * M.z, M.Y(base)); c.closePath(); c.fill(); c.fillStyle = col; }
      // the pickle
      { const x = ox + 1500, X = M.X(x); c.beginPath(); c.moveTo(X - 46 * M.z, M.Y(base + 20)); c.bezierCurveTo(X - 70 * M.z, M.Y(base - 160), X - 40 * M.z, M.Y(base - 300), X, M.Y(base - 320)); c.bezierCurveTo(X + 40 * M.z, M.Y(base - 300), X + 70 * M.z, M.Y(base - 160), X + 46 * M.z, M.Y(base + 20)); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(40,50,70,.25)'; for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo(X - 50 * M.z, M.Y(base - j * 45)); c.quadraticCurveTo(X, M.Y(base - j * 45 - 30), X + 50 * M.z, M.Y(base - j * 45 - 60)); c.stroke(); } }
      // the big wheel (turning slowly)
      { const x = ox + 1950, X = M.X(x), Y = M.Y(base - 190), R = 170 * M.z; c.strokeStyle = col; c.lineWidth = 6 * M.z; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.stroke(); c.lineWidth = 2 * M.z;
        for (let j = 0; j < 16; j++) { const a = j / 16 * TAU + t * .05; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + cos(a) * R, Y + sin(a) * R); c.stroke(); c.fillStyle = col; c.beginPath(); c.ellipse(X + cos(a) * R, Y + sin(a) * R, 9 * M.z, 7 * M.z, 0, 0, TAU); c.fill(); }
        c.lineWidth = 8 * M.z; c.beginPath(); c.moveTo(X - 60 * M.z, M.Y(base + 20)); c.lineTo(X, Y); c.lineTo(X + 60 * M.z, M.Y(base + 20)); c.stroke(); }
    }
    // the haze over the skyline
    c.fillStyle = grad(c, 0, 380, 0, 640, [[0, 'rgba(200,210,222,0)'], [1, `rgba(200,210,222,${.35 + .2 * (o.rain || 0)})`]]); c.fillRect(0, 380, 1920, 300); }

  // ================= Big Ben + a piece of Parliament (0.22): detailed, the clock faces lit; at world x BB (layer coords)
  const BB = 6100;   // 14.12: between the bridge towers on the tea shot
  function bigBen(c, cam, t, o) {
    const M = map(cam, .22), X = M.X(BB), z = M.z; if (X < -500 || X > 2500) return;
    const Y = M.Y, base = 780;
    c.save(); c.translate(X, 0);
    const stone = (y0, y1) => grad(c, -60 * z, 0, 60 * z, 0, [[0, '#E2CC94'], [.5, '#C8A866'], [1, '#97773E']]);
    // Parliament wing to the right (lower, with pinnacles + windows)
    c.fillStyle = grad(c, 0, Y(base - 180), 0, Y(base), [[0, '#CDB27A'], [1, '#9C7E48']]); c.fillRect(40 * z, Y(base - 170), 620 * z, 200 * z); ln(c, 2.5 * z); c.strokeRect(40 * z, Y(base - 170), 620 * z, 200 * z);
    for (let i = 0; i < 12; i++) { const x = (60 + i * 50) * z; c.fillStyle = '#3B3A4A'; c.beginPath(); c.roundRect(x, Y(base - 150), 18 * z, 46 * z, [9 * z, 9 * z, 0, 0]); c.fill(); c.fillStyle = 'rgba(255,214,120,.8)'; if (hash(i) > .5) { c.beginPath(); c.roundRect(x + 3 * z, Y(base - 145), 12 * z, 38 * z, [6 * z, 6 * z, 0, 0]); c.fill(); }
      c.fillStyle = '#B9985C'; c.beginPath(); c.moveTo(x - 8 * z, Y(base - 170)); c.lineTo(x + 9 * z, Y(base - 205)); c.lineTo(x + 26 * z, Y(base - 170)); c.closePath(); c.fill(); ln(c, 1.5 * z); c.stroke(); }
    // the tower: shaft, the clock stage, the belfry, the spire
    const sh = new Path2D(); sh.rect(-50 * z, Y(base - 470), 100 * z, 500 * z); c.fillStyle = stone(); c.fill(sh); ln(c, 3 * z); c.stroke(sh);
    c.strokeStyle = 'rgba(80,60,30,.45)'; c.lineWidth = 2 * z; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo((-30 + i * 20) * z, Y(base - 460)); c.lineTo((-30 + i * 20) * z, Y(base + 20)); c.stroke(); }
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-50 * z, Y(base - 40 - i * 48)); c.lineTo(50 * z, Y(base - 40 - i * 48)); c.stroke(); }
    const cs = new Path2D(); cs.rect(-62 * z, Y(base - 600), 124 * z, 130 * z); c.fillStyle = stone(); c.fill(cs); ln(c, 3 * z); c.stroke(cs);
    // the clock face (lit warm when the bell rings), the hands at clock minutes past 3
    const cy = Y(base - 535), R = 48 * z, glow = o.bong || 0;
    if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 0, cy, R * .5, R * 3.2, [[0, `rgba(255,230,150,${.6 * glow})`], [1, 'rgba(255,230,150,0)']]); c.beginPath(); c.arc(0, cy, R * 3.2, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#3A2A12'; c.beginPath(); c.arc(0, cy, R * 1.12, 0, TAU); c.fill(); c.fillStyle = rgrad(c, -R * .3, cy - R * .3, 2, R, [[0, '#FFFBEA'], [1, '#F2DFA8']]); c.beginPath(); c.arc(0, cy, R, 0, TAU); c.fill(); ln(c, 2.5 * z); c.stroke();
    c.fillStyle = '#2A2010'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.arc(sin(a) * R * .82, cy - cos(a) * R * .82, (i % 3 ? 2.2 : 3.6) * z, 0, TAU); c.fill(); }
    const mins = o.clock ?? 58, ah = (3 + mins / 60) / 12 * TAU, am = mins / 60 * TAU;
    ln(c, 5 * z, '#1A140A'); c.beginPath(); c.moveTo(0, cy); c.lineTo(sin(ah) * R * .5, cy - cos(ah) * R * .5); c.stroke(); ln(c, 3.5 * z, '#1A140A'); c.beginPath(); c.moveTo(0, cy); c.lineTo(sin(am) * R * .8, cy - cos(am) * R * .8); c.stroke();
    c.fillStyle = '#1A140A'; c.beginPath(); c.arc(0, cy, 4 * z, 0, TAU); c.fill();
    // belfry with arches, then the green-grey spire with gold pinnacles
    const bf = new Path2D(); bf.rect(-54 * z, Y(base - 680), 108 * z, 80 * z); c.fillStyle = stone(); c.fill(bf); ln(c, 3 * z); c.stroke(bf);
    c.fillStyle = '#3B3A4A'; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect((-44 + i * 24) * z, Y(base - 668), 16 * z, 56 * z, [8 * z, 8 * z, 0, 0]); c.fill(); }
    const sp = new Path2D(); sp.moveTo(-58 * z, Y(base - 680)); sp.lineTo(-30 * z, Y(base - 760)); sp.lineTo(0, Y(base - 860)); sp.lineTo(30 * z, Y(base - 760)); sp.lineTo(58 * z, Y(base - 680)); sp.closePath();
    c.fillStyle = grad(c, -50 * z, 0, 50 * z, 0, [[0, '#7E9484'], [.5, '#5F7465'], [1, '#3E4E43']]); c.fill(sp); ln(c, 3 * z); c.stroke(sp);
    c.fillStyle = '#E8C04A'; for (const [x, y] of [[-58, -680], [58, -680], [-30, -760], [30, -760], [0, -860]]) { c.beginPath(); c.moveTo((x - 4) * z, Y(base + y)); c.lineTo(x * z, Y(base + y - 26)); c.lineTo((x + 4) * z, Y(base + y)); c.closePath(); c.fill(); }
    c.restore(); }

  // ================= terraced houses (0.5): brick fronts, white sash windows (some lit), coloured doors, chimneys; phone boxes; lamp posts; distant buses
  const HW = 230;   // one house front
  const BRICK = ['#9C4A32', '#8B3F2C', '#A85A3C', '#7E4A3A', '#B66B48', '#9A5A44'], DOOR = ['#1E3F8A', '#C21E2A', '#1F7A44', '#141220', '#E0A21A', '#6A2A7A'];
  function houses(c, cam, t, o) {
    const M = map(cam, .5), z = M.z, base = KF - 18, wet = o.rain || 0;
    const i0 = Math.floor((cam.x * .5 - 1100 / z) / HW) - 1, i1 = i0 + Math.ceil(2300 / z / HW) + 2;
    for (let i = i0; i <= i1; i++) {
      const x = i * HW, X = M.X(x), h = 300 + 60 * hash(i * 1.3), w = HW * z, top = M.Y(base - h), bot = M.Y(base);
      c.fillStyle = grad(c, 0, top, 0, bot, [[0, BRICK[(i % 6 + 6) % 6]], [1, lerp3(BRICK[(i % 6 + 6) % 6], '#3A2420', .45)]]); c.fillRect(X, top, w + 1, bot - top);
      c.strokeStyle = 'rgba(40,20,15,.18)'; c.lineWidth = 1; for (let y = top + 8 * z; y < bot; y += 12 * z) { c.beginPath(); c.moveTo(X, y); c.lineTo(X + w, y); c.stroke(); }
      // cornice + chimneys with pots, a little smoke
      c.fillStyle = '#E8E2D4'; c.fillRect(X - 4 * z, top - 10 * z, w + 8 * z, 12 * z); ln(c, 2 * z); c.strokeRect(X - 4 * z, top - 10 * z, w + 8 * z, 12 * z);
      for (const cx of [.22, .78]) { const CX = X + cx * w; c.fillStyle = '#7A3A28'; c.fillRect(CX - 14 * z, top - 46 * z, 28 * z, 36 * z); ln(c, 2 * z); c.strokeRect(CX - 14 * z, top - 46 * z, 28 * z, 36 * z);
        c.fillStyle = '#C46A3A'; for (const dx of [-7, 7]) { c.fillRect(CX + (dx - 4) * z, top - 58 * z, 8 * z, 12 * z); } }
      // windows: 3 floors × 3, white sash frames, glass dark-blue or lit warm
      for (let f = 0; f < 3; f++) for (let j = 0; j < 3; j++) { if (f === 0 && j === 1) continue; const wx = X + (24 + j * 66) * z, wy = top + (34 + f * 86) * z, ww = 40 * z, wh = 58 * z, lit = hash(i * 7 + f * 3 + j) > .62;
        c.fillStyle = '#F2EEE4'; c.fillRect(wx - 5 * z, wy - 5 * z, ww + 10 * z, wh + 10 * z); c.fillStyle = lit ? grad(c, 0, wy, 0, wy + wh, [[0, '#FFE6A0'], [1, '#FFB648']]) : grad(c, 0, wy, 0, wy + wh, [[0, '#4C6A8C'], [1, '#22344C']]); c.fillRect(wx, wy, ww, wh);
        if (lit) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, wx + ww / 2, wy + wh / 2, 4, 60 * z, [[0, 'rgba(255,200,110,.25)'], [1, 'rgba(255,200,110,0)']]); c.fillRect(wx - 50 * z, wy - 50 * z, ww + 100 * z, wh + 100 * z); c.restore(); }
        c.strokeStyle = '#F2EEE4'; c.lineWidth = 3 * z; c.beginPath(); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke();
        ln(c, 1.5 * z); c.strokeRect(wx - 5 * z, wy - 5 * z, ww + 10 * z, wh + 10 * z); }
      // the door with a fanlight and steps
      { const dx = X + (90 + 0) * z, dy = bot - 92 * z; c.fillStyle = '#F2EEE4'; c.beginPath(); c.roundRect(dx - 6 * z, dy - 18 * z, 62 * z, 110 * z, [30 * z, 30 * z, 0, 0]); c.fill(); c.fillStyle = DOOR[(i % 6 + 6) % 6]; c.fillRect(dx, dy, 50 * z, 92 * z);
        c.fillStyle = 'rgba(255,220,140,.8)'; c.beginPath(); c.arc(dx + 25 * z, dy, 22 * z, PI, 0); c.fill(); ln(c, 2 * z); c.strokeRect(dx, dy, 50 * z, 92 * z); c.fillStyle = '#E8C04A'; c.beginPath(); c.arc(dx + 40 * z, dy + 48 * z, 3 * z, 0, TAU); c.fill(); }
      ln(c, 2 * z, 'rgba(20,10,10,.5)'); c.beginPath(); c.moveTo(X, top); c.lineTo(X, bot); c.stroke();
      // wet gloss on the fronts in the rain
      if (wet > 0) { c.fillStyle = `rgba(160,190,230,${.08 * wet})`; c.fillRect(X, top, w, bot - top); }
      // every 3rd house: a red phone box in front; every 2nd: a lamp post (lit, glow)
      if (((i % 3) + 3) % 3 === 1) phoneBox(c, X + 170 * z, bot + 14 * z, z);
      if (((i % 2) + 2) % 2 === 0) lampPost(c, X + 30 * z, bot + 16 * z, z, t);
    }
    // the far pavement strip in front of the houses
    c.fillStyle = grad(c, 0, M.Y(base), 0, KF + 4, [[0, '#7E848E'], [1, '#5E646E']]); c.fillRect(0, M.Y(base), 1920, KF + 4 - M.Y(base));
    // distant double-deckers on the houses' street (their own speed, both directions)
    for (let k = 0; k < 3; k++) { const L = 7000, bx = ((k * 2300 + t * (k === 1 ? -160 : 120)) % L + L) % L + Math.floor(cam.x * .5 / L) * L; for (const off of [-L, 0, L]) { const X = M.X(bx + off); if (X > -200 && X < 2120) bus(c, X, M.Y(base) + 6 * z, .5 * z, k === 1 ? -1 : 1, t); } } }
  function phoneBox(c, X, Y, z) { const w = 42 * z, h = 110 * z; c.fillStyle = grad(c, X, 0, X + w, 0, [[0, '#E8303A'], [1, '#A5121C']]); c.beginPath(); c.roundRect(X, Y - h, w, h, [8 * z, 8 * z, 2 * z, 2 * z]); c.fill(); ln(c, 2.5 * z); c.stroke();
    c.fillStyle = '#FFF2C0'; c.fillRect(X + 6 * z, Y - h + 10 * z, w - 12 * z, 9 * z); for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { c.fillStyle = 'rgba(255,230,160,.85)'; c.fillRect(X + (7 + q * 15) * z, Y - h + (26 + r * 18) * z, 12 * z, 14 * z); }
    c.fillStyle = '#C21E2A'; c.beginPath(); c.roundRect(X - 3 * z, Y - h - 6 * z, w + 6 * z, 10 * z, 5 * z); c.fill(); ln(c, 2 * z); c.stroke(); }
  function lampPost(c, X, Y, z, t) { ln(c, 6 * z, '#1C1E28'); c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y - 190 * z); c.quadraticCurveTo(X, Y - 210 * z, X + 22 * z, Y - 210 * z); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, X + 26 * z, Y - 196 * z, 2, 90 * z, [[0, 'rgba(255,220,140,.75)'], [.4, 'rgba(255,200,110,.22)'], [1, 'rgba(255,200,110,0)']]); c.beginPath(); c.arc(X + 26 * z, Y - 196 * z, 90 * z, 0, TAU); c.fill(); c.restore();
    c.fillStyle = '#FFE7A8'; c.beginPath(); c.moveTo(X + 14 * z, Y - 204 * z); c.lineTo(X + 38 * z, Y - 204 * z); c.lineTo(X + 32 * z, Y - 188 * z); c.lineTo(X + 20 * z, Y - 188 * z); c.closePath(); c.fill(); ln(c, 2 * z); c.stroke(); }
  // a small red double-decker (background traffic): side view, dir ±1
  function bus(c, X, Y, s, dir, t) { c.save(); c.translate(X, Y); c.scale(s * dir, s);
    c.fillStyle = grad(c, 0, -200, 0, 0, [[0, '#E2323A'], [1, '#A0141C']]); c.beginPath(); c.roundRect(-160, -200, 320, 186, 14); c.fill(); ln(c, 5); c.stroke();
    c.fillStyle = '#F5E6C0'; c.fillRect(-160, -112, 320, 10); for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { c.fillStyle = (i + f) % 3 ? '#2E4A6C' : '#FFD884'; c.fillRect(-148 + i * 50, -186 + f * 90, 40, 52); }
    for (const x of [-100, 104]) { c.fillStyle = '#1C1B22'; c.beginPath(); c.arc(x, -14, 26, 0, TAU); c.fill(); c.fillStyle = '#9AA0AC'; c.beginPath(); c.arc(x, -14, 11, 0, TAU); c.fill(); }
    c.restore(); }

  // ================= the road layer (1.0): far pavement edge, the road (wet), lane dashes, puddles, the river around the bridge, the bridge
  const RIVER = () => [BR.X - 700, BR.X + BR.GAP + 700];
  const inRiver = (wx, f = 1) => { const [a, b] = RIVER(); return wx > a - 300 && wx < b + 300; };
  // puddles: [x, lane, w] fixed on the road (lane 1 «MX puddle» first), more random ones
  const MXP = window.RMODEL ? RMODEL.xOf('MX', RMODEL.T.SPLASH) + 140 : 12760;   // Mexico's front wheel hits this puddle at T.SPLASH
  const PUD = [[MXP, 1, 240]]; for (let i = 0; i < 40; i++) { const x = 1700 + i * 820 + 300 * hash(i * 4.1); if (Math.abs(x - MXP) > 600 &&!(x > BR.X - 900 && x < BR.X + BR.GAP + 900)) PUD.push([x, i % 3, 110 + 90 * hash(i)]); }
  function road(c, cam, t, o) {
    const M = map(cam, 1), z = M.z, X = M.X, Y = M.Y, rain = o.rain || 0, a = o.leaf ? o.leaf(t) : 0;
    const vx0 = cam.x - 980 / z, vx1 = cam.x + 980 / z;
    // the river band behind the far kerb near the bridge (the far bank's houses stay behind it) + the water under the deck to the bottom
    const [ra, rb] = RIVER();
    if (vx1 > ra && vx0 < rb) { const x0 = Math.max(X(ra), -10), x1 = Math.min(X(rb), 1930);
      c.fillStyle = grad(c, 0, Y(560), 0, Y(KF), [[0, '#5D7488'], [1, '#3E5468']]); c.fillRect(x0, Y(570), x1 - x0, Y(KF) - Y(570));
      c.strokeStyle = 'rgba(220,235,245,.25)'; c.lineWidth = 2 * z; for (let i = 0; i < 30; i++) { const wx = ra + ((i * 97 + t * 25) % (rb - ra)), wy = 590 + (i * 37) % 95; c.beginPath(); c.moveTo(X(wx), Y(wy)); c.lineTo(X(wx + 40), Y(wy)); c.stroke(); }
      // the river embankment walls at both ends
      for (const [wx, s] of [[ra, 1], [rb, -1]]) { c.fillStyle = '#8E8A80'; c.fillRect(X(wx) - (s > 0 ? 40 * z : 0), Y(560), 40 * z, Y(KF) - Y(560)); } }
    // the far kerb + pavement edge, then the asphalt (dark, wet), the lane dashes
    c.fillStyle = '#9EA4AC'; c.fillRect(0, Y(KF - 8), 1920, 10 * z); c.fillStyle = '#5A5F68'; c.fillRect(0, Y(KF + 2), 1920, 6 * z);
    c.fillStyle = grad(c, 0, Y(KF + 8), 0, Y(KN), [[0, lerp3('#4A4E58', '#3A3E48', rain)], [1, lerp3('#3A3D46', '#2A2D36', rain)]]); c.fillRect(0, Y(KF + 8), 1920, Y(KN) - Y(KF + 8));
    // asphalt grain
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 120; i++) { const wx = Math.floor(vx0 / 40) * 40 + i * 37 % (vx1 - vx0 + 80), wy = KF + 20 + (i * 53) % (KN - KF - 30); c.fillRect(X(wx), Y(wy), 3 * z, 2 * z); }
    for (const yl of [(LANES[0].y + LANES[1].y) / 2 + 6, (LANES[1].y + LANES[2].y) / 2 + 6]) { c.fillStyle = 'rgba(240,240,230,.75)'; const s0 = Math.floor(vx0 / 160) * 160; for (let wx = s0; wx < vx1 + 160; wx += 160) { if (bridgeGap(wx, a)) continue; c.fillRect(X(wx), Y(yl) - 3 * z, 80 * z, 6 * z); } }
    // wet reflections: lamp glows smeared vertically on the asphalt + the sky gap's brightness
    if (rain > 0) { const L0 = Math.floor((cam.x * .5 - 1100 / z) / HW) - 1; for (let i = L0; i < L0 + 14; i++) { if (((i % 2) + 2) % 2) continue; const lx = map(cam, .5).X(i * HW + 30 + 26) ; if (lx < -100 || lx > 2020) continue;
      c.fillStyle = grad(c, 0, Y(KF + 10), 0, Y(KN - 20), [[0, `rgba(255,214,130,${.28 * rain})`], [1, 'rgba(255,214,130,0)']]); c.fillRect(lx - 14 * z, Y(KF + 10), 28 * z, Y(KN - 20) - Y(KF + 10)); } }
    // puddles: dark mirror with the sky's light + ripple rings when raining
    for (const [px, k, w] of PUD) { if (px < vx0 - 300 || px > vx1 + 300) continue; puddle(c, X(px), Y(LANES[k].y + 10), w * z * LANES[k].s, z * LANES[k].s, t, rain, px); }
    bridge(c, cam, t, o, a);
    // the near kerb top + the pavement strip at the bottom (drawn in front() too: its top edge over the wheels' shadows)
  }
  const bridgeGap = (wx, a) => a > 0 && wx > hingeL() && wx < hingeR();
  function puddle(c, X, Y, w, z, t, rain, seed) {
    c.save(); c.beginPath(); c.ellipse(X, Y, w / 2, w * .09, 0, 0, TAU); c.clip();
    c.fillStyle = grad(c, 0, Y - w * .09, 0, Y + w * .09, [[0, '#9FB2C8'], [1, '#3C4A5E']]); c.fillRect(X - w / 2, Y - w * .1, w, w * .2);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(X - w * .3, Y - w * .03, w * .35, 2 * z);
    if (rain > 0) { c.strokeStyle = `rgba(235,245,255,${.7 * rain})`; c.lineWidth = 1.6 * z; for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + hash(i + seed) ) % 1, rx = X + (hash(i * 3 + seed) - .5) * w * .8, ry = Y + (hash(i * 5 + seed) - .5) * w * .1;
      c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(rx, ry, ph * 22 * z, ph * 5 * z, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    c.restore(); ln(c, 2 * z, 'rgba(20,24,34,.6)'); c.beginPath(); c.ellipse(X, Y, w / 2, w * .09, 0, 0, TAU); c.stroke(); }

  // ================= Tower Bridge (road layer): towers behind the lanes, the high walkways, the chains, the bascules (rising), the gap with water
  function bridge(c, cam, t, o, a) {
    const M = map(cam, 1), z = M.z, X = M.X, Y = M.Y; const A = BR.X, B = BR.X + BR.GAP, vx0 = cam.x - 1100 / z, vx1 = cam.x + 1100 / z;
    if (vx1 < A - 900 || vx0 > B + 900) return;
    // chains from the far shore up to the towers' tops and back down (blue, with hangers)
    const top = 140, walk = 230;
    for (const [x0, x1] of [[A - 760, A - 40], [B + 760, B + 40]]) { ln(c, 9 * z, '#1F5AA6'); c.beginPath(); c.moveTo(X(x0), Y(KF - 40)); c.quadraticCurveTo(X((x0 + x1) / 2), Y(KF - 60), X(x1), Y(walk + 60)); c.stroke();
      ln(c, 3 * z, '#2A6DC0'); for (let i = 1; i < 9; i++) { const u = i / 9, cx = lerp(x0, x1, u), cy = (1 - u) * (1 - u) * (KF - 40) + 2 * u * (1 - u) * (KF - 60) + u * u * (walk + 60); c.beginPath(); c.moveTo(X(cx), Y(cy)); c.lineTo(X(cx), Y(KF - 10)); c.stroke(); } }
    // the high-level walkways between the towers (two lattice girders, light blue)
    for (const yy of [walk, walk + 46]) { c.fillStyle = '#9CC6E8'; c.fillRect(X(A), Y(yy), (B - A) * z, 26 * z); ln(c, 3 * z); c.strokeRect(X(A), Y(yy), (B - A) * z, 26 * z);
      ln(c, 2.5 * z, '#2A5C8A'); for (let x = A; x < B; x += 26) { c.beginPath(); c.moveTo(X(x), Y(yy)); c.lineTo(X(x + 13), Y(yy + 26)); c.lineTo(X(x + 26), Y(yy)); c.stroke(); } }
    // the towers: stone, Gothic, a big arch over the road, turrets with pinnacles, slate roofs
    for (const tx of [A, B]) { const L = X(tx - BR.TW / 2 - 30), R = X(tx + BR.TW / 2 + 30), w = R - L;
      const P = new Path2D(); P.rect(L, Y(top), w, Y(KF + 10) - Y(top)); c.fillStyle = grad(c, L, 0, R, 0, [[0, '#E6DCC4'], [.5, '#CFC2A2'], [1, '#9D9074']]); c.fill(P);
      c.strokeStyle = 'rgba(90,80,60,.35)'; c.lineWidth = 1.5 * z; for (let y = top + 20; y < KF; y += 22) { c.beginPath(); c.moveTo(L, Y(y)); c.lineTo(R, Y(y)); c.stroke(); }
      ln(c, 3.5 * z); c.stroke(P);
      // the arch the road passes under (dark), windows, a band
      c.fillStyle = '#2E2A30'; c.beginPath(); c.moveTo(L + w * .18, Y(KF + 10)); c.lineTo(L + w * .18, Y(KF - 170)); c.quadraticCurveTo(L + w / 2, Y(KF - 260), L + w * .82, Y(KF - 170)); c.lineTo(L + w * .82, Y(KF + 10)); c.closePath(); c.fill(); ln(c, 3 * z); c.stroke();
      for (const fy of [top + 60, top + 170, top + 290]) for (const fx of [.3, .7]) { c.fillStyle = '#3B3A4A'; c.beginPath(); c.roundRect(L + w * fx - 10 * z, Y(fy), 20 * z, 52 * z, [10 * z, 10 * z, 0, 0]); c.fill(); c.fillStyle = 'rgba(255,214,120,.7)'; c.beginPath(); c.roundRect(L + w * fx - 6 * z, Y(fy + 6), 12 * z, 42 * z, [6 * z, 6 * z, 0, 0]); c.fill(); }
      c.fillStyle = '#B7A884'; c.fillRect(L - 6 * z, Y(top + 120), w + 12 * z, 12 * z);
      // the turrets + roofs
      for (const [fx, fw] of [[0, .24], [.76, .24]]) { const tl = L + w * fx, tw = w * fw; c.fillStyle = '#D9CDB0'; c.fillRect(tl, Y(top - 70), tw, 72 * z); ln(c, 2.5 * z); c.strokeRect(tl, Y(top - 70), tw, 72 * z);
        c.fillStyle = '#5E6A78'; c.beginPath(); c.moveTo(tl - 4 * z, Y(top - 70)); c.lineTo(tl + tw / 2, Y(top - 150)); c.lineTo(tl + tw + 4 * z, Y(top - 70)); c.closePath(); c.fill(); ln(c, 2.5 * z); c.stroke();
        c.fillStyle = '#E8C04A'; c.beginPath(); c.arc(tl + tw / 2, Y(top - 154), 5 * z, 0, TAU); c.fill(); }
      c.fillStyle = '#5E6A78'; c.beginPath(); c.moveTo(L + w * .22, Y(top)); c.lineTo(L + w / 2, Y(top - 120)); c.lineTo(L + w * .78, Y(top)); c.closePath(); c.fill(); ln(c, 3 * z); c.stroke();
      c.fillStyle = '#E8C04A'; c.beginPath(); c.arc(L + w / 2, Y(top - 124), 6 * z, 0, TAU); c.fill(); }
    // fix1 14.12 (owner): the Thames under the whole river span (below the deck's near edge, to the bottom) and in the gap when the leaves are up;
    // stone piers under the towers; the deck's near side = a blue-grey riveted truss girder (fixed approach spans + each leaf, rising with it);
    // the leaf: road on top, the girder under it, the tip face yellow-black. The leaf's rise (o.leaf) is untouched.
    const hl = hingeL(), hr = hingeR(), Lf = LEAF(), [ra, rb] = RIVER(), rain = o.rain || 0, TH = 92, BOT = 1500;
    const xr0 = Math.max(X(ra), -10), xr1 = Math.min(X(rb), 1930);
    const refl = []; for (const tx of [A, B]) for (const k of [-1, 1]) refl.push(X(tx + k * (BR.TW / 2 + 52)));
    for (const wx of [ra + 160, ra + 420, rb - 160, rb - 420]) refl.push(X(wx));
    if (xr1 > xr0) water(c, xr0, xr1, Y(KN + 4), Y(BOT), t, rain, z, refl);
    if (a > 0) water(c, X(hl), X(hr), Y(KF + 6), Y(KN + 4), t, rain, z, []);
    // the fixed approach spans: girder under the deck's near edge from the embankment to the towers
    for (const [g0, g1] of [[ra, A - BR.TW / 2 - 30], [B + BR.TW / 2 + 30, rb]]) girder(c, [X(g0), Y(KN)], [X(g1), Y(KN)], [0, TH * z], z, 0);
    // the piers under the towers (stone, standing in the water, a lighter cutwater line)
    for (const tx of [A, B]) { const L = X(tx - BR.TW / 2 - 30), R = X(tx + BR.TW / 2 + 30);
      c.fillStyle = grad(c, L, 0, R, 0, [[0, '#C9BEA2'], [.5, '#B3A685'], [1, '#857A60']]); c.fillRect(L, Y(KN - 2), R - L, Y(BOT) - Y(KN - 2));
      c.strokeStyle = 'rgba(80,70,50,.35)'; c.lineWidth = 1.5 * z; for (let y = KN + 20; y < BOT; y += 24) { c.beginPath(); c.moveTo(L, Y(y)); c.lineTo(R, Y(y)); c.stroke(); }
      ln(c, 3.5 * z); c.strokeRect(L, Y(KN - 2), R - L, Y(BOT) - Y(KN - 2));
      c.fillStyle = 'rgba(230,240,250,.35)'; c.fillRect(L - 6 * z, Y(KN + 200), R - L + 12 * z, 4 * z); }
    // the two leaves (a = 0: a flat road with the seam in the middle)
    for (const side of [1, -1]) leaf(c, M, side > 0 ? hl : hr, side, a, Lf, TH);
    if (!(a > 0)) { ln(c, 2 * z, 'rgba(10,10,20,.5)'); c.beginPath(); c.moveTo(X((hl + hr) / 2), Y(KF + 8)); c.lineTo(X((hl + hr) / 2), Y(KN + TH)); c.stroke(); }
  }
  // the Thames: dark green-grey water, drifting light glints, warm wobbling reflections (xs: screen x of the lights), rain rings
  function water(c, x0, x1, y0, y1, t, rain, z, xs) {
    if (y1 <= y0 || x1 <= x0) return; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    c.fillStyle = grad(c, 0, y0, 0, y0 + 520 * z, [[0, '#3F5D6E'], [.4, '#2B4656'], [1, '#18293A']]); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    // the sky's light on the surface: long thin glints drifting
    for (let i = 0; i < 36; i++) { const u = hash(i * 2.3), yy = y0 + Math.pow(hash(i * 5.1), 1.4) * Math.min(y1 - y0, 520 * z), xx = x0 + ((hash(i * 7.7) * (x1 - x0) + t * 22 * z * (.6 + u)) % (x1 - x0 + 60)) - 30, w = (30 + 70 * u) * z;
      c.fillStyle = `rgba(225,238,248,${.12 + .2 * hash(i * 3.9)})`; c.beginPath(); c.ellipse(xx, yy, w, 1.6 * z, 0, 0, TAU); c.fill(); }
    // warm reflections of the lights: a column of short wavy dashes under each light
    for (const [k, rx] of xs.entries()) { if (rx < x0 - 40 || rx > x1 + 40) continue;
      for (let j = 0; j < 16; j++) { const yy = y0 + 10 * z + j * 14 * z, wob = sin(t * 3.1 + j * 1.3 + k) * 6 * z, w = (12 - j * .5) * z;
        c.fillStyle = `rgba(255,205,120,${.55 * (1 - j / 16)})`; c.beginPath(); c.ellipse(rx + wob, yy, Math.max(2, w), 2.2 * z, 0, 0, TAU); c.fill(); } }
    // rain rings
    if (rain > 0) { c.strokeStyle = `rgba(230,242,252,${.55 * rain})`; c.lineWidth = 1.5 * z;
      for (let i = 0; i < 40; i++) { const ph = (t * 1.3 + hash(i * 1.9)) % 1, cyc = Math.floor(t * 1.3 + hash(i * 1.9)), rx = x0 + hash(i * 3.7 + cyc) * (x1 - x0), ry = y0 + 8 * z + hash(i * 6.1 + cyc) * Math.min(y1 - y0, 420 * z);
        c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(rx, ry, ph * 20 * z, ph * 5 * z, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    c.restore(); }
  // a riveted truss girder face: top edge p0 → p1 (screen), depth vector n (screen, «down» from the deck), tip > 0 = the last part painted yellow-black
  function girder(c, p0, p1, n, z, tip) {
    const q = (u, v) => [p0[0] + (p1[0] - p0[0]) * u + n[0] * v, p0[1] + (p1[1] - p0[1]) * u + n[1] * v];
    const P = new Path2D(); P.moveTo(...q(0, 0)); P.lineTo(...q(1, 0)); P.lineTo(...q(1, 1)); P.lineTo(...q(0, 1)); P.closePath();
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (len < 1) return;
    c.save(); c.clip(P);
    c.fillStyle = grad(c, ...q(0, 0), ...q(0, 1), [[0, '#6E8FAC'], [.5, '#55768F'], [1, '#3B566E']]); c.fill(P);
    // top + bottom chords, verticals and diagonals (the truss), the rivets along the chords
    ln(c, 7 * z, '#2C4459'); for (const v of [.1, .9]) { c.beginPath(); c.moveTo(...q(0, v)); c.lineTo(...q(1, v)); c.stroke(); }
    const N = Math.max(2, Math.round(len / (64 * z)));
    ln(c, 5 * z, '#8DB0CB'); for (let i = 0; i <= N; i++) { const u = i / N; c.beginPath(); c.moveTo(...q(u, .1)); c.lineTo(...q(u, .9)); c.stroke(); }
    ln(c, 4 * z, '#3E5D78'); for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N; c.beginPath(); if (i % 2) { c.moveTo(...q(u0, .1)); c.lineTo(...q(u1, .9)); } else { c.moveTo(...q(u0, .9)); c.lineTo(...q(u1, .1)); } c.stroke(); }
    c.fillStyle = '#D6E2EC'; const NR = Math.max(4, Math.round(len / (16 * z)));
    for (const v of [.04, .16, .84, .96]) for (let i = 0; i <= NR; i++) { const [rx, ry] = q(i / NR, v); c.beginPath(); c.arc(rx, ry, 2.2 * z, 0, TAU); c.fill(); }
    if (tip > 0) { const u0 = 1 - tip; c.beginPath(); c.moveTo(...q(u0, 0)); c.lineTo(...q(1, 0)); c.lineTo(...q(1, 1)); c.lineTo(...q(u0, 1)); c.closePath(); c.clip();
      for (let i = -6; i < 16; i++) { c.fillStyle = i % 2 ? '#FFD400' : '#16141C'; const a0 = u0 + (i / 10) * tip; c.beginPath(); c.moveTo(...q(a0, 0)); c.lineTo(...q(a0 + tip / 10, 0)); c.lineTo(...q(a0 + tip / 10 - tip * .5, 1)); c.lineTo(...q(a0 - tip * .5, 1)); c.closePath(); c.fill(); } }
    c.restore(); ln(c, 3.5 * z); c.stroke(P); }
  // a bascule leaf tilted by a around its hinge h (dir +1 = the left leaf): the road on top, the riveted girder under its near edge
  // (rotating with it), the tip face (end of the leaf) yellow-black, the yellow-black edge line across the lanes on top
  function leaf(c, M, h, dir, a, Lf, TH) {
    const z = M.z, X = M.X, Y = M.Y, dx = dir * Lf * cos(a), dy = -Lf * sin(a), n = [dir * sin(a) * TH * z, cos(a) * TH * z];
    // the tip face (the leaf's end, the deck's thickness): from the far kerb to the near kerb at the tip, depth n
    if (a > 0) { const t0 = [X(h + dx), Y(KF + 8 + dy)], t1 = [X(h + dx), Y(KN + dy)];
      const E = new Path2D(); E.moveTo(...t0); E.lineTo(...t1); E.lineTo(t1[0] + n[0] * .45, t1[1] + n[1] * .45); E.lineTo(t0[0] + n[0] * .45, t0[1] + n[1] * .45); E.closePath();
      c.save(); c.clip(E); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#FFD400' : '#16141C'; const y = t0[1] + i * 18 * z; c.beginPath(); c.moveTo(t0[0] - 60 * z, y); c.lineTo(t0[0] + 60 * z, y + 30 * z); c.lineTo(t0[0] + 60 * z, y + 48 * z); c.lineTo(t0[0] - 60 * z, y + 18 * z); c.closePath(); c.fill(); } c.restore(); ln(c, 3 * z); c.stroke(E); }
    // the road on top
    const P = new Path2D(); P.moveTo(X(h), Y(KF + 8)); P.lineTo(X(h + dx), Y(KF + 8 + dy)); P.lineTo(X(h + dx), Y(KN + dy)); P.lineTo(X(h), Y(KN)); P.closePath();
    c.fillStyle = grad(c, 0, Y(KF), 0, Y(KN), [[0, '#4A4E58'], [1, '#33363F']]); c.fill(P);
    c.save(); c.clip(P); for (const yl of [(LANES[0].y + LANES[1].y) / 2 + 6, (LANES[1].y + LANES[2].y) / 2 + 6]) { c.strokeStyle = 'rgba(240,240,230,.7)'; c.lineWidth = 5 * z; c.setLineDash([60 * z, 60 * z]); c.beginPath(); c.moveTo(X(h), Y(yl)); c.lineTo(X(h + dx), Y(yl + dy)); c.stroke(); } c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 30; i++) c.fillRect(X(h + dx * hash(i * 2.1)), Y(KF + 20 + (KN - KF - 30) * hash(i * 4.3) + dy * hash(i * 2.1)), 3 * z, 2 * z); c.restore();
    ln(c, 3.5 * z); c.stroke(P);
    if (a > 0) { ln(c, 8 * z, '#FFD400'); c.setLineDash([14 * z, 14 * z]); c.beginPath(); c.moveTo(X(h + dx), Y(KF + 8 + dy)); c.lineTo(X(h + dx), Y(KN + dy)); c.stroke(); c.setLineDash([]); }
    // the girder under the near edge, rotating with the leaf (tip 12 % yellow-black)
    girder(c, [X(h), Y(KN)], [X(h + dx), Y(KN + dy)], n, z, .12);
    // the near railing (thin blue posts + rail) along the leaf's near edge
    ln(c, 3 * z, '#2A5C8A'); c.beginPath(); c.moveTo(X(h), Y(KN - 18)); c.lineTo(X(h + dx), Y(KN - 18 + dy)); c.stroke();
    for (let i = 0; i <= 8; i++) { const u = i / 8; c.beginPath(); c.moveTo(X(h + dx * u), Y(KN + dy * u)); c.lineTo(X(h + dx * u), Y(KN - 18 + dy * u)); c.stroke(); } }

  // ================= front layer: the near kerb + pavement, rain streaks (3 depths), splash crowns on the road
  function front(c, cam, t, o) {
    const M = map(cam, 1), z = M.z, Y = M.Y, rain = o.rain || 0, a = o.leaf ? o.leaf(t) : 0;
    // near kerb (stone) and the pavement to the bottom — except over the bridge's raised gap
    // fix1: not over the river span (the bridge's girders + the Thames are drawn there in the road layer)
    const [ra, rb] = RIVER(), sx0 = M.X(ra), sx1 = M.X(rb);
    for (const [p0, p1] of [[-10, Math.min(1930, sx0)], [Math.max(-10, sx1), 1930]]) { if (p1 <= p0) continue; c.fillStyle = '#A9AEB6'; c.fillRect(p0, Y(KN), p1 - p0, 10 * z); c.fillStyle = grad(c, 0, Y(KN + 10), 0, Y(1100), [[0, '#6E737C'], [1, '#4A4E57']]); c.fillRect(p0, Y(KN + 10), p1 - p0, Y(1500) - Y(KN + 10)); }
    if (rain <= 0) return;
    // splash crowns on the asphalt
    c.strokeStyle = `rgba(225,238,250,${.6 * rain})`; c.lineWidth = 1.6 * z;
    for (let i = 0; i < 46; i++) { const ph = (t * 2.2 + hash(i * 1.7)) % 1, x = (hash(i * 3.3 + Math.floor(t * 2.2 + hash(i * 1.7))) * 2000) - 40, y = Y(KF + 20) + hash(i * 9.1 + Math.floor(t * 2.2 + hash(i * 1.7))) * (Y(KN) - Y(KF + 20));
      if (ph > .5) continue; const u = ph / .5; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(x - 6 * z * u, y); c.quadraticCurveTo(x - 4 * z * u, y - 8 * z * u, x - 2 * z, y - 3 * z); c.moveTo(x + 6 * z * u, y); c.quadraticCurveTo(x + 4 * z * u, y - 8 * z * u, x + 2 * z, y - 3 * z); c.stroke(); }
    c.globalAlpha = 1;
    // rain: three depths of slanted streaks (the near ones longer, brighter, faster)
    for (const [n, len, w, al, sp] of [[160, 26, 1.2, .28, 900], [110, 44, 1.8, .38, 1300], [55, 70, 2.6, .45, 1800]]) {
      c.strokeStyle = `rgba(215,228,245,${al * rain})`; c.lineWidth = w; c.beginPath();
      for (let i = 0; i < n; i++) { const x0 = hash(i * 1.37 + n) * 2300 - 200 - (cam.x * .35 * (len / 44)) % 2300, ph = (t * sp / 1100 + hash(i * 2.9 + n)) % 1, y = ph * 1250 - 100, x = ((x0 - ph * 300) % 2300 + 2300) % 2300 - 200;
        c.moveTo(x, y); c.lineTo(x - len * .32, y + len); }
      c.stroke(); }
    // a light grey veil (rain haze)
    c.fillStyle = `rgba(180,195,212,${.07 * rain})`; c.fillRect(0, 0, 1920, 1080); }

  function back(c, cam, t, o) { sky(c, cam, t, o); skyline(c, cam, t, o); bigBen(c, cam, t, o); houses(c, cam, t, o); road(c, cam, t, o); }
  return { back, front, LANES, KF, KN, BR, PUD, groundAt, hingeL, hingeR, LEAF, map, BB, puddle };
})();
