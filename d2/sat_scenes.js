// d2/sat_scenes.js — MAP C «SATELLITE» (library, kept for good) + the «flag window» mechanic (PRIEMY §1 ФЛАГ-ОКНО), probe satellite_probe_1.
// Map C: NASA Blue Marble NG July 2004 (topography, no bathymetry; public domain, no credit needed), Web-Mercator pyramid of 512-px JPEG
// tiles built ONCE by tools/sat_build_tiles.py → assets_big/satellite/tiles/{z}/{y}/{x}.jpg (z 0…7, outside git). The renderer loads
// only the tiles in view (prepare() before draw()); nothing is downloaded while rendering. World units = z7 pixels (WORLD = 65536).
// No borders, no labels, no icons: only the target country gets a thin white outline.
// Flag window: the flag is ONE big picture fixed to the map (its world box never changes); only the window (territory mask) grows.
// Map C flag (probe 4, owner 17.12): a READY picture from the library flags_gemini/<code>.png (already worn; colours NOT changed), «cover»
// in the conqueror's box (fixed to the map), + a dark rim ≈ 3 % of the country size along the window edge + a soft shadow on the ground.
// Map B (K4) keeps the bright painted flag; K4lib = map B with the library picture (comparison only).
// The growth front is ragged (noisy radius, feathered).
// K4: the same mechanic on map B (d2/map_style.js) — map-B drawing copied from gs_scenes (Miller-like rows of the relief rasters).
window.SAT = (() => {
  const PI = Math.PI, D = PI / 180, sin = Math.sin, cos = Math.cos, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const WORLD = 65536, TS = 512, ZMAX = 7, BASE = '../assets_big/satellite/tiles/';
  const GEO = window.TZGEO;
  const ID = { PL: '616', SE: '752', FI: '246', AX: '248' };

  // ---------- projections: { x(lon), y(lat) } ----------
  const MERC = { x: lon => (lon + 180) / 360 * WORLD, y: lat => (1 - Math.log(Math.tan(PI / 4 + cl(lat, -85.05, 85.05) * D / 2)) / PI) / 2 * WORLD };
  const MILL = { x: lon => lon * D, y: lat => -1.25 * Math.log(Math.tan(PI / 4 + .4 * cl(lat, -89, 89) * D)) };   // = gs_scenes W()
  const pathOf = (rings, P) => { const p = new Path2D(); for (const r of rings) { r.forEach(([lo, la], i) => { const x = P.x(lo), y = P.y(la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } return p; };
  const rings = (...codes) => codes.flatMap(k => GEO.countries[ID[k]].r);
  const llbb = rs => { let b = [1e9, 1e9, -1e9, -1e9]; for (const r of rs) for (const [lo, la] of r) b = [Math.min(b[0], lo), Math.min(b[1], la), Math.max(b[2], lo), Math.max(b[3], la)]; return b; };
  const wbox = (b, P) => [P.x(b[0]), P.y(b[3]), P.x(b[2]), P.y(b[1])];
  const area = rs => rs.reduce((s, r) => { let a = 0; for (let i = 0, n = r.length; i < n; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % n]; a += x1 * y2 - x2 * y1; } return s + Math.abs(a) / 2; }, 0);

  // ---------- camera: { cx, cy (world), s (screen px per world unit), ox, oy (screen point of cx, cy) } ----------
  const camAt = (P, lon, lat, s, ox = 540, oy = 960) => ({ cx: P.x(lon), cy: P.y(lat), s, ox, oy });
  const setW = (c, cam, ks = 1) => c.setTransform(ks * cam.s, 0, 0, ks * cam.s, ks * (cam.ox - cam.cx * cam.s), ks * (cam.oy - cam.cy * cam.s));
  const toS = (cam, X, Y) => [cam.ox + (X - cam.cx) * cam.s, cam.oy + (Y - cam.cy) * cam.s];

  // ---------- tiles ----------
  const CACHE = new Map(); let loadedBytes = 0;
  const levelOf = cam => cl(ZMAX + Math.ceil(Math.log2(cam.s) - 1e-9), 0, ZMAX);
  function visibleTiles(cam, W = 1080, H = 1920) {
    const z = levelOf(cam), span = TS * 2 ** (ZMAX - z), n = 2 ** z;
    const x0 = cam.cx - cam.ox / cam.s, y0 = cam.cy - cam.oy / cam.s, x1 = cam.cx + (W - cam.ox) / cam.s, y1 = cam.cy + (H - cam.oy) / cam.s;
    const out = [];
    for (let ty = Math.max(0, Math.floor(y0 / span)); ty <= Math.min(n - 1, Math.floor(y1 / span)); ty++)
      for (let tx = Math.floor(x0 / span); tx <= Math.floor(x1 / span); tx++) out.push({ z, tx: ((tx % n) + n) % n, ty, X: tx * span, Y: ty * span, span });
    return out;
  }
  function tile(z, x, y) {
    const k = `${z}/${y}/${x}`; if (CACHE.has(k)) return CACHE.get(k);
    const img = new Image(); img.src = BASE + k + '.jpg';
    const pr = img.decode().then(() => { loadedBytes += 512 * 512 * 4; pr.img = img; return img; }, () => { console.error('tile missing ' + k); return null; });
    CACHE.set(k, pr); return pr;
  }
  async function prepareSat(cam) { await Promise.all(visibleTiles(cam).map(t => tile(t.z, t.tx, t.ty))); }
  function drawSat(c, cam) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0A2440'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    for (const t of visibleTiles(cam)) { const pr = CACHE.get(`${t.z}/${t.ty}/${t.tx}`); if (!pr || !pr.img) continue;
      const [sx, sy] = toS(cam, t.X, t.Y), sz = t.span * cam.s; c.drawImage(pr.img, sx, sy, sz + .75, sz + .75); }
    // (viewer_check_2c, 20.12) the land of map C for the viewer checks (d2/timeline.js → on = land / water): every country ring of TZGEO
    // in world units (MERC), ±1 world for the wrap; the picture itself has no land data. Shared code: every scene on map C gets it.
    if (window.TL && TL.surface) { setW(c, cam); TL.surface(c, 'land', landPath()); }
    c.restore();
  }
  let LANDP = null;
  function landPath() {
    if (LANDP) return LANDP; const one = new Path2D(); for (const o of Object.values(GEO.countries)) one.addPath(pathOf(o.r, MERC));
    LANDP = new Path2D(); for (const k of [-1, 0, 1]) LANDP.addPath(one, new DOMMatrix([1, 0, 0, 1, k * WORLD, 0])); return LANDP;
  }

  // ---------- flags (painters of our library: FUA.FLAG, drawn in a 600-wide local space) ----------
  const ASP = code => (FUA.ASP && FUA.ASP[code]) || 1.6;
  function flagAt(c, code, x, y, w, h) { const k = w / 600; c.save(); c.translate(x, y); c.scale(k, k * (h / w) * ASP(code)); FUA.FLAG[code](c, 0, 0, 600, 600 / ASP(code), {}); c.restore(); }
  const flagBox = (code, b, grow = 1.02, a = ASP(code)) => { const bw = b[2] - b[0], bh = b[3] - b[1], w = Math.max(bw, bh * a) * grow, h = w / a; return [(b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h]; };

  // ---------- ready flag pictures for map C: library flags_gemini/<code lower>.png (checked by the owner; new ones are added there) ----------
  const FLAGB = '../flags_gemini/', FIMG = {};
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function flagImg(code) { const k = code.toLowerCase(); if (!FIMG[k]) { const im = new Image(); im.src = `${FLAGB}${k}.png`; FIMG[k] = im.decode().then(() => (FIMG[k].img = im), () => { throw new Error('flag picture missing: flags_gemini/' + k + '.png'); }); } return FIMG[k]; }
  const imgAsp = code => { const im = FIMG[code.toLowerCase()].img; return im.width / im.height; };
  // fixed world box of the picture: «cover» over the conqueror's world box b
  const picBox = (code, b) => flagBox(code, b, 1.0, imgAsp(code));

  // ---------- off-screen layers ----------
  const LAY = {}; const layer = (k, W, H) => { let v = LAY[k]; if (!v || v.width !== W || v.height !== H) { v = LAY[k] = document.createElement('canvas'); v.width = W; v.height = H; } const c = v.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H); return [v, c]; };

  // the ragged growth blob: a noisy circle around a seed (world coords), radius R; edges are feathered later by blur
  function blobPath(P, seedLL, Rw, seed = 7) {
    const R = rnd(seed), K = 7, ph = Array.from({ length: K }, () => R() * PI * 2), am = Array.from({ length: K }, (_, i) => .5 / (i + 1.6));
    const cx = P.x(seedLL[0]), cy = P.y(seedLL[1]), p = new Path2D(), n = 720;
    for (let i = 0; i <= n; i++) { const a = i / n * PI * 2; let f = 0; for (let k = 0; k < K; k++) f += am[k] * sin(a * (k * 3 + 2) + ph[k]);
      f += .16 * sin(a * 23 + ph[2]) + .11 * sin(a * 41 + ph[3]) + .08 * sin(a * 67 + ph[0]) + .06 * sin(a * 113 + ph[1]) + .05 * (R() - .5);   // ragged teeth
      const r = Rw * (1 + .2 * f); i ? p.lineTo(cx + cos(a) * r, cy + sin(a) * r) : p.moveTo(cx + cos(a) * r, cy + sin(a) * r); }
    p.closePath(); return p;
  }

  // territory mask (screen size): full paths + (growPath ∩ blob, feathered)
  function drawMask(cam, W, H, full, grow) {
    const [mv, m] = layer('mask', W, H); setW(m, cam); m.fillStyle = '#fff'; for (const p of full) m.fill(p, 'evenodd');
    if (grow) {
      const [gv, g] = layer('grow', W, H); g.filter = `blur(${grow.feather}px)`; setW(g, cam); g.fillStyle = '#fff'; g.fill(grow.blob); g.filter = 'none';
      const [hv, h] = layer('growLand', W, H); setW(h, cam); h.fillStyle = '#fff'; h.fill(grow.land, 'evenodd'); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'destination-in'; h.drawImage(gv, 0, 0);
      m.setTransform(1, 0, 0, 1, 0, 0); m.drawImage(hv, 0, 0);
    }
    return mv;
  }

  // the textured flag in the window. o: { code, fbox (world box of the flag picture, FIXED), cam, full: [Path2D], grow, texture, style: 'sat'|'mapb' }
  function flagWindow(c, o) {
    const W = c.canvas.width, H = c.canvas.height, cam = o.cam, mv = drawMask(cam, W, H, o.full, o.grow);
    const [lv, l] = layer('flag', W, H);
    setW(l, cam); const [fx, fy, fw, fh] = o.fbox;
    // o.pic: the library picture as is (no colour change), its world box o.fbox is fixed → nothing slides when the window grows
    if (o.pic) { l.imageSmoothingEnabled = true; l.imageSmoothingQuality = 'high'; l.drawImage(FIMG[o.code.toLowerCase()].img, fx, fy, fw, fh); }
    else flagAt(l, o.code, fx, fy, fw, fh);
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'destination-in'; l.drawImage(mv, 0, 0);
    // inner shadow: the outside of the mask, blurred, laid only over the flag. Map C: a dark rim ≈ o.edge px wide fading into the centre.
    const [iv, ic] = layer('inner', W, H); ic.fillStyle = 'rgba(8,10,14,1)'; ic.fillRect(0, 0, W, H); ic.globalCompositeOperation = 'destination-out'; ic.drawImage(mv, 0, 0);
    l.globalCompositeOperation = 'source-atop';
    if (o.style === 'sat') { const e = o.edge * cam.s; l.globalAlpha = .9; l.filter = `blur(${(e / 2).toFixed(1)}px)`; l.drawImage(iv, 0, 0); l.globalAlpha = .55; l.filter = 'blur(1.5px)'; l.drawImage(iv, 0, 0); }
    else { l.globalAlpha = .35; l.filter = 'blur(6px)'; l.drawImage(iv, 0, 0); l.globalAlpha = .9; l.filter = 'blur(1.2px)'; l.drawImage(iv, 0, 0); }
    l.filter = 'none'; l.globalAlpha = 1;
    // shadow on the ground, then the flag
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (o.style === 'sat') { c.globalAlpha = .55; c.filter = 'blur(9px) brightness(0)'; c.drawImage(mv, 5, 9); c.filter = 'none'; c.globalAlpha = 1; }
    c.drawImage(lv, 0, 0); c.restore();
    return mv;
  }

  function outline(c, cam, path, lw = 2.6) {   // thin white outline of the target country (with a faint dark halo so it reads on light land)
    c.save(); setW(c, cam); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = (lw + 3) / cam.s; c.stroke(path);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = lw / cam.s; c.stroke(path); c.restore();
  }

  // ---------- title + counter (Anton, white with shadow; the counter yellow-orange) ----------
  function hud(c, name, count) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = '150px Anton, sans-serif'; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
    c.fillStyle = '#FFFFFF'; c.fillText(name, 540, 330);
    c.font = '92px Anton, sans-serif'; const g = c.createLinearGradient(0, 360, 0, 452); g.addColorStop(0, '#FFE07A'); g.addColorStop(.55, '#F5B532'); g.addColorStop(1, '#E08A1E');
    c.fillStyle = g; c.fillText(count, 540, 452); c.shadowColor = 'transparent';
    c.lineWidth = 2; c.strokeStyle = 'rgba(90,45,0,.55)'; c.strokeText(count, 540, 452);
    c.restore();
  }

  // ---------- map B (copy of the gs_scenes drawing; read-only use of MAPSTYLE) ----------
  let MB = null;
  function mapB() {
    if (MB) return MB;
    const P = MILL, MC = (() => { const r = {}; for (const [id, o] of Object.entries(GEO.countries)) r[id] = o.r; return MAPSTYLE.mapColors(r, { '752': 'SE' }); })();
    const ctry = [], NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() }, LAND = new Path2D();
    for (const [id, o] of Object.entries(GEO.countries)) { if (id === '010') continue; const col = MC.col[id] || '#CCCCCC', p = pathOf(o.r, P), b = wbox(llbb(o.r), P);
      ctry.push({ id, p, b, col }); NH.addPath(p); K[MAPSTYLE.forestKind(col)].addPath(p); }
    for (const r of GEO.land) { if (r.every(q => q[1] < -58)) continue; r.forEach(([lo, la], i) => { const x = P.x(lo), y = P.y(la); i ? LAND.lineTo(x, y) : LAND.moveTo(x, y); }); LAND.closePath(); }
    return MB = { ctry, NH, K, LAND, BORDS: MAPSTYLE.smoothLines(GEO.borders, (lo, la) => [P.x(lo), P.y(la)]), RIV: MAPSTYLE.riverPaths(window.RELIEF_VEC, (lo, la) => [P.x(lo), P.y(la)]), LK: MAPSTYLE.lakePaths(window.RELIEF_VEC, (lo, la) => [P.x(lo), P.y(la)]) };
  }
  const LOG3 = Math.log(3);
  function waveCells(p) { const out = []; for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); } return out; }
  function drawMapB(c, cam, T, skip) {
    const G = mapB(), p = cam.s, ks = 1, SP = cl(p * D * 14.6, 150, 600), us = SP / p;
    const vb = [cam.cx - cam.ox / p, cam.cy - cam.oy / p, cam.cx + (1080 - cam.ox) / p, cam.cy + (1920 - cam.oy) / p];
    const V = { P3: (x, y) => { const [sx, sy] = toS(cam, x, y); return [sx, sy, SP, 1]; }, plane: (c2, k2, x, y) => { const [sx, sy] = toS(cam, x, y); c2.setTransform(k2 * p, 0, 0, -k2 * p, k2 * sx, k2 * sy); }, eye: [cam.cx, cam.cy] };
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, { dark: 0, rough: 0 }, V, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    MAPSTYLE.cloudShadows(c, T, ks, vb, { dark: 0 }, V, { cell: 3 ** Math.round(Math.log(520 / p) / LOG3) });
    const all = new Path2D(); all.addPath(G.LAND, new DOMMatrix([p, 0, 0, p, cam.ox - cam.cx * p, cam.oy - cam.cy * p]));
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      setW(c, cam); c.lineJoin = 'round';
      for (const o of G.ctry) { if (o.b[2] < vb[0] || o.b[0] > vb[2] || o.b[3] < vb[1] || o.b[1] > vb[3]) continue; c.fillStyle = o.col; c.fill(o.p); }
      const R = MAPSTYLE.RELIEF; if (R.img) { const M = R.meta, y0 = M.y0 * D, hh = M.h / M.ppd * D;
        const put = (img, clip, a = 1, op = 'source-over') => { c.save(); setW(c, cam); c.clip(G.NH); if (clip) c.clip(clip); c.globalAlpha = a; c.globalCompositeOperation = op; c.imageSmoothingQuality = 'low'; c.drawImage(img, -PI, y0, 2 * PI, hh); c.restore(); };
        put(R.img.dark, G.K.light, .35); put(R.img.dark, G.K.dark); put(R.img.tint, G.K.green); put(R.img.relief, null, 1, 'soft-light'); setW(c, cam); }
      for (const o of G.ctry) { if (o.b[2] < vb[0] || o.b[0] > vb[2] || o.b[3] < vb[1] || o.b[1] > vb[3]) continue; MAPSTYLE.countryVolume(c, o.p, us, 1); }
      MAPSTYLE.rivers(c, G.RIV, us, vb, G.NH); MAPSTYLE.borders(c, G.BORDS, us);
      c.save(); c.clip(G.NH); MAPSTYLE.lakes(c, G.LK.all, us); c.restore(); MAPSTYLE.lakes(c, G.LK.big, us);
      if (skip) skip(c, us);
      c.setTransform(1, 0, 0, 1, 0, 0);
    });
    c.setTransform(1, 0, 0, 1, 0, 0);
    return { us };
  }

  // ---------- the probe frames ----------
  const SEFI_LL = llbb(rings('SE', 'FI', 'AX'));
  const fboxSE = P => flagBox('SE', wbox(SEFI_LL, P));               // FIXED: the final empire's box (the flag never moves)
  const TURKU = [22.27, 60.45];
  const FI_AREA = area(rings('FI', 'AX'));
  // the growth radius for «half of Finland» / «all of Finland» (world units of the projection; fitted once from the mask, see SAT.measure)
  const GROW = { half: .42, full: 1 };   // .42 → 50 % of Finland (SAT.measure, map C)
  function growOf(P, f) {   // f = 0…1 of the radius that covers all Finland from Turku
    const Rfull = Math.hypot(P.x(29.5) - P.x(TURKU[0]), P.y(70.1) - P.y(TURKU[1])) * 1.05;   // Turku → the far north tip
    return { blob: blobPath(P, TURKU, Rfull * f), land: pathOf(rings('FI', 'AX'), P), feather: 4 };
  }
  const plCam = (P, wpx, oy = 900) => { const b = llbb(rings('PL')), w = P.x(b[2]) - P.x(b[0]); return camAt(P, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, wpx / w, 540, oy); };
  const baltCam = P => { const s = 1080 / (P.x(32.5) - P.x(7.5)); return { cx: P.x(20), cy: P.y(61.4), s, ox: 540, oy: 930 }; };

  // dark rim width (world units) = 3 % of the country's size (√ of its bbox area)
  const sizeOf = (P, ...codes) => { const b = wbox(llbb(rings(...codes)), P); return Math.sqrt((b[2] - b[0]) * (b[3] - b[1])); }, edgeOf = (P, ...c) => .03 * sizeOf(P, ...c);
  const FRAMES = {
    K1: { map: 'C', cam: () => plCam(MERC, 610), draw(c, cam) {
      flagWindow(c, { code: 'PL', fbox: picBox('PL', wbox(llbb(rings('PL')), MERC)), cam, full: [pathOf(rings('PL'), MERC)], style: 'sat', pic: true, edge: edgeOf(MERC, 'PL') });
      outline(c, cam, pathOf(rings('PL'), MERC)); } },
    K1full: { map: 'C', cam: () => plCam(MERC, 1400, 960), draw(c, cam) { FRAMES.K1.draw(c, cam); } },
    K1raw: { map: 'C', cam: () => plCam(MERC, 1400, 960), draw() {} },   // the bare satellite at «Poland full screen» (sharpness check)
    K2: { map: 'C', cam: () => baltCam(MERC), draw(c, cam, o) { const f = o.f ?? GROW.half;
      flagWindow(c, { code: 'SE', fbox: picBox('SE', wbox(SEFI_LL, MERC)), cam, full: [pathOf(rings('SE'), MERC)], grow: growOf(MERC, f), style: 'sat', pic: true, edge: edgeOf(MERC, 'SE') });
      outline(c, cam, pathOf(rings('PL'), MERC)); hud(c, 'SWEDEN', o.count || '68.00% of Poland'); } },
    K3: { map: 'C', cam: () => baltCam(MERC), draw(c, cam, o) { FRAMES.K2.draw(c, cam, { ...o, f: GROW.full }); } },
    K4: { map: 'B', cam: () => baltCam(MILL), draw(c, cam, o) {
      flagWindow(c, { code: 'SE', fbox: o.pic ? picBox('SE', wbox(SEFI_LL, MILL)) : fboxSE(MILL), cam, full: [pathOf(rings('SE'), MILL)], grow: growOf(MILL, GROW.full), style: 'mapb', pic: !!o.pic });
      setW(c, cam); const se = pathOf(rings('SE', 'FI', 'AX'), MILL), us = cl(cam.s * D * 14.6, 150, 600) / cam.s;
      MAPSTYLE.countryVolume(c, se, us, 1); c.strokeStyle = '#1B1B2A'; c.lineJoin = 'round'; c.lineWidth = 4.5 / cam.s; c.stroke(se); c.setTransform(1, 0, 0, 1, 0, 0);
      outline(c, cam, pathOf(rings('PL'), MILL)); hud(c, 'SWEDEN', o.count || '68.00% of Poland'); } },
    K4lib: { map: 'B', cam: () => baltCam(MILL), draw(c, cam, o) { FRAMES.K4.draw(c, cam, { ...o, pic: true }); } },   // comparison only: map B + library picture
  };

  async function shot(c, name, o = {}) {
    const F = FRAMES[name], cam = F.cam(), t0 = performance.now();
    await Promise.all(['PL', 'SE'].map(flagImg));   // the probe's library pictures
    if (F.map === 'C') await prepareSat(cam);
    const t1 = performance.now();
    if (F.map === 'C') drawSat(c, cam); else drawMapB(c, cam, 0);
    F.draw(c, cam, o);
    if (o.maskOnly) { const mv = LAY.mask; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, 1080, 1920); c.drawImage(mv, 0, 0); }
    return { load: t1 - t0, draw: performance.now() - t1, tiles: F.map === 'C' ? visibleTiles(cam).length : 0, level: F.map === 'C' ? levelOf(cam) : null, cached: CACHE.size, bytes: loadedBytes };
  }
  // measure: share of Finland covered by the growth window (pixels of the mask inside Finland), for tuning GROW
  function measure(c, f, P = MERC) {
    const cam = baltCam(P), g = growOf(P, f), W = 1080, H = 1920;
    const [av, a] = layer('mA', W, H); setW(a, cam); a.fillStyle = '#fff'; a.fill(g.land);
    const cnt = v => { const d = v.getContext('2d').getImageData(0, 0, W, H).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 127; return n; };
    const full = cnt(av); drawMask(cam, W, H, [], g); return cnt(LAY.growLand) / full;
  }
  // api: the building blocks for clip engines on map C (d2/cg_scenes.js …)
  const api = { MERC, camAt, setW, toS, levelOf, prepareSat, drawSat, flagWindow, flagImg, imgOf: code => FIMG[code.toLowerCase()].img, setImg: (code, img) => { const p = Promise.resolve(img); p.img = img; FIMG[code.toLowerCase()] = p; },   // setImg: a picture made in code (cg2: taller SU flag)
    flagBox, outline, layer, blobPath, rnd, pathOf };
  return { shot, measure, GROW, FRAMES, flagImg, visibleTiles, MERC, MILL, api };
})();
