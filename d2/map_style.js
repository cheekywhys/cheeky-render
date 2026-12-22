// d2/map_style.js — MAP STYLE B «выпуклая» (owner 13.12): the look of the clash_mongol_japan_1 map as a shared module.
// Moved here 1:1 from d2/cmj_scenes.js (drawMap / sea / relief / cloudShadows); any video can take it (antipodes_1 does).
// What holds the look: countries filled with their flags + a light volume (bevel: light upper left,
// shade lower right); a thick dark coast (smoothed «wavy» ring path); a light shallow-water band along the shore + dashed foam +
// a drop shadow of the land onto the sea (raised look); blue water with white wave strokes and sun glints; NOTHING on the land
// (fix1 13.12, owner: no highlight blotches and no cloud shadows on the land — they read as dirt on flat-coloured countries).
// Projection-agnostic: the caller passes a view adapter V = { P3(x, y, h) → [sx, sy, px per unit, depth], plane(c, ks, x, y, h) →
// an affine canvas transform of the ground plane at (x, y) (local x = east, local y = NORTH), eye: [x, y] (the sea's grid centre) }
// and screen-space Path2D's of the land (built by the caller in its own projection). Line widths: lw(k) = cl(k · sp, 1.5, 90) px,
// sp = the caller's px per world unit for strokes (cmj: the depth scale 3 units ahead of the camera).
window.MAPSTYLE = (() => {
  const { cl, lerp } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos;
  // a colour darkened by sh (1 = as is), the same rounding as cmj's mixc with no haze
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const shade = (h, sh = 1) => `rgb(${rgb(h).map(x => Math.round(cl(lerp(x * sh, 0, 0), 0, 255))).join(',')})`;
  // smoothed closed path through the screen points q (quadratic through midpoints) — the soft «wavy» coast
  function ringPath(q, P) {
    const n = q.length; const m = i => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2];
    const s = m(0); P.moveTo(s[0], s[1]); for (let i = 1; i <= n; i++) { const e = m(i); P.quadraticCurveTo(q[i % n][0], q[i % n][1], e[0], e[1]); } P.closePath(); }
  const lwOf = sp => k => cl(k * sp, 1.5, 90);
  // the water: a vertical gradient (dk = darkening 0…1)
  function water(c, ks, dk = 0) {
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const og = c.createLinearGradient(0, 0, 0, 1920); og.addColorStop(0, shade('#1B8FC9', 1 - .55 * dk)); og.addColorStop(.55, shade('#1576B8', 1 - .55 * dk)); og.addColorStop(1, shade('#0C4E92', 1 - .5 * dk));
    c.fillStyle = og; c.fillRect(-40, -40, 1160, 2000);
  }
  // wave crests on a world grid (the near ones bigger: perspective) + sun glints. st = { dark, rough };
  // o.cells = [[cell, alpha0], …] (world units), o.range (half size of the grid around V.eye), o.maxN (skip a layer above it)
  function sea(c, T, ks, vb, st, V, o = {}) {
    const dk = st.dark || 0, rough = st.rough || 0, cells = o.cells || [[.22, .55], [.08, .38]], R = o.range ?? 9, maxN = o.maxN ?? 5000;
    for (const [cell, a0] of cells) {
      if (a0 <= .01) continue;
      const x0 = Math.max(vb[0], V.eye[0] - R), x1 = Math.min(vb[2], V.eye[0] + R), y0 = Math.max(vb[1], V.eye[1] - R), y1 = Math.min(vb[3], V.eye[1] + R);
      if ((x1 - x0) * (y1 - y0) / (cell * cell) > maxN) continue;
      for (let gx = Math.floor(x0 / cell); gx <= x1 / cell; gx++) for (let gy = Math.floor(y0 / cell); gy <= y1 / cell; gy++) {
        const h = hash(gx * 13.1 + gy * 71.7 + cell * 100), h2 = hash(gx * 3.3 - gy * 9.1 + cell * 7);
        const wx = (gx + h) * cell + sin(T * .9 + h * 9) * cell * .1 - T * .02 * rough, wy = (gy + h2) * cell;
        const p = V.P3(wx, wy, 0); if (p[0] < -80 || p[0] > 1160 || p[1] < -80 || p[1] > 2000 || p[3] < .2) continue;
        const ph = (T * (.55 + .5 * rough) + h * 5) % 1, al = (a0 + .3 * rough) * (.5 - .5 * cos(ph * TAU)) * (1 - .4 * dk);
        V.plane(c, ks, wx, wy, 0); const Lw = cell * (.28 + .14 * h2) * (1 + .8 * rough);
        c.strokeStyle = `rgba(205,240,255,${al})`; c.lineWidth = cell * .06 * (1 + rough); c.lineCap = 'round';
        c.beginPath(); c.moveTo(-Lw, 0); c.quadraticCurveTo(0, Lw * .3, Lw, 0); c.stroke();
        if (rough > .3 && h > .6) { c.fillStyle = `rgba(255,255,255,${al * rough})`; c.beginPath(); c.ellipse(0, Lw * .12, Lw * .5, Lw * .12, 0, 0, TAU); c.fill(); }
      }
    }
    // sun glints
    if (dk < .5) for (let i = 0; i < 60; i++) { const x = lerp(vb[0], vb[2], hash(i * 2.3)), y = lerp(vb[1], vb[3], hash(i * 5.1)), tw = sin(T * 3 + i * 2.1);
      if (tw < .6) continue; const p = V.P3(x, y, 0); if (p[3] < .2) continue; c.setTransform(ks, 0, 0, ks, 0, 0);
      const s = (tw - .6) * 2.5 * cl(p[2] * .012, 2, 9); c.fillStyle = `rgba(255,255,240,${(1 - dk) * .8})`; c.beginPath(); c.moveTo(p[0] - s * 2, p[1]); c.lineTo(p[0], p[1] - s * .5); c.lineTo(p[0] + s * 2, p[1]); c.lineTo(p[0], p[1] + s * .5); c.closePath(); c.fill(); }
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  // the land: shallow band + foam + drop shadow + dark coast, then fill(c) paints the countries (flags) in screen space,
  // then the bevel (volume) and a thin final coast line. all = Path2D of every land ring (screen px).
  function land(c, T, ks, all, sp, dk, fill) {
    c.setTransform(ks, 0, 0, ks, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
    if (window.TL && TL.surface) TL.surface(c, 'land', all);   // (20.12) the land the viewer checks stand things on — the same Path2D that is drawn
    const lw = lwOf(sp);
    // shallow water halo + foam
    c.strokeStyle = `rgba(70,215,225,${.4 - .25 * dk})`; c.lineWidth = lw(.09); c.stroke(all);
    c.strokeStyle = `rgba(150,240,235,${.55 - .35 * dk})`; c.lineWidth = lw(.04); c.stroke(all);
    c.save(); c.setLineDash([lw(.02), lw(.03)]); c.lineDashOffset = -T * lw(.03); c.strokeStyle = `rgba(255,255,255,${.75 - .4 * dk})`; c.lineWidth = lw(.012); c.stroke(all); c.restore();
    // drop shadow of the land onto the sea
    c.save(); c.translate(lw(.012), lw(.02)); c.fillStyle = 'rgba(3,25,60,.4)'; c.fill(all); c.restore();
    c.strokeStyle = '#10223A'; c.lineWidth = lw(.022); c.stroke(all);
    if (window.TL && TL.mapFlags) TL.mapFlags(c, () => fill(c, lw)); else fill(c, lw);   // (21.12, precheck_2) the coats of arms on the country flags → marks in the timeline; draws the same
    // bevel: inner shadow lower right, light upper left
    c.save(); c.clip(all);
    c.translate(-lw(.012), -lw(.018)); c.strokeStyle = 'rgba(20,0,30,.35)'; c.lineWidth = lw(.05); c.stroke(all);
    c.translate(lw(.024), lw(.034)); c.strokeStyle = 'rgba(255,255,240,.35)'; c.lineWidth = lw(.03); c.stroke(all);
    c.restore();
    c.strokeStyle = '#10223A'; c.lineWidth = lw(.012); c.stroke(all);
  }
  // slow soft cloud shadows drifting over the WATER only: callers draw them BEFORE land(), so the land covers them
  function cloudShadows(c, T, ks, vb, st, V, o = {}) {
    const dk = st.dark || 0;
    const one = (x, y, s) => {
      V.plane(c, ks, x, y, 0); const g = c.createRadialGradient(0, 0, 0, 0, 0, s); g.addColorStop(0, `rgba(10,20,50,${.16 * (1 - dk)})`); g.addColorStop(1, 'rgba(10,20,50,0)'); c.fillStyle = g;
      c.beginPath(); c.ellipse(0, 0, s * 1.6, s, .3, 0, TAU); c.fill(); };
    if (o.cell) { const k = o.cell, drift = T * (o.drift ?? k * .02);
      for (let gx = Math.floor((vb[0] - drift) / k) - 1; gx <= (vb[2] - drift) / k + 1; gx++) for (let gy = Math.floor(vb[1] / k) - 1; gy <= vb[3] / k + 1; gy++) {
        if (hash(gx * 2.9 + gy * 6.1) > .45) continue;
        const x = (gx + hash(gx * 9.7 + gy)) * k + drift, y = (gy + hash(gx * 4.4 - gy * 3)) * k, s = k * (.3 + .35 * hash(gx * 2.2 + gy * 5));
        if (x < vb[0] - 2.5 * s || x > vb[2] + 2.5 * s || y < vb[1] - 2.5 * s || y > vb[3] + 2.5 * s) continue; one(x, y, s); } }
    else for (let i = 0; i < 14; i++) { const x = lerp(-5, 5, hash(i * 9.7)) + T * .05, y = lerp(-4, 5, hash(i * 4.4)), s = .35 + .5 * hash(i * 2.2);
      if (x < vb[0] - 1.5 || x > vb[2] + 1.5 || y < vb[1] - 1.5 || y > vb[3] + 1.5) continue; one(x, y, s); }
    c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  // TRIAL (owner 13.12, antipodes_1_clouds): cartoon cloud shadows ON THE LAND, only when MAPSTYLE.landClouds = true (default false).
  // A puffy silhouette of round «bumps» with a crisp-but-soft edge (blur ~3 px), the land under it ~14 % darker in ITS OWN hue
  // (multiply by a near-white), rare (a world grid of ~750 px cells, ~80 % filled → 2–3 per screen), big (25–40 % of the screen
  // width), drifting east evenly at o.speed px/s. drawLandClouds(): call AFTER land(); all = the screen Path2D of the land (the clip); ppu = px per world unit.
  function drawLandClouds(c, T, ks, all, vb, V, ppu, o = {}) {
    if (!api.landClouds) return;
    const cell = o.cell || 1000 / ppu, drift = T * (o.speed ?? 35) / ppu;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.clip(all);
    c.globalCompositeOperation = 'multiply'; c.filter = `blur(${3 * ks}px)`; c.fillStyle = 'rgb(219,219,224)';
    for (let gx = Math.floor((vb[0] - drift) / cell) - 1; gx <= (vb[2] - drift) / cell + 1; gx++) for (let gy = Math.floor(vb[1] / cell) - 1; gy <= vb[3] / cell + 1; gy++) {
      const sd = o.seed || 0; if (hash(gx * 5.3 + gy * 11.9 + 3 + sd) > (o.fill ?? .8)) continue;
      const h = hash(gx * 7.7 - gy * 2.3 + sd), h2 = hash(gx * 1.3 + gy * 8.1 + 5 + sd), h3 = hash(gx * 4.9 + gy * 3.7 + 9 + sd);
      const x = (gx + .15 + .7 * h) * cell + drift, y = (gy + .15 + .7 * h2) * cell, R = 1080 * (.25 + .15 * h3) / 2 / ppu;   // R = half the width
      if (x + 1.2 * R < vb[0] || x - 1.2 * R > vb[2] || y + R < vb[1] || y - R > vb[3]) continue;
      // built in SCREEN px (a canvas filter blurs in the transformed space: under a world transform 3 px became ~90 px of fog)
      const [sx, sy] = V.P3(x, y, 0), Rp = R * ppu; c.beginPath();
      c.ellipse(sx, sy + .12 * Rp, Rp * .92, Rp * .3, 0, 0, TAU);   // the flat bottom of the cloud, the bumps go up
      for (const [bx, by, br] of [[-.62, .02, .3], [-.3, .2, .4], [.08, .3, .46], [.45, .16, .38], [.74, -.02, .26]]) { const k = 1 + .12 * (hash(gx * 3 + gy + bx * 10) - .5), cx = sx + bx * Rp, cy = sy - by * Rp; c.moveTo(cx + br * k * Rp, cy); c.arc(cx, cy, br * k * Rp, 0, TAU); }
      c.fill();
    }
    c.restore(); c.setTransform(ks, 0, 0, ks, 0, 0);
  }
  // ---- fix2 (owner 13.12, antipodes_1_fix2): the WHOLE map in one style — the neighbours (no flags) look like the heroes ----
  // VIVID = juicy saturated fills (not pastel); colorize() gives neighbouring countries different colours (greedy colouring of the
  // adjacency graph: two countries are neighbours when their rings share vertices) and keeps the colours in o.avoid[heroId] off the
  // hero's neighbours (next to red China — no red/orange). countries = { id: rings [[[lon, lat], …], …] }, o.skip = ids that get no colour.
  const VIVID = ['#F5C21B', '#F2802A', '#4DB848', '#E9457A', '#8A5CDB', '#22B3A0', '#3F8FE8', '#B9D531'];
  function colorize(countries, o = {}) {
    const ids = Object.keys(countries), m = new Map(), adj = {};
    for (const id of ids) { adj[id] = new Set(); for (const r of countries[id]) for (const [lo, la] of r) { const k = lo.toFixed(3) + ',' + la.toFixed(3); let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(id); } }
    for (const s of m.values()) if (s.size > 1) for (const a of s) for (const b of s) if (a !== b) adj[a].add(b);
    const pal = o.palette || VIVID, avoid = o.avoid || {}, skip = new Set(o.skip || []), col = {}, used = pal.map(() => 0);
    const order = ids.filter(id => !skip.has(id)).sort((a, b) => adj[b].size - adj[a].size || (a < b ? -1 : 1));
    for (const id of order) {
      const bad = new Set(); for (const n of adj[id]) { if (col[n]) bad.add(col[n]); for (const h of avoid[n] || []) bad.add(h); }
      let best = null, bs = 1e9; pal.forEach((h, i) => { if (bad.has(h)) return; const sc = used[i] + hash(i * 7.3 + id.length * 1.7 + (+id || 0) * .013) * .9; if (sc < bs) { bs = sc; best = i; } });
      if (best == null) best = Math.floor(hash(+id || id.length) * pal.length);
      col[id] = pal[best]; used[best]++;
    }
    return { col, adj };
  }
  // open polylines [[lon, lat], …] → one smoothed Path2D (quadratic through midpoints = the soft «wavy» line of the coast); f(lon, lat) → [x, y]
  function smoothLines(lines, f) {
    const P = new Path2D();
    for (const l of lines) { if (l.length < 2) continue; const q = l.map(([a, b]) => f(a, b)); P.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < q.length - 1; i++) P.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
      P.lineTo(q[q.length - 1][0], q[q.length - 1][1]); }
    return P;
  }
  // a light volume on ONE country (the same bevel as land(): shade lower right, light upper left), in the caller's transform;
  // u = the caller's units per «style unit» (lw(k) = k · u). No blotches on the fill — only along the edge.
  function countryVolume(c, P, u, a = 1) {
    c.save(); c.clip(P);
    c.translate(-.008 * u, -.012 * u); c.strokeStyle = `rgba(20,0,30,${.26 * a})`; c.lineWidth = .036 * u; c.stroke(P);
    c.translate(.016 * u, .024 * u); c.strokeStyle = `rgba(255,255,240,${.3 * a})`; c.lineWidth = .022 * u; c.stroke(P);
    c.restore();
  }
  // the land borders: thick dark soft lines (a bit thinner than the coast, readable on a phone)
  function borders(c, P, u) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#10223A'; c.lineWidth = .013 * u; c.stroke(P); }
  // ---- map_style_v2 (owner 13.12): HOME COLOURS + RELIEF (mountains, big rivers & lakes, forest tint) — opt-in, for the NEIGHBOURS only ----
  // homeColor(id): the permanent colour of a country (d2/data/country_colors.js, tools/country_colors_build.mjs; ids = d2/tz_geodata.js),
  // the same in every video; the hero keeps its flag. Load country_colors.js before using it.
  const homeColor = (id, fb = '#CCCCCC') => (window.COUNTRY_COLORS && window.COUNTRY_COLORS[id] || {}).c || fb;
  // The rasters (tools/relief_build.py, Natural Earth II 50m) are in MAP B's world coords: X = lon, Y = −MY(lat), Miller MY as in ap_scenes.
  // relief.png = LA (L: shading lit from the NW, A: «mountainness», 0 on plains); forest_tint.png = RGBA green tint (darker & stronger = denser).
  const RELIEF = { img: null, meta: { x0: -180, y0: -114.6843, ppd: 20, h: 3665 } };
  async function loadRelief(base = 'data/relief/') {
    const load = s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('no ' + s)); i.src = base + s; });
    RELIEF.img = { relief: await load('relief.png'), tint: await load('forest_tint.png'), dark: await load('forest_dark.png') }; return RELIEF; }
  // the forest tint + the mountains, clipped to clip (a Path2D of the neighbours, world coords) — call inside fill() in the WORLD transform,
  // after the country fills, before countryVolume / rivers / borders. o = { mtn: 1, forest: 1, warm: Path2D }
  // fix1 (owner 13.12): o.warm = the WARM / DARK neighbours (forestKind() = 'dark'): there the forest is a slightly darker shade of the
  // country itself (no green → no rusty smears on red); the mountains are ONE soft-light pass (the contrast is baked into relief.png,
  // light side squeezed: a lighter shade of the country, never white)
  function reliefLayers(c, clip, o = { mtn: 1, forest: 1 }) {
    if (!RELIEF.img) return; const M = RELIEF.meta, r = [M.x0, M.y0, 360, M.h / M.ppd];
    c.save(); c.clip(clip);
    if (o.forest) {
      if (o.light) { c.save(); c.clip(o.light); c.globalAlpha = .35; c.drawImage(RELIEF.img.dark, ...r); c.globalAlpha = 1; c.restore(); }
      if (o.warm) { c.save(); c.clip(o.warm); c.drawImage(RELIEF.img.dark, ...r); c.restore();
        if (o.cool) { c.save(); c.clip(o.cool); c.drawImage(RELIEF.img.tint, ...r); c.restore(); } }
      else c.drawImage(RELIEF.img.tint, ...r); }   // a flat soft green tint: the country colour stays the main one
    if (o.mtn) { c.globalCompositeOperation = 'soft-light'; c.drawImage(RELIEF.img.relief, ...r); c.globalCompositeOperation = 'source-over'; }
    c.restore(); }
  // which forest a fill gets: 'dark' for warm (red, orange, pink, magenta: hue < 40° or > 285°) and dark (HSL L < .3) colours, else 'green'
