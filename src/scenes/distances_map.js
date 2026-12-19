// distances_map.js: the map of COUNTRY DISTANCES, drawn from Natural Earth (distances_geodata.js) on its own 2D canvas
// and laid under the painted characters. A view is { cx, cy, z } in GEO.proj world px (Miller, 10 px per degree):
// screen = (world − c)·z + (540, 960) — the same mapping as camBegin(cx, cy, z), so painted things line up with it.
// Style: juicy blue ocean with depth (dark deep water, light shelf glow along every coast), green land with a soft drop
// shadow and ochre deserts, white ice, the pair countries filled with their flags, dark borders.
const MAPL = (() => {
  const G_ = GEO, GD = GEODATA, W_ = 1080, H_ = 1920;
  const PJ = rings => rings.map(r => r.map(([lo, la]) => G_.proj(lo, la)));
  const bb = rings => { const a = [1e9, 1e9, -1e9, -1e9]; for (const r of rings) for (const [x, y] of r) { if (x < a[0]) a[0] = x; if (y < a[1]) a[1] = y; if (x > a[2]) a[2] = x; if (y > a[3]) a[3] = y; } return a; };
  const fbox = ([lo0, la0, lo1, la1]) => { const p = G_.proj(lo0, la1), q = G_.proj(lo1, la0); return [p[0], p[1], q[0], q[1]]; };
  const mk = poly => { const rings = PJ(poly); return { rings, b: bb(rings) }; };
  const LAND = GD.land.map(mk), ICE = GD.ice.map(mk);
  const CTRY = Object.fromEntries(Object.entries(GD.countries).map(([id, L]) => [id, L.map(c => ({ ...mk(c.rings), fb: fbox(c.fb), ice: !!c.ice }))]));
  const BORD = GD.borders.map(l => { const r = l.map(([lo, la]) => G_.proj(lo, la)); return { r, b: bb([r]) }; });
  // ochre/dry land tint (soft, clipped to the land): Sahara–Arabia, Central Asia, inner Australia, the American south-west, Patagonia
  const DRY = [[[-15, 18], [-12, 28], [10, 33], [32, 31], [35, 22], [33, 16], [20, 14], [0, 14]], [[36, 30], [48, 31], [58, 25], [56, 18], [44, 14], [38, 20]],
    [[52, 40], [66, 46], [90, 46], [112, 43], [105, 37], [85, 36], [62, 33]], [[118, -20], [126, -16], [140, -20], [144, -29], [134, -33], [120, -30]],
    [[-118, 38], [-108, 40], [-102, 32], [-108, 27], [-116, 30]], [[-72, -38], [-66, -38], [-66, -50], [-72, -50]]].map(r => r.map(([lo, la]) => G_.proj(lo, la)));
  const REG = Object.fromEntries(Object.entries(GD.regions).map(([k, R]) => {
    const c = G_.proj(...R.c), z = W_ / (R.w * G_.K);
    // a close-up flag is stretched over the part of its land that is on screen (under the header: y ≥ 420), so a big
    // land cut by the frame still shows its whole flag
    const scr = [c[0] - 540 / z, c[1] - 540 / z, c[0] + 540 / z, c[1] + 960 / z];
    const cut = f => [Math.max(f[0], scr[0]), Math.max(f[1], scr[1]), Math.min(f[2], scr[2]), Math.min(f[3], scr[3])];
    return [k, { c, z, land: R.land.map(mk), parts: R.parts.map(p => ({ id: p.id, ...mk(p.rings), fb: cut(fbox(p.fb)), ice: !!p.ice, added: p.added })) }];
  }));

  // the map is drawn on a CPU canvas (willReadFrequently keeps Chrome from rasterising it on the GPU: with the blurs and
  // WebGL on a small laptop GPU that lost the WebGL context after a few frames); only the finished picture is copied into
  // a p5.Graphics for WebGL
  let G = null, X = null, CV = null;
  const ctxReady = () => {
    if (!G) { G = createGraphics(W_, H_); G.pixelDensity(1); CV = document.createElement('canvas'); CV.width = W_; CV.height = H_; X = CV.getContext('2d', { willReadFrequently: true }); }
    return X;
  };
  function pathOf(list, view, vis) {   // one Path2D of many polygons (holes by even-odd), only those in view
    const p = new Path2D();
    for (const o of list) {
      if (vis && !vis(o.b)) continue;
      for (const r of o.rings) { p.moveTo(r[0][0], r[0][1]); for (let i = 1; i < r.length; i++) p.lineTo(r[i][0], r[i][1]); p.closePath(); }
    }
    return p;
  }
  function flagFill(c, id, fb, alpha = 1) {   // draw the flag stretched over the box fb (world px), clipped beforehand
    const [x0, y0, x1, y1] = fb, w = x1 - x0, h = y1 - y0;
    c.globalAlpha = alpha;
    for (const el of G_.FLAGS[id]()) {
      c.beginPath(); el.pts.forEach(([u, v], i) => (i ? c.lineTo : c.moveTo).call(c, x0 + u * w, y0 + v * h)); c.closePath();
      c.fillStyle = el.col; c.fill();
    }
    c.globalAlpha = 1;
  }
  // the map, into the 2D layer, for a view; opts: { region: name | null, dim: 0..1, ice: tint of ice sectors }
  function render(view, o = {}) {
    const c = ctxReady(), z = view.z;
    const vx0 = view.cx - 540 / z, vy0 = view.cy - 960 / z, vx1 = view.cx + 540 / z, vy1 = view.cy + 960 / z, m = 40 / z;
    const vis = b => b[2] > vx0 - m && b[0] < vx1 + m && b[3] > vy0 - m && b[1] < vy1 + m;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none';
    // ocean: deep blue, lighter in the middle of the frame
    const og = c.createRadialGradient(540, 900, 120, 540, 960, 1250); og.addColorStop(0, '#1767D2'); og.addColorStop(.55, '#0E4DB0'); og.addColorStop(1, '#08307E');
    c.fillStyle = og; c.fillRect(0, 0, W_, H_);
    c.setTransform(z, 0, 0, z, 540 - view.cx * z, 960 - view.cy * z);
    const R = o.region ? REG[o.region] : null;
    const landP = pathOf(R ? R.land : LAND, view, vis), iceP = R ? null : pathOf(ICE, view, vis);
    // shelf: wide soft light-blue glow along every coast (shallow water)
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.filter = `blur(${R ? 14 : 9}px)`;
    c.strokeStyle = 'rgba(70,170,245,.55)'; c.lineWidth = (R ? 110 : 34) / z; c.stroke(landP);
    c.strokeStyle = 'rgba(140,215,255,.6)'; c.lineWidth = (R ? 40 : 12) / z; c.stroke(landP);
    // land shadow
    c.filter = `blur(${R ? 8 : 4}px)`; c.save(); c.translate(7 / z, 10 / z); c.fillStyle = 'rgba(4,18,60,.55)'; c.fill(landP, 'evenodd'); c.restore();
    c.filter = 'none';
    // land
    const lg = c.createLinearGradient(vx0, vy0, vx1, vy1); lg.addColorStop(0, '#5DBB4C'); lg.addColorStop(1, '#45A040');
    c.fillStyle = lg; c.fill(landP, 'evenodd');
    if (!R) {   // dry land and ice caps (world only)
      c.save(); c.clip(landP, 'evenodd'); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(216,166,70,.85)';
      for (const r of DRY) { c.beginPath(); r.forEach(([x, y], i) => (i ? c.lineTo : c.moveTo).call(c, x, y)); c.closePath(); c.fill(); }
      c.restore(); c.filter = 'none';
      c.fillStyle = '#EAF5FC'; c.fill(iceP, 'evenodd');
    }
    // the pair countries, under their flags
    const parts = R ? R.parts : Object.entries(CTRY).flatMap(([id, L]) => L.map(p => ({ id, ...p })));
    for (const p of parts) {
      if (!vis(p.b)) continue;
      const pp = pathOf([p], view);
      c.save(); c.clip(pp, 'evenodd');
      if (p.ice) { c.fillStyle = '#EEF7FD'; c.fillRect(p.b[0], p.b[1], p.b[2] - p.b[0], p.b[3] - p.b[1]); }
      flagFill(c, p.id, p.fb, p.ice ? (o.ice ?? .62) : 1);
      // inner shade at the rim: a soft dark edge so the flag sits IN the land
      c.filter = 'blur(6px)'; c.strokeStyle = 'rgba(20,10,40,.35)'; c.lineWidth = 10 / z; c.stroke(pp); c.filter = 'none';
      c.restore();
    }
    // borders: other countries thin, the pair countries strong
    if (!R) {
      c.strokeStyle = 'rgba(22,52,30,.55)'; c.lineWidth = 1.3 / z; c.beginPath();
      for (const l of BORD) { if (!vis(l.b)) continue; l.r.forEach(([x, y], i) => (i ? c.lineTo : c.moveTo).call(c, x, y)); }
      c.stroke();
    }
    c.strokeStyle = '#173A22'; c.lineWidth = (R ? 3 : 1.6) / z; c.stroke(landP);
    c.strokeStyle = '#170F2A'; c.lineWidth = (R ? 4 : 2.4) / z;
    for (const p of parts) if (vis(p.b) && !p.ice) c.stroke(pathOf([p], view));
    if (o.grid) {   // debug: graticule with labels
      c.lineWidth = 1 / z; c.strokeStyle = 'rgba(255,255,0,.7)'; c.fillStyle = '#FF0'; c.font = `${14 / z}px sans-serif`;
      const st = o.grid;
      for (let lo = Math.ceil((vx0 / G_.K - 180) / st) * st; lo < vx1 / G_.K - 180; lo += st) { const x = (lo + 180) * G_.K; c.beginPath(); c.moveTo(x, vy0); c.lineTo(x, vy1); c.stroke(); c.fillText(lo.toFixed(2), x + 2 / z, view.cy + 300 / z); }
      for (let la = -89; la < 89; la += st) { const y = G_.proj(0, la)[1]; if (y < vy0 || y > vy1) continue; c.beginPath(); c.moveTo(vx0, y); c.lineTo(vx1, y); c.stroke(); c.fillText(la.toFixed(2), view.cx - 500 / z, y - 3 / z); }
    }
    if (o.dim) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(6,10,40,${o.dim})`; c.fillRect(0, 0, W_, H_); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    return G;
  }
  // put the layer under everything painted after it (screen space, outside camBegin)
  function blit() { const g = G.drawingContext; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(CV, 0, 0); flushBrush(); image(G, 0, 0, W_, H_); }   // call with no camera on (draw() already moved 0,0 to the top-left)
  // reaction views: the base view of a region (world centre + zoom) and world → base-screen of a lon/lat point
  const region = k => REG[k];
  const toBase = (k, lon, lat) => { const R = REG[k], p = G_.proj(lon, lat); return [(p[0] - R.c[0]) * R.z + 540, (p[1] - R.c[1]) * R.z + 960]; };
  return { render, blit, region, toBase, REG };
})();
