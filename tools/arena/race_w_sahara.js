// tools/arena/race_w_sahara.js — stage 2 SAHARA, drawn in code: a burning sky with a white sun and its rays, the pyramids far away in the haze,
// a camel caravan walking along a far dune ridge, two layers of dunes (lit crests, wind wisps), the road with sand drifts at its edges, heat haze
// shimmering over the asphalt (and «water» mirages on it), rocks, the soft-sand drift where Germany gets stuck, the oasis «espresso bar» mirage.
//   RSAH.back(c, cam, t, o) / RSAH.front(c, cam, t, o)   o = { mirage 0..1 (the oasis shown), mirX (world x), melt 0..1, trapX, trapW }
window.RSAH = (() => {
  const { INK, TAU, cl, lerp, hash, grad, rgrad, ln, map, lerp3, hexA, strip, ridge, ridgePath, road, nearKerb, glow } = RWC, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const KF = RLON.KF, KN = RLON.KN, L = RLON.LANES;
  function sky(c, cam, t) {
    c.fillStyle = grad(c, 0, 0, 0, 640, [[0, '#2F78D0'], [.45, '#78B4EA'], [.8, '#F3DDA6'], [1, '#FBE6B8']]); c.fillRect(0, 0, 1920, 1080);
    // the sun (screen-fixed, high right) + slow-turning rays + the white glare
    const sx = 1560, sy = 150; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .04; c.fillStyle = `rgba(255,240,190,${.05 + .025 * sin(t * 1.3 + i)})`; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + cos(a - .05) * 1400, sy + sin(a - .05) * 1400); c.lineTo(sx + cos(a + .05) * 1400, sy + sin(a + .05) * 1400); c.closePath(); c.fill(); }
    c.fillStyle = rgrad(c, sx, sy, 20, 420, [[0, 'rgba(255,252,230,.95)'], [.25, 'rgba(255,236,170,.45)'], [1, 'rgba(255,220,140,0)']]); c.beginPath(); c.arc(sx, sy, 420, 0, TAU); c.fill(); c.restore();
    c.fillStyle = '#FFFDF0'; c.beginPath(); c.arc(sx, sy, 72, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,240,180,.6)'; c.beginPath(); c.arc(sx, sy, 86, 0, TAU); c.fill();
    // thin high streaks of cloud
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { const x = ((i * 520 - cam.x * .02 - t * 10) % 2600 + 2600) % 2600 - 300, y = 70 + 40 * hash(i * 3); c.beginPath(); c.ellipse(x, y, 220, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 90, y + 16, 140, 7, 0, 0, TAU); c.fill(); } }
  // the pyramids (0.06): three at a time, sunlit left faces, shadow right faces, a haze in front
  function pyramids(c, cam) {
    const M = map(cam, .06), base = 520;
    strip(M, 3600, (i, x0) => { for (const [dx, h, k] of [[600, 300, 1], [1000, 230, .8], [1320, 150, .6]]) { if (hash(i * 5.1) < .25 && k < 1) continue;
      const X = M.X(x0 + dx), Y0 = M.Y(base), H = h * M.z, W = h * 1.55 * M.z;
      c.fillStyle = '#E8C58A'; c.beginPath(); c.moveTo(X - W, Y0); c.lineTo(X, Y0 - H); c.lineTo(X + W * .25, Y0); c.closePath(); c.fill();
      c.fillStyle = '#B98A55'; c.beginPath(); c.moveTo(X, Y0 - H); c.lineTo(X + W, Y0); c.lineTo(X + W * .25, Y0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120,80,40,.25)'; c.lineWidth = 1.2; for (let j = 1; j < 9; j++) { const u = j / 9; c.beginPath(); c.moveTo(X - W * u, Y0 - H * (1 - u)); c.lineTo(X + W * u, Y0 - H * (1 - u)); c.stroke(); } } });
    c.fillStyle = grad(c, 0, 380, 0, 560, [[0, 'rgba(251,230,184,0)'], [1, 'rgba(251,230,184,.75)']]); c.fillRect(0, 380, 1920, 190); }
  // the far dune ridge (0.15) with the camel caravan walking on it (their own pace, left → right)
  function caravan(c, cam, t) {
    const M = map(cam, .15); c.fillStyle = '#EBC07E'; ridgePath(c, M, 1.3, 26, 560, 1080); c.fill();
    const L0 = 9000, cx0 = ((t * 38) % L0 + L0) % L0 + Math.floor(M.wx(0) / L0) * L0 - 900;
    for (let k = 0; k < 7; k++) { const wx = cx0 + 1100 - k * 120, X = M.X(wx); if (X < -100 || X > 2020) continue; const Y = M.Y(ridge(wx, 1.3, 26, 560)) + 2, s = .62 * M.z, ph = t * 5 + k * 1.7;
      c.save(); c.translate(X, Y); c.scale(s, s); c.fillStyle = '#7A4E2C'; c.strokeStyle = '#7A4E2C'; c.lineWidth = 5; c.lineCap = 'round';
      for (let j = 0; j < 4; j++) { const a = sin(ph + j * PI / 2) * .35, hx = [-26, -14, 18, 30][j]; c.beginPath(); c.moveTo(hx, -46); c.lineTo(hx + 30 * sin(a), -4); c.stroke(); }
      c.beginPath(); c.ellipse(0, -62, 42, 20, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-4, -80, 18, 16, 0, 0, TAU); c.fill();   // body + hump
      c.beginPath(); c.moveTo(34, -66); c.quadraticCurveTo(52, -70, 54, -98); c.lineTo(66, -100); c.lineTo(64, -92); c.lineTo(56, -90); c.quadraticCurveTo(52, -64, 36, -56); c.closePath(); c.fill();   // neck + head
      if (k % 2 === 0) { c.fillStyle = '#3A5BA8'; c.beginPath(); c.ellipse(-4, -104, 9, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#F4F0E4'; c.beginPath(); c.arc(-4, -122, 8, 0, TAU); c.fill(); }   // a rider in blue, white turban
      c.restore(); } }
  // two dune layers (0.3 and 0.55): shaded slopes, lit crests, ripples, wind wisps off the crests
  function dunes(c, cam, t) {
    for (const [f, seed, amp, base, top, bot, crest] of [[.3, 2.1, 60, 590, '#F0B86A', '#D89A50', '#FFE2A8'], [.55, 3.7, 70, 625, '#E9A658', '#C98642', '#FFD896']]) {
      const M = map(cam, f); c.fillStyle = grad(c, 0, M.Y(base - amp), 0, M.Y(KF), [[0, top], [1, bot]]); ridgePath(c, M, seed, amp, base, M.Y(KF + 30)); c.fill();
      // the lit crest line + the dark lee side under it
      c.strokeStyle = crest; c.lineWidth = 4 * M.z; c.beginPath(); for (let sx = -20; sx <= 1960; sx += 24) { const y = M.Y(ridge(M.wx(sx), seed, amp, base)); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); } c.stroke();
      c.strokeStyle = 'rgba(150,90,40,.22)'; c.lineWidth = 2 * M.z; for (let k = 1; k < 4; k++) { c.beginPath(); for (let sx = -20; sx <= 1960; sx += 30) { const wx = M.wx(sx), y = M.Y(ridge(wx, seed, amp, base) + k * 16 + 5 * sin(wx * .02 + k)); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); } c.stroke(); }
      // wisps of sand blowing off the crests
      c.fillStyle = 'rgba(255,236,190,.35)'; for (let i = 0; i < 8; i++) { const sx = ((i * 290 + t * 140 * f) % 2200) - 140, y = M.Y(ridge(M.wx(sx), seed, amp, base)); for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(sx + j * 18 * M.z, y - j * 4 * M.z, 14 * M.z, 3 * M.z, -.2, 0, TAU); c.fill(); } } } }
  // the oasis mirage (road layer, beyond the far kerb): a pond, palms, a kiosk with a striped awning, a big cup sign; it trembles and melts
  function oasis(c, cam, t, o) {
    if (!(o.mirage > 0)) return; const M = map(cam, 1), z = M.z * 1.55, X = M.X(o.mirX); if (X < -1300 || X > 3200) return;   // fix3: the oasis ×1.55 (read at first glance)
    const a = o.mirage, melt = o.melt || 0;
    c.save(); c.globalAlpha = a * (1 - melt);
    // slices with a sideways wobble (the mirage shimmer; stronger while melting)
    const top = M.Y(KF) - 520 * z, bot = M.Y(KF + 4);
    c.beginPath(); c.rect(X - 700 * z, top - 20 * z, 1400 * z, bot - top + 24 * z); c.clip(); glow(c, X, M.Y(KF) - 200 * z, 700 * z, 'rgba(255,250,220,' + (.4 * (1 - melt)).toFixed(3) + ')');
    const sl = 8;
    for (let y = top; y < bot; y += sl * z) { c.save(); c.beginPath(); c.rect(X - 700 * z, y, 1400 * z, sl * z + 1); c.clip(); c.translate((6 + 40 * melt) * z * sin(y * .05 + t * 9), -melt * 40 * z * (1 - (y - top) / (bot - top)));
      drawOasis(c, X, M.Y(KF), z, t); c.restore(); }
    c.restore(); }
  function drawOasis(c, X, Y, z, t) {
    // the pond (blue, bright rim) + its reeds
    c.fillStyle = grad(c, 0, Y - 40 * z, 0, Y, [[0, '#5BC8F0'], [1, '#2A8CCB']]); c.beginPath(); c.ellipse(X, Y - 12 * z, 420 * z, 34 * z, 0, 0, TAU); c.fill(); ln(c, 3 * z, '#F7E3A8'); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++) c.fillRect(X + (-300 + i * 110) * z, Y - (16 + 8 * hash(i)) * z, 50 * z, 3 * z);
    // palms (curved trunks, fronds that sway)
    for (const [dx, h, lean] of [[-360, 300, -.25], [-250, 240, .15], [330, 280, .3]]) { const bx = X + dx * z, by = Y - 18 * z, tx = bx + lean * h * z, ty = by - h * z;
      ln(c, 18 * z, '#8A5A2E'); c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + lean * h * .2 * z, by - h * .6 * z, tx, ty); c.stroke(); ln(c, 3 * z, '#5E3A1A'); for (let k = 1; k < 8; k++) { const u = k / 8; const px = lerp(bx, tx, u) + lean * 10 * z * sin(u * PI), py = lerp(by, ty, u); c.beginPath(); c.moveTo(px - 9 * z, py); c.lineTo(px + 9 * z, py - 3 * z); c.stroke(); }
      for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * .5 + .06 * sin(t * 2 + k), L2 = (110 + 20 * hash(k)) * z; c.fillStyle = k % 2 ? '#2E9A3E' : '#46B84E'; c.beginPath(); c.moveTo(tx, ty);
        c.quadraticCurveTo(tx + cos(a - .3) * L2 * .6, ty + sin(a - .3) * L2 * .6 - 20 * z, tx + cos(a) * L2, ty + sin(a) * L2 + 30 * z); c.quadraticCurveTo(tx + cos(a + .2) * L2 * .5, ty + sin(a + .2) * L2 * .5, tx, ty); c.fill(); ln(c, 2.5 * z); c.stroke(); }
      c.fillStyle = '#6A3A1A'; for (const q of [-1, 1]) { c.beginPath(); c.arc(tx + q * 10 * z, ty + 10 * z, 9 * z, 0, TAU); c.fill(); } }
    // the kiosk: a counter, a striped awning (green-white-red), a giant cup on a pole with steam
    const kx = X - 60 * z, ky = Y - 30 * z;
    c.fillStyle = '#F4E6C8'; c.fillRect(kx - 110 * z, ky - 120 * z, 220 * z, 120 * z); ln(c, 3 * z); c.strokeRect(kx - 110 * z, ky - 120 * z, 220 * z, 120 * z);
    c.fillStyle = '#8A5A2E'; c.fillRect(kx - 118 * z, ky - 60 * z, 236 * z, 16 * z); c.strokeRect(kx - 118 * z, ky - 60 * z, 236 * z, 16 * z);
    for (let i = 0; i < 6; i++) { c.fillStyle = ['#1E9A48', '#FFFFFF', '#D8262E'][i % 3]; c.beginPath(); c.moveTo(kx + (-130 + i * 43.3) * z, ky - 170 * z); c.lineTo(kx + (-130 + (i + 1) * 43.3) * z, ky - 170 * z); c.lineTo(kx + (-130 + (i + 1) * 43.3) * z, ky - 128 * z);
      c.quadraticCurveTo(kx + (-130 + (i + .5) * 43.3) * z, ky - 112 * z, kx + (-130 + i * 43.3) * z, ky - 128 * z); c.closePath(); c.fill(); ln(c, 2 * z); c.stroke(); }
    // little cups on the counter
    for (let i = 0; i < 3; i++) { const cx = kx + (-60 + i * 60) * z, cy = ky - 62 * z; c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(cx - 11 * z, cy - 20 * z, 22 * z, 20 * z, 4 * z); c.fill(); ln(c, 2 * z); c.stroke(); }
    const px = kx + 170 * z; ln(c, 8 * z, '#6E6E78'); c.beginPath(); c.moveTo(px, ky); c.lineTo(px, ky - 230 * z); c.stroke();
    const cy = ky - 270 * z; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(px - 46 * z, cy - 34 * z); c.lineTo(px + 46 * z, cy - 34 * z); c.quadraticCurveTo(px + 42 * z, cy + 30 * z, px, cy + 36 * z); c.quadraticCurveTo(px - 42 * z, cy + 30 * z, px - 46 * z, cy - 34 * z); c.fill(); ln(c, 4 * z); c.stroke();
    ln(c, 7 * z); c.beginPath(); c.arc(px + 50 * z, cy - 6 * z, 16 * z, -1.4, 1.4); c.stroke(); c.fillStyle = '#4A220C'; c.beginPath(); c.ellipse(px, cy - 33 * z, 42 * z, 8 * z, 0, 0, TAU); c.fill();
    for (let k = 0; k < 3; k++) { const ph = (t * .8 + k / 3) % 1; c.strokeStyle = `rgba(255,255,255,${.8 * (1 - ph)})`; c.lineWidth = 6 * z; c.beginPath(); c.moveTo(px + (k - 1) * 22 * z, cy - 44 * z); c.quadraticCurveTo(px + (k - 1) * 22 * z + 16 * z * sin(ph * 6 + k), cy - (60 + ph * 40) * z, px + (k - 1) * 16 * z, cy - (70 + ph * 80) * z); c.stroke(); }
    glow(c, px, cy, 160 * z, 'rgba(255,240,200,.35)'); }
  // the road: pale asphalt, sand drifts over the edges, the soft-sand trap on the near lane, rocks along the far side, heat shimmer
  function roadL(c, cam, t, o) {
    const M = map(cam, 1), z = M.z, Y = M.Y;
    // the sand shoulder behind the far kerb
    c.fillStyle = grad(c, 0, Y(KF - 60), 0, Y(KF), [[0, '#E2A85E'], [1, '#D49A52']]); c.fillRect(0, Y(KF - 60), 1920, 62 * z);
    road(c, cam, { kerbF: '#D8B880', top: '#8E8476', bot: '#6E665A', grain: 'rgba(255,240,210,.08)', dash: 'rgba(255,246,220,.8)' });
    // sand drifts over the kerbs (waves of sand on the asphalt)
    strip(M, 700, (i, x) => { const X = M.X(x + 300 * hash(i)), w = (180 + 160 * hash(i * 3)) * z;
      c.fillStyle = 'rgba(226,176,104,.85)'; c.beginPath(); c.ellipse(X, Y(KF + 8), w, 18 * z, 0, 0, PI); c.fill();
      c.fillStyle = 'rgba(226,176,104,.8)'; c.beginPath(); c.ellipse(X + 260 * z, Y(KN - 2), w * .8, 22 * z, 0, PI, TAU); c.fill(); });
    // rocks on the shoulder
    strip(M, 900, (i, x) => { if (hash(i * 7) < .4) return; const X = M.X(x + 400 * hash(i * 2)), s = (.6 + .6 * hash(i * 9)) * z, y = Y(KF - 14);
      c.fillStyle = '#A0703E'; c.beginPath(); c.moveTo(X - 40 * s, y); c.lineTo(X - 30 * s, y - 34 * s); c.lineTo(X + 4 * s, y - 46 * s); c.lineTo(X + 38 * s, y - 22 * s); c.lineTo(X + 44 * s, y); c.closePath(); c.fill(); ln(c, 2.5 * z); c.stroke();
      c.fillStyle = 'rgba(255,220,160,.5)'; c.beginPath(); c.moveTo(X - 30 * s, y - 34 * s); c.lineTo(X + 4 * s, y - 46 * s); c.lineTo(X - 4 * s, y - 24 * s); c.closePath(); c.fill(); });
    // «water» mirages on the asphalt far ahead: pale blue shimmering streaks near the far kerb
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const sx = ((i * 370 - cam.x * .9 * z) % 2200 + 2200) % 2200 - 140; c.fillStyle = `rgba(170,210,255,${.10 + .05 * sin(t * 3 + i)})`; c.beginPath(); c.ellipse(sx, Y(KF + 26), 160 * z, 7 * z, 0, 0, TAU); c.fill(); } c.restore();
    // the soft-sand trap: a big sand mound over the near half of the road at trapX
    if (o.trapX != null) { const X = M.X(o.trapX), w = (o.trapW || 900) * z; if (X > -w && X < 1920 + w) {
      c.fillStyle = grad(c, 0, Y(L[1].y + 40), 0, Y(KN), [[0, '#F1C27A'], [1, '#D59A50']]); c.beginPath(); c.moveTo(X - w / 2, Y(KN)); c.bezierCurveTo(X - w * .35, Y(L[1].y + 70), X + w * .3, Y(L[1].y + 50), X + w / 2, Y(KN)); c.closePath(); c.fill();
      ln(c, 3 * z, 'rgba(150,95,40,.5)'); c.stroke(); c.strokeStyle = 'rgba(170,110,50,.35)'; c.lineWidth = 2 * z; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(X - w * (.38 - k * .05), Y(KN - 10 - k * 18)); c.quadraticCurveTo(X, Y(KN - 30 - k * 22), X + w * (.38 - k * .05), Y(KN - 10 - k * 18)); c.stroke(); } } } }
  function front(c, cam, t, o) {
    nearKerb(c, cam, { kerb: '#D8B880', g0: '#E0A858', g1: '#B67C3C' });
    const M = map(cam, 1), z = M.z, Y = M.Y;
    // ripples on the near sand
    c.strokeStyle = 'rgba(160,100,40,.3)'; c.lineWidth = 2 * z; strip(M, 260, (i, x) => { const X = M.X(x); c.beginPath(); c.moveTo(X, Y(KN + 30 + 30 * hash(i))); c.quadraticCurveTo(X + 60 * z, Y(KN + 20 + 30 * hash(i)), X + 130 * z, Y(KN + 30 + 30 * hash(i))); c.stroke(); });
    // blowing sand grains (screen space, drifting with the wind) + a warm heat veil
    c.fillStyle = 'rgba(255,226,170,.55)'; for (let i = 0; i < 70; i++) { const x = ((hash(i * 1.7) * 2200 - t * (300 + 300 * hash(i)) - cam.x * .2) % 2200 + 2200) % 2200 - 140, y = 300 + hash(i * 3.1) * 800 + 20 * sin(t * 2 + i); c.fillRect(x, y, 3 + 3 * hash(i), 1.6); }
    c.fillStyle = 'rgba(255,200,120,.06)'; c.fillRect(0, 0, 1920, 1080); }
  // the heat haze over the far road (drawn after the back, before the cars): wavy bright bands
  function haze(c, cam, t) { const M = map(cam, 1), Y = M.Y; c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(255,240,210,${.06 - k * .015})`; c.lineWidth = 10; c.beginPath(); for (let sx = -20; sx <= 1960; sx += 20) { const y = Y(KF - 20 - k * 30) + 5 * sin(sx * .03 + t * 6 + k); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); } c.stroke(); } c.restore(); }
  function back(c, cam, t, o) { sky(c, cam, t); pyramids(c, cam); caravan(c, cam, t); dunes(c, cam, t); oasis(c, cam, t, o); roadL(c, cam, t, o); haze(c, cam, t); }
  return { back, front };
})();
