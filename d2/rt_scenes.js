// d2/rt_scenes.js — map_style_v2 (13.12): the check viewer of MAP B with the shared layers of d2/map_style.js — home colours
// (d2/data/country_colors.js), mountains, big rivers & lakes, forest tint. Map only (no balls, no story). Heroes = flags, kept clean
// (layers only on the neighbours; on heroes only the biggest lakes). Variants: old = the map before v2 (random VIVID colours, no layers),
// v2 = the new map. Projection = ap_scenes: X = lon, Y = −Miller(lat).
window.RT = (() => {
  const { cl } = ART, PI = Math.PI, D2R = PI / 180;
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * lat * D2R)) / D2R;
  const XY = (lon, lat) => [lon, -MY(lat)], F = (lo, la) => [lo, -MY(la)];
  const GEO = window.TZGEO, FLAG = { '840': 'US', '156': 'CN', '032': 'AR' };
  // ---------- camera (like ap_scenes viewXY: X, Y at the screen centre, w = degrees across); hero = the flag country of the place ----------
  const PLACES = {
    na: { name: 'NORTH AMERICA', c: XY(-107, 43), w: 38, hero: '840' },
    sa: { name: 'SOUTH AMERICA', c: XY(-62, -22), w: 36, hero: '032' },
    cn: { name: 'CHINA', c: XY(98, 33), w: 36, hero: '156' },
    eu: { name: 'EUROPE', c: XY(16, 51), w: 36, hero: null } };
  const CTRY = [], LAND = new Path2D();
  for (const [id, o] of Object.entries(GEO.countries)) {
    const p = new Path2D(), parts = []; let b = [1e9, 1e9, -1e9, -1e9];
    for (const r of o.r) { const q = new Path2D(); let pb = [1e9, 1e9, -1e9, -1e9];
      r.forEach(([lo, la], i) => { const y = -MY(la); (i ? p.lineTo : p.moveTo).call(p, lo, y); (i ? q.lineTo : q.moveTo).call(q, lo, y);
        pb = [Math.min(pb[0], lo), Math.min(pb[1], y), Math.max(pb[2], lo), Math.max(pb[3], y)]; });
      p.closePath(); q.closePath(); parts.push({ q, b: pb }); b = [Math.min(b[0], pb[0]), Math.min(b[1], pb[1]), Math.max(b[2], pb[2]), Math.max(b[3], pb[3])]; }
    CTRY.push({ id, p, parts, b, home: MAPSTYLE.homeColor(id), old: '#CCCCCC' });
  }
  for (const r of GEO.land) { r.forEach(([lo, la], i) => (i ? LAND.lineTo : LAND.moveTo).call(LAND, lo, -MY(la))); LAND.closePath(); }
  { const rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;   // «old» = the colouring before v2 (as antipodes fix2)
    const [Y, O, G, PK, PU, TE, BL] = MAPSTYLE.VIVID;
    const { col } = MAPSTYLE.colorize(rings, { skip: Object.keys(FLAG), avoid: { '156': [PK, O], '840': [PK, BL], '032': [BL, TE] } });
    for (const o of CTRY) if (col[o.id]) o.old = col[o.id]; }
  const NONHERO = {}; for (const [k, pl] of Object.entries(PLACES)) { const P = new Path2D(); for (const o of CTRY) if (o.id !== pl.hero) P.addPath(o.p); NONHERO[k] = P; }
  // fix1: per place — the colours from MAPSTYLE.mapColors(heroes) (the hero's close-coloured direct neighbour → reserve colour) and the
  // forest split (warm / dark fills → darker own shade, the rest → green tint). Built lazily (needs FUA.FLAG, after load).
  const FIX = {};
  function fixOf(k) {
    if (FIX[k]) return FIX[k]; const pl = PLACES[k], rings = {}; for (const [id, o] of Object.entries(GEO.countries)) rings[id] = o.r;
    const heroes = pl.hero ? { [pl.hero]: FLAG[pl.hero] } : {}, mc = MAPSTYLE.mapColors(rings, heroes), warm = new Path2D(), cool = new Path2D(), light = new Path2D();
    for (const o of CTRY) if (o.id !== pl.hero) { const k = MAPSTYLE.forestKind(mc.col[o.id]); (k === 'dark' ? warm : k === 'light' ? light : cool).addPath(o.p); }
    console.log('[fix1]', k, 'paints', JSON.stringify(mc.paints), 'swapped', JSON.stringify(mc.swapped.map(([id, a, b, d]) => [GEO.countries[id].n, a, b, d])));
    return FIX[k] = { col: mc.col, warm, cool, light, swapped: mc.swapped }; }
  const BORDS = MAPSTYLE.smoothLines(GEO.borders, F);
  const RIV = MAPSTYLE.riverPaths(window.RELIEF_VEC, F), LK = MAPSTYLE.lakePaths(window.RELIEF_VEC, F);
  const camOf = pl => ({ cx: pl.c[0], cy: pl.c[1], p: 1080 / pl.w, ox: 540, oy: 960 });
  const SX = (cam, [X, Y]) => [cam.ox + (X - cam.cx) * cam.p, cam.oy + (Y - cam.cy) * cam.p];
  function setW(c, cam, ks) { c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox - cam.cx * cam.p), ks * (cam.oy - cam.cy * cam.p)); }
  const LOG3 = Math.log(3), lad = w => 3 ** Math.round(Math.log(w) / LOG3);
  function waveCells(p) { const out = []; for (const [px, a0] of [[240, .55], [88, .38]]) { const e = Math.log(px / p) / LOG3, k0 = Math.floor(e), f = e - k0; out.push([3 ** k0, a0 * (1 - f)], [3 ** (k0 + 1), a0 * f]); } return out; }
  // layers: o = { mtn, riv, forest, home }; the variants of the sheet
  const LAYERS = { old: {}, v2: { home: 1, mtn: 1, riv: 1, forest: 1 }, fix1: { home: 1, mtn: 1, riv: 1, forest: 1, fix: 1 }, home: { home: 1 }, mtn: { home: 1, mtn: 1 }, riv: { home: 1, mtn: 1, riv: 1 } };
  function draw(c, place, variant, ks = 1, T = 0) {
    const pl = PLACES[place], cam = camOf(pl), p = cam.p, L = LAYERS[variant], FX = L.fix ? fixOf(place) : null;
    const SP = cl(p * 14.6, 150, 600), u = SP / p;
    const vb = [cam.cx - cam.ox / p, cam.cy - cam.oy / p, cam.cx + (1080 - cam.ox) / p, cam.cy + (1920 - cam.oy) / p];
    const VW = { P3: (x, y) => { const [sx, sy] = SX(cam, [x, y]); return [sx, sy, SP, 1]; }, plane: (c2, k, x, y) => { const [sx, sy] = SX(cam, [x, y]); c2.setTransform(k * p, 0, 0, -k * p, k * sx, k * sy); }, eye: [cam.cx, cam.cy] };
    c.setTransform(ks, 0, 0, ks, 0, 0);
    MAPSTYLE.water(c, ks, 0);
    MAPSTYLE.sea(c, T, ks, vb, { dark: 0, rough: 0 }, VW, { cells: waveCells(p), range: 1e9, maxN: 6000 });
    MAPSTYLE.cloudShadows(c, T, ks, vb, { dark: 0 }, VW, { cell: lad(520 / p) });
    const all = new Path2D(); all.addPath(LAND, new DOMMatrix([p, 0, 0, p, cam.ox - cam.cx * p, cam.oy - cam.cy * p]));
    MAPSTYLE.land(c, T, ks, all, SP, 0, () => {
      setW(c, cam, ks); c.lineJoin = 'round';
      const [x0, y0, x1, y1] = vb, vis = [];
      for (const o2 of CTRY) {
        if (o2.b[2] < x0 || o2.b[0] > x1 || o2.b[3] < y0 || o2.b[1] > y1) continue; vis.push(o2);
        if (o2.id === pl.hero) { for (const pt of o2.parts) { if (pt.b[2] < x0 || pt.b[0] > x1 || pt.b[3] < y0 || pt.b[1] > y1) continue;
          const fl = FLAG[o2.id], bb = fl === 'US' && pt.b[0] < -130 ? pt.b : fl === 'US' ? [-125, -MY(49.5), -66.5, -MY(24.5)] : pt.b;
          c.save(); c.clip(pt.q); FUA.FLAG[fl](c, bb[0] - .01, bb[1] - .01, bb[2] - bb[0] + .02, bb[3] - bb[1] + .02, {}); c.restore(); } }
        else { c.fillStyle = FX ? FX.col[o2.id] : L.home ? o2.home : o2.old; c.fill(o2.p); }
      }
      const NH = NONHERO[place];
      if (L.mtn || L.forest) MAPSTYLE.reliefLayers(c, NH, FX ? { mtn: L.mtn, forest: L.forest, warm: FX.warm, cool: FX.cool, light: FX.light } : { mtn: L.mtn, forest: L.forest });
      for (const o2 of vis) MAPSTYLE.countryVolume(c, o2.p, u, o2.id === pl.hero ? .8 : 1);
      if (L.riv) MAPSTYLE.rivers(c, RIV, u, vb, NH);
      MAPSTYLE.borders(c, BORDS, u);
      c.strokeStyle = '#10223A'; c.lineWidth = .02 * u; for (const o2 of vis) if (o2.id === pl.hero) c.stroke(o2.p);
      if (L.riv) { c.save(); c.clip(NH); MAPSTYLE.lakes(c, LK.all, u); c.restore(); MAPSTYLE.lakes(c, LK.big, u); }
      c.setTransform(ks, 0, 0, ks, 0, 0);
    });
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const vg = c.createRadialGradient(540, 980, 700, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,40,.35)'); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
  }
  async function init() { await MAPSTYLE.loadRelief('data/relief/'); }
  const resize = () => {};
  return { draw, init, resize, PLACES };
})();
