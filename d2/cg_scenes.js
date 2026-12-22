// d2/cg_scenes.js — controlled_germany_1 «Countries that Once Controlled GERMANY» on map C (satellite) with the flag window (d2/sat_scenes.js api).
// Timeline = FUNK UNIVERSO grid (music_lib/записи/funk_universo_beats.json: beat 0.5454 s, drop 4.200 s). Territories + shares: d2/data/cg_terr.js
// (tools/cg_areas.py). Flags: flags_gemini/<code>.png as they are. Only Germany has an outline. No sound.
// Usage: await CG.prepare(t) (tiles + pictures for the cameras at t), then CG.draw(c, t). CG.meta → scenes, beats, duration.
window.CG = (() => {
  const A = SAT.api, M = A.MERC, T = window.CGTERR, PI = Math.PI;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const eio = k => (k = cl(k, 0, 1), k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2), eoc = k => 1 - (1 - cl(k, 0, 1)) ** 3;
  const ramp = (t, a, b) => cl((t - a) / (b - a), 0, 1);
  const BEAT = .5454, DROP = 4.200, B = k => +(DROP + k * BEAT).toFixed(3);   // B(0) = drop
  const DUR = B(27);   // 18.926

  // ---------- geometry ----------
  const path = rs => { const p = new Path2D(); for (const r of rs) { r.forEach(([lo, la], i) => i ? p.lineTo(M.x(lo), M.y(la)) : p.moveTo(M.x(lo), M.y(la))); p.closePath(); } return p; };
  const bboxW = rs => { let b = [1e9, 1e9, -1e9, -1e9]; for (const r of rs) for (const [lo, la] of r) { const x = M.x(lo), y = M.y(la); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } return b; };
  const DEP = path(T.DE), DEB = bboxW(T.DE);
  const TER = {}; for (const k in T.terr) TER[k] = { p: path(T.terr[k]), b: bboxW(T.terr[k]) };
  const sizeW = b => Math.sqrt((b[2] - b[0]) * (b[3] - b[1]));
  // picture box «cover» over world box b, with the picture point (fx, fy) (fractions) pinned to world point (ax, ay) if given
  function coverBox(code, b, pin, fit) {   // fit 'mean': picture aspect pulled toward the territory's (≤ 1.45× squash) so a vertical tricolour shows all bands
    const im = A.imgOf(code); let asp = im.width / im.height;
    if (fit === 'mean') { const ta = (b[2] - b[0]) / (b[3] - b[1]); asp = cl(Math.sqrt(asp * ta), asp / 1.45, asp * 1.45); }
    if (!pin) { const w = Math.max(b[2] - b[0], (b[3] - b[1]) * asp) * 1.02, h = w / asp; return [(b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h]; }
    const [ax, ay, fx, fy] = pin, w = Math.max((ax - b[0]) / fx, (b[2] - ax) / (1 - fx), ((ay - b[1]) / fy) * asp, ((b[3] - ay) / (1 - fy)) * asp) * 1.02, h = w / asp;
    return [ax - fx * w, ay - fy * h, w, h];
  }
  const LL = (lo, la) => [M.x(lo), M.y(la)];

  // ---------- cameras: {lo, la, z} → SAT camera (s = S0 · z), screen anchor (540, OY) ----------
  const S0 = 760 / (DEB[2] - DEB[0]), OY = 1080;   // Germany ≈ 760 px wide
  const V = (lo, la, z, oy = OY) => ({ x: M.x(lo), y: M.y(la), z, oy });   // view: world point at screen (540, oy), zoom z (1 = Germany 760 px wide)
  const camOf = v => ({ cx: v.x, cy: v.y, s: S0 * v.z, ox: 540, oy: v.oy });
  const camMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), k)), oy: lerp(a.oy, b.oy, k) });
  const V0 = V(10.45, 51.1, 1);
  const zoomV = (v, k) => ({ ...v, z: v.z * k });
  // the captured land: bbox of its big rings (≥ 5 % of the largest; drops Bremen, Berlin sectors, islands); sel = ring filter (lon/lat of its first point)
  const ringA = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (M.x(r[j][0]) - M.x(r[i][0])) * (M.y(r[j][1]) + M.y(r[i][1])); return Math.abs(a / 2); };
  function landBox(code, sel) { let rs = T.terr[code].filter(r => !sel || sel(r[0])); const mx = Math.max(...rs.map(ringA)); return bboxW(rs.filter(r => ringA(r) >= .05 * mx)); }
  // fit view: the land fills ≤ 90 % of the width and ≤ 92 % of the map area under the titles (y 560–1880); zoom ≥ 1
  const MAPY = [560, 1880];
  function fitV(b, zmax = 40, wFrac = .9) { const bw = (b[2] - b[0]) * S0, bh = (b[3] - b[1]) * S0; return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: cl(Math.min(wFrac * 1080 / bw, .92 * (MAPY[1] - MAPY[0]) / bh), 1, zmax), oy: (MAPY[0] + MAPY[1]) / 2 }; }
  // scenes S2, S3, S5, S6: start on a wide view between Germany and the land, move in (ease in-out) while it grows, then +3 % to the cut
  function approach(s, a, b) {
    const F = fitV(landBox(s.terr)), A0 = { ...camMix(V0, F, .35), z: Math.max(1.02, F.z * .62), oy: lerp(OY, F.oy, .35) };
    return t => { const k = ramp(t, a, b); return t < b ? camMix(A0, F, eio(k)) : zoomV(F, 1 + .03 * eio(ramp(t, b, s.t1))); };
  }

  // ---------- scenes ----------
  // grow: [t0, t1] of the window growth (ease in-out), seed (lon, lat) where it comes from; count: [t0, t1] of the counter, slow = brake at the end
  const SC = [
    { id: 'S0', t0: 0, t1: B(-6), code: 'de', title: null, cam: t => zoomV(V0, 1 + .03 * eio(ramp(t, 0, B(-6)))) },
    { id: 'S1', t0: B(-6), t1: B(0), code: 'su', terr: 'su', title: 'SOVIET UNION', seed: [17.6, 52.2], grow: [B(-6) + .05, B(-6) + 2.0], count: [B(-6) + .05, B(-6) + 2.0],
      pin: [12.5, 52.0, .182, .318],   // hammer and sickle (picture 18 %, 32 %) near Wittenberg: the southernmost pin with 100 % of the symbol inside the zone and off the West Berlin hole (grid search 17.12)
      cam: t => camMix(V(11.4, 51.6, 1.05), V(12.0, 51.7, 1.09), eio(ramp(t, B(-6), B(-6) + 2.0))), punch: B(-2) },
    { id: 'S2', t0: B(0), t1: B(5), code: 'se', terr: 'se', title: 'SWEDEN', seed: [13.6, 56.2], grow: [B(0) + .2, B(0) + 2.0], count: [B(0) + .2, B(0) + 2.0],
      cam: 'approach' },
    { id: 'S3', t0: B(5), t1: B(10), code: 'fr', terr: 'fr', title: 'FRANCE', fit: 'mean', seed: [2.0, 49.6], grow: [B(5) + .2, B(5) + 2.0], count: [B(5) + .2, B(5) + 2.0],
      cam: 'approach' },
    { id: 'S4', t0: B(10), t1: B(15), code: 'nl', terr: 'nl', title: 'NETHERLANDS', seed: [5.7, 51.02], grow: [B(10) + .75, B(10) + 1.45], count: [B(10) + .75, B(10) + 1.45],
      sel: p => p[1] < 51.3,   // the camera and the visible growth: only Selfkant (Elten stays in the percent, off screen)
      cam: 'dive' },
    { id: 'S5', t0: B(15), t1: B(20), code: 'gb', terr: 'gb', title: 'UNITED KINGDOM', seed: [0.5, 53.6], grow: [B(15) + .2, B(15) + 2.0], count: [B(15) + .2, B(15) + 2.0],
      cam: 'approach' },
    { id: 'S6', t0: B(20), t1: B(26), code: 'us', terr: 'us', title: 'USA', seed: [3.0, 48.2], grow: [B(20) + .15, B(20) + 1.85], count: [B(20) + .15, B(25) - .29], slow: true, rival: B(25),
      cam: 'approach' },
    { id: 'S7', t0: B(26), t1: DUR, code: 'de', title: null, cam: t => camMix(zoomV(V0, 1.01), V0, eio(ramp(t, B(26), DUR))) },   // ends on frame 0's view; zoom never < 1.00 (stop-list)
  ];
  for (const s of SC) {
    if (s.cam === 'approach') s.cam = approach(s, s.grow[0] + .1, s.grow[1] + .5);   // 2.2 s move (≤ 40 px/frame @30)
    if (s.cam === 'dive') {   // the only sharp dive: 0.5 s from a wide view to Selfkant (≈ 330 px across), then +4 %
      const F = fitV(landBox(s.terr, s.sel), 60, .3), A0 = { ...camMix(V0, F, .4), z: 1.1 };
      s.cam = t => t < s.t0 + .7 ? camMix(A0, F, eoc(ramp(t, s.t0 + .2, s.t0 + .7))) : zoomV(F, 1 + .04 * eio(ramp(t, s.t0 + .7, s.t1)));
    }
  }
  const WIPE = .25;   // smear transition length (incoming scene)
  const sceneAt = t => SC.find(s => t < s.t1) || SC[SC.length - 1];
  const pct = s => T.pct[s.terr];
  function countAt(s, t) {
    const k = ramp(t, s.count[0], s.count[1]);
    const e = s.slow ? 1 - (1 - k) ** 4.5 : eio(k);   // the USA brake: the last tenths come slower and slower
    return pct(s) * e;
  }
  function growR(s, t) {   // blob radius (world units) from the seed so that the whole territory is covered at the end
    const [sx, sy] = LL(...s.seed), b = s.sel ? landBox(s.terr, s.sel) : TER[s.terr].b, far = Math.max(...[[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => Math.hypot(x - sx, y - sy)));
    return far * 1.32 * eio(ramp(t, s.grow[0], s.grow[1]));
  }

  // camera of a scene at t (with the S1 punch into the hammer and sickle, the pop on the final number, the drop glitch push)
  function camAt(s, t) {
    let cam = camOf(s.cam(t));
    if (s.punch && t >= s.punch) {   // punch: 0.35 s into the emblem (≈ 80 % of the screen width), then a slow drift
      const fb = fboxOf(s), ex = fb[0] + fb[2] * .182, ey = fb[1] + fb[3] * .30, zs = 860 / (fb[2] * .2);
      const k = eoc(ramp(t, s.punch, s.punch + .35)), drift = 1 + .03 * ramp(t, s.punch + .35, s.t1);
      cam = { cx: lerp(cam.cx, ex, k), cy: lerp(cam.cy, ey, k), s: Math.exp(lerp(Math.log(cam.s), Math.log(zs * drift), k)), ox: 540, oy: lerp(OY, 1000, k) };
    }
    if (s.count && !s.punch) { const k = t - s.count[1]; if (k > 0 && k < .3) cam.s *= 1 + .05 * Math.sin(PI * k / .3); }   // «pop» +5 %
    return cam;
  }
  const FB = {};
  function fboxOf(s) {
    if (FB[s.id]) return FB[s.id];
    const b = s.terr ? TER[s.terr].b : DEB;
    return FB[s.id] = coverBox(s.code, b, s.pin ? [...LL(s.pin[0], s.pin[1]), s.pin[2], s.pin[3]] : null, s.fit);
  }

  // ---------- drawing one scene (no transition) ----------
  function drawScene(c, s, t) {
    const cam = camAt(s, t), W = c.canvas.width, H = c.canvas.height;
    A.drawSat(c, cam);
    const edge = .03 * sizeW(s.terr ? TER[s.terr].b : DEB);
    if (!s.terr) A.flagWindow(c, { code: 'DE', fbox: fboxOf(s), cam, full: [DEP], style: 'sat', pic: true, edge });
    else {
      const R = growR(s, t);
      if (R > 0) A.flagWindow(c, { code: s.code.toUpperCase(), fbox: fboxOf(s), cam, full: [], grow: { blob: A.blobPath(M, s.seed, R, 11), land: TER[s.terr].p, feather: 4 }, style: 'sat', pic: true, edge });
    }
    A.outline(c, cam, DEP, 2.6);
    if (s.title) hud(c, s, t);
    if (window.TL) tlScene(c, s, t, cam);
    return cam;
  }

  // ---------- stop-list / must_see registration (d2/timeline.js; only the output canvas is recorded) ----------
  const toScr = (cam, x, y) => [(x - cam.cx) * cam.s + cam.ox, (y - cam.cy) * cam.s + cam.oy];
  function tlScene(c, s, t, cam) {
    if (c.canvas !== TL_CANVAS) return;
    TL.cam(cam.s / S0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const boxW = (id, b) => { const [x0, y0] = toScr(cam, b[0], b[1]), [x1, y1] = toScr(cam, b[2], b[3]); TL.box(c, id, x0, y0, x1, y1); };
    if (s.punch) { const fb = fboxOf(s); boxW('hammer_sickle', [fb[0] + fb[2] * .088, fb[1] + fb[3] * .2, fb[0] + fb[2] * .265, fb[1] + fb[3] * .44]); }
    if (s.sel && growR(s, t) > 0) boxW('selfkant', landBox(s.terr, s.sel));
    c.restore();
  }
  let TL_CANVAS = null;
  // ---------- title + counter (as in the probes: Anton, white; counter gold) ----------
  function fitFont(c, txt, px, maxW) { c.font = `${px}px Anton, sans-serif`; const w = c.measureText(txt).width; return w > maxW ? px * maxW / w : px; }
  function hud(c, s, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
    const tf = fitFont(c, s.title, 150, 800); c.font = `${tf}px Anton, sans-serif`; c.fillStyle = '#FFFFFF'; c.fillText(s.title, 540, 330);
    if (window.TL) { const w = c.measureText(s.title).width; TL.text(c, s.title, 540 - w / 2, 330 - tf * .8, 540 + w / 2, 330); }   // title ≤ 800 px wide (x 140–940): clear of the YouTube buttons (x > 950, overlay_check)
    const v = countAt(s, t), txt = `${v.toFixed(2)}% of Germany`, k = t - s.count[1], pop = k > 0 && k < .3 ? 1 + .1 * Math.sin(PI * k / .3) : 1;
    c.translate(540, 452); c.scale(pop, pop); c.font = '92px Anton, sans-serif';
    const g = c.createLinearGradient(0, -92, 0, 0); g.addColorStop(0, '#FFE07A'); g.addColorStop(.55, '#F5B532'); g.addColorStop(1, '#E08A1E');
    c.fillStyle = g; c.fillText(txt, 0, 0); c.shadowColor = 'transparent'; c.lineWidth = 2; c.strokeStyle = 'rgba(90,45,0,.55)'; c.strokeText(txt, 0, 0);
    if (window.TL) { const w = c.measureText(txt).width; TL.text(c, txt, -w / 2, -76, w / 2, 14); TL.box(c, 'counter', -w / 2, -76, w / 2, 14); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (s.rival && t >= s.rival) {   // «Soviet Union: 30.34%» pops under the counter (reddish, smaller)
      const k2 = t - s.rival, sc = k2 < .18 ? eoc(k2 / .18) * 1.15 : 1.15 - .15 * eoc((k2 - .18) / .15);
      c.translate(540, 562); c.scale(sc, sc); c.font = '72px Anton, sans-serif';   // 72 px: ink ≈ 64 px = 73 % of the counter's 88
      const r = `Soviet Union: ${T.pct.su.toFixed(2)}%`;
      c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 16; c.shadowOffsetY = 5; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(25,0,0,.85)'; c.strokeText(r, 0, 0);
      c.shadowColor = 'transparent'; c.fillStyle = '#FF6B6B'; c.fillText(r, 0, 0);
      if (window.TL) { const w = c.measureText(r).width; TL.text(c, r, -w / 2, -60, w / 2, 12); TL.box(c, 'soviet_line', -w / 2, -60, w / 2, 12); }
    }
    c.restore();
  }

  // ---------- full frame: smear transitions + the drop glitch ----------
  const OFF = {}; const off = (k, W, H) => { let v = OFF[k]; if (!v || v.width !== W) { v = OFF[k] = document.createElement('canvas'); v.width = W; v.height = H; } return v; };
  const DIRS = { S1: [0, 1], S2: [1, 0], S3: [-1, 0], S4: [0, -1], S5: [1, 0], S6: [-1, 0], S7: [0, 1] };   // where the new scene flies in from
  function draw(c, t) {
    const W = c.canvas.width, H = c.canvas.height, s = sceneAt(t), i = SC.indexOf(s);
    const inWipe = i > 0 && t - s.t0 < WIPE;
    if (!inWipe) drawScene(c, s, t);
    else {   // smear: the old scene leaves, the new one flies in, both motion-blurred along the direction
      const p = eio((t - s.t0) / WIPE), prev = SC[i - 1], [dx, dy] = DIRS[s.id] || [1, 0];
      const a = off('a', W, H), b = off('b', W, H); drawScene(a.getContext('2d'), prev, prev.t1 - .001); drawScene(b.getContext('2d'), s, t);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      const blur = Math.sin(PI * p) * W * .22, N = 10;
      for (const [img, o0] of [[a, -p], [b, 1 - p]]) for (let k = 0; k < N; k++) {
        const o = o0 * W * 1.0 + (k / (N - 1) - .5) * blur; c.globalAlpha = 1 / N * 1.6; c.drawImage(img, -dx * o, -dy * o * H / W);
      }
      c.restore();
    }
    if (t >= DROP && t < DROP + .12) glitch(c, (t - DROP) / .12);
  }
  function glitch(c, p) {   // 0.12 s: white glow + RGB split ~6 px + push +8 %
    const W = c.canvas.width, H = c.canvas.height, g = off('g', W, H), gc = g.getContext('2d'), a = 1 - p;
    gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, W, H); gc.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const k = 1 + .08 * a;
    c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-W / 2, -H / 2); c.drawImage(g, 0, 0);
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .55 * a;
    c.filter = 'sepia(1) saturate(9) hue-rotate(-40deg)'; c.drawImage(g, 6, 0); c.filter = 'sepia(1) saturate(9) hue-rotate(150deg)'; c.drawImage(g, -6, 0);
    c.filter = 'none'; c.globalAlpha = .45 * a; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); c.restore();
  }

  // ---------- preparation (tiles + pictures) ----------
  const PICS = ['DE', 'SU', 'SE', 'FR', 'NL', 'GB', 'US'];
  function camsAt(t) { const s = sceneAt(t), i = SC.indexOf(s), cams = [camAt(s, t)]; if (i > 0 && t - s.t0 < WIPE) cams.push(camAt(SC[i - 1], SC[i - 1].t1 - .001)); return cams; }
  async function prepare(t) { await Promise.all(PICS.map(A.flagImg)); await Promise.all(camsAt(t).map(A.prepareSat)); }
  // tile keys z/y/x needed at t (for the cloud whitelist: tools/cloud/tiles_controlled_germany_1.txt)
  const tilesAt = t => camsAt(t).flatMap(c => SAT.visibleTiles(c).map(v => `${v.z}/${v.ty}/${v.tx}`));
  const meta = () => ({ duration: DUR, fps: 60, beat: BEAT, drop: DROP, pct: T.pct,
    scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1, title: s.title })), cuts: SC.slice(1).map(s => s.t0) });
  // timeline meta for tools/stoplist_check.mjs and tools/must_see_check.mjs
  const f3 = v => +v.toFixed(3);
  function tlMeta() {
    const actions = [], effects = [{ start: DROP, end: f3(DROP + .12), name: 'drop_glitch_flash' }];
    for (const s of SC) {
      if (s.grow) actions.push({ start: f3(s.grow[0]), end: f3(s.count[1]), name: `${s.code}_window_grows_counter_runs` });
      if (s.t0 > 0) effects.push({ start: s.t0, end: f3(s.t0 + WIPE), name: `smear_to_${s.id}` });
      if (s.count) effects.push({ start: f3(s.count[1]), end: f3(s.count[1] + .3), name: `pop_final_number_${s.id}` });
    }
    actions.push({ start: B(-2), end: f3(B(-2) + .35), name: 'punch_into_hammer_and_sickle' }, { start: f3(B(10) + .2), end: f3(B(10) + .7), name: 'dive_to_selfkant' },
      { start: B(25), end: f3(B(25) + .33), name: 'soviet_line_pops' }, { start: B(26), end: DUR, name: 'back_to_german_flag_loop' });
    const S6 = SC.find(s => s.id === 'S6');
    const mustSee = [
      { id: 'hammer_sickle', from: f3(B(-2) + .4), to: f3(B(0) - .05), name: 'hammer and sickle on the punch', key: true },
      { id: 'selfkant', from: f3(B(10) + 1.5), to: f3(B(15) - .05), name: 'Selfkant spot ≥ 150 px', key: true },
      { id: 'counter', from: f3(S6.count[1]), to: f3(B(26) - .05), name: 'USA 29.96% of Germany', key: true, maxOcc: null },   // the item IS the text: its own text box is not an occluder
      { id: 'soviet_line', from: f3(B(25) + .35), to: f3(B(26) - .05), name: 'Soviet Union: 30.34%', key: true, maxOcc: null },
    ];
    return { end: DUR, cuts: SC.slice(1).map(s => s.t0), actions, effects, firstEvent: B(-6), title: { present: false, required: false }   /* frame 0 = the German flag only */, mustSee };
  }
  const setTLCanvas = cv => { TL_CANVAS = cv; };
  return { prepare, draw, meta, tlMeta, setTLCanvas, tilesAt, camAt, SC, B, DUR, _dbg: { coverBox, TER, LL } };
})();
