// tools/arena/race_w_amazon.js — stage 3 AMAZON, drawn in code: a humid green-gold sky with light shafts through the mist, misty jungle hills,
// a wall of canopy, near trees with buttress roots and swaying lianas, macaws perched on the branches (one flaps now and then), flowers,
// a red-earth road that ENDS in the wide brown-green river (the cars float across), sun glints and ripples, the far bank.
//   RAMA.back(c, cam, t, o) / RAMA.front(c, cam, t, o)   o = { riv: [x0, x1] (world x of the water), monkeyX }
//   RAMA.water(c, X, Y, w, sc, t, v) — the water in front of a floating car (scene: after each car, so the near lanes cover the far ones)
window.RAMA = (() => {
  const { INK, TAU, cl, lerp, hash, grad, rgrad, ln, map, lerp3, hexA, strip, ridge, ridgePath, road, nearKerb, glow } = RWC, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const KF = RLON.KF, KN = RLON.KN, L = RLON.LANES;
  function sky(c, cam, t) {
    c.fillStyle = grad(c, 0, 0, 0, 640, [[0, '#4FA7A0'], [.5, '#A9D8B0'], [1, '#F2EBC0']]); c.fillRect(0, 0, 1920, 1080);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = 300 + i * 300 - (cam.x * .02) % 300; c.fillStyle = `rgba(255,250,210,${.06 + .03 * sin(t * .7 + i)})`; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + 90, -20); c.lineTo(x + 420, 900); c.lineTo(x + 230, 900); c.closePath(); c.fill(); } c.restore();
    glow(c, 1300, 120, 380, 'rgba(255,248,200,.6)'); }
  function hills(c, cam, t) {
    for (const [f, seed, amp, base, col] of [[.06, 1.1, 90, 470, '#6FA79A'], [.14, 2.7, 80, 520, '#4F8C6E']]) { const M = map(cam, f); c.fillStyle = col; ridgePath(c, M, seed, amp, base, 1080); c.fill();
      c.fillStyle = 'rgba(230,245,235,.35)'; c.fillRect(0, M.Y(base - 10), 1920, 40 * M.z); }
    // the canopy wall (0.28): clusters of round crowns, lit tops, dark gaps
    const M = map(cam, .28); c.fillStyle = '#2F6B3A'; c.fillRect(0, M.Y(560), 1920, 1080);
    strip(M, 120, (i, x) => { const X = M.X(x + 50 * hash(i)), Y = M.Y(560 - 40 * hash(i * 3.3)), R = (60 + 40 * hash(i * 1.7)) * M.z;
      c.fillStyle = ['#2E7A3C', '#3C8C44', '#2A6E36', '#4C9A4A'][i & 3]; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill();
      c.fillStyle = 'rgba(200,240,150,.25)'; c.beginPath(); c.arc(X - R * .25, Y - R * .35, R * .45, 0, TAU); c.fill(); });
    c.fillStyle = grad(c, 0, M.Y(520), 0, M.Y(640), [[0, 'rgba(225,240,225,0)'], [1, 'rgba(225,240,225,.55)']]); c.fillRect(0, M.Y(520), 1920, 130 * M.z); }
  // the near trees (0.55): trunks with buttress roots, lianas, leaves, flowers, macaws on the branches
  const MAC = [['#E0262A', '#F2C21A', '#1F5FD0'], ['#1E7FD8', '#F2C21A', '#1C3F80'], ['#E0262A', '#2FA84F', '#1F5FD0']];
  function trees(c, cam, t, o) {
    const M = map(cam, .55), z = M.z, base = KF - 10;
    strip(M, 760, (i, x) => { const X = M.X(x + 200 * hash(i * 2.3)), w = (60 + 30 * hash(i)) * z, Y0 = M.Y(base), top = M.Y(120);
      // trunk + roots
      c.fillStyle = grad(c, X - w, 0, X + w, 0, [[0, '#6E4A2C'], [.5, '#8E6640'], [1, '#4A2E18']]); c.beginPath(); c.moveTo(X - w * .6, top); c.lineTo(X + w * .6, top); c.lineTo(X + w * .7, Y0 - 60 * z); c.quadraticCurveTo(X + w * 1.8, Y0 - 10 * z, X + w * 2.2, Y0); c.lineTo(X - w * 2.2, Y0); c.quadraticCurveTo(X - w * 1.8, Y0 - 10 * z, X - w * .7, Y0 - 60 * z); c.closePath(); c.fill(); ln(c, 3 * z); c.stroke();
      c.strokeStyle = 'rgba(40,25,10,.35)'; c.lineWidth = 2 * z; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(X + (-.4 + k * .27) * w, top); c.lineTo(X + (-.45 + k * .3) * w, Y0 - 70 * z); c.stroke(); }
      // a branch to the right with leaves; a macaw on it (every other tree)
      const bx = X + w * .5, by = M.Y(260 + 60 * hash(i * 4.4)); ln(c, 16 * z, '#6E4A2C'); c.beginPath(); c.moveTo(bx, by + 30 * z); c.quadraticCurveTo(bx + 120 * z, by - 10 * z, bx + 260 * z, by); c.stroke(); ln(c, 2.5 * z); c.stroke();
      for (let k = 0; k < 6; k++) leaf(c, bx + (40 + k * 40) * z, by - 4 * z + 6 * z * sin(k), 34 * z, -1.2 + k * .5 + .08 * sin(t * 1.5 + k), k % 2 ? '#3FA34A' : '#2E8A3A');
      if (i % 2 === 0) macaw(c, bx + 190 * z, by - 6 * z, z * .9, t + i, MAC[(i / 2 & 3) % 3]);
      // lianas hanging from the canopy (sway)
      for (let k = 0; k < 3; k++) { const lx = X + (-140 + k * 150) * z, len = (260 + 160 * hash(i * 3 + k)) * z, sw = 18 * z * sin(t * 1.1 + k + i); ln(c, 5 * z, '#3B6E2A'); c.beginPath(); c.moveTo(lx, top - 40 * z); c.quadraticCurveTo(lx + sw, top + len * .5, lx + sw * 1.6, top + len); c.stroke();
        for (let q = 1; q < 5; q++) leaf(c, lx + sw * q / 3, top + len * q / 5, 16 * z, .6 * (q % 2 ? 1 : -1), '#4CAF50'); }
      // flowers at the roots
      for (let k = 0; k < 4; k++) { const fx = X + (-180 + k * 110) * z, fy = Y0 - 6 * z; c.fillStyle = ['#FF5C8A', '#FF9A2E', '#FFFFFF', '#E040FB'][k]; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; c.beginPath(); c.ellipse(fx + cos(a) * 9 * z, fy + sin(a) * 9 * z, 7 * z, 4 * z, a, 0, TAU); c.fill(); } c.fillStyle = '#FFE14D'; c.beginPath(); c.arc(fx, fy, 4 * z, 0, TAU); c.fill(); } });
    // the canopy top band (the trees' crowns over the frame top)
    c.fillStyle = '#245E2E'; strip(M, 90, (i, x) => { const X = M.X(x), R = (70 + 40 * hash(i)) * z; c.beginPath(); c.arc(X, M.Y(70) - R * .3, R, 0, TAU); c.fill(); }); }
  // fix3: dense undergrowth (0.8) right behind the far kerb — palms with fronds, banana/monstera leaves, ferns, heliconia and hibiscus flowers
  function palm(c, X, Y0, h, z, t, k) { ln(c, 12 * z, '#7A5A34'); c.beginPath(); c.moveTo(X, Y0); c.quadraticCurveTo(X + 30 * z, Y0 - h * .5, X + 10 * z, Y0 - h); c.stroke(); ln(c, 2.5 * z); c.stroke();
    for (let q = 0; q < 7; q++) { const a = -PI + q / 6 * PI + .05 * sin(t + q + k); for (let r = 1; r <= 6; r++) leaf(c, X + 10 * z + cos(a) * r * 26 * z, Y0 - h + sin(a) * r * 16 * z + r * r * 1.6 * z, 22 * z, a + PI / 2 * (r % 2 ? .7 : -.7), q % 2 ? '#3FA34A' : '#2C8A3A'); } }
  function bigLeaf(c, x, y, s, a, col, cut) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .5, -s * .6, s * 1.3, -s * .4, s * 1.5, 0); c.bezierCurveTo(s * 1.3, s * .4, s * .5, s * .6, 0, 0); c.fill(); c.strokeStyle = 'rgba(16,50,20,.75)'; c.lineWidth = s * .04; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 1.45, 0); for (let q = 1; q < 6; q++) { c.moveTo(s * q * .24, 0); c.lineTo(s * (q * .24 + .16), -s * .3); c.moveTo(s * q * .24, 0); c.lineTo(s * (q * .24 + .16), s * .3); } c.stroke();
    if (cut) { c.fillStyle = 'rgba(30,90,40,1)'; for (let q = 1; q < 5; q++) { c.beginPath(); c.ellipse(s * q * .28, -s * .22, s * .05, s * .03, 0, 0, TAU); c.fill(); } } c.restore(); }
  function under(c, cam, t) { const M = map(cam, .8), z = M.z, Y0 = M.Y(KF - 6);
    // a darker green mass first (no gaps down to the kerb)
    c.fillStyle = '#245A2C'; c.beginPath(); c.moveTo(-20, Y0 + 10); for (let sx = -20; sx <= 1960; sx += 30) c.lineTo(sx, Y0 - (200 + 80 * Math.abs(sin(M.wx(sx) * .006)) + 40 * hash(Math.floor(M.wx(sx) / 30))) * z); c.lineTo(1960, Y0 + 10); c.closePath(); c.fill();
    strip(M, 560, (i, x) => { const X = M.X(x + 120 * hash(i * 1.3));
      if (i % 2 === 0) palm(c, X + 220 * z, Y0, (380 + 120 * hash(i)) * z, z, t, i);
      for (let k = 0; k < 5; k++) { const lx = X + (k * 110 + 20) * z, a = -PI / 2 - .7 + k * .35 + .04 * sin(t + k + i); bigLeaf(c, lx, Y0 - 120 * z, (110 + 40 * hash(i * 3 + k)) * z, a, ['#1F6A2C', '#2A7A34', '#33883A'][(k + i) % 3], k % 2 === 0); }
      for (let k = 0; k < 7; k++) { const lx = X + (k * 70 - 40) * z, a = -PI / 2 - .9 + k * .3 + .05 * sin(t * 1.2 + k + i); bigLeaf(c, lx, Y0 + 4 * z, (110 + 50 * hash(i * 7 + k)) * z, a, ['#2E8A3A', '#3FA34A', '#4CB050', '#257A34'][(k + i) & 3], k % 3 === 1); }
      for (let k = 0; k < 9; k++) { const fx = X + (30 + k * 55) * z, a = -PI / 2 + (k - 4) * .22; ln(c, 4 * z, '#3B7A2A'); c.beginPath(); c.moveTo(fx, Y0); c.quadraticCurveTo(fx + cos(a) * 40 * z, Y0 + sin(a) * 60 * z, fx + cos(a) * 70 * z, Y0 + sin(a) * 80 * z); c.stroke(); }
      // heliconia (red-yellow lobster claws) and hibiscus
      const hx = X + 300 * z, hy = Y0 - 190 * z; ln(c, 5 * z, '#2E6A26'); c.beginPath(); c.moveTo(hx, Y0); c.lineTo(hx, hy - 40 * z); c.stroke();
      for (let q = 0; q < 5; q++) { const yy = hy + q * 18 * z, d = q % 2 ? 1 : -1; c.fillStyle = '#E8231E'; c.beginPath(); c.moveTo(hx, yy); c.quadraticCurveTo(hx + d * 30 * z, yy - 6 * z, hx + d * 34 * z, yy - 22 * z); c.lineTo(hx, yy - 10 * z); c.closePath(); c.fill(); ln(c, 2 * z); c.stroke(); c.fillStyle = '#FFD23C'; c.fillRect(hx + d * 28 * z - 3 * z, yy - 22 * z, 6 * z, 6 * z); }
      for (const [dx, dy, col] of [[120, -110, '#FF4F8A'], [440, -90, '#FF8A2E'], [520, -170, '#E040FB'], [230, -200, '#FFFFFF']]) { const fx = X + dx * z, fy = Y0 + dy * z; c.fillStyle = col; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU + .3; c.beginPath(); c.ellipse(fx + cos(a) * 13 * z, fy + sin(a) * 13 * z, 12 * z, 8 * z, a, 0, TAU); c.fill(); } ln(c, 2 * z); c.fillStyle = '#FFE14D'; c.beginPath(); c.arc(fx, fy, 5 * z, 0, TAU); c.fill(); } }); }
  function leaf(c, x, y, s, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .5, -s * .45, s * 1.4, 0); c.quadraticCurveTo(s * .5, s * .45, 0, 0); c.fill(); c.strokeStyle = 'rgba(20,60,20,.6)'; c.lineWidth = s * .06; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 1.3, 0); c.stroke(); c.restore(); }
  // a macaw perched (side view, facing left), the wings flap now and then
  function macaw(c, x, y, s, t, [body, wing, tail]) { const fl = Math.max(0, sin(t * 1.3)) > .97 ? sin(t * 40) : 0; c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = tail; c.beginPath(); c.moveTo(6, 10); c.lineTo(22, 110); c.lineTo(12, 112); c.lineTo(-4, 14); c.closePath(); c.fill(); ln(c, 2.5); c.stroke();
    c.fillStyle = body; c.beginPath(); c.ellipse(0, -10, 18, 30, .2, 0, TAU); c.fill(); c.stroke();
    c.save(); c.translate(6, -14); c.rotate(-.3 - .8 * fl); c.fillStyle = wing; c.beginPath(); c.ellipse(8, 10, 11, 26, .3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = tail; c.beginPath(); c.ellipse(10, 24, 8, 14, .3, 0, TAU); c.fill(); c.restore();
    c.fillStyle = body; c.beginPath(); c.arc(-6, -40, 14, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(-12, -40, 7, 6, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(-13, -40, 2.5, 0, TAU); c.fill();
    c.fillStyle = '#2A2A2A'; c.beginPath(); c.moveTo(-18, -44); c.quadraticCurveTo(-32, -40, -24, -26); c.quadraticCurveTo(-22, -34, -16, -34); c.closePath(); c.fill(); c.restore(); }
  // the road layer: red-earth road, grass verges; the river where it ends (the water over the lanes, the far water behind the far kerb)
  function roadL(c, cam, t, o) {
    const M = map(cam, 1), z = M.z, Y = M.Y, [r0, r1] = o.riv || [1e9, 1e9];
    c.fillStyle = grad(c, 0, Y(KF - 70), 0, Y(KF), [[0, '#4E9A3E'], [1, '#3E7E32']]); c.fillRect(0, Y(KF - 70), 1920, 72 * z);
    road(c, cam, { kerbF: '#6EAA48', top: '#A2603A', bot: '#7E4426', grain: 'rgba(255,220,180,.08)', dash: 'rgba(255,240,200,.55)' });
    // grass tufts on the far verge
    strip(M, 90, (i, x) => { const X = M.X(x + 40 * hash(i)); c.strokeStyle = '#5FB04A'; c.lineWidth = 3 * z; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(X + k * 6 * z, Y(KF)); c.quadraticCurveTo(X + (k * 6 - 4) * z, Y(KF - 18), X + (k * 6 - 10 + 6 * hash(i + k)) * z, Y(KF - 30 - 10 * hash(i * k))); c.stroke(); } });
    // the river: over the lanes and behind the far kerb, with muddy banks at both ends
    const X0 = M.X(r0), X1 = M.X(r1); if (X1 > -100 && X0 < 2020) {
      const a = Math.max(-10, X0), b = Math.min(1930, X1);
      c.fillStyle = grad(c, 0, Y(KF - 90), 0, Y(KN + 40), [[0, '#5E9A8A'], [.35, '#4F8C7A'], [1, '#41786A']]); c.fillRect(a, Y(KF - 90), b - a, Y(KN + 60) - Y(KF - 90));
      // banks (mud slopes)
      for (const [Xb, d] of [[X0, 1], [X1, -1]]) { if (Xb < -300 || Xb > 2220) continue; c.fillStyle = '#7A4A2A'; c.beginPath(); c.moveTo(Xb - d * 10 * z, Y(KF - 90)); c.lineTo(Xb + d * 140 * z, Y(KF - 90)); c.lineTo(Xb + d * 30 * z, Y(KN + 60)); c.lineTo(Xb - d * 120 * z, Y(KN + 60)); c.closePath(); c.fill(); ln(c, 3 * z); c.stroke(); }
      // ripples + sun glints, drifting
      c.save(); c.beginPath(); c.rect(a, Y(KF - 90), b - a, Y(KN + 60) - Y(KF - 90)); c.clip();
      for (let i = 0; i < 70; i++) { const wx = r0 + ((i * 337 + t * 60) % (r1 - r0)), wy = KF - 80 + (i * 53) % (KN - KF + 120), X = M.X(wx); c.strokeStyle = `rgba(230,240,200,${.25 + .2 * hash(i)})`; c.lineWidth = 2 * z; c.beginPath(); c.moveTo(X, Y(wy)); c.quadraticCurveTo(X + 30 * z, Y(wy) - 4 * z, X + 60 * z, Y(wy)); c.stroke(); }
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const X = a + ((i * 173 + t * 40) % Math.max(1, b - a)), y = Y(KF - 60 + (i * 41) % 120); c.fillStyle = `rgba(255,250,200,${.25 * Math.max(0, sin(t * 3 + i))})`; c.beginPath(); c.ellipse(X, y, 26 * z, 3 * z, 0, 0, TAU); c.fill(); }
      c.restore(); } }
  // the water in front of a floating car: a band across its lower part with ripples, a bow wave and a wake
  function water(c, X, Y, w, sc, t, v) {
    c.save(); c.beginPath(); c.rect(X - w * .75, Y - 70 * sc, w * 1.5, 130 * sc); c.clip();
    c.fillStyle = grad(c, X - w * .75, 0, X + w * .75, 0, [[0, 'rgba(76,136,118,0)'], [.18, 'rgba(76,136,118,.96)'], [.82, 'rgba(76,136,118,.96)'], [1, 'rgba(76,136,118,0)']]); c.beginPath(); c.moveTo(X - w * .75, Y + 60 * sc); for (let k = 0; k <= 20; k++) { const x = X - w * .75 + k * w * 1.5 / 20; c.lineTo(x, Y - 28 * sc + 5 * sc * sin(k * 1.3 + t * 4)); } c.lineTo(X + w * .75, Y + 60 * sc); c.closePath(); c.fill();
    c.strokeStyle = grad(c, X - w * .75, 0, X + w * .75, 0, [[0, 'rgba(235,245,215,0)'], [.2, 'rgba(235,245,215,.85)'], [.8, 'rgba(235,245,215,.85)'], [1, 'rgba(235,245,215,0)']]); c.lineWidth = 3 * sc; c.beginPath(); for (let k = 0; k <= 20; k++) { const x = X - w * .75 + k * w * 1.5 / 20, y = Y - 28 * sc + 5 * sc * sin(k * 1.3 + t * 4); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
    if (v > 50) { const k = cl(v / 900); c.fillStyle = `rgba(240,250,230,${.8 * k})`; for (let q = 0; q < 5; q++) { c.beginPath(); c.ellipse(X + w * .52 + q * 8 * sc, Y - 30 * sc - q * 6 * sc * k, 14 * sc, 6 * sc, 0, 0, TAU); c.fill(); }
      c.strokeStyle = `rgba(240,250,230,${.6 * k})`; c.lineWidth = 3 * sc; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(X - w * .5, Y - 26 * sc + q * 10 * sc); c.lineTo(X - w * .5 - (90 + q * 50) * sc, Y - 22 * sc + q * 14 * sc); c.stroke(); } } }
  function front(c, cam, t, o) {
    const M = map(cam, 1), z = M.z, Y = M.Y, [r0, r1] = o.riv || [1e9, 1e9], X0 = M.X(r0), X1 = M.X(r1);
    // the near verge: grass, except over the river (water to the bottom there)
    for (const [p0, p1] of [[-10, Math.min(1930, X0)], [Math.max(-10, X1), 1930]]) { if (p1 <= p0) continue; c.fillStyle = '#5FA84A'; c.fillRect(p0, Y(KN), p1 - p0, 10 * z); c.fillStyle = grad(c, 0, Y(KN + 10), 0, Y(1300), [[0, '#4A9440'], [1, '#2E6A2C']]); c.fillRect(p0, Y(KN + 10), p1 - p0, Y(1600) - Y(KN + 10)); }
    if (X1 > -10 && X0 < 1930) { const a = Math.max(-10, X0), b = Math.min(1930, X1); c.fillStyle = grad(c, 0, Y(KN + 40), 0, Y(1300), [[0, '#41786A'], [1, '#2C5A50']]); c.fillRect(a, Y(KN + 40), b - a, Y(1600) - Y(KN + 40)); }
    strip(M, 300, (i, x) => { const X = M.X(x + 100 * hash(i * 9)); if (X < X1 && X > X0) return; for (let k = 0; k < 5; k++) bigLeaf(c, X + k * 40 * z, Y(KN + 110), (50 + 20 * hash(i + k)) * z, -PI / 2 - 1 + k * .5 + .04 * sin(t + k + i), ['#2E8A3A', '#3FA34A', '#257A34'][(k + i) % 3], k === 2);
      const fx = X + 120 * z, fy = Y(KN + 80); c.fillStyle = ['#FF4F8A', '#FF8A2E', '#E040FB', '#FFFFFF'][((i % 4) + 4) % 4]; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; c.beginPath(); c.ellipse(fx + cos(a) * 11 * z, fy + sin(a) * 11 * z, 10 * z, 7 * z, a, 0, TAU); c.fill(); } c.fillStyle = '#FFE14D'; c.beginPath(); c.arc(fx, fy, 4 * z, 0, TAU); c.fill(); });
    // big leaves in the bottom corners (foreground, parallax 1.25)
    const F = map(cam, 1.25); strip(F, 1100, (i, x) => { const X = F.X(x + 300 * hash(i)); for (let k = 0; k < 4; k++) leaf(c, X + k * 30 * F.z, Y(KN + 120) + 10 * k * F.z, 90 * F.z, -2.4 + k * .35 + .05 * sin(t + k), k % 2 ? '#2E7A34' : '#3E9444'); });
    // mist + floating spores/butterflies
    c.fillStyle = 'rgba(235,245,235,.08)'; c.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 6; i++) { const x = ((hash(i * 2.2) * 2200 + t * 40 + cam.x * .1) % 2200) - 140, y = 420 + 260 * hash(i * 5.5) + 30 * sin(t * 2 + i), f = sin(t * 14 + i); c.fillStyle = ['#FFB300', '#3D8BFF', '#FF5CA8'][i % 3];
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 7, y, 7, 10 * Math.abs(f) + 2, s * .5, 0, TAU); c.fill(); } } }
  function back(c, cam, t, o) { sky(c, cam, t); hills(c, cam, t); trees(c, cam, t, o); under(c, cam, t); roadL(c, cam, t, o); }
  return { back, front, water, leaf, macaw };
})();
