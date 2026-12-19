// tools/arena/fusion_art.js — long_fusion_1 «COUNTRY FUSION SHOW»: the studio on notes/bg/bg_studio.png (1920×1080) + everything drawn on it:
// seats of the 32 countries (measured on the picture: 3 seat rows per stand, see SEATS), the lever (painted one covered, ours animated
// on the same spot), capsule doors / glass, pipes with the two flags' colours, flash + smoke, spotlights, the gallery of 16 pedestals,
// the host EARTH (winking globe, clouds, bow tie, handheld mic), the 16 FUSED flags (CLIB ids N1…N16), name plates, badges, captions.
// Needs d2/art.js, d2/fr_art.js, d2/fu_art.js, d2/fu_face.js, tools/arena/lib/* (clib + flags/national sets 1–3), arena_art.js.
window.FUS = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, D = PI / 180;
  const { grad, rgrad, hexA, starN, mixHex } = CLIB.U;
  const IMG = {};
  const load = (key, src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => rej(new Error('img ' + src)); im.src = src; });
  // ---------------- measured geometry (1920×1080) ----------------
  const LEVER = { px: 957.5, py: 600, len: 44, knob: 10.5, up: 22 * D, down: -58 * D };
  const CAPS = { A: { x: 815, top: 375, floor: 530, w: 120 }, B: { x: 1103, top: 375, floor: 530, w: 117 }, C: { x: 960, top: 297, floor: 515, w: 160 } };
  const PIPES = { A: [[815, 345], [817, 300], [830, 292], [892, 292]], B: [[1105, 345], [1103, 300], [1090, 292], [1030, 292]] };
  const PED = [232.5, 327, 422, 516.5, 611, 706, 801.5, 897, 992, 1087.5, 1183, 1278, 1373, 1468, 1564, 1657.5].map(x => ({ x, y: 168 }));
  const PODIUM = { x: 637, top: 750 };
  const STAGE = { x: 961, y: 741 };
  const LAMPS = { L: [66, 56], R: [1866, 47], ML: [520, 230], MR: [1400, 230] };
  // seat rows of notes/bg/bg_studio_ext.png (left stand, every cushion measured; the last 3 / 2 / 1 seats are the ones tools/arena/bg_extend.mjs
  // added down the ramps). The right stand is the mirror x' = 1915 − x. A ball takes 2 seats: every other seat, rows staggered.
  const ROWS_L = [
    [[370, 355], [325, 362], [280, 377], [235, 392], [192, 410], [150, 430], [120, 452], [90, 475], [65, 510], [57, 630]],
    [[440, 422], [390, 435], [345, 452], [297, 470], [255, 490], [217, 512], [185, 537], [155, 565], [135, 600], [162, 734]],
    [[480, 495], [435, 512], [395, 530], [355, 550], [317, 575], [280, 600], [255, 630], [235, 670]]];
  const PICK = [[0, 2, 4, 6, 8, 9], [0, 2, 4, 6, 8, 9], [1, 3, 5, 7]];   // fix2: 9 + 9 + 8 painted seats; index 9 of rows 0 and 1 = a VIP STANDING on the lane (no chair); 6 + 6 + 4 = 16 per stand
  const SEATS = [];   // 0–15 left (back row first, inner end first), 16–31 right (mirror)
  for (const side of [0, 1]) ROWS_L.forEach((row, ri) => PICK[ri].forEach(k => { const [x, y] = row[k];
    const nb = row[k + 1] || row[k - 1], sp = Math.hypot(nb[0] - x, nb[1] - y), ramp = k >= (ri === 2 ? 8 : 9), r = ramp ? 36 : Math.max(32, Math.min(42, sp * .82));
    SEATS.push({ x: side ? 1915 - x : x, y: y + r * .45, r, row: ri, side }); }));   // ground point: deep in the seat, the body rests on the cushion
  // overlap check: for every ball, the share of its disc covered by balls drawn later (in front); faces = the upper-middle half disc
  function seatOverlap() { const order = SEATS.map((s, i) => i).sort((a, b) => SEATS[a].y - SEATS[b].y); let worst = { body: 0, face: 0 };
    for (let a = 0; a < order.length; a++) { const A = SEATS[order[a]], ax = A.x, ay = A.y - A.r; let cov = 0, fc = 0, N = 0, NF = 0;
      for (let gx = -1; gx <= 1; gx += .1) for (let gy = -1; gy <= 1; gy += .1) { if (gx * gx + gy * gy > 1) continue; const px = ax + gx * A.r, py = ay + gy * A.r, face = abs(gx) < .6 && gy < .35 && gy > -.55;
        N++; if (face) NF++; let hit = false; for (let b = a + 1; b < order.length; b++) { const B = SEATS[order[b]]; if (Math.hypot(px - B.x, py - (B.y - B.r)) < B.r) { hit = true; break; } }
        if (hit) { cov++; if (face) fc++; } }
      if (cov / N > worst.body) worst.body = cov / N; if (fc / NF > worst.face) worst.face = fc / NF; }
    return worst; }  // ---------------- background + lever ----------------
  function bg(c, t, o = {}) {
    c.drawImage(IMG.studio, 0, 0, 1920, 1080);
    // the painted lever is covered by a patch of the panel; ours is drawn on the same spot (lever())
    c.save(); c.beginPath(); c.rect(938, 540, 46, 36); c.clip();
    c.drawImage(IMG.studio, (1028 - 30) / 1920 * IMG.studio.width, 540 / 1080 * IMG.studio.height, 46 / 1920 * IMG.studio.width, 36 / 1080 * IMG.studio.height, 938, 540, 46, 36); c.restore();
    // ambient life: twinkles over the stands, a slow light sweep
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const x = hash(i * 3.3) * 1920, y = 230 + hash(i * 7.1) * 260, k = Math.max(0, sin(t * (1.3 + hash(i) * 2) + i * 2.1)) ** 8;
      if (k > .02) { c.fillStyle = `rgba(255,240,255,${.7 * k})`; starN(c, x, y, 3 + 5 * k, 4, .25); c.fill(); } }
    c.restore();
  }
  function lever(c, k, o = {}) {   // k: 0 up … 1 pulled; o.jam: shake; o.hang: something hangs on it
    const a = lerp(LEVER.up, LEVER.down, ease.io(cl(k))) + (o.jam ? .05 * sin(o.t * 60) : 0), { px, py } = LEVER;
    c.save(); c.lineCap = 'round';
    // housing (arch + base), gold
    c.fillStyle = grad(c, 927, 576, 993, 615, [[0, '#F4C870'], [.5, '#C08A30'], [1, '#7A5214']]); c.strokeStyle = '#3A2408'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(928, 615); c.lineTo(928, 600); c.arc(960, 600, 32, PI, 0); c.lineTo(992, 615); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1A0E24'; c.beginPath(); c.moveTo(944, 615); c.lineTo(944, 602); c.arc(960, 602, 16, PI, 0); c.lineTo(976, 615); c.closePath(); c.fill();
    c.fillStyle = grad(c, 920, 612, 1000, 626, [[0, '#E8B860'], [1, '#8A6020']]); c.fillRect(920, 613, 80, 12); c.strokeRect(920, 613, 80, 12);
    // stick + knob
    const kx = px + sin(a) * LEVER.len, ky = py - cos(a) * LEVER.len;
    c.strokeStyle = '#3A2408'; c.lineWidth = 9; c.beginPath(); c.moveTo(px, py); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = grad(c, px - 4, py, px + 4, py, [[0, '#F8E0A0'], [1, '#B08030']]); c.lineWidth = 6; c.stroke();
    c.fillStyle = rgrad(c, kx - 3, ky - 4, 1, LEVER.knob * 1.2, [[0, '#FF9A9A'], [.4, '#D81E2A'], [1, '#6A0008']]); c.beginPath(); c.arc(kx, ky, LEVER.knob, 0, TAU); c.fill(); c.strokeStyle = '#2A0004'; c.lineWidth = 2; c.stroke();
    c.restore(); return [kx, ky];
  }
  // ---------------- capsules, pipes, machine effects ----------------
  function capsuleDoor(c, which, open, t) {   // open 0 = closed (glass door in front), 1 = open (door slid up into the lid)
    const C = CAPS[which], w = C.w * .96, x0 = C.x - w / 2, h = C.floor - C.top, y0 = C.top + h * .06 - ease.io(cl(open)) * h * .95;
    c.save(); c.beginPath(); c.rect(x0 - 8, C.top - 4, w + 16, h + 20); c.clip();
    c.fillStyle = 'rgba(180,230,255,.16)'; c.beginPath(); c.roundRect(x0, y0, w, h * .96, 30); c.fill();
    c.strokeStyle = 'rgba(255,214,120,.95)'; c.lineWidth = 4; c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x0 + w * .14, y0 + 20); c.lineTo(x0 + w * .3, y0 + 20); c.lineTo(x0 + w * .16, y0 + h * .8); c.lineTo(x0 + w * .06, y0 + h * .8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x0 + w * .72, y0 + 30, 7, h * .6); c.restore();
    c.fillStyle = '#E8B860'; c.beginPath(); c.arc(x0 + w - 12, y0 + h * .5, 5, 0, TAU); c.fill(); c.strokeStyle = '#3A2408'; c.lineWidth = 1.5; c.stroke();
    c.restore();
  }
  function glassSheen(c, which, k = 1) { const C = CAPS[which], w = C.w * .96, x0 = C.x - w / 2, h = C.floor - C.top;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; c.fillStyle = 'rgba(200,235,255,.14)'; c.beginPath(); c.moveTo(x0 + w * .1, C.top + 25); c.lineTo(x0 + w * .22, C.top + 25); c.lineTo(x0 + w * .12, C.floor - 20); c.lineTo(x0 + w * .04, C.floor - 20); c.fill(); c.restore(); }
  function pipeFlow(c, k, colsA, colsB, t) {   // k 0…1: the colours travel from A and B to the centre
    for (const [P, cols] of [[PIPES.A, colsA], [PIPES.B, colsB]]) {
      const seg = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); tot += d; }
      const at = u => { let s = u * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const q = cl(s / seg[i]); return [lerp(P[i][0], P[i + 1][0], q), lerp(P[i][1], P[i + 1][1], q)]; } s -= seg[i]; } };
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { const u = ((i / 14) + t * .9) % 1; if (u > k) continue; const [x, y] = at(u), col = cols[i % cols.length];
        c.fillStyle = rgrad(c, x, y, 0, 13, [[0, hexA(col, .95)], [.5, hexA(col, .55)], [1, hexA(col, 0)]]); c.beginPath(); c.arc(x, y, 13, 0, TAU); c.fill(); }
      c.restore();
    }
  }
  function machineGlow(c, k, t, cols = ['#FFFFFF']) {   // hum: lamps + the central chamber glowing in the mixed colours
    if (k <= 0) return; const C = CAPS.C; c.save(); c.globalCompositeOperation = 'lighter';
    const col = cols[Math.floor(t * 6) % cols.length], fl = .75 + .25 * sin(t * 31);
    c.fillStyle = rgrad(c, C.x, (C.top + C.floor) / 2, 10, 150, [[0, hexA(col, .55 * k * fl)], [1, hexA(col, 0)]]); c.fillRect(C.x - 160, C.top - 40, 320, C.floor - C.top + 80);
    for (const [x, y] of [[742, 470], [1180, 470], [745, 548], [1177, 548]]) { c.fillStyle = rgrad(c, x, y, 0, 24, [[0, `rgba(255,120,240,${.8 * k * (.5 + .5 * sin(t * 20 + x))})`], [1, 'rgba(255,120,240,0)']]); c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); }
    c.restore();
  }
  function flash(c, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = rgrad(c, CAPS.C.x, 420, 0, 900, [[0, `rgba(255,255,255,${k})`], [.35, `rgba(255,240,200,${.7 * k})`], [1, 'rgba(255,200,255,0)']]); c.fillRect(0, 0, 1920, 1080); c.restore(); }
  function smoke(c, k, t, x = CAPS.C.x, y = 520) { if (k <= 0) return; c.save();
    for (let i = 0; i < 18; i++) { const a = hash(i * 2.1) * TAU, d = (40 + 220 * k) * (.4 + hash(i * 4.7) * .6), px = x + cos(a) * d * 1.3, py = y - 30 + sin(a) * d * .45 - k * 40 * hash(i), R = 40 + 70 * k * hash(i * 9.1);
      c.fillStyle = `rgba(235,225,255,${.3 * (1 - k) + .06})`; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); }
    c.restore(); }
  function spot(c, from, to, rad, a = 1, col = '255,250,220') {   // spotlight cone from a lamp + a bright pool
    c.save(); c.globalCompositeOperation = 'lighter';
    const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const g = c.createLinearGradient(from[0], from[1], to[0], to[1]); g.addColorStop(0, `rgba(${col},${.05 * a})`); g.addColorStop(1, `rgba(${col},${.3 * a})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(from[0] + nx * 10, from[1] + ny * 10); c.lineTo(to[0] + nx * rad, to[1] + ny * rad); c.lineTo(to[0] - nx * rad, to[1] - ny * rad); c.lineTo(from[0] - nx * 10, from[1] - ny * 10); c.fill();
    c.fillStyle = rgrad(c, to[0], to[1], 0, rad * 1.1, [[0, `rgba(${col},${.5 * a})`], [.7, `rgba(${col},${.22 * a})`], [1, `rgba(${col},0)`]]); c.beginPath(); c.ellipse(to[0], to[1], rad * 1.1, rad * 1.1, 0, 0, TAU); c.fill();
    c.restore(); }
  function dim(c, a) { if (a <= 0) return; c.fillStyle = `rgba(8,0,24,${a})`; c.fillRect(0, 0, 1920, 1080); }
  // ---------------- the host: EARTH ----------------
  const CONT = [   // continents on the unit disc (x, y in −1…1), roughly as seen with the Atlantic in front
    { col: '#3DAA4A', pts: [[-.95, -.55], [-.7, -.72], [-.4, -.7], [-.28, -.5], [-.42, -.32], [-.5, -.1], [-.62, -.02], [-.7, -.18], [-.88, -.25]] },      // N. America
    { col: '#45B24E', pts: [[-.52, .05], [-.3, .08], [-.18, .22], [-.22, .45], [-.35, .7], [-.45, .82], [-.48, .55], [-.58, .3]] },                     // S. America
    { col: '#4CB850', pts: [[.08, -.62], [.3, -.72], [.55, -.62], [.5, -.45], [.28, -.4], [.12, -.45]] },                                                // Europe
    { col: '#D9B54A', pts: [[.05, -.32], [.38, -.36], [.55, -.2], [.62, .05], [.48, .32], [.38, .62], [.25, .66], [.2, .4], [.1, .12], [-.02, -.05]] }, // Africa (desert gold)
    { col: '#3E9E46', pts: [[.2, .18], [.42, .12], [.5, .3], [.36, .55], [.26, .45]] },                                                                // Africa's green belt
    { col: '#E8F4FF', pts: [[-.8, -.92], [-.2, -1.05], [.5, -.98], [.85, -.8], [.2, -.86], [-.4, -.84]] },                                               // north ice
  ];
  function earthSurface(c, r, b) { const t = b.t || 0;
    c.fillStyle = rgrad(c, -.3 * r, -.35 * r, .1 * r, 1.2 * r, [[0, '#4DB4FF'], [.55, '#1C78D8'], [1, '#0A3A8C']]); c.fillRect(-r, -r, 2 * r, 2 * r);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .012 * r; for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(0, 0, r * i / 6, r, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-r, (i / 3 - 1) * r); c.lineTo(r, (i / 3 - 1) * r); c.stroke(); }
    const sh = .04 * sin(t * .3);   // the globe turns a hair
    for (const ct of CONT) { const P = new Path2D(); ct.pts.forEach(([x, y], i) => { const X = (x + sh) * r, Y = y * r; i ? P.lineTo(X, Y) : P.moveTo(X, Y); }); P.closePath();
      c.fillStyle = ct.col; c.fill(P); c.strokeStyle = 'rgba(20,60,20,.55)'; c.lineWidth = .02 * r; c.lineJoin = 'round'; c.stroke(P);
      c.save(); c.clip(P); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc((ct.pts[0][0] + sh) * r, ct.pts[0][1] * r, .2 * r, 0, TAU); c.fill(); c.restore(); }
    // drifting clouds
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 5; i++) { const u = ((hash(i * 3.7) + t * .02 * (1 + i * .3)) % 1.4) - .7, y = (-.6 + i * .3) * r, x = u * 2 * r;
      for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x + k * .12 * r, y + (k === 1 ? -.04 * r : 0), .14 * r, .06 * r, 0, 0, TAU); c.fill(); } }
  }
  const bowTie = t => (c, r) => { c.save(); c.translate(0, .9 * r); c.rotate(.04 * sin(t * 3));
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * .2 * r, -.18 * r, k * .34 * r, -.14 * r); c.quadraticCurveTo(k * .4 * r, 0, k * .34 * r, .14 * r); c.quadraticCurveTo(k * .2 * r, .18 * r, 0, 0);
      c.fillStyle = grad(c, 0, -.15 * r, 0, .15 * r, [[0, '#FF4A5A'], [1, '#A0101E']]); c.fill(); c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(k * (.14 + i * .07) * r, -.04 * r + i * .03 * r, .022 * r, 0, TAU); c.fill(); } }
    c.fillStyle = '#D81E2A'; c.beginPath(); c.roundRect(-.08 * r, -.08 * r, .16 * r, .16 * r, .04 * r); c.fill(); c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(); c.restore(); };
  function mic(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = grad(c, -s * .08, 0, s * .08, 0, [[0, '#5A5A66'], [.5, '#22222A'], [1, '#0A0A10']]); c.beginPath(); c.roundRect(-s * .07, -s * .1, s * .14, s * .62, s * .05); c.fill(); c.strokeStyle = INK; c.lineWidth = s * .03; c.stroke();
    c.fillStyle = '#E8B90F'; c.fillRect(-s * .08, -s * .14, s * .16, s * .06);
    c.fillStyle = rgrad(c, -s * .05, -s * .28, s * .02, s * .2, [[0, '#F0F0F4'], [.6, '#9A9AA8'], [1, '#4A4A56']]); c.beginPath(); c.arc(0, -s * .26, s * .16, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,40,50,.6)'; c.lineWidth = s * .015; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * s * .06, -s * .4); c.lineTo(i * s * .06, -s * .12); c.stroke(); c.beginPath(); c.moveTo(-s * .15, -s * .26 + i * s * .06); c.lineTo(s * .15, -s * .26 + i * s * .06); c.stroke(); }
    c.restore(); }
  // the host ball. o: { x, y (ground point), r, t, mouth, wink (1 = right eye winks), look, micHand: 'R'|'L'|null, arm: [hx, hy] (free hand target, ball-local units of r), freeKind, sx, sy, rot }
  function earth(c, o) {
    const r = o.r, t = o.t || 0, mh = o.micHand === undefined ? 'R' : o.micHand;
    const props = [(cc, rr) => {
      if (o.ears) {   // fix1 10.12 (R9 vuvuzela): both hands pressed on the «ears», the mic still in the right one
        for (const s of [-1, 1]) FUF.glove(cc, s * .92 * rr, .2 * rr, s * 1.02 * rr, -.12 * rr + .03 * rr * Math.sin(t * 40), .42 * rr, s * -1.4, 'open');
        mic(cc, .98 * rr, -.42 * rr, .55 * rr, -.2); return; }
      if (mh) { const s = mh === 'R' ? 1 : -1, hx = s * .55 * rr, hy = .42 * rr; FUF.glove(cc, s * .92 * rr, .15 * rr, hx, hy, .42 * rr, s * -.3, 'fist'); mic(cc, hx - s * .02 * rr, hy - .2 * rr, .7 * rr, s * -.5); }
      if (o.arm) { const s = mh === 'R' ? -1 : 1; FUF.glove(cc, s * .92 * rr, .1 * rr, o.arm[0] * rr, o.arm[1] * rr, .42 * rr, o.armA ?? s * .4, o.freeKind || 'open'); } }];
    FUF.ball(c, { id: 'EARTH', x: o.x, y: o.y, r, t, sx: o.sx, sy: o.sy, rot: o.rot, air: o.air, look: o.look || [0, 0], mouth: o.mouth || 'grinT', ...(window.MOUTH_FILTER ? window.MOUTH_FILTER('EARTH', o.mouth || 'grinT', t, o, c, o.x, o.y - (o.air || 0) - r, r) : {}), brow: o.brow || 'up',
      winkR: o.wink ?? 1, flagDraw: earthSurface, under: [], over: [bowTie(t)], props, shadow: o.shadow, deep: .04, dark: .4, ...(o.b || {}) });
  }
  // ---------------- the 16 fused flags ----------------
  const V = (cols, ws) => (c, x, y, w, h) => { let a = 0; const tot = ws ? ws.reduce((p, q) => p + q) : cols.length; cols.forEach((col, i) => { const ww = (ws ? ws[i] : 1) / tot * w; c.fillStyle = col; c.fillRect(x + a, y, ww + 1, h); a += ww; }); };
  const Hs = (cols) => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / cols.length, w, h / cols.length + 1); });
  function crown(c, x, y, s) { c.save(); c.translate(x, y); c.fillStyle = grad(c, 0, -s * .5, 0, s * .3, [[0, '#FFE680'], [1, '#C89010']]); c.strokeStyle = '#5A3A00'; c.lineWidth = s * .05; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-s * .5, s * .25); c.lineTo(-s * .55, -s * .3); c.lineTo(-s * .28, -s * .05); c.lineTo(0, -s * .45); c.lineTo(s * .28, -s * .05); c.lineTo(s * .55, -s * .3); c.lineTo(s * .5, s * .25); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#D81E2A'; for (const k of [-.3, 0, .3]) { c.beginPath(); c.arc(k * s, s * .1, s * .07, 0, TAU); c.fill(); } c.fillStyle = '#FFFFFF'; for (const k of [-.55, 0, .55]) { c.beginPath(); c.arc(k * s, k ? -s * .32 : -s * .47, s * .06, 0, TAU); c.fill(); } c.restore(); }
  function chakra(c, x, y, R, col = '#000080') { c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = R * .12; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.lineWidth = R * .05;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * R, sin(a) * R); c.stroke(); } c.fillStyle = col; c.beginPath(); c.arc(0, 0, R * .18, 0, TAU); c.fill(); c.restore(); }
  const maple = (c, x, y, s, col) => FRA.maple(c, x, y, s / 2, col);
  function pizza(c, x, y, R) { c.save(); c.translate(x, y); c.fillStyle = '#E8B060'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = '#7A4A10'; c.lineWidth = R * .06; c.stroke();
    c.fillStyle = '#D8402A'; c.beginPath(); c.arc(0, 0, R * .82, 0, TAU); c.fill(); c.fillStyle = '#FFE8A0'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(cos(i * 2.4) * R * .45, sin(i * 2.4) * R * .45, R * .18, R * .12, i, 0, TAU); c.fill(); }
    c.fillStyle = '#2E9A3A'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + .4; c.beginPath(); c.arc(cos(a) * R * .55, sin(a) * R * .55, R * .12, 0, TAU); c.fill(); c.fillStyle = '#A8E080'; c.beginPath(); c.arc(cos(a) * R * .55, sin(a) * R * .55, R * .05, 0, TAU); c.fill(); c.fillStyle = '#2E9A3A'; }
    c.strokeStyle = '#7A4A10'; c.lineWidth = R * .04; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(i * PI / 3) * R * .82, sin(i * PI / 3) * R * .82); c.moveTo(0, 0); c.lineTo(-cos(i * PI / 3) * R * .82, -sin(i * PI / 3) * R * .82); c.stroke(); } c.restore(); }
  function sunMay(c, x, y, R) { c.save(); c.translate(x, y); c.fillStyle = '#F6B40E'; c.strokeStyle = '#85340A'; c.lineWidth = R * .06;
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, L = i % 2 ? 1.6 : 1.9, wv = i % 2 ? .12 : .16; c.beginPath(); c.moveTo(cos(a - wv) * R * .9, sin(a - wv) * R * .9); c.lineTo(cos(a) * R * L, sin(a) * R * L); c.lineTo(cos(a + wv) * R * .9, sin(a + wv) * R * .9); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#85340A'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * R * .35, -R * .15, R * .11, 0, TAU); c.fill(); } c.restore(); }
  const U = CLIB.U;
  const FUSED0 = [
    { id: 'N1', a: 'ID', b: 'MC', name: 'MONADONESIA', asp: 1.4, fact: ['283 MILLION PEOPLE', '283 млн жителей'],
      flag(c, x, y, w, h, o = {}) { Hs(['#CE1126', '#FFFFFF'])(c, x, y, w, h); if (o.ball) crown(c, x + w * .28, y + h * .72, h * .26); else crown(c, x + w * .5, y + h * .5, h * .34); } },
    { id: 'N2', a: 'TD', b: 'RO', name: 'CHADMANIA', asp: 1.5, fact: ['39 MILLION PEOPLE', '39 млн жителей'],
      flag(c, x, y, w, h) { // the twins: each band is half Chad shade, half Romania shade, sewn along a diagonal (white stitches)
        const A = ['#002664', '#FECB00', '#C60C30'], B = ['#002B7F', '#FCD116', '#CE1126']; V(A)(c, x, y, w, h);
        c.save(); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.clip(); V(B)(c, x, y, w, h); c.restore();
        c.strokeStyle = '#FFFFFF'; c.lineWidth = h * .025; c.setLineDash([h * .06, h * .05]); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); c.setLineDash([]); } },
    { id: 'N3', a: 'IE', b: 'CI', name: 'IVORLAND', asp: 1.5, fact: ['37 MILLION PEOPLE', '37 млн жителей'],
      flag(c, x, y, w, h) { c.save(); c.beginPath(); c.rect(x, y, w, h / 2); c.clip(); V(['#169B62', '#FFFFFF', '#FF883E'])(c, x, y, w, h); c.restore();
        c.save(); c.beginPath(); c.rect(x, y + h / 2, w, h / 2); c.clip(); V(['#F77F00', '#FFFFFF', '#009E60'])(c, x, y, w, h); c.restore(); } },
    { id: 'N4', a: 'SI', b: 'SK', name: 'SLOVAKENIA', asp: 1.5, fact: ['7.6 MILLION PEOPLE', '7,6 млн жителей'],
      flag(c, x, y, w, h, o = {}) { Hs(['#FFFFFF', '#0B4EA2', '#EE1C25'])(c, x, y, w, h); const s = h * (o.ball ? .46 : .5);
        if (o.ball) { U.siArms(c, x + w * .22, y + h * .6, h * .3); U.skArms(c, x + w * .78, y + h * .6, h * .32); return; }   // on the ball: one coat of arms on each cheek, the face stays clear
        U.siArms(c, x + w * .22, y + h * .45, s); U.skArms(c, x + w * .4, y + h * .47, s * 1.05); } },
    { id: 'N5', a: 'MY', b: 'LR', name: 'MALIBERIA', asp: 1.8, fact: ['41 MILLION PEOPLE', '41 млн жителей'],
      flag(c, x, y, w, h) { const n = 12, sh = h / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#C8102E'; c.fillRect(x, y + i * sh, w, sh + 1); }
        const cw = w * .42, ch = sh * 7; c.fillStyle = '#0A1E6E'; c.fillRect(x, y, cw, ch); const R = ch * .34, cx = x + cw * .36, cy = y + ch / 2;
        c.fillStyle = '#FFCC00'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.fillStyle = '#0A1E6E'; c.beginPath(); c.arc(cx + R * .28, cy, R * .82, 0, TAU); c.fill();
        c.fillStyle = '#FFFFFF'; starN(c, cx + R * 1.2, cy, R * .62, 5, .4); c.fill(); } },
    { id: 'N6', a: 'CH', b: 'DK', name: 'SWISSMARK', asp: 1.15, fact: ['15 MILLION PEOPLE', '15 млн жителей'],
      flag(c, x, y, w, h) { c.fillStyle = '#D52B1E'; c.fillRect(x, y, w, h); const m = h * .14, bw = h * .2, vx = x + w * .36;   // Danish offset cross that stops short of the edges, Swiss-style
        c.fillStyle = '#FFFFFF'; c.fillRect(vx - bw / 2, y + m, bw, h - 2 * m); c.fillRect(x + m, y + h / 2 - bw / 2, w - 2 * m, bw); } },
    { id: 'N7', a: 'AU', b: 'NZ', name: 'AUSZEALAND', asp: 2, fact: ['8 MILLION KM²', '8 млн км² площади'],
      flag(c, x, y, w, h) { c.fillStyle = '#012169'; c.fillRect(x, y, w, h); U.unionJack(c, x, y, w / 2, h / 2);
        c.fillStyle = '#FFFFFF'; starN(c, x + w * .25, y + h * .75, h * .13, 7, .45); c.fill();
        for (const [u, v, k, nz] of [[.75, .2, 1, 1], [.63, .48, 1, 0], [.86, .42, .85, 1], [.75, .82, 1.1, 0]]) { const R = h * .07 * k;
          if (nz) { c.fillStyle = '#FFFFFF'; starN(c, x + w * u, y + h * v, R * 1.35, 5, .4); c.fill(); c.fillStyle = '#C8102E'; starN(c, x + w * u, y + h * v, R, 5, .4); c.fill(); }
          else { c.fillStyle = '#FFFFFF'; starN(c, x + w * u, y + h * v, R * 1.1, 7, .45); c.fill(); } } } },
    { id: 'N8', a: 'NO', b: 'SE', name: 'NORWEDEN', asp: 1.5, fact: ['16 MILLION PEOPLE', '16 млн жителей'],
      flag(c, x, y, w, h) { U.nordic(c, x, y, w, h, [6, 1, 2, 1, 12], [6, 1, 2, 1, 6], ['#BA0C2F', '#FECC02', '#006AA7']); } },
    { id: 'N9', a: 'DE', b: 'NL', name: 'NETHERMANY', asp: 1.6, fact: ['103 MILLION PEOPLE', '103 млн жителей'],
      flag(c, x, y, w, h) { c.save(); c.beginPath(); c.rect(x, y, w / 2, h); c.clip(); Hs(['#000000', '#DD0000', '#FFCE00'])(c, x, y, w, h); c.restore();
        c.save(); c.beginPath(); c.rect(x + w / 2, y, w / 2, h); c.clip(); Hs(['#AE1C28', '#FFFFFF', '#21468B'])(c, x, y, w, h); c.restore();
        c.fillStyle = '#FF7F00'; c.fillRect(x + w / 2 - h * .03, y, h * .06, h); } },
    { id: 'N10', a: 'IN', b: 'NP', name: 'NEPINDIA', asp: .82, fact: ['1.48 BILLION PEOPLE', '1,48 млрд жителей'],
      flag(c, x, y, w, h, o = {}) {
        if (o.ball) { Hs(['#FF9933', '#FFFFFF', '#138808'])(c, x, y, w, h); const P = U.npShape(x + w * .18, y + h * .04, w * .66, h * .92); c.strokeStyle = '#003893'; c.lineWidth = h * .06; c.stroke(P);
          chakra(c, x + w * .26, y + h * .74, h * .09); U.npEmblems(c, x + w * .2, y + h * .04, w * .66, h * .92); return; }
        const P = U.npShape(x, y, w, h), b = h * .045; c.fillStyle = '#003893'; c.fill(P); const Q = U.npShape(x + b, y + b * 1.6, w - b * 2.6, h - b * 2.9);
        c.save(); c.clip(Q); Hs(['#FF9933', '#FFFFFF', '#138808'])(c, x, y + b, w, h - b * 2); c.restore(); U.npEmblems(c, x + b, y + b, w - b * 2.6, h - b * 2.4); chakra(c, x + w * .36, y + h * .55, h * .075); } },
    { id: 'N11', a: 'JP', b: 'FI', name: 'JAPLAND', asp: 1.6, fact: ['129 MILLION PEOPLE', '129 млн жителей'],
      flag(c, x, y, w, h, o = {}) { const hx = o.ball ? [3.4, 3, 11.6] : [5, 3, 10], ux = (hx[0] + 1.5) / 18, R = o.ball ? .15 : .22;   // on the ball the cross (and the sun) move to the hoist, off the left eye
        U.nordic(c, x, y, w, h, hx, [4, 3, 4], ['#FFFFFF', '#002F6C']); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x + w * ux, y + h / 2, h * (R + .04), 0, TAU); c.fill();
        c.fillStyle = '#BC002D'; c.beginPath(); c.arc(x + w * ux, y + h / 2, h * R, 0, TAU); c.fill(); } },
    { id: 'N12', a: 'MX', b: 'IT', name: 'MEXITALY', asp: 1.6, fact: ['190 MILLION PEOPLE', '190 млн жителей'],
      flag(c, x, y, w, h, o = {}) { V(['#006847', '#FFFFFF', '#CE2B37'])(c, x, y, w, h); if (o.ball) pizza(c, x + w * .27, y + h * .72, h * .18); else pizza(c, x + w / 2, y + h / 2, h * .26); } },
    { id: 'N13', a: 'TR', b: 'GR', name: 'GREEKEY', asp: 1.5, fact: ['98 MILLION PEOPLE', '98 млн жителей'],
      flag(c, x, y, w, h) { const n = 9, sh = h / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#0D5EAF'; c.fillRect(x, y + i * sh, w, sh + 1); }
        const cs = sh * 5; c.fillStyle = '#E30A17'; c.fillRect(x, y, cs, cs); const cx = x + cs * .44, cy = y + cs / 2, R = cs * .28;
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.fillStyle = '#E30A17'; c.beginPath(); c.arc(cx + R * .25, cy, R * .8, 0, TAU); c.fill();
        c.fillStyle = '#FFFFFF'; starN(c, cx + R * 1.12, cy, R * .4, 5, .4, PI); c.fill(); } },
    { id: 'N14', a: 'US', b: 'CA', name: 'CANAMERICA', asp: 1.9, fact: ['19.8 MILLION KM²', '19,8 млн км² — больше России'],
      flag(c, x, y, w, h) { const n = 13, sh = h / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#B22234'; c.fillRect(x, y + i * sh, w, sh + 1); }
        const cw = w * .4, ch = sh * 7; c.fillStyle = '#3C3B6E'; c.fillRect(x, y, cw, ch); maple(c, x + cw * .42, y + ch / 2, ch * .62, '#FFFFFF');
        c.fillStyle = '#FFFFFF'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; starN(c, x + cw / 2 + cos(a) * cw * .4, y + ch / 2 + sin(a) * ch * .38, ch * .05, 5, .4); c.fill(); } } },
    { id: 'N15', a: 'BR', b: 'AR', name: 'BRAZENTINA', asp: 1.6, fact: ['258 MILLION PEOPLE', '258 млн жителей'],
      flag(c, x, y, w, h, o = {}) { Hs(['#74ACDF', '#FFFFFF', '#74ACDF'])(c, x, y, w, h); const ex = o.ball ? .3 : .5, ey = o.ball ? .64 : .5, eR = o.ball ? .15 : .25;
        c.fillStyle = '#FEDF00'; c.beginPath(); c.moveTo(x + w * .14, y + h / 2); c.lineTo(x + w / 2, y + h * .08); c.lineTo(x + w * .86, y + h / 2); c.lineTo(x + w / 2, y + h * .92); c.closePath(); c.fill();
        c.fillStyle = '#002776'; c.beginPath(); c.arc(x + w * ex, y + h * ey, h * eR, 0, TAU); c.fill(); sunMay(c, x + w * ex, y + h * ey, h * eR * .4); } },
    { id: 'N16', a: 'GB', b: 'FR', name: 'FRANGLAND', asp: 1.5, fact: ['136 MILLION PEOPLE', '136 млн жителей'],
      flag(c, x, y, w, h) { V(['#002395', '#FFFFFF', '#ED2939'])(c, x, y, w, h);   // the blue band becomes a window onto an undistorted Union Jack
        c.save(); c.beginPath(); c.rect(x, y, w / 3, h); c.clip(); U.unionJack(c, x + w / 6 - h * .75, y, h * 1.5, h * .75); U.unionJack(c, x + w / 6 - h * .75, y + h * .25, h * 1.5, h * .75); c.restore();
        c.save(); c.beginPath(); c.rect(x, y, w / 3, h); c.clip(); U.unionJack(c, x + w / 6 - h, y, h * 2, h); c.restore(); } },
    // ---- long_fusion_1_v2 (10.12): 6 new pairs instead of the look-alike flags ----
    { id: 'X1', a: 'BT', b: 'KE', name: 'BHUTENYA', asp: 1.5, fact: ['57 MILLION PEOPLE', '57 млн жителей'],
      flag(c, x, y, w, h, o = {}) {   // Bhutan's yellow upper-hoist half; Kenya's banded lower-fly half; the white Druk along the diagonal holds the Maasai shield + spears
        const u = h / 18; c.save(); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.clip();
        [['#000000', 6], ['#FFFFFF', 1], ['#BB0000', 4], ['#FFFFFF', 1], ['#006600', 6]].reduce((a, [col, n]) => { c.fillStyle = col; c.fillRect(x, y + a * u, w, n * u + 1); return a + n; }, 0); c.restore();
        c.fillStyle = '#FFD520'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x, y + h); c.closePath(); c.fill();
        const cx = x + w * (o.ball ? .5 : .5), cy = y + h * (o.ball ? .5 : .5);
        c.save(); c.translate(cx, cy); c.rotate(Math.atan2(h, w) * .9); FRA.dragon(c, w * .82, { flat: true, col: '#FFFFFF', t: o.t || 0, wave: .3 }); c.restore();
        if (o.ball) U.keShield(c, x + w * .74, y + h * .62, h * .42, { rot: .15 }); else U.keShield(c, cx + w * .02, cy + h * .04, h * .62, { rot: .15, rim: true }); } },
    { id: 'X2', a: 'PT', b: 'LK', name: 'PORTULANKA', asp: 1.5, fact: ['33.5 MILLION PEOPLE', '33,5 млн жителей'],
      flag(c, x, y, w, h, o = {}) {   // Sri Lanka's gold border; inside Portugal's green | red; the armillary sphere on the seam, the sword lion over it
        const b = h * .065; c.fillStyle = '#FFBE29'; c.fillRect(x, y, w, h); c.fillStyle = '#046A38'; c.fillRect(x + b, y + b, (w - 2 * b) * .4, h - 2 * b); c.fillStyle = '#DA291C'; c.fillRect(x + b + (w - 2 * b) * .4, y + b, (w - 2 * b) * .6, h - 2 * b);
        const sx = o.ball ? x + w * .3 : x + b + (w - 2 * b) * .4, sy = y + h * (o.ball ? .64 : .52), R = h * (o.ball ? .17 : .27), LS = h * (o.ball ? .32 : .5);
        c.save(); c.translate(sx, sy); c.strokeStyle = '#FFD700'; c.lineWidth = R * .1; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.lineWidth = R * .07;
        for (const [rx, ry, a] of [[R, R * .3, -.35], [R, R * .3, .35], [R * .32, R, 0]]) { c.beginPath(); c.ellipse(0, 0, rx, ry, a, 0, TAU); c.stroke(); } c.restore();
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) U.lkLion(c, sx + LS * .12 + dx * h * .012, sy - LS * .08 + dy * h * .012, LS, '#3A0A10');
        U.lkLion(c, sx + LS * .12, sy - LS * .08, LS); } },
    { id: 'X3', a: 'EG', b: 'MN', name: 'EGYGOLIA', asp: 2, fact: ['2.6 MILLION KM²', '2,6 млн км² площади'],
      flag(c, x, y, w, h, o = {}) {   // fix1 10.12: Mongolia's red hoist band with the Soyombo; the rest = Egypt's red / white / black with the gold Eagle on the white
        const hb = w * (o.ball ? .3 : .26); [['#CE1126', 0], ['#FFFFFF', 1], ['#000000', 2]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(x + hb, y + i * h / 3, w - hb, h / 3 + (i < 2 ? 1 : 0)); });
        c.fillStyle = '#DA2032'; c.fillRect(x, y, hb + 1, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + hb, y, Math.max(1, w * .004), h);
        U.soyombo(c, x + hb / 2, y + h * .5, h * (o.ball ? .62 : .72)); U.egEagle(c, x + hb + (w - hb) / 2, y + h / 2, h * (o.ball ? .3 : .28)); } },
    { id: 'X4', a: 'KR', b: 'JM', name: 'JAMAIKOREA', asp: 2, fact: ['55 MILLION PEOPLE', '55 млн жителей'],
      flag(c, x, y, w, h, o = {}) {   // Jamaica's gold saltire (green top / bottom, black hoist / fly) + Korea's taegeuk on a white disc in the centre
        c.fillStyle = '#009B3A'; c.fillRect(x, y, w, h); c.fillStyle = '#000000'; for (const k of [0, 1]) { c.beginPath(); c.moveTo(x + k * w, y); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x + k * w, y + h); c.closePath(); c.fill(); }
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = '#FED100'; c.lineWidth = h / 6.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); c.restore();
        const cx = x + w / 2, cy = y + h / 2, R = h * .24; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(cx, cy, R * 1.22, 0, TAU); c.fill(); c.strokeStyle = '#000000'; c.lineWidth = h * .012; c.stroke();
        c.save(); c.translate(cx, cy); c.rotate(Math.atan2(2, 3)); c.fillStyle = '#003478'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
        c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(0, 0, R, PI, 0); c.arc(R / 2, 0, R / 2, PI, 0, true); c.arc(-R / 2, 0, R / 2, 0, PI); c.fill(); c.restore(); } },
    { id: 'X5', a: 'LB', b: 'ZA', name: 'LEBAFRICA', asp: 1.5, fact: ['70 MILLION PEOPLE', '70 млн жителей'],
      flag(c, x, y, w, h, o = {}) {   // South Africa's Y flag + the Lebanese cedar (white-edged) on the green band
        U.ZA_FLAG(c, x, y, w, h); const cx = x + w * (o.ball ? .66 : .7), by = y + h * .86, s = h * .62;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) FRA.cedar(c, cx + dx * h * .02, by + dy * h * .02, s, { col: '#FFFFFF' });
        FRA.cedar(c, cx, by, s, { col: '#00A651' }); } },
    { id: 'X6', a: 'CY', b: 'PE', name: 'CYPERU', asp: 1.5, fact: ['1.3 MILLION KM²', '1,3 млн км² площади'],
      flag(c, x, y, w, h, o = {}) {   // Peru's red | white | red with Cyprus's copper island (+ the olive branches) in the white band
        V(['#D91023', '#FFFFFF', '#D91023'])(c, x, y, w, h); if (o.ball) { U.cyIsland(c, x + w * .5, y + h * .58, w * .12, h * .2); return; } const cy = y + h * .42;
        U.cyIsland(c, x + w / 2, cy, w * .15, h * .3); U.oliveBranch(c, x + w / 2, cy + h * .34, w * .13, PI + .35); U.oliveBranch(c, x + w / 2, cy + h * .34, w * .13, -.35); } },
  ];
  // long_fusion_1_order (owner 09.12): the NEW round order; the ids are renumbered so that N<k> = the newcomer of round k (gallery, bow, award follow it)
  // long_fusion_1_v2 (owner 10.12): 6 look-alike pairs out (SLOVAKENIA MEXITALY AUSZEALAND IVORLAND MALIBERIA CHADMANIA — kept in FUSED0, unused), 6 new in; new order
  const ORDER = ['NEPINDIA', 'BHUTENYA', 'NETHERMANY', 'SWISSMARK', 'PORTULANKA', 'EGYGOLIA', 'JAMAIKOREA', 'JAPLAND', 'LEBAFRICA', 'NORWEDEN', 'GREEKEY', 'CANAMERICA', 'CYPERU', 'MONADONESIA', 'BRAZENTINA', 'FRANGLAND'];
  const FUSED = ORDER.map((nm, i) => Object.assign({}, FUSED0.find(f => f.name === nm), { id: `N${i + 1}` }));
  const IDOF = {}; for (const f of FUSED) IDOF[f.name] = f.id;
  const BYID = {}; for (const f of FUSED) { BYID[f.id] = f; CLIB.add(f.id, { name: f.name, code: f.id, flag: f.flag, asp: f.asp, ballw: 1.02   /* the whole fused flag on the ball (cantons and emblems must show) */, mouth: 'grinT', brow: 'up', set: 'fused' }); }
  // ---------------- the newcomers' outfits: a mix of the parents' pieces (all 16 described in STORYBOARD_fusion_show_1.md §0b) ----------------
  const P2 = () => new Path2D(), strokeI = (c, w) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
  const sweScarf = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.86 * r, .44 * r); P.quadraticCurveTo(0, .78 * r, .86 * r, .44 * r); P.lineTo(.78 * r, .64 * r); P.quadraticCurveTo(0, .98 * r, -.78 * r, .64 * r); P.closePath();
    c.fillStyle = '#006AA7'; c.fill(P); c.save(); c.clip(P); c.fillStyle = '#FECC02'; c.fillRect(-r, .6 * r, 2 * r, .07 * r); c.restore(); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(P);
    const f = sin(t * 5), T = P2(); T.moveTo(-.48 * r, .74 * r); T.quadraticCurveTo(-.64 * r, .95 * r, -.58 * r + f * .03 * r, 1.16 * r); T.lineTo(-.76 * r + f * .03 * r, 1.12 * r); T.quadraticCurveTo(-.76 * r, .88 * r, -.66 * r, .68 * r); T.closePath();
    c.fillStyle = '#006AA7'; c.fill(T); c.save(); c.clip(T); c.fillStyle = '#FECC02'; c.fillRect(-r, 1.0 * r, r, .07 * r); c.restore(); c.stroke(T);
    c.fillStyle = '#FECC02'; for (let i = 0; i < 5; i++) { c.fillRect(-.78 * r + i * .045 * r + f * .03 * r, 1.12 * r, .025 * r, .08 * r); } c.restore(); };
  const NEW_WEAR = { [IDOF.NORWEDEN]: t => ({ over: [U.viking(t), sweScarf(t)] }) };
  for (const [id, fn] of Object.entries(NEW_WEAR)) CLIB.wear(id, 'national', fn);
  // v2 (10.12): the 6 new newcomers wear a mix of their parents' pieces (theme 'show'; the video runs CLIB.theme = 'show', the rest fall back to 'national')
  const olivePin = t => (c, r) => { U.oliveBranch(c, .55 * r, -.95 * r, .55 * r, -.9 + .05 * sin(t * 2), '#5A7A30', { olives: true, ink: true }); };
  const KID_WEAR = {
    BHUTENYA: t => ({ props: [U.gho(t), U.beadCollar(t)], over: [U.beadBand(t)] }),   // fix1: no dragon on the shoulder
    PORTULANKA: t => ({ under: [U.surfboard(t)], props: [U.ptScarf(t), (c, r) => FUF.glove(c, .86 * r, .1 * r, 1.04 * r, .1 * r, .3 * r, .2, 'fist')], busy: 'R' }),
    EGYGOLIA: t => { const n = CLIB.ward.EG.national(t); return { under: [...(n.under || [])], props: [U.deel(t)], over: [...(n.over || [])] }; },
    JAMAIKOREA: t => ({ under: [...(CLIB.ward.JM.national(t).under || [])], props: [U.kpopJacket(t)], over: [U.jmTam(t), U.headset(t)] }),
    LEBAFRICA: t => ({ props: [U.zaScarf(t), U.lbCedar(t)], over: [U.makarapa(t)], busy: 'R' }),
    CYPERU: t => ({ props: [U.poncho(t)], over: [U.chullo(t), olivePin(t)] }) };
  for (const [nm, fn] of Object.entries(KID_WEAR)) CLIB.wear(IDOF[nm], 'show', fn);
  CLIB.theme = 'show';  // ---------------- signs, badges, captions ----------------
  function plate(c, s, x, y, size = 44, o = {}) {   // a gold name plate on two little posts
    c.save(); c.font = `900 ${size}px "Arial Black"`; const w = c.measureText(s).width + size * 1.2, h = size * 1.5;
    c.fillStyle = grad(c, 0, y - h / 2, 0, y + h / 2, [[0, '#FFE58A'], [.5, '#E8B030'], [1, '#9A6A10']]); c.strokeStyle = '#3A2408'; c.lineWidth = size * .09;
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, size * .25); c.fill(); c.stroke();
    c.fillStyle = '#2A0E4A'; c.beginPath(); c.roundRect(x - w / 2 + size * .16, y - h / 2 + size * .16, w - size * .32, h - size * .32, size * .18); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText(s, x, y + size * .04);
    if (window.TL) TL.text(c, s, x - w / 2, y - h / 2, x + w / 2, y + h / 2); c.restore(); return w; }
  function badge(c, x, y, s, id) {   // the «child's» flag pinned on a parent's seat: a gold-rimmed round badge
    c.save(); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fillStyle = '#E8B030'; c.fill(); c.strokeStyle = '#3A2408'; c.lineWidth = s * .14; c.stroke();
    c.beginPath(); c.arc(x, y, s * .78, 0, TAU); c.clip(); const f = BYID[id], fw = s * 1.56 * Math.max(1, f.asp); f.flag(c, x - fw / 2, y - s * .78, fw, s * 1.56, {}); c.restore(); }
  function caption(c, s, x, y, size, o = {}) { return ARA.label(c, s, x, y, size, o); }
  function counter(c, n, k = 1) {   // «N / 16» on the gallery banner (inside the 5 % margin)
    c.save(); c.globalAlpha = k; ARA.label(c, `NEW COUNTRIES ${n} / 16`, 960, 98, 34, { fill: '#FFE680', stroke: '#2A0848', glow: 'rgba(255,120,240,.35)' }); c.restore(); }
  function rateIt(c, k, x = 960, y = 150) { if (k <= 0) return; c.save(); c.translate(x, y); const s = .7 + .3 * ease.io(cl(k * 1.4)); c.scale(s, s); c.globalAlpha = cl(k * 3);
    ARA.label(c, 'RATE IT /10', 0, 0, 72, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,220,80,.35)' }); c.restore(); }
  function countdown(c, n, k) { if (!n) return; c.save(); const s = 1.4 - .4 * ease.io(cl(k * 3)); c.translate(960, 230); c.scale(s, s); c.globalAlpha = cl((1 - k) * 4);
    ARA.label(c, String(n), 0, 0, 120, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,220,80,.5)' }); c.restore(); }
  return { seatOverlap, load, IMG, bg, lever, capsuleDoor, glassSheen, pipeFlow, machineGlow, flash, smoke, spot, dim, earth, earthSurface, mic, bowTie,
    FUSED, BYID, IDOF, plate, badge, caption, counter, rateIt, countdown, SEATS, PED, CAPS, PIPES, LEVER, PODIUM, STAGE, LAMPS, ROWS_L };
})();
