// tools/arena/race_model.js — long_race_probe: the RACE MODEL (shared by the page and the node checks: window.RMODEL / globalThis.RMODEL).
// Every car = a lane (0 far · 1 mid · 2 near; Italy weaves between lanes on the Vespa) + its position x(t) on the track (world px),
// from position keyframes [t, x] joined by a monotone cubic (Fritsch–Carlson: no overshoot, never moves backwards unless the keys do).
// The jumps over Tower Bridge are ballistic: up the left leaf to its tip, then x = tip + vx·u, height from vy0 and g, landing on the road.
// ORDER = cars sorted by x, highest first: the table on screen shows exactly this (tools/arena/race_order_check.mjs checks it).
(function (root) {
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
  const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, seg = (t, a, b) => cl((t - a) / (b - a));
  const IDS = ['GB', 'BR', 'IN', 'JP', 'IT', 'MX', 'DE', 'NG'];
  const NAME = { GB: 'BRITAIN', BR: 'BRAZIL', IN: 'INDIA', JP: 'JAPAN', IT: 'ITALY', MX: 'MEXICO', DE: 'GERMANY', NG: 'NIGERIA' };
  const LANE = { JP: 2, DE: 2, IN: 2, MX: 1, BR: 1, IT: 1, NG: 0, GB: 0 };
  // ---- the timeline (video s). Lines: tools/arena/sound_race_probe.mjs places the voices at these starts (durations measured).
  const T = { GO: 20.0, LIGHTS: [17.54, 18.41, 19.14, 20.0], IT_GO: 24.4, RAIN: 30.57, SPLASH: 38.55,
    LEAF_UP: [43.75, 45.55], LEAF_DOWN: [54.1, 55.3], LEAF_A: .45, RELEASE: 55.3, BONG: 55.5, FOUR: 56.84,
    NG_BACK: [47.6, 48.4], NG_GO: 49.0, IT_GO2: 50.9, GB_STOP: 56.9, CUP: [57.2, 58.0], SIP: [[58.0, 59.4], [61.2, 62.5]], END: 64.5,
    HOOK: [.3, 4.8], PICK: [5.2, 8.8], STAGE: [28.9, 31.9] };
  // ---- the bridge (world x): tower A at BX, tower B at BX + GAP; leaves hinge at BX ± …, leaf length 220 (= race_london.js BR)
  const BX = 17500, GAP = 560, TW = 120, HL = BX + TW / 2, HR = BX + GAP - TW / 2, LEAF = (HR - HL) / 2;
  const leaf = t => T.LEAF_A * (t < T.LEAF_DOWN[0] ? eio(seg(t, ...T.LEAF_UP)) : 1 - eio(seg(t, ...T.LEAF_DOWN)));
  const TIP = HL + LEAF * Math.cos(T.LEAF_A);
  // ---- jumps: launch at the tip at tL with vx, vy0 (up), g; landing when back on the lane's road level (tip is LEAF·sin a above it)
  const G = 800, AIR = 1.45, LS = LEAF * Math.sin(T.LEAF_A), VY0 = (G * AIR * AIR / 2 - LS) / AIR;
  const JUMP = { NG: { vx: 750, hinge: 0, tL: 0 }, IT: { vx: 700, hinge: 0, tL: 0 } };
  // the run to the hinge from a standstill at x0 (t0), uniform acceleration to vx at the hinge, then along the leaf at vx
  function jumpKeys(id, t0, x0) { const J = JUMP[id], d = HL - x0, tH = t0 + 2 * d / J.vx; J.t0 = t0; J.x0 = x0; J.hinge = tH; J.tL = tH + (TIP - HL) / J.vx; J.tLand = J.tL + AIR; J.xLand = TIP + J.vx * AIR; }
  jumpKeys('NG', T.NG_GO, 16900); jumpKeys('IT', T.IT_GO2, 17100);
  // ---- start: the grid, then GO: each accelerates to its own speed in 1.6 s
  const GRID = { JP: 1060, NG: 1030, MX: 1000, DE: 680, GB: 650, BR: 620, IN: 300, IT: 240 };
  const V0 = { JP: 700, NG: 690, MX: 680, DE: 690, GB: 660, BR: 660, IN: 650 };
  const acc = (u, v) => u <= 0 ? 0 : u < 1.6 ? v * u * u / 3.2 : v * (u - .8);
  // ---- the keyframes after the start phase (t, x). Before 28.6 the start formula rules (except Italy).
  const K = {
    JP: [[33, 9600], [36, 11850], [38.6, 13650], [43.3, 16660], [44.4, 17300], [45.4, 17450], [55.3, 17450]],
    NG: [[33, 9420], [36, 11700], [38.6, 13450], [43.3, 16380], [45.0, 16950], [46.5, 17100], [47.4, 17130], [47.6, 17130], [48.4, 16900], [49.0, 16900]],
    IT: [[24.4, 240], [24.9, 470], [25.4, 1350], [26.6, 4000], [27.6, 5350], [28.6, 6700], [33, 9650], [36, 11600], [38.6, 13250], [43.3, 16120], [45.0, 16700], [46.5, 16980], [47.5, 17100], [50.9, 17100]],
    MX: [[33, 9200], [38.6, 12700], [43.3, 15700], [45.0, 16350], [47.0, 16700], [48.5, 16740], [50.9, 16740], [52.3, 17000], [53.5, 17440], [55.3, 17440]],
    DE: [[33, 8950], [38.6, 12530], [43.3, 15560], [45.0, 16300], [46.5, 16800], [47.5, 17000], [48.0, 17070], [55.3, 17070]],
    GB: [[33, 8700], [38.6, 12300], [43.3, 15640], [45.0, 16250], [47.0, 16450], [48.0, 16480], [49.4, 16480], [51.5, 17100], [53.0, 17430], [55.3, 17430], [55.9, 17530], [56.4, 17690], [56.9, 17750], [99, 17750]],
    BR: [[33, 8650], [38.6, 12150], [43.3, 15280], [45.0, 15950], [47.0, 16300], [48.6, 16360], [50.9, 16360], [52.5, 16600], [54.0, 17060], [55.3, 17060]],
    IN: [[33, 8300], [38.6, 12050], [43.3, 15200], [45.0, 15900], [47.0, 16450], [48.5, 16690], [55.3, 16690]] };
  // after the release (55.3) the waiting cars drive on (except Britain): accelerate to v in 1.2 s
  const VR = { JP: 700, MX: 680, DE: 670, BR: 650, IN: 640 };
  // Fritsch–Carlson monotone cubic over keys
  function mono(keys) { const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]), d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : (d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
    return { xs, ys, m, at(t) { if (t <= xs[0]) return ys[0] + m[0] * (t - xs[0]); if (t >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (t - xs[n - 1]);
      let i = 0; while (t > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1]; } }; }
  // the start phase joins the keys at 28.6 with its own speed: prepend [28.6, x, v] as two keys (28.6 and 28.6 + .1)
  const SPL = {};
  for (const id of IDS) { let keys = K[id].slice();
    if (id !== 'IT') { const t1 = 28.6, x1 = GRID[id] + acc(t1 - T.GO, V0[id]); keys = [[t1 - .1, x1 - V0[id] * .1], [t1, x1], ...keys]; }
    SPL[id] = mono(keys); }
  const XS = 1.4;   // 14.12: the world is 1.4× wider than the keys (bigger cars need the room): every x / height leaves this file ×XS
  function xr(id, t) {
    if (id === 'IT') { if (t < T.IT_GO) return GRID.IT; }
    else if (t < 28.6) return GRID[id] + acc(t - T.GO, V0[id]);
    const J = JUMP[id];
    if (J && t >= J.t0) { if (t < J.hinge) return J.x0 + J.vx * (t - J.t0) ** 2 / (2 * (J.hinge - J.t0)); if (t < J.tLand) return HL + J.vx * (t - J.hinge);
      // after landing: on at vx, easing to 650
      const u = t - J.tLand; return J.xLand + 650 * u + (J.vx - 650) * (1 - Math.exp(-u * 1.5)) / 1.5; }
    if (VR[id] && t >= T.RELEASE) { const x0 = SPL[id].at(T.RELEASE); return x0 + acc(t - T.RELEASE + .4, VR[id]) - acc(.4, VR[id]); }
    return SPL[id].at(t); }
  // Italy weaves: mid lane → between mid and near while passing the mid-lane cars → back to mid
  const laneOf = (id, t) => id === 'IT' ? lerp(1, 1.5, eio(seg(t, 26.0, 26.6)) * (1 - eio(seg(t, 28.3, 28.9)))) : LANE[id];
  // airborne: height above the road (px, world) during a jump; the leaf ground comes from the bridge geometry
  function airOf(id, t) { const J = JUMP[id]; if (!J || t < J.tL || t >= J.tLand) return 0; const u = t - J.tL; return LS + VY0 * u - G * u * u / 2; }
  function onLeaf(id, x, t) { const a = leaf(t); if (a <= 0) return null; if (x >= HL && x <= HL + LEAF * Math.cos(a)) return { h: (x - HL) * Math.tan(a), a: -a }; return null; }
  const xOf = (id, t) => XS * xr(id, t);
  function state(id, t) {
    const xw = xr(id, t), x = XS * xw, dt = 1 / 120, v = (xOf(id, t + dt) - xOf(id, t - dt)) / (2 * dt), ln = laneOf(id, t);
    let h = 0, pitch = 0; const air = airOf(id, t), L = onLeaf(id, xw, t);
    if (air > 0) { h = air * XS; const J = JUMP[id], u = t - J.tL, vy = VY0 - G * u; pitch = -Math.atan2(vy, J.vx) * .8; }
    else if (L) { h = L.h * XS; pitch = L.a; }
    return { id, x, v, lane: ln, h, pitch, air: air > 0 }; }
  const order = t => IDS.map(id => [id, xOf(id, t)]).sort((a, b) => b[1] - a[1]).map(p => p[0]);
  const S = v => v * XS, GRIDW = Object.fromEntries(Object.entries(GRID).map(([k, v]) => [k, S(v)])), JUMPW = Object.fromEntries(Object.entries(JUMP).map(([k, J]) => [k, { ...J, x0: S(J.x0), xLand: S(J.xLand), vx: S(J.vx) }]));
  root.RMODEL = { IDS, NAME, LANE, T, XS, BX: S(BX), GAP: S(GAP), TW: S(TW), HL: S(HL), HR: S(HR), LEAF: S(LEAF), TIP: S(TIP), JUMP: JUMPW, GRID: GRIDW, leaf, xOf, laneOf, state, order, G, VY0, AIR, LS: S(LS), eio, seg, cl, lerp };
})(typeof window !== 'undefined' ? window : globalThis);
