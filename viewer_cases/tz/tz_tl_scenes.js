// viewer_cases/tz/tz_tl_scenes.js — COPY of d2/tz_scenes.js (time_zones_1) for the viewer checks: = the 2a version (TL.surface of the land) + 2b artificial cases behind window.VCASE.
// d2/tz_scenes.js — time_zones_1 «MOST TIME ZONES?» (Россия 11 поясов, Франция 12). Canvas 2D, all action ON a flat world map.
// World coords: X = longitude (continuous: the map repeats every 360°, so the camera can fly east past 180°), Y = −Miller(lat) in degrees.
// Camera = { cx, cy, p (px per degree), ox, oy (screen point of the view centre) }; keys CAMK by time: lon, lat of a point, frame width (°),
// and where that point sits on screen. Clocks = alarm clocks standing on their cities (own local time on the hands, sweeping second hand).
// Music grid: Hensonn «sahara» (owner's backup) — beat n = 0.035 + 0.617·n, silence 9.37–11.72, drop = beat 19 = 11.758;
// our Lyria cuts (out/time_zones_1/music/v1–v3) have their drop on the same 11.76.
// Mouths (stop-list p.10) — RU: smugP / laughP / wavyP / gaspP / hmP / flatP; FR: smileT / ohP / dizzyP / sideTongueP / puffP / pressP / tightT.
window.TZS = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, D2R = PI / 180;
  const BP = .617, B = n => .035 + BP * n, END = 18.86;
  const DROP = B(19);
  // ---------- events ----------
  const RU_POP = k => -.09 + .3085 * k;          // 11 clocks, Kaliningrad → Kamchatka; the first is already popping in frame 0
  const RU_LAST = RU_POP(10), REPOP = END - .09;  // the loop: Kaliningrad pops again at the end (= frame 0)
  const FR_APPEAR = 4.2, HAND_UP = 4.45, LAUGH0 = 4.55, LAUGH1 = 5.3, REACH = 5.12, FLICK = B(9), LAND1 = 6.05, UP1 = 6.32;
  // fix1 (owner 12.12): Kerguelen → N. Caledonia is a long flight of 2 beats (B20 → B22, 1.23 s); the Pacific isles on half-beats
  const FR_T = [B(11), B(12), B(13), B(14), DROP, B(20), B(22), B(23), B(23.5), B(24), B(24.5), B(25)];
  const TWELVE = FR_T[11], HOME0 = 15.75, HOME1 = 16.55, CRUMBLE = 16.45, LIFT = 16.7, SIP0 = 17.02,   /* fix1: home flight 0.8 s (stop-list p.4) */ SIP1 = 17.46, LOWER = 17.74, BACK0 = 18.28;
  const SB = [0, 4.0, 6.5, 9.4, DROP, TWELVE, END];
  const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : Math.exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.7 + s % .8); return u < .07; };
  const jit = (t, a) => [a * sin(t * 94), a * cos(t * 81)];
  let NOLOG = false;   // the inset's clocks are clipped by its circle: not reported as objects
  const ob = (c, id, x, y, r) => { if (window.TL && !NOLOG) TL.obj(c, id, x, y, r); };
  const tx = (c, s, x0, y0, x1, y1) => { if (window.TL) TL.text(c, s, x0, y0, x1, y1); };
  const bxl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  // keyed values: keys = [[t, v0, v1, …]], eased with f between keys
  function kf(keys, T, f = ease.io) {
    if (T <= keys[0][0]) return keys[0].slice(1);
    for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = f(seg(T, a[0], b[0])); return a.slice(1).map((v, j) => typeof v === 'number' ? lerp(v, b[j + 1], u) : u < .5 ? v : b[j + 1]); }
    return keys[keys.length - 1].slice(1);
  }

  // ---------- geography ----------
  const MY = lat => 1.25 * Math.log(Math.tan(PI / 4 + .4 * lat * D2R)) / D2R;
  const GEO = window.TZGEO, FRANCE = new Set(['250', '258', '540', '876', '260']), RUSSIA = '643';
  const PAL = ['#E8C35A', '#E39A62', '#8CC86E', '#DE8AA6', '#A996DB', '#62BFB0', '#E2AE6E', '#BCD06A', '#7CB6DE', '#D9CB7A'];   // neighbours a little muted; RU / FR in their flags
  const CTRY = [], LAND = new Path2D(), BORD = new Path2D();
  for (const [id, o] of Object.entries(GEO.countries)) {
    const p = new Path2D(), parts = []; let b = [1e9, 1e9, -1e9, -1e9];
    for (const r of o.r) { const q = new Path2D(); let pb = [1e9, 1e9, -1e9, -1e9];
      r.forEach(([lo, la], i) => { const y = -MY(la); (i ? p.lineTo : p.moveTo).call(p, lo, y); (i ? q.lineTo : q.moveTo).call(q, lo, y);
        pb = [Math.min(pb[0], lo), Math.min(pb[1], y), Math.max(pb[2], lo), Math.max(pb[3], y)]; });
      p.closePath(); q.closePath(); parts.push({ q, b: pb }); b = [Math.min(b[0], pb[0]), Math.min(b[1], pb[1]), Math.max(b[2], pb[2]), Math.max(b[3], pb[3])]; }
    const h = hash(+id || id.length * 7.3);
    CTRY.push({ id, p, parts, b, col: PAL[Math.floor(h * PAL.length)], ru: id === RUSSIA, fr: FRANCE.has(id) });
  }
  for (const r of GEO.land) { r.forEach(([lo, la], i) => (i ? LAND.lineTo : LAND.moveTo).call(LAND, lo, -MY(la))); LAND.closePath(); }
  for (const l of GEO.borders) l.forEach(([lo, la], i) => (i ? BORD.lineTo : BORD.moveTo).call(BORD, lo, -MY(la)));
  const RUC = CTRY.find(o => o.ru);

  // places: [lon, lat, utc offset (h), label]
  // fix1: bigger clocks in the hook → neighbours staggered north/south a little so they do not pile up (still on Russian land)
  const RUP = [[20.5, 54.7, 2], [37.6, 58.3, 3], [50.1, 53.2, 4], [60.6, 59.0, 5], [73.4, 55.0, 6], [92.9, 58.5, 7], [104.3, 52.3, 8], [129.7, 62.0, 9], [131.9, 43.1, 10], [150.8, 61.5, 11], [158.6, 52.5, 12]];
  const FRP = [[2.35, 48.85, 1, 'PARIS'], [-61.5, 16.2, -4, 'GUADELOUPE'], [-53.0, 4.0, -3, 'FR. GUIANA'], [45.15, -12.8, 3, 'MAYOTTE'], [55.5, -21.1, 4, 'RÉUNION'], [69.5, -49.3, 5, 'KERGUELEN'],
    [165.5, -21.5, 11, 'N. CALEDONIA'], [183.8, -13.3, 12, 'WALLIS'], [210.6, -17.6, -10, 'TAHITI'], [220.0, -9.0, -9.5, 'MARQUESAS'], [225.1, -23.1, -9, 'GAMBIER'], [250.8, 10.3, -8, 'CLIPPERTON']];
  const ISLES = FRP.slice(4).map(([lo, la], i) => [lo, la, i]).concat([[-61.0, 14.6, 9], [-61.5, 16.2, 10], [45.15, -12.8, 11]]);   // stylised islands so tiny ones read (+Martinique)

  // ---------- camera ----------
  const view = (lon, lat, w, yAt = 960, xAt = 540) => { const p = 1080 / w; return [lon - (xAt - 540) / p, -MY(lat) - (yAt - 960) / p, Math.log(p)]; };
  const HOOK = view(89.5, 76, 162, 950);   // fix1: Russia + clocks bigger and right under the counter (was 170° wide, Taymyr at y 1170)
  const S2 = view(25, 57, 80, 1210), S2b = view(23, 56, 76, 1220);   // fix2: zoom in on the flick (was 100 / 94 deg wide)
  const FV = (i, w = 82) => view(FRP[i][0], FRP[i][1], w, 1180, 640);
  const WORLD = view(60, 80, 360, 900), WORLD2 = view(62, 78, 335, 905);
  const DV = i => view(FRP[i][0], FRP[i][1], 112, 1160, 650);
  const HOMEW = view(320, 20, 360, 1050), S6 = view(388, 68, 130, 1180), S6b = view(389, 67.5, 126, 1185);
  const CAMK = [[0, ...HOOK], [2.95, ...view(89.5, 76, 159, 952)], [3.25, ...view(89.5, 76, 148, 968)], [3.9, ...view(89.5, 76, 146, 970)],
    [4.35, ...S2], [6.4, ...S2b],
    [6.75, ...FV(0)], [6.95, ...FV(0)], [7.44, ...FV(1)], [7.5, ...FV(1)], [8.06, ...FV(2)], [8.12, ...FV(2)], [8.67, ...FV(3)], [9.3, ...FV(3, 78)],
    [9.72, ...WORLD], [11.5, ...WORLD2],
    [DROP, ...DV(4)], [TWELVE + .22, ...view(250.8, 10.3, 92, 1140, 640)],   // between these two: one smooth flight (SMK below)
    [HOME0, ...view(250.8, 10.3, 90, 1140, 640)], [HOME0 + .38, ...HOMEW], [HOME1 + .3, ...S6], [BACK0, ...S6b],
    [END, ...view(449.5, 76, 162, 950)]];
  // fix1 scene 5: ONE flight over the world (cubic Hermite through the keys, velocity carried through them — no stop at each isle).
  // Each key keeps the last popped clock(s) in frame ≥ 0.8 s; the long Kerguelen → N. Caledonia leg zooms out a little (1.23 s).
  const SMK = [[DROP, ...DV(4)],
    [FR_T[5], ...view(69.5, -49.3, 120, 1250, 620)],      // Kerguelen pops; Réunion still in frame
    [13.1, ...view(105, -40, 150, 1200, 540)],             // mid-flight, wider; Kerguelen still in frame
    [FR_T[6], ...view(165.5, -21.5, 120, 1160, 640)],     // N. Caledonia
    [FR_T[7], ...view(190, -18, 118, 1160, 620)],         // Wallis (N. Caledonia stays in)
    [FR_T[8], ...view(208, -16, 118, 1160, 620)],         // Tahiti
    [FR_T[9], ...view(219, -14, 118, 1160, 620)],         // Marquesas
    [FR_T[10], ...view(230, -12, 118, 1160, 600)],        // Gambier
    [TWELVE, ...view(246, 0, 118, 1160, 600)],            // Clipperton
    [TWELVE + .22, ...view(250.8, 10.3, 92, 1140, 640)]];
  const SMT = SMK.map((k, i) => i === 0 || i === SMK.length - 1 ? [0, 0, 0] : [0, 1, 2].map(j => (SMK[i + 1][j + 1] - SMK[i - 1][j + 1]) / (SMK[i + 1][0] - SMK[i - 1][0])));
  function smoothCam(T) {
    for (let i = 1; i < SMK.length; i++) if (T <= SMK[i][0]) { const a = SMK[i - 1], b = SMK[i], h = b[0] - a[0], u = seg(T, a[0], b[0]), u2 = u * u, u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      return [0, 1, 2].map(j => h00 * a[j + 1] + h10 * h * SMT[i - 1][j] + h01 * b[j + 1] + h11 * h * SMT[i][j]); }
    return SMK[SMK.length - 1].slice(1);
  }
  function camAt(T) {
    let k = CAMK[CAMK.length - 1].slice(1);
    if (T > DROP && T < TWELVE + .22) k = smoothCam(T);
    else for (let i = 1; i < CAMK.length; i++) if (T <= CAMK[i][0]) { const a = CAMK[i - 1], b = CAMK[i], u = ease.io(seg(T, a[0], b[0]));
      k = [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; break; }
    // shake: on 11 (Russia), on the flick, on 12 (France)
    const sh = 9 * pulse(T - RU_LAST, .02, .12) + 12 * pulse(T - FLICK, .02, .12) + 16 * pulse(T - TWELVE, .02, .16) + 7 * pulse(T - DROP, .02, .1);
    return { cx: k[0], cy: k[1], p: Math.exp(k[2]), ox: 540 + sh * sin(T * 73), oy: 960 + sh * cos(T * 61) };
  }
  const S = (cam, lon, lat) => [cam.ox + (lon - cam.cx) * cam.p, cam.oy + (-MY(lat) - cam.cy) * cam.p];

  // ---------- map ----------
  function wraps(cam) { const x0 = cam.cx - cam.ox / cam.p, x1 = cam.cx + (1080 - cam.ox) / cam.p, out = []; for (let k = -1; k <= 2; k++) if (x1 > -180 + 360 * k && x0 < 190 + 360 * k) out.push(360 * k); return out; }
  const PTOFF = [-720, -360, 0, 360, 720];   // point features (isles, French clocks): every copy, culled by the screen test
  function setW(c, cam, off, ks) { c.setTransform(ks * cam.p, 0, 0, ks * cam.p, ks * (cam.ox + (off - cam.cx) * cam.p), ks * (cam.oy - cam.cy * cam.p)); }
  function flagRU(c, b0) { const b = [b0[0], -MY(74), b0[2], -MY(45)], h = (b[3] - b[1]) / 3; c.fillStyle = '#F7F5EF'; c.fillRect(b0[0] - 1, b0[1] - 1, b0[2] - b0[0] + 2, b[1] - b0[1] + 1); c.fillStyle = '#DA2A35'; c.fillRect(b0[0] - 1, b[3], b0[2] - b0[0] + 2, b0[3] - b[3] + 1); [['#F7F5EF', 0], ['#1C4FD8', 1], ['#DA2A35', 2]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(b[0] - 1, b[1] + i * h - .01, b[2] - b[0] + 2, h + .02); }); }
  function flagFR(c, b) { const w = (b[2] - b[0]) / 3; [['#1F4FC2', 0], ['#F7F5EF', 1], ['#E8333A', 2]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(b[0] + i * w - .005, b[1] - 1, w + .01, b[3] - b[1] + 2); }); }
  function waves(c, cam, T, ks) {
    c.setTransform(ks, 0, 0, ks, 0, 0); c.lineCap = 'round';
    for (const [cell, a] of [[6, cl((9 - cam.p) / 5) * .9 + .1], [2, cl((cam.p - 4) / 5)]]) {
      if (a < .03) continue; const step = cell, x0 = cam.cx - cam.ox / cam.p, x1 = x0 + 1080 / cam.p, y0 = cam.cy - cam.oy / cam.p, y1 = y0 + 1920 / cam.p;
      c.lineWidth = Math.max(2, Math.min(5, cell * cam.p * .05));
      for (let gx = Math.floor(x0 / step) - 1; gx <= x1 / step + 1; gx++) for (let gy = Math.floor(y0 / step) - 1; gy <= y1 / step + 1; gy++) {
        const h = hash(gx * 13.1 + gy * 71.7 + cell), h2 = hash(gx * 3.3 - gy * 9.1 + cell);
        const wx = (gx + h) * step + sin(T * .9 + h * 9) * step * .08, wy = (gy + h2) * step, [sx, sy] = [cam.ox + (wx - cam.cx) * cam.p, cam.oy + (wy - cam.cy) * cam.p];
        const L = step * cam.p * (.22 + .12 * h2), ph = (T * .6 + h * 5) % 1, al = a * (.5 - .5 * cos(ph * TAU)) * .5;
        c.strokeStyle = `rgba(190,235,255,${al})`; c.beginPath(); c.moveTo(sx - L, sy); c.quadraticCurveTo(sx, sy - L * .35, sx + L, sy); c.stroke();
      }
    }
  }
  function drawMap(c, cam, T, ks, o = {}) {
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const og = c.createRadialGradient(cam.ox, cam.oy - 200, 150, cam.ox, cam.oy, 1300); og.addColorStop(0, '#1F7FE0'); og.addColorStop(.6, '#1462C4'); og.addColorStop(1, '#0B3F8F');
    c.fillStyle = og; c.fillRect(-40, -40, 1160, 2000);
    waves(c, cam, T, ks);
    const p = cam.p, offs = wraps(cam);
    for (const off of offs) {
      setW(c, cam, off, ks); c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = 'rgba(80,205,235,.32)'; c.lineWidth = 26 / p; c.stroke(LAND);
      c.strokeStyle = 'rgba(150,235,245,.45)'; c.lineWidth = 12 / p; c.stroke(LAND);
      c.save(); c.translate(3 / p, 6 / p); c.fillStyle = 'rgba(3,20,60,.45)'; c.fill(LAND); c.restore();
      c.strokeStyle = '#10243A'; c.lineWidth = 5 / p; c.stroke(LAND);
      c.fillStyle = '#2F4A3C'; c.fill(LAND); if (window.TL && TL.surface) TL.surface(c, 'land', LAND);   // (20.12) the land for the viewer checks — the same path
    }
    for (const off of offs) {
      setW(c, cam, off, ks);
      const x0 = cam.cx - off - cam.ox / p, x1 = x0 + 1080 / p, y0 = cam.cy - cam.oy / p, y1 = y0 + 1920 / p;
      for (const o2 of CTRY) {
        if (o2.b[2] < x0 || o2.b[0] > x1 || o2.b[3] < y0 || o2.b[1] > y1) continue;
        if (o2.ru) { c.save(); c.clip(o2.p); flagRU(c, o2.b); c.restore(); }
        else if (o2.fr) { for (const pt of o2.parts) { c.save(); c.clip(pt.q); flagFR(c, pt.b); c.restore(); } }
        else { c.fillStyle = o2.col; c.fill(o2.p); }
      }
      c.strokeStyle = 'rgba(25,30,55,.55)'; c.lineWidth = 1.6 / p; c.stroke(BORD);
      c.strokeStyle = '#10243A'; c.lineWidth = 2.6 / p; for (const o2 of CTRY) if ((o2.ru || o2.fr) && !(o2.b[2] < x0 || o2.b[0] > x1)) c.stroke(o2.p);
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2 / p; c.save(); c.translate(-1 / p, -1.4 / p); c.stroke(LAND); c.restore();
    }
    // stylised islands (tiny French ones read on screen): sand ring, green top
    c.setTransform(ks, 0, 0, ks, 0, 0);
    for (const [lo, la, i] of ISLES) for (const off of PTOFF) {   // fix1: points with lon > 180 need copies wraps() skips
      const [x, y] = S(cam, lo + off, la); if (x < -60 || x > 1140 || y < -60 || y > 1980) continue;
      const s = cl(4 + p * 1.4, 7, 26);
      c.fillStyle = 'rgba(150,235,245,.55)'; c.beginPath(); c.ellipse(x, y, s * 1.9, s * 1.3, 0, 0, TAU); c.fill();
      c.fillStyle = '#F2DC9B'; c.strokeStyle = '#10243A'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, s, s * .62, .3 * hash(i), 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#5DBB4C'; c.beginPath(); c.ellipse(x - s * .15, y - s * .1, s * .6, s * .36, 0, 0, TAU); c.fill();   // (13.12: the palm on the island is deleted — nothing stands on the map)
    }
    // Arctic ice floes (the empty ocean above Russia): white plates with a cyan rim, drifting slowly
    for (let i = 0; i < 110; i++) for (const off of offs) {
      const lo = hash(i * 5.3) * 360 - 180 + .25 * T * (hash(i) - .5) + off, la = 77.5 + hash(i * 2.9) * 11.3, [x, y] = S(cam, lo, la), s = (1.2 + 2.6 * hash(i * 7.7)) * p;
      if (x < -3 * s || x > 1080 + 3 * s || y < -3 * s || y > 1920 + 3 * s) continue;
      c.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + hash(i), rr = s * (.65 + .5 * hash(i * 3 + k)); (k ? c.lineTo : c.moveTo).call(c, x + cos(a) * rr * 1.5, y + sin(a) * rr * .8); } c.closePath();
      c.fillStyle = 'rgba(120,220,245,.55)'; c.save(); c.translate(0, s * .12); c.fill(); c.restore(); c.fillStyle = '#F2FAFF'; c.fill(); c.strokeStyle = 'rgba(16,36,58,.55)'; c.lineWidth = 1.5; c.stroke();
    }
    // clouds drifting over the map (with a shadow on it)
    for (let i = 0; i < 26; i++) for (const off of offs) {
      const lo = (hash(i * 3.7) * 360 - 180) + T * .8 + off, la = hash(i * 9.1) * 120 - 50, [x, y] = S(cam, lo, la), s = (2.2 + 2 * hash(i * 1.3)) * p;
      if (x < -4 * s || x > 1080 + 4 * s || y < -3 * s || y > 1920 + 3 * s) continue;
      for (const [dx, dy, col] of [[s * .5, s * .7, 'rgba(5,25,70,.16)'], [0, 0, 'rgba(255,255,255,.62)']]) { c.fillStyle = col; c.beginPath();
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.moveTo(x + dx + cos(a) * s * .9 + s * .55, y + dy + sin(a) * s * .35); c.arc(x + dx + cos(a) * s * .9, y + dy + sin(a) * s * .35, s * .55 * (1 - .2 * hash(i + k)), 0, TAU); } c.fill(); }
    }
  }

  // ---------- clocks ----------
  const CLK = [[0, 1.2], [3.9, 1.2], [4.3, .62], [6.45, .62], [6.75, 1], [BACK0, 1], [END, 1.2]];   // fix1: hook clocks ×1.2 (and back to it for the loop)
  const clockR = cam => (16 + 4.6 * cam.p) * kf(CLK, window.TZ_T || 0)[0];
  function clock(c, x, y, R, off, T, kind, pop = 1, fall = 0, label = null) {
    if (pop <= 0 || (!LOCALCLK && y - R * 2.4 < 400)) return;
    const sc = pop < 1 ? ease.back(pop) : 1, sq = pop < 1 ? 1 + .25 * sin(pop * PI) : 1, fy = fall > 0 ? fall * fall * 700 : 0, fr = fall * 2.4 * (hash(x) - .5) * 2;
    c.save(); c.globalAlpha = fall > 0 ? cl(1 - (fall - .55) / .45) : 1;
    c.fillStyle = 'rgba(5,20,50,.35)'; c.beginPath(); c.ellipse(x, y + 2, R * .85 * sc, R * .22 * sc, 0, 0, TAU); c.fill();
    c.translate(x, y + fy); c.rotate(fr); c.scale(sc / sq, sc * sq); c.translate(0, -R * 1.25);
    const body = kind === 'ru' ? '#D8263A' : '#2253C9', bodyD = kind === 'ru' ? '#8E1222' : '#12307A';
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = R * .07;
    // legs, bells, hammer
    for (const s of [-1, 1]) { c.fillStyle = '#E7B23A'; c.beginPath(); c.moveTo(s * R * .55, R * .75); c.lineTo(s * R * .8, R * 1.22); c.lineTo(s * R * .58, R * 1.22); c.lineTo(s * R * .38, R * .85); c.closePath(); c.fill(); c.stroke(); }
    const ring = fall === 0 && pop >= 1 ? .06 * sin(T * 40) * pulse(T, .01, .3) : 0;
    for (const s of [-1, 1]) { c.save(); c.rotate(s * (.62 + ring)); c.translate(0, -R * 1.02);
      const g = c.createLinearGradient(-R * .4, 0, R * .4, 0); g.addColorStop(0, '#FFE37A'); g.addColorStop(1, '#C88A12'); c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, R * .42, PI, 0); c.lineTo(R * .46, R * .08); c.lineTo(-R * .46, R * .08); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#C88A12'; c.beginPath(); c.arc(0, -R * .46, R * .09, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#C88A12'; c.fillRect(-R * .06, -R * 1.28, R * .12, R * .3); c.strokeRect(-R * .06, -R * 1.28, R * .12, R * .3);
    // body + face
    const bg = c.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R * 1.05); bg.addColorStop(0, body); bg.addColorStop(1, bodyD);
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.lineWidth = R * .08; c.stroke();
    c.fillStyle = '#FFF9EC'; c.beginPath(); c.arc(0, 0, R * .78, 0, TAU); c.fill(); c.lineWidth = R * .05; c.stroke();
    c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, big = i % 3 === 0; c.lineWidth = R * (big ? .07 : .035); c.beginPath(); c.moveTo(sin(a) * R * (big ? .55 : .62), -cos(a) * R * (big ? .55 : .62)); c.lineTo(sin(a) * R * .7, -cos(a) * R * .7); c.stroke(); }
    const utc = 8 + 20 / 60 + T / 60, loc = ((utc + off) % 12 + 12) % 12, ha = loc / 12 * TAU, ma = (loc % 1) * TAU, sa = T * 1.5;
    c.lineWidth = R * .11; c.beginPath(); c.moveTo(0, 0); c.lineTo(sin(ha) * R * .38, -cos(ha) * R * .38); c.stroke();
    c.lineWidth = R * .075; c.beginPath(); c.moveTo(0, 0); c.lineTo(sin(ma) * R * .6, -cos(ma) * R * .6); c.stroke();
    c.strokeStyle = '#E02A2A'; c.lineWidth = R * .035; c.beginPath(); c.moveTo(-sin(sa) * R * .15, cos(sa) * R * .15); c.lineTo(sin(sa) * R * .66, -cos(sa) * R * .66); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, R * .08, 0, TAU); c.fill();
    // glass: a soft sheen + a crisp highlight
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(0, 0, R * .78, PI * 1.05, PI * 1.6); c.arc(-R * .1, -R * .1, R * .55, PI * 1.6, PI * 1.05, true); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-R * .42, -R * .42, R * .12, R * .05, -.8, 0, TAU); c.fill();
    if (fall > 0) { c.strokeStyle = INK; c.lineWidth = R * .04; c.beginPath(); c.moveTo(-R * .5, -R * .3); c.lineTo(-R * .05, R * .05); c.lineTo(R * .15, -R * .25); c.lineTo(R * .55, R * .2); c.stroke(); }
    c.restore();
    if (pop > .3 && pop < 1) { c.save(); c.strokeStyle = `rgba(255,250,200,${1 - pop})`; c.lineWidth = R * .1; c.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r0 = R * (1.1 + pop), r1 = R * (1.4 + pop * 1.3); c.beginPath(); c.moveTo(x + cos(a) * r0, y - R * 1.25 + sin(a) * r0); c.lineTo(x + cos(a) * r1, y - R * 1.25 + sin(a) * r1); c.stroke(); } c.restore(); }
    if (label && fall === 0) {
      const fs = cl(R * .38, 15, 30), near = FRNOW ? Math.hypot(FRNOW.x - x, FRNOW.cy - y - fs) / (FRNOW.r * 1.3 + fs * 3.5) : 9, la = cl(pop * 2) * cl((near - .85) * 3);
      if (la < .05) return;   // France on top of the label: hide it (it would cover her face)
      c.save(); c.font = `900 ${fs}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = c.measureText(label).width + fs * .9, ly = y + fs * 1.0;
      // fix1 (overlay check): a label sliding into the 5 % edge or the YouTube UI zone (x > 950, y > 1500) fades out instead
      const room = Math.min(x - w / 2 - 58, 946 - x - w / 2, 1496 - ly - fs * .7, ly - fs * .7 - 100);
      if (room < 0) { c.restore(); return; }
      c.globalAlpha = la * cl(room / 20);
      c.fillStyle = 'rgba(12,22,48,.82)'; c.beginPath(); c.roundRect(x - w / 2, ly - fs * .7, w, fs * 1.4, fs * .7); c.fill();
      c.fillStyle = '#FFFFFF'; c.fillText(label, x, ly + 1); tx(c, label, x - w / 2, ly - fs * .7, x + w / 2, ly + fs * .7); c.restore();
    }
  }
  const ruPopU = (k, T) => { if (T >= CRUMBLE && k !== 0) return seg(T, RU_POP(k), RU_POP(k) + .26); if (k === 0 && T >= REPOP - .001) return seg(T, REPOP, REPOP + .26); return seg(T, RU_POP(k), RU_POP(k) + .26); };
  const ruFall = (k, T) => seg(T, CRUMBLE + k * .085, CRUMBLE + k * .085 + .75);
  function ruClocks(c, cam, T) {
    const R = clockR(cam);
    for (let k = 0; k < 11; k++) {
      let fall = ruFall(k, T), pop = ruPopU(k, T);
      if (k === 0 && T >= REPOP) fall = 0;
      if (fall >= 1) continue;
      for (const off of wraps(cam)) { const [x, y] = S(cam, RUP[k][0] + off, RUP[k][1]); if (x < -R * 2 || x > 1080 + R * 2 || y < -R * 3 || y > 1920 + R * 2) continue;
        clock(c, x, y, R, RUP[k][2], T, 'ru', pop, fall); if (pop > .5 && fall < .3) ob(c, 'c_ru' + k, x, y - R * 1.25, R); }
    }
  }
  function frClocks(c, cam, T, held) {
    const R = clockR(cam);
    for (let k = 0; k < 12; k++) {
      const t0 = FR_T[k], fly = seg(T, t0 - .18, t0), pop = seg(T, t0, t0 + .26); if (T < t0 - .18) continue;
      for (const off of PTOFF) { const [x, y] = S(cam, FRP[k][0] + off, FRP[k][1]); if (x < -R * 3 || x > 1080 + R * 3 || y < -R * 3 || y > 1920 + R * 3) continue;
        if (T < t0) { if (held && fly > 0) { const [hx, hy] = held, u = ease.io(fly); clock(c, lerp(hx, x, u), lerp(hy, y, u) - 90 * sin(u * PI), lerp(R * .45, R * .7, u), FRP[k][2], T, 'fr', 1); } continue; }
        if (held) continue;   // second pass: only the clock in flight
        const gone = seg(T, BACK0 + .1 + k * .03, BACK0 + .4 + k * .03);   // the loop: France's clocks shrink away before frame 0
        if (gone >= 1) continue;
        clock(c, x, y, R * (1 - ease.i(gone)), FRP[k][2], T, 'fr', pop, 0, gone > .2 ? null : FRP[k][3]); if (pop > .5) ob(c, 'c_fr' + k, x, y - R * 1.25, R); }
    }
  }

  // ---------- characters ----------
  const GLV = '#F4EEE3';
  const flagRUb = (c, r) => { [['#F7F5EF', -r], ['#1C4FD8', -r / 3], ['#DA2A35', r / 3]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(-r, y, 2 * r, 2 * r / 3 + .5); }); };
  const flagFRb = (c, r) => { [['#1F4FC2', -r], ['#F7F5EF', -r / 3], ['#E8333A', r / 3]].forEach(([col, x]) => { c.fillStyle = col; c.fillRect(x, -r, 2 * r / 3 + .5, 2 * r); }); };
  function tube(c, pts, w, col) { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = w + w * .35; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  // Russia's flexing arm: shoulder → elbow out → fist up; the biceps bulges with pump 0..1
  const flexArm = (side, pump, up = 1) => (c, r) => {
    const sh = [side * .82 * r, .08 * r], el = [side * 1.38 * r, lerp(.35, .12, up) * r], fi = [side * lerp(1.55, 1.22, up) * r, lerp(.6, -.62, up) * r];
    tube(c, [sh, el], .3 * r, GLV); tube(c, [el, fi], .26 * r, GLV);
    const bm = [lerp(sh[0], el[0], .52), lerp(sh[1], el[1], .52) - .1 * r * up], bs = .17 * r * (1 + .38 * pump * up);
    c.fillStyle = GLV; c.strokeStyle = INK; c.lineWidth = .04 * r; c.beginPath(); c.ellipse(bm[0], bm[1], bs * 1.15, bs, side * -.3, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .03 * r; c.beginPath(); c.arc(bm[0] + side * .05 * r, bm[1] + .04 * r, bs * .7, .3, 1.6); c.stroke();
    if (pump * up > .6) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .025 * r; for (let i = 0; i < 3; i++) { const a = -PI / 2 + side * (.4 + i * .4); c.beginPath(); c.moveTo(bm[0] + cos(a) * bs * 1.35, bm[1] + sin(a) * bs * 1.35); c.lineTo(bm[0] + cos(a) * bs * 1.65, bm[1] + sin(a) * bs * 1.65); c.stroke(); } }
    FUF.glove(c, 0, 0, fi[0], fi[1], .36 * r, side * -.3 - .1, 'fist', { noArm: true });
  };
  const handAt = (side, hx, hy, a, kind, s = .34, sleeve) => (c, r) => FUF.glove(c, side * .82 * r, .2 * r, hx * r, hy * r, s * r, a, kind, { sleeve: sleeve || GLV });
  const crossed = () => (c, r) => { tube(c, [[-.85 * r, .2 * r], [-.3 * r, .62 * r], [.42 * r, .5 * r]], .24 * r, GLV); tube(c, [[.85 * r, .2 * r], [.3 * r, .66 * r], [-.42 * r, .52 * r]], .24 * r, GLV);
    FUF.glove(c, 0, 0, .44 * r, .48 * r, .26 * r, -.4, 'fist', { noArm: true }); FUF.glove(c, 0, 0, -.44 * r, .5 * r, .26 * r, PI + .4, 'fist', { noArm: true }); };
  // Russia's flick: an arm reaching out left, the index finger snaps out at FLICK
  const flickArm = (reach, snap, tgt) => (c, r) => {
    const tx0 = tgt ? tgt[0] / r + .55 : -2.6, ty0 = tgt ? tgt[1] / r : .55, fx = lerp(-1.25, tx0, reach) * r, fy = lerp(.3, ty0, reach) * r;
    tube(c, [[-.8 * r, .2 * r], [lerp(-1.1, fx / r * .55, reach) * r, .45 * r], [fx, fy]], .26 * r, GLV);
    FUF.glove(c, 0, 0, fx, fy, .36 * r, PI, 'fist', { noArm: true });
    if (snap > 0) { c.save(); c.translate(fx, fy); c.rotate(PI - .15); const s = .36 * r, L = lerp(.25, .95, ease.o(cl(snap * 2))); c.fillStyle = GLV; c.strokeStyle = INK; c.lineWidth = s * .08;
      c.beginPath(); c.roundRect(s * .25, -s * .55, s * L, s * .26, s * .13); c.fill(); c.stroke(); c.restore();
      if (snap < .6) { c.strokeStyle = '#FFF'; c.lineWidth = .03 * r; for (let i = 0; i < 4; i++) { const a = PI + (i - 1.5) * .35; c.beginPath(); c.moveTo(fx + cos(a) * .55 * r, fy + sin(a) * .55 * r - .1 * r); c.lineTo(fx + cos(a) * .85 * r, fy + sin(a) * .85 * r - .1 * r); c.stroke(); } } }
  };
  const sweat = (k) => (c, r) => { if (k <= 0) return; c.fillStyle = '#9FE3FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; const y = -.45 * r + k * .3 * r;
    c.beginPath(); c.moveTo(.62 * r, y - .14 * r); c.quadraticCurveTo(.74 * r, y + .02 * r, .62 * r, y + .06 * r); c.quadraticCurveTo(.5 * r, y + .02 * r, .62 * r, y - .14 * r); c.fill(); c.stroke(); };
  // France: beret (tilted, with the little stalk), a marinière collar (narrow, at the bottom), a red neckerchief knot
  const beret = (tilt = 0, lift = 0) => (c, r) => { c.save(); c.translate(-.06 * r, -.86 * r - lift * r); c.rotate(-.28 + tilt); c.fillStyle = '#1B1E33'; c.strokeStyle = INK; c.lineWidth = .045 * r;
    c.beginPath(); c.ellipse(0, 0, .62 * r, .26 * r, 0, PI * .95, PI * 2.05); c.quadraticCurveTo(.2 * r, .12 * r, -.6 * r, .05 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-.2 * r, -.12 * r, .22 * r, .06 * r, -.2, 0, TAU); c.fill();
    c.fillStyle = '#1B1E33'; c.beginPath(); c.moveTo(.02 * r, -.24 * r); c.lineTo(.07 * r, -.36 * r); c.lineTo(.12 * r, -.23 * r); c.closePath(); c.fill(); c.stroke(); c.restore(); };
  const collar = () => (c, r) => { c.save(); c.beginPath(); c.rect(-r, .8 * r, 2 * r, .3 * r); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-r, .8 * r, 2 * r, .3 * r);
    c.fillStyle = '#1F2A6E'; for (let i = 0; i < 3; i++) c.fillRect(-r, .83 * r + i * .07 * r, 2 * r, .035 * r); c.restore(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-r, .8 * r); c.lineTo(r, .8 * r); c.stroke(); };
  const scarf = () => (c, r) => { c.fillStyle = '#E8333A'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.12 * r, .86 * r); c.lineTo(.12 * r, .86 * r); c.lineTo(.02 * r, 1.08 * r); c.closePath(); c.fill(); c.stroke(); };
  const fingerUp = (side, hx, hy, wig) => (c, r) => { FUF.glove(c, side * .82 * r, .2 * r, hx * r, hy * r, .34 * r, -PI / 2 + wig, 'fist', { sleeve: GLV });
    c.save(); c.translate(hx * r, hy * r); c.rotate(-PI / 2 + wig); const s = .34 * r; c.fillStyle = GLV; c.strokeStyle = INK; c.lineWidth = s * .08; c.beginPath(); c.roundRect(s * .2, -s * .6, s * .95, s * .26, s * .13); c.fill(); c.stroke(); c.restore(); };
  function cup(c, x, y, s, tilt, level, T, steam = 1) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.strokeStyle = INK; c.lineWidth = s * .07; c.lineJoin = 'round';
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(s * .55, -s * .05, s * .22, -1.3, 1.3); c.lineWidth = s * .12; c.stroke(); c.lineWidth = s * .07;
    c.beginPath(); c.moveTo(-s * .55, -s * .45); c.lineTo(s * .55, -s * .45); c.quadraticCurveTo(s * .5, s * .45, 0, s * .45); c.quadraticCurveTo(-s * .5, s * .45, -s * .55, -s * .45); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1F4FC2'; c.fillRect(-s * .5, -s * .2, s * 1, s * .1);
    c.fillStyle = '#5A2E14'; c.beginPath(); c.ellipse(0, -s * .45 + (1 - level) * s * .35, s * .5 * (1 - (1 - level) * .2), s * .12, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-s * .4, -s * .35, s * .1, s * .5);
    c.restore();
    if (steam > 0) { c.save(); c.strokeStyle = `rgba(255,255,255,${.75 * steam})`; c.lineWidth = s * .09; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * s * .28, ph = T * 3 + i * 2; c.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y - s * .6 - k * s * .1, xx = bx + sin(ph + k * .7) * s * .12; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); }
    ob(c, 'cup', x, y, s * .6);
  }

  // the next clock rides on France's palm until it flies to its place (the flight starts .18 s before the place's beat)
  let LOCALCLK = false;
  const palmClock = (k, T) => (c, r) => { if (k < 0 || T >= FR_T[k] - .18) return; LOCALCLK = true; clock(c, 1.0 * r, -.17 * r, .26 * r, FRP[k][2], T, 'fr', 1); LOCALCLK = false; };
  // where France stands: [lon, lat] path + air (fraction of r), spin
  // hops between places (0-based FRP index): [start, landing = that place's clock time, from, to, arc height × r]
  const HOPS = [[FR_T[0] + .08, FR_T[1], 0, 1, .9], [FR_T[1] + .06, FR_T[2], 1, 2, .55], [FR_T[2] + .06, FR_T[3], 2, 3, 1.1], [11.45, DROP, 3, 4, .6], [DROP + .06, FR_T[5], 4, 5, .7], [FR_T[5] + .02, FR_T[6], 5, 6, 1.6],
    [FR_T[6] + .06, FR_T[7], 6, 7, .7], [FR_T[7] + .04, FR_T[8], 7, 8, .55], [FR_T[8] + .04, FR_T[9], 8, 9, .5], [FR_T[9] + .04, FR_T[10], 9, 10, .5], [FR_T[10] + .04, TWELVE, 10, 11, .7]];
  const SPOT = i => i === 0 ? [7.5, 48.0] : i === 1 ? [1.0, 46.5] : FRP[i - 2];   // 0: first pop, 1: after the tumble, i ≥ 2: place i−2
  const HOMEP = [362.35, 48.85];
  function frPose(T) {
    let pos = SPOT(0), air = 0, spin = 0, fly = 0, state = 'stand';
    if (T >= FLICK && T < LAND1) { const u = seg(T, FLICK, LAND1); pos = lerpA(SPOT(0), SPOT(1), ease.o(u)); air = 1.6 * 4 * u * (1 - u); spin = -TAU * ease.o(u); state = 'tumble'; }
    else if (T >= LAND1) pos = SPOT(1);
    if (T >= FR_T[0] - .3) pos = SPOT(2);
    for (const [t0, t1, a, b, h] of HOPS) {
      if (T >= t1) pos = SPOT(b + 2);
      else if (T >= t0) { const u = seg(T, t0, t1), e = ease.io(u); pos = lerpA(SPOT(a + 2), SPOT(b + 2), e); air = h * 4 * e * (1 - e); fly = u; state = h > 1.2 ? 'fly' : 'hop'; break; }
    }
    if (T >= HOME0) { const u = seg(T, HOME0, HOME1), e = ease.io(u); pos = lerpA(SPOT(13), HOMEP, e); air = 2.2 * 4 * e * (1 - e); fly = u; state = u < 1 ? 'fly' : 'stand'; }
    return { lon: pos[0], lat: pos[1], air, spin, fly, state };
  }
  const RUK = [[0, 90, 76, 240, 0], [3.9, 90, 76, 245, 0], [4.35, 35, 63, 240, 0], [6.4, 35, 63, 240, 0], [9.5, 35, 63, 205, 0], [9.72, 95, 72, 150, 0], [11.5, 95, 72, 152, 0],
    [15.9, 95, 72, 150, 0], [HOME1 + .3, 412, 66.5, 235, 0], [BACK0, 412, 66.5, 238, 0], [END, 450, 76, 240, 0]];
  // fix1: in the flights (scenes 3, 5) France is r 148 = ball 296 px ≥ 15 % of the frame height
  const FRR = [[0, 70], [4.35, 122], [6.4, 122], [6.75, 148], [9.3, 148], [9.72, 92], [11.5, 94], [DROP, 148], [TWELVE, 148], [TWELVE + .22, 160], [HOME0, 160], [HOME1 + .3, 150], [END, 150]];

  function drawRU(c, T, x, y, r0) {
    const t = T;
    const shock = T >= TWELVE + .05 && T < BACK0 + .2, laugh = T >= LAUGH0 && T < LAUGH1, s2 = T >= 4.0 && T < 6.5, pause = T >= 9.4 && T < DROP;
    const recover = T >= BACK0 + .2;
    const br = 1 + .02 * sin(t * 3.2), pump = .5 + .5 * sin(t * 7.5), flexU = T < 3.95 || recover ? 1 : 0;
    let b = { id: 'RU', x, y, r: r0, t, flagDraw: flagRUb, sx: br, sy: 2 - br, look: [0, 0], brow: 'sly', squint: .3, lid: .25, mouth: 'smugP', mouthK: 1, props: [(c2, rr) => { c2.save(); c2.translate(0, -.14 * rr); c2.scale(.94, .94); ART.ushanka()(c2, rr); c2.restore(); }], under: [], over: [], deep: .06 };
    if (T < 3.95 || recover) {   // hook: flexing, smug; on 11 a power pose
      const big = pulse(T - RU_LAST, .05, .35), k = T < RU_LAST ? Math.floor(seg(T, 0, RU_LAST) * 10) : 10;
      b.under = [flexArm(-1, pump), flexArm(1, 1 - pump)]; b.look = [lerp(-.6, .7, seg(T, 0, RU_LAST)), -.5];
      b.mouth = T < 1.6 || recover ? 'smugP' : T < RU_LAST ? 'hmP' : 'smugP'; b.mouthK = 1.4 + .3 * big; b.brow = T >= RU_LAST && !recover ? 'up' : 'sly';
      b.lid = T >= RU_LAST && !recover ? .45 : .2; b.sy = (2 - br) * (1 + .08 * big); b.sx = br * (1 - .06 * big); b.rot = .05 * sin(t * 3) + (k % 2 ? .03 : -.03);
      if (recover) { const u = seg(T, BACK0 + .2, BACK0 + .5); b.look = [lerp(.5, -.6, u), -.5]; }
    } else if (s2) {   // laughs at tiny France, then flicks her
      const reach = ease.io(seg(T, REACH, FLICK)) * (1 - ease.io(seg(T, FLICK + .25, 6.3))), snap = T >= FLICK ? seg(T, FLICK, FLICK + .3) : 0;
      b.look = [-.9, .2]; b.mouth = laugh ? 'laughP' : T < LAUGH0 ? 'hmP' : 'smugP'; b.happy = laugh ? 1 : 0; b.brow = laugh ? 'up' : 'sly';
      b.rot = laugh ? .12 + .05 * sin(t * 26) : -.12 * reach; b.sy = laugh ? 1 + .05 * sin(t * 26) : 1; b.jit = laugh ? jit(t, 1.5) : [0, 0];
      const tg = FRSCR ? [FRSCR.x - x, FRSCR.y - (y - r0)] : null;
      b.under = [T >= REACH - .05 ? flickArm(reach, snap, tg) : handAt(-1, -.55, .82, PI * .8, 'open'), handAt(1, .55, .82, .5, 'open')];
      if (T > FLICK + .25) { b.mouth = 'smugP'; b.happy = 0; b.lid = .4; }
    } else if (pause) {   // the smile trembles
      const u = seg(T, 9.9, 11.4); b.look = [-.7, .5]; b.mouth = T < 9.95 ? 'smugP' : 'wavyP'; b.mouthK = 1 + .2 * u; b.jit = jit(t, 1 + 2 * u); b.brow = T < 10.6 ? 'sly' : 'worried';
      b.under = [crossed()]; b.over = [sweat(u > .3 ? (T * 1.2) % 1 : 0)]; b.lid = .2 - .2 * u;
    } else if (shock) {
      const u = seg(T, TWELVE, TWELVE + .2), scream = T < 16.85;
      b.mouth = T < HOME1 + .05 ? (T < TWELVE + .5 ? 'gaspP' : 'wavyP') : scream ? 'gaspP' : T < 17.7 ? 'wavyP' : 'flatP';
      b.wide = 1; b.brow = 'worried'; b.browK = 1.4; b.lid = 0; b.pale = .55 * u; b.fear = .9 * u; b.jit = jit(t, T < 17.7 ? 5 : 2.5); b.squint = 0; b.look = [-.6, .4];
      b.dots = T > 17.7; b.under = [handAt(-1, -.78, .15, -PI * .15, 'open'), handAt(1, .78, .15, PI * 1.15, 'open')]; b.over = [sweat((T * 1.5) % 1)];
      b.sx = 1 + .04 * sin(t * 30); b.sy = 1 - .04 * sin(t * 30);
    } else {   // inset (scenes 3 and 5): smug arms crossed → the smile slides away clock by clock
      const n = FR_T.filter(v => T >= v).length;
      b.under = n >= 11 ? [handAt(-1, -.78, .15, -PI * .15, 'open'), handAt(1, .78, .15, PI * 1.15, 'open')] : [crossed()];
      b.look = [-.8, .3]; b.mouth = n <= 3 ? 'smugP' : n === 4 ? 'hmP' : n <= 6 ? 'wavyP' : n <= 8 ? 'flatP' : n <= 10 ? 'wavyP' : 'gaspP';
      b.brow = n <= 4 ? 'sly' : 'worried'; b.browK = 1 + (n - 4) * .1; b.wide = n >= 9 ? .6 : 0; b.lid = n <= 4 ? .35 : 0; b.jit = jit(t, n <= 4 ? 0 : n - 3);
      b.pale = n >= 9 ? .3 : 0; b.over = [sweat(n >= 7 ? (T * 1.3) % 1 : 0)]; if (n <= 3) b.rot = .04 * sin(t * 2.5);
    }
    if (blink(t, 1.3) && !b.happy && !b.wide) b.lid = 1;
    FUF.ball(c, b);
  }
  function frScreen(T, cam) { let P = frPose(T); if (window.VCASE === 'on_water' && T >= 16.6 && T < 18.6) P = { ...P, lon: P.lon - 20, lat: P.lat - 4 };   // (2b case) France stands in the open Atlantic (≈ 17.6 W, 44.9 N)
    const r = kf(FRR, T)[0], [lx, ly] = S(cam, P.lon, P.lat), side = T < FR_T[0] - .2 ? 0 : 1, so = T >= HOME0 ? lerp(1.75, 0, ease.io(seg(T, HOME0, HOME1))) : 1.75;   // fix2: home = right on Paris, next to Russia
    const x = lx - (side ? so * r : 0), y = ly + (side ? .3 * r : 0); return { P, r, x, y, cy: y - P.air * r - r, hold: [x + 1.0 * r, y - P.air * r - 1.45 * r] }; }
  function drawFR(c, T, cam, ks) {
    if (T < FR_APPEAR) return;
    const { P, r, x, y } = frScreen(T, cam), t = T;
    // (2b case 'surface_nodraw'): a «ship» registered as a surface under France 16–18 s, but never drawn → the check must say «опора без рисунка»
    if (window.VCASE === 'surface_nodraw' && T >= 16 && T < 18 && window.TL) { c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const sp = new Path2D(); sp.rect(x - 2 * r, y - .4 * r, 4 * r, .8 * r); TL.surface(c, 'obj:ship', sp); c.restore(); }
    const app = ease.back(seg(T, FR_APPEAR, FR_APPEAR + .3));
    const nextK = FR_T.findIndex(v => T < v), held = nextK >= 0 && T >= FR_T[0] - .55 && T < TWELVE + .01 && !(T > 8.9 && T < 11.2);
    let b = { id: 'FR', x, y, r: r * app, t, flagDraw: flagFRb, air: P.air * r, rot: P.spin + .05 * sin(t * 2.7), look: [.6, -.3], brow: 'sly', lid: .35, squint: .3, mouth: 'smileT', mouthK: .9,
      inside: [collar()], props: [beret(.05 * sin(t * 2))], over: [scarf()], under: [], deep: .06 };
    if (P.state === 'hop' || P.state === 'fly') { const e = P.fly; b.sy = 1 + .14 * sin(e * PI); b.sx = 1 - .1 * sin(e * PI); b.rot = (P.state === 'fly' ? .35 : .12) * sin(e * PI) * (T > HOME0 ? 1 : 1); b.mouth = 'tightT'; b.lid = .5; b.brow = 'angry'; b.look = [1, -.2]; }
    if (T < FLICK) {   // «me too!»: hand up, bouncing
      const u = seg(T, HAND_UP, HAND_UP + .25), bo = abs(sin(t * 9));
      b.under = [u > 0 ? fingerUp(1, lerp(.9, 1.05, u), lerp(.2, -1.0, u), .15 * sin(t * 12)) : handAt(1, .9, .5, .3, 'open')];
      b.air = (b.air || 0) + (u > 0 ? 10 * bo : 0); b.mouth = 'smileT'; b.brow = 'up'; b.wide = .4; b.lid = 0; b.look = [.9, -.6];
    } else if (T < UP1) { const u = seg(T, FLICK, LAND1); b.mouth = u < 1 ? 'ohP' : 'dizzyP'; b.dizzy = T > LAND1 ? 1 : 0; b.wide = 1; b.brow = 'worried'; b.lid = 0;
      b.under = [handAt(-1, -1.2, -.4, PI * 1.2, 'open'), handAt(1, 1.2, -.4, -.2, 'open')]; b.props = [beret(-.6 * (1 - u), .25 * sin(u * PI))]; }
    else if (T < 6.5) { const u = seg(T, UP1, 6.5); b.sy = 1 - .12 * pulse(u, .1, .3); b.mouth = 'tightT'; b.brow = 'flat'; b.lid = .45; b.under = [handAt(1, .75, -.1, -.6 + .4 * sin(t * 20), 'open')]; }
    else if (T >= 9.4 && T < DROP - .3) {   // the pause: adjusts the beret, then winks
      const adj = seg(T, 9.85, 10.55), wink = T >= 10.6 && T < 11.25;
      b.under = adj > 0 && adj < 1 ? [handAt(1, .45, -1.05, -PI / 2, 'pinch', .3)] : [handAt(1, .95, .45, .3, 'open')]; b.props = [beret(.2 * sin(adj * PI), .05 * sin(adj * PI))];
      b.mouth = wink ? 'sideTongueP' : adj > 0 && adj < 1 ? 'tightT' : 'smileT'; b.winkR = wink ? 1 : 0; b.lid = wink ? 0 : .45; b.look = [-.2, -.3]; b.brow = wink ? 'up' : 'sly';
      b.rot = wink ? .14 : .03 * sin(t * 2);
    } else if (T >= TWELVE && T < HOME0) { const u = pulse(T - TWELVE, .05, .4); b.under = [handAt(-1, -1.05, -.95, -PI * .6, 'fist'), handAt(1, 1.05, -.95, -PI * .4, 'fist')]; b.mouth = 'smileT'; b.happy = 1; b.mouthK = 1.2;
      b.sy = 1 + .12 * u; b.sx = 1 - .08 * u; b.air = (b.air || 0) + 30 * u; }
    else if (T >= HOME1) {   // coffee
      const lift = ease.io(seg(T, LIFT, SIP0)) * (1 - ease.io(seg(T, SIP1, LOWER))), sip = T >= SIP0 && T < SIP1, level = 1 - .45 * seg(T, SIP0, SIP1);
      // the cup is held by its handle in the right hand; lifted, its rim touches the mouth (below the eyes, never over them)
      const cx0 = lerp(1.35, .42, lift), cy0 = lerp(.3, .62, lift), tl = lerp(0, -.45, lift) + (sip ? -.2 : 0);
      b.over.push((c2, rr) => { FUF.glove(c2, .82 * rr, .25 * rr, (cx0 + .45) * rr, (cy0 + .05) * rr, .32 * rr, -.4, 'fist', { sleeve: GLV, bend: -.2 * rr });
        cup(c2, cx0 * rr, cy0 * rr, .58 * rr, tl, level, t, sip ? .3 : 1); });
      b.mouth = sip ? 'pressP' : lift > .3 && T < SIP0 ? 'puffP' : 'smileT'; b.lid = T > LOWER ? .6 : .4; b.happy = T > LOWER + .1 && T < BACK0 - .1 ? 1 : 0; b.look = [.8, -.5]; b.brow = 'sly';
      b.rot = .06 * sin(t * 2) - (sip ? .12 : 0); if (T < HOME1 + .2) { const u = pulse(T - HOME1, .02, .15); b.sy = 1 - .2 * u; b.sx = 1 + .15 * u; }
    } else if (held && P.state === 'stand') { b.under = [handAt(1, 1.0, -.15, -.2, 'palmUp')]; b.over.push(palmClock(nextK, T)); b.look = [1, -.4]; b.mouth = nextK % 2 ? 'smileT' : 'tightT'; }
    if (held && (P.state !== 'stand') && T < TWELVE) { b.under = [handAt(1, 1.0, -.15, -.2, 'palmUp')]; b.over.push(palmClock(nextK, T)); }
    if (T >= FR_T[0] && T < TWELVE + .4 && b.mouth === 'smileT' && FR_T.some(v => T >= v && T < v + .3)) { b.happy = 1; b.lid = 0; }
    if (blink(t, 2.9) && !b.happy && !b.winkR && !b.dizzy) b.lid = 1;
    // speed streak when flying far
    if (P.state === 'fly' && P.fly > .05 && P.fly < .95) { c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.lineWidth = r * (.12 - i * .015); const dy = (i - 2) * r * .3;
      c.beginPath(); c.moveTo(x - r * (1.3 + i * .2), y - r - P.air * r + dy); c.lineTo(x - r * (3.4 + i * .5), y - r - P.air * r + dy + r * .3); c.stroke(); } c.restore(); }
    FRSCR = { x, y: y - (b.air || 0) - r * .9, r }; FUF.ball(c, b);
    if (held && T < TWELVE) return [x + 1.0 * r, y - P.air * r - r - .45 * r];
    return null;
  }

  // ---------- HUD: title, counters, «Did you know?» ----------
  function outlined(c, s, x, y, size, fill = '#FFFFFF', w = .16, log = true) {
    c.font = `900 ${size}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = size * w; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
    if (log) { const m = c.measureText(s).width; tx(c, s, x - m / 2, y - size * .55, x + m / 2, y + size * .55); }
  }
  function chip(c, x, y, s, flag, n, T, hot, cold, grey = 0) {
    const R = 46 * s;
    c.save(); c.translate(x + (cold ? 6 * sin(T * 60) * cold : 0), y);
    c.fillStyle = 'rgba(10,18,40,.72)'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5 * s; c.beginPath(); c.roundRect(-R * 1.35, -R * 1.45, R * 5.1, R * 2.9, R * .8); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); flag(c, R); if (grey > .01) { c.fillStyle = `rgba(120,124,136,${.75 * grey})`; c.fillRect(-R, -R, 2 * R, 2 * R); } c.restore(); c.strokeStyle = INK; c.lineWidth = 5 * s; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    const sz = 116 * s * (1 + .5 * hot);
    if (hot > .02) { c.save(); c.shadowColor = '#FFD84A'; c.shadowBlur = 50 * hot; outlined(c, String(n), R * 2.35, 6 * s, sz, '#FFE45C', .16, false); c.restore(); }
    else { const g = Math.round(lerp(255, 150, grey)), gb = Math.round(lerp(255, 160, grey)); outlined(c, String(n), R * 2.35, 6 * s, sz, grey > .05 ? `rgb(${g},${g},${gb})` : cold > .05 ? '#FFB3B3' : '#FFFFFF', .16, false); }
    c.restore();
    bxl(c, 'count', x - R * 1.3, y - R * 1.45, x + R * 3.3, y + R * 1.45);
  }
  function hud(c, T, ks) {
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const tg = c.createLinearGradient(0, 0, 0, 430); tg.addColorStop(0, 'rgba(6,16,45,.55)'); tg.addColorStop(1, 'rgba(6,16,45,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 430);
    c.font = '900 86px "Arial Black"'; const tw = c.measureText('MOST TIME ZONES?').width * 1.08;   // fix1: fits 58…946 px (5 % edge, YouTube icons)
    outlined(c, 'MOST TIME ZONES?', 540, 142,Math.min(86, 86 * 780 / tw), '#FFE45C', .17);
    // fix1 (owner): Russia still HAS 11 zones — the counter never goes down; while its clocks crumble the «11» turns grey, back to white as it recovers
    const ruN = T < CRUMBLE ? RUP.filter((_, k) => T >= RU_POP(k) + .08).length : 11;
    const ruGrey = cl(seg(T, CRUMBLE, CRUMBLE + .5)) * (1 - ease.io(seg(T, BACK0 + .2, BACK0 + .5)));
    const frN = FR_T.filter(v => T >= v + .04).length;
    const two = ease.io(seg(T, FR_APPEAR - .1, FR_APPEAR + .3)) * (1 - ease.io(seg(T, BACK0, END - .15)));
    const ruHot = pulse(T - RU_LAST - .08, .04, .25) * .6 + (T < CRUMBLE ? 0 : 0), frHot = FR_T.reduce((a, v, i) => Math.max(a, pulse(T - v - .04, .03, i === 11 ? .5 : .18) * (i === 11 ? 1.2 : .4)), 0);
    const ruPop = RUP.reduce((a, _, k) => Math.max(a, pulse(T - RU_POP(k) - .08, .03, .12)), 0) * .25 + pulse(T - REPOP - .08, .03, .12) * .25;
    const cold = T >= TWELVE ? cl(1 - seg(T, BACK0, BACK0 + .3)) : 0;
    chip(c, lerp(445, 230, two), 300, lerp(1.25, 1, two), flagRUb, ruN, T, ruHot + ruPop, cold, ruGrey);
    if (two > .01) { c.save(); c.globalAlpha = cl(two * 1.5); chip(c, lerp(980, 650, two), 300, 1, flagFRb, frN, T, frHot, 0); c.restore(); }
    // «Did you know? 👇» (the finger is drawn: no emoji fonts in the cloud)
    const dy = ease.back(seg(T, 15.8, 16.1));
    if (T >= 15.8) { c.save(); c.globalAlpha = cl(seg(T, 15.8, 15.95)) * (1 - seg(T, BACK0 + .02, BACK0 + .22)); const y0 = 470, sc = lerp(.6, 1, dy);   // fix1: fades out before the bigger Russia comes under it
      c.translate(540, y0); c.scale(sc, sc); c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-300, -52, 600, 104, 52); c.fill(); c.stroke();
      c.font = '900 58px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('Did you know?', -42, 3);
      const by = 8 * abs(sin(T * 7)); FUF.glove(c, 0, 0, 228, -8 + by, 40, PI / 2, 'fist', { noArm: true });
      c.save(); c.translate(228, -8 + by); c.rotate(PI / 2); c.fillStyle = GLV; c.beginPath(); c.roundRect(8, -24, 40, 11, 5.5); c.fill(); c.lineWidth = 3.2; c.stroke(); c.restore();
      c.restore(); tx(c, 'Did you know?', 540 - 300 * sc, y0 - 52 * sc, 540 + 300 * sc, y0 + 52 * sc); }
    // flash on 12
    const fl = pulse(T - TWELVE, .02, .2); if (fl > .01) { c.fillStyle = `rgba(255,250,215,${.7 * fl})`; c.fillRect(0, 0, 1080, 1920); }
  }

  // ---------- the inset (Russia watching while France is away) ----------
  const INS = { x: 850, y: 660, r: 165 };
  const insetOn = T => cl(seg(T, 6.55, 6.85)) * (1 - seg(T, 9.25, 9.45)) + cl(seg(T, DROP + .05, DROP + .3)) * (1 - seg(T, 15.75, 15.95));
  function inset(c, T, ks, a) {
    if (a <= .01) return;
    const [lon, lat] = [90, 70], s = ease.back(cl(a)), R = INS.r * s;
    const cam = { cx: lon, cy: -MY(lat) - 40 / 10, p: 10, ox: INS.x, oy: INS.y + 60 };
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.globalAlpha = cl(a * 1.4);
    c.fillStyle = 'rgba(5,15,40,.45)'; c.beginPath(); c.arc(INS.x + 8, INS.y + 12, R + 10, 0, TAU); c.fill();
    c.beginPath(); c.arc(INS.x, INS.y, R, 0, TAU); c.clip();
    drawMap(c, cam, T, ks); c.setTransform(ks, 0, 0, ks, 0, 0); NOLOG = true; ruClocks(c, cam, T); NOLOG = false;
    const [x, y] = S(cam, lon, lat); c.setTransform(ks, 0, 0, ks, 0, 0);
    drawRUat(c, T, x, y, 118);
    c.restore(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha = cl(a * 1.4);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.beginPath(); c.arc(INS.x, INS.y, R, 0, TAU); c.stroke(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(INS.x, INS.y, R + 7, 0, TAU); c.stroke();
    c.globalAlpha = 1;
  }
  let FRNOW = null;
  const drawRUat = (c, T, x, y, r) => { RUSCR = { x, y, r }; drawRU(c, T, x, y, r); };
  let FRSCR = null, RUSCR = null;

  // ---------- frame ----------
  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6)); window.TZ_T = T;
    const cam = camAt(T); window.TZ_T = T; FRNOW = T >= FR_APPEAR ? frScreen(T, cam) : null;
    if (window.TL) TL.cam(1);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    drawMap(c, cam, T, ks);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    ruClocks(c, cam, T);
    frClocks(c, cam, T, null);
    const ruVis = !(insetOn(T) > .5);
    FRSCR = null;
    const flying = FRNOW && T >= FR_T[0] - .55 && T < TWELVE + .01;
    if (flying) frClocks(c, cam, T, FRNOW.hold);
    drawFR(c, T, cam, ks);
    if (ruVis) { const [lon, lat, r] = kf(RUK, T); for (const off of [0, -360, 360]) { const [x, y] = S(cam, lon + off, lat); if (x > -r * 2 && x < 1080 + r * 2) drawRUat(c, T, x, y, r); } }
    inset(c, T, ks, insetOn(T));
    const vg = c.createRadialGradient(540, 980, 700, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,40,.35)'); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    hud(c, T, ks);
  }
  const SPEECH = [{ who: 'RU', start: LAUGH0 - .05, end: LAUGH1 + .05 }, { who: 'RU', start: TWELVE, end: TWELVE + .55 }, { who: 'RU', start: HOME1, end: 16.9 }, { who: 'RU', start: FR_T[10], end: TWELVE },
    { who: 'FR', start: FLICK - .02, end: UP1 + .02 }];
  const tlMeta = () => ({ end: END, cuts: [], scenes: SB.slice(1, -1), firstEvent: .02, title: { present: true, required: true }, speech: SPEECH,
    actions: [{ start: 0, end: RU_LAST + .3, name: 'ru_clocks_11' }, { start: FR_APPEAR, end: REACH, name: 'fr_me_too' }, { start: REACH, end: UP1, name: 'flick_tumble' },
      ...FR_T.slice(0, 4).map((v, i) => ({ start: i ? FR_T[i - 1] + .06 : FR_T[0] - .55, end: v + .3, name: 'fr_clock_' + (i + 1) })), { start: 9.6, end: 11.3, name: 'beret_wink' },
      { start: 11.45, end: TWELVE + .3, name: 'fr_world_run' }, { start: HOME0, end: HOME1, name: 'fr_home' }, { start: LIFT, end: LOWER, name: 'coffee' }, { start: CRUMBLE, end: CRUMBLE + 1.6, name: 'ru_clocks_fall' }],
    effects: [{ start: TWELVE, end: TWELVE + .35, name: 'flash12' }, { start: HOME0, end: HOME1 + .3, name: 'whip_home' }, { start: 9.3, end: 9.72, name: 'zoom_out_world' }, { start: 11.5, end: DROP + .1, name: 'dive_drop' },
      { start: FLICK, end: FLICK + .2, name: 'flick_hit' }, { start: BACK0, end: END, name: 'loop_back' }],
    mustSee: [{ id: 'RU', from: .2, to: 3.9 }, { id: 'FR', from: 4.45, to: 6.4 }, { id: 'RU', from: 4.45, to: 5.6 }, { id: 'FR', from: 6.6, to: 9.3 }, { id: 'RU', from: 9.8, to: 11.4 }, { id: 'FR', from: 9.8, to: 11.4 },
      { id: 'FR', from: DROP, to: TWELVE + .3 }, { id: 'RU', from: 16.5, to: 18.2 }, { id: 'FR', from: 16.5, to: 18.1 }, { id: 'cup', from: LIFT, to: LOWER },
      { id: 'count', from: RU_LAST + .1, to: 3.95, inFrame: true }, { id: 'count', from: TWELVE + .05, to: 16.4, inFrame: true }] });
  return { draw, END, B, SB, FR_T, RU_POP, tlMeta, camAt };
})();
