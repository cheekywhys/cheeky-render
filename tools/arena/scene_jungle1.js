// tools/arena/scene_jungle1.js — JUNG (full video) long_jungle_1 «LAST BALL STANDING»: the ENGINE. The island = JISL (jungle_island.js),
// the choreography = J1PLAN (jungle1_plan.js: tracks, acts, outs, hits, camera shots, fx, events, windows, splits), the lines = J1 (jungle1_lines.js).
// Time: video T → scene s through the slow-mo list (S / V). Everything is a pure function of T (stateless; the renderer may call any T).
// The gas is honest: a ball whose ground point is outside the circle loses 8 %/s, the same for everyone; at 0 it is out (the out time is COMPUTED).
window.JUNG = (() => {
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, INK = '#1A1428', FONT = '"Arial Black", Arial, sans-serif';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const eoc = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, lz = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
  const R = 55, IDS = 'KR RU GB DE PL ES GR NL PT CH IE CN ID PH VN TR MN SA MA KE ZA CO PE CU'.split(' '), PH = 34;
  const GC = { x: 4320, y: 2020 }, DPS = 8;
  // ---------------- the gas radius: [s, r] keys, linear between (steps: move ~40 s, pause ~30 s)
  let GK = [[0, 6600]];
  const GR = s => { if (s <= GK[0][0]) return GK[0][1]; for (let i = 1; i < GK.length; i++) if (s <= GK[i][0]) return lerp(GK[i - 1][1], GK[i][1], (s - GK[i - 1][0]) / (GK[i][0] - GK[i - 1][0])); return GK[GK.length - 1][1]; };
  let GAS_T0 = 216; const GAS_ON = s => s >= GAS_T0, inGas = (x, y, s) => GAS_ON(s) && hyp(x - GC.x, y - GC.y) > GR(s);
  const api = { TAU, PI, sin, cos, abs, hyp, INK, FONT, cl, lerp, seg, sm, eoc, eio, lz, R, IDS, GC, GR: s => GR(s), JISL };
  let P = null;   // the plan
  // ---------------- time
  let SEGS = [], LEN = 0;
  function buildTime() { SEGS = []; let vt = 0, st = 0;
    for (const q of P.SLOW) { SEGS.push({ v0: vt, s0: st, k: 1, vd: q.s - st }); vt += q.s - st; st = q.s;
      if (q.hold) { SEGS.push({ v0: vt, s0: st, k: 0, vd: q.hold }); vt += q.hold; }
      else { const N = 8; for (let j = 0; j < N; j++) { const k = 1 - (1 - q.k) * Math.sin(Math.PI * (j + .5) / N), sd = q.d / N; SEGS.push({ v0: vt, s0: st, k, vd: sd / k }); vt += sd / k; st += sd; } } }   // 17.12 owner: a smooth slow-down (ease in/out), never a stop
    SEGS.push({ v0: vt, s0: st, k: 1, vd: 1e9 }); }
  const S = T => { for (const q of SEGS) if (T < q.v0 + q.vd) return q.s0 + (T - q.v0) * q.k; return T; };
  const V = s => { for (const q of SEGS) { if (q.k === 0) continue; const s1 = q.s0 + q.vd * q.k; if (s < s1) return q.v0 + (s - q.s0) / q.k; } return s; };
  // ---------------- lines (scene time t → video start V(t); end = start + the take length)
  let LINES = [];
  function buildLines() { const D = window.JUNG1_DUR || {}; LINES = J1.LINES.map(l => { const s = (P.LT && P.LT[l.id] != null) ? P.LT[l.id] : l.t, v = V(s), d = D[l.id] || (.35 + .065 * l.text.length);
      const C = (P.CUT || []).find(q => q.lines && q.lines[l.id] != null), v2 = C ? C.v0 + C.lines[l.id] : v;   // fix1 19.12: a line inside a cut-in (video time from its start)
      return { id: l.id, who: l.who === 'E' ? 'EARTH' : l.who, s, v: v2, e: v2 + d, d, text: l.text }; }).sort((a, b) => a.v - b.v); }
  const talking = (who, T) => LINES.find(l => l.who === who && T >= l.v && T < l.e);
  // ---------------- tracks: [s, x, y, o] keys per hero (o: { cut, swim, air, hop })
  const PEDP = id => { const j = P.PED[id]; return JISL.PED[j]; };
  const MV2 = () => !!window.JUNGLE_V2 && !!window.JMOVE;
  // stage 4 (rework): the air-drop. P.DROP = { GO, ALT, V, RAMP, at(s) → the plane's ground point, H: { id: { ox, oy, te, tl, x, y, chute } } }:
  //   on board (s < te) the ball sits in the open hold at (ox, oy) from the plane's visual centre, the queue slides to the ramp at V px/s after GO;
  //   te = off the ramp, a 0.35 s free fall, the flag canopy opens, a straight glide to (x, y) with the altitude ALT → 0 at tl (KE: no canopy, a dive).
  function dropAt(id, D, s) { const Q = P.DROP, G = Q.at(s);
    // fix 18.12: each ball starts to its own moment D.st (a chain: one off the ramp every 0.11 s), the ramp end = RAMP; in the hold the balls are drawn ×Q.SC (all inside the fuselage)
    //   drop №2: Q.loc(s, ox, oy) = the hold point in the world (the plane turns: its heading h)
    const st = D.st ?? Q.GO, LC = (q, ox) => Q.loc ? Q.loc(q, ox, D.oy) : { x: Q.at(q).x + ox, y: Q.at(q).y + D.oy, h: 0 };
    if (s < D.te) { const ox = Math.max(Q.RAMP, D.ox - Q.V * Math.max(0, s - st)), onRamp = ox < Q.HOLD ? (Q.HOLD - ox) / (Q.HOLD - Q.RAMP) : 0, L = LC(s, ox), fw = s > st ? -Math.sign(cos(L.h)) || -1 : Math.sign(cos(L.h)) || 1;
      return { x: L.x, y: L.y + R - 4, ped: 0, mv: s > st ? 1 : 0, dir: fw, air: Q.ALT - 40 * onRamp, inPlane: 1, sc: Q.SC || 1, yb: 2e8, camAir: 1 }; }
    const E = LC(D.te, Q.RAMP), ex = E.x, ey = E.y + R - 4, ff = s - D.te, Dd = D.tl - D.te, tf = Q.TF || .3;
    // out of the ramp: a short free fall (tf, tumbling, the scale back to 1), the wing opens (0.45 s), a steady glide to the landing point
    //   the glide decelerates (fast right after the opening, soft at the touch-down) → the chain spreads out in the sky instead of a clump
    const FD = 230; let air, rot, chute; if (ff < tf) { air = Q.ALT - 40 - FD * (ff / tf) * (ff / tf); rot = -4 * ff; } else { const k = cl((ff - tf) / (Dd - tf)); air = (Q.ALT - 40 - FD) * (1 - k) ** 2.4; rot = -4 * tf * Math.exp(-(ff - tf) * 5) * cos((ff - tf) * 9); }
    chute = cl((ff - tf) / .45); const uh = ff < tf ? .05 * ff / tf : .05 + .95 * (1 - (1 - cl((ff - tf) / (Dd - tf))) ** 2);
    return { x: lerp(ex, D.x, uh), y: lerp(ey, D.y, uh), ped: 0, mv: 0, dir: Math.sign(D.x - ex) || 1, air, rot, chute, sc: lerp(Q.SC || 1, 1, cl(ff / tf)), yb: air > 40 ? 2e8 : 0, camAir: 1 }; }
  function base(id, s) { const L = P.TRACK[id]; const p0 = PEDP(id); const D = P.DROP && P.DROP.H[id];
    if (D && s < D.tl) return dropAt(id, D, s);
    if (!L || !L.length || s < L[0][0]) return { x: p0.x, y: p0.y, ped: 1, mv: 0, dir: 1, air: 0 };
    for (let i = 0; i < L.length - 1; i++) { const [a, ax0, ay0] = L[i], [b, bx, by, o = {}] = L[i + 1]; if (s <= b) {
        const ax = i === 0 && ax0 == null ? p0.x : ax0, ay = i === 0 && ay0 == null ? p0.y : ay0;
        if (o.cut) return { x: ax, y: ay, ped: 0, mv: 0, dir: Math.sign(bx - ax) || 1, air: 0, swim: (L[i][3] || {}).swim };
        const u = o.lin ? cl((s - a) / (b - a)) : eio((s - a) / (b - a)), d = hyp(bx - ax, by - ay) / Math.max(.01, b - a), q = cl((s - a) / (b - a));
        if (MV2() && !o.fly && !o.hop && !o.swim && !o.straight && hyp(bx - ax, by - ay) > 70) { const r = JMOVE.route(ax, ay, bx, by, id), p = JMOVE.at(r, u), d2 = r.len / Math.max(.01, b - a);
          return { x: p.x, y: p.y, ped: 0, mv: d2 > 25 ? sin(PI * q) * cl(d2 / 300) + (o.lin ? .6 : 0) : 0, dir: Math.sign(p.dx) || Math.sign(bx - ax) || 1, air: 0, swim: o.swim, fly: 0, route: r }; }
        return { x: lerp(ax, bx, u), y: lerp(ay, by, u), ped: i === 0 && L[0][3] && L[0][3].ped ? 1 - u : 0, mv: d > 25 ? sin(PI * q) * cl(d / 300) + (o.lin ? .6 : 0) : 0, dir: Math.sign(bx - ax) || 1,
          air: (o.hop || 0) * sin(PI * q), swim: o.swim, fly: o.fly ? o.fly * sin(PI * cl(q * 1.1)) : 0 }; } }
    const l = L[L.length - 1]; return { x: l[1], y: l[2], ped: 0, mv: 0, dir: 1, air: 0, swim: (l[3] || {}).swim }; }
  // acts on top of the base: [id, s0, s1, kind, o]
  const ACTS = {}; function buildActs() { for (const id of IDS) ACTS[id] = []; for (const a of P.ACT) (ACTS[a[0]] = ACTS[a[0]] || []).push(a); }
  function pos(id, s) { const b = base(id, s); let x = b.x, y = b.y, air = b.air || 0, rot = b.rot || 0, sx = 1, sy = 1, f = {}, props = [], hide = false, alpha = 1, dir = b.dir, act = null;
    for (const [, s0, s1, kind, o = {}] of ACTS[id]) { if (s < s0 || s > s1) continue; const u = (s - s0) / (s1 - s0), t = s - s0;
      if (kind === 'at') { x = o.x; y = o.y; if (o.dir) dir = o.dir; }
      else if (kind === 'move') { const k = o.ease === 'lin' ? u : eio(u); if (MV2() && !o.straight && hyp(o.x1 - o.x0, o.y1 - o.y0) > 70) { const p = JMOVE.at(JMOVE.route(o.x0, o.y0, o.x1, o.y1, id), k); x = p.x; y = p.y; dir = Math.sign(p.dx) || dir; } else { x = lerp(o.x0, o.x1, k); y = lerp(o.y0, o.y1, k); dir = Math.sign(o.x1 - o.x0) || dir; } f.run = 1; }
      else if (kind === 'lunge') { const n = o.n || 1, ph = (u * n) % 1, l = ph < .45 ? sin(ph / .45 * PI) : 0, dx = o.dx ?? 140, dy = o.dy ?? 0; x += dx * l; y += dy * l; if (l > .2) { act = 'lunge'; rot += .18 * Math.sign(dx || 1); sx *= 1.08; } dir = Math.sign(dx) || dir; }
      else if (kind === 'dodge') { const l = sin(PI * u); x += (o.dx || 0) * l; y += (o.dy ?? -80) * l; air += (o.h || 0) * l; rot += (o.rot || 0) * l; }
      else if (kind === 'hop') { air += (o.h || 60) * abs(sin(PI * u * (o.n || 1))); }
      else if (kind === 'air') { air += o.h * (o.ease ? sm(u) : 1); }
      else if (kind === 'arc') { const k = o.ease === 'lin' ? u : sm(u); x = lerp(o.x0, o.x1, k); y = lerp(o.y0, o.y1, k); air += (o.h || 200) * sin(PI * k); rot += (o.spin || 0) * k; dir = Math.sign(o.x1 - o.x0) || dir; }
      else if (kind === 'shake') { x += (o.a || 8) * sin(t * (o.f || 40)); rot += (o.r || 0) * sin(t * (o.f || 40)); }
      else if (kind === 'rot') { rot += o.r; }
      else if (kind === 'spin') { rot += (o.v || 8) * t; }
      else if (kind === 'squash') { const k = sin(PI * u); sx *= 1 + (o.k || .15) * k; sy *= 1 - (o.k || .15) * k; }
      else if (kind === 'hide') { hide = true; }
      else if (kind === 'alpha') { alpha = o.a ?? .25; f.camo = 1; }
      else if (kind === 'face') { Object.assign(f, o); }
      else if (kind === 'prop') { props.push(o.draw(s, u, t)); }
      else if (kind === 'dir') { dir = o.d; }
      else if (kind === 'fn') { const r = o.fn(s, u, t, { x, y, air, rot, dir }) || {}; if (r.x != null) x = r.x; if (r.y != null) y = r.y; if (r.air != null) air = r.air; if (r.rot != null) rot = r.rot; if (r.dir) dir = r.dir; if (r.f) Object.assign(f, r.f); if (r.props) props.push(...r.props); if (r.hide) hide = true; } }
    if (MV2() && !hide && !b.swim && air < 20 && !(b.fly > 5)) { const q = JMOVE.free(x, y); if (q) { x = q.x; y = q.y; } }   // stage 3: never inside a trunk / a rock / the temple body
    return { x, y, ped: b.ped, mv: f.run ? 1 : b.mv, dir, air, rot, sx, sy, f, props, hide, alpha, act, swim: b.swim, fly: b.fly || 0, chute: b.chute, inPlane: b.inPlane, sc: b.sc || 1, yb: b.yb || 0, camAir: b.camAir }; }
  // ---------------- HP: 100 − hits − 8 %/s × the time in the gas; gas outs are computed
  const GAS_DT = .02; let GT = {}, OUT = {};
  function buildGas() { GT = {}; const s0 = GAS_T0, n = Math.ceil((LEN + 5 - s0) / GAS_DT) + 2;
    for (const id of IDS) { const c = new Float64Array(n + 1), fl = new Uint8Array(n + 1); const o = P.OUT[id], stop = o && o.how !== 'gas' ? o.s : 1e9;
      for (let k = 0; k < n; k++) { const q = s0 + k * GAS_DT, p = pos(id, q); fl[k] = q < stop && inGas(p.x, p.y, q) ? 1 : 0; c[k + 1] = c[k] + fl[k] * GAS_DT; } GT[id] = { c, fl, n }; } }
  const gasTime = (id, s) => { if (s <= GAS_T0) return 0; const A = GT[id], k = Math.min(A.n - 1, Math.floor((s - GAS_T0) / GAS_DT)); return A.c[k] + A.fl[k] * (s - GAS_T0 - k * GAS_DT); };
  const hits = (id, s) => P.HIT.reduce((m, [h, t, d]) => m + (h === id && s >= t ? d : 0), 0);
  function hp(id, s) { const o = OUT[id]; if (o && s >= o.s) return 0; return Math.max(0, 100 - hits(id, s) - DPS * gasTime(id, s)); }
  function buildOuts() { OUT = {}; for (const id of IDS) { const o = P.OUT[id]; if (!o) continue; if (o.how !== 'gas') { OUT[id] = o; continue; }
      for (let q = GAS_T0; q < LEN + 5; q += GAS_DT) if (100 - hits(id, q) - DPS * gasTime(id, q) <= 0) { OUT[id] = Object.assign({}, o, { s: q }); break; } } }
  const outAt = id => OUT[id] ? OUT[id].s : 1e9, isOut = (id, s) => s >= outAt(id);
  const poisoned = (id, s) => (P.POISON[id] || []).some(([a, b]) => s >= a && s < b);
  // ---------------- the camera: shots [s, spec, trans]
  function shotCam(i, s) { const [, sp] = P.SHOT[i]; let x, y, z = sp.z || 1.5;
    if (sp.fn) { const r = sp.fn(s); return { x: r.x, y: r.y, z: r.z || z }; }
    if (sp.at) { x = sp.at[0]; y = sp.at[1]; }
    else if (sp.on) { const L = Array.isArray(sp.on) ? sp.on : [sp.on]; x = 0; y = 0; let n = 0; for (const id of L) { const p = pos(id, Math.min(s, sp.until || 1e9)); x += p.x; y += p.y - (p.air || 0) * (p.camAir ? 1 : .5); n++; } x /= n; y /= n; }
    x += sp.dx || 0; y += (sp.dy ?? -60); if (sp.zt) z = lerp(z, sp.zt, sm(seg(s, P.SHOT[i][0], P.SHOT[i][0] + (sp.zd || 6)))); return { x, y, z }; }
  function cam(T) { const s = S(T); let i = 0; while (i + 1 < P.SHOT.length && P.SHOT[i + 1][0] <= s) i++;
    let c = shotCam(i, s); const tr = P.SHOT[i][2] || 'step', s0 = P.SHOT[i][0];
    if (i > 0 && tr !== 'cut') { const d = tr === 'fly' ? .85 : typeof tr === 'number' ? tr : .4; if (s < s0 + d) { const u = eio((s - s0) / d), p = shotCam(i - 1, s0);
        const dist = hyp(c.x - p.x, c.y - p.y); let z = lz(p.z, c.z, u); if (tr === 'fly' && dist > 400) z = Math.max(1.02, z * (1 - .38 * sin(PI * u)));
        c = { x: lerp(p.x, c.x, u), y: lerp(p.y, c.y, u), z }; } }
    if (P.CB && P.CB.cam) c = P.CB.cam(s, c);
    // shakes: [s, k] +6 % zoom in 0.15 s then settle
    for (const [t0, k] of P.SHAKE) { const u = s - t0; if (u >= 0 && u < .9) { const a = u < .15 ? u / .15 : Math.exp(-(u - .15) * 5) * cos((u - .15) * 30); c.z *= 1 + .06 * a * k; c.x += 14 * k * sin(u * 70) * (1 - u / .9) / c.z; c.y += 10 * k * cos(u * 63) * (1 - u / .9) / c.z; } }
    return c; }
  // ---------------- heroes
  const MOODS = ['smugP', 'tightT', 'pressP', 'puffP', 'chewT', 'smileT', 'hmP', 'flatP', 'wobble', 'smile'];
  const OPENM = ['wheeP', 'gaspP', 'laughP'], BROWS = ['sly', 'up', 'angry', 'worried'];
  function hero(c, id, T, o = {}) { const nt = c.__noTL; c.__noTL = 1; try { return heroRaw(c, id, T, o); } finally { c.__noTL = nt; } }
  const NLDIR = new Map(), NLPREV = new Map();
  // fix1 19.12 (owner «НИКТО НЕ СТОИТ»): a ball that stops on its track keeps moving — a fighter's shuffle (±26 px sideways, ±12 px in depth, small hops),
  //   faded in by how slow the track is. Only DRAWN (pos(), the gas and the outs are untouched). Off when hidden / in the plane / on a canopy / swimming /
  //   trapped / in P.STILL [[id, s0, s1, why]] (frozen, stunned, hiding — the owner's allowed stops).
  const stillAt = (id, s) => (P.STILL || []).some(([h, a, b]) => h === id && s >= a && s < b);
  function drift(id, s, p) { if (!window.JUNGLE_V2 || p.hide || p.inPlane || p.chute > 0 || p.ped || p.swim || p.yb || stillAt(id, s) || trapAt(id, s)) return null;
    const a = pos(id, s - .15), b = pos(id, s + .15), sp = hyp(b.x - a.x, b.y - a.y) / .3, k = 1 - sm(cl(sp / 90)); if (k < .01) return null; const i = IDS.indexOf(id);
    return { x: k * 26 * sin(s * 2.4 + i * 1.7), y: k * 12 * sin(s * 1.9 + i * 2.9), air: k * 14 * abs(sin(s * 4.6 + i)) }; }   // the hops never cancel a slow walk (the sideways sway could)
  function heroRaw(c, id, T, o = {}) { const s = S(T), p0 = o.p || pos(id, s), i = IDS.indexOf(id), O = OUT[id], out = O && s >= O.s, ou = out ? s - O.s : 0;
    if (p0.hide) { if (out && !O.noGhost && ou < 2.2) ghost(c, p0.x, p0.y, ou); return; }   // fix1 19.12: a hidden hero (PE in the cave) is out unseen — only its ghost rises from where it hides
    const dr = out ? null : drift(id, s, p0), p = dr ? Object.assign({}, p0, { x: p0.x + dr.x, y: p0.y + dr.y, air: (p0.air || 0) + dr.air }) : p0;
    const fit = CLIB.outfit(id, T, 'survival'), h = hp(id, s), gas = !out && inGas(p.x, p.y, s), poi = !out && poisoned(id, s), cough = (gas || (poi && P.COUGH_POISON)) && (Math.floor(s * 2.2 + i) % 3 === 0);
    // the KO motion: fling (parabola + spin, lands), then a ghost rises from the landing point
    let x = p.x, y = p.y, A = PH * (p.ped || 0) + (p.air || 0) + (p.fly || 0), rot = p.rot || 0, sx = p.sx || 1, sy = p.sy || 1, alpha = p.alpha ?? 1;
    if (out) { const k = O.how; const fd = O.fd || 1.3;
      if (k === 'fling' || k === 'boom' || k === 'bolt' || k === 'gas' || k === 'flip') { const u = cl(ou / fd), dx = O.dx || 0, dy = O.dy || 0, hh = O.h ?? 220; x = O.x0 != null ? lerp(O.x0, O.x0 + dx, u) : p.x + dx * u; y = O.y0 != null ? lerp(O.y0, O.y0 + dy, u) : p.y + dy * u;
        A = (O.a0 || 0) * (1 - u) + hh * sin(PI * u) * (u < 1 ? 1 : 0); rot = (O.spin ?? 7) * eoc(u) * Math.sign(dx || 1); if (u >= 1) { A = 0; rot = (O.spin ?? 7) * Math.sign(dx || 1); sy *= .82; sx *= 1.12; } }
      if (ou >= (O.fd || 1.3) + .25 && !O.noGhost) { const gx = (O.x0 != null ? O.x0 : p.x) + (O.dx || 0), gy = (O.y0 != null ? O.y0 : p.y) + (O.dy || 0); ghost(c, O.gx ?? gx, O.gy ?? gy, ou - (O.fd || 1.3) - .25); if (ou > (O.fd || 1.3) + 1.2) return; } }
    if (ou > 6) return;
    const br = sin(s * 2.6 + i * 1.3), run = p.mv || 0, W2 = MV2() && !out, gr = W2 ? JMOVE.ground(x, y) : null;
    // stage 3 (V2): a step every 0.35 s — a hop of 6 % of the diameter, a squash of 8 % at the touch-down, a roll (rock) per step; else the old bob
    let stepPh = 0, stepN = 0; if (W2) { const sv = s / .35 + i * .37; stepN = Math.floor(sv); stepPh = sv - stepN; const rideNL = id === 'NL' && !(p.f && p.f.bare) && gr && (gr.ride || (p.f && p.f.ride)), on = rideNL ? 0 : cl(run * 1.6), cq = on * Math.max(0, 1 - Math.min(stepPh, 1 - stepPh) / .14);
      A += on * sin(PI * stepPh) * .06 * 2 * R; sy *= 1 - .08 * cq; sx *= 1 + .08 * cq; rot += on * .07 * sin(TAU * stepPh) + run * .05 * p.dir; }
    else { A += run * abs(sin(s * 11 + i)) * 16; rot += run * .08 * p.dir; }
    sx *= 1 + .025 * br; sy *= 1 - .025 * br;
    if (cough) { sy *= .93; sx *= 1.05; rot += .05 * sin(s * 30); }
    // shadow
    const NLwalk = W2 && id === 'NL' && !(p.f && p.f.bare) && gr && !gr.ride && !(p.f && p.f.ride);
    const wetHere = W2 && (p.swim || (gr && gr.wet === 'ford'));   // stage 3b (owner 17.12): the shadow .55, near-black green, 80 % × 28 % of the ball; in water a dark patch + rings
    // stage 4 (owner 18.12): the light from the top-left → the shadow down and a little right, peeking out under the ball as a strip:
    //   its centre 12 % of the diameter below the ball's bottom edge, 9 % of the diameter to the right; 85 % × 30 % of the diameter; opacity .55
    const DH = P.DROP && P.DROP.H[id], landU = DH && !out ? s - DH.tl : -1;
    if (landU >= 0 && landU < .3) { const q = sin(PI * landU / .3); sy *= 1 - .2 * q; sx *= 1 + .2 * q; }   // the touch-down squash
    if (p.chute > 0 && window.JST) { JST.chuteShadow(c, x, y, R, A); JST.ballChute(c, id, x, y + 4 - A, R, s, p.chute); }   // the canopy behind the ball (lines to its shoulders)
    if (W2 && !p.inPlane) { const k = 1 / (1 + A / 160); c.save(); c.globalAlpha = alpha * (wetHere ? .45 : .55) * k; c.fillStyle = wetHere ? '#06222C' : '#0B1608'; c.beginPath(); c.ellipse(x + A * .08 + R * .18, y + 4 + R * .24, R * .85 * k, R * .30 * k, 0, 0, TAU); c.fill();
      if (wetHere && !p.swim) { c.globalAlpha = alpha * .5 * k; c.strokeStyle = '#E8F8FF'; c.lineWidth = 2.5; for (let k2 = 0; k2 < 2; k2++) { const q = (s * .8 + k2 * .5) % 1; c.globalAlpha = alpha * .5 * (1 - q); c.beginPath(); c.ellipse(x, y + 4, R * (.85 + .5 * q), R * (.3 + .18 * q), 0, 0, TAU); c.stroke(); } } c.restore(); }
    if (W2 && !p.swim) {
      // the step marks: dust every 2nd step on dry ground, splash rings + drops in the water
      const on = cl(run * 1.6); if (on > .3 && A < 40) { const age = stepPh * .35, wetG = gr && gr.wet;
        if (wetG) { for (let k2 = 0; k2 < 2; k2++) { const q = cl(age / .35 + k2 * .5) % 1; c.save(); c.globalAlpha = alpha * on * (1 - q) * .9; c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 4, R * (.75 + .7 * q), R * (.25 + .22 * q), 0, 0, TAU); c.stroke(); c.restore(); }
          c.save(); c.fillStyle = 'rgba(235,250,255,.9)'; for (let k2 = 0; k2 < 5; k2++) { const a2 = -PI * (.15 + .7 * k2 / 4), q = age / .35, dd = R * (.4 + .9 * q); c.globalAlpha = alpha * on * (1 - q); c.beginPath(); c.arc(x + cos(a2) * dd, y + 4 + sin(a2) * dd * .6 - 40 * q * (1 - q) * 4, 5 - 3 * q, 0, TAU); c.fill(); } c.restore(); }
        else if (stepN % 2 === 0 && !(gr && gr.stair)) { const q = age / .35, bx = x - p.dir * R * .55; c.save(); for (let k2 = 0; k2 < 3; k2++) { c.globalAlpha = alpha * on * .55 * (1 - q); c.fillStyle = '#C8B48A'; c.beginPath(); c.arc(bx - p.dir * k2 * 14 - p.dir * 26 * q, y - 4 - k2 * 6 - 14 * q, 9 + 14 * q - k2 * 2, 0, TAU); c.fill(); } c.restore(); } } }
    // stage 3b (owner 17.12): NL's bike from above, along the motion — under the ball when riding, beside it (pushed) off the paths
    const NLbike = W2 && id === 'NL' && !(p.f && p.f.bare) && !out && window.JST && JST.bikeTop; let NLu = null;
    if (NLbike) { const pa = o.p ? (NLPREV.get(id) || p) : pos(id, s - .1), pb = o.p ? p : pos(id, s + .1); if (o.p) NLPREV.set(id, { x: p.x, y: p.y }); let ux = pb.x - pa.x, uy = pb.y - pa.y, L = hyp(ux, uy); if (L < (o.p ? 1 : 4)) { const q = NLDIR.get(id) || [p.dir || 1, 0]; ux = q[0]; uy = q[1]; } else { ux /= L; uy /= L; NLDIR.set(id, [ux, uy]); } NLu = [ux, uy];
      const ph = s * 14 * Math.max(.15, cl(run * 1.6));
      if (NLwalk) { let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; } JST.bikeTop(c, x + nx * R * 1.3, y + 4 + ny * R * 1.1, ux, uy, R * .9, ph, alpha); }
      else JST.bikeTop(c, x, y + 4, ux, uy, R, ph, alpha); }
    if (!W2 && !p.swim) { const sx0 = x + 8 + A * .3, sy0 = y + 4, rx = R * 1.1 * Math.max(.4, 1 - A * .0025); c.save(); c.globalAlpha = alpha; c.translate(sx0, sy0); c.scale(1, .42); const g = c.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, 'rgba(30,20,10,.42)'); g.addColorStop(1, 'rgba(30,20,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
    const L = talking(id, T), f = p.f || {};
    let mouth = f.mouth || MOODS[(i * 3 + Math.floor(s / 6.3 + i * .41)) % MOODS.length], mk = 1, brow = f.brow || BROWS[Math.floor(s / 4.5 + i * .37) % 3], look = f.look || [p.dir * .3, .05], wide = f.wide || 0, happy = f.happy || 0, squint = f.squint || 0, pain = f.pain || 0;
    if ((gas || (poi && cough)) && !f.panic) { mouth = 'wavyP'; brow = 'worried'; squint = .4; }
    if (L) { mouth = f.talk || OPENM[i % OPENM.length]; mk = .55 + .45 * abs(sin((T - L.v) * 16 + i)); }
    if (out) { mouth = O.mouth || 'wavyP'; brow = 'worried'; wide = 1; happy = 0; }
    if (f.cry && !L) { mouth = 'wobble'; brow = 'worried'; }
    // 17.12 (draft stop-list p.7): a mood mouth is not repeated on the visible heroes of one frame (2 of 4 «smile» = 50 %)
    const M0 = c.getTransform(), X0 = M0.a * x + M0.e, Y0 = M0.d * (y - (p.yb ? A : 0)) + M0.f, Yf = Y0 - (p.yb ? 0 : A * M0.d) - R * M0.d, VIS = X0 > -1.2 * R * M0.a && X0 < c.canvas.width + 1.2 * R * M0.a && Yf > -1.2 * R * M0.a && Yf < c.canvas.height + 1.2 * R * M0.a;   // fix 18.12: an airborne (yb) hero's Y0 already has the height
    if (!f.mouth && !L && !out && !gas && !(poi && cough) && !f.cry) {
      if (VIS) { if (MUSED.has('#' + id)) mouth = MUSED.get('#' + id); else { const cnt = {}; for (const v of MUSED.values()) cnt[v] = (cnt[v] || 0) + 1; const j = MOODS.indexOf(mouth); let best = mouth, bc = cnt[mouth] || 0; for (let k = 1; k < MOODS.length && bc > 0; k++) { const m = MOODS[(j + k) % MOODS.length]; if ((cnt[m] || 0) < bc) { best = m; bc = cnt[m] || 0; } } mouth = best; MUSED.set('#' + id, mouth); }   /* the least used mood (24 heroes, 10 moods) */ } }
    else if (VIS && MUSED && !MUSED.has('#' + id)) MUSED.set('#' + id, mouth);   // fix 18.12 (stop-list p.7): a forced / talking mouth counts too, so the mood picks avoid it   // a hero drawn twice in a frame keeps its pick
    const props = [...(fit.props || []), ...(p.props || [])]; if (o.props) props.push(...o.props);
    c.save(); c.globalAlpha = alpha;
    if (p.sc && p.sc !== 1) { const cx0 = x, cy1 = y + 4 - A - R; c.translate(cx0, cy1); c.scale(p.sc, p.sc); c.translate(-cx0, -cy1); }   // fix 18.12: smaller in the hold (all inside the fuselage)
    const wade = W2 && !p.swim && gr && gr.wet === 'ford' && A < 30, dep = p.swim ? R * .9 : wade ? R * .34 : 0;   // stage 3: wading a ford = sunk to a third
    if (p.swim || wade) { c.save(); c.beginPath(); c.rect(x - 200, y - 400, 400, 400 - 2); c.clip(); }
    FUF.ball(c, { id, x, y: y + 4 + dep, r: R, t: T, shadow: 0, air: A, look, brow, wide, happy, squint, pain, mouth, mouthK: mk, sx, sy, rot,
      mouthY: fit.mouthY || 0, under: f.bare || NLwalk || NLbike ? [] : [...(fit.under || [])], over: f.bare ? [] : [...(fit.over || [])], props, measure: !!window.FU_KEY });
    if (p.chute > 0 && window.JST) JST.ballHarness(c, x, y + 4 - A, R);
    if (wade) { c.restore(); c.fillStyle = 'rgba(120,200,235,.55)'; c.beginPath(); c.ellipse(x, y + 2, R * 1.05, R * .3, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 2, R * 1.05, R * .3, 0, 0, PI); c.stroke(); }
    if (p.swim) { c.restore(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; for (let k = 0; k < 2; k++) { const q = (s * 1.2 + k * .5) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.ellipse(x, y + 4, R * (1 + q), R * .35 * (1 + q), 0, 0, TAU); c.stroke(); } c.globalAlpha = alpha; }
    c.restore();
    // green: the gas tint (now), the poison tint (stays), out in the gas (full green)
    const cy0 = y + 4 - A - R + dep;
    const gk = Math.max(gas ? .38 + .1 * sin(s * 8) : 0, poi ? .24 : 0, out && O.how === 'gas' ? .6 : 0);
    if (gk > 0) { c.save(); c.globalAlpha = gk * .8; c.globalCompositeOperation = 'multiply'; c.fillStyle = '#C8E060'; c.beginPath(); c.arc(x, cy0, R * 1.03, 0, TAU); c.fill(); c.restore();
      if (gas || poi) for (let k = 0; k < 3; k++) { const u = (s * .9 + k / 3) % 1; c.fillStyle = `rgba(225,235,110,${.55 * (1 - u)})`; c.beginPath(); c.arc(x + (k - 1) * 30 + 10 * sin(s * 3 + k), y - A - 2 * R - 10 - u * 60, 8 + 10 * u, 0, TAU); c.fill(); } }
    if (out && O.how === 'bolt' && ou < 2) { c.save(); c.globalAlpha = .5 * (1 - ou / 2); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5A5A6A'; c.beginPath(); c.arc(x, cy0, R * 1.03, 0, TAU); c.fill(); c.restore(); }
    if (gas) { const pu = .5 + .5 * sin(s * 7); BART.glow(c, x, cy0, R * 1.6, '#E0F050', .3 + .2 * pu);
      c.save(); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(x, cy0, R * 1.1, 0, TAU); c.stroke(); c.strokeStyle = '#D4F03C'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,200,.85)'; c.lineWidth = 2; c.stroke(); c.restore(); }
    if (cough && !L) puff(c, x + p.dir * R * .8, y - A - R * .7, s);
    // a hit flash (white ring) in the first 0.25 s after a hit
    for (const [hid, ht] of P.HIT) if (hid === id && s >= ht && s < ht + .25) { const u = (s - ht) / .25; c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.beginPath(); c.arc(x, cy0, R * (1.1 + .6 * u), 0, TAU); c.stroke(); c.restore(); }
    if (W2 && c.__cuts && alpha > .3 && !p.yb) c.__cuts.push([x, cy0, R * (window.JCUT_K || 1.4), id]);   /* fix1 19.12: 1.8 ball, 15 % crown (jungle1.html) */   // stage 3b: the hole in the crowns over this ball (face readable)
    if (window.BT_FACES && alpha > .5) { const M = c.getTransform(); window.BT_FACES.push({ id, x: M.a * x + M.e, y: M.d * cy0 + M.f, r: R * M.a * (p.sc || 1), mouth, talk: !!L }); }
    const barF = g => { if (p.inPlane || A > 120) return; if (P.CB) { if (!out && !p.swim && alpha > .5 && !p.ped) P.CB.bar(g, id, x, y + (W2 ? 30 : 16), h, s, gas || poi, T, hpBar); } else if (!out && (h < 99.5 || gas) && !p.swim && alpha > .5) hpBar(g, x, y + (W2 ? 30 : 16), h, gas || poi, s); };
    if (W2 && c.__bars) { const M = c.getTransform(); c.__bars.push(g => { g.save(); g.setTransform(M); barF(g); g.restore(); }); } else barF(c); }   // stage 3b: the bar drawn after the crowns (never covered)   // V2: the bar lower, the ground shadow shows
  function puff(c, x, y, s) { for (let k = 0; k < 4; k++) { const u = (s * 2.2 + k * .25) % 1; c.fillStyle = `rgba(230,235,120,${.75 * (1 - u)})`; c.strokeStyle = `rgba(90,80,20,${.6 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.arc(x + u * 50, y - u * 20 + 10 * sin(k * 2), 7 + 12 * u, 0, TAU); c.fill(); c.stroke(); } }
  function hpBar(c, x, y, h, g, s) { const w = 104, H = 14; c.save(); c.fillStyle = 'rgba(20,16,30,.75)'; c.beginPath(); c.roundRect(x - w / 2 - 3, y - 3, w + 6, H + 6, 8); c.fill();
    const col = g ? '#D4E040' : h > 50 ? '#3AD06A' : h > 25 ? '#F0C030' : '#F04A3A'; c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(0, w * h / 100), H, 6); c.fill();
    if (g) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { const xx = x - w / 2 + ((s * 40 + i * 26) % w); if (xx < x - w / 2 + w * h / 100) c.fillRect(xx, y + 2, 4, H - 4); } }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - w / 2 - 3, y - 3, w + 6, H + 6, 8); c.stroke(); c.restore(); }
  function ghost(c, x, y, u) { const k = seg(u, 0, 1.6), gy = y - R - 40 - 260 * eoc(k); c.save(); c.globalAlpha = .85 * (1 - seg(u, 1.2, 1.9));
    c.fillStyle = 'rgba(230,240,255,.8)'; c.strokeStyle = 'rgba(60,70,110,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(x, gy, R * .9, PI, 0); for (let i = 0; i <= 6; i++) c.lineTo(x + R * .9 - i * R * .3, gy + R * .9 + (i % 2 ? 0 : 18) + 5 * sin(u * 9 + i)); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = INK; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(x + sd * R * .3, gy - 4, 7, 11, 0, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(x, gy + R * .35, 10, 14, 0, 0, TAU); c.fill(); c.restore(); }
  // ---------------- the gas drawing (the probe's: mustard, translucent, a glowing edge); before GAS_T0 only a light haze at the coast
  let PUFS = null; function puffSprites() { if (PUFS) return PUFS; PUFS = [0, 1, 2, 3].map(v => { const W = 320, H = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.filter = 'blur(6px)'; for (let i = 0; i < 7; i++) { const q = j => ((Math.sin((v * 31 + i * 7 + j) * 12.9898) * 43758.5453) % 1 + 1) % 1, x = W * (.25 + .5 * q(1)), y = H * (.35 + .3 * q(2)), rx = W * (.16 + .14 * q(3)), ry = H * (.12 + .1 * q(4));
        g.save(); g.translate(x, y); g.rotate((q(5) - .5) * .6); g.scale(1, ry / rx); const gr = g.createRadialGradient(-rx * .25, -rx * .3, rx * .05, 0, 0, rx);
        gr.addColorStop(0, 'rgba(255,236,140,.55)'); gr.addColorStop(.45, 'rgba(222,178,52,.45)'); gr.addColorStop(.8, 'rgba(140,100,24,.34)'); gr.addColorStop(1, 'rgba(110,78,18,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }
      return cv; }); return PUFS; }
  function gasDraw(c, s, cm) { const pre = !GAS_ON(s), r = GR(s), a = pre ? .45 : 1, Pf = puffSprites();
    const x0 = cm.x - 1100 / cm.z, x1 = cm.x + 1100 / cm.z, y0 = cm.y - 640 / cm.z, y1 = cm.y + 640 / cm.z;
    const far = Math.max(hyp(x0 - GC.x, y0 - GC.y), hyp(x1 - GC.x, y0 - GC.y), hyp(x0 - GC.x, y1 - GC.y), hyp(x1 - GC.x, y1 - GC.y)); if (far < r - 20) return;
    c.save(); c.globalAlpha = a; const outside = rr => { c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.arc(GC.x, GC.y, rr, 0, TAU, true); };
    if (!pre) { c.globalCompositeOperation = 'multiply'; for (const [d, col] of [[0, 'rgb(170,150,90)'], [150, 'rgb(205,190,140)'], [400, 'rgb(215,205,165)']]) { c.fillStyle = col; outside(r + d); c.fill('evenodd'); } c.globalCompositeOperation = 'source-over'; }
    for (const [d, al] of [[10, .26], [160, .16], [420, .14]]) { c.fillStyle = `rgba(215,175,45,${al})`; outside(r + d); c.fill('evenodd'); }
    const lw = 1 / Math.max(cm.z, .4); if (!pre) { c.lineWidth = 14 * lw; c.strokeStyle = 'rgba(30,24,10,.4)'; c.beginPath(); c.arc(GC.x, GC.y, Math.max(10, r - 40), 0, TAU); c.stroke(); c.lineWidth = 7 * lw; c.strokeStyle = '#FFFFFF'; c.stroke(); }
    const sp = pre ? 0 : s; for (let b = 8; b >= 0; b--) { const band = r + 70 + b * 110; if (band > far + 200) continue; const step = b === 0 ? 80 : 120, n = Math.ceil(TAU * band / step), dir = b % 2 ? 1 : -1;
      for (let i = 0; i < n; i++) { const h1 = ((i * 7919 + b * 104729) % 1000) / 1000, an = (i + .5 * h1) / n * TAU + dir * (sp + s * .3) * 14 / band, rr = band + 40 * sin(s * .7 + i * 1.3 + b) + (h1 - .5) * 60, x = GC.x + cos(an) * rr, y = GC.y + sin(an) * rr;
        const k = (1 + .12 * sin(s * 1.1 + i * 1.7 + b)), w = (b === 0 ? 230 : 200 + 80 * h1) * k, h = w * (.55 + .15 * h1); if (x < x0 - w || x > x1 + w || y < y0 - h || y > y1 + h) continue;
        const al = b === 0 ? .9 : b === 1 ? .7 : (h1 > .3 ? .55 : 0); if (!al) continue; c.globalAlpha = a * al * (pre ? .6 : 1); c.drawImage(Pf[(i + b) % 4], x - w / 2, y - h / 2, w, h); } }
    c.globalAlpha = a;
    if (!pre) { c.globalCompositeOperation = 'lighter'; const wav = q => { c.beginPath(); const N = 360; for (let i = 0; i <= N; i++) { const an = i / N * TAU, rr = r + 12 + 10 * sin(an * 40 + s * 2) + 6 * sin(an * 97 - s * 3) + q; i ? c.lineTo(GC.x + cos(an) * rr, GC.y + sin(an) * rr) : c.moveTo(GC.x + cos(an) * rr, GC.y + sin(an) * rr); } c.closePath(); };
      const fk = .85 + .15 * sin(s * 9); for (const [wd, col] of [[70, `rgba(255,190,40,${.16 * fk})`], [34, `rgba(255,215,70,${.35 * fk})`], [12, `rgba(255,240,150,${.85 * fk})`], [4, 'rgba(255,255,230,.95)']]) { c.lineWidth = wd * lw * 1.2; c.strokeStyle = col; wav(0); c.stroke(); }
      for (let gy = Math.floor(y0 / 110) * 110; gy < y1; gy += 110) for (let gx = Math.floor(x0 / 110) * 110; gx < x1; gx += 110) { const k1 = ((gx * 73856093) ^ (gy * 19349663)) >>> 0, h1 = (k1 % 997) / 997, h2 = (k1 % 991) / 991;
        const ph = (s * (.25 + .3 * h1) + h2) % 1, x = gx + h1 * 110 + 18 * sin(s * 1.5 + h2 * 9), y = gy + h2 * 110 - ph * 90; if (hyp(x - GC.x, y - GC.y) < r + 40) continue; const al = sin(ph * PI);
        const g = c.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, `rgba(255,245,170,${.9 * al})`); g.addColorStop(.35, `rgba(255,200,60,${.4 * al})`); g.addColorStop(1, 'rgba(255,180,40,0)'); c.fillStyle = g; c.fillRect(x - 14, y - 14, 28, 28); }
      c.globalCompositeOperation = 'source-over'; }
    c.restore(); }
  // ---------------- screen space: the broadcast window, the scoreboard (24), the minimap
  function windowBox(c, T, k, show, text) { if (!show) return; const { a, b } = show, inU = sm(seg(T, a, a + .3)), outU = seg(T, b - .35, b); if (inU <= 0 || outU >= 1) return;
    /* fix 19.12 (owner, 4:06): no slide over the flags panel / off the left edge — the window stays right of the panel (X 300) and fades in/out in place */
    const W = 470, H = 290, X = 300, Y = 60; c.save(); c.globalAlpha = inU * (1 - outU); c.__noText = false; if (window.WINLOG) window.WINLOG.push({ T, X, Y, W, H, al: inU * (1 - outU) });
    c.fillStyle = 'rgba(10,8,20,.45)'; c.beginPath(); c.roundRect(X + 10, Y + 12, W, H, 22); c.fill(); if (window.TL && TL.box && inU * (1 - outU) > .7) TL.box(c, 'opaque:window', X, Y, X + W, Y + H);
    c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 22); c.clip();
    c.fillStyle = BART.lin(c, 0, Y, 0, Y + H, [[0, '#1A2A5A'], [.7, '#2A1A4A'], [1, '#120C24']]); c.fillRect(X, Y, W, H);
    for (const sx of [.2, .8]) { c.fillStyle = BART.lin(c, 0, Y, 0, Y + H, [[0, 'rgba(255,240,190,.35)'], [1, 'rgba(255,240,190,0)']]); c.beginPath(); c.moveTo(X + W * sx - 20, Y); c.lineTo(X + W * sx + 20, Y); c.lineTo(X + W * sx + 120 * (sx < .5 ? 1 : -1) + 60, Y + H); c.lineTo(X + W * sx + 120 * (sx < .5 ? 1 : -1) - 60, Y + H); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(60,180,90,.35)'; for (let i = 0; i < 6; i++) { c.save(); c.translate(X + 20 + i * 90, Y + H - 80); c.rotate(-.8 + i * .25); c.beginPath(); c.ellipse(0, -44, 14, 60, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#0A0A18'; c.beginPath(); c.roundRect(X + W - 180, Y + 36, 146, 96, 10); c.fill(); c.strokeStyle = '#5AE0FF'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#FFE680'; c.font = `900 19px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAST BALL', X + W - 107, Y + 70); c.fillText('STANDING', X + W - 107, Y + 98);
    const L = LINES.find(l => l.who === 'EARTH' && T >= l.v && T < l.e), mk = L ? .5 + .5 * abs(sin((T - L.v) * 15)) : 1, em = show.mood || 'smileT';
    FUS.earth(c, { x: X + 180, y: Y + H - 44, r: 95, t: T, mouth: L ? 'wheeP' : em, b: { mouthK: mk }, look: [.2, .05], wink: 0 });
    c.fillStyle = BART.lin(c, 0, Y + H - 60, 0, Y + H, [[0, '#C89030'], [1, '#6A4210']]); c.fillRect(X, Y + H - 52, W, 52); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(X, Y + H - 52); c.lineTo(X + W, Y + H - 52); c.stroke();
    if (window.BT_FACES) window.BT_FACES.push({ id: 'EARTH', x: k * (X + 180), y: k * (Y + H - 139), r: k * 95, mouth: L ? 'wheeP' : em, talk: !!L });
    if (text) { c.fillStyle = 'rgba(200,20,40,.92)'; c.fillRect(X, Y + H - 48, W, 44); c.fillStyle = '#FFFFFF'; c.font = `900 ${text.length > 26 ? 19 : 23}px ${FONT}`; c.textAlign = 'left'; c.fillText(text, X + 16, Y + H - 26);
      if (window.BT_TEXT) window.BT_TEXT.push({ x: k * X, y: k * (Y + H - 48), w: k * W, h: k * 44, s: text }); }
    c.restore();
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.roundRect(X, Y, W, H, 22); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#FFE680'; c.stroke();
    const lv = .6 + .4 * sin(T * 6); c.fillStyle = `rgba(230,30,50,${lv})`; c.beginPath(); c.roundRect(X + 16, Y + 14, 80, 30, 8); c.fill(); c.fillStyle = '#FFFFFF'; c.font = `900 19px ${FONT}`; c.textAlign = 'center'; c.fillText('● LIVE', X + 56, Y + 30);
    c.__noText = false; c.restore(); }
  const CHIPC = new Map(); let MUSED = new Map();
  function chip(c, id, x, y, r, T, grey) { const sc = Math.hypot(c.getTransform().a, c.getTransform().b) || 1, key = `${id}:${r}:${grey ? 1 : 0}:${sc.toFixed(3)}`; let E = CHIPC.get(key);
    if (!E) { const Sz = Math.ceil(r * 2.9 * sc), cv = document.createElement('canvas'); cv.width = cv.height = Sz; const g = cv.getContext('2d'); g.setTransform(sc, 0, 0, sc, Sz / 2, Sz / 2);
      FUF.ball(g, { id, x: 0, y: r, r, t: 0, shadow: 0, look: [0, 0], brow: 'sly', mouth: grey ? 'wavyP' : 'smileT', mouthK: 1 });
      if (grey) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.beginPath(); g.arc(0, 0, r * 1.04, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(60,60,70,.45)'; g.fill();
        g.strokeStyle = '#E83A3A'; g.lineWidth = r * .22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .7, -r * .7); g.lineTo(r * .7, r * .7); g.moveTo(r * .7, -r * .7); g.lineTo(-r * .7, r * .7); g.stroke(); }
      E = { cv, S: Sz, sc }; CHIPC.set(key, E); }
    c.drawImage(E.cv, x - E.S / 2 / E.sc, y - E.S / 2 / E.sc, E.S / E.sc, E.S / E.sc); }
  function scoreboard(c, T, k) { const s = S(T), n = IDS.filter(id => !(s >= outAt(id) + .6)).length, X = 98, Y0 = 150, DY = 62;
    c.save(); c.fillStyle = 'rgba(14,10,28,.9)'; c.beginPath(); c.roundRect(X - 8, Y0 - 66, 144, 66 + 12 * DY + 4, 16); c.fill(); if (window.TL && TL.box) TL.box(c, 'opaque:board', X - 8, Y0 - 66, X + 136, Y0 + 12 * DY + 4);   /* 17.12: an opaque panel — a face behind it is hidden (stop-list p.5) */ c.strokeStyle = 'rgba(255,230,160,.7)'; c.lineWidth = 3; c.stroke();
    c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = 'round'; const tx = `LEFT: ${n}`; c.strokeText(tx, X + 64, Y0 - 34); c.fillStyle = '#FFE680'; c.fillText(tx, X + 64, Y0 - 34);
    if (window.BT_TEXT) window.BT_TEXT.push({ x: k * X, y: k * (Y0 - 56), w: k * 128, h: k * 44, s: tx });
    IDS.forEach((id, i) => { const col = i < 12 ? 0 : 1, row = i % 12, x = X + 30 + col * 68, y = Y0 + 26 + row * DY, gr = s >= outAt(id) + .6;
      // the cross-out: the chip pops (1.15×) and turns grey with a red X
      const u = s - outAt(id) - .6, pop = u >= 0 && u < .35 ? 1 + .25 * sin(PI * u / .35) : 1; c.save(); c.translate(x, y); c.scale(pop, pop); chip(c, id, 0, 0, 24, T, gr); c.restore(); });
    c.restore(); }
  function minimap(c, T, k) { const W = 360, H = Math.round(W * JISL.WH / JISL.WW), X = 1920 - 96 - W, Y = 1080 - 54 - H, s = S(T), m = JISL.minimap(c, X, Y, W, H), mx = x => X + x * m.sx, my = y => Y + y * m.sy;
    c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 14); c.clip();
    { const r = GR(s); c.fillStyle = GAS_ON(s) ? 'rgba(225,180,45,.5)' : 'rgba(225,180,45,.22)'; c.beginPath(); c.rect(X, Y, W, H); c.ellipse(mx(GC.x), my(GC.y), r * m.sx, r * m.sy, 0, 0, TAU, true); c.fill('evenodd'); if (GAS_ON(s)) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.beginPath(); c.ellipse(mx(GC.x), my(GC.y), r * m.sx, r * m.sy, 0, 0, TAU); c.stroke(); } }
    for (const M of P.MARKS) { if (s < M.a || s > M.b) continue;
      if (M.kind === 'land') { const lnd = s >= M.land, pu = lnd ? 1 - seg(s, M.land, M.land + .5) : .5 + .5 * sin(s * 10); c.save(); c.translate(mx(M.x), my(M.y)); c.globalAlpha = lnd ? 1 - seg(s, M.b - .6, M.b) : 1;   // drop №2: the landing points
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.5; c.fillStyle = M.col; c.beginPath(); c.arc(0, 0, 5 + 5 * pu, 0, TAU); c.fill(); c.stroke(); c.restore(); continue; }
      const pa = M.blink ? .6 + .4 * sin(s * 9) : 1; c.save(); c.globalAlpha = pa; if (M.pillar && s < M.pillar) { c.fillStyle = 'rgba(255,236,150,.85)'; c.fillRect(mx(M.x) - 4, Y, 8, my(M.y) - Y); }
      c.translate(mx(M.x), my(M.y)); c.fillStyle = M.col || '#E8B90F'; c.strokeStyle = INK; c.lineWidth = 2.5; if (M.kind === 'boss') { c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#7AF0FF'; c.fillRect(-5, -3, 4, 3); c.fillRect(1, -3, 4, 3); } else { c.fillRect(-9, -9, 18, 18); c.strokeRect(-9, -9, 18, 18); } c.restore(); }
    IDS.forEach(id => { if (s >= outAt(id) + .6) return; const p = pos(id, s); chip(c, id, mx(p.x), my(p.y) - 1, 10, T, false); });
    c.restore(); const cm = cam(T); if (!SPLIT(s)) { const hw = 960 / cm.z, hh = 540 / cm.z; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.strokeRect(mx(cm.x - hw), my(cm.y - hh), 2 * hw * m.sx, 2 * hh * m.sy); } }
  // ---------------- the world frame for a camera
  function world(c, T, k, cm, only) { const s = S(T), actors = [], hw = 1100 / cm.z, hh = 700 / cm.z;
    const vis = (x, y, m = 400) => x > cm.x - hw - m && x < cm.x + hw + m && y > cm.y - hh - m && y < cm.y + hh + 900;
    for (const id of IDS) { if (only && !only.includes(id)) continue; if (s > outAt(id) + 7) continue; const p = pos(id, s); const O = OUT[id];
      const px = O && s >= O.s ? (O.x0 != null ? O.x0 : p.x) : p.x, py = O && s >= O.s ? (O.y0 != null ? O.y0 : p.y) : p.y; if (!vis(px, py - (p.yb ? p.air || 0 : 0), 600)) continue;
      const ph = P.CB ? pos(id, P.CB.hs(id, s)) : p; actors.push({ y: py + (p.yb || 0), draw: g => hero(g, id, T, { p: ph }) }); }
    for (const F of P.FX) { if (s < F.a || s > F.b) continue; if (F.only && only && !F.only.some(id => only.includes(id))) continue; if (F.split != null && F.split !== (only ? only.__side : null)) continue;
      const y = typeof F.y === 'function' ? F.y(s) : F.y ?? 1e9; actors.push({ y, draw: g => F.draw(g, s, (s - F.a) / (F.b - F.a), T) }); }
    actors.push({ y: -1e9, draw: g => gasDraw(g, s, cm) });
    JISL.draw(c, cm, s, k, actors); }
  // ---------------- the split screen (diagonal), two cameras
  const SPLIT = s => P.SPLIT.find(q => s >= q.a && s < q.b);
  function split(c, T, k, q) { const s = S(T), slide = eoc(seg(s, q.a, q.a + .35)) * (1 - eio(seg(s, q.b - .35, q.b))), d = 140;
    const half = (side, fn) => { c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.beginPath(); if (side < 0) { c.moveTo(0, 0); c.lineTo(960 + d, 0); c.lineTo(960 - d, 1080); c.lineTo(0, 1080); } else { c.moveTo(960 + d, 0); c.lineTo(1920, 0); c.lineTo(1920, 1080); c.lineTo(960 - d, 1080); } c.closePath(); c.clip(); fn(); c.restore(); };
    for (const [side, H] of [[-1, q.L], [1, q.R]]) half(side, () => { let cm = H.cam(s); if (P.CB && P.CB.camSplit) cm = P.CB.camSplit(s, cm, H.only, side); const only = H.only.slice(); only.__side = side; world(c, T, k, { x: cm.x - side * 230 / cm.z, y: cm.y, z: cm.z }, only); });
    c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = slide; c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.moveTo(960 + d, -10); c.lineTo(960 - d, 1090); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 12; c.stroke();
    for (const [id, x, y] of [[q.L.label, 110, 960], [q.R.label, 1640, 110]]) { c.fillStyle = 'rgba(14,10,28,.7)'; c.beginPath(); c.roundRect(x - 10, y - 36, 170, 72, 16); c.fill(); chip(c, id, x + 32, y, 26, T, false); c.font = `900 34px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText(id, x + 72, y); }
    c.restore(); }
  // ---------------- the frame
  // fix1 19.12: a cut-in (its own location, full screen) while the world is held (P.SLOW hold at q.s, q.d s)
  const cutAt = T => (P.CUT || []).find(q => T >= q.v0 && T < q.v0 + q.d);
  function draw(c, T, k, o = {}) { c.setTransform(1, 0, 0, 1, 0, 0); const s = S(T); MUSED = new Map();
    { const q = cutAt(T); if (q) { tlText(c); if (window.TL && TL.cam) TL.cam(1.5); c.save(); c.setTransform(k, 0, 0, k, 0, 0); q.draw(c, T - q.v0, { T, k, talk: who => !!talking(who, T), faces: window.BT_FACES || null }); c.restore(); return; } }
    tlText(c); const q = SPLIT(s); if (window.TL && TL.cam) TL.cam(q ? 1.5 : cam(T).z);
    if (q) split(c, T, k, q); else world(c, T, k, cam(T));
    c.save(); c.setTransform(k, 0, 0, k, 0, 0);
    if (GAS_ON(s)) { const a = .18 * sm(seg(s, GAS_T0, GAS_T0 + 1)); const g = c.createRadialGradient(960, 540, 380, 960, 540, 1150); g.addColorStop(0, 'rgba(170,130,20,0)'); g.addColorStop(1, `rgba(140,105,15,${a})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }
    for (const F of P.SCREEN) if (s >= F.a && s <= F.b) F.draw(c, s, (s - F.a) / (F.b - F.a), T, k);
    const W = P.WIN.find(w => T >= V(w.a) - .01 && T < V(w.b)); windowBox(c, T, k, W ? { a: V(W.a), b: V(W.b), mood: W.mood } : null, W ? W.text : '');
    for (const [a, b, text, y, px, tx] of P.TITLES) if (s >= a && s < b) { const al = sm(seg(s, a, a + .3)) * (1 - sm(seg(s, b - .3, b))), sc = .8 + .2 * eoc(seg(s, a, a + .35)); c.save(); c.globalAlpha = al; c.translate(tx || 1110, y); c.scale(sc, sc); c.font = `900 ${px || 64}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = (px || 64) * .24; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = '#FFE680'; c.fillText(text, 0, 0); c.restore(); }
    if (!q && !(P.NOHUD && P.NOHUD.some(([a, b]) => s >= a && s < b))) { scoreboard(c, T, k); minimap(c, T, k); }
    c.restore(); }
  function tlText(c) { if (c.__tl || !window.TL || !TL.text) return; c.__tl = 1; const ft = c.fillText, st = c.strokeText; c.strokeText = function (...a) { if (!this.__noText) return st.apply(this, a); };
    c.fillText = function (s, x, y, mw) { if (this.__noText) return; const w = this.measureText(s).width, h = +((/(\d+(?:\.\d+)?)px/.exec(this.font) || [0, 20])[1]), al = this.textAlign, bl = this.textBaseline;
      const x0 = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x, y0 = bl === 'middle' ? y - h / 2 : bl === 'top' ? y : bl === 'bottom' ? y - h : y - h * .8;
      if (String(s).trim() && !this.__noTL) TL.text(this, s, x0, y0, x0 + w, y0 + h); return ft.call(this, s, x, y, ...(mw != null ? [mw] : [])); }; }
  // ---------------- build + the stop-list meta + positions for the gas check
  function build() { P = window.J1PLAN(Object.assign(api, { pos: (id, s) => pos(id, s), hero, chip, outAt: id => outAt(id), hp: (id, s) => hp(id, s), V: s => V(s), S: T => S(T) }));
    GK = P.GAS; GAS_T0 = P.GAS_T0; buildActs(); if (window.J1COMBAT) { window.J1COMBAT(P, Object.assign(api, { hpBar, cam: T => cam(T) })); P.SLOW.sort((a, b) => a.s - b.s); buildActs(); } buildTime(); for (const q of P.CUT || []) q.v0 = V(q.s - 1e-4); LEN = P.END; buildLines(); buildGas(); buildOuts(); }
  build();
  function setData() { const VE = V(P.END);
    const outs = IDS.filter(id => OUT[id]).map(id => ({ id, t: V(OUT[id].s) }));
    const actions = [...outs.map(o => ({ start: o.t, end: o.t + 1.3, name: `${o.id} out` })), ...P.ACTIONS.map(([a, b, n]) => ({ start: V(a), end: V(b), name: n }))];
    const events = [...P.EV.map(([t, n]) => ({ t: V(t), name: n })), ...outs.map(o => ({ t: o.t, name: `${o.id} out` }))].sort((a, b) => a.t - b.t);
    if (window.TL && TL.setMeta) TL.setMeta({ end: VE, cuts: [], scenes: [], firstEvent: .6, title: { present: true, required: false }, actions, effects: [], events, mustSee: [],
      speech: LINES.map(l => ({ who: l.who, start: l.v, end: l.e, text: l.text })), dead: outs, hazards: true, ...(P.END_SCREEN ? { endScreen: [V(P.END_SCREEN), VE] } : {}) });
    return VE; }
  // the dangers for tools/arena/hazard_check.mjs (16.12): the map's own (JISL.HAZ, always on) + the plan's P.HAZ ({ id, kind, circle|rect|poly|path+w, on: [[a,b]], off: [[a,b,how]] } in scene s);
  //   P.TRAP [[id, hazId, s0, s1]] — the danger holds the hero (caught / falls / bitten) from s0 to s1 (s1 omitted = till out)
  const trapAt = (id, s) => { const q = (P.TRAP || []).find(([h, , a, b]) => h === id && s >= a && s < (b ?? Math.max(outAt(id), a + 1))); return q ? q[1] : null; };
  function positions(fps = 30) { const F = [], VE = V(P.END); for (let i = 0; i <= VE * fps; i++) { const T = i / fps, s = S(T);
      const cq = cutAt(T); F.push({ T: +T.toFixed(4), s: +s.toFixed(4), cut: cq ? { name: cq.name, tc: +(T - cq.v0).toFixed(4), a: cq.actors ? cq.actors(T - cq.v0) : null } : null, gas: GAS_ON(s) ? { x: GC.x, y: GC.y, r: +GR(s).toFixed(2) } : null, h: Object.fromEntries(IDS.map(id => { const p = pos(id, s);
        return [id, { x: +p.x.toFixed(1), y: +p.y.toFixed(1), hp: +hp(id, s).toFixed(3), hit: +hits(id, s).toFixed(3), out: s >= outAt(id), air: +((p.air || 0) + (p.fly || 0)).toFixed(1), hide: !!p.hide, trap: trapAt(id, s) }]; })) }); }
    const vI = L => L && L.map(([a, b, ...r]) => [+V(a).toFixed(4), +V(b).toFixed(4), ...r]);
    const haz = [...JISL.HAZ.map(z => ({ ...z })), ...(P.HAZ || []).map(z => ({ ...z, on: vI(z.on), off: vI(z.off), draw: undefined })), { id: 'gas', kind: 'gas' }];
    return { fps, len: VE, dur: VE, dps: DPS, frames: F, haz }; }
  // fix1 19.12: the drawn point of a hero (pos + drift) and who the camera shows, for tools/arena/jungle1_still_check.mjs
  function drawn(id, T) { const s = S(T), p = pos(id, s), d = s >= outAt(id) ? null : drift(id, s, p); return { x: p.x + (d ? d.x : 0), y: p.y + (d ? d.y : 0), air: (p.air || 0) + (p.fly || 0) + (d ? d.air : 0), hide: !!p.hide, out: s >= outAt(id), still: stillAt(id, s), trap: !!trapAt(id, s), plane: !!(p.inPlane || p.chute > 0 || p.yb), ped: !!p.ped }; }
  function onScreen(T) { const s = S(T); if (cutAt(T)) return []; const q = SPLIT(s); if (q) return [...q.L.only, ...q.R.only]; const cm = cam(T), hw = 960 / cm.z, hh = 540 / cm.z;
    return IDS.filter(id => { const p = pos(id, s); return p.x > cm.x - hw - 20 && p.x < cm.x + hw + 20 && p.y - (p.air || 0) > cm.y - hh + 40 && p.y - (p.air || 0) < cm.y + hh + 60; }); }
  return { draw, setData, positions, drawn, onScreen, cutAt: T => { const q = cutAt(T); return q ? { name: q.name, v0: q.v0, d: q.d } : null; }, cam, pos, hp, hero, get LINES() { return LINES; }, get OUT() { return OUT; }, get LEN() { return V(P.END); }, S: T => S(T), V: s => V(s), GR, GC, IDS, P: () => P, outAt, inGas, combat: () => P.CB && P.CB.report(s => V(s)), bossHp: s => P.CB ? P.CB.bossHp(s) : 100 };
})();
