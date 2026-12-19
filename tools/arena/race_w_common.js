// tools/arena/race_w_common.js — long_race_1 («ГОНКА ЧЕРЕЗ МИР», stages 2–5): helpers shared by the worlds drawn in code
// (race_w_sahara.js, race_w_amazon.js, race_w_alps.js, race_w_vegas.js, race_w_canyon.js). The road geometry is London's (RLON.LANES / KF / KN):
// every world puts its road at the same place, so the cars, the drivers and the checks stay the same.
//   RWC.map(cam, f)  a parallax layer (f 1 = the road)      RWC.grad / rgrad / ln / hash / lerp3 / hexA     RWC.strip(c, M, W, x0, fn)  a repeating strip
window.RWC = (() => {
  const INK = ART.INK, TAU = Math.PI * 2, cl = ART.cl, lerp = ART.lerp;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const ln = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
  const map = (cam, f) => { const z = 1 + (cam.z - 1) * (.35 + .65 * f); return { z, f, X: wx => 960 + (wx - cam.x * f) * z, Y: wy => 540 + (wy - cam.y) * z, wx: sx => (sx - 960) / z + cam.x * f }; };
  const lerp3 = (a, b, u) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), m = s => Math.round(lerp(A >> s & 255, B >> s & 255, cl(u))); return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`; };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  // the visible world range of a layer, in items of width W: calls fn(i, x) for every item that may be on screen
  function strip(M, W, fn, pad = 1) { const a = Math.floor(M.wx(-200) / W) - pad, b = Math.floor(M.wx(2120) / W) + pad; for (let i = a; i <= b; i++) fn(i, i * W); }
  // a smooth ridge line (dunes, hills): y at world x from a few sines; seeded
  const ridge = (x, seed, amp, base) => base - amp * (.55 * Math.sin(x * .0011 + seed) + .3 * Math.sin(x * .0027 + seed * 2.3) + .15 * Math.sin(x * .0061 + seed * 4.1));
  function ridgePath(c, M, seed, amp, base, bottom, step = 24) { c.beginPath(); c.moveTo(-20, bottom); for (let sx = -20; sx <= 1960; sx += step) c.lineTo(sx, M.Y(ridge(M.wx(sx), seed, amp, base))); c.lineTo(1960, bottom); c.closePath(); }
  // the road (asphalt band between the kerbs) with lane dashes; colours per world
  function road(c, cam, o) {
    const M = map(cam, 1), z = M.z, Y = M.Y, KF = RLON.KF, KN = RLON.KN, L = RLON.LANES;
    c.fillStyle = o.kerbF || '#C9B48A'; c.fillRect(0, Y(KF - 8), 1920, 10 * z);
    c.fillStyle = grad(c, 0, Y(KF + 2), 0, Y(KN), [[0, o.top || '#55555C'], [1, o.bot || '#3E3E45']]); c.fillRect(0, Y(KF + 2), 1920, Y(KN) - Y(KF + 2));
    // grain
    c.fillStyle = o.grain || 'rgba(255,255,255,.05)'; const g0 = Math.floor(M.wx(0) / 37) * 37;
    for (let i = 0; i < 140; i++) { const wx = g0 + (i * 211) % 2400 / z, wy = KF + 16 + (i * 53) % (KN - KF - 26); c.fillRect(M.X(wx), Y(wy), 3 * z, 2 * z); }
    if (o.dash !== false) for (const yl of [(L[0].y + L[1].y) / 2 + 6, (L[1].y + L[2].y) / 2 + 6]) { c.fillStyle = o.dash || 'rgba(240,236,220,.75)'; const s0 = Math.floor(M.wx(-100) / 160) * 160;
      for (let wx = s0; wx < M.wx(2100) + 160; wx += 160) c.fillRect(M.X(wx), Y(yl - 3), 80 * z, 6 * z); } }
  // the near kerb + the ground below it to the bottom (front layer)
  function nearKerb(c, cam, o) { const M = map(cam, 1), z = M.z, Y = M.Y, KN = RLON.KN;
    c.fillStyle = o.kerb || '#B8A27A'; c.fillRect(-10, Y(KN), 1940, 10 * z);
    c.fillStyle = grad(c, 0, Y(KN + 10), 0, Y(1300), [[0, o.g0 || '#C89A5E'], [1, o.g1 || '#9A6E3E']]); c.fillRect(-10, Y(KN + 10), 1940, Y(1600) - Y(KN + 10)); }
  // small helpers
  function star(c, x, y, R, r, n = 5, a0 = -Math.PI / 2) { if (c.beginPath) c.beginPath();   /* c = a context or a Path2D */ for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, q = i % 2 ? r : R; i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function glow(c, x, y, R, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = rgrad(c, x, y, 0, R, [[0, col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.restore(); }
  return { INK, TAU, cl, lerp, hash, grad, rgrad, ln, map, lerp3, hexA, strip, ridge, ridgePath, road, nearKerb, star, glow };
})();
