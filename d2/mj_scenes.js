// d2/mj_scenes.js — space_moon_jump_1 «HOW BIG IS THE MOON?» (STORYBOARD_space_moon_jump_1.md). The Moon hops over the Earth and lands on
// Australia → the USA → Europe, always at its honest size. Map C (satellite, d2/sat_scenes.js); the Moon ball, shades, rulers, glitch from
// d2/moon_scenes.js (space_moon_australia_1); faces only from faces_lib (d2/face_sprites.js); the splat «лепёшка» from d2/ball_rig.js.
// Track: music_lib/FUNK MANDALA (Slowed) - Dj Samir.mp3 from 4.262 s: drop 5.262 → video 1.000; beat .58592 s, bar = 4 beats,
// kicks at bar + 0 / 1.5 / 2.5 beats (music_lib/записи/funk_mandala_beats.json). Every hit sits on a kick.
// HONEST SCALE (task): Moon diameter on screen = 3475 km × (px per km of the Web-Mercator map at the latitude of the landing centre);
// it never changes while it lies on a country (only the 0.1 s squash of the hit). Balls have a fixed size in km (they scale with the map).
// MJ.draw(c, T) draws at 1080×1920 (call MJ.prepare(T) first: satellite tiles).
window.MJ = (() => {
  const { ease, cl, seg, lerp, INK } = ART, TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, exp = Math.exp, abs = Math.abs, D2R = PI / 180;
  const hash = RIG.hash, sm = (T, a, b) => ease.io(seg(T, a, b)), eoc = x => 1 - (1 - x) ** 3;
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const { MERC: P, toS, prepareSat, drawSat } = SAT.api;

  // ================= beat grid =================
  const BEAT = .58592, B0 = 1.0, gb = k => B0 + k * BEAT;
  const DROP = gb(0);
  const TOUCH = [gb(1.5), gb(10.5), gb(20)];          // 1.879 · 7.152 · 12.719 — all on kicks
  const RA = [gb(2.5), gb(12)], RB = [gb(3), gb(12.5)]; // ruler stamps: Moon diameter, then the ground line
  const LIFT = [gb(5), gb(14.5), gb(22)];              // 3.930 · 9.496 · 13.891 — the Moon hops up, the splats show
  const JUMP = [gb(8), gb(17.5)];                      // 5.687 · 11.254 — scene cuts by camera flight
  const LOOP = gb(27.5), END = gb(30.5);               // 17.113 · 18.871
  const SCENES = [JUMP[0], JUMP[1], LOOP];
  const FLY = .8;                                      // camera flight time of a jump (the Moon then comes down onto the target)

  // ================= geography (Mercator world units of map C, 65536 = 360°) =================
  const WU = 65536, WPK = WU / 40075.017;              // world units per km on the equator
  const X = lon => P.x(lon), Y = lat => P.y(lat);
  const lonOf = x => x / WU * 360 - 180, latOf = y => Math.atan(Math.sinh(PI * (1 - 2 * y / WU))) / D2R;
  const kpx = (cam, lat) => cam.s * WPK / cos(lat * D2R);          // screen px per km at a latitude
  const MDw = lat => 3475 * WPK / cos(lat * D2R);                  // the honest Moon diameter in world units at a latitude
  // landings: centre (lon unwrapped eastward: AU 133.4 → US 261.4 → EU 372 → AU 493.4 at the loop) and the Moon's diameter on screen
  const L = [{ lon: 133.4, lat: -25.5, D: 700, ox: 540, oy: 960 },  // Australia (centre of the mainland, as space_moon_australia_1)
    { lon: -98.6 + 360, lat: 39.5, D: 720, ox: 540, oy: 960 },      // USA (centre of the contiguous states)
    { lon: 12 + 360, lat: 50.5, D: 960, ox: 590, oy: 1010 }];       // Europe: 50.5° N 12° E (Germany–Czechia), task
  const sOf = l => l.D / MDw(l.lat);
  const SP = [113.15, -26.15], CB = [153.64, -28.64];               // Steep Point, Cape Byron (Geoscience Australia)
  const PA = [-123.74, 38.95], OC = [-75.08, 38.34];                // Point Arena, Ocean City MD (task)
  const CITY = { Madrid: [-3.70, 40.42], Lisbon: [-9.14, 38.72], Moscow: [37.62, 55.76], Warsaw: [21.01, 52.23], Paris: [2.35, 48.86], London: [-0.13, 51.51], Rome: [12.50, 41.90], Kyiv: [30.52, 50.45] };
  const hav = (a, b) => { const dl = (b[1] - a[1]) * D2R, dn = (b[0] - a[0]) * D2R, h = sin(dl / 2) ** 2 + cos(a[1] * D2R) * cos(b[1] * D2R) * sin(dn / 2) ** 2; return 2 * 6371.0088 * Math.asin(Math.sqrt(h)); };
  const EUC = [12, 50.5], MOON_RKM = 1737;
  const toSW = (cam, lon, lat) => { let x = X(lon); x += Math.round((cam.cx - x) / WU) * WU; return toS(cam, x, Y(lat)); };   // nearest copy of the world

  // ================= camera =================
  const K = {
    HOOK: { lon: L[0].lon, lat: L[0].lat, s: sOf(L[0]), ox: 540, oy: 1320 },
    L1: { lon: L[0].lon, lat: L[0].lat, s: sOf(L[0]), ox: 540, oy: 960 },
    A2: { lon: L[1].lon, lat: L[1].lat, s: sOf(L[1]), ox: 540, oy: 1150 }, L2: { lon: L[1].lon, lat: L[1].lat, s: sOf(L[1]), ox: 540, oy: 960 },
    A3: { lon: L[2].lon, lat: L[2].lat, s: sOf(L[2]), ox: 590, oy: 1060 }, L3: { lon: L[2].lon, lat: L[2].lat, s: sOf(L[2]), ox: 590, oy: 1010 },
    HOOK2: { lon: L[0].lon + 360, lat: L[0].lat, s: sOf(L[0]), ox: 540, oy: 1320 } };
  const mixK = (a, b, k, dip = 0) => ({ lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), s: exp(lerp(Math.log(a.s), Math.log(b.s), k)) * (1 - dip * sin(PI * k)), ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k) });
  function camKey(T) {
    if (T < DROP) return K.HOOK;
    if (T < TOUCH[0]) return mixK(K.HOOK, K.L1, sm(T, DROP, TOUCH[0]));
    if (T < JUMP[0]) return K.L1;
    if (T < JUMP[0] + FLY) return mixK(K.L1, K.A2, sm(T, JUMP[0], JUMP[0] + FLY), .35);           // whip over the Pacific
    if (T < TOUCH[1]) return mixK(K.A2, K.L2, sm(T, JUMP[0] + FLY, TOUCH[1]));
    if (T < JUMP[1]) return K.L2;
    if (T < JUMP[1] + FLY) return mixK(K.L2, K.A3, sm(T, JUMP[1], JUMP[1] + FLY), .3);            // over the Atlantic
    if (T < TOUCH[2]) return mixK(K.A3, K.L3, sm(T, JUMP[1] + FLY, TOUCH[2]));
    if (T < LOOP) return K.L3;
    return mixK(K.L3, K.HOOK2, sm(T, LOOP, END), .3);                                                // the loop: back to the hook over Asia
  }
  function camAt(T) {
    const k = camKey(T); let z = 1, ox = k.ox, oy = k.oy;
    // hits: a push +5 % in .15 s and back in .45 s (lupa, hide2 camAt); Europe stronger: +8 %, a .3 s shake, holds +2 %
    for (let i = 0; i < 3; i++) { const q = T - TOUCH[i]; if (q >= 0 && q < .6) { const p = q < .15 ? eoc(q / .15) : 1 - ease.io(seg(q, .15, .6)); z *= 1 + (i < 2 ? .05 : .08) * p; } }
    { const q = T - TOUCH[2]; if (q >= 0) { if (q < .3) { const d = 1 - q / .3; ox += 22 * d * sin(q * 97); oy += 16 * d * cos(q * 83); } if (T < LOOP) z *= 1 + .02 * sm(T, TOUCH[2] + .15, TOUCH[2] + .6); } }
    // the frame always moves a little (period = the clip → seamless loop); never below the base framing
    const ph = TAU * T / END; z *= 1.006 + .006 * sin(ph); ox += 5 * sin(ph * 2); oy += 4 * cos(ph);
    const cam = { cx: X(k.lon), cy: Y(k.lat), s: k.s * z, ox, oy, z, lat: k.lat };
    // owner 19.12 (small balls → the camera): Portugal ×2 on its sigh + smirk (in .15 s, hold, back .3 s); the seven splats wide .6 s, then ×1.8 onto DE/FR/PL, held until they gather
    const kPT = T < FOCUS.pt[0] ? 0 : T < FOCUS.pt[1] ? eoc(seg(T, FOCUS.pt[0], FOCUS.pt[0] + .15)) : 1 - ease.io(seg(T, FOCUS.pt[1], FOCUS.pt[1] + .3));
    if (kPT > 0) { const P = BID('PT'), rs = P.rkm * WPK / cos(P.at[1] * D2R) * cam.s; focus(cam, FOCUS.ptW, 360 / (2 * rs), kPT, [540, 960]); }   // zoom so the PT ball is 360 px (a third of the frame) — ≈ ×4.5   // owner 19.12 (2nd): Portugal in the centre, ×3, held 1.0 s
    const kSP = sm(T, FOCUS.sp[0], FOCUS.sp[1]) * (1 - sm(T, LOOP, LOOP + .5));
    focus(cam, FOCUS.spW, 1.8, kSP, [540, 1060]);
    return cam;
  }
  // zoom the camera ×Z (blend k) about world point W, carrying W's screen point toward tgt
  function focus(cam, W, Z, k, tgt) { if (k <= 0) return; const F = toS(cam, W[0], W[1]), t = [lerp(F[0], tgt[0], k), lerp(F[1], tgt[1], k)], zz = lerp(1, Z, k);
    cam.s *= zz; cam.z *= zz; cam.ox = t[0] - (W[0] - cam.cx) * cam.s; cam.oy = t[1] - (W[1] - cam.cy) * cam.s; }

  // ================= the Moon =================
  // pose = screen x, y, r; on the ground r = the honest radius at the ground latitude
  const HOOKP = { x: 540, y: 620, r: 378 };
  const HOVER = [{ dx: 300, dy: -500, f: 1.05 }, { dx: 300, dy: -500, f: 1.05 }, null];   // the face stays under the title (p.7)   // S1 / S2: up-right, the splat shows; S3: own pose (top right)
  const EUHOV = { x: 850, y: 425, r: 300 };
  const fallP = (T, a, b, brake = .4) => { const d = b - a, q = seg(T, a, b), qa = Math.max(.05, (d - brake) / d); return q < qa ? .78 * (q / qa) ** 1.6 : .78 + .22 * ease.o((q - qa) / (1 - qa)); };
  const lerpP = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k) });
  function groundOf(T) {   // the Moon's ground point (lon unwrapped, lat)
    if (T < JUMP[0]) return [L[0].lon, L[0].lat];
    if (T < TOUCH[1]) { const k = sm(T, JUMP[0], JUMP[0] + FLY); return [lerp(L[0].lon, L[1].lon, k), lerp(L[0].lat, L[1].lat, k)]; }
    if (T < JUMP[1]) return [L[1].lon, L[1].lat];
    if (T < TOUCH[2]) { const k = sm(T, JUMP[1], JUMP[1] + FLY); return [lerp(L[1].lon, L[2].lon, k), lerp(L[1].lat, L[2].lat, k)]; }
    return [L[2].lon, L[2].lat];
  }
  const sway = (T, h) => { const tau = T < LOOP ? T : T - END; return { x: h * 10 * sin(tau * 2.3), y: h * 8 * sin(tau * 1.7 + 1) }; };
  function moonAt(T, cam) {
    const gl = groundOf(T), g = toSW(cam, gl[0], gl[1]), rG = MDw(gl[1]) / 2 * cam.s, ground = { x: g[0], y: g[1], r: rG };
    const air = (o, f) => ({ x: g[0] + o.dx, y: g[1] + o.dy, r: rG * f });
    let p, h = 0, phase = 'ground', land = -1;
    if (T < DROP) { p = { ...HOOKP }; h = 1; phase = 'hook'; }
    else if (T < TOUCH[0]) { p = lerpP(HOOKP, ground, fallP(T, DROP, TOUCH[0])); h = 1 - fallP(T, DROP, TOUCH[0]); phase = 'dive'; }
    else if (T < LIFT[0]) { p = ground; land = 0; }
    else if (T < JUMP[0]) { const k = eoc(seg(T, LIFT[0], LIFT[0] + .35)), o = HOVER[0]; p = air({ dx: o.dx * k, dy: o.dy * k }, lerp(1, o.f, k)); h = .5 * k; phase = 'hover'; }
    else if (T < TOUCH[1]) { const r = flight(T, 0); p = air(r.o, r.f); h = r.h; phase = 'fly'; }
    else if (T < LIFT[1]) { p = ground; land = 1; }
    else if (T < JUMP[1]) { const k = eoc(seg(T, LIFT[1], LIFT[1] + .35)), o = HOVER[1]; p = air({ dx: o.dx * k, dy: o.dy * k }, lerp(1, o.f, k)); h = .5 * k; phase = 'hover'; }
    else if (T < TOUCH[2]) { const r = flight(T, 1); p = air(r.o, r.f); h = r.h; phase = 'fly'; }
    else if (T < LIFT[2]) { p = ground; land = 2; }
    else if (T < LOOP) { p = lerpP(ground, EUHOV, eoc(seg(T, LIFT[2], LIFT[2] + .4))); h = .5 * eoc(seg(T, LIFT[2], LIFT[2] + .4)); phase = 'hover'; }
    else { const k = sm(T, LOOP, END); p = lerpP(EUHOV, HOOKP, k); p.y -= 40 * sin(PI * k); p.r *= 1 + .12 * sin(PI * k); h = lerp(.5, 1, k); phase = 'loop'; }
    const sw = sway(T, h); p.x += sw.x; p.y += sw.y;
    // the hit: squash to .7 height in .1 s (volume kept), back to round in .3 s (the Moon's force — not a pancake)
    let sy = 1; for (let i = 0; i < 3; i++) { const u = T - TOUCH[i]; if (u >= 0 && u < .4) sy = u < .1 ? 1 - .3 * ease.o(u / .1) : .7 + .3 * ease.o(seg(u, .1, .4)); }
    return { ...p, h, sy, sx: 1 / sy, g: ground, phase, land, ang: .25 * sin(TAU * T / END) };
  }
  // a jump from landing i to i+1: up-right from the hover, high (a little bigger, nearer the camera) while the camera flies, then down with a brake
  function flight(T, i) {
    const J = JUMP[i], Tt = TOUCH[i + 1], o0 = HOVER[i], hi = i ? { dx: 60, dy: -1000, f: 1.1 } : { dx: 60, dy: -900, f: 1.35 }, F0 = Math.max(J + FLY, Tt - .4);   // high until the last .4 s (the brake): the target ball(s) stay visible
    if (T < J + FLY) { const k = ease.io(seg(T, J, J + FLY)); return { o: { dx: lerp(o0.dx, hi.dx, k), dy: lerp(o0.dy, hi.dy, k) - 80 * sin(PI * k) }, f: lerp(o0.f, hi.f, k) + .1 * sin(PI * k), h: lerp(.5, 1, k) }; }
    if (T < F0) return { o: { dx: hi.dx, dy: hi.dy }, f: hi.f, h: 1 };
    const p = fallP(T, F0, Tt); return { o: { dx: lerp(hi.dx, 0, p), dy: lerp(hi.dy, 0, p) }, f: lerp(hi.f, 1, p), h: 1 - p };
  }

  // ================= balls (fixed size in km; ground point on their country) =================
  const FC = { AU: ['#012169', '#E4002B', '#FFFFFF'], US: ['#B22234', '#FFFFFF', '#3C3B6E'], DE: ['#141414', '#DD0000', '#FFCE00'], FR: ['#002395', '#FFFFFF', '#ED2939'],
    GB: ['#012169', '#C8102E', '#FFFFFF'], IT: ['#009246', '#FFFFFF', '#CE2B37'], PL: ['#FFFFFF', '#DC143C'], ES: ['#AA151B', '#F1BF00'], UA: ['#0057B7', '#FFD700'], PT: ['#006600', '#FF0000', '#FFE900'] };
  const FLAGDX = { ES: -.32 };   // Spain: the arms slide left, the face sits on clean yellow (owner 19.12)
  const flagOf = id => (c, r) => { const fw = 2 * r * (FUA.BALLW[id] || Math.max(1, FUA.ASP[id] * .82)); FUA.FLAG[id](c, -fw / 2 + (FLAGDX[id] || 0) * r, -r, fw, 2 * r, { ball: true }); };
  // EU: r 200 km; every ball under the Moon has its whole circle ≤ 1737 km from 50.5 N 12 E, Portugal's whole circle outside (scale sheet 3)
  const BALLS = [
    { id: 'AU', at: [133.4, -25.5], rkm: 596, land: 0, seed: 4 },
    { id: 'US', at: [-98.6 + 360, 39.5], rkm: 555, land: 1, seed: 6, run: [-98.6 + 360 + 6.5, 39.2] },
    { id: 'DE', at: [9.6 + 360, 50.4], rkm: 200, land: 2, seed: 11, gs: 4 },
    { id: 'PL', at: [19.4 + 360, 51.7], rkm: 200, land: 2, seed: 12, gs: 6 },
    { id: 'FR', at: [2.4 + 360, 46.4], rkm: 200, land: 2, seed: 13, gs: 5 },
    { id: 'GB', at: [-1.7 + 360, 52.5], rkm: 200, land: 2, seed: 14, gs: 0 },
    { id: 'IT', at: [12.6 + 360, 42.9], rkm: 200, land: 2, seed: 15, gs: 3 },
    { id: 'ES', at: [-0.9 + 360, 41.3], rkm: 200, land: 2, seed: 16, gs: 1 },
    { id: 'UA', at: [25.6 + 360, 48.9], rkm: 200, land: 2, seed: 17, gs: 2 },
    { id: 'PT', at: [-8.8 + 360, 37.12], rkm: 170, land: 2, seed: 18, outside: true }];
  // splat timeline of a ball: impact at TOUCH, shows at LIFT, eyes .7 s (Europe ≥ 1.2 s), gather .5 s (Europe staggered), pop + shake ≈ .7 s
  const gatherOf = b => { const l = LIFT[b.land], g0 = b.land < 2 ? l + .7 : l + 2.0 + .09 * b.gs; return [g0, g0 + .5]; };   /* EU: wide .6 s + push ×1.8, then gather (owner 19.12) */
  const centreW = b => [X(b.at[0]), Y(b.at[1]) - b.rkm * WPK / cos(b.at[1] * D2R)];
  const BID = id => BALLS.find(b => b.id === id), avgW = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const FOCUS = { pt: [TOUCH[2] + .13, TOUCH[2] + 1.28], ptW: centreW(BID('PT')), sp: [LIFT[2] + 1.0, LIFT[2] + 1.85], spW: avgW(['DE', 'FR', 'PL'].map(id => centreW(BID(id)))) };
  function ballPos(b, T, cam) {
    let ll = b.at;
    if (b.run && T >= TOUCH[1] - .75 && T < TOUCH[1]) { const k = ease.io(seg(T, TOUCH[1] - .75, TOUCH[1] - .15)); ll = [lerp(b.at[0], b.run[0], k), lerp(b.at[1], b.run[1], k)]; }
    else if (b.run && T >= TOUCH[1]) ll = b.run;
    const p = toSW(cam, ll[0], ll[1]), r = b.rkm * kpx(cam, ll[1]);
    return { x: p[0], y: p[1], r, ll };
  }

  // ---- faces: [t, eyes, mouth, look] keys; eyes/mouth are faces_lib part names (open mouths ≤ .5 s, stop-list p.10) ----
  const E = (emo, v) => `${emo}_${v}_eyes`, Mo = (emo, v) => `${emo}_${v}_mouth`;
  // FACES: before the hit (absolute time); POST: after the ball popped back (time since the pop + .35 s of a dazed face)
  const FACES = {
    AU: [[0, E('shock', 1), 'talk_O', [0, -1]], [.3, E('shock', 1), 'talk_U', [0, -1]], [TOUCH[0] - .45, E('horror', 2), Mo('horror', 2), [0, -1]], [TOUCH[0] - .05, E('shock', 1), 'talk_O', [0, -1]]],
    US: [[0, 'idle', 'talk_rest', null], [JUMP[0] + .6, E('shock', 2), 'talk_U', [-.3, -1]], [TOUCH[1] - .75, E('horror', 1), Mo('horror', 1), [-.6, -.6]], [TOUCH[1] - .3, E('horror', 1), 'talk_M2', [-.6, -.8]]],
    DE: [[0, E('shock', 2), 'talk_M', [0, -1]], [TOUCH[2] - .4, E('shock', 2), Mo('shock', 2), [0, -1]]],
    PL: [[0, E('horror', 3), 'talk_U', [-.3, -1]], [TOUCH[2] - .35, E('horror', 3), Mo('horror', 3), [-.3, -1]]],
    FR: [[0, E('cry', 2), 'talk_M2', [.2, -1]], [TOUCH[2] - .45, E('cry', 2), Mo('cry', 2), [.2, -1]]],
    GB: [[0, E('shock', 3), 'talk_U', [.4, -1]], [TOUCH[2] - .45, E('shock', 3), Mo('shock', 3), [.4, -1]]],
    IT: [[0, E('cry', 3), 'talk_M2', [0, -1]], [TOUCH[2] - .3, E('cry', 3), Mo('cry', 3), [0, -1]]],
    ES: [[0, E('horror', 2), 'talk_FV', [.4, -1]], [TOUCH[2] - .3, E('horror', 2), Mo('horror', 2), [.4, -1]]],
    UA: [[0, E('horror', 1), 'talk_FV', [-.5, -1]], [TOUCH[2] - .4, E('horror', 1), Mo('horror', 1), [-.5, -1]]],
    PT: [[0, E('shock', 3), 'talk_rest', [.6, -.9]], [TOUCH[2] + .15, 'idle_closed', 'talk_O', [0, 0]], [TOUCH[2] + .6, 'idle_closed', 'talk_U', [0, 0]], [TOUCH[2] + .75, E('smirk', 2), Mo('smirk', 2), [.7, -.2]]],
  };
  const POST = {
    AU: [[0, E('anger', 1), Mo('anger', 1), [.4, -.6]], [.45, E('anger', 1), 'talk_M', [.6, -.5]], [1.1, 'idle', 'talk_rest', null]],
    US: [[0, E('cry', 1), Mo('cry', 1), [0, -.5]], [.4, E('cry', 1), 'talk_U', [0, -.4]]],
    DE: [[0, E('anger', 2), 'talk_M', [.3, -.6]]], PL: [[0, E('cry', 2), Mo('cry', 2), [0, -.3]], [.4, E('cry', 2), 'talk_U', [0, -.3]]],
    FR: [[0, E('anger', 3), 'talk_M2', [.3, -.5]]], GB: [[0, E('anger', 1), 'talk_I', [.5, -.4]]], IT: [[0, E('shock', 1), 'talk_I', [0, -.5]]],
    ES: [[0, E('cry', 1), Mo('cry', 1), [.3, -.3]], [.4, E('cry', 1), 'talk_rest', [.3, -.3]]], UA: [[0, E('anger', 2), Mo('anger', 2), [-.4, -.4]], [.4, E('anger', 2), 'talk_FV', [-.4, -.4]]] };
  const LOOPAU = [[END - .9, E('shock', 1), 'talk_U', [0, -1]], [END - .2, E('shock', 1), 'talk_O', [0, -1]]];   // open «O» .2 s here + .3 s at frame 0 = .5 s across the loop   // Australia sees the Moon coming back (= the hook)
  // the Moon: smirk in flight and on the landing, idle with blinking between them (task)
  const MOONF = [[0, 'smirk', 1, [0, .7]], [TOUCH[0] + .6, 'idle', 0, null], [LIFT[0], 'smirk', 2, [-.2, .8]], [JUMP[0] + .3, 'smirk', 2, [.6, .3]],
    [TOUCH[1] + .6, 'idle', 0, null], [LIFT[1], 'smirk', 3, [-.3, .8]], [JUMP[1] + .3, 'smirk', 3, [.6, .4]], [TOUCH[2] + .1, 'smirk', 3, [-.9, .5]], [TOUCH[2] + .6, 'idle', 0, null], [LIFT[2], 'smirk', 1, [-.6, .7]], [LOOP + .4, 'smirk', 1, [0, .7]]];
  const DAZE = ['talk_M', 'talk_U', 'talk_M2', 'talk_FV', 'talk_rest', 'talk_smile', 'talk_M2'];   // dazed mouths differ (≤ 30 % alike, p.10)
  const keyAt = (keys, T) => { let k = keys[0]; for (const q of keys) if (T >= q[0]) k = q; return k; };
  function faceOpts(B, T) {
    let k = keyAt(FACES[B.id], T), u = T - k[0], first = k === FACES[B.id][0];
    if (!B.outside && B.land >= 0 && T >= TOUCH[B.land]) { const g1 = gatherOf(B)[1], v = /(\d)_eyes/.exec(keyAt(FACES[B.id], TOUCH[B.land] - .01)[1]);
      if (T < g1 + .35) { k = [g1, E('shock', v ? +v[1] : 1), B.land < 2 ? 'talk_M' : DAZE[B.gs % DAZE.length], [0, 0]]; u = T - g1; first = false; }
      else { const q = keyAt(POST[B.id], T - g1 - .35); k = [g1 + .35 + q[0], q[1], q[2], q[3]]; u = T - k[0]; first = false; } }
    if (B.id === 'AU' && T >= LOOPAU[0][0]) { k = keyAt(LOOPAU, T); u = T - k[0]; }
    let eyes = k[1], look = k[3];
    if (eyes === 'idle') { const bl = FSPR.blink(T, B.seed); eyes = bl.eyes; look = bl.look; }
    return { eyes, mouth: k[2], look: look || [0, 0], s: first ? 0 : RIG.click(u) };
  }

  // ================= drawing helpers =================
  const onBall = (c, b, fn) => { c.save(); c.translate(b.x, b.y - (b.air || 0)); c.rotate(b.rot || 0); c.scale(b.sx || 1, b.sy || 1); c.translate(0, -b.r); fn(c, b.r); c.restore(); };
  function drawBall(c, B, T, cam) {
    const p = ballPos(B, T, cam), f = faceOpts(B, T), v = RIG.vol(f.s), br = .015 * sin(T * 2.7 + B.seed);
    const b = { id: B.id, x: p.x, y: p.y, r: p.r, t: T, air: 0, rot: 0, sx: v.sx - br, sy: v.sy + br, look: f.look, inside: [], over: [], props: [], shadow: 1 };
    if (FLAGDX[B.id]) { b.flagDraw = flagOf(B.id); b.faceOff = [0, 0]; }
    // the US run: a hop-run with stretch and lean
    if (B.run && T >= TOUCH[1] - .75 && T < TOUCH[1] - .1) { const u = seg(T, TOUCH[1] - .75, TOUCH[1] - .15); b.air = .35 * p.r * abs(sin(3 * PI * u)); b.rot = .22; b.sy += .08 * abs(sin(3 * PI * u)); b.sx -= .06 * abs(sin(3 * PI * u)); }
    // shock tremble (shock / horror eyes)
    if (/^(shock|horror)/.test(f.eyes)) b.x += .02 * p.r * sin(T * 95 + B.seed);
    // after the splat: pop into the ball, hop, the head shakes it off
    const [g0, g1] = gatherOf(B); if (B.land >= 0 && !B.outside && T >= g1) { const q = RIG.unsplat(T - g1), w = RIG.vol(q.s); b.sx *= w.sx; b.sy *= w.sy; b.air += q.air * p.r; b.rot += q.rot; }
    FSPR.ball(c, b, 'calm', 1, { eyes: f.eyes, mouth: f.mouth, look: f.look });
    if (B.id === 'AU') onBall(c, b, (cc, r) => MOON.shades(1, T)(cc, r));   // shades pushed up on the forehead (shock all clip)
    if (window.TL) TL.box(c, 'ball_' + B.id, p.x - p.r, p.y - 2 * p.r - b.air, p.x + p.r, p.y - b.air);
    if (window.MJ_BOX) MJ_BOX.push({ id: B.id, x: p.x, y: p.y - p.r - b.air, r: p.r });   // faces sheet (d2/mj.html faceSheet)
    return b;
  }
  function drawSplat(c, B, T, cam) {
    const p = ballPos(B, T, cam), [g0, g1] = gatherOf(B), t0 = TOUCH[B.land], v = /(\d)_eyes/.exec(keyAt(FACES[B.id], t0 - .01)[1]);
    const ev = E('shock', v ? +v[1] : 1); let eb = null;
    RIG.splat(c, { x: p.x, y: p.y, r: p.r, u: T - t0, t: T, flagDraw: flagOf(B.id), cols: FC[B.id], gather: [g0 - t0, g1 - t0],
      eyes: (cc, o) => { const j = [.03 * o.r * sin(T * 83 + B.seed), .03 * o.r * cos(T * 71 + B.seed)], w = 1.55 * o.r * lerp(1.12, 1, o.kg) * o.e;
        if (w > 2) { FSPR.part(cc, ev, o.x + j[0], o.y + j[1] - .05 * o.r, w); const m = cc.getTransform(), P = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], a = P(o.x - w / 2, o.y - .05 * o.r - .3 * w), b2 = P(o.x + w / 2, o.y - .05 * o.r + .3 * w); eb = [a[0], a[1], b2[0], b2[1]]; } } });
    if (window.TL) { TL.box(c, 'splat_' + B.id, p.x - 2.2 * p.r, p.y - 1.3 * p.r, p.x + 2.2 * p.r, p.y); if (eb) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); TL.box(c, 'eyes_' + B.id, ...eb); c.restore(); } }   // the eyes lie on the splat (registered after it)
  }
  // which state a ball is in: 'ball' | 'hidden' (under the landed Moon) | 'splat' | 'ball' again after the gather
  function stateOf(B, T) {
    if (B.outside || B.land < 0) return 'ball';
    if (T < TOUCH[B.land]) return 'ball';
    if (T < LIFT[B.land]) return 'hidden';
    return T < gatherOf(B)[1] ? 'splat' : 'ball';
  }

  // ================= rulers: «3,475 km» over the Moon, the ground line under it (AU: Steep Point → Cape Byron, US: Point Arena → Ocean City) =================
  function rulers(c, cam, M, T, i) {
    if (i > 1 || T < RA[i] || T >= LIFT[i] + .25) return;
    const fade = 1 - seg(T, LIFT[i], LIFT[i] + .25), [A, B, lab] = i ? [PA, OC, '~4,200 km'] : [SP, CB, '~4,000 km'];
    { const k = eoc(seg(T, RA[i], RA[i] + .14)), x0 = M.x - M.r, x1 = M.x + M.r, y = M.y - M.r - 52;
      MOON.dashed(c, x0, y, M.y, fade * k); MOON.dashed(c, x1, y, M.y, fade * k);
      const xm = (x0 + x1) / 2, h = (x1 - x0) / 2 * k; MOON.arrowLine(c, xm - h, xm + h, y, fade);
      MOON.stampLabel(c, '3,475 km', xm, y - 50, RA[i], T, 58, fade); if (window.TL && k > .9) TL.box(c, 'ruler_moon', x0, y - 14, x1, y + 24); }
    { const k = eoc(seg(T, RB[i], RB[i] + .14)), pa = toSW(cam, ...A), pb = toSW(cam, ...B), y = M.y + M.r + 110;
      for (const p of [pa, pb]) { MOON.dashed(c, p[0], p[1], y, fade * k); c.save(); c.globalAlpha *= fade * k; c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(p[0], p[1], 11, 0, TAU); c.fill(); c.stroke(); c.restore(); }
      const xm = (pa[0] + pb[0]) / 2, h = (pb[0] - pa[0]) / 2 * k; MOON.arrowLine(c, xm - h, xm + h, y, fade);
      MOON.stampLabel(c, lab, xm, y + 97 > 1490 ? y - 50 : y + 64, RB[i], T, 58, fade); /* never into the YouTube UI zone (y > 1500): then above its arrow */ if (window.TL && k > .9) TL.box(c, 'ruler_ground', pa[0], y - 14, pb[0], y + 24); }
  }

  // ================= title «HOW BIG IS THE MOON? 🌕» — the 🌕 is our Moon surface (no emoji font in the cloud) =================
  // the title fades out (.2 s) while the Moon's face passes under it (rising / falling / the Portugal push) — text never over a face (p.7)
  const faceHitsTitle = T => { const M = moonAt(T, camAt(T)), R = M.r / 1.035, sx = M.sx || 1, sy = M.sy || 1;
    return M.x - .62 * R * sx < 800 && M.x + .62 * R * sx > 240 && M.y - .5 * R * sy < 274 && M.y + .7 * R * sy > 80; };
  function titleAlpha(T) { if (faceHitsTitle(T)) return 0; let d = .2; for (let i = 1; i <= 12; i++) { const q = i / 60; if (faceHitsTitle(T - q) || faceHitsTitle(T + q)) { d = q; break; } } return ease.io(d / .2); }
  function title(c, T) {
    const a = titleAlpha(T); if (a < .01) return; c.save(); c.globalAlpha = a;
    ART.txt(c, 'HOW BIG IS', 540, 144, { size: 74, stroke: 15 });   // top of the text below the 5 % margin (96 px)
    const w = MOON.textW('THE MOON?', 74), x = 540 - 38; ART.txt(c, 'THE MOON?', x, 236, { size: 74, stroke: 15 });
    const ex = x + w / 2 + 50, ey = 212, er = 33; c.save(); c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.clip(); c.translate(ex, ey); c.rotate(.2 * sin(T * 1.3)); c.drawImage(MOON.surface(), -er, -er, 2 * er, 2 * er); c.restore();
    c.save(); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.stroke(); c.restore();
    if (window.TL) TL.overlay(c, 'title', x - w / 2 - 10, 100, ex + er + 6, 270);   // the real bounds (text + the little Moon)
    c.restore();
  }

  // ================= frame =================
  const camsOf = T => { const cam = camAt(T); const out = [cam]; const prev = camAt(Math.max(0, T - 1 / 60)), v = Math.hypot((cam.cx - prev.cx) * cam.s, (cam.cy - prev.cy) * cam.s);
    if (v > 25) for (let i = 1; i < 6; i++) out.push(camAt(Math.max(0, T - i / 6 / 30)));   // motion blur over a 1/30 s shutter in the fast flights
    return out; };
  async function prepare(T) { await MOON.loadMaria(); await FSPR.ready(); T = cl(T, 0, END - 1e-6); await Promise.all(camsOf(T).map(cm => prepareSat(cm))); }
  // the Moon's head: yaw/pitch from its smoothed motion over the map (flights, the dive, the loop), its look, a sway; brows jolt on each hit
  function moonVel(T) { const ph = moonAt(T, camAt(T)).phase; if (ph !== 'fly' && ph !== 'dive' && ph !== 'loop') return [0, 0];
    const W = t => { const cm = camAt(t), m = moonAt(t, cm); return [cm.cx + (m.x - cm.ox) / cm.s, cm.cy + (m.y - cm.oy) / cm.s]; }, cm = camAt(T), a = W(T - .05), b = W(T + .05);
    return [(b[0] - a[0]) / .1 * cm.s, (b[1] - a[1]) / .1 * cm.s]; }
  function moonHead(T, look) {
    let vx = 0, vy = 0; for (let i = -4; i <= 4; i++) { const v = moonVel(cl(T + i * .05, 0, END - 1e-6)); vx += v[0] / 9; vy += v[1] / 9; }
    const yaw = cl(.62 * Math.tanh(vx / 900) + .4 * look[0] + .06 * sin(1.7 * T), -.7, .7), pitch = cl(.35 * Math.tanh(vy / 1200) + .28 * look[1] + .04 * sin(1.3 * T + 1), -.45, .45);
    let jolt = 0; for (const t0 of TOUCH) { const u = T - t0; if (u >= 0 && u < .35) jolt = Math.max(jolt, u < .05 ? u / .05 : 1 - (u - .05) / .3); }
    return { yaw, pitch, jolt }; }
  let BL = null;
  function world(c, cam, T) {
    drawSat(c, cam);
    const M = moonAt(T, cam);
    // the Moon's shadow on the map (soft, grows and fades with the height)
    { const rr = M.g.r * (1 + .25 * M.h), a = .5 * (1 - .6 * M.h); c.save(); c.globalAlpha = a; c.filter = `blur(${(10 + 30 * M.h).toFixed(1)}px)`; c.fillStyle = '#05050C'; c.beginPath(); c.ellipse(M.g.x + 8, M.g.y + 14, rr, rr * .96, 0, 0, TAU); c.fill(); c.filter = 'none'; c.restore(); }
    // balls / splats, back to front
    const list = BALLS.map(B => ({ B, st: stateOf(B, T), y: ballPos(B, T, cam).y })).filter(o => o.st !== 'hidden').sort((a, b) => a.y - b.y);
    for (const o of list) { const p = ballPos(o.B, T, cam); if (p.x < -3 * p.r || p.x > 1080 + 3 * p.r || p.y < -p.r || p.y > 1920 + 3 * p.r) continue; o.st === 'splat' ? drawSplat(c, o.B, T, cam) : drawBall(c, o.B, T, cam); }
  }
  function draw(c, T) {
    T = cl(T, 0, END - 1e-6); MOON.surface();
    const cams = camsOf(T), cam = cams[0]; if (window.TL) TL.cam(Math.max(1, cam.z));
    c.setTransform(1, 0, 0, 1, 0, 0);
    // the world (map + Moon shadow + balls); while the camera flies it is drawn at 6 camera times and averaged — balls blur with the map (owner 19.12)
    world(c, cam, T);
    if (cams.length > 1) { if (!BL || BL.width !== c.canvas.width) { BL = document.createElement('canvas'); BL.width = c.canvas.width; BL.height = c.canvas.height; }
      const g = BL.getContext('2d'), tl = window.TL, bx = window.MJ_BOX; window.TL = null; window.MJ_BOX = null;
      try { for (let i = 1; i < cams.length; i++) { g.setTransform(1, 0, 0, 1, 0, 0); world(g, cams[i], T); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 / (i + 1); c.drawImage(BL, 0, 0); c.restore(); } }
      finally { window.TL = tl; window.MJ_BOX = bx; } }
    const M = moonAt(T, cam);
    // the Moon (FUF ball with the lunar surface; squash about its centre)
    // the visible disc INCLUDING FUF's outline (outer edge 1.035 r) = the honest diameter
    const RD = M.r / 1.035, k = keyAt(MOONF, T), mb = { id: 'moon', x: M.x, y: M.y + RD * M.sy, r: RD, t: T, air: 0, rot: 0, sx: M.sx, sy: M.sy, flagDraw: null, look: [0, 0], inside: [], over: [], props: [], shadow: 0, eye: .85, deep: 0, dark: .5 };
    { const s = k === MOONF[0] ? 0 : RIG.click(T - k[0]), v = RIG.vol(s); mb.sx *= v.sx; mb.sy *= v.sy; }
    let eyes, mouth, look = k[3] || [0, 0];
    if (k[1] === 'idle') { const bl = FSPR.blink(T, 2); eyes = bl.eyes; look = bl.look; mouth = 'talk_rest';
      if (M.land >= 0 && M.land < 2) look = T < RB[M.land] ? [0, -.9] : [0, .9];   // reads the rulers: up, then down
      if (M.land === 2) look = [-.8, .4]; }                                          // Europe: eyes on Portugal
    else { eyes = E('smirk', k[2]); mouth = Mo('smirk', k[2]); }
    // head turn on the sphere (owner 19.12): toward where it flies, + its look, + a light sway; ±40°, the craters turn with it
    const hd = moonHead(T, look); mb.flagDraw = (cc, r) => FSPR.sphere(cc, MOON.surface(), r, hd.yaw, hd.pitch, { fold: true });
    FSPR.ball(c, mb, 'calm', 1, { eyes, mouth, look, yaw: hd.yaw, pitch: hd.pitch, jolt: hd.jolt });
    // timeline: the Moon is the FUF ball 'moon' (a circle + its face; a square box would «cover» Portugal outside the disc)
    if (M.land >= 0) rulers(c, cam, M, T, M.land);
    // vignette + a soft dark band under the title
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .75 * 1080); g.addColorStop(.55, 'rgba(0,0,5,0)'); g.addColorStop(1, 'rgba(0,0,5,.25)'); c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    { const tg = c.createLinearGradient(0, 0, 0, 320); tg.addColorStop(0, 'rgba(0,0,10,.45)'); tg.addColorStop(1, 'rgba(0,0,10,0)'); c.fillStyle = tg; c.fillRect(0, 0, 1080, 320); }
    title(c, T);
    // hit flash: glitch ≤ .08 s; Europe also a white flash
    for (let i = 0; i < 3; i++) { const gu = (T - TOUCH[i]) / .08; if (gu >= 0 && gu < 1) { MOON.glitch(c, gu); if (i === 2) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .55 * (1 - gu); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); } } }
    return { cam, M };
  }

  // ================= honest-scale sheets (one per landing) =================
  function scaleInfo(i, T) {
    const cam = camAt(T), M = moonAt(T, cam), l = L[i], k = kpx(cam, l.lat), want = 3475 * k, info = { landing: ['AUSTRALIA', 'USA', 'EUROPE'][i], T: +T.toFixed(3), lat: l.lat, px_per_km: +k.toFixed(5),
      moon_d_px: +(2 * M.r).toFixed(1), moon_d_want_px: +want.toFixed(1), moon_d_km: +(2 * M.r / k).toFixed(0), round: M.sy === 1 };
    if (i < 2) { const [A, B] = i ? [PA, OC] : [SP, CB], pa = toSW(cam, ...A), pb = toSW(cam, ...B), dpx = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), km = hav(A, B), km2 = dpx / kpx(cam, (A[1] + B[1]) / 2);
      Object.assign(info, { line: i ? 'Point Arena → Ocean City' : 'Steep Point → Cape Byron', line_px: +dpx.toFixed(1), line_km_real: +km.toFixed(0), line_km_on_map: +km2.toFixed(0), moon_over_line: +(2 * M.r / dpx).toFixed(4), want_ratio_at_lines_lat: +(3475 * k / (km * kpx(cam, (A[1] + B[1]) / 2))).toFixed(4) }); }
    else {
      info.cities = Object.entries(CITY).map(([n, ll]) => { const p = toSW(cam, ...ll), d = hav(EUC, ll), ds = Math.hypot(p[0] - M.x, p[1] - M.y); return { n, km: +d.toFixed(0), real: d <= MOON_RKM ? 'IN' : 'OUT', map: ds <= M.r ? 'IN' : 'OUT', p }; });
      info.balls = BALLS.filter(b => b.land === 2).map(b => { const p = ballPos(b, TOUCH[2] - .5, cam), cx = p.x, cy = p.y - p.r, wx = cam.cx + (cx - cam.ox) / cam.s, wy = cam.cy + (cy - cam.oy) / cam.s;
        const ll = [lonOf(wx), latOf(wy)], dc = hav(EUC, ll), rkm = b.rkm, ds = Math.hypot(cx - M.x, cy - M.y);
        const okReal = b.outside ? dc - rkm >= MOON_RKM : dc + rkm <= MOON_RKM, okMap = b.outside ? ds - p.r >= M.r : ds + p.r <= M.r;
        return { id: b.id, ground: b.at.map(v => +(v > 180 ? v - 360 : v).toFixed(2)), centre: ll.map(v => +(v > 180 ? v - 360 : v).toFixed(2)), r_km: rkm, r_px: +p.r.toFixed(1),
          edge_km: +(b.outside ? dc - rkm : dc + rkm).toFixed(0), real: okReal ? (b.outside ? 'OUT ✓' : 'IN ✓') : '✗', map: okMap ? (b.outside ? 'OUT ✓' : 'IN ✓') : '✗', gap_px: +(b.outside ? ds - p.r - M.r : M.r - ds - p.r).toFixed(1), c: [cx, cy] }; }); info.moon_c = [+M.x.toFixed(1), +M.y.toFixed(1), +M.r.toFixed(1)]; }
    return { info, cam, M };
  }
  function scaleOverlay(c, i, T) {
    const { info, cam, M } = scaleInfo(i, T); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineWidth = 4;
    c.strokeStyle = '#2AF5FF'; c.beginPath(); c.moveTo(M.x - M.r, M.y); c.lineTo(M.x + M.r, M.y); c.stroke(); c.setLineDash([10, 8]); c.beginPath(); c.arc(M.x, M.y, M.r, 0, TAU); c.stroke(); c.setLineDash([]);
    const label = (s, x, y, col = '#fff', sz = 28) => { c.font = `bold ${sz}px Arial`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
    if (i < 2) { const [A, B, nA, nB] = i ? [PA, OC, 'Point Arena', 'Ocean City'] : [SP, CB, 'Steep Point', 'Cape Byron'], pa = toSW(cam, ...A), pb = toSW(cam, ...B);
      c.strokeStyle = '#FF2A6A'; c.lineWidth = 4; c.beginPath(); c.moveTo(...pa); c.lineTo(...pb); c.stroke();
      for (const [p, n] of [[pa, nA], [pb, nB]]) { c.fillStyle = '#FF2A6A'; c.beginPath(); c.arc(p[0], p[1], 9, 0, TAU); c.fill(); label(n, p[0], p[1] - 22); } }
    else {
      for (const ct of info.cities) { c.fillStyle = ct.real === 'IN' ? '#3CFF6A' : '#FF3A3A'; c.beginPath(); c.arc(ct.p[0], ct.p[1], 9, 0, TAU); c.fill(); label(`${ct.n} ${ct.km} km ${ct.real}`, ct.p[0], ct.p[1] - 18, '#fff', 24); }
      for (const b of info.balls) { const ok = !b.real.includes('✗') && !b.map.includes('✗'); c.strokeStyle = ok ? '#3CFF6A' : '#FF3A3A'; c.lineWidth = 3; c.beginPath(); c.arc(b.c[0], b.c[1], b.r_px, 0, TAU); c.stroke(); } }
    const lines = i < 2 ? [`${info.landing}: lat ${info.lat}°, ${info.px_per_km} px/km`, `Moon: ${info.moon_d_px} px (want 3475 km × k = ${info.moon_d_want_px}) = ${info.moon_d_km} km`,
      `${info.line}: ${info.line_px} px = ${info.line_km_on_map} km on the map (real ${info.line_km_real})`, `Moon / line ${info.moon_over_line}  (honest at the line's lat: ${info.want_ratio_at_lines_lat})`]
      : [`EUROPE: centre 50.5 N 12 E, lat scale ${info.px_per_km} px/km`, `Moon: ${info.moon_d_px} px (want ${info.moon_d_want_px}) = ${info.moon_d_km} km`,
        ...info.balls.map(b => `${b.id} centre ${b.centre.join(', ')}  edge ${b.edge_km} km  real ${b.real}  map ${b.map}`)];
    c.font = 'bold 30px Arial'; c.textAlign = 'left'; lines.forEach((s, k) => { const y = (lines.length > 6 ? 1540 : 1600) + k * 38; c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText(s, 24, y); c.fillStyle = '#fff'; c.fillText(s, 24, y); });
    c.restore(); return info;
  }

  const tlMeta = () => {
    const f3 = v => +v.toFixed(3);
    return { wide: false, end: f3(END), cuts: [], scenes: SCENES.map(f3), firstEvent: f3(DROP), title: { present: true, required: true }, speech: [],
      actions: [{ start: f3(DROP), end: f3(TOUCH[0]), name: 'moon_dives_au' }, { start: f3(JUMP[0]), end: f3(TOUCH[1]), name: 'moon_jumps_us' },
        { start: f3(TOUCH[1] - .75), end: f3(TOUCH[1] - .15), name: 'us_runs', simple: true }, { start: f3(JUMP[1]), end: f3(TOUCH[2]), name: 'moon_jumps_eu' }, { start: f3(LOOP), end: f3(END), name: 'moon_flies_to_camera' }],
      effects: TOUCH.flatMap((t, i) => [{ start: f3(t), end: f3(t + .08), name: 'glitch' + i }, { start: f3(t), end: f3(t + .6), name: 'push' + i }]).concat([{ start: f3(TOUCH[2]), end: f3(TOUCH[2] + .3), name: 'shake' }]),
      mustSee: [] };
  };
  const tiles = () => { const s = new Set(); for (let i = 0; i <= Math.ceil(END * 60); i++) for (const cm of camsOf(cl(i / 60, 0, END - 1e-6))) for (const v of SAT.visibleTiles(cm)) s.add(`assets_big/satellite/tiles/${v.z}/${v.ty}/${v.tx}.jpg`); return [...s].sort(); };
  return { prepare, draw, END, BEAT, B0, gb, tlMeta, camAt, moonAt, scaleInfo, scaleOverlay, tiles, TOUCH, LIFT, JUMP, LOOP, RA, RB, SCENES, BALLS };
})();