// 'light' (antipodes_1_map_v2, owner: snowy Canada): near-white fills — the forest only barely darker in their own tone (no green / olive)
  function forestKind(h) { const [H, S, L] = hsl(rgb(h)); return L > .82 && S < .6 ? 'light' : L < .3 || (S > .25 && (H < 40 || H > 285)) ? 'dark' : 'green'; }
  // ---- fix1 (owner 13.12): the RESERVE colour of a hero's neighbour ----
  // heroes = { id: flagCode } — ONE parameter of the video. A DIRECT neighbour of a hero whose home colour is close (CIE76 ΔE < 40: the owner's «~30»;
  // CIE76 inflates reds — Canada/US red = 32, Mongolia/China = 34 must swap) to a
  // main paint of the hero's flag (paints sampled from FUA.FLAG, ≥ 15 % of the flag) takes its reserve colour (country_colors.js «a»: the
  // first reserve that is ≥ 40 from the paints and keeps the most distance from its other neighbours). Everyone else = home colour.
  // countries = { id: rings }. → { col: { id: '#hex' }, swapped: [[id, from, to, ΔE]], paints: { heroId: [hex…] } }
  function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function lab(h) { const c = (typeof h === 'string' ? rgb(h) : h).map(v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; });
    const X = (c[0] * .4124 + c[1] * .3576 + c[2] * .1805) / .95047, Y = c[0] * .2126 + c[1] * .7152 + c[2] * .0722, Z = (c[0] * .0193 + c[1] * .1192 + c[2] * .9505) / 1.08883;
    const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; }
  const dE = (a, b) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  const PAINTS = {};
  function flagPaints(code) {
    if (PAINTS[code]) return PAINTS[code];
    const W = 90, H = 60, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    FUA.FLAG[code](g, 0, 0, W, H, {}); const d = g.getImageData(0, 0, W, H).data, bins = new Map();
    for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4); const b = bins.get(k) || [0, 0, 0, 0]; b[0] += d[i]; b[1] += d[i + 1]; b[2] += d[i + 2]; b[3]++; bins.set(k, b); }
    const hex = v => '#' + v.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
    return PAINTS[code] = [...bins.values()].filter(b => b[3] >= .15 * W * H).sort((a, b) => b[3] - a[3]).map(b => hex([b[0] / b[3], b[1] / b[3], b[2] / b[3]]));
  }
  function adjacency(countries) {
    const m = new Map(), adj = {};
    for (const id of Object.keys(countries)) { adj[id] = new Set(); for (const r of countries[id]) for (const [lo, la] of r) { const k = lo.toFixed(3) + ',' + la.toFixed(3); let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(id); } }
    for (const s of m.values()) if (s.size > 1) for (const a of s) for (const b of s) if (a !== b) adj[a].add(b);
    return adj; }
  function mapColors(countries, heroes = {}, o = {}) {
    const lim = o.limit ?? 40, adj = adjacency(countries), col = {}, swapped = [], paints = {};
    for (const id of Object.keys(countries)) col[id] = homeColor(id);
    for (const [h, code] of Object.entries(heroes)) paints[h] = FUA.FLAG[code] ? flagPaints(code) : [];
    for (const [h, ps] of Object.entries(paints)) for (const n of adj[h] || []) {
      if (heroes[n]) continue; const near = c => Math.min(99, ...ps.map(p => dE(c, p))), d0 = near(col[n]); if (d0 >= lim) continue;
      const cc = window.COUNTRY_COLORS[n] || {}; if (cc.am) { swapped.push([n, col[n], cc.am, +d0.toFixed(1), 'manual']); col[n] = cc.am; continue; }   // the owner's manual reserve wins
      const res = cc.a || []; let best = null, bs = -1;
      for (const c of res) { const allP = Object.entries(paints).filter(([hh]) => adj[n].has(hh)).flatMap(([, p]) => p);
        if (Math.min(99, ...allP.map(p => dE(c, p))) < lim) continue;
        // far from its own neighbours AND from the hero's other neighbours (Canada ≠ Mexico around the US)
        const near2 = [...adj[n], ...adj[h]].filter(k => !heroes[k] && k !== n), sc = Math.min(99, ...near2.map(k => dE(c, col[k]))); if (sc > bs) { bs = sc; best = c; } }
      if (best) { swapped.push([n, col[n], best, +d0.toFixed(1)]); col[n] = best; } }
    return { col, swapped, paints, adj }; }
  // rivers: window.RELIEF_VEC (tools/relief_rivers.mjs, Natural Earth 50m) → pieces of ~3 segments { P, b, rank, t } in the caller's
  // projection f(lon, lat) → [x, y]; t = 0 at the source … 1 at the mouth (one river under several names = one chain)
  function riverPaths(vec, f) {
    const out = []; for (const r of vec.rivers) { const q = r.p.map(([lo, la]) => f(lo, la));
      for (let i = 0; i < q.length - 1; i += 3) { const j = Math.min(q.length - 1, i + 3), P = new Path2D(); P.moveTo(q[i][0], q[i][1]);
        let b = [q[i][0], q[i][1], q[i][0], q[i][1]]; for (let k = i + 1; k <= j; k++) { P.lineTo(q[k][0], q[k][1]); b = [Math.min(b[0], q[k][0]), Math.min(b[1], q[k][1]), Math.max(b[2], q[k][0]), Math.max(b[3], q[k][1])]; }
        out.push({ P, b, rank: r.r, t: (r.t[i] + r.t[j]) / 2 }); } }
    return out; }
  // lakes → { all: every big lake, big: only the biggest (Great Lakes, Baikal…: allowed over the heroes too) }
  function lakePaths(vec, f) {
    const all = new Path2D(), big = new Path2D();
    for (const l of vec.lakes) for (const P of l.r === 0 && l.d > 4 ? [all, big] : [all]) { l.p.forEach(([lo, la], i) => { const [x, y] = f(lo, la); i ? P.lineTo(x, y) : P.moveTo(x, y); }); P.closePath(); }
    return { all, big }; }
  // our water in a river: a thin dark outline + the water colour + a light core; width grows to the mouth (≈ 15 px + outline at the
  // medium plan, u = SP / p); vb = the visible world box; clip = the neighbours (rivers never cross a hero)
  function rivers(c, RIV, u, vb, clip) {
    const vr = RIV.filter(r => !(r.b[2] < vb[0] || r.b[0] > vb[2] || r.b[3] < vb[1] || r.b[1] > vb[3])); if (!vr.length) return;
    const wOf = r => u * (r.rank <= 1 ? .034 : r.rank === 2 ? .03 : r.rank === 3 ? .026 : .022) * (.35 + .65 * Math.pow(r.t, .7));
    c.save(); if (clip) c.clip(clip); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = '#10223A'; for (const r of vr) { c.lineWidth = wOf(r) + .007 * u; c.stroke(r.P); }
    c.strokeStyle = '#1B8FC9'; for (const r of vr) { c.lineWidth = wOf(r); c.stroke(r.P); }
    c.strokeStyle = '#5DBCE8'; for (const r of vr) { c.lineWidth = wOf(r) * .3; c.stroke(r.P); }
    c.restore(); }
  // a lake: our water + the shallow band along its shore + the dark coast
  function lakes(c, LK, u) {
    c.fillStyle = '#1A86C6'; c.fill(LK); c.save(); c.clip(LK); c.strokeStyle = 'rgba(70,215,225,.45)'; c.lineWidth = .05 * u; c.stroke(LK);
    c.strokeStyle = 'rgba(150,240,235,.6)'; c.lineWidth = .022 * u; c.stroke(LK); c.restore(); c.strokeStyle = '#10223A'; c.lineWidth = .014 * u; c.stroke(LK); }
  const api = { shade, ringPath, water, sea, land, cloudShadows, drawLandClouds, landClouds: false, VIVID, colorize, smoothLines, countryVolume, borders,
    homeColor, RELIEF, loadRelief, reliefLayers, riverPaths, lakePaths, rivers, lakes, forestKind, mapColors, flagPaints, dE };   // landClouds = the switch
  return api;
})();
