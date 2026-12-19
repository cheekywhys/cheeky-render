// d2/gs_scenes.js — grew_shrank_remake_1 «Countries that GREW vs SHRANK» (remake of CheekyWhys sizes_1 on map B).
// Mechanics 1:1 with the old video: 5 countries one after another, one country = one shot, yellow counters «year + km²», the percent red / green,
// cuts on the beat. BRITAIN → SPAIN (empires lose almost everything) → the drop → USA → RUSSIA → CANADA (grows the most).
// Each country has its own trick, used once: colonies tear off as balls (GB) / the flag drains like the tide (ES) / flags thrown (US) /
// the «whoosh» dash (RU) / hops (CA).
// Map B (d2/map_style.js v2): the world in a Miller-like projection — the SAME rows as the relief rasters (MAPSTYLE.RELIEF), so they are
// laid on with one drawImage. World units: X = lon (rad), Y = −1.25·ln tan(π/4 + 0.4·lat) (Y down).
// Data: d2/data/gs_hist.js (tools/gs_maps.py: historical-basemaps + Natural Earth, geodesic areas).
// Music: Kordhell — Murder In My Mind (owner's recording music_lib/записи/murder_in_my_mind_rec.m4a; frame 0 = 10.720 s of it = track 0:09.90);
// grid fitted on the kicks: beat 0.4996 s (120.1 BPM), the drop = beat 14 = 6.994 s (USA starts on it). fix1: 35 beats = 17.486 s (Canada 7 beats).
window.GSS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;
  const BP = .4996, B = k => k * BP, END = B(35);
  const SC = [{ id: 'gb', b0: 0 }, { id: 'es', b0: 7 }, { id: 'us', b0: 14 }, { id: 'ru', b0: 21 }, { id: 'ca', b0: 28 }];
  SC.forEach((s, i) => { s.t0 = B(s.b0); s.t1 = i < 4 ? B(SC[i + 1].b0) : END; });
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : Math.exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .7); return u < .07; };
  const jit = (t, a) => [a * sin(t * 94), a * cos(t * 81)];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const tx = (c, s, x0, y0, x1, y1) => { if (window.TL) TL.text(c, s, x0, y0, x1, y1); };
  const ovl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.overlay(c, id, x0, y0, x1, y1); };
  const hopAir = (t, t0, dur, h) => { const w = (t - t0) / dur; return w > 0 && w < 1 ? 4 * w * (1 - w) * h : 0; };

  // ---------- projection + geography ----------
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * cl(lat, -89, 89) * D));
  const W = (lon, lat) => [lon * D, -MY(lat)];
  const GEO = window.TZGEO, RV = window.RELIEF_VEC, H = window.GS_HIST;
  const pathOf = rings => { const p = new Path2D(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } return p; };
  const bbOf = (rings, lo0 = -181, lo1 = 181) => { let b = [1e9, 1e9, -1e9, -1e9]; for (const r of rings) { const m = r.reduce((s, q) => s + q[0], 0) / r.length; if (m < lo0 || m > lo1) continue;
    for (const [lo, la] of r) b = [Math.min(b[0], lo), Math.min(b[1], la), Math.max(b[2], lo), Math.max(b[3], la)]; } return b; };
  const wbb = b => { const [x0, y1] = W(b[0], b[1]), [x1, y0] = W(b[2], b[3]); return [x0, y0, x1, y1]; };   // lon/lat box → world box
  const MC = (() => { const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r; return MAPSTYLE.mapColors(rings, { '826': 'GB' }); })();
  const colIso = iso => MC.col[String(iso).padStart(3, '0')] || '#D8C9A8';
  const G = (() => {
    const ctry = [], NH = new Path2D(), K = { dark: new Path2D(), green: new Path2D(), light: new Path2D() }, LAND = new Path2D();
    for (const [id, o] of Object.entries(GEO.countries)) { if (id === '010') continue; const col = MC.col[id] || '#CCCCCC', p = pathOf(o.r);
      const b = wbb(bbOf(o.r)); ctry.push({ id, p, b, col }); NH.addPath(p); K[MAPSTYLE.forestKind(col)].addPath(p); }
    for (const r of GEO.land) { if (r.every(q => q[1] < -58)) continue; r.forEach(([lo, la], i) => { const [x, y] = W(lo, la); i ? LAND.lineTo(x, y) : LAND.moveTo(x, y); }); LAND.closePath(); }
    return { ctry, NH, K, LAND, BORDS: MAPSTYLE.smoothLines(GEO.borders, W), RIV: MAPSTYLE.riverPaths(RV, W), LK: MAPSTYLE.lakePaths(RV, W) };
  })();

  // ---------- camera: { cx, cy (world), p (px per unit), ox, oy (screen point of cx, cy) } ----------
  const RECT = [40, 372, 1040, 960];   // the land lives here: under the counters, above the hero's head (ball top ≈ y 965)
  function fit(b, rect = RECT) {       // b = lon/lat box; bottom-centre of the box on the bottom-centre of the rect
    const [x0, y0, x1, y1] = wbb(b), p = Math.min((rect[2] - rect[0]) / (x1 - x0), (rect[3] - rect[1]) / (y1 - y0));
    return { cx: (x0 + x1) / 2, cy: y1, p, ox: (rect[0] + rect[2]) / 2, oy: rect[3] };
  }
  const camLerp = (a, b, w) => ({ cx: lerp(a.cx, b.cx, w), cy: lerp(a.cy, b.cy, w), p: Math.exp(lerp(Math.log(a.p), Math.log(b.p), w)), ox: lerp(a.ox, b.ox, w), oy: lerp(a.oy, b.oy, w) });
  // keys: [t (scene time), cam, easing of the segment that ends here]
  function camKeys(keys, t) {
    if (t <= keys[0][0]) return { ...keys[0][1] };
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [ta, a] = keys[i - 1], [tb, b, e] = keys[i], f = e === 'o' ? ease.o : e === 'i' ? ease.i : ease.io; return camLerp(a, b, f(seg(t, ta, tb))); }
    return { ...keys[keys.length - 1][1] };
  }
  const SX = (cam, [X, Y]) => [cam.ox + (X - cam.cx) * cam.p, cam.oy + (Y - cam.cy) * cam.p];
  const SL = (cam, lo, la) => SX(cam, W(lo, la));
  const setW = (c, cam, ks) => c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox - cam.cx * cam.p), ks * (cam.oy - cam.cy * cam.p));
  // push-in on the face (losses): zoom z about the screen point F, applied to the map camera and the balls alike
  const F = [540, 1130];
  const zoomCam = (cam, z) => z === 1 ? cam : { ...cam, p: cam.p * z, ox: F[0] + (cam.ox - F[0]) * z, oy: F[1] + (cam.oy - F[1]) * z };
  const ZP = (z, x, y) => [F[0] + (x - F[0]) * z, F[1] + (y - F[1]) * z];

  // ---------- flags ----------
  const ASP = c => c === 'BURG' ? 1.5 : (FUA.ASP && FUA.ASP[c]) || 1.5;
  function burgundy(c, w, h) {   // the Cross of Burgundy (Spanish Empire): white field, red ragged saltire
    c.fillStyle = '#F7F3EA'; c.fillRect(0, 0, w, h); c.strokeStyle = '#C8102E'; c.lineCap = 'butt'; c.lineWidth = h * .17;
    for (const [a, b2] of [[[0, 0], [w, h]], [[w, 0], [0, h]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b2); c.stroke(); }
    c.fillStyle = '#C8102E'; for (let i = 1; i < 9; i++) for (const s of [0, 1]) { const k = i / 9, x = s ? w * (1 - k) : w * k, y = h * k;
      for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * h * .1 * (s ? -1 : 1) * .7, y + d * h * .07, h * .045, 0, TAU); c.fill(); } }
  }
  function flagAt(c, code, x, y, w, h) {   // drawn in a local 600-wide space (flag painters may use absolute line widths)
    const k = w / 600; c.save(); c.translate(x, y); c.scale(k, k * (h / w) / (1 / ASP(code)));
    if (code === 'BURG') burgundy(c, 600, 600 / ASP(code)); else if (code === 'CO') { c.fillStyle = '#FCD116'; c.fillRect(0, 0, 600, 200); c.fillStyle = '#003893'; c.fillRect(0, 200, 600, 100); c.fillStyle = '#CE1126'; c.fillRect(0, 300, 600, 100); }
    else FUA.FLAG[code](c, 0, 0, 600, 600 / ASP(code), {});
    c.restore();
  }
  function flagCover(c, code, b) {   // b = world box; the flag covers it (no field continuation needed)
    const a = ASP(code), bw = b[2] - b[0], bh = b[3] - b[1], w = Math.max(bw, bh * a) * 1.02, h = w / a;
    flagAt(c, code, (b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h);
  }
  // a hero territory: the flag clipped to the land, volume, a thick dark edge
  function terr(c, path, code, fb, us, p, a = 1) {
    if (a <= .01) return; c.save(); c.globalAlpha = a; c.save(); c.clip(path); flagCover(c, code, fb); c.restore();
    MAPSTYLE.countryVolume(c, path, us, 1); c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = 4.5 / p; c.stroke(path); c.restore();
  }

  // ---------- map ----------
  const LOG3 = Math.log(3);
  function waveCells(p) { const out = []; for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); } return out; }
  function relief(c, cam, ks) {
    const R = MAPSTYLE.RELIEF; if (!R.img) return; const M = R.meta, y0 = M.y0 * D, hh = M.h / M.ppd * D;
    const put = (img, clip, a = 1, op = 'source-over') => { c.save(); setW(c, cam, ks); c.clip(G.NH); if (clip) c.clip(clip); c.globalAlpha = a; c.globalCompositeOperation = op; c.imageSmoothingQuality = 'low'; c.drawImage(img, -PI, y0, 2 * PI, hh); c.restore(); };
    put(R.img.dark, G.K.light, .35); put(R.img.dark, G.K.dark); put(R.img.tint, G.K.green); put(R.img.relief, null, 1, 'soft-light');
    setW(c, cam, ks);
  }
  // overLand(c, us) draws the hero territory INSIDE the land pass (so the coast bevel lies over it too)
  function drawMap(c, cam, T, ks, overLand) {
    const p = cam.p, pdeg = p * D, SP = cl(pdeg * 14.6, 150, 600), us = SP / p;
    const vb = [cam.cx - cam.ox / p, cam.cy - cam.oy / p, cam.cx + (1080 - cam.ox) / p, cam.cy + (1920 - cam.oy) / p];
    const V = { P3: (x, y) => { const [sx, sy] = SX(cam, [x, y]); return [sx, sy, SP, 1]; }, plane: (c2, k2, x, y) => { const [sx, sy] = SX(cam, [x, y]); c2.setTransform(k2 * p, 0, 0, -k2 * p, k2 * sx, k2 * sy); }, eye: [cam.cx, cam.cy] };
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, { dark: 0, rough: 0 }, V, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    MAPSTYLE.cloudShadows(c, T, ks, vb, { dark: 0 }, V, { cell: 3 ** Math.round(Math.log(520 / p) / LOG3) });
    const all = new Path2D(); all.addPath(G.LAND, new DOMMatrix([p, 0, 0, p, cam.ox - cam.cx * p, cam.oy - cam.cy * p]));
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      setW(c, cam, ks); c.lineJoin = 'round';
      for (const o of G.ctry) { if (o.b[2] < vb[0] || o.b[0] > vb[2] || o.b[3] < vb[1] || o.b[1] > vb[3]) continue; c.fillStyle = o.col; c.fill(o.p); }
      relief(c, cam, ks);
      for (const o of G.ctry) { if (o.b[2] < vb[0] || o.b[0] > vb[2] || o.b[3] < vb[1] || o.b[1] > vb[3]) continue; MAPSTYLE.countryVolume(c, o.p, us, 1); }
      MAPSTYLE.rivers(c, G.RIV, us, vb, G.NH); MAPSTYLE.borders(c, G.BORDS, us);
      c.save(); c.clip(G.NH); MAPSTYLE.lakes(c, G.LK.all, us); c.restore(); MAPSTYLE.lakes(c, G.LK.big, us);
      if (overLand) { setW(c, cam, ks); overLand(c, us); }
      c.setTransform(ks, 0, 0, ks, 0, 0);
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
    return { us, vb };
  }

  // ---------- data of the five shots ----------
  const AREA = { gb: [35.5, .24], es: [13.7, .51], us: [2.3, 9.83], ru: [2.8, 17.1], ca: [null, 9.98] };
  // Britain: 5 waves (IN, CA, AU, ZA, EG) — every piece its own flag box; the new ball stands on the main land of its wave
  // fix1 order: India first (the hook, already cracking on frame 0), Egypt earlier (≥ 0.8 s on screen), southern Africa last
  // fix2 (owner 14.12): the ball of the 4th wave is NIGERIA (indep. 1960, pops while the counter shows 1956–1966), of the 5th ZIMBABWE (1980);
  // the land of the waves stays the same data groups (EG group → NG, ZA group → ZW), each ball stands on its own country
  const GB_ORD = ['IN', 'CA', 'AU', 'NG', 'ZW'], GB_SRC = { NG: 'EG', ZW: 'ZA' };
  const GBW = GB_ORD.map(code => ({ ...H.gb.waves.find(w => w.code === (GB_SRC[code] || code)), code })).map((w, k) => ({ ...w, k, pieces: w.pieces.map(q => ({ ...q, path: pathOf(q.rings), wb: wbb(q.bb), cw: W(...q.c), col: colIso(q.iso) })) }));
  // one Union Jack over a cluster of neighbouring colonies (pieces of the same wave within 28° of each other), not confetti of small flags
  for (const w of GBW) for (const q of w.pieces) { const near = w.pieces.filter(o => Math.hypot(o.c[0] - q.c[0], o.c[1] - q.c[1]) < 28 && o.bb[2] - o.bb[0] < 90);
    q.fb = near.reduce((b, o) => [Math.min(b[0], o.wb[0]), Math.min(b[1], o.wb[1]), Math.max(b[2], o.wb[2]), Math.max(b[3], o.wb[3])], q.wb.slice()); }
  const GB_HOME = { IN: [77.5, 15], CA: [-103, 56.5], AU: [133, -26], ZW: [33, -27], NG: [0, 10] };   // ZW south-east of its land, NG west (bottom on Nigeria's coast): the two balls do not overlap on the world map
  const UK = { path: pathOf(H.gb.uk.rings), wb: wbb(H.gb.uk.bb) };
  const GB_REM = (() => { let a = H.gb.total; return GBW.map(w => (a -= w.a) / 1e6); })();
  const ESW = H.es.waves.map(w => ({ ...w, pieces: w.pieces.map(q => ({ ...q, path: pathOf(q.rings), wb: wbb(q.bb), cw: W(...q.c) })) }));
  const ES_ORDER = ['AR', 'CO', 'PE', 'MX', 'PH'], ES_YEAR = [1816, 1819, 1824, 1821, 1898];
  const ESo = ES_ORDER.map(code => ESW.find(w => w.code === code));
  const ES_HOME = { path: pathOf(H.es.home.rings), wb: wbb(H.es.home.bb) };
  const ES_REM = (() => { let a = H.es.total; return ESo.map(w => (a -= w.a) / 1e6); })();
  const SPAIN = W(-4, 40);
  const grow = (st, lo0, lo1) => st.map(s => ({ n: s.n, a: s.a / 1e6, all: pathOf(s.all.filter(r => { const m = r.reduce((q, v) => q + v[0], 0) / r.length; return m >= lo0 && m <= lo1; })),
    bb: bbOf(s.all, lo0, lo1), add: s.add ? { path: pathOf(s.add.rings), bb: bbOf(s.add.rings, lo0, lo1), wb: wbb(bbOf(s.add.rings, lo0, lo1)) } : null }));
  const US = grow(H.us, -181, 181), RU = grow(H.ru, 0, 181), CA0 = grow(H.ca, -181, 0);
  // fix1: Canada in 7 beats → two steps 1867 → 1870 → 1949 (the 1880 step dropped; its land joins the 1949 step)
  const mergeAdd = (a, b) => { const path = new Path2D(); path.addPath(a.path); path.addPath(b.path); const bb = [Math.min(a.bb[0], b.bb[0]), Math.min(a.bb[1], b.bb[1]), Math.max(a.bb[2], b.bb[2]), Math.max(a.bb[3], b.bb[3])]; return { path, bb, wb: wbb(bb) }; };
  const CA = [CA0[0], CA0[1], { ...CA0[3], add: mergeAdd(CA0[2].add, CA0[3].add) }];
  US[3].bb = [-170, 18.5, -66.5, 71.5];   // TODAY: the Aleutians cross 180° — the box by hand (Alaska + Hawaii + the 48)
  AREA.ca[0] = CA[0].a;
  const US_FB = wbb([-125, 24.5, -66.9, 49.4]), RU_FB = wbb([27, 41, 180, 78]), CA_FB = wbb([-141, 41.7, -52.6, 70]);   // stable flag boxes (the flag does not jump as land grows)
  // points where thrown flags land (inside each added region), spread apart
  const pickPts = (path, b, n, seed) => { const cv = document.createElement('canvas').getContext('2d'), out = [];
    for (let i = 0; i < 400 && out.length < n * 6; i++) { const lo = lerp(b[0], b[2], hash(i * 1.7 + seed)), la = lerp(b[1], b[3], hash(i * 2.9 + seed * 3)), [x, y] = W(lo, la); if (cv.isPointInPath(path, x, y)) out.push([lo, la]); }
    const pk = [out[0]]; while (pk.length < n && out.length) { let best = null, bd = -1; for (const q of out) { const d = Math.min(...pk.map(r => Math.hypot(r[0] - q[0], r[1] - q[1]))); if (d > bd) { bd = d; best = q; } } pk.push(best); } return pk; };
  const US_PTS = [1, 2, 3].map(k => pickPts(US[k].add.path, k === 3 ? [-168, 52, -141, 70] : US[k].add.bb, 4, k * 11));

  // ---------- balls ----------
  // [scene time, mouth, brow, speech end] — open mouths only in short «speech» windows (stop-list p.10)
  const MO = {
    GB: [[0, 'gaspP', 'worried', .38], [.38, 'clenchP', 'angry'], [.95, 'ohP', 'worried', 1.3], [1.3, 'flatP', 'angry'],[1.55, 'gaspP', 'worried', 1.92], [1.92, 'clenchP', 'angry'], [2.5, 'wavyP', 'worried'], [3.05, 'ohP', 'worried', 3.45], [3.45, 'wavyP', 'worried']],
    IN: [[0, 'laughP', 'up', .45], [.45, 'smileT', 'up']], CA_s: [[0, 'wheeP', 'up', .4], [.4, 'tightT', 'sly']], AU: [[0, 'tongueP', 'up', .4], [.4, 'sideTongueP', 'sly']],
    ZW: [[0, 'wheeP', 'up', .42], [.42, 'chewT', 'sly'], [.85, 'puffP', 'up']], NG: [[0, 'wheeP', 'up', .4], [.4, 'hmP', 'sly'], [.85, 'laughP', 'up', 1.15], [1.15, 'smugP', 'sly']],
    ES: [[0, 'smugP', 'sly'], [.6, 'ohP', 'worried', .95], [.95, 'pressP', 'angry'], [1.5, 'gaspP', 'worried', 1.9], [1.9, 'wavyP', 'worried'], [2.55, 'ohP', 'worried', 2.95], [2.95, 'flatP', 'worried'], [3.05, 'wavyP', 'worried']],
    US: [[0, 'smugP', 'up'], [.36, 'grinT', 'up', .74], [.74, 'smileT', 'sly'], [1.0, 'yellT', 'up', 1.38], [1.38, 'tightT', 'sly'], [2.36, 'grinT', 'up', 2.74], [2.74, 'smugP', 'up'], [3.0, 'smileT', 'sly']],
    RU: [[0, 'tightT', 'angry'], [.36, 'roarT', 'angry', .7], [.7, 'hmP', 'sly'], [1.36, 'roarT', 'angry', 1.7], [1.7, 'tightT', 'sly'], [2.4, 'yellT', 'up', 2.8], [2.8, 'smugP', 'up'], [3.15, 'smileT', 'up']],
    CA: [[0, 'pressP', 'worried'], [.3, 'wheeP', 'up', .66], [.66, 'smileT', 'up'], [1.3, 'wheeP', 'up', 1.64], [1.64, 'sideTongueP', 'up'], [2.4, 'ohP', 'up', 2.78], [2.78, 'smileT', 'up']],
  };
  // the small GB balls' mouths run from their own pop time
  const mouthAt = (key, t) => { const l = MO[key]; let e = l[0]; for (const q of l) if (t >= q[0]) e = q; return e; };
  const snapK = (key, t) => { let d = 9; for (const q of MO[key]) if (t >= q[0] && q[0] > 0) d = t - q[0]; return pulse(d, .03, .08); };
  function baseBall(id, key, x, y, r, T, t, ph = 0) {
    const br = 1 + .025 * sin(T * 3.1 + ph), [, m, brow, sp] = mouthAt(key, t);
    const b = { id, x, y, r, t: T, sx: br, sy: 2 - br, look: [0, 0], brow, lid: .2, squint: .25, mouth: m, mouthK: sp ? 1 + .15 * sin(T * 26) : 1, rot: .04 * sin(T * 2.4 + ph), under: [], over: [], props: [], inside: [], deep: .06 };
    const sn = snapK(key, t); b.sy *= 1 + .08 * sn; b.sx *= 1 - .05 * sn; return b;
  }
  function put(c, b, seed) { if (blink(b.t, seed) && !b.happy && !b.wide && !b.shades) b.lid = 1; FUF.ball(c, b); return b; }
  const SPEECH = [];
  for (const [key, l] of Object.entries(MO)) { const id = key === 'CA_s' ? 'CA' : key; const sc = { GB: 0, IN: -1, CA_s: -1, AU: -1, ZW: -1, NG: -1, ES: 1, US: 2, RU: 3, CA: 4 }[key];
    if (sc >= 0) for (const e of l) if (e[3]) SPEECH.push({ who: id, start: SC[sc].t0 + e[0], end: SC[sc].t0 + e[3] }); }
  const glove = (side, hx, hy, a, kind, s = .3, o = {}) => (c, r) => FUF.glove(c, side * .82 * r, .2 * r, hx * r, hy * r, s * r, a, kind, { sleeve: '#F4EEE3', ...o });
  let HX = 540; const HR = 275, HG = 1240 + HR;   // the hero: 550 px, centre at 64.5 % of the height (y 1240), stands on y 1515; x per shot (HXS)
  const HXS = { gb: 395, es: 790, us: 560, ru: 500, ca: 540 };

  // ---- outfits (ball-local, r = radius, centre at 0,0) ----
  const gem = (c, x, y, rr, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.lineWidth = rr * .35; c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - rr * .3, y - rr * .3, rr * .3, 0, TAU); c.fill(); };
  // the St Edward's-like crown: ermine band, gold arches, red velvet cap, cross on top. slip 0..1 = slides off to the right
  const crown = (t, slip = 0) => (c, r) => { c.save(); c.translate(.1 * r * slip + .02 * r, -.84 * r + .12 * r * slip); c.scale(.8, .8); c.rotate(-.12 + .55 * slip + .03 * sin(t * 2.2)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    c.fillStyle = '#B5122E'; c.beginPath(); c.ellipse(0, -.22 * r, .44 * r, .3 * r, 0, PI, TAU); c.fill(); c.stroke();
    const gg = c.createLinearGradient(-.5 * r, 0, .5 * r, 0); gg.addColorStop(0, '#E8A315'); gg.addColorStop(.4, '#FFE27A'); gg.addColorStop(1, '#C47E0A');
    c.fillStyle = gg; for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * .38 * r - .06 * r, -.05 * r); c.quadraticCurveTo(s * .3 * r, -.62 * r, 0, -.5 * r); c.lineTo(0, -.44 * r); c.quadraticCurveTo(s * .24 * r, -.52 * r, s * .38 * r + .06 * r, -.05 * r); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, -.6 * r, .07 * r, 0, TAU); c.fill(); c.stroke(); c.fillRect(-.03 * r, -.82 * r, .06 * r, .2 * r); c.strokeRect(-.03 * r, -.82 * r, .06 * r, .2 * r); c.fillRect(-.09 * r, -.76 * r, .18 * r, .05 * r); c.strokeRect(-.09 * r, -.76 * r, .18 * r, .05 * r);
    c.fillStyle = gg; c.beginPath(); c.roundRect(-.5 * r, -.12 * r, r, .16 * r, .05 * r); c.fill(); c.stroke();
    gem(c, 0, -.04 * r, .055 * r, '#1E5BD8'); gem(c, -.3 * r, -.04 * r, .045 * r, '#18A050'); gem(c, .3 * r, -.04 * r, .045 * r, '#D81E3A');
    c.fillStyle = '#FBF7EE'; c.beginPath(); c.roundRect(-.54 * r, .03 * r, 1.08 * r, .13 * r, .06 * r); c.fill(); c.stroke();
    c.fillStyle = INK; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-.42 * r + i * .17 * r, .095 * r, .02 * r, .035 * r, 0, 0, TAU); c.fill(); }
    c.restore(); };
  // the teacup in the right hand: porcelain, a blue band, tea + steam; tilt spills drops; held at hand (hx, hy)
  function teacup(c, r, hx, hy, tilt, t, spill) {
    c.save(); c.translate(hx * r, hy * r - .16 * r); c.rotate(tilt); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .028 * r;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, .2 * r, .26 * r, .05 * r, 0, 0, TAU); c.fill(); c.stroke();   // saucer
    c.beginPath(); c.arc(.2 * r, -.02 * r, .07 * r, -1.3, 1.3); c.lineWidth = .045 * r; c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = .02 * r; c.stroke(); c.strokeStyle = INK; c.lineWidth = .028 * r;
    const cup = new Path2D(); cup.moveTo(-.18 * r, -.12 * r); cup.lineTo(.18 * r, -.12 * r); cup.quadraticCurveTo(.17 * r, .17 * r, 0, .17 * r); cup.quadraticCurveTo(-.17 * r, .17 * r, -.18 * r, -.12 * r); cup.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(cup); c.save(); c.clip(cup); c.fillStyle = '#2C5FC8'; c.fillRect(-.2 * r, -.02 * r, .4 * r, .05 * r); c.fillStyle = 'rgba(40,60,120,.18)'; c.fillRect(.05 * r, -.15 * r, .2 * r, .35 * r); c.restore(); c.stroke(cup);
    c.fillStyle = '#A0541E'; c.beginPath(); c.ellipse(0, -.12 * r, .17 * r, .035 * r, 0, 0, TAU); c.fill(); c.lineWidth = .02 * r; c.stroke();
    if (tilt < .3) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .02 * r; for (const s of [-1, 1]) { c.beginPath(); for (let i = 0; i < 8; i++) { const y = -.17 * r - i * .04 * r, x = s * .06 * r + .03 * r * sin(t * 5 + i * .9 + s); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
    // spilled tea: drops flying off the rim
    if (spill > 0 && spill < 1) for (let i = 0; i < 6; i++) { const u = cl(spill * 1.3 - i * .05), x = (.18 + .5 * u + .05 * i) * r, y = (-.14 + 1.2 * u * u - .3 * u) * r;
      if (u <= 0 || u >= 1) continue; c.fillStyle = '#A0541E'; c.beginPath(); c.ellipse(x, y, .035 * r, .05 * r, .5, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.strokeStyle = INK; c.stroke(); }
    c.restore();
  }
  // the conquistador morion: steel comb, curved brim up at both ends, red plume
  const morion = t => (c, r) => { c.save(); c.translate(0, -.78 * r); c.rotate(-.08 + .03 * sin(t * 2)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    c.fillStyle = '#D6303E'; c.beginPath(); c.moveTo(.08 * r, -.42 * r); c.quadraticCurveTo(.55 * r + .05 * r * sin(t * 4), -.75 * r, .78 * r + .06 * r * sin(t * 3.3), -.35 * r); c.quadraticCurveTo(.5 * r, -.48 * r, .18 * r, -.3 * r); c.closePath(); c.fill(); c.stroke();
    const st = c.createLinearGradient(-.6 * r, 0, .6 * r, 0); st.addColorStop(0, '#8E99A8'); st.addColorStop(.35, '#F2F6FA'); st.addColorStop(.7, '#B4BECB'); st.addColorStop(1, '#6E7888');
    c.fillStyle = st; c.beginPath(); c.moveTo(-.9 * r, -.22 * r); c.quadraticCurveTo(-.6 * r, .1 * r, 0, .08 * r); c.quadraticCurveTo(.6 * r, .1 * r, .9 * r, -.22 * r); c.quadraticCurveTo(.6 * r, -.02 * r, 0, -.03 * r); c.quadraticCurveTo(-.6 * r, -.02 * r, -.9 * r, -.22 * r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.48 * r, -.02 * r); c.quadraticCurveTo(-.5 * r, -.42 * r, -.05 * r, -.48 * r); c.quadraticCurveTo(.38 * r, -.44 * r, .48 * r, -.02 * r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.38 * r, -.05 * r); c.quadraticCurveTo(-.3 * r, -.62 * r, .05 * r, -.66 * r); c.quadraticCurveTo(.3 * r, -.5 * r, .34 * r, -.06 * r); c.stroke();   // the comb
    c.fillStyle = '#FFFFFF'; c.globalAlpha = .55; c.beginPath(); c.ellipse(-.2 * r, -.3 * r, .06 * r, .14 * r, .4, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#E8B526'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * .12 * r, -.04 * r, .022 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // the treasure chest held in both hands in front of the lower body; gold 0..1 = how full
  function chest(c, r, gold, t, shake) {
    c.save(); c.translate(shake * .02 * r * sin(t * 40), .9 * r); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    const w = .62 * r, h = .34 * r;
    // open lid behind
    c.fillStyle = '#7A3E18'; c.beginPath(); c.moveTo(-w, -h * .55); c.lineTo(-w * .92, -h * 1.25); c.quadraticCurveTo(0, -h * 1.55, w * .92, -h * 1.25); c.lineTo(w, -h * .55); c.closePath(); c.fill(); c.stroke();
    // gold heap + coins
    if (gold > .02) { const gy = -h * .5 - h * .7 * gold; c.fillStyle = '#F6C431'; c.beginPath(); c.moveTo(-w * .95, -h * .5); c.quadraticCurveTo(-w * .5, gy, 0, gy - h * .1 * gold); c.quadraticCurveTo(w * .5, gy, w * .95, -h * .5); c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 9; i++) { const x = (-.75 + .19 * i) * w, y = gy + h * (.15 + .25 * Math.abs(i - 4) / 4) * 1; c.fillStyle = i % 2 ? '#FFE27A' : '#E0A417'; c.beginPath(); c.ellipse(x, y, .05 * r, .028 * r, .3 * (i % 3 - 1), 0, TAU); c.fill(); c.lineWidth = .015 * r; c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.85)'; const tw = (t * 2.3) % 1; c.beginPath(); c.arc(-.3 * w + .6 * w * tw, gy + .05 * r, .02 * r * sin(PI * tw), 0, TAU); c.fill(); c.lineWidth = .035 * r; }
    const bx = new Path2D(); bx.roundRect(-w, -h * .55, 2 * w, h * 1.3, .04 * r); const gw = c.createLinearGradient(0, -h, 0, h); gw.addColorStop(0, '#A85A24'); gw.addColorStop(1, '#6A3010');
    c.fillStyle = gw; c.fill(bx); c.stroke(bx); c.fillStyle = '#E0A417'; for (const x of [-w * .7, w * .7 - .08 * r]) { c.fillRect(x, -h * .55, .08 * r, h * 1.3); c.strokeRect(x, -h * .55, .08 * r, h * 1.3); }
    c.fillRect(-.07 * r, -h * .2, .14 * r, .16 * r); c.strokeRect(-.07 * r, -h * .2, .14 * r, .16 * r);
    c.restore();
  }
  // tears: two streams down the cheeks + drops (only Spain cries)
  const tears = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha = cl(k * 1.5);
    for (const s of [-1, 1]) { const x = s * .3 * r, y0 = -.02 * r, L = (.2 + .5 * k) * r; c.fillStyle = 'rgba(120,200,255,.9)'; c.strokeStyle = INK; c.lineWidth = .02 * r;
      c.beginPath(); c.moveTo(x - .045 * r, y0); c.quadraticCurveTo(x - .06 * r + .01 * r * sin(t * 9), y0 + L * .6, x - .03 * r, y0 + L); c.lineTo(x + .03 * r, y0 + L); c.quadraticCurveTo(x + .06 * r, y0 + L * .6, x + .045 * r, y0); c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 2; i++) { const u = (t * 1.8 + i * .5 + (s > 0 ? .25 : 0)) % 1, dx = x + s * (.05 + .3 * u) * r, dy = y0 + L + (.1 + .5 * u * u) * r; c.globalAlpha = cl(k * 1.5) * (1 - u);
        c.fillStyle = '#8FD4FF'; c.beginPath(); c.moveTo(dx, dy - .07 * r); c.quadraticCurveTo(dx + .05 * r, dy, dx, dy + .03 * r); c.quadraticCurveTo(dx - .05 * r, dy, dx, dy - .07 * r); c.fill(); c.stroke(); c.globalAlpha = cl(k * 1.5); } }
    c.restore(); };
  const sweat = (k, side = 1) => (c, r) => { if (k <= 0) return; c.fillStyle = '#9FE3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; const y = -.45 * r + k * .35 * r, x = side * .78 * r;
    c.beginPath(); c.moveTo(x, y - .16 * r); c.quadraticCurveTo(x + .1 * r, y, x, y + .06 * r); c.quadraticCurveTo(x - .1 * r, y, x, y - .16 * r); c.fill(); c.stroke(); };
  // the tricorn (1783): black felt, gold trim, a cockade
  const tricorn = (t, off = 0) => (c, r) => { if (off >= 1) return; c.save(); c.translate(.3 * r * off, -.84 * r - .9 * r * off); c.rotate(-.06 + 1.5 * off + .03 * sin(t * 2.4)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    c.fillStyle = '#1D1E2A'; c.beginPath(); c.moveTo(-.86 * r, .02 * r); c.quadraticCurveTo(-.5 * r, -.62 * r, 0, -.38 * r); c.quadraticCurveTo(.5 * r, -.62 * r, .86 * r, .02 * r); c.quadraticCurveTo(0, .2 * r, -.86 * r, .02 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#E7B12A'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.8 * r, .0); c.quadraticCurveTo(0, .16 * r, .8 * r, .0); c.stroke();
    c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.arc(-.38 * r, -.08 * r, .1 * r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#B22234'; c.beginPath(); c.arc(-.38 * r, -.08 * r, .045 * r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-.3 * r, -.35 * r, .2 * r, .06 * r, -.4, 0, TAU); c.fill();
    c.restore(); };
  // the cowboy hat: tan felt, dented crown, curled brim, band with a star
  const cowboy = (t, drop = 0) => (c, r) => { c.save(); c.translate(0, -.86 * r - 1.2 * r * drop); c.rotate(.06 + .03 * sin(t * 2.1) - .4 * drop); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    const g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#9A6A34'); g.addColorStop(.4, '#D9A766'); g.addColorStop(1, '#8A5C2A'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-1.02 * r, -.12 * r); c.quadraticCurveTo(-.95 * r, .14 * r, -.5 * r, .14 * r); c.quadraticCurveTo(0, .22 * r, .5 * r, .14 * r); c.quadraticCurveTo(.95 * r, .14 * r, 1.02 * r, -.12 * r); c.quadraticCurveTo(.8 * r, .02 * r, .5 * r, .0); c.lineTo(-.5 * r, .0); c.quadraticCurveTo(-.8 * r, .02 * r, -1.02 * r, -.12 * r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.48 * r, .02 * r); c.quadraticCurveTo(-.52 * r, -.5 * r, -.2 * r, -.56 * r); c.quadraticCurveTo(0, -.44 * r, .2 * r, -.56 * r); c.quadraticCurveTo(.52 * r, -.5 * r, .48 * r, .02 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3B2414'; c.fillRect(-.47 * r, -.13 * r, .94 * r, .11 * r); c.strokeRect(-.47 * r, -.13 * r, .94 * r, .11 * r);
    c.fillStyle = '#F2C230'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? .035 * r : .08 * r; c.lineTo(.22 * r + cos(a) * rr, -.075 * r + sin(a) * rr); } c.closePath(); c.fill(); c.lineWidth = .018 * r; c.stroke();
    c.restore(); };
  // sunglasses dropping onto the eyes (on 0..1)
  const shades = on => (c, r) => { if (on <= 0) return; const k = ease.o(cl(on)), y = lerp(-1.6, -.12, k) * r; c.save(); c.translate(0, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    c.fillStyle = '#121420'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .08 * r, -.1 * r); c.lineTo(s * .5 * r, -.12 * r); c.quadraticCurveTo(s * .5 * r, .14 * r, s * .3 * r, .14 * r); c.quadraticCurveTo(s * .1 * r, .14 * r, s * .08 * r, -.1 * r); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(-.08 * r, -.08 * r); c.lineTo(.08 * r, -.08 * r); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .2 * r, -.07 * r); c.lineTo(s * .3 * r, -.07 * r); c.lineTo(s * .22 * r, .06 * r); c.lineTo(s * .14 * r, .06 * r); c.closePath(); c.fill(); }
    c.restore(); };
  // a small US flag on a stick (for the throws) drawn in screen px: base at (x, y), height L, angle a
  function stickFlag(c, x, y, L, a, t, ph) { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = L * .09; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.stroke(); c.strokeStyle = '#E8D9B8'; c.lineWidth = L * .045; c.stroke();
    const fw = L * .62, fh = fw / 1.9, wv = sin(t * 9 + ph) * .1; c.save(); c.translate(0, -L); c.transform(1, wv, 0, 1, 0, 0); flagAt(c, 'US', 0, 0, fw, fh); c.lineWidth = L * .04; c.strokeStyle = INK; c.strokeRect(0, 0, fw, fh); c.restore(); c.restore(); }
  // the Cap of Monomakh: gold filigree dome, sable fur band, jewels, a small cross
  const monomakh = (t, k = 1) => (c, r) => { if (k <= 0) return; c.save(); c.translate(0, -.82 * r); c.scale(k, k); c.rotate(.05 + .03 * sin(t * 2.2)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    const g = c.createLinearGradient(-.4 * r, 0, .4 * r, 0); g.addColorStop(0, '#C8890E'); g.addColorStop(.45, '#FFE58A'); g.addColorStop(1, '#B07508'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-.42 * r, -.05 * r); c.quadraticCurveTo(-.44 * r, -.55 * r, 0, -.66 * r); c.quadraticCurveTo(.44 * r, -.55 * r, .42 * r, -.05 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(120,70,0,.7)'; c.lineWidth = .02 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * .11 * r, -.06 * r); c.quadraticCurveTo(i * .09 * r, -.45 * r, 0, -.64 * r); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = .04 * r; gem(c, -.18 * r, -.28 * r, .045 * r, '#D81E3A'); gem(c, .18 * r, -.3 * r, .045 * r, '#18A050'); gem(c, 0, -.42 * r, .05 * r, '#1E5BD8');
    c.fillStyle = '#FFE27A'; c.fillRect(-.025 * r, -.9 * r, .05 * r, .26 * r); c.strokeRect(-.025 * r, -.9 * r, .05 * r, .26 * r); c.fillRect(-.09 * r, -.82 * r, .18 * r, .045 * r); c.strokeRect(-.09 * r, -.82 * r, .18 * r, .045 * r);
    for (let i = 0; i < 9; i++) { const x = -.5 * r + i * .125 * r, rr = (.1 + .02 * hash(i)) * r * (1 + .04 * sin(t * 4 + i)); c.fillStyle = i % 2 ? '#4A2E1E' : '#5C3B26'; c.beginPath(); c.arc(x, .0, rr, 0, TAU); c.fill(); c.lineWidth = .03 * r; c.stroke(); }
    c.restore(); };
  // the Imperial Crown of Russia: two silver half-domes with pearl rows, the arch, the red spinel + cross
  const impCrown = (t, k = 1) => (c, r) => { if (k <= 0) return; c.save(); c.translate(0, -.86 * r); c.scale(k, k); c.rotate(-.04 + .03 * sin(t * 2.3)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    const s = c.createLinearGradient(-.5 * r, 0, .5 * r, 0); s.addColorStop(0, '#9AA4B4'); s.addColorStop(.4, '#FFFFFF'); s.addColorStop(1, '#8A94A6');
    for (const d of [-1, 1]) { c.fillStyle = s; c.beginPath(); c.moveTo(d * .04 * r, -.02 * r); c.quadraticCurveTo(d * .02 * r, -.62 * r, d * .3 * r, -.58 * r); c.quadraticCurveTo(d * .55 * r, -.5 * r, d * .5 * r, -.02 * r); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#FFFFFF'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(d * (.12 + .08 * i) * r, (-.48 + .1 * i) * r, .025 * r, 0, TAU); c.fill(); c.lineWidth = .012 * r; c.stroke(); } c.lineWidth = .04 * r; }
    c.fillStyle = '#FFE27A'; c.beginPath(); c.roundRect(-.05 * r, -.7 * r, .1 * r, .7 * r, .03 * r); c.fill(); c.stroke();
    gem(c, 0, -.78 * r, .1 * r, '#C8102E'); c.fillStyle = '#FFE27A'; c.fillRect(-.025 * r, -1.02 * r, .05 * r, .16 * r); c.strokeRect(-.025 * r, -1.02 * r, .05 * r, .16 * r); c.fillRect(-.08 * r, -.97 * r, .16 * r, .04 * r); c.strokeRect(-.08 * r, -.97 * r, .16 * r, .04 * r);
    const g = c.createLinearGradient(-.5 * r, 0, .5 * r, 0); g.addColorStop(0, '#E8A315'); g.addColorStop(.4, '#FFE27A'); g.addColorStop(1, '#C47E0A'); c.fillStyle = g; c.beginPath(); c.roundRect(-.54 * r, -.06 * r, 1.08 * r, .14 * r, .05 * r); c.fill(); c.stroke();
    for (let i = 0; i < 7; i++) gem(c, (-.42 + .14 * i) * r, .01 * r, .03 * r, i % 2 ? '#1E5BD8' : '#FFFFFF');
    c.restore(); };
  // Canada: a knitted red tuque, white band with a red maple leaf hint, a big pompom (wobbles)
  const tuque = (t, rot = 0) => (c, r) => { c.save(); c.translate(0, -.8 * r); c.rotate(-.05 + .03 * sin(t * 2.5)); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .04 * r;
    c.fillStyle = '#D52B1E'; c.beginPath(); c.moveTo(-.66 * r, .02 * r); c.quadraticCurveTo(-.66 * r, -.62 * r, 0, -.66 * r); c.quadraticCurveTo(.66 * r, -.62 * r, .66 * r, .02 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(120,10,10,.55)'; c.lineWidth = .02 * r; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * .13 * r, -.02 * r); c.quadraticCurveTo(i * .1 * r, -.4 * r, i * .03 * r, -.62 * r); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = .04 * r; c.fillStyle = '#FBF7EE'; c.beginPath(); c.roundRect(-.72 * r, -.1 * r, 1.44 * r, .22 * r, .1 * r); c.fill(); c.stroke();
    c.fillStyle = '#D52B1E'; for (let i = -3; i <= 3; i++) { c.save(); c.translate(i * .19 * r, .01 * r); c.beginPath(); for (let j = 0; j < 8; j++) { const a = -PI / 2 + j * PI / 4, rr = j % 2 ? .025 * r : .055 * r; c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
    const px = .05 * r * sin(t * 6 + rot), py = -.74 * r; c.fillStyle = '#FBF7EE'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = .09 * r; c.beginPath(); c.arc(px + cos(a) * .1 * r, py + sin(a) * .09 * r, rr, 0, TAU); c.fill(); c.lineWidth = .025 * r; c.stroke(); }
    c.fillStyle = '#FBF7EE'; c.beginPath(); c.arc(px, py, .12 * r, 0, TAU); c.fill();
    c.restore(); };
  // the hockey stick held in the left hand (blade down on the ground at the left)
  function stick(c, r, ang, t) { c.save(); c.translate(-.95 * r, .25 * r); c.rotate(ang); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    c.fillStyle = '#E2B878'; c.beginPath(); c.roundRect(-.05 * r, -.7 * r, .1 * r, 1.4 * r, .03 * r); c.fill(); c.stroke();
    c.fillStyle = '#1D1E2A'; c.fillRect(-.05 * r, -.15 * r, .1 * r, .22 * r); c.strokeRect(-.05 * r, -.15 * r, .1 * r, .22 * r);
    c.fillStyle = '#E2B878'; c.beginPath(); c.moveTo(-.05 * r, .66 * r); c.lineTo(-.42 * r, .7 * r); c.quadraticCurveTo(-.5 * r, .78 * r, -.4 * r, .82 * r); c.lineTo(.05 * r, .76 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FBF7EE'; c.fillRect(-.35 * r, .72 * r, .26 * r, .06 * r); c.restore(); }

  // ---------- the five shots ----------
  // each: cam(t), land(c, cam, ks, t, us) inside the land pass, over(c, cam, ks, t, z) after it (lifted pieces, balls), hud(t)
  const HOOK = fit([-141, -47.5, 178, 83.1]);
  const stepT = { us: [1, 3, 5].map(B), ru: [1, 3, 5].map(B), ca: [2, 4].map(B) };
  const stageAt = (steps, t, lag = 0) => steps.filter(s => t >= s + lag).length;
  // ===== 1. BRITAIN =====
  // fix1 hook: frame 0 = close on India, already cracking off (its wave started 0.2 s before frame 0); a smooth pull-out to the whole world by 1.5 s
  const GBT = [-.1, B(1), B(2), B(3), B(4)], WDUR = 1.0;
  const IND = fit([61, 4, 101, 37.5], [40, 400, 1040, 990]);
  // the pull-out is anchored on India: its screen point moves straight from the close shot to its place on the world map (no swing up under the HUD)
  const IA = W(80, 22), anch = cam => ({ cx: IA[0], cy: IA[1], p: cam.p, ox: SX(cam, IA)[0], oy: SX(cam, IA)[1] });
  const pullOut = t => { const a = anch(IND), b = anch(HOOK), w = ease.io(seg(t, .15, 1.5)); return { cx: IA[0], cy: IA[1], p: Math.exp(lerp(Math.log(a.p), Math.log(b.p), w)), ox: lerp(a.ox, b.ox, w), oy: lerp(a.oy, b.oy, w) }; };
  const gbCam = t => t < 1.5 ? pullOut(t) : camKeys([[0, HOOK], [B(6) - .02, HOOK], [B(6) + .5, fit([-9, 49.8, 3, 59.5], [150, 400, 930, 905]), 'o']], t);
  function gbLand(c, cam, ks, t, us) {
    for (const w of GBW) { if (t >= GBT[w.k]) continue; for (const q of w.pieces) terr(c, q.path, 'GB', q.fb, us, cam.p); }
    terr(c, UK.path, 'GB', UK.wb, us, cam.p);
  }
  function gbPieces(c, cam, ks, t) {   // the leaving colonies: crack (red flash) → lift off → turn into their own colour → settle into the map
    for (const w of GBW) { const tw = GBT[w.k]; if (t < tw || t > tw + WDUR) continue; const u = seg(t, tw, tw + WDUR), lift = sin(PI * cl(u / .9)), k = ease.io(seg(u, .2, .6)), fade = seg(u, .75, 1);
      for (const q of w.pieces) { const C = q.cw, S = SX(cam, C), sc = 1 + .07 * lift, dy = -34 * lift;
        c.save(); setW(c, cam, ks); c.translate(18 * lift / cam.p, 26 * lift / cam.p); c.fillStyle = `rgba(3,20,50,${.38 * lift})`; c.fill(q.path); c.restore();
        c.save(); c.setTransform(ks * cam.p * sc, 0, 0, ks * cam.p * sc, ks * (S[0] - C[0] * cam.p * sc), ks * (S[1] + dy - C[1] * cam.p * sc)); c.lineJoin = 'round';
        c.globalAlpha = 1 - fade; c.fillStyle = q.col; c.fill(q.path);
        if (k < 1) { c.save(); c.globalAlpha = (1 - k) * (1 - fade); c.clip(q.path); flagCover(c, 'GB', q.fb); c.restore(); }
        c.globalAlpha = 1 - fade; c.strokeStyle = INK; c.lineWidth = 4.5 / (cam.p * sc); c.stroke(q.path);
        if (u < .3) { c.globalAlpha = 1 - u / .3; c.strokeStyle = '#FF2E2E'; c.lineWidth = 9 / (cam.p * sc); c.stroke(q.path); c.globalAlpha = .5 * (1 - u / .3); c.lineWidth = 22 / (cam.p * sc); c.stroke(q.path); }
        c.restore(); } }
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  function gbSmall(c, cam, ks, t, z) {   // the new countries jump out of their land and stay on it, cheeky
    const out = [];
    for (const w of GBW) { const tp = GBT[w.k] + .25; if (t < tp) continue; const tt = t - tp, key = w.code === 'CA' ? 'CA_s' : w.code;
      const R0 = 78 * cl(Math.sqrt(cam.p / HOOK.p), 1, 1.7) * cl(z, 1, 1.2);   // fix1: bigger in the close hook shot, 78 px on the world map
      const [gx, gy] = SL(cam, ...GB_HOME[w.code]), pk = ease.back(seg(tt, 0, .22)), r = R0 * pk;
      const b = baseBall(w.code, key, gx, gy, r, t + SC[0].t0, tt, w.k * 1.3);
      b.air = (hopAir(tt, 0, .6, w.code === 'ZW' ? .3 : 1.5) + hopAir(tt, 1.2, .35, .35)) * Math.min(R0, 90);   // the hop stays under the HUD in the close hook const land = pulse(tt - .6, .02, .09); b.sy *= 1 - .12 * land; b.sx *= 1 + .1 * land;
      b.look = [(HX - gx) / 600, .4]; if (tt > .6) b.over = [glove(w.k % 2 ? 1 : -1, (w.k % 2 ? 1 : -1) * 1.05, -.4 + .15 * sin(tt * 14), w.k % 2 ? -.8 : -2.3, 'open', .32)];   // waving goodbye
      if (w.code === 'NG' || w.code === 'ZW') b.over = [...(CLIB.outfit(w.code, t + SC[0].t0, 'national').over || []), ...b.over];   // fix2: their own outfit (fila / stone crown)
      out.push(put(c, b, 3 + w.k)); }
    return out;
  }
  function gbHero(c, t, T, z) {
    const [x, y] = ZP(z, HX, HG), r = HR * z, b = baseBall('GB', 'GB', x, y, r, T, t, .3); b.inside = [];
    const wv = GBT.filter(q => t >= q).length, last = wv ? GBT[wv - 1] : -9, dt = t - last, grab = wv && dt < .8 ? sin(PI * seg(dt, 0, .8)) : 0;
    const side = wv ? (SL(gbCam(t), ...GB_HOME[GBW[wv - 1].code])[0] < HX ? -1 : 1) : 1;
    b.look = wv ? [side * .7, -.75] : [.3, -.5]; b.rot = wv ? side * .08 * grab : -.06 + .03 * sin(T * 2);
    if (!wv) { b.sx *= 1.04; b.sy *= .98; }                                   // chest out, smug
    const slip = ease.io(seg(t, B(6) - .4, B(6) + .45));   // fix3: the slip lasts 0.85 s (stop-list p.4)
    b.over = [crown(T, slip)];
    // the free hand grabs at the leaving colony (open → fist), the other holds the tea; every wave spills it
    const cupSide = side > 0 ? -1 : 1, spill = wv && dt < .7 ? dt / .7 : 0, tilt = wv ? cupSide * -(.5 * pulse(dt, .05, .25) + .15 * Math.min(wv, 3) / 3) : 0;
    const sip = !wv ? sin(PI * seg(t, .05, .45)) : 0;
    const chx = cupSide * (.95 - .55 * sip), chy = .35 - .45 * sip;
    b.props.push((c2, rr) => { FUF.glove(c2, cupSide * .82 * rr, .2 * rr, chx * rr, chy * rr, .3 * rr, cupSide > 0 ? -.4 : -2.7, 'grip', { sleeve: '#F4EEE3' }); teacup(c2, rr, chx, chy, tilt + cupSide * .3 * sip, T, spill); });
    if (wv) b.over.push(glove(side, side * (1.0 + .35 * grab), -.2 - .3 * grab, side > 0 ? -.6 : -2.5, grab > .5 ? 'open' : 'fist', .32));
    if (wv >= 3) { b.fear = .25 + .1 * (wv - 3); b.props.push(sweat((T * 1.6) % 1, side)); }
    if (wv >= 5) { b.pale = .2; b.jit = t > B(6) ? jit(T, 1.5) : null; }
    if (dt < .25 && wv) b.jit = jit(T, 3);
    return put(c, b, 1.1);
  }
  // ===== 2. SPAIN =====
  const EST = [1, 2, 3, 4, 5].map(B), DRAIN = .95;
  const ES_ALL = wbb([-125, -56, 3.5, 43]);
  // the Americas big: the land goes on down behind the hero, who stands in the South Atlantic on the right (Brazil was not Spanish)
  const esCam = t => fit([-125, -56, 3.5, 43], [30, 440, 1050, 1120]);
  // the drain: the flag recedes toward Spain like the tide; a foamy wavy edge
  function drainClip(c, q, w, cam, T) {
    const [cx, cy] = q.cw, dxv = SPAIN[0] - cx, dyv = SPAIN[1] - cy, L = Math.hypot(dxv, dyv), dx = dxv / L, dy = dyv / L, nx = -dy, ny = dx;
    const cs = [[q.wb[0], q.wb[1]], [q.wb[2], q.wb[1]], [q.wb[0], q.wb[3]], [q.wb[2], q.wb[3]]].map(([x, y]) => (x - cx) * dx + (y - cy) * dy), s0 = Math.min(...cs), s1 = Math.max(...cs);
    const s = lerp(s0, s1 + .02, w), R = Math.hypot(q.wb[2] - q.wb[0], q.wb[3] - q.wb[1]), amp = .012 * R / .3 * .3 + 3 / cam.p, P = new Path2D(), pts = [];
    for (let i = 0; i <= 24; i++) { const v = -R + 2 * R * i / 24, ww = s + amp * sin(i * 1.3 + T * 7); pts.push([cx + dx * ww + nx * v, cy + dy * ww + ny * v]); }
    pts.forEach(([x, y], i) => i ? P.lineTo(x, y) : P.moveTo(x, y)); P.lineTo(cx + dx * (s1 + R) + nx * R, cy + dy * (s1 + R) + ny * R); P.lineTo(cx + dx * (s1 + R) - nx * R, cy + dy * (s1 + R) - ny * R); P.closePath();
    return { P, pts };
  }
  function esLand(c, cam, ks, t, us, T) {
    EST.forEach((tw, k) => { const wv = ESo[k]; if (!wv) return; const w = ease.io(seg(t, tw, tw + DRAIN)); if (w >= 1) return;
      for (const q of wv.pieces) { if (w <= 0) { terr(c, q.path, 'ES', q.wb, us, cam.p); continue; }
        const { P, pts } = drainClip(c, q, w, cam, T); c.save(); c.clip(P); terr(c, q.path, 'ES', q.wb, us, cam.p); c.restore();
        c.save(); c.clip(q.path); c.lineJoin = 'round'; c.lineCap = 'round'; const E = new Path2D(); pts.forEach(([x, y], i) => i ? E.lineTo(x, y) : E.moveTo(x, y));
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 9 / cam.p; c.stroke(E); c.strokeStyle = 'rgba(120,220,255,.6)'; c.lineWidth = 22 / cam.p; c.globalAlpha = .6; c.stroke(E); c.restore(); } });
    terr(c, ES_HOME.path, 'ES', ES_HOME.wb, us, cam.p);   // fix1: the empire wears the red-yellow flag (1785) — the Cross of Burgundy only in the HUD
  }
  function esHero(c, t, T, z) {
    const [x, y] = ZP(z, HX, HG), r = HR * z, b = baseBall('ES', 'ES', x, y, r, T, t, .9);
    const wv = EST.filter(q => t >= q).length, dt = wv ? t - EST[wv - 1] : 9, gold = cl(1 - .21 * wv - .2 * seg(dt, 0, .5) * (wv ? 1 : 0) + .2 * (wv ? 1 : 0)) * (wv >= 5 ? 0 : 1);
    b.over = [morion(T)]; b.look = wv ? [-.35 + .1 * sin(T * 3), -.8] : [.2, .55];   // staring at the Americas draining / at the gold
    const cry = seg(t, B(5) - .1, B(5) + .4), shake = wv && dt < .5 ? 1 : 0;
    b.props.push((c2, rr) => { chest(c2, rr, cl(1 - .2 * wv), T, shake);
      FUF.glove(c2, -.82 * rr, .2 * rr, -.68 * rr, .84 * rr, .3 * rr, -2.9, 'grip', { sleeve: '#F4EEE3' }); FUF.glove(c2, .82 * rr, .2 * rr, .68 * rr, .84 * rr, .3 * rr, -.25, 'grip', { sleeve: '#F4EEE3' });
      // coins slipping through the fingers on every drained land
      if (wv) for (let i = 0; i < 5; i++) { const u = (dt - i * .08) / .7; if (u <= 0 || u >= 1) continue; const xx = (-.5 + .25 * i + .1 * sin(i)) * rr, yy = (.7 + 1.0 * u * u) * rr, sp = u * 9 + i;
        c2.save(); c2.translate(xx, yy); c2.scale(Math.abs(cos(sp)) * .9 + .1, 1); c2.fillStyle = '#F6C431'; c2.strokeStyle = INK; c2.lineWidth = .015 * rr; c2.beginPath(); c2.arc(0, 0, .055 * rr, 0, TAU); c2.fill(); c2.stroke();
          c2.fillStyle = '#FFF2A8'; c2.beginPath(); c2.arc(-.015 * rr, -.015 * rr, .02 * rr, 0, TAU); c2.fill(); c2.restore(); } });
    if (cry > 0) { b.props.push(tears(cry, T)); b.brow = 'worried'; b.look = [0, .3]; b.sy *= 1 - .04 * sin(T * 14) * cry; }   // sobbing
    if (wv >= 2 && cry <= 0) b.props.push(sweat((T * 1.4) % 1, -1));
    if (wv && dt < .3) b.jit = jit(T, 2.5);
    b.rot = wv ? .05 * sin(T * 5) : -.05 + .03 * sin(T * 2);
    return put(c, b, 2.1);
  }
  // ===== 3. USA =====
  const US_PO = [.05, .05, -.35];   // fix3: the last pull-out (TODAY, Alaska) starts 0.35 s before the beat: the flags thrown to Alaska are on screen >= 0.8 s
  const usCam = t => { const st = US.map(s => fit(s.bb)); const k = [[0, st[0]]]; stepT.us.forEach((tb, i) => { k.push([tb + US_PO[i], st[i]]); k.push([tb + US_PO[i] + .6, st[i + 1], 'o']); }); return camKeys(k, t); };
  function revealCircles(pts, rad) { const P = new Path2D(); for (const [lo, la] of pts) { const [x, y] = W(lo, la); P.moveTo(x + rad, y); P.arc(x, y, rad, 0, TAU); } return P; }
  // the flag box follows the stage (a small start land shows the whole flag, not one stripe); it widens to the next stage in the 0.35 s before the beat
  function fbAt(S, steps, t) { const bx = S.map(s => wbb(s.bb)); let k = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i] - .35) k = i + 1;
    if (!k) return bx[0]; const w = ease.io(seg(t, steps[k - 1] - .35, steps[k - 1])); return bx[k - 1].map((v, i) => lerp(v, bx[k][i], w)); }
  function growLand(c, cam, us, S, steps, t, code, FB, mask) {
    FB = fbAt(S, steps, t);
    const n = stageAt(steps, t), full = n && t < steps[n - 1] + .62 ? n - 1 : n;
    terr(c, S[full].all, code, FB, us, cam.p);
    if (full < n) { const k = n, cp = mask(k, t - steps[k - 1]); c.save(); c.clip(S[k].add.path); c.clip(cp.P); terr(c, S[k].add.path, code, FB, us, cam.p); c.restore();
      if (cp.edge) { c.save(); c.clip(S[k].add.path); cp.edge(c); c.restore(); } }
  }
  function usLand(c, cam, ks, t, us) {
    growLand(c, cam, us, US, stepT.us, t, 'US', US_FB, (k, dt) => { const w = S_W(US[k].add), rad = ease.o(seg(dt, 0, .6)) * w; return { P: revealCircles(US_PTS[k - 1], rad),
      edge: c2 => { const P = new Path2D(); for (const [lo, la] of US_PTS[k - 1]) { const [x, y] = W(lo, la); P.moveTo(x + rad, y); P.arc(x, y, rad, 0, TAU); } c2.strokeStyle = 'rgba(255,255,255,.8)'; c2.lineWidth = 8 / cam.p; c2.stroke(P); } }; });
  }
  const S_W = a => Math.hypot(a.wb[2] - a.wb[0], a.wb[3] - a.wb[1]) * .75;
  function usFlags(c, cam, ks, t, z) {   // thrown from the right hand, arcs, stick in on the beat (dust), stay planted
    stepT.us.forEach((tb, i) => { if (t < tb - .5) return; US_PTS[i].forEach(([lo, la], j) => { const t0 = tb - .5 + j * .03, w = seg(t, t0, tb), [gx, gy] = SL(cam, lo, la);
      const hx = ZP(z, HX - 120 * usWalk(t) + 230, HG - 430)[0], hy = HG - 430, x = lerp(hx, gx, ease.io(w)), y = lerp(hy, gy, ease.io(w)) - sin(PI * w) * 260, L = 62;
      const a = w < 1 ? (1 - w) * 6 + .2 * j : .12 * sin(t * 3 + j); stickFlag(c, x, y, L, a, t, j); ob(c, `us_flag${i}_${j}`, x, y - L * .5, L * .5);
      const d = pulse(t - tb, .02, .14); if (d > .03) { c.fillStyle = `rgba(230,215,180,${.7 * d})`; for (let m = 0; m < 5; m++) { c.beginPath(); c.arc(gx + (m - 2) * 10 * (2 - d), gy - 4, 9 * (1.6 - d), 0, TAU); c.fill(); } } }); });
  }
  const usWalk = t => { let s = 0; for (const tb of stepT.us) s += seg(t, tb - .55, tb - .1) - seg(t, tb + .1, tb + .65); return ease.io(cl(s)); };
  function usHero(c, t, T, z) {
    const wk = usWalk(t), [x, y] = ZP(z, HX - 120 * wk, HG), r = HR * z, b = baseBall('US', 'US', x, y, r, T, t, 1.5);
    let air = 0; for (const tb of stepT.us) air += hopAir(t, tb - .55, .22, .1) + hopAir(t, tb - .33, .22, .1); b.air = air * r;
    const swap = seg(t, B(2), B(2) + .3), on = seg(t, B(6) - .35, B(6) + .25);   // fix3: the shades come down over 0.6 s, the action lasts 0.85 s
    b.over = swap < 1 ? [tricorn(T, ease.i(swap))] : []; if (swap > 0) b.over.push(cowboy(T, 1 - ease.o(seg(t, B(2) + .08, B(2) + .3))));
    b.props.push(shades(on)); if (on > 0) b.shades = 1;
    b.look = [-.6, -.7]; b.rot = -.1 * wk + .04 * sin(T * 2.2);
    const th = stepT.us.map(tb => seg(t, tb - .5, tb - .05)).find(v => v > 0 && v < 1);
    if (th != null) b.over.push(glove(1, 1.0 - .2 * th, -.2 - .5 * sin(PI * th), -1.2 + 1.5 * th, th > .55 ? 'open' : 'grip', .32));
    else b.over.push(glove(1, 1.0, .35 + .05 * sin(T * 3), -.4, 'fist', .3));
    if (on > .5) { b.over.push(glove(-1, -.6, .5, -2.4, 'thumb', .3)); b.look = [0, 0]; }
    return put(c, b, 3.3);
  }
  // ===== 4. RUSSIA =====
  const ruCam = t => { const st = RU.map(s => fit(s.bb)); const k = [[0, st[0]]]; stepT.ru.forEach((tb, i) => { k.push([tb + .05, st[i]]); k.push([tb + .65, st[i + 1], 'o']); }); return camKeys(k, t); };
  function ruLand(c, cam, ks, t, us) {
    growLand(c, cam, us, RU, stepT.ru, t, 'RU', RU_FB, (k, dt) => { const a = RU[k].add.wb, w = ease.o(seg(dt, -.05, .5)), xe = lerp(a[0], a[2] + .02, w), P = new Path2D(); P.rect(a[0] - 1, a[1] - 1, xe - a[0] + 1, a[3] - a[1] + 2);
      return { P, edge: c2 => { c2.strokeStyle = 'rgba(255,255,255,.9)'; c2.lineWidth = 10 / cam.p; c2.beginPath(); c2.moveTo(xe, a[1] - 1); c2.lineTo(xe, a[3] + 1); c2.stroke(); c2.strokeStyle = 'rgba(120,200,255,.5)'; c2.lineWidth = 34 / cam.p; c2.stroke(); } }; });
  }
  const ruDash = t => { let d = 0; for (const tb of stepT.ru) d += seg(t, tb - .12, tb + .08) - ease.io(seg(t, tb + .15, tb + .75)); return cl(d); };
  function ruHero(c, t, T, z) {
    const dash = ruDash(t), [x, y] = ZP(z, HX + 260 * ease.o(dash), HG), r = HR * z, b = baseBall('RU', 'RU', x, y, r, T, t, 2.2);
    const st = stepT.ru.map(tb => seg(t, tb - .12, tb + .12)).find(v => v > 0 && v < 1);
    const wind = stepT.ru.map(tb => seg(t, tb - .4, tb - .12)).find(v => v > 0 && v < 1);
    if (wind != null) { b.sx *= 1 - .12 * sin(PI * wind); b.sy *= 1 + .08 * sin(PI * wind); b.rot = -.2 * sin(PI * wind); }
    if (st != null) { b.sx *= 1 + .35 * sin(PI * st); b.sy *= 1 - .22 * sin(PI * st); b.rot = .12 * sin(PI * st); }
    const tr = seg(t, B(5), B(5) + .35);
    b.over = [monomakh(T, 1 - ease.i(seg(tr, 0, .4))), impCrown(T, ease.back(seg(tr, .35, 1)))];
    b.look = [.75, -.55]; if (t > B(5) + .4) { b.look = [.2, -.2]; b.sx *= 1.03; }
    b.over.push(glove(1, 1.0, .3 + .05 * sin(T * 3), -.4, 'fist', .3)); b.over.push(glove(-1, -1.0, .3 - .05 * sin(T * 3), -2.7, 'fist', .3));
    // the whoosh: tricolour streaks and speed lines behind
    const sp = stepT.ru.map(tb => 1 - seg(t, tb - .1, tb + .45)).find((v, i) => t >= stepT.ru[i] - .1 && v > 0);
    if (sp) { c.save(); c.lineCap = 'round'; ['#FFFFFF', '#1C57C4', '#D52B1E'].forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = .85 * sp; c.lineWidth = 34 * z; c.beginPath(); c.moveTo(x - r * .7, y - r * (1.45 - .35 * i)); c.lineTo(x - r * .7 - 520 * sp, y - r * (1.45 - .35 * i)); c.stroke(); });
      c.globalAlpha = .6 * sp; c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; for (let i = 0; i < 6; i++) { const yy = y - r * (.2 + .32 * i), xx = x - r * 1.05 - 40 * hash(i); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - 160 - 120 * hash(i * 3), yy); c.stroke(); } c.restore(); }
    if (tr > 0 && tr < 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + T, d = r * (1.2 + .5 * tr); c.fillStyle = `rgba(255,230,140,${.9 * (1 - tr)})`; c.beginPath(); c.arc(x + cos(a) * d, y - r * 1.6 + sin(a) * d * .5, 9, 0, TAU); c.fill(); } c.restore(); }
    return put(c, b, 4.4);
  }
  // ===== 5. CANADA =====
  const caCam = t => { const st = CA.map(s => fit(s.bb)); const k = [[0, st[0]]]; stepT.ca.forEach((tb, i) => { k.push([tb + .05, st[i]]); k.push([tb + .65, st[i + 1], 'o']); }); k.push([B(7) - .5, st[2]]); k.push([B(7), gbCam(0), 'io']); return camKeys(k, t); };   // fix1 loop: whip to the new frame 0 (close on India)
  function caLand(c, cam, ks, t, us) {
    growLand(c, cam, us, CA, stepT.ca, t, 'CA', CA_FB, (k, dt) => { const a = CA[k].add.wb, o = [(a[0] + a[2]) / 2, a[3]], rad = ease.o(seg(dt, 0, .6)) * Math.hypot(a[2] - a[0], a[3] - a[1]), P = new Path2D(); P.arc(o[0], o[1], rad, 0, TAU);
      return { P, edge: c2 => { c2.strokeStyle = 'rgba(255,255,255,.85)'; c2.lineWidth = 9 / cam.p; c2.beginPath(); c2.arc(o[0], o[1], rad, 0, TAU); c2.stroke(); } }; });
  }
  function caHero(c, t, T, z) {
    const [x, y] = ZP(z, HX, HG), r = HR * z, b = baseBall('CA', 'CA', x, y, r, T, t, 3.1);
    let air = 0, land = 0, crouch = 0; for (const tb of stepT.ca) { air += hopAir(t, tb - .7, .7, 1.4); land += pulse(t - tb, .02, .1); crouch += sin(PI * seg(t, tb - .85, tb - .7)); }
    b.air = air * r; b.sy *= 1 - .2 * land - .1 * crouch; b.sx *= 1 + .16 * land + .07 * crouch;
    b.over = [tuque(T)]; b.look = air > .2 ? [0, -.9] : [.1, -.6];
    b.props.push((c2, rr) => { stick(c2, rr, -.25 + .08 * sin(T * 2) - .3 * Math.min(1, air), T); FUF.glove(c2, -.82 * rr, .2 * rr, -.98 * rr, .2 * rr, .3 * rr, -2.6, 'grip', { sleeve: '#F4EEE3' }); });
    if (t < .5 || (t > B(5) - .2)) b.over.push(glove(1, .95, -.25 + .12 * sin(T * 12), -.7, 'open', .3));   // a polite little wave
    if (t > B(5) - .1) { b.wide = 1; b.look = [0, -.7]; b.props.push((c2, rr) => { c2.fillStyle = 'rgba(255,110,120,.5)'; for (const s of [-1, 1]) { c2.beginPath(); c2.ellipse(s * .42 * rr, .12 * rr, .12 * rr, .07 * rr, 0, 0, TAU); c2.fill(); } }); }   // polite surprise, blush
    if (t < .3) b.rot = .1 * sin(PI * seg(t, 0, .3));
    return put(c, b, 5.5);
  }

  // ---------- HUD: name + flag, yellow year and km², the percent ----------
  function outlined(c, s, x, y, size, fill = '#FFFFFF', w = .16, align = 'center') {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = size * w; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
    const m = c.measureText(s).width, x0 = align === 'center' ? x - m / 2 : align === 'left' ? x : x - m; tx(c, s, x0, y - size * .55, x0 + m, y + size * .55); return m;
  }
  const fmt = v => v >= 10 ? v.toFixed(1) + 'M' : v.toFixed(2) + 'M';
  const yel = (c, y, s) => { const g = c.createLinearGradient(0, y - s * .5, 0, y + s * .5); g.addColorStop(0, '#FFF6C8'); g.addColorStop(1, '#FFC93C'); return g; };
  // per shot: [time, year, area M] steps; name changes; the percent from the first value
  const HUDS = {
    gb: { name: t => t < B(6) ? 'BRITISH EMPIRE' : 'UNITED KINGDOM', flag: 'GB', steps: [[0, '1920', 35.5], ...GBT.map((tb, k) => [tb + .55, ['1947', '1956', '1966', '1980', '1997'][k], GB_REM[k]]), [B(6), 'TODAY', .24]] },
    es: { name: t => t < B(5) ? 'SPANISH EMPIRE' : 'SPAIN', flag: t => t < B(5) ? 'BURG' : 'ES', steps: [[0, '1790', 13.7], ...EST.map((tb, k) => [tb + .5, String(ES_YEAR[k]), ES_REM[k]]), [B(6), 'TODAY', .51]] },
    us: { name: () => 'USA', flag: 'US', steps: [[0, '1783', 2.3], [B(1), '1803', US[1].a], [B(3), '1853', US[2].a], [B(5), 'TODAY', 9.83]] },
    ru: { name: t => t < B(1) ? 'MUSCOVY' : 'RUSSIA', flag: 'RU', steps: [[0, '1533', 2.8], [B(1), '1600', RU[1].a], [B(3), '1700', RU[2].a], [B(5), 'TODAY', 17.1]] },
    ca: { name: () => 'CANADA', flag: 'CA', steps: [[0, '1867', CA[0].a], [B(2), '1870', CA[1].a], [B(4), '1949', 9.98]] },
  };
  const HROLL = { us: .6, ru: .55, ca: .6 };   // fix3: the number rolls exactly while the land grows (growLand masks 0.6 / 0.55 / 0.6 s)
  function hud(c, sc, t, T) {
    const h = HUDS[sc.id], st = h.steps; let i = 0; for (let k = 0; k < st.length; k++) if (t >= st[k][0]) i = k;
    const tc = st[i][0], roll = i ? ease.o(seg(t, tc, tc + (HROLL[sc.id] || .25))) : 1, v = i ? lerp(st[i - 1][2], st[i][2], roll) : st[0][2], pop = i ? pulse(t - tc, .03, .14) : 0;
    const name = h.name(t), fl = typeof h.flag === 'function' ? h.flag(t) : h.flag;
    c.save();
    const tg = c.createLinearGradient(0, 0, 0, 470); tg.addColorStop(0, 'rgba(6,16,45,.55)'); tg.addColorStop(.6, 'rgba(6,16,45,.3)'); tg.addColorStop(1, 'rgba(6,16,45,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 470);
    c.font = '900 70px "Arial Black"'; const nw = c.measureText(name).width, ns = Math.min(70, 70 * 700 / nw), nx = Math.min(470, 930 - 36 - 104 - Math.min(nw, 700) / 2);
    const npop = pulse(t - (sc.id === 'gb' ? B(6) : sc.id === 'es' ? B(5) : sc.id === 'ru' ? B(1) : -9), .03, .15);
    c.save(); c.translate(nx, 142); c.scale(1 + .2 * npop, 1 + .2 * npop); outlined(c, name, 0, 0, ns, '#FFFFFF', .17); c.restore();
    const fx = nx + Math.min(nw, 700) / 2 + 36, fw = 104, fh = fw / ASP(fl); c.save(); c.translate(fx + fw / 2, 142); c.rotate(.06 * sin(T * 2)); c.fillStyle = INK; c.fillRect(-fw / 2 - 7, -fh / 2 - 7, fw + 14, fh + 14); flagAt(c, fl, -fw / 2, -fh / 2, fw, fh); c.restore();
    ovl(c, 'hud_flag', fx - 8, 142 - fh / 2 - 8, fx + fw + 8, 142 + fh / 2 + 8);
    const yr = i && roll < .5 ? st[i - 1][1] : st[i][1], hasP = i > 0; outlined(c, yr, hasP ? 300 : 470, 334, 60, yel(c, 334, 60), .17);
    c.save(); c.translate(470, 242); c.scale(1 + .22 * pop, 1 + .22 * pop); outlined(c, fmt(v) + ' KM²', 0, 0, 104, yel(c, 0, 104), .15); c.restore();
    // the percent (from the first value): red on losses, green on growth; Canada's is the biggest on screen
    if (i > 0) { const p0 = st[0][2], pc = (v / p0 - 1) * 100, s = pc < 0 ? '−' + Math.abs(pc).toFixed(1) + '%' : '+' + Math.round(pc) + '%';
      const fin = i === st.length - 1, big = sc.id === 'ca' && fin ? 1.25 : 1, size = 84 * big * (fin ? 1.12 : 1), col = pc < 0 ? '#FF3B3B' : '#4BFF2A';
      c.save(); c.translate(660, 334); c.scale(1 + .3 * pop, 1 + .3 * pop); c.shadowColor = pc < 0 ? 'rgba(255,40,40,.8)' : 'rgba(60,255,40,.8)'; c.shadowBlur = 26; outlined(c, s, 0, 0, size, col, .16); c.restore(); }
    c.restore();
  }

  // ---------- frame ----------
  const SHOTS = {
    gb: { cam: gbCam, land: (c, cam, ks, t, us) => gbLand(c, cam, ks, t, us), over: (c, cam, ks, t, z, T) => { gbPieces(c, cam, ks, t); gbSmall(c, cam, ks, t, z); gbHero(c, t, T, z); },
      push: t => 1 + .1 * ease.io(seg(t, B(6) + .3, B(7))) },
    es: { cam: esCam, land: (c, cam, ks, t, us, T) => esLand(c, cam, ks, t, us, T), over: (c, cam, ks, t, z, T) => esHero(c, t, T, z), push: t => 1 + .14 * ease.io(seg(t, B(5) + .2, B(7))) },
    us: { cam: usCam, land: (c, cam, ks, t, us) => usLand(c, cam, ks, t, us), over: (c, cam, ks, t, z, T) => { usHero(c, t, T, z); usFlags(c, cam, ks, t, z); }, push: () => 1 },
    ru: { cam: ruCam, land: (c, cam, ks, t, us) => ruLand(c, cam, ks, t, us), over: (c, cam, ks, t, z, T) => ruHero(c, t, T, z), push: () => 1 },
    ca: { cam: caCam, land: (c, cam, ks, t, us) => caLand(c, cam, ks, t, us), over: (c, cam, ks, t, z, T) => caHero(c, t, T, z), push: () => 1 },
  };
  const sceneAt = T => { for (let i = SC.length - 1; i >= 0; i--) if (T >= SC[i].t0) return SC[i]; return SC[0]; };
  // shake: landings / dashes / the drop
  const shakeAt = (sc, t) => { let s = 0; if (sc.id === 'us') s += 18 * pulse(t, .01, .16); const st = stepT[sc.id] || []; for (const tb of st) s += (sc.id === 'ca' ? 14 : 10) * pulse(t - tb, .02, .12);
    if (sc.id === 'gb') for (const tb of GBT) s += 6 * pulse(t - tb, .02, .1); if (sc.id === 'es') for (const tb of EST) s += 5 * pulse(t - tb, .02, .1); return s; };
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    const sc = sceneAt(T), t = T - sc.t0, S = SHOTS[sc.id], z = S.push(t); HX = HXS[sc.id];
    if (window.TL) TL.cam(z);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    let cam = zoomCam(S.cam(t), z); const sh = shakeAt(sc, t); cam = { ...cam, ox: cam.ox + sh * sin(T * 73), oy: cam.oy + sh * cos(T * 61) };
    drawMap(c, cam, T, ks, (c2, us) => S.land(c2, cam, ks, t, us, T));
    c.setTransform(ks, 0, 0, ks, 0, 0);
    S.over(c, cam, ks, t, z, T);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const vg = c.createRadialGradient(540, 980, 720, 540, 960, 1320); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,40,.32)'); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    hud(c, sc, t, T);
    const fl = sc.id === 'us' ? pulse(t, .01, .14) * .75 : sc.id === 'ru' ? pulse(t - B(5), .01, .12) * .6 : 0;
    if (fl > .01) { c.fillStyle = `rgba(255,252,230,${fl})`; c.fillRect(0, 0, 1080, 1920); }
  }
  const tlMeta = () => {
    const A = [], E = [], abs = (sc, a, b, name) => ({ start: +(SC[sc].t0 + a).toFixed(3), end: +(SC[sc].t0 + b).toFixed(3), name });
    GBT.forEach((tb, k) => { A.push(abs(0, tb, tb + WDUR, `gb_colony_${GBW[k].code}_leaves`)); A.push(abs(0, tb + .25, tb + 1.1, `ball_${GBW[k].code}_jumps_out`)); });
    A.push(abs(0, B(6) - .4, B(7), 'gb_alone_crown_slips'));
    EST.forEach((tb, k) => A.push(abs(1, tb, tb + DRAIN, `es_drain_${ES_ORDER[k]}`))); A.push(abs(1, B(5) - .1, B(7), 'es_cries'));
    stepT.us.forEach((tb, k) => A.push(abs(2, tb - .55, tb + .6, `us_step_${k + 1}_flags`))); A.push(abs(2, B(2), B(2) + .8, 'us_cowboy_hat')); A.push(abs(2, B(6) - .35, B(7), 'us_shades'));
    stepT.ru.forEach((tb, k) => A.push(abs(3, tb - .05, tb + .75, `ru_sweep_${k + 1}`))); A.push(abs(3, B(5), B(5) + .9, 'ru_crown_transform'));
    stepT.ca.forEach((tb, k) => A.push(abs(4, tb - .7, tb + .6, `ca_hop_${k + 1}`))); A.push(abs(4, B(5) - .1, B(7), 'ca_polite_surprise'));
    stepT.ru.forEach((tb, k) => E.push(abs(3, tb - .12, tb + .12, `ru_whoosh_${k + 1}`)));
    for (const id of ['us', 'ru', 'ca']) stepT[id].forEach((tb, k) => { const o = id === 'us' ? US_PO[k] : .05; E.push(abs(SC.findIndex(s => s.id === id), tb + o, tb + o + .6, `${id}_pull_out_${k + 1}`)); });
    E.push(abs(0, .15, 1.5, 'hook_pull_out')); E.push(abs(0, B(6) - .02, B(6) + .5, 'gb_push_to_uk')); E.push(abs(2, 0, .2, 'drop_flash')); E.push(abs(4, B(7) - .5, B(7), 'loop_to_hook'));
    return { end: END, cuts: SC.slice(1).map(s => +s.t0.toFixed(3)), scenes: SC.slice(1).map(s => +s.t0.toFixed(3)), firstEvent: 0, title: { present: false, required: false }, speech: SPEECH,
      actions: A, effects: E,
      mustSee: [{ id: 'GB', from: 0, to: SC[0].t1 }, ...GBW.map((w, k) => ({ id: w.code, from: Math.min(GBT[k] + .5, B(6) - .2), to: B(6) + .1 })), { id: 'ES', from: SC[1].t0, to: SC[1].t1 }, { id: 'US', from: SC[2].t0, to: SC[2].t1 },
        { id: 'RU', from: SC[3].t0, to: SC[3].t1 }, { id: 'CA', from: SC[4].t0, to: SC[4].t1 }] };
  };
  const info = () => ({ GB_REM, ES_REM, US: US.map(s => [s.n, s.a]), RU: RU.map(s => [s.n, s.a]), CA: CA.map(s => [s.n, s.a]), hook: HOOK });
  return { draw, END, B, SC, tlMeta, info };
})();
