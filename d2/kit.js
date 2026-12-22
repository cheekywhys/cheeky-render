// d2/kit.js — shared helpers for the live scenes of distances_2 (new style 05.12, CHANNEL_RULES.md §11): a local Mercator
// frame on the real coast (Natural Earth rings from d2/data/places.json), islands in 3/4 view (top + cliff skirt), the
// scene camera, soft ground shadows on a ¼-size layer (no blur filter per frame), gulls, hands, sea strokes, ice floes.
// World = px of the 1080×1920 frame at scene camera z = 1.
window.KIT = (() => {
  const { ease, cl, seg, lerp, INK } = ART, rnd = LIFE.rnd;
  let PLACES = null;
  const load = async () => { PLACES = await (await fetch('data/places.json')).json(); };
  const myd = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
  const imy = m => (2 * Math.atan(Math.exp(m * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI;
  function chaikin(P, n) { for (let k = 0; k < n; k++) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; Q.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]], [.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]); } P = Q; } return P; }
  // a scene frame: lon0/lat0 at the frame centre (540, 960), S px per degree; FOC = where the scene camera zooms to
  function frame(lon0, lat0, S, FOC = [540, 960]) {
    const proj = ([lon, lat]) => [540 + (lon - lon0) * S, 960 + (myd(lat0) - myd(lat)) * S];
    // the frame on screen at camera {z, sx, sy} as a map camera {c:[lon,lat], z} (Web Mercator, 512·2^z px wide world)
    const view = cam => { const wx = FOC[0] + (540 - FOC[0] - (cam.sx || 0)) / cam.z, wy = FOC[1] + (960 - FOC[1] - (cam.sy || 0)) / cam.z;
      return { c: [lon0 + (wx - 540) / S, imy(myd(lat0) - (wy - 960) / S)], z: Math.log2(S * cam.z * 360 / 512) }; };
    // rings of a place (projected, smoothed), optionally exaggerated around their own centre (beauty over accuracy)
    const rings = (name, opt = {}) => PLACES[name].map((r, i) => {
      let P = r.slice(0, -1).map(proj); const ex = (opt.ex || {})[i] || 1;
      if (ex !== 1) { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; P = P.map(([x, y]) => [cx + (x - cx) * ex, cy + (y - cy) * ex]); }
      return chaikin(P, opt.smooth ?? 3);
    });
    return { proj, view, rings, FOC, S, lon0, lat0 };
  }
  const path = (c, P, dx = 0, dy = 0) => { c.moveTo(P[0][0] + dx, P[0][1] + dy); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0] + dx, P[i][1] + dy); c.closePath(); };
  const paths = (c, R, dx, dy) => { c.beginPath(); for (const P of R) path(c, P, dx, dy); };
  // an island seen from above at an angle: a cliff skirt (H px, stacked darker copies) under the top surface
  function cliff(c, P, H, cols = ['#6E625A', '#3B332E']) {
    for (let k = H; k >= 1; k -= 3) { c.beginPath(); path(c, P, 0, k); c.fillStyle = k > H * .6 ? cols[1] : k > H * .25 ? lerpCol(cols[0], cols[1], .5) : cols[0]; c.fill(); }
    c.beginPath(); path(c, P, 0, H); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  }
  function lerpCol(a, b, k) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`; }

  // the scene camera → world transform on the output canvas (ks = output width / 1080)
  const worldT = (c, ks, cam, FOC) => c.setTransform(ks * cam.z, 0, 0, ks * cam.z, ks * (FOC[0] * (1 - cam.z) + (cam.sx || 0)), ks * (FOC[1] * (1 - cam.z) + (cam.sy || 0)));
  // ¼-size shadow layer: paint solid shadows in world coords, then lay it over semi-transparent (soft edges by upscaling)
  function shadowLayer(c, ks, cam, FOC) {
    const L = shadowLayer.L && shadowLayer.L.canvas.width === Math.round(1080 * ks / 4) ? shadowLayer.L : (shadowLayer.L = new OffscreenCanvas(Math.round(1080 * ks / 4), Math.round(1920 * ks / 4)).getContext('2d'));
    const s = L.canvas.width / 1080; L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, L.canvas.width, L.canvas.height);
    L.setTransform(s * cam.z, 0, 0, s * cam.z, s * (FOC[0] * (1 - cam.z) + (cam.sx || 0)), s * (FOC[1] * (1 - cam.z) + (cam.sy || 0)));
    return { L, put: (a, col) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.imageSmoothingQuality = 'high'; c.drawImage(L.canvas, 0, 0, c.canvas.width, c.canvas.height); c.restore(); } };
  }
  function hand(c, x, y, s, a, col = '#FFFFFF') {   // a cartoon mitt (hands appear only to hold something)
    c.save(); c.translate(x, y); c.rotate(a || 0);
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.ellipse(0, 0, s, s * .82, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-s * .75, -s * .35, s * .38, s * .3, -.6, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(26,20,40,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s * .1, -s * .5); c.lineTo(s * .15, s * .2); c.moveTo(s * .5, -s * .45); c.lineTo(s * .5, s * .2); c.stroke();
    c.restore();
  }
  function arm(c, from, to, s = 6) { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = s; c.beginPath(); c.moveTo(from[0], from[1]); c.quadraticCurveTo((from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 30, to[0], to[1]); c.stroke(); }
  // a seagull seen from above (wings flap), (x, y), heading angle, scale; shadow = solid shape for the shadow layer
  function gull(c, x, y, dir, t, sc = 1.4, sh = false, shCol = '#000') {
    const flap = Math.sin(t * 2 * Math.PI * 2.6);
    c.save(); c.translate(x, y); c.rotate(dir + Math.PI); c.scale(sc, sc);
    const span = 92 * (.75 + .25 * Math.abs(flap)), lift = flap * 22;
    if (sh) c.fillStyle = shCol;
    for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-4, sd * span * .5 - lift * sd * .3, -26, sd * span); c.quadraticCurveTo(-18, sd * span * .45, 10, sd * 10); c.closePath();
      if (!sh) { c.fillStyle = '#F4F6FA'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); c.fillStyle = '#2C2D38'; c.beginPath(); c.arc(-26, sd * span, 24, 0, 7); c.fill(); c.fillStyle = '#B9C2D0'; c.beginPath(); c.ellipse(-6, sd * span * .3, 9, span * .25, 0, 0, 7); c.fill(); c.restore(); }
      else c.fill();
    }
    c.beginPath(); c.ellipse(0, 0, 30, 11, 0, 0, 7);
    if (!sh) { c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#F2B233'; c.beginPath(); c.moveTo(-28, -3); c.lineTo(-42, 0); c.lineTo(-28, 3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-20, -5, 2.2, 0, 7); c.arc(-20, 5, 2.2, 0, 7); c.fill(); c.fillStyle = '#C9D0DB'; c.beginPath(); c.moveTo(26, -6); c.lineTo(40, 0); c.lineTo(26, 6); c.closePath(); c.fill(); c.stroke(); }
    else c.fill();
    c.restore();
  }
  // drifting wave strokes «~» + glints on the water (skip where inLand(x, y))
  function seaStrokes(c, t, inLand, o = {}) {
    const n = o.n || 70, col = o.col || '255,255,255', drift = o.drift || [12, 3];
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = ((rnd(i * 4.4) * 1400 + t * drift[0] * (1 + rnd(i))) % 1400) - 160, y = rnd(i * 6.1) * 2100 - 90 + t * drift[1]; if (inLand(x, y)) continue;
      const a = (o.a || .3) + .25 * Math.sin(t * 1.6 + i), s = (o.s || 18) + 14 * rnd(i * 2.5);
      c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = o.w || 4; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - 7, x, y); c.quadraticCurveTo(x + s / 2, y + 7, x + s, y); c.stroke();
    }
    for (let i = 0; i < (o.glints ?? 26); i++) {
      const x = rnd(i * 8.8 + 1) * 1200 - 60, y = rnd(i * 3.9 + 2) * 2000 - 40; if (inLand(x, y)) continue;
      const k = Math.max(0, Math.sin(t * (2.2 + rnd(i) * 2) + i * 1.7)), s = 5 + 12 * k * k;
      if (s < 6) continue; c.fillStyle = `rgba(255,255,245,${.85 * k})`; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s * .6, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s * .6, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
    }
    c.restore();
  }
  // an ice floe: irregular slab seen from above at an angle — the underwater skirt, the side, the snowy top
  function floe(c, x, y, s, a, seed, t) {
    const N = 9, P = []; for (let i = 0; i < N; i++) { const ang = i / N * Math.PI * 2, rr = s * (.75 + .35 * rnd(seed * 7 + i)); P.push([Math.cos(ang) * rr, Math.sin(ang) * rr * .62]); }
    const bob = Math.sin(t * 1.7 + seed) * 2;
    c.save(); c.translate(x, y + bob); c.rotate(a);
    c.fillStyle = 'rgba(150,215,235,.45)'; c.beginPath(); P.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u * 1.12, v * 1.12 + 10)); c.closePath(); c.fill();   // under the water
    c.fillStyle = '#9CCBE3'; c.beginPath(); P.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u, v + s * .16)); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();   // side
    const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#D7ECF7');
    c.fillStyle = g; c.beginPath(); P.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u, v)); c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke();
    c.strokeStyle = 'rgba(120,175,210,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-s * .4, -s * .05); c.quadraticCurveTo(0, s * .1, s * .35, -s * .12); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-s * .35, -s * .22, s * .22, s * .07, -.2, 0, 7); c.fill();
    c.restore();
  }
  // snowflakes falling (screen space or world), wind = px/s sideways
  function snow(c, t, n, o = {}) {
    const W = o.w || 1180, H = o.h || 2020, wind = o.wind || 60, fall = o.fall || 140;
    c.save(); c.fillStyle = o.col || 'rgba(255,255,255,.9)';
    for (let i = 0; i < n; i++) {
      const sp = .6 + .8 * rnd(i * 3.3), x = ((rnd(i * 1.7) * W + t * wind * sp) % W + W) % W - 50 + Math.sin(t * 2 + i) * 8, y = ((rnd(i * 2.9) * H + t * fall * sp) % H) - 50, r = (o.r || 3) * (.6 + .8 * rnd(i * 5.1));
      if (o.streak) { c.strokeStyle = c.fillStyle; c.lineWidth = r; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - wind * sp * o.streak, y - fall * sp * o.streak); c.stroke(); }
      else { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    }
    c.restore();
  }
  const snapAt = (t, t0, a, peak, hold) => { const sn = seg(t, t0, t0 + .1); return sn < .5 ? lerp(a, peak, ease.o(sn / .5)) : lerp(peak, hold, ease.io((sn - .5) / .5)); };
  const dirTo = (from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  function calm(t, seed, o = {}) {
    const L = LIFE, per = o.per || 1.15, a = o.a ?? .028, br = Math.sin((t + seed * .13) * 2 * Math.PI / per);
    return { sy: 1 + a * br, sx: 1 - a * .5 * br, rot: (o.sway ?? .03) * Math.sin((t + seed * .29) * 2 * Math.PI / 1.7), lid: L.blink(t, seed), pj: L.saccade(t, seed, o.dart ?? 4), T: t, seed };
  }
  // the reveal reaction: 0–0.3 s a flinch (little hop + squash) and a glance up at the new number in the header
  function flinch(b, rt, top = [540, 116]) {
    if (rt < 0 || rt >= .3) return 0;
    const k = Math.sin(Math.PI * rt / .3);
    b.air = (b.air || 0) + b.r * .1 * k; b.sy *= 1 + .07 * k; b.sx *= 1 - .05 * k;
    b.look = dirTo([b.x, b.y - b.r * 1.2], top); b.look[1] = Math.min(b.look[1], -.75); b.lid = 0; b.lids = null;
    b.brows = { kind: 'up', k: .8 * k }; b.eye = (b.eye || 1) * (1 + .12 * k);
    return k;
  }
  return { load, frame, path, paths, cliff, lerpCol, worldT, shadowLayer, hand, arm, gull, seaStrokes, floe, snow, snapAt, dirTo, calm, flinch, chaikin, myd, imy, get PLACES() { return PLACES; } };
})();
