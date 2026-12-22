// tools/arena/race_w_alps.js — stage 4 ALPS, drawn in code: a crisp blue sky, sharp white peaks (rock shading, glaciers), a big slope with
// a serpentine road, snow-laden firs and wooden chalets with smoking chimneys, a snowy road with tyre tracks and snowbanks, falling snow.
// THE AVALANCHE: o.slide 0..1 — the white mass pours down the big peak (mid layer); o.wave = { x, k } — the rolling snow wall on the road
// (front layer, chasing the pack; x = its front edge in world x).
//   RALP.back(c, cam, t, o) / RALP.front(c, cam, t, o)   RALP.snowball(c, X, Y, R, a, t) — the giant rolling snowball (Nigeria inside)
window.RALP = (() => {
  const { INK, TAU, cl, lerp, hash, grad, rgrad, ln, map, lerp3, hexA, strip, ridge, ridgePath, road, nearKerb, glow } = RWC, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const KF = RLON.KF, KN = RLON.KN;
  let STORM = 0;   // fix3: 0..1 — the sky and the rocks darken while the avalanche runs (white snow on a dark ground reads)
  function sky(c, cam, t) { c.fillStyle = grad(c, 0, 0, 0, 640, [[0, '#2F6FC8'], [.55, '#86BCEB'], [1, '#E6F2FB']]); c.fillRect(0, 0, 1920, 1080);
    if (STORM > 0) { c.fillStyle = grad(c, 0, 0, 0, 640, [[0, 'rgba(28,34,52,' + .92 * STORM + ')'], [.6, 'rgba(60,72,98,' + .85 * STORM + ')'], [1, 'rgba(120,135,160,' + .7 * STORM + ')']]); c.fillRect(0, 0, 1920, 1080); }
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 4; i++) { const x = ((i * 640 - cam.x * .03 - t * 8) % 2600 + 2600) % 2600 - 300, y = 90 + 50 * hash(i * 2); for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x + j * 60, y + 10 * sin(j * 2), 70, 26, 0, 0, TAU); c.fill(); } } }
  // jagged peaks: a strip of triangles-with-ridges; snow caps, rock faces lit from the left
  function peaks(c, cam, t, o) {
    const M = map(cam, .07), base = 560;
    strip(M, 1400, (i, x0) => { for (const [dx, h, w] of [[200, 380, 320], [700, 470, 360], [1150, 330, 300]]) { const X = M.X(x0 + dx + 80 * hash(i)), Y0 = M.Y(base), H = (h + 60 * hash(i * 3 + dx)) * M.z, Wd = w * M.z, tip = [X + 20 * M.z, Y0 - H];
      c.fillStyle = '#7C8EA6'; c.beginPath(); c.moveTo(X - Wd, Y0); c.lineTo(tip[0], tip[1]); c.lineTo(X + Wd, Y0); c.closePath(); c.fill();
      c.fillStyle = '#5B6C86'; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(X + Wd, Y0); c.lineTo(X + Wd * .2, Y0); c.lineTo(X + 40 * M.z, Y0 - H * .5); c.closePath(); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] - Wd * .38, tip[1] + H * .38); c.lineTo(tip[0] - Wd * .22, tip[1] + H * .32); c.lineTo(tip[0] - Wd * .1, tip[1] + H * .42); c.lineTo(tip[0] + Wd * .05, tip[1] + H * .3); c.lineTo(tip[0] + Wd * .2, tip[1] + H * .4); c.lineTo(tip[0] + Wd * .34, tip[1] + H * .34); c.closePath(); c.fill();
      c.fillStyle = 'rgba(190,210,235,.7)'; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] + Wd * .05, tip[1] + H * .3); c.lineTo(tip[0] + Wd * .2, tip[1] + H * .4); c.lineTo(tip[0] + Wd * .34, tip[1] + H * .34); c.closePath(); c.fill();
      // fix3: rock bands and cracks, an ink outline
      c.strokeStyle = 'rgba(40,50,68,.55)'; c.lineWidth = 2.5 * M.z; for (let k = 0; k < 5; k++) { const v = .45 + k * .11, y = tip[1] + H * v, half = Wd * v; c.beginPath(); c.moveTo(X - half * .8 + 20 * M.z * hash(i + k), y); c.lineTo(X - half * .3, y - 14 * M.z); c.lineTo(X + half * .1, y + 6 * M.z); c.stroke(); }
      c.fillStyle = 'rgba(30,40,58,.28)'; c.beginPath(); c.moveTo(tip[0] + 6 * M.z, tip[1] + H * .2); c.lineTo(X + Wd * .55, Y0); c.lineTo(X + Wd * .25, Y0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(30,38,55,.7)'; c.lineWidth = 3 * M.z; c.beginPath(); c.moveTo(X - Wd, Y0); c.lineTo(tip[0], tip[1]); c.lineTo(X + Wd, Y0); c.stroke();
      if (STORM > 0) { c.fillStyle = 'rgba(20,26,40,' + .45 * STORM + ')'; c.beginPath(); c.moveTo(X - Wd, Y0); c.lineTo(tip[0], tip[1]); c.lineTo(X + Wd, Y0); c.closePath(); c.fill(); } } });
    c.fillStyle = grad(c, 0, 420, 0, 580, [[0, 'rgba(230,242,252,0)'], [1, 'rgba(230,242,252,.6)']]); c.fillRect(0, 420, 1920, 170); }
  // the big slope (0.2): snowfields, a serpentine road with guardrails, firs, the avalanche pouring down from the summit (o.slide)
  let AVX = 3600;   // the summit of the avalanche in this layer's x (the scene puts the camera near it at the right time)
  function slope(c, cam, t, o) {
    const M = map(cam, .2), z = M.z, base = 600;
    c.fillStyle = grad(c, 0, M.Y(200), 0, M.Y(base), [[0, '#F4F8FC'], [1, '#D6E4F2']]); c.beginPath(); c.moveTo(-20, 1080);
    for (let sx = -20; sx <= 1960; sx += 20) { const wx = M.wx(sx); const y = 600 - 380 * Math.exp(-(((wx - AVX) / 900) ** 2)) - 120 * Math.exp(-(((((wx % 5200) + 5200) % 5200 - 1400) / 700) ** 2)) - 40 * sin(wx * .002); c.lineTo(sx, M.Y(y)); } c.lineTo(1960, 1080); c.closePath(); c.fill();
    // fix3: blue shadows in the snow (texture) and the dark rock couloir the avalanche pours down
    c.fillStyle = 'rgba(120,145,185,.28)'; strip(M, 700, (i, x) => { const X = M.X(x), Y = M.Y(470 + 90 * hash(i * 2.3)); c.beginPath(); c.moveTo(X - 260 * z, Y + 40 * z); c.quadraticCurveTo(X, Y - 50 * z, X + 300 * z, Y + 30 * z); c.quadraticCurveTo(X + 40 * z, Y + 10 * z, X - 260 * z, Y + 40 * z); c.fill(); });
    { const X = M.X(AVX); c.fillStyle = '#4A5870'; c.beginPath(); c.moveTo(X - 60 * z, M.Y(225)); c.quadraticCurveTo(X + 380 * z, M.Y(380), X + 840 * z, M.Y(600)); c.lineTo(X + 520 * z, M.Y(600)); c.quadraticCurveTo(X + 160 * z, M.Y(420), X - 110 * z, M.Y(250)); c.closePath(); c.fill(); ln(c, 3 * z, 'rgba(30,38,55,.8)'); c.stroke();
      c.fillStyle = 'rgba(30,38,55,.35)'; for (let k = 0; k < 7; k++) { const u = k / 7; c.beginPath(); c.arc(X + (0 + 700 * u) * z, M.Y(250 + 330 * u), (14 + 10 * hash(k)) * z, 0, TAU); c.fill(); } }
    // rock bands on the slope
    c.fillStyle = 'rgba(110,125,150,.5)'; strip(M, 500, (i, x) => { if (hash(i) < .5) return; const X = M.X(x), Y = M.Y(400 + 120 * hash(i * 2)); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 90 * z, Y - 20 * z); c.lineTo(X + 140 * z, Y + 10 * z); c.lineTo(X + 40 * z, Y + 16 * z); c.closePath(); c.fill(); });
    // the serpentine: zigzag road with a guardrail up the slope
    strip(M, 2600, (i, x) => { const X = M.X(x + 900); ln(c, 9 * z, '#9AA4B4'); c.beginPath(); c.moveTo(X - 300 * z, M.Y(590)); for (let k = 0; k < 5; k++) { c.lineTo(X + (k % 2 ? -300 : 300) * z, M.Y(560 - k * 55)); } c.stroke(); ln(c, 2.5 * z, '#5A6474'); c.stroke(); });
    // the avalanche pouring down from the summit
    if (o.slide > 0) { const X = M.X(AVX), k = o.slide; c.fillStyle = '#FFFFFF';
      for (let i = 0; i < 60; i++) { const u = i / 60, d = u * k, x = X + (-60 + 820 * d + 80 * sin(i * 1.7)) * z, y = M.Y(225 + 370 * d) + 20 * sin(i * 2.3 + t * 3) * z, R = (55 + 120 * d + 30 * hash(i)) * z; if (u > k) continue; c.fillStyle = 'rgba(105,130,170,.95)'; c.beginPath(); c.arc(x + R * .14, y + R * .16, R * 1.04, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,40,62,.85)'; c.lineWidth = 4 * z; c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.strokeStyle = 'rgba(90,120,165,.9)'; c.lineWidth = 3 * z; c.beginPath(); c.arc(x, y, R, -2.6, -.4); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(X + 260 * k * z, M.Y(225 + 180 * k), 260 * k * z + 10, 120 * k * z + 10, .5, 0, TAU); c.fill(); }
    // firs on the slope (small, snowy)
    strip(M, 140, (i, x) => { if (hash(i * 4.1) < .35) return; const X = M.X(x + 60 * hash(i)), Y = M.Y(560 + 50 * hash(i * 7)); fir(c, X, Y, (.45 + .2 * hash(i)) * z); }); }
  function fir(c, x, y, s) { c.fillStyle = '#5A3A22'; c.fillRect(x - 6 * s, y - 20 * s, 12 * s, 22 * s);
    for (let k = 0; k < 3; k++) { const w = (60 - k * 15) * s, yy = y - 20 * s - k * 40 * s; c.fillStyle = '#1F5A3A'; c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x, yy - 70 * s); c.lineTo(x + w, yy); c.closePath(); c.fill(); ln(c, 2 * s); c.stroke();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x - w * .8, yy - 6 * s); c.quadraticCurveTo(x, yy - 30 * s, x + w * .8, yy - 6 * s); c.quadraticCurveTo(x, yy - 16 * s, x - w * .8, yy - 6 * s); c.fill(); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x - 12 * s, y - 120 * s); c.lineTo(x, y - 150 * s); c.lineTo(x + 12 * s, y - 120 * s); c.closePath(); c.fill(); }
  // chalets and firs (0.48)
  function village(c, cam, t) {
    const M = map(cam, .48), z = M.z, base = KF - 12;
    c.fillStyle = grad(c, 0, M.Y(base - 70), 0, M.Y(base + 10), [[0, '#EAF2FA'], [1, '#CFDDEC']]); c.fillRect(0, M.Y(base - 70), 1920, 90 * z);
    strip(M, 620, (i, x) => { const X = M.X(x + 120 * hash(i)), Y = M.Y(base);
      if (hash(i * 3.1) > .35) chalet(c, X, Y, z, t, i); for (let k = 0; k < 3; k++) fir(c, X + (260 + k * 70) * z, Y + 4 * z, (.8 + .3 * hash(i * 5 + k)) * z); }); }
  function chalet(c, X, Y, z, t, i) { const w = 220 * z, h = 120 * z;
    c.fillStyle = grad(c, X, 0, X + w, 0, [[0, '#9A5A2C'], [1, '#6E3C18']]); c.fillRect(X, Y - h, w, h); ln(c, 3 * z); c.strokeRect(X, Y - h, w, h);
    c.strokeStyle = 'rgba(50,25,10,.4)'; c.lineWidth = 2 * z; for (let y = Y - h + 14 * z; y < Y; y += 14 * z) { c.beginPath(); c.moveTo(X, y); c.lineTo(X + w, y); c.stroke(); }
    c.fillStyle = '#FFFFFF'; c.fillRect(X, Y - h * .48, w, 8 * z);   // the balcony rail
    for (let k = 0; k < 3; k++) { const wx = X + (24 + k * 68) * z, wy = Y - h + 24 * z; c.fillStyle = '#FFD27A'; c.fillRect(wx, wy, 36 * z, 30 * z); glow(c, wx + 18 * z, wy + 15 * z, 50 * z, 'rgba(255,200,110,.35)'); ln(c, 2 * z); c.strokeRect(wx, wy, 36 * z, 30 * z); c.fillStyle = '#C8261E'; c.fillRect(wx - 8 * z, wy, 7 * z, 30 * z); c.fillRect(wx + 37 * z, wy, 7 * z, 30 * z); }
    c.fillStyle = '#5A3A22'; c.beginPath(); c.moveTo(X - 30 * z, Y - h); c.lineTo(X + w / 2, Y - h - 80 * z); c.lineTo(X + w + 30 * z, Y - h); c.closePath(); c.fill(); ln(c, 3 * z); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(X - 34 * z, Y - h + 2 * z); c.lineTo(X + w / 2, Y - h - 86 * z); c.lineTo(X + w + 34 * z, Y - h + 2 * z); c.lineTo(X + w + 20 * z, Y - h - 14 * z); c.lineTo(X + w / 2, Y - h - 70 * z); c.lineTo(X - 20 * z, Y - h - 14 * z); c.closePath(); c.fill(); ln(c, 2 * z); c.stroke();
    c.fillStyle = '#6E6E78'; c.fillRect(X + w * .72, Y - h - 66 * z, 18 * z, 40 * z);
    for (let k = 0; k < 4; k++) { const ph = (t * .35 + k / 4 + hash(i)) % 1; c.fillStyle = `rgba(240,244,250,${.6 * (1 - ph)})`; c.beginPath(); c.arc(X + w * .72 + 9 * z + 30 * ph * z, Y - h - 70 * z - 90 * ph * z, (10 + 22 * ph) * z, 0, TAU); c.fill(); } }
  function roadL(c, cam, t) { const M = map(cam, 1), z = M.z, Y = M.Y;
    road(c, cam, { kerbF: '#F4F8FC', top: '#7C8494', bot: '#5E6676', grain: 'rgba(255,255,255,.12)', dash: 'rgba(255,255,255,.7)' });
    // tyre tracks (pale) along the lanes + snow patches + the far snowbank
    for (const ly of RLON.LANES.map(l => l.y)) { c.fillStyle = 'rgba(235,242,250,.35)'; c.fillRect(0, Y(ly - 4), 1920, 5 * z); c.fillRect(0, Y(ly + 14), 1920, 5 * z); }
    strip(M, 380, (i, x) => { c.fillStyle = 'rgba(245,250,255,.75)'; c.beginPath(); c.ellipse(M.X(x + 200 * hash(i)), Y(KF + 30 + (KN - KF - 60) * hash(i * 3)), (60 + 60 * hash(i * 5)) * z, 10 * z, 0, 0, TAU); c.fill(); });
    c.fillStyle = '#FFFFFF'; strip(M, 200, (i, x) => { c.beginPath(); c.ellipse(M.X(x + 50 * hash(i)), Y(KF - 2), (120 + 40 * hash(i)) * z, 22 * z, 0, PI, TAU); c.fill(); }); }
  // the rolling avalanche wall on the road (in front of the cars): billows of snow, its front at o.wave.x
  function wave(c, cam, t, w) { if (!w || !(w.k > 0)) return; const M = map(cam, 1), z = M.z, Xf = M.X(w.x); if (Xf < -200) return; if (window.RACE_PROPS) RACE_PROPS.push({ x0: Math.max(0, Xf - 900 * z), y0: M.Y(RLON.KF - 260), x1: Xf + 60 * z, y1: M.Y(RLON.KN) });
    c.save(); c.globalAlpha = w.k;
    c.fillStyle = grad(c, 0, M.Y(KF - 560), 0, M.Y(KN + 80), [[0, '#FFFFFF'], [.55, '#D2DEEE'], [1, '#9FB3CF']]); c.beginPath(); c.moveTo(-20, M.Y(KN + 80)); c.lineTo(-20, M.Y(KF - 520)); c.lineTo(Xf - 200 * z, M.Y(KF - 560)); c.quadraticCurveTo(Xf + 120 * z, M.Y(KF - 200), Xf + 40 * z, M.Y(KN + 80)); c.closePath(); c.fill();
    for (let i = 0; i < 34; i++) { const u = hash(i * 1.9), x = Xf - (40 + 900 * u) * z + 40 * z * sin(t * 4 + i), y = M.Y(KF - 500 + 1100 * hash(i * 3.3)) + 30 * z * cos(t * 3 + i), R = (90 + 110 * hash(i * 5.1)) * z * (1 - .4 * u);
      c.fillStyle = 'rgba(110,135,175,.9)'; c.beginPath(); c.arc(x + R * .12, y + R * .15, R, 0, TAU); c.fill(); c.fillStyle = i % 3 ? '#FFFFFF' : '#E2ECF8'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,40,62,.8)'; c.lineWidth = 4 * z; c.beginPath(); c.arc(x, y, R, -2.9, -.2); c.stroke(); }
    c.strokeStyle = 'rgba(30,40,62,.85)'; c.lineWidth = 6 * z; c.beginPath(); c.moveTo(Xf - 200 * z, M.Y(KF - 560)); c.quadraticCurveTo(Xf + 120 * z, M.Y(KF - 200), Xf + 40 * z, M.Y(KN + 80)); c.stroke();
    // spray at the front
    c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 40; i++) { const ph = (t * 1.6 + hash(i)) % 1, x = Xf + (20 + 200 * ph) * z, y = M.Y(KF - 400 + 1000 * hash(i * 7.7)) - 80 * ph * z; c.beginPath(); c.arc(x, y, (6 + 10 * (1 - ph)) * z, 0, TAU); c.fill(); }
    c.restore(); }
  // the giant snowball: lumpy white sphere rolling (angle a), with bits of the bus sticking out (wheels, a speaker, a window) and snow dust
  function snowball(c, X, Y, R, a, t, face) {
    c.save(); c.translate(X, Y - R);
    c.fillStyle = 'rgba(30,40,60,.25)'; c.beginPath(); c.ellipse(0, R * .98, R * .9, R * .12, 0, 0, TAU); c.fill();
    c.rotate(a);
    // the bits sticking out (behind the ball's rim)
    const bits = [[.2, 'wheel'], [1.9, 'spk'], [3.4, 'wheel'], [4.6, 'win']];
    for (const [b, k] of bits) { const bx = cos(b) * R * .92, by = sin(b) * R * .92; c.save(); c.translate(bx, by); c.rotate(b);
      if (k === 'wheel') { c.fillStyle = '#1C1B22'; c.beginPath(); c.arc(0, 0, R * .2, 0, TAU); c.fill(); c.fillStyle = '#B0B6C0'; c.beginPath(); c.arc(0, 0, R * .09, 0, TAU); c.fill(); }
      if (k === 'spk') { c.fillStyle = '#22222A'; c.fillRect(-R * .15, -R * .15, R * .3, R * .3); c.fillStyle = '#555'; c.beginPath(); c.arc(0, 0, R * .09, 0, TAU); c.fill(); }
      if (k === 'win') { c.fillStyle = '#F2C21A'; c.fillRect(-R * .2, -R * .12, R * .4, R * .24); c.fillStyle = '#6FA8D8'; c.fillRect(-R * .14, -R * .07, R * .28, R * .14); }
      c.restore(); }
    const bitsTop = () => { for (const [b, k] of bits) { const bx = cos(b) * R * 1.02, by = sin(b) * R * 1.02; c.save(); c.translate(bx, by); c.rotate(b); const q = R * 1.4;
      if (k === 'wheel') { c.fillStyle = '#1C1B22'; c.beginPath(); c.arc(0, 0, q * .2, 0, TAU); c.fill(); c.fillStyle = '#B0B6C0'; c.beginPath(); c.arc(0, 0, q * .09, 0, TAU); c.fill(); ln(c, R * .02); c.beginPath(); c.arc(0, 0, q * .2, 0, TAU); c.stroke(); }
      if (k === 'spk') { c.fillStyle = '#22222A'; c.fillRect(-q * .16, -q * .16, q * .32, q * .32); c.fillStyle = '#666'; c.beginPath(); c.arc(0, 0, q * .1, 0, TAU); c.fill(); ln(c, R * .02); c.strokeRect(-q * .16, -q * .16, q * .32, q * .32); }
      if (k === 'win') { c.fillStyle = '#F2C21A'; c.fillRect(-q * .22, -q * .13, q * .44, q * .26); c.fillStyle = '#6FA8D8'; c.fillRect(-q * .15, -q * .08, q * .3, q * .16); ln(c, R * .02); c.strokeRect(-q * .22, -q * .13, q * .44, q * .26); }
      c.restore(); } };
    const g = rgrad(c, -R * .35, -R * .35, R * .1, R * 1.1, [[0, '#FFFFFF'], [.6, '#EAF2FB'], [1, '#B9CBE0']]); c.fillStyle = g; c.beginPath();
    for (let k = 0; k <= 36; k++) { const q = k / 36 * TAU, rr = R * (1 + .05 * sin(q * 5) + .03 * sin(q * 9)); k ? c.lineTo(cos(q) * rr, sin(q) * rr) : c.moveTo(cos(q) * rr, sin(q) * rr); } c.closePath(); c.fill(); ln(c, R * .025); c.stroke();
    c.strokeStyle = 'rgba(150,175,205,.6)'; c.lineWidth = R * .02; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(0, 0, R * (.3 + .1 * k), k, k + 1.2); c.stroke(); }
    bitsTop(); c.restore();
    if (face) face(X + R * .15 * sin(a * .3), Y - R * 1.05, R * .32);
    // snow dust behind
    c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 16; i++) { const ph = (t * 2 + hash(i)) % 1; c.beginPath(); c.arc(X - R * (1 + ph * 1.2), Y - R * (.1 + .9 * hash(i * 3)) - 40 * ph, R * .12 * (1 - ph) + 2, 0, TAU); c.fill(); } }
  function front(c, cam, t, o) { nearKerb(c, cam, { kerb: '#FFFFFF', g0: '#EEF4FA', g1: '#C8D8EA' });
    const M = map(cam, 1), z = M.z, Y = M.Y;
    c.fillStyle = '#FFFFFF'; strip(M, 260, (i, x) => { c.beginPath(); c.ellipse(M.X(x + 80 * hash(i)), Y(KN + 6), (110 + 50 * hash(i)) * z, 26 * z, 0, PI, TAU); c.fill(); });
    wave(c, cam, t, o.wave);
    // falling snow: three depths
    for (const [n, r, sp, al] of [[90, 2, 60, .7], [60, 3.5, 90, .85], [30, 6, 140, .95]]) { c.fillStyle = `rgba(255,255,255,${al})`; for (let i = 0; i < n; i++) { const ph = (t * sp / 1100 + hash(i * 2.9 + n)) % 1, x = ((hash(i * 1.37 + n) * 2200 - cam.x * .3 * (r / 3.5) + 40 * sin(t + i)) % 2200 + 2200) % 2200 - 140, y = ph * 1180 - 60; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
    c.fillStyle = 'rgba(220,235,250,.06)'; c.fillRect(0, 0, 1920, 1080); }
  function back(c, cam, t, o) { AVX = o.avx ?? 3600; STORM = o.storm || 0; sky(c, cam, t); peaks(c, cam, t, o); slope(c, cam, t, o); village(c, cam, t); roadL(c, cam, t); }
  return { back, front, snowball, fir, AVX };
})();
