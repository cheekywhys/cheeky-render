// d2/cmj_scenes.js — clash_mongol_japan_1 «Стычка армий на карте»: Монголия (Юань) против Японии, 1281 (STORYBOARD_clash_mongol_japan_1.md).
// One map for the whole video (Natural Earth 10m, d2/cmj_geodata.js): the Korea Strait seen by a real 3D camera from above at an angle.
// World units: X = (lon − 130)·cos 34° (east +), Y = lat − 34 (north +), H up (same units). Camera = orbit around a pivot (psi = heading°,
// el = elevation° looking down, d = distance, F = focal px; oy/ox = where the pivot sits on screen). Everything is projected with P3:
// land rings (near-plane clipped, smoothed), the flag paint of the lands, waves, the wall (stone blocks), the junks (hull stations, planks,
// battened sails), the balls (FUF balls at the projected point, radius = R·scale).
// Music grid: Kordhell «Murder In My Mind» from 0:08.5 — kicks (30–150 Hz flux) at beat n = 0.432 + 0.5·n; drop = beat 16 = 8.432 s; END 20.0 s (10 bars).
// Mouths (stop-list p.10): MN smugP / yellT / sideTongueP / roarT / grinT / wavyP / puffP / flatP; JP pressP / ohP / hmP / smirkT / tightT / smileT;
// open mouths only in SPEECH.
window.CMJ = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const B = n => 0.432 + 0.5 * n, END = 20.0, DROP = B(16);
  const SB = [0, B(4), B(11), B(16), B(22), B(28), B(35), END];
  // ---------- events ----------
  const PAY = [0, 1.0], NO = [B(2), B(2) + .8], SHOVE = 1.92;
  const JT0 = 2.62, JT1 = B(7), WALL0 = B(7), WALL1 = B(9.6), ARCH = B(9.4), KAT0 = B(9.3), TRY = [B(10), B(10) + 1.16];
  const SMIRK = SB[2] + .08, WH0 = B(11.6), WH1 = B(14), WRONG = [B(14), B(14) + .95], HOLD = 8.3;
  const RISE = [B(16), B(17), B(18), B(19)], PULL = B(21);
  const ADV = SB[4], LIFT = B(22.4), THROW = B(23.3), BOOM = B(25), VOLLEY = B(26), ARROW1 = B(27.9);   // draft fix: bomb flight .85 s, arrows fly .85 s (stop-list p.4 ≥ 0.8)
  const DARK = SB[5], SPIN0 = B(29), HELM = B(30), CAPE = B(31), ARMR = B(31.8), BOWOFF = B(32.4), CARRY0 = B(32), CARRY1 = B(34.6), BOW0 = B(28.8);
  const CAPS = [B(29.6), B(30.4), B(31.2), B(32), B(32.8)];
  // owner 13.12: the question appears AT the plop and reads ≥ 1.5 s → plop early in scene 7; the storm's throw-back (CARRY0 → PLOP) is one action across the cut
  const PLOP = B(35.4), SHAKE0 = B(36), GLARE = B(37.2), TITLE0 = PLOP, LAUNCH = B(38.2);
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bxl = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + 1.1 + s * 1.7) % (2.6 + s % .9); return u < .07 ? 1 : 0; };
  const K = (T, keys) => { if (T <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = 'io'] = keys[i], s = seg(T, t0, t1), u = e === 'lin' ? s : ease[e](s);
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); }
    return keys[keys.length - 1][1]; };
  const bump = (T, t0, t1) => { const u = seg(T, t0, t1); return u > 0 && u < 1 ? sin(PI * u) : 0; };
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  let HAZE = [168, 205, 222];
  const mixc = (h, sh = 1, hz = 0, a = 1) => { const v = rgb(h); const s = v.map((x, i) => Math.round(cl(lerp(x * sh, HAZE[i], hz), 0, 255))); return a < 1 ? `rgba(${s.join(',')},${a})` : `rgb(${s.join(',')})`; };
  const KX = Math.cos(34 * D2R), W = (lon, lat) => [(lon - 130) * KX, lat - 34];

  // ---------- 3D camera ----------
  let CAM = { e: [0, -3, 3], F: 1800, f: [0, 1, 0], r: [1, 0, 0], u: [0, 0, 1], ox: 540, oy: 960 };
  function setCam(p) {
    const ps = p.psi * D2R, th = p.el * D2R, sp = sin(ps), cp = cos(ps), st = sin(th), ct = cos(th);
    const f = [sp * ct, cp * ct, -st], r = [cp, -sp, 0], u = [sp * st, cp * st, ct];
    let rr = r, uu = u; if (p.roll) { const cr = cos(p.roll * D2R), sr = sin(p.roll * D2R); rr = r.map((v, i) => v * cr + u[i] * sr); uu = u.map((v, i) => u[i] * cr - r[i] * sr); }
    CAM = { e: [p.p[0] - f[0] * p.d, p.p[1] - f[1] * p.d, p.p[2] - f[2] * p.d], F: p.F || 1800, f, r: rr, u: uu, ox: 540 + (p.ox || 0), oy: 960 + (p.oy || 0) };
  }
  const toCam = (x, y, h) => { const vx = x - CAM.e[0], vy = y - CAM.e[1], vh = h - CAM.e[2], { f, r, u } = CAM;
    return [vx * r[0] + vy * r[1] + vh * r[2], vx * u[0] + vy * u[1] + vh * u[2], vx * f[0] + vy * f[1] + vh * f[2]]; };
  const NEAR = .05;
  const P3 = (x, y, h = 0) => { const [X, Y, Z] = toCam(x, y, h), z = Math.max(Z, .02), s = CAM.F / z; return [CAM.ox + X * s, CAM.oy - Y * s, s, Z]; };
  const scr = p => [CAM.ox + p[0] * CAM.F / p[2], CAM.oy - p[1] * CAM.F / p[2]];
  function clipCam(pts) {   // pts: world [x, y, h] → screen points, clipped by the near plane
    const cp = pts.map(p => toCam(p[0], p[1], p[2] || 0)), out = [];
    for (let i = 0; i < cp.length; i++) { const a = cp[i], b = cp[(i + 1) % cp.length], ai = a[2] > NEAR, bi = b[2] > NEAR;
      if (ai) out.push(a); if (ai !== bi) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); } }
    return out.length >= 3 ? out.map(scr) : null; }
  function poly(c, pts) { const q = clipCam(pts); if (!q) return null; c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); return q; }
  // the plane z = h around (X, Y) as an affine canvas transform: local x = east, y = NORTH (pass −y for «down»)
  function plane(c, ks, X, Y, H = 0) { const e = 1e-3, p = P3(X, Y, H), a = P3(X + e, Y, H), b = P3(X, Y + e, H);
    c.setTransform(ks * (a[0] - p[0]) / e, ks * (a[1] - p[1]) / e, ks * (b[0] - p[0]) / e, ks * (b[1] - p[1]) / e, ks * p[0], ks * p[1]); return p; }
  // a vertical plane through (X, Y) facing the camera-ish along direction (dx, dy): local x along it, y = UP
  function vplane(c, ks, X, Y, H, dx, dy) { const e = 1e-3, p = P3(X, Y, H), a = P3(X + dx * e, Y + dy * e, H), b = P3(X, Y, H + e);
    c.setTransform(ks * (a[0] - p[0]) / e, ks * (a[1] - p[1]) / e, -ks * (b[0] - p[0]) / e, -ks * (b[1] - p[1]) / e, ks * p[0], ks * p[1]); return p; }
  function unproject(sx, sy) { const { f, r, u, e, F } = CAM, dx = (sx - CAM.ox) / F, dy = -(sy - CAM.oy) / F;
    const d = [f[0] + r[0] * dx + u[0] * dy, f[1] + r[1] * dx + u[1] * dy, f[2] + r[2] * dx + u[2] * dy];
    if (d[2] > -1e-3) return null; const t = -e[2] / d[2]; return [e[0] + d[0] * t, e[1] + d[1] * t]; }
  function viewBox() { let b = [1e9, 1e9, -1e9, -1e9]; const far = [];
    for (const [sx, sy] of [[-60, -60], [1140, -60], [-60, 1980], [1140, 1980], [540, -60], [540, 1980], [-60, 960], [1140, 960]]) { const q = unproject(sx, sy);
      if (q) b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; else far.push(1); }
    if (far.length) b = [b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6];
    return b; }

  // ---------- places ----------
  const M0 = W(129.02, 35.17), J0 = W(130.68, 33.58), RB = .2;   // Mongolia on Busan's coast, Japan behind Hakata bay; ball radius (world)
  const MID = [(M0[0] + J0[0]) / 2, (M0[1] + J0[1]) / 2];
  const DIRJ = (() => { const dx = J0[0] - M0[0], dy = J0[1] - M0[1], d = Math.hypot(dx, dy); return [dx / d, dy / d]; })();   // Korea → Japan
  const LAT = [DIRJ[1], -DIRJ[0]];   // to the right when looking from Korea to Japan
  const HD = Math.atan2(DIRJ[0], DIRJ[1]) / D2R;   // heading of the fleet (°)
  const M1 = [M0[0] + DIRJ[0] * .85, M0[1] + DIRJ[1] * .85];   // Mongolia's spot over the sea in scenes 3–5 (the fleet rises behind her)
  const at = (p, b, l) => [p[0] - DIRJ[0] * b + LAT[0] * l, p[1] - DIRJ[1] * b + LAT[1] * l];   // b = back towards Korea, l = sideways
  const HOOKP = [J0[0] - DIRJ[0] * RB * 2.05, J0[1] - DIRJ[1] * RB * 2.05];   // Mongolia's nose-to-nose spot (frame 0)
  const PSIK = HD + 180;   // camera heading looking from Japan's side towards Korea
  // the wall: along the Hakata bay shore in front of Japan (facing the strait)
  // fix1: a long, slightly curved wall square to the scene-2 camera (psi WPSI), in front of Japan; Japan hovers behind and above it
  const WPSI = 156 * D2R, WCEN = [J0[0] - sin(WPSI) * .3, J0[1] - cos(WPSI) * .3], WDIR = [cos(WPSI), -sin(WPSI)];
  const WALLP = Array.from({ length: 9 }, (_, i) => { const u = (i / 8 - .5) * 1.9, bow = .12 * (u / .95) ** 2;
    return [WCEN[0] + WDIR[0] * u - sin(WPSI) * bow, WCEN[1] + WDIR[1] * u - cos(WPSI) * bow]; });
  const TOWERS = [2, 6];   // wall points with a gate tower

  // ---------- camera keys: [t, pivot[x,y,h], psi, el, d, oy, ox] ----------
  const HM = [J0[0] - DIRJ[0] * RB, J0[1] - DIRJ[1] * RB];   // the contact point of the two foreheads in the hook
  const HOOKC = [[HM[0], HM[1], .2], 52, 34, 1.62, 20, 0];
  const PM = [lerp(M1[0], J0[0], .5), lerp(M1[1], J0[1], .5)];   // the wide shot: the armada and the wall
  // scene 5 low side shot: pivot between the bomb's target on the wall and Mongolia; camera angle off the Japan→Korea line, elevation, screen y of the pivot
  const S5T = [lerp(WALLP[2][0], WALLP[3][0], .5), lerp(WALLP[2][1], WALLP[3][1], .5)], S5M = [M1[0] + DIRJ[0] * .4, M1[1] + DIRJ[1] * .4];
  const S5P = [lerp(S5T[0], S5M[0], .4), lerp(S5T[1], S5M[1], .4)], S5A = -20, S5E = 13, S5Y = 180, S5X = 110;
  const camK = [
    [0, ...HOOKC], [SHOVE, [HM[0], HM[1], .2], 52, 34, 1.6, 20, 0], [SB[1], [HM[0] - DIRJ[0] * .12, HM[1] - DIRJ[1] * .12, .24], 54, 38, 2.1, 60, 0],
    [SB[1] + .34, [J0[0], J0[1], .24], 158, 30, 1.75, 40, 0, 'o'], [JT1, [J0[0], J0[1], .24], 157, 30, 1.7, 40, 0], [WALL1, [J0[0] - sin(WPSI) * .2, J0[1] - cos(WPSI) * .2, .3], 156, 24, 2.55, 120, 0, 'o'],
    [SB[2] - .02, [J0[0] - sin(WPSI) * .2, J0[1] - cos(WPSI) * .2, .3], 156, 24, 2.4, 120, 0],
    [SB[2] + .3, [M1[0], M1[1], .26], PSIK, 34, 1.6, 120, 0, 'o'], [HOLD, [M1[0], M1[1], .26], PSIK, 34, 1.52, 120, 0], [DROP, [M1[0], M1[1], .27], PSIK, 34, 1.55, 130, 0],
    [DROP + .14, [M1[0] - DIRJ[0] * .3, M1[1] - DIRJ[1] * .3, .3], PSIK, 8, 1.3, 260, 0, 'o'], [PULL, [M1[0] - DIRJ[0] * .3, M1[1] - DIRJ[1] * .3, .31], PSIK, 9, 1.36, 260, 0],
    // owner 13.12 (after the draft): scene 5 = a LOW side shot (cut on the beat SB4): the wall with Japan in front, the armada like a wall across the strait
    [SB[4] - .002, [M1[0] - DIRJ[0] * .3, M1[1] - DIRJ[1] * .3, .31], PSIK, 9, 1.42, 260, 0],
    [SB[4], [...S5P, .3], PSIK + S5A, S5E, 1.95, S5Y, S5X, 'lin'], [THROW, [...S5P, .3], PSIK + S5A, S5E, 1.9, S5Y, S5X], [BOOM, [...S5P, .3], PSIK + S5A, S5E, 1.78, S5Y, S5X],
    [VOLLEY + .1, [...S5P, .3], PSIK + S5A, S5E, 1.82, S5Y, S5X], [SB[5] - .002, [...S5P, .3], PSIK + S5A, S5E, 1.88, S5Y, S5X],
    [SB[5], [M1[0] + DIRJ[0] * .3, M1[1] + DIRJ[1] * .3, .4], PSIK, 18, 1.95, 60, 0, 'lin'],   // cut on the beat into the storm
    [SB[5] + .45, [M1[0] + DIRJ[0] * .3, M1[1] + DIRJ[1] * .3, .4], PSIK, 16, 1.75, 60, 0, 'o'], [CARRY0, [M1[0] + DIRJ[0] * .3, M1[1] + DIRJ[1] * .3, .42], PSIK, 16, 1.7, 60, 0],
    [CARRY1, [M1[0] - DIRJ[0] * .58, M1[1] - DIRJ[1] * .58, .45], PSIK, 30, 1.9, 60, 0],
    [SB[6] - .05, [M0[0] + DIRJ[0] * .2, M0[1] + DIRJ[1] * .2, .3], 53, 44, 2.6, 140, 0],
    [SB[6] + .35, [M0[0], M0[1], .24], 52, 40, 1.8, 120, 0, 'o'], [LAUNCH, [M0[0], M0[1], .24], 52, 40, 1.75, 120, 0],
    [END, ...HOOKC]];
  function camAt(T) {
    let k = camK[camK.length - 1];
    for (let i = 1; i < camK.length; i++) if (T <= camK[i][0]) { const a = camK[i - 1], b = camK[i], e = b[7] || 'io', u0 = seg(T, a[0], b[0]), u = e === 'lin' ? u0 : ease[e](u0);
      k = [0, a[1].map((v, j) => lerp(v, b[1][j], u)), lerp(a[2], b[2], u), lerp(a[3], b[3], u), exp(lerp(Math.log(a[4]), Math.log(b[4]), u)), lerp(a[5], b[5], u), lerp(a[6], b[6], u)]; break; }
    const sh = 7 * pulse(T - JT1, .02, .1) + 14 * bump(T, WALL0, WALL1) * (.6 + .4 * sin(T * 50)) + 10 * pulse(T - DROP, .02, .12) + 46 * pulse(T - BOOM, .02, .45) + 6 * pulse(T - VOLLEY, .02, .1)
      + 8 * bump(T, DARK, CARRY1) + 9 * pulse(T - PLOP, .02, .12);
    const jerk = 60 * (pulse(T - DROP, .03, .1));
    return { p: k[1], psi: k[2], el: k[3], d: k[4], oy: k[5] + sh * cos(T * 61) - jerk, ox: k[6] + sh * sin(T * 73), F: 1800 };
  }

  // ---------- geography ----------
  const GEO = window.CMJGEO, RINGS = GEO.rings.map(o => { const p = []; let b = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < o.p.length; i += 2) { p.push([o.p[i], o.p[i + 1], 0]); b = [Math.min(b[0], o.p[i]), Math.min(b[1], o.p[i + 1]), Math.max(b[2], o.p[i]), Math.max(b[3], o.p[i + 1])]; }
    return { k: o.k, p, b }; });
  function landPaths(vb) {
    const out = { yuan: new Path2D(), jp: new Path2D(), oth: new Path2D(), all: new Path2D() };
    for (const r of RINGS) { if (r.b[2] < vb[0] || r.b[0] > vb[2] || r.b[3] < vb[1] || r.b[1] > vb[3]) continue;
      const q = clipCam(r.p); if (!q) continue; MAPSTYLE.ringPath(q, out[r.k]); MAPSTYLE.ringPath(q, out.all); }
    return out; }
  // the view adapter for the shared map style B (d2/map_style.js)
  const VIEW = { P3, plane, get eye() { return CAM.e; } };

  // sea + land: the shared style B (d2/map_style.js); the flags of the lands are painted here
  function drawMap(c, T, ks, st) {
    const dk = st.dark;
    MAPSTYLE.water(c, ks, dk);
    const vb = viewBox(), L = landPaths(vb);
    sea(c, T, ks, vb, st);
    const sp = P3(CAM.e[0] + CAM.f[0] * 3, CAM.e[1] + CAM.f[1] * 3, 0)[2];   // a px-per-unit for line widths
    cloudShadows(c, T, ks, vb, st);   // on the water only (the land covers them)
    MAPSTYLE.land(c, T, ks, L.all, sp, dk, () => paintLands(c, T, ks, vb, L, dk));
    typhoon(c, T, ks, st);   // under the ships and the balls (they stay crisp)
  }
  function paintLands(c, T, ks, vb, L, dk) {
    // Yuan: the Mongolian flag over the mainland (red · blue · red, the soyombo in the hoist band)
    c.save(); c.clip(L.yuan);
    c.fillStyle = mixc('#C8202F', 1 - .5 * dk); c.fillRect(-40, -40, 1160, 2000);
    c.fillStyle = mixc('#0F4C9A', 1 - .5 * dk); poly(c, [[-3.3, -9, 0], [-1.98, -9, 0], [-1.98, 14, 0], [-3.3, 14, 0]]); c.fill();
    plane(c, ks, ...W(125.5, 38.45), 0); soyombo(c, 0, 0, .62, dk);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.restore();
    // Japan: white land, the red sun over Kyushu
    c.save(); c.clip(L.jp);
    c.fillStyle = mixc('#F4F1EA', 1 - .5 * dk); c.fillRect(-40, -40, 1160, 2000);
    plane(c, ks, ...W(130.85, 32.65), 0); c.fillStyle = mixc('#C2102E', 1 - .5 * dk); c.beginPath(); c.arc(0, 0, .78, 0, TAU); c.fill();
    plane(c, ks, ...W(137.6, 36.0), 0); c.beginPath(); c.arc(0, 0, 1.25, 0, TAU); c.fill();
    c.setTransform(ks, 0, 0, ks, 0, 0);
    c.restore();
    c.save(); c.clip(L.oth); c.fillStyle = mixc('#7DB86A', 1 - .5 * dk); c.fillRect(-40, -40, 1160, 2000); c.restore();
  }
  function soyombo(c, x, y, s, dk = 0) {   // the soyombo (yellow): flame, sun, moon, triangles, bars, the yin-yang, side pillars; local y = north → flip
    c.save(); c.translate(x, y); c.scale(s, -s); const Y = mixc('#FFD43A', 1 - .5 * dk); c.fillStyle = Y; c.strokeStyle = Y;
    // flame (3 tongues)
    for (const [dx, h, w] of [[-.09, .16, .055], [0, .22, .07], [.09, .16, .055]]) { c.beginPath(); c.moveTo(dx - w, -.5); c.quadraticCurveTo(dx - w * .6, -.5 - h * .7, dx, -.5 - h); c.quadraticCurveTo(dx + w * .6, -.5 - h * .7, dx + w, -.5); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, -.4, .09, 0, TAU); c.fill();   // sun
    c.beginPath(); c.arc(0, -.26, .11, 0, PI); c.arc(0, -.3, .1, PI, 0, true); c.fill();   // moon
    c.beginPath(); c.moveTo(-.12, -.13); c.lineTo(.12, -.13); c.lineTo(0, -.03); c.closePath(); c.fill();
    c.fillRect(-.12, 0, .24, .04);
    c.beginPath(); c.arc(0, .17, .11, 0, TAU); c.fill();   // yin-yang disc
    c.fillStyle = mixc('#C8202F', 1 - .5 * dk); c.beginPath(); c.arc(0, .17, .11, -PI / 2, PI / 2); c.arc(0, .225, .055, PI / 2, -PI / 2, true); c.arc(0, .115, .055, PI / 2, -PI / 2); c.fill(); c.fillStyle = Y;
    c.fillRect(-.12, .32, .24, .04); c.beginPath(); c.moveTo(-.12, .4); c.lineTo(.12, .4); c.lineTo(0, .5); c.closePath(); c.fill();
    c.fillRect(-.23, -.13, .07, .63); c.fillRect(.16, -.13, .07, .63);
    c.restore();
  }
  const sea = (c, T, ks, vb, st) => MAPSTYLE.sea(c, T, ks, vb, st, VIEW);   // waves + glints: shared style B
  const cloudShadows = (c, T, ks, vb, st) => MAPSTYLE.cloudShadows(c, T, ks, vb, st, VIEW);

  // ---------- the stone wall (Hakata bay) ----------
  const WH = .3, WT = .1, TWH = .46, TWS = .085;   // wall height / thickness; gate-tower height / half-size
  const wallSegs = (() => { const out = []; for (let i = 0; i < WALLP.length - 1; i++) { const a = WALLP[i], b = WALLP[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    out.push({ a, b, L, t: [dx / L, dy / L], n: [-dy / L, dx / L], k: i }); } return out; })();   // n = left normal
  function wallH(T, k) { if (T < WALL0) return 0; const mid = (wallSegs.length - 1) / 2, dl = abs(k - mid) * .07; return WH * ease.o(seg(T, WALL0 + dl, WALL1 - .15 + dl * .5)); }
  function wallGone(T) { return seg(T, PLOP, SB[6] + 1.1); }   // the wall sinks back off-screen in scene 7 (for the loop)
  const JPLIFT = T => .33 * ease.io(seg(T, WALL0 + .2, WALL1)) * (1 - ease.io(wallGone(T)));   // Japan rises behind the wall, towers over it
  const STONES = ['#B9B2A0', '#A9A291', '#C4BDAA', '#9E9786', '#B2AA96', '#ACA592'];
  function stoneFace(c, P0, P1, h0, h1, rows, seed, sh, hz, dmg, front, fo) {   // a face of big ashlar blocks between ground points P0 → P1
    const tx = P1[0] - P0[0], ty = P1[1] - P0[1], L = Math.hypot(tx, ty), rh = (h1 - h0) / rows;
    const corner = (p, h) => [p[0] + front * fo[0], p[1] + front * fo[1], h];
    for (let r = 0; r < rows; r++) { let u = r % 2 ? -.035 : 0, j = 0;
      while (u < L - 1e-4) { const wv = .065 + .05 * hash(seed * 31 + r * 7 + j), ua = Math.max(0, u), ub = Math.min(L, u + wv), z0 = h0 + r * rh, z1 = h0 + (r + 1) * rh;
        const p0 = [P0[0] + tx / L * ua, P0[1] + ty / L * ua], p1 = [P0[0] + tx / L * ub, P0[1] + ty / L * ub];
        const hit = dmg && Math.hypot((p0[0] + p1[0]) / 2 - dmg.x, (p0[1] + p1[1]) / 2 - dmg.y) < dmg.r * (1.3 - r / rows);
        const colr = STONES[Math.floor(hash(seed * 13 + r * 5 + j * 3) * 6)], bulge = .9 + .14 * hash(seed + r * 3 + j * 11);
        const q = poly(c, [corner(p0, z0), corner(p1, z0), corner(p1, z1 - (hit ? rh * .7 : 0)), corner(p0, z1 - (hit ? rh * .5 : 0))]);
        if (q) { const g = c.createLinearGradient(q[3][0], q[3][1], q[0][0], q[0][1]); g.addColorStop(0, mixc(hit ? '#4A403A' : colr, sh * bulge * 1.08, hz)); g.addColorStop(1, mixc(hit ? '#2E2622' : colr, sh * bulge * .8, hz));
          c.fillStyle = g; c.fill(); c.strokeStyle = mixc('#3A352F', sh, hz); c.lineWidth = cl((q[1][0] - q[0][0]) * .05, 1.4, 4); c.stroke();
          c.strokeStyle = 'rgba(255,252,240,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q[3][0] + 2, q[3][1] + 2); c.lineTo(q[2][0] - 2, q[2][1] + 2); c.stroke();
          if (!hit && hash(j * 7 + r * 3 + seed) > .8) { c.strokeStyle = 'rgba(60,50,40,.45)'; c.lineWidth = 1.2; c.beginPath(); const m = [lerp(q[0][0], q[2][0], .4), lerp(q[0][1], q[2][1], .3)]; c.moveTo(m[0], m[1]); c.lineTo(m[0] + 6, m[1] + 8); c.lineTo(m[0] + 3, m[1] + 15); c.stroke(); }
          if (!hit && hash(j * 5 + r * 9 + seed * 2) > .86) { c.fillStyle = 'rgba(80,125,45,.6)'; c.beginPath(); c.ellipse(lerp(q[0][0], q[1][0], .5), lerp(q[0][1], q[1][1], .5) - 2, 7, 3, 0, 0, TAU); c.fill(); } }
        u += wv; j++; } }
  }
  function drawWall(c, T, ks, st, dmg) {
    if (T < WALL0) return;
    const sink = wallGone(T); if (sink >= 1) return;
    const dk = st.dark, hz = st.hz || 0, shd = 1 - .5 * dk;
    const segs = wallSegs.map(s => Object.assign({ z: P3((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, 0)[3] }, s)).sort((p, q) => q.z - p.z);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.lineJoin = 'round';
    // one ground shadow under the whole wall
    c.fillStyle = 'rgba(10,20,30,.3)';
    for (const s of segs) { const fo = [s.n[0] * WT * .5, s.n[1] * WT * .5], H = wallH(T, s.k) * (1 - sink); if (H < .002 || s.z < .7) continue;
      poly(c, [[s.a[0] - fo[0], s.a[1] - fo[1], 0], [s.b[0] - fo[0], s.b[1] - fo[1], 0], [s.b[0] - fo[0] * 4 + .05, s.b[1] - fo[1] * 4 - .04, 0], [s.a[0] - fo[0] * 4 + .05, s.a[1] - fo[1] * 4 - .04, 0]]); c.fill(); }
    for (const s of segs) {
      const H = wallH(T, s.k) * (1 - sink); if (H < .002 || s.z < .7) continue;
      const fo = [s.n[0] * WT * .5, s.n[1] * WT * .5], A = s.a, Bp = s.b;
      const corner = (p, side, h) => [p[0] + side * fo[0], p[1] + side * fo[1], h];
      const front = toCam(...corner(A, 1, 0))[2] < toCam(...corner(A, -1, 0))[2] ? 1 : -1;
      // the big face (6 courses of ashlar) + a darker plinth course
      stoneFace(c, A, Bp, 0, H, 6, s.k + 1, shd * (front > 0 ? 1 : .82), hz, dmg, front, fo);
      // top: walkway
      c.fillStyle = mixc('#D2CBB8', shd, hz); poly(c, [corner(A, -1, H), corner(Bp, -1, H), corner(Bp, 1, H), corner(A, 1, H)]); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      // merlons (crenellation) on the outer edge
      const nm = Math.max(2, Math.round(s.L / .075));
      for (let m = 0; m < nm; m++) { const u0 = (m + .2) / nm * s.L, u1 = (m + .62) / nm * s.L, hm = .05;
        const p0 = [A[0] + s.t[0] * u0, A[1] + s.t[1] * u0], p1 = [A[0] + s.t[0] * u1, A[1] + s.t[1] * u1], ins = [front * fo[0] * .45, front * fo[1] * .45];
        c.fillStyle = mixc('#BDB6A3', shd * .95, hz); poly(c, [corner(p0, front, H), corner(p1, front, H), corner(p1, front, H + hm), corner(p0, front, H + hm)]); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
        c.fillStyle = mixc('#E2DCCB', shd, hz); poly(c, [corner(p0, front, H + hm), corner(p1, front, H + hm), [p1[0] + ins[0], p1[1] + ins[1], H + hm], [p0[0] + ins[0], p0[1] + ins[1], H + hm]]); c.fill(); c.stroke(); }
      // a hanging war banner (white cloth, red sun, black top bar) on the outer face, swaying
      if (s.k % 2 === 0 && H > WH * .6) { const um = s.L * .5, w = .085, top = H - .015, bot = H * .3, sw = .008 * sin(T * 3 + s.k);
        const P = (uu, z, k) => { const base = [A[0] + s.t[0] * uu, A[1] + s.t[1] * uu]; const off = front * (WT * .5 + .006 + k * .01); return [base[0] + s.n[0] * off + s.t[0] * sw * k * 3, base[1] + s.n[1] * off + s.t[1] * sw * k * 3, z]; };
        const pts = []; const NB = 6; for (let i = 0; i <= NB; i++) pts.push(P(um - w / 2 + w * i / NB, top, 0));
        for (let i = NB; i >= 0; i--) { const v = i / NB; pts.push(P(um - w / 2 + w * v, bot + (i % 2 ? .0 : .012) - .01 * sin(PI * v), 1)); }
        const q = poly(c, pts); if (q) { c.fillStyle = mixc('#F6F2E8', shd, hz); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
          const sc = P3(...P(um, lerp(top, bot, .5), .5)); c.fillStyle = mixc('#C8102E', shd, hz); c.beginPath(); c.arc(sc[0], sc[1], sc[2] * .028, 0, TAU); c.fill();
          const t0 = P3(...P(um - w / 2 - .01, top + .004, 0)), t1 = P3(...P(um + w / 2 + .01, top + .004, 0)); c.strokeStyle = '#1A1410'; c.lineWidth = cl(sc[2] * .009, 2, 8); c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(t1[0], t1[1]); c.stroke(); } }
    }
    // gate towers: a stone block taller than the wall + a dark tiled roof with upturned eaves
    const tw = TOWERS.map(i => ({ p: WALLP[i], i, z: toCam(WALLP[i][0], WALLP[i][1], 0)[2] })).sort((a, b) => b.z - a.z);
    for (const o of tw) { const H = wallH(T, Math.min(o.i, wallSegs.length - 1)) / WH * TWH * (1 - sink); if (H < .01 || o.z < 1.3) continue;
      const sg = wallSegs[Math.min(o.i, wallSegs.length - 1)], tA = [sg.t[0] * TWS, sg.t[1] * TWS], nA = [sg.n[0] * TWS, sg.n[1] * TWS], p = o.p;
      const C = [[p[0] - tA[0] - nA[0], p[1] - tA[1] - nA[1]], [p[0] + tA[0] - nA[0], p[1] + tA[1] - nA[1]], [p[0] + tA[0] + nA[0], p[1] + tA[1] + nA[1]], [p[0] - tA[0] + nA[0], p[1] - tA[1] + nA[1]]];
      for (let e = 0; e < 4; e++) { const a = C[e], b = C[(e + 1) % 4], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], out = [mid[0] - p[0], mid[1] - p[1]];
        if (toCam(mid[0] + out[0] * .1, mid[1] + out[1] * .1, .1)[2] > toCam(mid[0], mid[1], .1)[2]) continue;
        stoneFace(c, a, b, 0, H, 8, o.i * 7 + e, shd * (e % 2 ? .85 : 1), hz, null, 0, [0, 0]); }
      // gate opening on the face towards the strait + a gold crest
      const gate = [p[0] + nA[0] * 1.02, p[1] + nA[1] * 1.02], gw = [sg.t[0] * TWS * .5, sg.t[1] * TWS * .5];
      if (toCam(gate[0] + nA[0], gate[1] + nA[1], .1)[2] < toCam(gate[0], gate[1], .1)[2]) { c.fillStyle = mixc('#1C1612', shd, hz);
        const gp = []; for (let i = 0; i <= 8; i++) { const a = PI * i / 8; gp.push([gate[0] - gw[0] * cos(a), gate[1] - gw[1] * cos(a), H * .32 + H * .12 * sin(a)]); } gp.push([gate[0] + gw[0], gate[1] + gw[1], 0], [gate[0] - gw[0], gate[1] - gw[1], 0]);
        poly(c, gp); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); const cr = P3(gate[0], gate[1], H * .72); c.fillStyle = '#E9B93A'; c.beginPath(); c.arc(cr[0], cr[1], cr[2] * .02, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
      const ov = 1.45, RT = H + .02, RP = H + .16, rc = C.map(q => [p[0] + (q[0] - p[0]) * ov, p[1] + (q[1] - p[1]) * ov]);
      const faces = rc.map((a, e) => { const b = rc[(e + 1) % 4]; return { pts: [[a[0], a[1], RT - .02], [b[0], b[1], RT - .02], [p[0], p[1], RP]], z: toCam((a[0] + b[0] + p[0]) / 3, (a[1] + b[1] + p[1]) / 3, RT)[2], e }; }).sort((a, b) => b.z - a.z);
      for (const fc of faces) { c.fillStyle = mixc(fc.e % 2 ? '#2E2C33' : '#3F3C46', shd, hz); if (poly(c, fc.pts)) { c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); } }
      for (const q of rc) { const a = P3(q[0], q[1], RT - .02), b = P3(p[0] + (q[0] - p[0]) * 1.2, p[1] + (q[1] - p[1]) * 1.2, RT + .03); c.strokeStyle = '#E9B93A'; c.lineWidth = cl(a[2] * .006, 2, 6); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      const tp = P3(p[0], p[1], RP), tq = P3(p[0], p[1], RP + .06); c.strokeStyle = '#E9B93A'; c.lineWidth = cl(tp[2] * .008, 2, 7); c.beginPath(); c.moveTo(tp[0], tp[1]); c.lineTo(tq[0], tq[1]); c.stroke(); }
    // dust while rising
    const du = seg(T, WALL0, WALL1 + .3); if (du > 0 && du < 1) for (let i = 0; i < 40; i++) { const sg = wallSegs[i % wallSegs.length], u = hash(i * 3.1), p = [lerp(sg.a[0], sg.b[0], u) + sg.n[0] * .07, lerp(sg.a[1], sg.b[1], u) + sg.n[1] * .07];
      const k = ease.o(du), q = P3(p[0] + sg.n[0] * .1 * k * hash(i), p[1] + sg.n[1] * .1 * k * hash(i), .02 + .08 * k * hash(i * 2)); c.setTransform(ks, 0, 0, ks, 0, 0);
      const s = q[2] * (.035 + .04 * k) * (.6 + hash(i * 5)); c.fillStyle = `rgba(200,180,150,${.55 * (1 - du)})`; c.beginPath(); c.arc(q[0], q[1], s, 0, TAU); c.fill(); }
  }
  // archers + nobori on the wall (from ARCH): none in the middle stretch, so Japan's face behind the wall stays clear
  function wallCrew(T) {
    const out = []; if (T < ARCH) return out; const sink = wallGone(T); if (sink >= 1) return out;
    let n = 0;
    for (const s of wallSegs) { const cnt = Math.max(1, Math.round(s.L / .09));
      for (let i = 0; i < cnt; i++) { const u = (i + .5) / cnt * s.L, p = [s.a[0] + s.t[0] * u - s.n[0] * .01, s.a[1] + s.t[1] * u - s.n[1] * .01];
        const along = Math.abs((p[0] - WCEN[0]) * WDIR[0] + (p[1] - WCEN[1]) * WDIR[1]); if (along < .36) continue;
        if (TOWERS.some(ti => Math.hypot(p[0] - WALLP[ti][0], p[1] - WALLP[ti][1]) < TWS * 1.6)) continue;
        const pop = ease.back(cl(seg(T, ARCH + n * .025, ARCH + .3 + n * .025))); out.push({ kind: n % 3 === 1 ? 'nobori' : 'archer', x: p[0], y: p[1], h: wallH(T, s.k) * (1 - sink), pop, n, s }); n++; } }
    return out;
  }
  function drawArcher(c, T, ks, a, st) {
    if (a.pop <= .01) return;
    const R = .06 * a.pop, p = P3(a.x, a.y, a.h + R), r = R * p[2]; c.setTransform(ks, 0, 0, ks, 0, 0);
    const draw = T > VOLLEY - .5 && T < VOLLEY ? seg(T, VOLLEY - .5, VOLLEY - .05) : T >= VOLLEY && T < VOLLEY + .15 ? 0 : seg(T, ARCH + .3, ARCH + .8);
    c.save(); c.translate(p[0], p[1]); const lean = .08 * sin(T * 3 + a.n);
    c.rotate(lean);
    // long bow (yumi): asymmetric, the grip below the middle; held to the left (towards the strait)
    const bx = -r * 1.15, top = -r * 2.4, bot = r * 1.3;
    c.strokeStyle = '#2A1A10'; c.lineWidth = r * .22; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + r * .2, top); c.quadraticCurveTo(bx - r * .55, (top + bot) / 2, bx + r * .2, bot); c.stroke();
    c.strokeStyle = '#C0392B'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(bx - r * .32, -r * .3); c.lineTo(bx - r * .32, r * .1); c.stroke();
    const nock = bx + r * .2 + r * 1.1 * draw;
    c.strokeStyle = 'rgba(240,235,220,.9)'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(bx + r * .2, top); c.lineTo(nock, -r * .1); c.lineTo(bx + r * .2, bot); c.stroke();
    if (draw > .05) { c.strokeStyle = '#6B4A2A'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(nock, -r * .1); c.lineTo(bx - r * .9, -r * .1); c.stroke(); c.fillStyle = '#DDD'; c.beginPath(); c.moveTo(bx - r * 1.05, -r * .1); c.lineTo(bx - r * .85, -r * .2); c.lineTo(bx - r * .85, 0); c.fill(); }
    miniBall(c, r, 'JP', T + a.n, { helm: 'kabuto', look: -.6 });
    c.restore();
  }
  function drawNobori(c, T, ks, a, st) {
    if (a.pop <= .01) return; const H0 = a.h, poleH = .3 * a.pop;
    const s = a.s, base = [a.x - s.n[0] * .015, a.y - s.n[1] * .015];
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const p0 = P3(base[0], base[1], H0), p1 = P3(base[0], base[1], H0 + poleH);
    c.strokeStyle = '#2B1C12'; c.lineWidth = cl(p0[2] * .008, 1.5, 7); c.lineCap = 'round'; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
    // the banner: hangs from a cross bar along the wall, flutters (points offset along the normal)
    const N = 8, w = .07, hb = .19 * a.pop, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, fl = .012 * sin(T * 7 + u * 5 + a.n) * u; pts.push([base[0] + s.t[0] * w * u + s.n[0] * fl, base[1] + s.t[1] * w * u + s.n[1] * fl, H0 + poleH - .005]); }
    for (let i = N; i >= 0; i--) { const u = i / N, fl = .014 * sin(T * 7 + u * 5 + a.n + .6) * u; pts.push([base[0] + s.t[0] * w * u + s.n[0] * fl, base[1] + s.t[1] * w * u + s.n[1] * fl, H0 + poleH - hb]); }
    c.fillStyle = mixc('#F5F1E6', 1 - .5 * st.dark); const q = poly(c, pts); if (!q) return; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
    // a black stripe at the pole side + the red sun
    c.save(); c.clip(); c.fillStyle = '#1A1A1A'; const qa = P3(base[0] + s.t[0] * w * .16, base[1] + s.t[1] * w * .16, H0 + poleH);
    c.lineWidth = cl(p0[2] * .009, 2, 9); c.strokeStyle = '#151515'; const qb = P3(base[0] + s.t[0] * w * .16, base[1] + s.t[1] * w * .16, H0 + poleH - hb); c.beginPath(); c.moveTo(qa[0], qa[1]); c.lineTo(qb[0], qb[1]); c.stroke();
    const sc = P3(base[0] + s.t[0] * w * .58, base[1] + s.t[1] * w * .58, H0 + poleH - hb * .35); c.fillStyle = '#C2102E'; c.beginPath(); c.arc(sc[0], sc[1], sc[2] * .016, 0, TAU); c.fill(); c.restore();
  }
  // a small countryball sprite (no stop-list face log): JP archers / MN deck warriors
  function miniBall(c, r, id, t, o = {}) {
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.save(); c.clip();
    if (id === 'JP') { c.fillStyle = '#F7F4EC'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#C2102E'; c.beginPath(); c.arc(0, 0, r * .6, 0, TAU); c.fill(); }
    else { c.fillStyle = '#C8202F'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#0F4C9A'; c.fillRect(-r / 3, -r, 2 * r / 3, 2 * r); c.fillStyle = '#FFD43A'; c.fillRect(-r * .75, -r * .35, r * .14, r * .7); }
    const g = c.createRadialGradient(-r * .4, -r * .4, r * .1, 0, 0, r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(20,0,30,.4)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore(); c.lineWidth = Math.max(1, r * .1); c.strokeStyle = INK; c.stroke();
    const lk = o.look || 0, bl = blink(t, r) ? .2 : 1;
    if (r > 3) for (const s of [-1, 1]) { c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(s * r * .33 + lk * r * .1, -r * .12, r * .17, r * .23 * bl, 0, 0, TAU); c.fill(); c.lineWidth = Math.max(.8, r * .05); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(s * r * .33 + lk * r * .17, -r * .1, r * .07, 0, TAU); c.fill(); }
    if (o.helm === 'kabuto') { c.fillStyle = '#1D1B22'; c.beginPath(); c.arc(0, -r * .35, r * .82, PI * 1.05, PI * 1.95); c.closePath(); c.fill(); c.lineWidth = Math.max(1, r * .08); c.stroke();
      c.strokeStyle = '#E9B93A'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(-r * .1, -r * .95); c.lineTo(-r * .45, -r * 1.55); c.moveTo(r * .1, -r * .95); c.lineTo(r * .45, -r * 1.55); c.stroke(); }
    if (o.helm === 'spike') { c.fillStyle = '#5C5F66'; c.beginPath(); c.moveTo(-r * .78, -r * .5); c.quadraticCurveTo(0, -r * 1.25, r * .78, -r * .5); c.closePath(); c.fill(); c.lineWidth = Math.max(1, r * .08); c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#7A5230'; c.fillRect(-r * .85, -r * .58, r * 1.7, r * .16); c.strokeStyle = '#C0392B'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(0, -r * 1.05); c.quadraticCurveTo(r * .2, -r * 1.5, r * .5 + r * .1 * sin(t * 6), -r * 1.55); c.stroke(); }
    c.restore();
  }

  // ---------- junks ----------
  // ship: { x, y, hd (°), s (length), sail (colour), wear, masts, rise0, cap0, seed }
  // warm sail palette: rust, ochre, cream, dark red; the main sail is cream with Mongolia's blue band + the soyombo
  const SAILC = { rust: '#B8562C', ochre: '#D59A3A', cream: '#EBDDB6', dred: '#9C2B24' };
  const FLEET = (() => {
    const out = [], R = [
      // hero ships (scene 4): a wedge behind Mongolia, symmetric, rising on the big beats; bows towards Japan, turned in a little
      [.5, -.5, 1.3, ['ochre', 'cream', 'rust'], RISE[0]], [.5, .5, 1.3, ['ochre', 'cream', 'rust'], RISE[1]], [1.0, 0, 1.65, ['dred', 'cream', 'dred'], RISE[2]],
      [1.15, -1.15, 1.35, ['rust', 'cream', 'ochre'], RISE[3]], [1.15, 1.15, 1.35, ['rust', 'cream', 'ochre'], RISE[3] + .08]];
    R.forEach(([b, l, sz, sc, r0], i) => { const [x, y] = at(M1, b, l); out.push({ x, y, sg: l > 0 ? -1 : 1, hd: HD - Math.sign(l) * 9, s: sz, sails: sc.map(k => SAILC[k]), sail: SAILC[sc[0]], wear: hash(i * 3.3) * .5, masts: 3, rise0: r0, seed: i + 1, hero: true }); });
    // the rest of the armada: symmetric rows further back and out to the flanks (rise after the heroes, in the haze)
    const FAR = [[.45, 2.25], [1.0, 2.75], [1.55, .78], [1.75, 2.0], [2.0, 3.1], [2.15, 1.3], [2.3, 0], [2.5, 2.4]], pal = ['rust', 'ochre', 'dred', 'ochre', 'rust', 'dred', 'ochre', 'rust'];
    let k = 0;
    for (const [b, l] of FAR) for (const sd of l ? [-1, 1] : [1]) { const [x, y] = at(M1, b, sd * l), i = k++;
      out.push({ x, y, sg: sd > 0 ? -1 : 1, hd: HD - sd * 6 + (hash(i * 2.1) - .5) * 6, s: 1.05 + .2 * hash(i * 4.4), sails: [SAILC[pal[i % 8]], SAILC.cream, SAILC[pal[(i + 3) % 8]]], sail: SAILC[pal[i % 8]], wear: hash(i * 6.6) * .6, masts: 2 + (i % 2), rise0: B(18.4) + (b - .4) * .4 + hash(i * 3.9) * .3, seed: 10 + i, hero: false }); }
    return out;
  })();
  // fleet advance (scene 5): the whole fleet moves towards Japan
  const fleetAdv = T => .4 * ease.io(seg(T, ADV, SB[5] + .5));
  function capsizeK(sh, T) { if (sh.hero) { const t0 = CAPS[sh.seed - 1]; return seg(T, t0, t0 + .95); } return seg(T, DARK + .1 + hash(sh.seed) * .5, DARK + .9 + hash(sh.seed) * .5); }   // the far ones go down first, in the dark
  function shipState(sh, T) {
    const rise = ease.o(seg(T, sh.rise0, sh.rise0 + 1.3)); if (rise <= 0) return null;
    const cap = capsizeK(sh, T), adv = fleetAdv(T);
    if (T > SB[6] + .05) return null;   // wrecks gone with the storm (scene 7 opens on a clean coast)
    if (!sh.hero && T > DARK + 1.6) return null;   // the far ones are swallowed by the storm
    return { x: sh.x + DIRJ[0] * adv, y: sh.y + DIRJ[1] * adv, rise, cap, tear: seg(T, DARK + .2 + hash(sh.seed) * .6, DARK + 1.4 + hash(sh.seed) * .6) };
  }
  function drawShip(c, T, ks, sh, st) {
    const S = shipState(sh, T); if (!S) return;
    const L = sh.s, hd = (sh.hd + 10 * S.cap * sin(T * 3)) * D2R, fw = [sin(hd), cos(hd)], rt = [cos(hd), -sin(hd)];
    const roll = (.04 * sin(T * 1.7 + sh.seed) + 1.95 * ease.io(S.cap) * (sh.seed % 2 ? 1 : -1)) + .25 * st.rough * sin(T * 2.3 + sh.seed);
    const pitch = .03 * sin(T * 1.3 + sh.seed * 2) + .12 * st.rough * sin(T * 1.9 + sh.seed);
    const sink = (1 - S.rise) * L * .9 + ease.i(S.cap) * L * .35, bob = .006 * L * sin(T * 2.2 + sh.seed);
    const cr = cos(roll), sr = sin(roll);
    const WP = (u, v, h) => { u *= L; v *= L; h *= L; let v2 = v * cr - h * sr, h2 = v * sr + h * cr; h2 += u * sin(pitch) - sink + bob;
      return [S.x + fw[0] * u + rt[0] * v2, S.y + fw[1] * u + rt[1] * v2, Math.max(0, h2)]; };
    const cz = toCam(S.x, S.y, 0)[2]; const hz = cl((cz - 3.2) / 6.5) * .85 + st.dark * .1, dk = st.dark;
    const lod = P3(S.x, S.y, 0)[2] * L;   // px per ship length
    const col = (h, sh2 = 1) => mixc(h, sh2 * (1 - .45 * dk), hz);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
    const lw = k => cl(k * lod, .6, 6);
    // shadow + wake on the water
    if (S.cap < .7) { c.fillStyle = `rgba(5,25,55,${.3 * (1 - S.cap)})`; poly(c, [WP(.55, -.2, -9), WP(.55, .3, -9), WP(-.6, .32, -9), WP(-.6, -.18, -9)].map(p => [p[0] + .02, p[1] - .03, 0])); c.fill();
      const wk = .5 + .5 * sin(T * 4 + sh.seed); c.strokeStyle = `rgba(240,252,255,${.75 * S.rise * (1 - S.cap)})`; c.lineWidth = lw(.012);
      for (const sd of [-1, 1]) { c.beginPath(); const a = WP(.52, 0, -9), b = WP(.1, sd * .3, -9), d = WP(-.6, sd * .5, -9); const qa = P3(a[0], a[1], 0), qb = P3(b[0], b[1], 0), qd = P3(d[0], d[1], 0); c.moveTo(qa[0], qa[1]); c.quadraticCurveTo(qb[0], qb[1], qd[0], qd[1]); c.stroke(); }
      for (let i = 0; i < 6; i++) { const u = .5 - i * .2, p = WP(u, (i % 2 ? 1 : -1) * (.17 + .03 * wk), -9), q = P3(p[0], p[1], 0); c.fillStyle = `rgba(255,255,255,${.6 * S.rise * (1 - S.cap)})`; c.beginPath(); c.ellipse(q[0], q[1], lw(.05) * (1 - i * .1), lw(.02), 0, 0, TAU); c.fill(); } }
    // splash when bursting out of the sea
    const sp = seg(T, sh.rise0, sh.rise0 + 1.0); if (sp > 0 && sp < 1) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, rr = .25 + .45 * ease.o(sp), p = [S.x + cos(a) * rr * L * .7, S.y + sin(a) * rr * L * .5],
      h = L * .35 * sin(PI * cl(sp * 1.3 + hash(i) * .2)) * (.5 + hash(i * 3)), q = P3(p[0], p[1], Math.max(0, h)); c.fillStyle = `rgba(235,250,255,${.85 * (1 - sp)})`; c.beginPath(); c.arc(q[0], q[1], lw(.035) * (1 + hash(i * 7)), 0, TAU); c.fill(); }
    // hull geometry: deck-edge half-beam hw, sheer (rail) height hs, deck height dh; flared sides (waterline beam .8·hw)
    const N = lod > 260 ? 14 : 8, U = Array.from({ length: N + 1 }, (_, i) => -.5 + i / N);
    const hw = u => { const k = Math.abs(u) / .5; return .165 * (1 - (u > 0 ? .5 : .32) * Math.pow(k, 2.4)); };
    const hs = u => .1 + .075 * Math.pow(Math.max(0, u / .5), 2) + .2 * Math.pow(Math.max(0, -u / .5), 2.2);
    const dh = u => .075 + .03 * Math.pow(Math.max(0, u / .5), 2) + .05 * Math.pow(Math.max(0, -u / .5), 2);
    const SIDE = (u, sd, f) => WP(u, sd * hw(u) * (.8 + .2 * Math.min(1, f * 1.4)), hs(u) * f);   // f: 0 = waterline … 1 = rail
    const strakes = lod > 260 ? 6 : lod > 90 ? 3 : 1;
    const woods = ['#6E3F1E', '#5C3318', '#7A4723', '#522D14', '#734221', '#653A1C'];
    const wa = pts => { const q = clipCam(pts); if (!q) return null; let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; } return [q, a]; };
    const fillQ = (q, fs, ss, w) => { c.beginPath(); q.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fs; c.fill(); if (ss) { c.strokeStyle = ss; c.lineWidth = w; c.stroke(); } };
    const nearSd = toCam(...WP(0, .4, .05))[2] < toCam(...WP(0, -.4, .05))[2] ? 1 : -1;   // the side facing the camera
    // 1) far side: the inner face of the bulwark (deck → rail)
    for (let i = 0; i < N; i++) { const u0 = U[i], u1 = U[i + 1], sd = -nearSd;
      const r = wa([WP(u0, sd * hw(u0) * .96, dh(u0)), WP(u1, sd * hw(u1) * .96, dh(u1)), WP(u1, sd * hw(u1) * .96, hs(u1)), WP(u0, sd * hw(u0) * .96, hs(u0))]); if (!r) continue;
      fillQ(r[0], col('#4A2A14', .9), col('#24140A'), lw(.003)); }
    // 2) the deck: planks along, a hatch
    { const pts = []; for (let i = 0; i <= N; i++) pts.push(WP(U[i], -hw(U[i]) * .96, dh(U[i]))); for (let i = N; i >= 0; i--) pts.push(WP(U[i], hw(U[i]) * .96, dh(U[i])));
      const q = poly(c, pts); if (q) { c.fillStyle = col('#B08250', .95); c.fill(); c.strokeStyle = col('#2C190C'); c.lineWidth = lw(.004); c.stroke();
        if (lod > 160) { c.save(); c.clip(); c.strokeStyle = col('#7E5530'); c.lineWidth = lw(.002); for (let k = -4; k <= 4; k++) { c.beginPath(); for (let i = 0; i <= N; i++) { const p = P3(...WP(U[i], k * .032, dh(U[i]))); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }
          if (poly(c, [WP(.12, -.05, dh(.12)), WP(.22, -.05, dh(.22)), WP(.22, .05, dh(.22)), WP(.12, .05, dh(.12))])) { c.fillStyle = col('#5A3A1E'); c.fill(); c.strokeStyle = col('#2C190C'); c.lineWidth = lw(.003); c.stroke(); }
          c.restore(); } } }
    // 2b) the army on board, shown by things: a forest of spears with pennants (their foot hidden by the near bulwark)
    if (lod > 70 && S.cap < .6 && S.rise > .55) { const ns = sh.hero ? 18 : 9, PC = ['#C8202F', '#0F4C9A', '#FFD43A'];
      for (let i = 0; i < ns; i++) { const u = .3 - i * (.6 / ns) + .01 * hash(i + sh.seed), v = ((i % 3) - 1) * .055 + (hash(i * 3 + sh.seed) - .5) * .03, sw = .012 * sin(T * 2.2 + i);
        const a = P3(...WP(u, v, dh(u) + .01)), b = P3(...WP(u - .035 + sw, v, hs(u) + .3 + .05 * hash(i * 7 + sh.seed)));
        c.strokeStyle = col('#3A2612'); c.lineWidth = lw(.0065); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        const dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, hl = lw(.03);
        c.fillStyle = col('#D8DDE4', 1.1); c.beginPath(); c.moveTo(b[0] + ux * hl, b[1] + uy * hl); c.lineTo(b[0] - uy * hl * .3, b[1] + ux * hl * .3); c.lineTo(b[0] + uy * hl * .3, b[1] - ux * hl * .3); c.closePath(); c.fill();
        if (i % 2 === 0 && lod > 120) { const pl = lw(.07), fl = sin(T * 8 + i) * .25, px = b[0] - ux * hl * .4, py = b[1] - uy * hl * .4, nx = -uy, ny = ux, sd2 = -1;
          c.fillStyle = col(PC[(i / 2 + sh.seed) % 3 | 0], 1.05); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + sd2 * nx * pl * .6 - ux * pl * fl, py + sd2 * ny * pl * .6 - uy * pl * fl, px + sd2 * nx * pl - ux * pl * .25, py + sd2 * ny * pl - uy * pl * .25); c.lineTo(px - ux * pl * .35, py - uy * pl * .35); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = lw(.0025); c.stroke(); } } }
    // 3) outer hull: strakes on the visible side (waterline band dark, the rail strake red with gold studs)
    for (const sd of [-1, 1]) {
      for (let i = 0; i < N; i++) { const u0 = U[i], u1 = U[i + 1];
        for (let k = 0; k < strakes; k++) { const f0 = k / strakes, f1 = (k + 1) / strakes;
          const r = wa([SIDE(u0, sd, f0), SIDE(u1, sd, f0), SIDE(u1, sd, f1), SIDE(u0, sd, f1)]); if (!r || r[1] * sd > 0) continue;
          const q = r[0], top = k === strakes - 1, wl = k === 0;
          const base = top && strakes > 2 ? '#A3261E' : wl && strakes > 2 ? '#2E1C12' : woods[(k * 3 + i * (1 + sh.seed % 3)) % 6];
          fillQ(q, col(base, (.78 + .22 * f1) * (.92 + .1 * hash(i * 3 + k + sh.seed))), col('#24140A'), lw(.003));
          if (top && strakes > 2 && lod > 200) { const m = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4]; c.fillStyle = col('#E9B93A'); c.beginPath(); c.arc(m[0], m[1], lw(.009), 0, TAU); c.fill(); c.strokeStyle = col('#5A1A10'); c.lineWidth = lw(.002); c.stroke(); }
          if (sh.wear > .35 && lod > 200 && hash(i * 9 + k * 5 + sh.seed) > .72) { c.fillStyle = 'rgba(30,20,8,.3)'; fillQ(q, 'rgba(30,20,8,.3)'); }
          if (lod > 260 && !top && !wl) { c.strokeStyle = 'rgba(255,220,170,.2)'; c.lineWidth = lw(.002); c.beginPath(); c.moveTo(q[3][0], q[3][1] + 1); c.lineTo(q[2][0], q[2][1] + 1); c.stroke(); } } }
      if (sd !== nearSd) continue;
      // wales: two heavy dark beams along the side
      for (const f of [.42, .7]) { c.beginPath(); for (let i2 = 0; i2 <= N; i2++) { const p = P3(...SIDE(U[i2], sd * 1.02, f)); i2 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
        c.strokeStyle = col('#24140A'); c.lineWidth = lw(.014); c.stroke(); c.strokeStyle = col('#7A4723'); c.lineWidth = lw(.005); c.stroke(); }
      // gold rail line + a gold zigzag on the red top strake
      if (lod > 110) { c.strokeStyle = col('#F2C14E', 1.1); c.lineWidth = lw(.007); c.beginPath(); for (let i2 = 0; i2 <= N; i2++) { const p = P3(...SIDE(U[i2], sd * 1.015, .985)); i2 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
        const f0 = 1 - .9 / strakes, f1 = 1 - .2 / strakes; c.lineWidth = lw(.0045); c.beginPath(); const NZ = 26; for (let i2 = 0; i2 <= NZ; i2++) { const u = -.42 + .8 * i2 / NZ, p = P3(...SIDE(u, sd * 1.015, i2 % 2 ? f1 : f0)); i2 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }
      // the bow eye (oculus): big, bright, red-rimmed
      if (lod > 110) { const e = P3(...SIDE(.38, sd * 1.03, .5)), er = lw(.05); c.fillStyle = col('#D42335', 1.1); c.beginPath(); c.ellipse(e[0], e[1], er * 1.25, er * .85, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = lw(.004); c.stroke();
        c.fillStyle = '#FFFDF5'; c.beginPath(); c.ellipse(e[0], e[1], er, er * .66, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc(e[0] + er * .15, e[1], er * .4, 0, TAU); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(e[0], e[1] - er * .14, er * .14, 0, TAU); c.fill(); }
      // oars
      if (lod > 120 && S.cap < .2) { c.strokeStyle = col('#3E2612'); c.lineWidth = lw(.007);
        for (let o = 0; o < 6; o++) { const u = .28 - o * .1, sw = .06 * sin(T * 3.4 + o * .5), a = P3(...SIDE(u, sd, .5)), b = P3(...WP(u + sw, sd * (hw(u) + .2), -.2)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
      // round shields along the rail in Mongolia's colours (red, blue band, yellow boss, gold rim)
      if (lod > 110 && S.cap < .6 && S.rise > .45) for (let i2 = 0; i2 < 9; i2++) { const u = .33 - i2 * .078, p = SIDE(u, sd * 1.04, .8), p2 = SIDE(u + .01, sd * 1.04, .8), dx = p2[0] - p[0], dy = p2[1] - p[1], dl = Math.hypot(dx, dy) || 1;
        vplane(c, ks, p[0], p[1], p[2], dx / dl, dy / dl); const rr = .03 * L;
        c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.fillStyle = col('#C8202F', 1.05); c.fill(); c.save(); c.clip(); c.fillStyle = col('#0F4C9A', 1.05); c.fillRect(-rr * .34, -rr, rr * .68, rr * 2); c.restore();
        c.lineWidth = rr * .16; c.strokeStyle = col('#E9B93A', 1.1); c.stroke(); c.lineWidth = rr * .05; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, rr * 1.08, 0, TAU); c.stroke();
        c.fillStyle = col('#FFD43A', 1.1); c.beginPath(); c.arc(0, 0, rr * .26, 0, TAU); c.fill(); c.stroke(); c.setTransform(ks, 0, 0, ks, 0, 0); }
      // foam hugging the waterline
      if (S.rise > .9 && S.cap < .3) { c.strokeStyle = `rgba(245,252,255,${.8 - hz})`; c.lineWidth = lw(.012); c.beginPath(); for (let i2 = 0; i2 <= N; i2++) { const p = P3(...SIDE(U[i2], sd * 1.05, 0)); i2 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }
    }
    // 4) stern + bow transoms
    for (const [ue, dir] of [[-.5, -1], [.5, 1]]) {
      const top = hs(ue), w = hw(ue), face = [SIDE(ue, -1, 0), SIDE(ue, 1, 0), SIDE(ue, 1, 1), WP(ue, 0, top + (dir < 0 ? .035 : .015)), SIDE(ue, -1, 1)];
      const nrm = toCam(...WP(ue + dir * .05, 0, top * .5))[2] < toCam(...WP(ue, 0, top * .5))[2]; if (!nrm) continue;
      if (!poly(c, face)) continue; c.fillStyle = col(dir < 0 ? '#8E2018' : '#4E2C14'); c.fill(); c.strokeStyle = col('#24140A'); c.lineWidth = lw(.005); c.stroke();
      if (dir < 0 && lod > 160) { const m = P3(...WP(ue, 0, top * .6)); c.fillStyle = col('#E9B93A'); c.beginPath(); c.arc(m[0], m[1], lw(.04), 0, TAU); c.fill(); c.fillStyle = col('#8E2018'); c.beginPath(); c.arc(m[0], m[1], lw(.024), 0, TAU); c.fill(); c.fillStyle = col('#E9B93A'); FRA.star(c, m[0], m[1], lw(.016)); c.fill(); }
      if (dir > 0 && lod > 160) for (const s of [-1, 1]) { const m = P3(...WP(ue, s * w * .45, top * .7)); c.fillStyle = col('#E9B93A'); c.beginPath(); c.arc(m[0], m[1], lw(.012), 0, TAU); c.fill(); } }
    // 5) the stern castle (deck house with an upturned roof) + lanterns
    { const u0 = -.47, u1 = -.27, w = .11, h0 = dh(-.4), h1 = hs(-.5) + .04;
      const box = [[u0, -w], [u1, -w], [u1, w], [u0, w]];
      for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const pa = box[a], pb = box[b], r = wa([WP(pa[0], pa[1], h0), WP(pb[0], pb[1], h0), WP(pb[0], pb[1], h1), WP(pa[0], pa[1], h1)]);
        if (!r || r[1] > 0) continue; fillQ(r[0], col('#7E2418', .9), col('#2C190C'), lw(.005));
        if (lod > 220) { const m = P3(...WP((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, (h0 + h1) * .55)); c.fillStyle = col('#F2C14E', 1); c.fillRect(m[0] - lw(.014), m[1] - lw(.014), lw(.028), lw(.024)); c.strokeStyle = col('#2C190C'); c.lineWidth = lw(.003); c.strokeRect(m[0] - lw(.014), m[1] - lw(.014), lw(.028), lw(.024)); } }
      const ov = .04, roof = [WP(u0 - ov, -w - ov, h1 + .005), WP(u1 + ov, -w - ov, h1 + .005), WP(u1 + ov, w + ov, h1 + .005), WP(u0 - ov, w + ov, h1 + .005)];
      if (poly(c, roof)) { c.fillStyle = col('#3A2A22'); c.fill(); c.strokeStyle = INK; c.lineWidth = lw(.006); c.stroke(); }
      for (const [pa, pb] of [[[u0 - ov, -w - ov], [u0 - ov - .02, -w - ov - .02]], [[u0 - ov, w + ov], [u0 - ov - .02, w + ov + .02]], [[u1 + ov, -w - ov], [u1 + ov + .02, -w - ov - .02]], [[u1 + ov, w + ov], [u1 + ov + .02, w + ov + .02]]]) {
        const a = P3(...WP(pa[0], pa[1], h1 + .005)), b = P3(...WP(pb[0], pb[1], h1 + .03)); c.strokeStyle = col('#2A1E18'); c.lineWidth = lw(.008); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      const ridge = [P3(...WP(u0, 0, h1 + .045)), P3(...WP(u1, 0, h1 + .045))]; c.strokeStyle = col('#2A1E18'); c.lineWidth = lw(.014); c.beginPath(); c.moveTo(ridge[0][0], ridge[0][1]); c.lineTo(ridge[1][0], ridge[1][1]); c.stroke();
      if (lod > 140) for (const sd of [-1, 1]) { const a = P3(...WP(u0 - .02, sd * (w + .035), h1)), b = P3(...WP(u0 - .02, sd * (w + .035), h1 - .035)); c.strokeStyle = INK; c.lineWidth = lw(.002); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        const gl = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], lw(.07)); gl.addColorStop(0, `rgba(255,190,80,${.55 + .3 * dk})`); gl.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = gl; c.beginPath(); c.arc(b[0], b[1], lw(.07), 0, TAU); c.fill();
        c.fillStyle = col('#E0352B', 1.1); c.beginPath(); c.ellipse(b[0], b[1] + lw(.014), lw(.016), lw(.022), 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = lw(.003); c.stroke();
        c.strokeStyle = col('#E9B93A'); c.beginPath(); c.moveTo(b[0] - lw(.016), b[1] + lw(.014)); c.lineTo(b[0] + lw(.016), b[1] + lw(.014)); c.stroke(); } }
    // (fix1: no warrior balls on deck — the owner disliked them; the army = spears + shields)
    if (false) { const crew = sh.hero ? 6 : 3; const items = [];
      for (let i = 0; i < crew; i++) { const u = .32 - i * .13, v = (hash(sh.seed * 7 + i) - .5) * .14; const p = WP(u, v, dh(u)); items.push([toCam(...p)[2], p, i]); }
      items.sort((a, b) => b[0] - a[0]);
      for (const [, p, i] of items) { const R = .022 * L, q = P3(p[0], p[1], p[2] + R); c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.translate(q[0], q[1] + R * q[2] * .1 * sin(T * 6 + i)); c.globalAlpha = 1 - hz * .6;
        // a spear
        c.strokeStyle = col('#4A2E16'); c.lineWidth = Math.max(1, R * q[2] * .14); c.beginPath(); c.moveTo(R * q[2] * .9, R * q[2] * .6); c.lineTo(R * q[2] * 1.3, -R * q[2] * 2.2); c.stroke(); c.fillStyle = '#CFD3DA'; c.beginPath(); c.moveTo(R * q[2] * 1.3, -R * q[2] * 2.6); c.lineTo(R * q[2] * 1.4, -R * q[2] * 2.15); c.lineTo(R * q[2] * 1.2, -R * q[2] * 2.2); c.fill();
        miniBall(c, R * q[2], 'MN', T + i * .7, { helm: 'spike', look: .5 }); c.restore(); } }
    // masts + battened sails, far ones first
    const MS = sh.masts === 3 ? [[.27, .5, .07], [-.02, .78, 0], [-.3, .42, -.04]] : [[.2, .62, .05], [-.12, .72, 0]];
    const wind = st.rough > .2 ? 1 : 0;
    const sails = MS.map(([u, mh, rake], mi) => { const base = WP(u, 0, dh(u)); return { u, mh, rake, mi, z: toCam(base[0], base[1], base[2] + mh * L * .5)[2] }; }).sort((a, b) => b.z - a.z);
    for (const m of sails) {
      const { u, mh, rake, mi } = m, h0 = dh(u), top = h0 + mh;
      const mb = P3(...WP(u, 0, h0)), mt = P3(...WP(u + rake * .3, 0, top));
      c.setTransform(ks, 0, 0, ks, 0, 0); c.strokeStyle = col('#3A2412'); c.lineWidth = lw(.016); c.beginPath(); c.moveTo(mb[0], mb[1]); c.lineTo(mt[0], mt[1]); c.stroke();
      c.strokeStyle = col('#7A5230'); c.lineWidth = lw(.007); c.stroke();
      // sail plane: rotated about the mast by α, extends aft
      const al = ((sh.hero ? 1.42 : 1.0) + .06 * sin(T * .7 + sh.seed + mi) + .06 * mi) * (sh.sg || 1), ca = cos(al), sa = sin(al), Sw = mh * .62, sailC = (sh.sails && sh.sails[mi]) || sh.sail, isMain = mi === 1;
      const SP = (s, z, belly = 0) => { const uu = u + rake * .3 * (z - h0) / mh + s * ca + belly * -sa, vv = s * sa + belly * ca; return WP(uu, vv, z); };
      const nb = lod > 200 ? 7 : 4, bat = [];
      for (let k = 0; k <= nb; k++) { const f = k / nb, z = h0 + .09 + (mh - .12) * f, sf = .12 * Sw, sbk = -(0.72 + .5 * f - .12 * f * f) * Sw, zb = z + .2 * Sw * f * f; bat.push({ f, z, sf, sbk, zb }); }
      const tornK = S.tear, rows = [];
      for (let k = 0; k < nb; k++) { const a = bat[k], b = bat[k + 1], pts = [], NS = 6;
        const gone = tornK > 0 && hash(sh.seed * 13 + k * 3 + mi) < tornK * 1.1;
        const fly = gone ? cl((tornK - hash(sh.seed * 13 + k * 3 + mi) / 1.1) * 3) : 0;
        for (let i = 0; i <= NS; i++) { const s = lerp(a.sf, a.sbk, i / NS), z = lerp(a.z, a.zb, i / NS); pts.push([s, z, .05 * Sw * sin(PI * i / NS) * (1 + wind)]); }
        for (let i = NS; i >= 0; i--) { const s = lerp(b.sf, b.sbk, i / NS), z = lerp(b.z, b.zb, i / NS); pts.push([s, z, .05 * Sw * sin(PI * i / NS) * (1 + wind)]); }
        rows.push({ k, pts, fly }); }
      // light: sail normal vs light from the upper left of the world
      const n0 = toCam(...SP(0, h0 + .2, .01)), n1 = toCam(...SP(0, h0 + .2, 0)), facing = n0[2] < n1[2];
      for (const rw of rows) {
        const off = rw.fly > 0 ? [rw.fly * .8 * L, -rw.fly * .3 * L, rw.fly * .4 * L] : [0, 0, 0];
        if (rw.fly >= 1) continue;
        const wp = rw.pts.map(([s, z, bl]) => { const p = SP(s, z, bl); return [p[0] + off[0] + sin(rw.fly * 9 + s * 4) * .05 * rw.fly, p[1] + off[1], p[2] + off[2]]; });
        const q = clipCam(wp); if (!q) continue;
        c.beginPath(); q.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
        const shd = (facing ? 1 : .72) * (.92 + .1 * (rw.k / nb)) * (1 - .1 * sh.wear * hash(rw.k * 7 + mi));
        c.globalAlpha = 1 - rw.fly; { const NS2 = q.length / 2, lo = q[Math.floor(NS2 / 2)], hi = q[Math.floor(NS2 + NS2 / 2)], pg = c.createLinearGradient(hi[0], hi[1], lo[0], lo[1]); pg.addColorStop(0, col(sailC, shd * 1.12)); pg.addColorStop(.55, col(sailC, shd)); pg.addColorStop(1, col(sailC, shd * .72)); c.fillStyle = pg; } c.fill();
        // grime + patches
        if (lod > 200) { c.save(); c.clip(); const g = c.createLinearGradient(q[0][0], q[0][1], q[Math.floor(q.length / 2)][0], q[Math.floor(q.length / 2)][1]); g.addColorStop(0, 'rgba(255,240,210,.18)'); g.addColorStop(1, `rgba(40,20,5,${.12 + .2 * sh.wear})`); c.fillStyle = g; c.fill();
          if (hash(rw.k * 5 + sh.seed * 3 + mi) > .7) { const m = q[3]; c.fillStyle = col('#D9C49A', .9); c.fillRect(m[0] - lw(.03), m[1] - lw(.02), lw(.05), lw(.035)); c.strokeStyle = 'rgba(60,30,10,.6)'; c.lineWidth = lw(.002); c.setLineDash([lw(.006), lw(.006)]); c.strokeRect(m[0] - lw(.03), m[1] - lw(.02), lw(.05), lw(.035)); c.setLineDash([]); }
          c.restore(); }
        c.strokeStyle = col('#2A160A'); c.lineWidth = lw(.005); c.stroke();
        // the main sail: Mongolia's blue band down the middle
        if (isMain && lod > 60) { const bnd = []; const a = bat[rw.k], b = bat[rw.k + 1], F = [.38, .62];
          for (const fr of F) { const s0 = lerp(a.sf, a.sbk, fr), z0 = lerp(a.z, a.zb, fr); bnd.push([s0, z0, .05 * Sw * sin(PI * fr) * (1 + wind)]); }
          for (const fr of F.slice().reverse()) { const s0 = lerp(b.sf, b.sbk, fr), z0 = lerp(b.z, b.zb, fr); bnd.push([s0, z0, .05 * Sw * sin(PI * fr) * (1 + wind)]); }
          const qb = clipCam(bnd.map(([s0, z0, bl]) => { const p = SP(s0, z0, bl); return [p[0] + off[0], p[1] + off[1], p[2] + off[2]]; }));
          if (qb) { c.beginPath(); qb.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = col('#1257A8', shd); c.fill(); } }
        c.globalAlpha = 1; }
      // the soyombo on the main sail (yellow, in the band's middle)
      if (isMain && lod > 90 && tornK < .5) { const mk = bat[Math.floor(nb / 2)], fr = .5, s0 = lerp(mk.sf, mk.sbk, fr), z0 = lerp(mk.z, mk.zb, fr), bl = .05 * Sw * (1 + wind), e = 1e-3;
        const O = P3(...SP(s0, z0, bl)), X = P3(...SP(s0 - e, z0 - e * .0, bl)), Yp = P3(...SP(s0, z0 + e, bl));
        c.save(); c.setTransform(ks * (X[0] - O[0]) / e, ks * (X[1] - O[1]) / e, ks * (Yp[0] - O[0]) / e, ks * (Yp[1] - O[1]) / e, ks * O[0], ks * O[1]);
        soyombo(c, 0, 0, Sw * .34, dk * .6); c.restore(); c.setTransform(ks, 0, 0, ks, 0, 0); }
      // battens (bamboo) + sheets
      for (let k = 0; k <= nb; k++) { const b = bat[k]; if (tornK > .8 && k > 0 && k < nb && hash(k + sh.seed) < .5) continue;
        const a = P3(...SP(b.sf * 1.15, b.z)), e = P3(...SP(b.sbk * 1.03, b.zb)); c.strokeStyle = col('#4B3420'); c.lineWidth = lw(.009); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke();
        if (lod > 260) { c.fillStyle = col('#2F1F12'); for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(lerp(a[0], e[0], i / 4), lerp(a[1], e[1], i / 4), lw(.005), 0, TAU); c.fill(); } }
        if (lod > 160 && k < nb) { const d = P3(...WP(u - .28, 0, dh(u - .28))); c.strokeStyle = col('#2A1A0E', .9); c.lineWidth = lw(.0018); c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(d[0], d[1]); c.stroke(); } }
      // pennant at the masthead (Mongolia's colours)
      if (lod > 90) { const tp = P3(...WP(u + rake * .3, 0, top)), dir = P3(...WP(u + rake * .3 - .3, .2, top)), dx = dir[0] - tp[0], dy = dir[1] - tp[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, fl = lw(.28);
        c.save(); c.translate(tp[0], tp[1]); c.rotate(Math.atan2(uy, ux)); const NP = 10, Pth = new Path2D();
        for (let i = 0; i <= NP; i++) { const x = i / NP * fl, y = sin(T * 9 + i * .7 + sh.seed) * fl * .07 * (i / NP); i ? Pth.lineTo(x, y - fl * .14 * (1 - i / NP * .6)) : Pth.moveTo(x, y - fl * .14); }
        for (let i = NP; i >= 0; i--) { const x = i / NP * fl, y = sin(T * 9 + i * .7 + sh.seed + .5) * fl * .07 * (i / NP); Pth.lineTo(x, y + fl * .14 * (1 - i / NP * .6)); } Pth.closePath();
        c.save(); c.clip(Pth); c.fillStyle = col('#C8202F'); c.fillRect(0, -fl, fl, 2 * fl); c.fillStyle = col('#0F4C9A'); c.fillRect(fl * .33, -fl, fl * .33, 2 * fl); c.restore(); c.strokeStyle = INK; c.lineWidth = lw(.003); c.stroke(Pth); c.restore(); }
    }
    if (window.TL && sh.hero) { const q = P3(S.x, S.y, L * .4); ob(c, 'ship' + sh.seed, q[0], q[1], L * .45 * q[2]); }
  }

  // ---------- characters ----------
  const SPEECH = [{ who: 'MN', start: PAY[0], end: PAY[1] }, { who: 'JP', start: NO[0], end: NO[1] }, { who: 'JP', start: TRY[0], end: TRY[1] }, { who: 'MN', start: WRONG[0], end: WRONG[1] }];
  const talking = (who, T) => SPEECH.some(s => s.who === who && T >= s.start && T <= s.end);
  const lip = (T, s) => .45 + .55 * Math.abs(sin((T - s) * 15));
  const anger = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, .2 * r); g.addColorStop(0, `rgba(225,20,30,${.7 * k})`); g.addColorStop(1, 'rgba(225,20,30,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.2 * r); };
  const sweat = (x, y, a) => (c, r) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .1 * r; c.beginPath(); c.moveTo(x * r, y * r - s); c.quadraticCurveTo(x * r + s * .7, y * r, x * r, y * r + s * .5); c.quadraticCurveTo(x * r - s * .7, y * r, x * r, y * r - s); c.fill(); c.stroke(); c.restore(); };
  const GL = (c, ax, ay, hx, hy, s, a, kind, o) => FUF.glove(c, ax, ay, hx, hy, s, a, kind, o);

  // flags on the balls
  const mnFlag = (c, r) => { c.fillStyle = '#D42335'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#0F55A8'; c.fillRect(-r / 3, -r, 2 * r / 3, 2 * r); soyBall(c, -.67 * r, -.02 * r, .55 * r); };
  function soyBall(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const Y = '#FFD43A'; c.fillStyle = Y;
    for (const [dx, h, w] of [[-.09, .16, .055], [0, .22, .07], [.09, .16, .055]]) { c.beginPath(); c.moveTo(dx - w, -.5); c.quadraticCurveTo(dx - w * .6, -.5 - h * .7, dx, -.5 - h); c.quadraticCurveTo(dx + w * .6, -.5 - h * .7, dx + w, -.5); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, -.4, .09, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -.26, .11, 0, PI); c.arc(0, -.3, .1, PI, 0, true); c.fill();
    c.beginPath(); c.moveTo(-.12, -.13); c.lineTo(.12, -.13); c.lineTo(0, -.03); c.closePath(); c.fill(); c.fillRect(-.12, 0, .24, .04);
    c.beginPath(); c.arc(0, .17, .11, 0, TAU); c.fill(); c.fillStyle = '#D42335'; c.beginPath(); c.arc(0, .17, .11, -PI / 2, PI / 2); c.arc(0, .225, .055, PI / 2, -PI / 2, true); c.arc(0, .115, .055, PI / 2, -PI / 2); c.fill(); c.fillStyle = Y;
    c.fillRect(-.12, .32, .24, .04); c.beginPath(); c.moveTo(-.12, .4); c.lineTo(.12, .4); c.lineTo(0, .5); c.closePath(); c.fill(); c.fillRect(-.23, -.13, .07, .63); c.fillRect(.16, -.13, .07, .63); c.restore(); }
  const jpFlag = (c, r) => { c.fillStyle = '#F7F4EC'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#C2102E'; c.beginPath(); c.arc(0, .02 * r, .6 * r, 0, TAU); c.fill(); };

  // --- Japan's armour (wind + steel): sode (shoulder plates on coloured lacing), menpo (half mask), kabuto with golden kuwagata
  const lacing = (c, x0, y0, w, h, rows, t, col = '#1F4FB5') => {   // lamellae + lacing + tassel; local box
    for (let i = 0; i < rows; i++) { const y = y0 + i * h / rows; const g = c.createLinearGradient(x0, y, x0 + w, y); g.addColorStop(0, '#2A2530'); g.addColorStop(.5, '#4A4452'); g.addColorStop(1, '#1E1A24'); c.fillStyle = g;
      c.beginPath(); c.roundRect(x0, y, w, h / rows * .82, h / rows * .2); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1, w * .03); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x0 + w * .06, y + h / rows * .1, w * .88, h / rows * .12); }
    c.strokeStyle = col; c.lineWidth = Math.max(1.2, w * .07); for (let k = 0; k < 4; k++) { const x = x0 + w * (.15 + k * .23); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + h); c.stroke(); }
    c.strokeStyle = '#D23A2E'; c.lineWidth = Math.max(1, w * .05); for (let i = 0; i < rows; i++) for (let k = 0; k < 4; k++) { const x = x0 + w * (.15 + k * .23), y = y0 + (i + .4) * h / rows; c.beginPath(); c.moveTo(x - w * .05, y - w * .05); c.lineTo(x + w * .05, y + w * .05); c.moveTo(x + w * .05, y - w * .05); c.lineTo(x - w * .05, y + w * .05); c.stroke(); }
  };
  const sode = (k, t) => (c, r) => { if (k <= 0) return; for (const s of [-1, 1]) { const a = ease.back(cl(k)), drop = (1 - cl(k * 1.4)) * -1.2 * r;
    c.save(); c.translate(s * .92 * r, .12 * r + drop); c.rotate(s * (.22 + .03 * sin(t * 2.6 + s))); c.scale(a, a);
    lacing(c, -.2 * r, -.12 * r, .4 * r, .62 * r, 5, t);
    // the tassel (agemaki) swinging
    const sw = .06 * r * sin(t * 4 + s); c.strokeStyle = '#D23A2E'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(0, .5 * r); c.quadraticCurveTo(sw, .62 * r, sw * 1.5, .74 * r); c.stroke();
    c.fillStyle = '#D23A2E'; c.beginPath(); c.ellipse(sw * 1.5, .78 * r, .05 * r, .07 * r, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .015 * r; c.stroke();
    c.restore(); } };
  // menpo: a lacquered chin-and-cheek guard UNDER the mouth (the mouth stays free), white whisker tufts, a laced throat guard below
  const menpo = (k, t = 0) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= cl(k * 1.5); c.translate(0, (1 - ease.o(cl(k))) * .6 * r);
    const P = new Path2D(); P.moveTo(-.62 * r, .22 * r); P.quadraticCurveTo(-.55 * r, .56 * r, -.3 * r, .7 * r); P.quadraticCurveTo(0, .8 * r, .3 * r, .7 * r); P.quadraticCurveTo(.55 * r, .56 * r, .62 * r, .22 * r);
    P.lineTo(.5 * r, .26 * r); P.quadraticCurveTo(.34 * r, .4 * r, .3 * r, .52 * r); P.quadraticCurveTo(0, .63 * r, -.3 * r, .52 * r); P.quadraticCurveTo(-.34 * r, .4 * r, -.5 * r, .26 * r); P.closePath();
    const g = c.createLinearGradient(0, .25 * r, 0, .8 * r); g.addColorStop(0, '#B0242C'); g.addColorStop(1, '#5E0D14'); c.fillStyle = g; c.fill(P); c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke(P);
    c.strokeStyle = 'rgba(255,225,210,.55)'; c.lineWidth = .016 * r; c.beginPath(); c.moveTo(-.48 * r, .36 * r); c.quadraticCurveTo(-.4 * r, .58 * r, -.2 * r, .66 * r); c.stroke();
    // whiskers (white horsehair tufts at the corners), swaying
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const sw = .03 * r * sin(t * 4 + i + s); c.strokeStyle = i % 2 ? '#F2EFE8' : '#D9D4CA'; c.lineWidth = .035 * r;
      c.beginPath(); c.moveTo(s * .33 * r, .52 * r); c.quadraticCurveTo(s * (.42 + i * .04) * r, (.62 + i * .03) * r, s * (.44 + i * .05) * r + sw, (.78 + i * .04) * r); c.stroke(); }
    // throat guard: three laced lames
    for (let i = 0; i < 2; i++) { const y = .74 * r + i * .07 * r, w = (.36 - i * .04) * r; c.fillStyle = i ? '#2A2530' : '#3A3442'; c.beginPath(); c.roundRect(-w, y, 2 * w, .065 * r, .02 * r); c.fill(); c.lineWidth = .015 * r; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = '#1F4FB5'; c.lineWidth = .018 * r; for (let x = -w + .06 * r; x < w; x += .1 * r) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + .065 * r); c.stroke(); } }
    c.restore(); };
  const kabuto = (k, t, fly = null) => (c, r) => { if (k <= 0) return; const d = (1 - ease.o(cl(k))) * -1.6 * r;
    c.save(); if (fly) { c.translate(fly[0] * r, fly[1] * r); c.rotate(fly[2]); } c.translate(0, d);
    // shikoro (neck guard): flared tiers at the back, peeking out at the sides
    for (let i = 3; i >= 0; i--) { const yy = -.62 * r + i * .085 * r, ww = (.98 + i * .08) * r; const g = c.createLinearGradient(-ww, yy, ww, yy); g.addColorStop(0, '#1C1A22'); g.addColorStop(.45, '#46404F'); g.addColorStop(1, '#16141B'); c.fillStyle = g;
      c.beginPath(); c.moveTo(-ww, yy + .12 * r); c.quadraticCurveTo(0, yy - .06 * r, ww, yy + .12 * r); c.lineTo(ww * .95, yy + .2 * r); c.quadraticCurveTo(0, yy + .02 * r, -ww * .95, yy + .2 * r); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = .025 * r; c.stroke();
      c.strokeStyle = '#1F4FB5'; c.lineWidth = .02 * r; for (let x = -.8; x <= .8; x += .2) { c.beginPath(); c.moveTo(x * ww, yy + .07 * r - .06 * r * (1 - x * x)); c.lineTo(x * ww, yy + .16 * r - .05 * r * (1 - x * x)); c.stroke(); } }
    // the bowl: lacquered iron with ribs + rivets
    const P = new Path2D(); P.moveTo(-.86 * r, -.6 * r); P.bezierCurveTo(-.8 * r, -1.3 * r, .8 * r, -1.3 * r, .86 * r, -.6 * r); P.quadraticCurveTo(0, -.68 * r, -.86 * r, -.6 * r);
    const g = c.createLinearGradient(-.8 * r, -1.2 * r, .8 * r, -.6 * r); g.addColorStop(0, '#5A5464'); g.addColorStop(.35, '#2A2632'); g.addColorStop(1, '#141218'); c.fillStyle = g; c.fill(P); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(160,150,180,.5)'; c.lineWidth = .02 * r; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * .02 * r, -1.13 * r); c.quadraticCurveTo(i * .14 * r, -.95 * r, i * .2 * r, -.6 * r); c.stroke(); }
    c.fillStyle = '#C9A13A'; for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(i * (.06 + j * .05) * r + .1 * r * (i > 0 ? .02 : 0), (-1.02 + j * .14) * r, .018 * r, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-.38 * r, -.98 * r, .2 * r, .06 * r, -.4, 0, TAU); c.fill(); c.restore();
    // brim (mabisashi) in gold trim
    c.fillStyle = '#1A1820'; c.beginPath(); c.moveTo(-.7 * r, -.64 * r); c.quadraticCurveTo(0, -.5 * r, .7 * r, -.64 * r); c.lineTo(.74 * r, -.58 * r); c.quadraticCurveTo(0, -.42 * r, -.74 * r, -.58 * r); c.closePath(); c.fill(); c.lineWidth = .03 * r; c.stroke();
    c.strokeStyle = '#E2B23A'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.72 * r, -.58 * r); c.quadraticCurveTo(0, -.44 * r, .72 * r, -.58 * r); c.stroke();
    // fukigaeshi (turned-back wings) with a gold mon
    for (const s of [-1, 1]) { c.fillStyle = '#26222D'; c.beginPath(); c.moveTo(s * .78 * r, -.72 * r); c.quadraticCurveTo(s * 1.08 * r, -.8 * r, s * 1.12 * r, -.5 * r); c.lineTo(s * .86 * r, -.5 * r); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = .03 * r; c.stroke();
      c.fillStyle = '#E2B23A'; c.beginPath(); c.arc(s * .98 * r, -.62 * r, .05 * r, 0, TAU); c.fill(); }
    // kuwagata: golden horns + a front crest disc
    const shine = .5 + .5 * sin(t * 2.2);
    for (const s of [-1, 1]) { const H = new Path2D(); H.moveTo(s * .08 * r, -1.0 * r); H.bezierCurveTo(s * .3 * r, -1.3 * r, s * .45 * r, -1.62 * r, s * .62 * r, -1.95 * r); H.lineTo(s * .52 * r, -1.95 * r); H.bezierCurveTo(s * .36 * r, -1.62 * r, s * .2 * r, -1.36 * r, s * .02 * r, -1.08 * r); H.closePath();
      const hg = c.createLinearGradient(0, -1.95 * r, s * .4 * r, -1.0 * r); hg.addColorStop(0, '#FFF2B0'); hg.addColorStop(.4, '#F0C43C'); hg.addColorStop(1, '#A87414'); c.fillStyle = hg; c.fill(H); c.lineWidth = .028 * r; c.strokeStyle = INK; c.stroke(H); }
    c.fillStyle = '#C2102E'; c.beginPath(); c.arc(0, -1.02 * r, .1 * r, 0, TAU); c.fill(); c.lineWidth = .04 * r; c.strokeStyle = '#E2B23A'; c.stroke(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, -1.02 * r, .12 * r, 0, TAU); c.stroke();
    c.fillStyle = `rgba(255,255,255,${.5 + .4 * shine})`; c.beginPath(); c.ellipse(-.4 * r, -1.55 * r, .03 * r, .1 * r, .5, 0, TAU); c.fill();
    c.restore(); };
  // katana: drawn slowly (k 0 → 1), held in the right glove; blade glints
  const katana = (k, t, hold) => (c, r) => {
    const hx = hold[0], hy = hold[1], a = hold[2];
    // scabbard on the left hip (behind) once drawn
    c.save(); c.translate(hx * r, hy * r); c.rotate(a);
    const L = (.35 + 1.15 * ease.io(cl(k))) * r;
    // blade
    const bg = c.createLinearGradient(0, -.05 * r, 0, .05 * r); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(.45, '#C9D2DC'); bg.addColorStop(1, '#7C8794'); c.fillStyle = bg;
    c.beginPath(); c.moveTo(.12 * r, -.035 * r); c.quadraticCurveTo(.12 * r + L * .6, -.06 * r, .12 * r + L, -.07 * r); c.lineTo(.12 * r + L - .08 * r, .02 * r); c.quadraticCurveTo(.12 * r + L * .6, .03 * r, .12 * r, .03 * r); c.closePath(); c.fill(); c.lineWidth = .022 * r; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .012 * r; c.beginPath(); c.moveTo(.2 * r, -.012 * r); c.quadraticCurveTo(.12 * r + L * .6, -.035 * r, .12 * r + L - .1 * r, -.04 * r); c.stroke();
    // tsuba + tsuka (handle wrapped)
    c.fillStyle = '#C9A13A'; c.beginPath(); c.ellipse(.1 * r, 0, .03 * r, .1 * r, 0, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.stroke();
    c.fillStyle = '#1A1A22'; c.beginPath(); c.roundRect(-.3 * r, -.045 * r, .38 * r, .09 * r, .03 * r); c.fill(); c.stroke();
    c.strokeStyle = '#E8E2D0'; c.lineWidth = .014 * r; for (let i = 0; i < 6; i++) { const x = -.28 * r + i * .06 * r; c.beginPath(); c.moveTo(x, -.045 * r); c.lineTo(x + .03 * r, .045 * r); c.stroke(); }
    // glint travelling along the blade
    const g = (t * .9) % 1; if (k > .5) { const gx = .12 * r + L * g; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); for (let i = 0; i < 8; i++) { const an = i * PI / 4, rr = (i % 2 ? .03 : .11) * r; c.lineTo(gx + cos(an) * rr, -.02 * r + sin(an) * rr); } c.closePath(); c.fill(); c.restore(); }
    c.restore(); };
  // --- Mongolia's warrior kit (dust whirl): cape, composite bow on the back, lamellar collar, spiked helmet with fur + plume
  const cape = (k, t, rip = 0) => (c, r) => { if (k <= 0 || rip >= 1) return; c.save(); c.globalAlpha *= cl(k * 1.4) * (1 - rip);
    const flap = sin(t * 5) * .08 * r + rip * .8 * r, P = new Path2D(); P.moveTo(-.85 * r, .1 * r); P.quadraticCurveTo(-1.2 * r - flap * .5, .9 * r, -1.0 * r - flap, 1.12 * r + rip * .3 * r);
    for (let i = 0; i <= 6; i++) { const x = lerp(-1.0, 1.0, i / 6) * r - flap * (1 - i / 6), y = 1.12 * r + sin(t * 6 + i) * .04 * r + rip * (.3 - .1 * i) * r; P.lineTo(x, y); }
    P.quadraticCurveTo(1.2 * r - flap * .3, .9 * r, .85 * r, .1 * r); P.closePath();
    const g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#0B3672'); g.addColorStop(.5, '#1858A8'); g.addColorStop(1, '#0A2E62'); c.fillStyle = g; c.fill(P); c.lineWidth = .035 * r; c.strokeStyle = INK; c.stroke(P);
    c.strokeStyle = '#E2B23A'; c.lineWidth = .04 * r; c.save(); c.clip(P); c.beginPath(); for (let i = 0; i <= 6; i++) { const x = lerp(-1.0, 1.0, i / 6) * r - flap * (1 - i / 6), y = 1.06 * r + sin(t * 6 + i) * .04 * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
    c.restore(); };
  const bowBack = (k, t, off = null) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= cl(k * 1.4); if (off) { c.translate(off[0] * r, off[1] * r); c.rotate(off[2]); }
    c.rotate(-.75); c.lineCap = 'round';
    // the composite recurve bow: horn belly (pale), sinew back (dark), recurved tips (siyahs)
    const bow = () => { c.beginPath(); c.moveTo(-1.35 * r, -.05 * r); c.quadraticCurveTo(-1.25 * r, -.34 * r, -.7 * r, -.4 * r); c.quadraticCurveTo(0, -.55 * r, .7 * r, -.4 * r); c.quadraticCurveTo(1.25 * r, -.34 * r, 1.35 * r, -.05 * r); };
    bow(); c.strokeStyle = INK; c.lineWidth = .16 * r; c.stroke(); bow(); c.strokeStyle = '#7A4A22'; c.lineWidth = .1 * r; c.stroke(); bow(); c.strokeStyle = '#E8D3A2'; c.lineWidth = .035 * r; c.stroke();
    c.strokeStyle = '#C0392B'; c.lineWidth = .12 * r; c.beginPath(); c.moveTo(-.08 * r, -.53 * r); c.lineTo(.08 * r, -.53 * r); c.stroke();
    c.strokeStyle = 'rgba(245,240,225,.9)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-1.35 * r, -.05 * r); c.lineTo(1.35 * r, -.05 * r); c.stroke();
    c.restore(); };
  const quiver = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= cl(k * 1.4); c.translate(.78 * r, -.2 * r); c.rotate(.35);
    for (let i = 0; i < 5; i++) { const x = (-.08 + i * .04) * r; c.strokeStyle = '#6B4A2A'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(x, -.4 * r); c.lineTo(x, -.75 * r); c.stroke(); c.fillStyle = i % 2 ? '#E9E4D8' : '#C0392B'; c.beginPath(); c.moveTo(x, -.75 * r); c.lineTo(x - .05 * r, -.9 * r); c.lineTo(x + .05 * r, -.9 * r); c.closePath(); c.fill(); }
    const g = c.createLinearGradient(-.15 * r, 0, .15 * r, 0); g.addColorStop(0, '#5A3418'); g.addColorStop(.5, '#8A5A2E'); g.addColorStop(1, '#4A2A12'); c.fillStyle = g; c.beginPath(); c.roundRect(-.15 * r, -.45 * r, .3 * r, .9 * r, .08 * r); c.fill(); c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = '#E2B23A'; c.lineWidth = .025 * r; for (const y of [-.32, .05, .3]) { c.beginPath(); c.moveTo(-.15 * r, y * r); c.lineTo(.15 * r, y * r); c.stroke(); }
    c.restore(); };
  const lamCollar = (k, rip = 0) => (c, r) => { if (k <= 0 || rip >= 1) return; c.save(); c.globalAlpha *= cl(k * 1.4) * (1 - rip); c.translate(rip * .5 * r, rip * .9 * r); c.rotate(rip * .8);
    c.beginPath(); c.arc(0, 0, r * 1.01, 0, TAU); c.clip(); const y0 = .62 * r;
    const top = new Path2D(); top.moveTo(-r, y0); top.quadraticCurveTo(0, y0 - .12 * r, r, y0); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    // leather lamellar (lacquered dark red-brown scales, overlapping like fish scales), bronze studs
    c.fillStyle = '#3A1A10'; c.fillRect(-r, y0 - .15 * r, 2 * r, .6 * r);
    for (let row = 0; row < 3; row++) for (let i = -9; i <= 9; i++) { const x = i * .12 * r + (row % 2) * .06 * r, y = y0 - .02 * r + row * .12 * r;
      const g = c.createLinearGradient(x, y - .06 * r, x, y + .1 * r); g.addColorStop(0, '#A0482A'); g.addColorStop(.6, '#6A2614'); g.addColorStop(1, '#3E140A'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - .06 * r, y - .05 * r); c.lineTo(x + .06 * r, y - .05 * r); c.lineTo(x + .06 * r, y + .04 * r); c.quadraticCurveTo(x, y + .11 * r, x - .06 * r, y + .04 * r); c.closePath(); c.fill(); c.lineWidth = .014 * r; c.strokeStyle = '#1A0804'; c.stroke();
      c.fillStyle = '#D9A93A'; c.beginPath(); c.arc(x, y - .01 * r, .014 * r, 0, TAU); c.fill(); }
    c.restore(); c.save(); c.globalAlpha *= cl(k * 1.4) * (1 - rip); c.strokeStyle = '#E2B23A'; c.lineWidth = .045 * r; c.beginPath(); c.moveTo(-.79 * r, y0 - .0 * r); c.quadraticCurveTo(0, y0 - .14 * r, .79 * r, y0); c.stroke();
    c.lineWidth = .015 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  const mnHelm = (k, t, fly = null) => (c, r) => { if (k <= 0) return; const d = (1 - ease.o(cl(k))) * -1.4 * r;
    c.save(); if (fly) { c.translate(fly[0] * r, fly[1] * r); c.rotate(fly[2]); } c.translate(0, d);
    // ear flaps (lamellar) a little at the sides
    for (const s of [-1, 1]) { c.save(); c.translate(s * .78 * r, -.5 * r); c.rotate(s * .15); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#6E7686' : '#9AA3B4'; c.beginPath(); c.roundRect(-.1 * r, i * .1 * r, .2 * r, .1 * r, .03 * r); c.fill(); c.lineWidth = .015 * r; c.strokeStyle = INK; c.stroke(); } c.restore(); }
    // conical iron dome, segmented
    const P = new Path2D(); P.moveTo(-.84 * r, -.58 * r); P.bezierCurveTo(-.78 * r, -1.0 * r, -.3 * r, -1.28 * r, 0, -1.42 * r); P.bezierCurveTo(.3 * r, -1.28 * r, .78 * r, -1.0 * r, .84 * r, -.58 * r); P.quadraticCurveTo(0, -.68 * r, -.84 * r, -.58 * r);
    const g = c.createLinearGradient(-.8 * r, -1.3 * r, .8 * r, -.6 * r); g.addColorStop(0, '#E4E9F0'); g.addColorStop(.3, '#9AA4B4'); g.addColorStop(.7, '#5E6676'); g.addColorStop(1, '#3A404C'); c.fillStyle = g; c.fill(P); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(30,35,50,.6)'; c.lineWidth = .02 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, -1.42 * r); c.quadraticCurveTo(i * .2 * r, -1.0 * r, i * .27 * r, -.6 * r); c.stroke(); }
    c.fillStyle = '#E2B23A'; c.beginPath(); c.moveTo(-.84 * r, -.7 * r); c.quadraticCurveTo(0, -.84 * r, .84 * r, -.7 * r); c.lineTo(.84 * r, -.6 * r); c.quadraticCurveTo(0, -.74 * r, -.84 * r, -.6 * r); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.32 * r, -1.05 * r, .07 * r, .2 * r, .5, 0, TAU); c.fill(); c.restore();
    // fur brim: big soft tufts with strands
    for (let i = 0; i < 11; i++) { const u = -1 + i / 5, x = u * .86 * r, y = -.6 * r + .05 * r * (1 - u * u), rr = (.14 + .03 * hash(i * 3.3)) * r;
      c.fillStyle = '#5B3A22'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(214,170,120,.8)'; c.lineWidth = .015 * r; for (let j = 0; j < 4; j++) { const a = -PI / 2 + (j - 1.5) * .5 + .1 * sin(t * 3 + i); c.beginPath(); c.moveTo(x + cos(a) * rr * .3, y + sin(a) * rr * .3); c.lineTo(x + cos(a) * rr * .95, y + sin(a) * rr * .95); c.stroke(); } }
    // the spike + a horsehair plume flowing with the wind + 2 feathers
    c.fillStyle = '#E2B23A'; c.beginPath(); c.moveTo(-.05 * r, -1.38 * r); c.lineTo(0, -1.78 * r); c.lineTo(.05 * r, -1.38 * r); c.closePath(); c.fill(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(0, -1.42 * r, .07 * r, 0, TAU); c.fill(); c.stroke();
    for (let i = 0; i < 9; i++) { const ph = t * 5 + i * .5, ex = (.4 + .35 * hash(i)) * r + .12 * r * sin(ph), ey = -1.45 * r + .3 * r * hash(i * 2) + .06 * r * cos(ph);
      c.strokeStyle = i % 3 ? '#B3202C' : '#7A1018'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(0, -1.55 * r); c.quadraticCurveTo(.2 * r, -1.75 * r, ex, ey); c.stroke(); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * .12 * r, -1.5 * r); c.rotate(s * .35 + .05 * sin(t * 4 + s)); c.fillStyle = '#F2EBDD'; c.beginPath(); c.ellipse(0, -.28 * r, .06 * r, .28 * r, 0, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = '#3A2A20'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.52 * r); c.stroke(); c.fillStyle = '#2A2A2A'; c.beginPath(); c.ellipse(0, -.48 * r, .055 * r, .06 * r, 0, 0, TAU); c.fill(); c.restore(); }
    c.restore(); };
  const bomb = (t, lit = 1) => (c, r, b) => { const p = b.bombAt; if (!p) return; c.save(); c.translate(p[0] * r, p[1] * r); const R = .3 * r;
    const g = c.createRadialGradient(-R * .35, -R * .35, R * .1, 0, 0, R); g.addColorStop(0, '#8C8478'); g.addColorStop(1, '#2A2622'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = '#5A5048'; c.lineWidth = .02 * r; c.beginPath(); c.arc(0, 0, R * .7, -2.4, -1.2); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-R * .4, -R * .45, R * .2, R * .1, -.6, 0, TAU); c.fill();
    c.strokeStyle = '#C9B48A'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(R * .3, -R * .9); c.quadraticCurveTo(R * .6, -R * 1.5, R * .9, -R * 1.4); c.stroke();
    if (lit) { const sp = .6 + .4 * sin(t * 40); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 9; c.strokeStyle = `rgba(255,${180 + 60 * sp | 0},80,.9)`; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(R * .9, -R * 1.4); c.lineTo(R * .9 + cos(a) * R * .5 * sp, -R * 1.4 + sin(a) * R * .5 * sp); c.stroke(); } c.restore(); }
    c.restore(); };

  // states: world position (x, y, h = height of the contact point), radius, face …
  const LOOKAT = (ax, ay, bx, by) => { const pa = P3(ax, ay, RB), pb = P3(bx, by, RB), dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy) || 1; return [cl(dx / d * 1.1, -1, 1), cl(dy / d * .7, -1, 1)]; };
  function stJP(T) {
    const t = T; let [x, y] = J0, h = 0, sx = 1 + .018 * sin(t * 3.1), sy = 1 - .018 * sin(t * 3.1), rot = 0; const o = { id: 'JP', t, flagDraw: jpFlag, mid: [], props: [], over: [], under: [], lid: blink(t, 2) };
    let mouth = 'pressP', brow = 'flat', mk = 1, look = [-.6, -.1];
    // armour state: on from the transformation until it unwinds off-screen in scene 7
    const ak = T < JT0 ? 0 : T < SB[6] + .6 ? 1 : 1 - seg(T, SB[6] + .6, SB[6] + 1.2), sodeK = seg(T, JT0 + .15, JT0 + .5) * ak, menK = seg(T, JT0 + .45, JT0 + .8) * ak, kabK = seg(T, JT0 + .7, JT1 - .05) * ak;
    if (T < SB[1]) {   // hook: does not move away, «NO.», shoves back
      const fw = bump(T, SHOVE + .12, SB[1] + .1);
      x -= DIRJ[0] * .05 * fw; y -= DIRJ[1] * .05 * fw; rot = -.12 * fw - .05 * bump(T, 0, .5);
      sx *= 1 - .08 * bump(T, .3, .9); sy *= 1 + .05 * bump(T, .3, .9);
      mouth = talking('JP', T) ? 'ohP' : T < NO[0] ? 'pressP' : 'hmP'; brow = T < NO[0] ? 'flat' : 'angry'; o.squint = T > NO[0] ? .4 : 0;
      look = LOOKAT(J0[0], J0[1], M0[0], M0[1]);
      if (talking('JP', T)) mk = lip(T, NO[0]);
    } else if (T < SB[2]) {
      mouth = T < JT1 ? 'pressP' : talking('JP', T) ? 'smirkT' : T > TRY[1] ? 'tightT' : 'hmP'; brow = T < JT1 ? 'flat' : 'angry'; o.squint = T > JT1 ? .5 : .2;
      if (talking('JP', T)) mk = lip(T, TRY[0]);
      const pose = pulse(T - JT1, .05, .25); sy *= 1 + .1 * pose; sx *= 1 - .06 * pose; h = .03 * bump(T, JT0, JT1);
      rot = .06 * sin(T * 9) * bump(T, JT0, JT1);
      look = T < JT1 ? [0, -.6 * bump(T, JT0, JT1)] : [-.5, .05];
    } else if (T < SB[5]) {   // calm on the coast, watching; reacts to the bomb
      const hit = pulse(T - BOOM, .03, .35); x -= .02 * hit; rot = -.08 * hit; o.jit = [6 * hit * sin(T * 90), 4 * hit * cos(T * 80)];
      mouth = T < BOOM ? 'tightT' : T < BOOM + .5 ? 'hmP' : 'tightT'; brow = 'angry'; o.squint = .45; look = LOOKAT(J0[0], J0[1], M0[0] + .3, M0[1] - .5);
      if (T > BOOM && T < BOOM + .6) o.over.push(sweat(.62, -.42, 1 - seg(T, BOOM + .1, BOOM + .6)));
    } else {   // the storm: bows to the wind, calm
      const bw = ease.io(seg(T, BOW0, BOW0 + .6)) * (1 - ease.io(seg(T, BOW0 + 2.2, BOW0 + 2.8)));
      rot = .5 * bw; sy *= 1 - .05 * bw; mouth = bw > .3 ? 'smileT' : 'tightT'; brow = bw > .3 ? 'flat' : 'angry'; o.lid = bw > .3 ? 1 : o.lid; look = [-.4, .2];
      if (T > SB[6]) { mouth = 'smileT'; brow = 'flat'; look = [-.7, -.1]; }
    }
    const holdK = seg(T, KAT0 - .3, KAT0), drawK = seg(T, KAT0, TRY[1] + .1);
    if (T > KAT0 - .3 && ak > 0) {
      const hold = [lerp(.6, .55, drawK), lerp(.45, .25, drawK), lerp(.6, -.55, ease.io(drawK))];
      o.props.push((c, r) => GL(c, .85 * r, .25 * r, hold[0] * r + .25 * r, hold[1] * r, .3 * r, hold[2], 'fist', { sleeve: '#2A2530' }));
      o.props.push(katana(drawK, T, [hold[0] + .25, hold[1], hold[2]]));
      o.props.push((c, r) => GL(c, .85 * r, .25 * r, hold[0] * r + .25 * r, hold[1] * r, .3 * r, hold[2], 'fist', { sleeve: '#2A2530' }));
    }
    o.under.push(sode(sodeK, t)); o.props.push(menpo(menK, t)); o.over.push(kabuto(kabK, t));
    h += JPLIFT(T);
    Object.assign(o, { x, y, h, sx, sy, rot, mouth, brow, mouthK: mk, look, armour: ak });
    return o;
  }
  function stMN(T) {
    const t = T; let x = M0[0], y = M0[1], h = 0, sx = 1 + .02 * sin(t * 3.3 + 1), sy = 1 - .02 * sin(t * 3.3 + 1), rot = 0;
    const o = { id: 'MN', t, flagDraw: mnFlag, mid: [], props: [], over: [], under: [], inside: [], lid: blink(t, 0) };
    let mouth = 'smugP', brow = 'sly', mk = 1, look = LOOKAT(M0[0], M0[1], J0[0], J0[1]);
    const kitOn = T >= WH0 && T < SB[6] + .1, kk = seg(T, WH0 + .15, WH1);
    // storm rip times
    const ripH = seg(T, HELM, HELM + .9), ripC = seg(T, CAPE, CAPE + .7), ripA = seg(T, ARMR, ARMR + .6), ripB = seg(T, BOWOFF, BOWOFF + .6);
    const kit = { cape: T < WH0 ? 0 : seg(T, WH0 + .3, WH0 + .75), bow: T < WH0 ? 0 : seg(T, WH0 + .45, WH0 + .9), col: T < WH0 ? 0 : seg(T, WH0 + .15, WH0 + .6), helm: T < WH0 ? 0 : seg(T, WH0 + .7, WH1) };
    if (T < SB[1]) {   // hook: hovering over the strait nose to nose with Japan, poking
      const nose = J0.map((v, i) => v - DIRJ[i] * RB * 2.0), sh = bump(T, SHOVE, SHOVE + .25), back = ease.o(seg(T, SHOVE + .25, SB[1] + .2)), push = .015 * Math.max(0, sin(T * 9)) * (T < 1 ? 1 : 0);
      x = nose[0] + DIRJ[0] * (push - .03 * sh) - DIRJ[0] * .45 * back; y = nose[1] + DIRJ[1] * (push - .03 * sh) - DIRJ[1] * .45 * back;
      h = .1 * back; rot = .12 * sh - .35 * back + .05 * sin(T * 6);
      sx *= 1 - .1 * bump(T, .25, .55) + .06 * back; sy *= 1 + .08 * bump(T, .25, .55);
      mouth = talking('MN', T) ? 'yellT' : T < NO[1] ? 'smugP' : 'sideTongueP'; brow = T < NO[1] ? 'angry' : 'sly';
      if (talking('MN', T)) mk = lip(T, PAY[0]);
      if (T > NO[0] && T < NO[1] + .3) { brow = 'up'; o.wide = true; mouth = 'smugP'; }
      o.inside.push(anger(.5 * bump(T, 0, 1.0)));
      look = LOOKAT(x, y, J0[0], J0[1]);
      // the poking finger
      const pk = cl(seg(T, .05, .3)) * (1 - seg(T, 1.1, 1.4)), jab = .08 * Math.max(0, sin(T * 18)) * (T < .8 ? 1 : 0);
      if (pk > 0) o.props.push((c, r) => GL(c, .8 * r, .2 * r, (1.1 + .25 * pk + jab) * r, (.0 - .05 * pk) * r, .32 * r, -.1, 'thumb', { sleeve: '#D42335' }));
      if (sh > 0 || back > 0) o.props.push((c, r) => GL(c, .8 * r, .35 * r, (1.05 + .1 * sh) * r, .35 * r, .32 * r, 0, 'open', { sleeve: '#D42335' }));
    } else if (T < SB[2]) {   // off-screen: back home on Busan's coast
      h = 0; mouth = 'smugP'; brow = 'sly';
    } else if (T < SB[3]) {   // scene 3: smirk, the dust whirl, «WRONG ANSWER.»
      const sp = bump(T, WH0, WH1), up = .08 * sp;
      const gl = ease.o(seg(T, SB[2] - .05, SB[2] + .4)); x = lerp(M0[0], M1[0], gl); y = lerp(M0[1], M1[1], gl); h = .03 * gl + .012 * sin(T * 3) + up + .08 * bump(T, SB[2] - .05, SB[2] + .4); rot = sin((T - WH0) * 18) * .25 * sp; sx *= 1 - .08 * sp; sy *= 1 + .1 * sp;
      const pose = pulse(T - WH1, .05, .3); sy *= 1 + .12 * pose; sx *= 1 - .08 * pose;
      mouth = talking('MN', T) ? 'roarT' : T < WH0 ? 'smugP' : T < WH1 ? 'flatP' : 'smugP'; brow = T < WH0 ? 'sly' : 'angry';
      if (T < WH0) { o.squint = .55; } if (talking('MN', T)) mk = lip(T, WRONG[0]);
      o.inside.push(anger(.65 * seg(T, WRONG[0], WRONG[0] + .2)));
      look = T < WH0 ? [.5, .1] : T < WH1 ? [0, -.4] : [.3, .15];
      if (T > HOLD) { const k = seg(T, HOLD, DROP); sx *= 1 + .03 * k; sy *= 1 + .03 * k; }
    } else if (T < SB[4]) {   // scene 4: the armada rises behind her — proud
      const lean = bump(T, DROP, DROP + .4); sy *= 1 + .08 * lean; x = M1[0]; y = M1[1]; h = .03 + .015 * sin(T * 3);
      mouth = T < RISE[2] ? 'grinT' : 'smugP'; brow = 'sly'; o.squint = .4; look = T < PULL ? [-.3, -.6] : [.4, .4];
      if (T < RISE[2]) mouth = 'sideTongueP';
    } else if (T < SB[5]) {   // scene 5: rides forward over the strait, lifts the bomb, throws it; laughs at the arrows
      const adv = ease.io(seg(T, ADV, LIFT)); x = M1[0] + DIRJ[0] * .4 * adv; y = M1[1] + DIRJ[1] * .4 * adv; h = .03 + .06 * adv + .02 * sin(T * 4);
      const wind = seg(T, LIFT, THROW), thr = pulse(T - THROW, .02, .2);
      rot = -.35 * ease.io(wind) * (T < THROW ? 1 : 0) + .4 * thr; sx *= 1 + .1 * thr; sy *= 1 - .08 * thr;
      mouth = T < THROW ? 'smugP' : T < VOLLEY ? 'sideTongueP' : 'smugP'; brow = T < THROW ? 'angry' : 'sly'; look = LOOKAT(x, y, J0[0], J0[1]);
      if (T > VOLLEY + .3) { mouth = 'smugP'; o.squint = .5; }
      if (T > LIFT && T < THROW) { const k = ease.io(seg(T, LIFT, THROW)); o.bombAt = [lerp(1.0, -.6, k), lerp(.1, -1.0, k)]; o.props.push(bomb(T)); o.props.push((c, r) => GL(c, .8 * r, .2 * r, (o.bombAt[0] + .05) * r, (o.bombAt[1] + .3) * r, .32 * r, -.3, 'palmUp', { sleeve: '#D42335' })); }
      if (T >= THROW) { const k = pulse(T - THROW, .02, .25); o.props.push((c, r) => GL(c, .8 * r, .2 * r, (1.15 + .1 * k) * r, (-.3 + .3 * k) * r, .32 * r, .4, 'open', { sleeve: '#D42335' })); }
    } else if (T < SB[6]) {   // the storm: spun, stripped, carried back across the strait
      const base = [M1[0] + DIRJ[0] * .4, M1[1] + DIRJ[1] * .4], spin = seg(T, SPIN0, SB[6]), car = ease.io(seg(T, CARRY0, CARRY1));
      x = base[0] - DIRJ[0] * .98 * car + .06 * sin(T * 5) * spin; y = base[1] - DIRJ[1] * 1.0 * car + .05 * cos(T * 5) * spin; h = .1 + .22 * bump(T, CARRY0, CARRY1 + .2) + .05 * sin(T * 7) * spin;
      rot = (T - SPIN0) * 7 * spin * spin + .2 * sin(T * 6); sx *= 1 + .1 * sin(T * 13) * spin; sy *= 1 - .1 * sin(T * 13) * spin;
      mouth = 'wavyP'; brow = 'worried'; o.fear = .4 + .5 * spin; o.jit = [5 * spin * sin(T * 94), 4 * spin * cos(T * 81)]; look = [sin(T * 9) * .6, cos(T * 7) * .5];
      if (T < SPIN0) { mouth = 'wavyP'; brow = 'up'; o.wide = true; o.fear = .3; }
    } else {   // scene 7: plops on her shore as a plain ball, shakes off, glares; launches at the end
      const fall = seg(T, SB[6], PLOP), land = pulse(T - PLOP, .02, .2);
      const fk = ease.io(fall), from = [M1[0] - DIRJ[0] * .58, M1[1] - DIRJ[1] * .58];   // falls home from where the storm left her (no jump at the cut)
      x = lerp(from[0], M0[0] + .02, fk); y = lerp(from[1], M0[1] - .03, fk); h = .75 * (1 - ease.i(fall)) * (T < PLOP ? 1 : 0);   // the end of the storm's throw: drops in from above the frame
      sx *= 1 + .3 * land; sy *= 1 - .25 * land; rot = T < PLOP ? -1.6 * (1 - fall) : 0;
      const shk = bump(T, SHAKE0, SHAKE0 + .55); rot += .25 * sin(T * 30) * shk; o.jit = [8 * shk * sin(T * 60), 0];
      mouth = T < SHAKE0 ? 'wavyP' : T < GLARE ? 'puffP' : 'flatP'; brow = T < SHAKE0 ? 'worried' : 'angry'; o.lid = T < SHAKE0 + .2 ? .5 : o.lid;
      if (T > GLARE) { o.inside.push(anger(.7 * seg(T, GLARE, GLARE + .25))); o.squint = .5; look = LOOKAT(M0[0], M0[1], J0[0], J0[1]); } else look = [0, .3];
      if (T > SHAKE0 && T < SHAKE0 + 1.0) o.over.push(sweat(-.66, -.45, 1 - seg(T, SHAKE0 + .5, SHAKE0 + 1.0)), sweat(.7, -.2, 1 - seg(T, SHAKE0 + .3, SHAKE0 + .9)));
      // launch: towards the hook position (the loop)
      const ln = ease.io(seg(T, LAUNCH, END)), nose = J0.map((v, i) => v - DIRJ[i] * RB * 2.0);
      if (T > LAUNCH) { x = lerp(x, nose[0], ln); y = lerp(y, nose[1], ln); h = .25 * sin(PI * ln); rot = -.15 * ln; mouth = 'smugP'; brow = 'angry'; sx *= 1 + .08 * ln; sy *= 1 - .06 * ln; look = LOOKAT(x, y, J0[0], J0[1]); }
    }
    // the kit (dust whirl in scene 3; torn off in the storm)
    if (kitOn) {
      o.under.push(cape(kit.cape, t, ripC), bowBack(kit.bow * (1 - ripB), t, ripB > 0 ? [-1.2 * ripB, -1.4 * ripB, -2 * ripB] : null), quiver(kit.bow * (1 - ripB), t));
      o.mid.push(lamCollar(kit.col, ripA));
      if (ripH < 1) o.over.push(mnHelm(kit.helm, t, ripH > 0 ? [-2.4 * ease.i(ripH) - .3 * ripH, -2.6 * ripH, -4 * ripH] : null));
    }
    if (T >= HELM && T < HELM + .9 && window.TL) { /* the flying helmet is logged in draw() */ }
    Object.assign(o, { x, y, h, sx, sy, rot, mouth, brow, mouthK: mk, look, kitOn, ripH });
    return o;
  }
  function drawBall(c, ks, st, b) {
    if (toCam(b.x, b.y, b.h + RB)[2] < .9) return null;   // behind / right at the camera (the low armada shot stands near Japan)
    const p0 = P3(b.x, b.y, 0), pc = P3(b.x, b.y, b.h + RB), r = RB * pc[2];
    if (pc[1] - r > 1920 || pc[0] + r < -10 || pc[0] - r > 1090) return null;   // the ball is out of the frame (no horns peeking in)
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // shadow on the map
    plane(c, ks, b.x, b.y, 0); const g = c.createRadialGradient(0, 0, 0, 0, 0, RB * 1.1); g.addColorStop(0, `rgba(5,10,30,${.45 * cl(1 - b.h / .8)})`); g.addColorStop(1, 'rgba(5,10,30,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(.02, -.02, RB * 1.1, RB * .9, 0, 0, TAU); c.fill();
    c.setTransform(ks, 0, 0, ks, 0, 0);
    FUF.ball(c, Object.assign({}, b, { x: pc[0], y: pc[1] + r, r, air: 0, shadow: 0 }));
    return { x: pc[0], y: pc[1], r };
  }

  // ---------- effects ----------
  function gust(c, T, ks, bc) {   // Japan: a gust of wind + steel glints around her (JT0 … JT1)
    const u = seg(T, JT0 - .1, JT1 + .15); if (u <= 0 || u >= 1) return; c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const ph = u * 2.2 + i / 14, a0 = ph * TAU * 1.2 + i, rr = bc.r * (1.25 + .35 * hash(i * 3)), al = sin(PI * u) * (.5 + .5 * hash(i));
      c.strokeStyle = `rgba(235,250,255,${.8 * al})`; c.lineWidth = bc.r * (.03 + .03 * hash(i)); c.beginPath(); c.ellipse(bc.x, bc.y + bc.r * .1, rr, rr * .45, -.2, a0, a0 + 1.4); c.stroke(); }
    // petals of light = steel sparks where parts lock in
    for (const [t0, px, py] of [[JT0 + .5, -.95, .3], [JT0 + .5, .95, .3], [JT0 + .8, .4, .45], [JT1, 0, -1.6], [JT1 + .05, -.55, -1.85], [JT1 + .05, .55, -1.85]]) {
      const k = pulse(T - t0, .03, .12); if (k < .03) continue; const x = bc.x + px * bc.r, y = bc.y + py * bc.r, s = bc.r * .35 * k;
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${k})`; c.beginPath(); for (let j = 0; j < 8; j++) { const an = j * PI / 4 + T * 3, rr = j % 2 ? s * .18 : s; c.lineTo(x + cos(an) * rr, y + sin(an) * rr); } c.closePath(); c.fill(); c.restore(); }
    c.restore();
  }
  function dustWhirl(c, T, ks, bc, front) {   // Mongolia: a funnel of steppe dust (WH0 … WH1), back half then front half
    const u = seg(T, WH0 - .05, WH1 + .2); if (u <= 0 || u >= 1) return; c.setTransform(ks, 0, 0, ks, 0, 0);
    const k = sin(PI * u);
    for (let i = 0; i < 110; i++) { const lvl = hash(i * 1.7), a = T * (7 + 3 * lvl) + i * 2.4, rr = bc.r * (.9 + .9 * lvl) * (1 + .3 * u), yy = bc.y + bc.r * (1.1 - 2.6 * lvl);
      const sx = cos(a), isFront = sin(a) > 0; if (isFront !== front) continue;
      const x = bc.x + sx * rr, y = yy + sin(a) * rr * .25, s = bc.r * (.05 + .1 * hash(i * 3.3)) * (1 + lvl);
      c.fillStyle = `rgba(${200 + 30 * hash(i) | 0},${160 + 30 * hash(i * 2) | 0},${110 + 20 * hash(i * 5) | 0},${.7 * k * (.5 + .5 * hash(i * 7))})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
    c.strokeStyle = `rgba(235,205,150,${.55 * k})`; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const lvl = i / 7, rr = bc.r * (1 + lvl) * (1 + .3 * u), yy = bc.y + bc.r * (1.1 - 2.6 * lvl), a0 = T * 8 + i; c.lineWidth = bc.r * .05;
      c.beginPath(); c.ellipse(bc.x, yy, rr, rr * .25, 0, front ? a0 % TAU : a0 % TAU + PI, (front ? a0 % TAU : a0 % TAU + PI) + 1.6); c.stroke(); }
    if (front) { const b = pulse(T - WH1, .03, .15); if (b > .03) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,230,170,${.6 * b})`; c.beginPath(); c.arc(bc.x, bc.y, bc.r * (1.4 + 1.2 * (1 - b)), 0, TAU); c.fill(); c.restore(); } }
  }
  // the bomb in flight (THROW → BOOM) in world: from Mongolia's hand to the wall
  const BOMBT = [lerp(WALLP[2][0], WALLP[3][0], .5), lerp(WALLP[2][1], WALLP[3][1], .5)];
  function bombFlight(T, mn) { const u = seg(T, THROW, BOOM); if (u <= 0 || u >= 1) return null; const a = [mn.x + DIRJ[0] * .15, mn.y + DIRJ[1] * .15, mn.h + RB * 1.6];
    return [lerp(a[0], BOMBT[0], u), lerp(a[1], BOMBT[1], u), lerp(a[2], WH * .9, u) + .75 * sin(PI * u), u]; }   // a high arc over the strait
  function drawBombFly(c, T, ks, mn) { const b = bombFlight(T, mn); if (!b) return; const p = P3(b[0], b[1], b[2]), R = Math.max(55, .07 * p[2]);   // owner: a BIG bomb (≥ 110 px across)
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // trail of sparks + smoke
    for (let i = 1; i < 12; i++) { const bb = bombFlight(T - i * .025, mn); if (!bb) break; const q = P3(bb[0], bb[1], bb[2]); c.fillStyle = `rgba(200,190,180,${.35 * (1 - i / 12)})`; c.beginPath(); c.arc(q[0], q[1], R * (.5 + i * .08), 0, TAU); c.fill(); }
    c.save(); c.translate(p[0], p[1]); c.rotate(T * 8); const g = c.createRadialGradient(-R * .35, -R * .35, R * .1, 0, 0, R); g.addColorStop(0, '#8C8478'); g.addColorStop(1, '#2A2622'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.lineWidth = Math.max(1.5, R * .12); c.strokeStyle = INK; c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,200,90,.9)'; c.beginPath(); c.arc(R * .7, -R * .7, R * .35 * (1 + .3 * sin(T * 40)), 0, TAU); c.fill(); c.restore(); c.restore();
    ob(c, 'bomb', p[0], p[1], R);
  }
  // owner 13.12: the blast at the wall is BIG (≈ 1/3 of the frame), stones fly, the camera shakes — sized in screen px, not by distance
  function explosion(c, T, ks) { const u = T - BOOM; if (u < 0 || u > 1.6) return; const p = P3(BOMBT[0], BOMBT[1], WH * .7); if (!p) return; const S = 330;
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // smoke (rises, lingers)
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + hash(i), d = S * (.15 + .8 * ease.o(cl(u / 1.1))) * (.5 + .6 * hash(i * 3));
      const x = p[0] + cos(a) * d, y = p[1] + sin(a) * d * .55 - S * .9 * ease.o(cl(u / 1.5)) * hash(i * 5), rr = S * (.16 + .2 * ease.o(cl(u / .9))) * (.7 + .5 * hash(i * 2));
      c.fillStyle = `rgba(${74 + 40 * hash(i) | 0},${66 + 30 * hash(i) | 0},${60 + 25 * hash(i) | 0},${.85 * cl(u / .12) * (1 - cl((u - .5) / 1.1))})`; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
    // fireball
    const fb = 1 - cl(u / .6); if (fb > 0) { const R = S * (.3 + .7 * ease.o(cl(u / .22))); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], R); g.addColorStop(0, `rgba(255,255,220,${fb})`); g.addColorStop(.35, `rgba(255,200,60,${fb})`); g.addColorStop(.7, `rgba(255,90,20,${.8 * fb})`); g.addColorStop(1, 'rgba(200,40,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], R, 0, TAU); c.fill(); c.restore();
      // comic star burst
      c.fillStyle = `rgba(255,220,80,${fb})`; c.strokeStyle = `rgba(120,30,0,${fb})`; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, rr = R * (i % 2 ? .55 : 1.0) * (.9 + .2 * hash(i)); c.lineTo(p[0] + cos(a) * rr, p[1] + sin(a) * rr * .85); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = `rgba(255,252,225,${fb})`; c.beginPath(); c.arc(p[0], p[1], R * .32, 0, TAU); c.fill(); }
    // wall stones flying out (ballistic, spinning blocks)
    if (u < 1.25) for (let i = 0; i < 20; i++) { const a = -PI / 2 + (hash(i * 9) - .5) * 2.6, v = S * (1.4 + 2.2 * hash(i * 4)), g = S * 4.2;
      const x = p[0] + cos(a) * v * u, y = p[1] + sin(a) * v * u + g * u * u, w = S * (.05 + .07 * hash(i * 2)), o = 1 - cl((u - .95) / .3);
      c.save(); c.globalAlpha = o; c.translate(x, y); c.rotate(hash(i) * 6 + u * (6 + 8 * hash(i * 3)) * (i % 2 ? 1 : -1)); c.fillStyle = i % 3 ? '#B9B2A4' : '#8E877A'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .1);
      c.beginPath(); c.rect(-w / 2, -w * .35, w, w * .7); c.fill(); c.stroke(); c.restore(); }
    // shock ring on the ground
    const sr = cl(u / .45); if (sr < 1) { plane(c, ks, BOMBT[0], BOMBT[1], 0); c.strokeStyle = `rgba(255,240,200,${.8 * (1 - sr)})`; c.lineWidth = .025 * (1 - sr) + .005; c.beginPath(); c.arc(0, 0, .08 + .6 * ease.o(sr), 0, TAU); c.stroke(); c.setTransform(ks, 0, 0, ks, 0, 0); }
    if (u < .9) ob(c, 'boom', p[0], p[1], S * .5);   // the blast + its smoke cloud read for .9 s
  }
  function arrows(c, T, ks, mn) {   // the volley: from the wall to the fleet (VOLLEY → ARROW1)
    const u0 = seg(T, VOLLEY, ARROW1 + .2); if (u0 <= 0 || u0 >= 1) return;
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // owner 13.12: a CLOUD of arrows, well visible: 110 arrows, a high arc over the strait, drawn large (screen length 26–110 px)
    for (let i = 0; i < 110; i++) { const sg = wallSegs[i % wallSegs.length], a = hash(i * 3.3), src = [lerp(sg.a[0], sg.b[0], a), lerp(sg.a[1], sg.b[1], a), WH + .03];
      const tgt = [mn.x + DIRJ[0] * (-.1 - .9 * hash(i * 5)) + LAT[0] * (hash(i * 7) - .5) * 1.6, mn.y + DIRJ[1] * (-.1 - .9 * hash(i * 5)) + LAT[1] * (hash(i * 7) - .5) * 1.6, .1 + .3 * hash(i * 11)];
      const d = hash(i * 13) * .2, u = cl((T - VOLLEY - d) / (ARROW1 - VOLLEY - .05)); if (u <= 0 || u >= 1) continue;
      const pos = k => [lerp(src[0], tgt[0], k), lerp(src[1], tgt[1], k), lerp(src[2], tgt[2], k) + (.65 + .3 * hash(i * 17)) * sin(PI * k)];
      const p = pos(u), q = P3(...p), q2 = P3(...pos(Math.max(0, u - .04))); if (!q || !q2 || q[2] < 0) continue; const ang = Math.atan2(q[1] - q2[1], q[0] - q2[0]), L = cl(q[2] * .16, 26, 110);
      c.save(); c.translate(q[0], q[1]); c.rotate(ang); c.strokeStyle = '#3A2614'; c.lineWidth = Math.max(3, L * .07); c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, 0); c.stroke();
      c.fillStyle = '#D8DCE2'; c.beginPath(); c.moveTo(L * .12, 0); c.lineTo(-L * .05, -L * .06); c.lineTo(-L * .05, L * .06); c.closePath(); c.fill();
      c.fillStyle = i % 2 ? '#F2EEE4' : '#C0392B'; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L * 1.2, -L * .09); c.lineTo(-L * .85, 0); c.lineTo(-L * 1.2, L * .09); c.closePath(); c.fill(); c.restore();
      if (i < 3) ob(c, 'arrow' + i, q[0], q[1], L * .5); }
  }
  // the typhoon: an enormous spiral of cloud coming in from the south, turning; dark sky, rain
  function typhoon(c, T, ks, st) {
    const k = st.storm; if (k <= 0) return;
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // the storm sky: a dark band over the top of the frame
    const sky = c.createLinearGradient(0, 0, 0, 1000); sky.addColorStop(0, `rgba(18,20,36,${.92 * k})`); sky.addColorStop(.55, `rgba(28,32,52,${.7 * k})`); sky.addColorStop(1, 'rgba(28,32,52,0)');
    c.fillStyle = sky; c.fillRect(0, 0, 1080, 1000);
    // the vortex: 3 spiral arms of heavy cloud turning around an eye high in the frame (flattened: a sky disc seen at an angle)
    const cx = 540, cy = 330, rot = -T * 1.3, R = 1050 * (.6 + .4 * ease.o(seg(T, DARK, DARK + 1.2)));
    c.save(); c.translate(cx, cy); c.scale(1, .42);
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 70; i++) { const fr = i / 70, th = rot + arm * TAU / 3 + fr * 4.6, rr = 40 + fr * R, x = cos(th) * rr, y = sin(th) * rr, w = 26 + 150 * fr;
      const lt = .5 + .5 * sin(th * 2 + i);
      c.fillStyle = `rgba(${52 + 40 * lt | 0},${56 + 40 * lt | 0},${78 + 40 * lt | 0},${.55 * k * (1 - fr * .45)})`; c.beginPath(); c.ellipse(x, y, w, w * .7, th, 0, TAU); c.fill(); }
    // the eye (dark) with a pale rim
    c.fillStyle = `rgba(10,12,24,${.8 * k})`; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.strokeStyle = `rgba(200,210,230,${.4 * k})`; c.lineWidth = 10; c.stroke();
    c.restore();
    // lightning in the arms now and then
    const lf = pulse((T - DARK - .7) % 1.3, .02, .08) * (T > DARK + .7 ? 1 : 0); if (lf > .05) { c.strokeStyle = `rgba(235,240,255,${lf})`; c.lineWidth = 5; c.beginPath(); let x = 300 + 500 * hash(Math.floor((T - DARK) / 1.3)), y = 120; c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (hash(j * 7 + x) - .5) * 90; y += 70; c.lineTo(x, y); } c.stroke(); }
    if (window.TL) ob(c, 'typhoon', cx, cy, 380);
  }
  function rain(c, T, ks, st) { const k = st.storm; if (k <= .02) return; c.setTransform(ks, 0, 0, ks, 0, 0); c.strokeStyle = `rgba(210,225,240,${.25 * k})`; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); for (let i = 0; i < 110; i++) { const x = (hash(i * 3.1) * 1300 + T * 900) % 1300 - 110, y = (hash(i * 7.7) * 2100 + T * 2600) % 2100 - 90, L = 30 + 30 * hash(i); c.moveTo(x, y); c.lineTo(x - L * .35, y - L); } c.stroke(); }
  function windStreaks(c, T, ks, st) { const k = st.storm; if (k <= .02) return; c.setTransform(ks, 0, 0, ks, 0, 0); c.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const y = hash(i * 5.3) * 1920, x = ((hash(i * 2.9) * 1500 + T * 1700 * (.6 + hash(i))) % 1500) - 200, L = 160 + 220 * hash(i * 9); c.strokeStyle = `rgba(240,248,255,${.4 * k * hash(i * 4)})`; c.lineWidth = 3 + 4 * hash(i);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - L * .5, y - 30, x - L, y + 10); c.stroke(); } }
  function wrecks(c, T, ks) {   // floating debris after the storm (fades before the loop)
    const k = seg(T, CAPS[0] + .3, CAPS[0] + 1.1) * (1 - seg(T, PLOP, SB[6] + 1.0)); if (k <= 0) return;
    for (let i = 0; i < 26; i++) { const x = M0[0] + DIRJ[0] * (.4 + 1.6 * hash(i * 2.3)) + (hash(i * 5.1) - .5) * 1.0, y = M0[1] + DIRJ[1] * (.4 + 1.6 * hash(i * 2.3)) + (hash(i * 6.7) - .5) * .8;
      plane(c, ks, x + .02 * sin(T + i), y, 0); c.globalAlpha = k; c.fillStyle = i % 4 ? '#6A3E1F' : '#B5562E'; c.strokeStyle = INK; c.lineWidth = .006; c.save(); c.rotate(hash(i) * 6 + T * .3 * (hash(i * 3) - .5)); c.beginPath(); c.rect(-.05, -.008, .1, .016); c.fill(); c.stroke(); c.restore(); }
    c.globalAlpha = 1; c.setTransform(ks, 0, 0, ks, 0, 0); }

  // ---------- captions, plaque, title ----------
  function caption(c, T, ks, who, s, t0, t1, at) {
    const u = seg(T, t0 - .02, t0 + .14), o = 1 - seg(T, t1 + .25, t1 + .4); if (u <= 0 || o <= 0) return;
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.globalAlpha = o; const sc = ease.back(u), size = s.length > 12 ? 82 : s.length > 8 ? 92 : 112;   // «WRONG ANSWER.» stays inside the 5 % margins (overlay check, final 13.12)
    const [fill, ink] = who === 'MN' ? ['#FF3346', '#0A2A66'] : ['#FFFFFF', '#B0102A'];
    ART.txt(c, s, at[0], at[1], { size, fill, ink, stroke: size * .22, scale: sc, rot: who === 'MN' ? -.06 : .04 });
    c.restore();
  }
  function plaque(c, T, ks) {
    const po = 1 - ease.io(seg(T, JT0 - .62, JT0 - .22)); if (po <= 0) return;   // owner 13.12: from frame 0, ~2 s, dissolves (.4 s) before Japan transforms
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.globalAlpha = po; const x = 540, y = 150, w = 230, h = 78;
    c.save(); c.shadowColor = 'rgba(0,10,30,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#2A1C12'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 16); c.fill(); c.restore();
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#5A3A22'); g.addColorStop(1, '#2E1D10'); c.fillStyle = g; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 16); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#E2B23A'; c.beginPath(); c.roundRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, 11); c.stroke();
    ART.txt(c, '1281', x, y + 2, { size: 52, fill: '#FFD86A', ink: '#2A1406', stroke: 9, shadow: false });
    c.restore(); if (window.TL) TL.overlay(c, 'plaque', x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  }
  function title(c, T, ks) { const u = seg(T, TITLE0, TITLE0 + .15), o = 1 - seg(T, END - .45, END - .05); if (u <= 0 || o <= 0) return;   // gone on the last frame
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.globalAlpha = o; const sc = ease.back(u);
    ART.txt(c, 'NO STORM —', 540, 330, { size: 96, fill: '#FFFFFF', ink: '#0B1830', stroke: 20, scale: sc });
    ART.txt(c, 'WHO WINS?', 540, 445, { size: 112, fill: '#FFD43A', ink: '#0B1830', stroke: 22, scale: sc });
    c.restore(); }

  // ---------- the frame ----------
  function stateAt(T) {
    const storm = ease.o(seg(T, DARK, DARK + .5)) * (1 - ease.io(seg(T, SB[6], SB[6] + .6)));
    return { dark: .55 * storm, storm, rough: storm, hz: 0 };
  }
  function draw(c, T, ks = 1, opt = {}) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    setCam(camAt(T)); const st = stateAt(T);
    if (opt.ship) { const sh = FLEET[2], S = shipState(sh, RISE[3] + 1.4); setCam({ p: [S.x, S.y, sh.s * .3], psi: sh.hd + 180 + opt.ship, el: 22, d: sh.s * 2.1, oy: 120, ox: 0, F: 1800 }); }
    HAZE = st.dark > 0 ? [Math.round(lerp(168, 70, st.dark)), Math.round(lerp(205, 80, st.dark)), Math.round(lerp(222, 100, st.dark))] : [168, 205, 222];
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0C4E92'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(1);
    drawMap(c, T, ks, st);
    wrecks(c, T, ks);
    const mn = stMN(T), jp = stJP(T);
    // depth-sorted scene objects
    const items = [];
    if (opt.ship) { drawShip(c, RISE[3] + 1.4 + T * .01, ks, FLEET[2], st); plaque(c, T, ks); return; }
    const lowShot = (T > DROP && T < SB[4]) || (T >= SB[5] && T < SB[6]);   // low shots from Japan's side: the wall + Japan stand behind the camera
    if (!lowShot) items.push({ z: toCam(WCEN[0], WCEN[1], 0)[2] + .05, f: () => drawWall(c, T, ks, st, T > BOOM ? { x: BOMBT[0], y: BOMBT[1], r: .06 } : null) });
    if (!lowShot) for (const a of wallCrew(T)) if (toCam(a.x, a.y, a.h)[2] > .7) items.push({ z: toCam(a.x, a.y, a.h)[2] - .01, f: () => a.kind === 'nobori' ? drawNobori(c, T, ks, a, st) : drawArcher(c, T, ks, a, st) });
    for (const sh of FLEET) { const s = shipState(sh, T); if (s) items.push({ z: toCam(s.x, s.y, 0)[2], f: () => drawShip(c, T, ks, sh, st) }); }
    let mnc = null, jpc = null;
    if (!lowShot) items.push({ z: toCam(jp.x, jp.y, 0)[2] - .03, f: () => { jpc = drawBall(c, ks, st, jp); gust(c, T, ks, jpc); } });
    items.push({ z: toCam(mn.x, mn.y, 0)[2] - .03, f: () => { const bc0 = P3(mn.x, mn.y, mn.h + RB); if (!bc0) return; const bc ={ x: bc0[0], y: bc0[1], r: RB * bc0[2] }; dustWhirl(c, T, ks, bc, false); mnc = drawBall(c, ks, st, mn); dustWhirl(c, T, ks, bc, true); } });
    items.sort((a, b) => b.z - a.z); for (const it of items) if (it.z > .12) it.f();
    // the helmet flying away in the storm (a separate object)
    if (T >= HELM && T < HELM + .95 && mnc) { const u = seg(T, HELM, HELM + .9); c.setTransform(ks, 0, 0, ks, 0, 0); const hx = mnc.x - mnc.r * (2.4 * ease.i(u) + .3 * u), hy = mnc.y - mnc.r * 2.6 * u; ob(c, 'helmet', hx, hy - mnc.r * .9, mnc.r * .7); }
    drawBombFly(c, T, ks, mn); explosion(c, T, ks); arrows(c, T, ks, mn);
    // storm layers
    if (st.storm > 0) { c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(15,20,45,${.12 * st.storm})`; c.fillRect(0, 0, 1080, 1920); }
    rain(c, T, ks, st); windStreaks(c, T, ks, st);
    // flash at the bomb
    const fl = .55 * pulse(T - BOOM, .02, .1); if (fl > .01) { c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,235,190,${fl})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
    // vignette
    c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 980, 620, 540, 980, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(5,15,40,${.32 + .2 * st.storm})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    // captions at the speakers
    if (mnc && T < SB[1]) caption(c, T, ks, 'MN', 'PAY ME!', PAY[0] - .16, PAY[1], [Math.min(560, mnc.x + 40), mnc.y - mnc.r * 1.75]);
    if (jpc && T < SB[1]) caption(c, T, ks, 'JP', 'NO.', NO[0], NO[1], [Math.max(540, jpc.x + 20), jpc.y - jpc.r * 1.75]);
    if (jpc && T > SB[1] && T < SB[2]) caption(c, T, ks, 'JP', 'TRY ME.', TRY[0], TRY[1], [540, Math.max(330, jpc.y - jpc.r * 3.0)]);
    if (mnc && T > SB[2] && T < SB[3]) caption(c, T, ks, 'MN', 'WRONG ANSWER.', WRONG[0], WRONG[1], [540, Math.max(330, mnc.y - mnc.r * 2.6)]);
    plaque(c, T, ks); title(c, T, ks);
  }

  const tlMeta = () => ({ end: END, cuts: [SB[4], SB[5]],scenes: SB.slice(1, -1), firstEvent: .1, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: SB[1], name: 'nose_to_nose' }, { start: JT0, end: JT1, name: 'jp_transform' }, { start: WALL0, end: WALL1, name: 'wall_rises' }, { start: KAT0, end: TRY[1] + .1, name: 'katana_draw' },
      { start: WH0, end: WH1, name: 'mn_dust_whirl' }, ...RISE.map((t, i) => ({ start: t, end: t + 1.3, name: 'ship_rise_' + (i + 1) })), { start: THROW, end: BOOM, name: 'bomb_flight' },
      { start: VOLLEY, end: ARROW1, name: 'arrows' }, ...CAPS.map((t, i) => ({ start: t, end: t + .95, name: 'capsize_' + (i + 1) })), { start: HELM, end: HELM + .9, name: 'helmet_flies' },
      { start: CARRY0, end: PLOP, name: 'thrown_back_home' }, { start: TITLE0, end: END, name: 'question' }],
    effects: [{ start: DROP - .02, end: DROP + .15, name: 'drop_jerk' }, { start: BOOM, end: BOOM + .3, name: 'boom_flash_shake' }, { start: SB[1], end: SB[1] + .34, name: 'fly_to_jp' }, { start: SB[2], end: SB[2] + .3, name: 'fly_to_mn' }, { start: SB[5], end: SB[5] + .4, name: 'orbit_storm' }] });
  return { draw, END, B, SB, tlMeta, camAt, stMN, stJP, FLEET, shipState, dbg: T => { setCam(camAt(T)); return FLEET.map(sh => { const S = shipState(sh, T); return S ? [sh.seed, P3(S.x, S.y, 0).slice(0, 2).map(Math.round), +toCam(S.x, S.y, 0)[2].toFixed(2)] : [sh.seed, null]; }); } };
})();
