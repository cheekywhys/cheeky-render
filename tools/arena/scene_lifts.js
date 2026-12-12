// tools/arena/scene_lifts.js — long_lifts_1 «ЛИФТЫ НАД ПРОПАСТЬЮ», the whole video: the montage (video time v → which part, which world,
// which game time g), the 4 worlds drawn from their physics (positions_<world>.json — the physics is never run here), the transitions
// (the survivors walk onto the new shore «marked» by the world they passed), the award, emotions from the physics events, the board.
// Stop 1 (storyboard + key frames) uses: setData, shot via CAM_FIX, montage(); the follow camera of the probe comes with the draft.
window.LIFTS1 = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const C = LIFTS_CORE, eo = ease.o, seg = (t, a, b) => cl((t - a) / (b - a));
  const ORDER = ['volcano', 'jungle', 'ice', 'space'], MARK = { volcano: 'soot', jungle: 'wet', ice: 'frost', space: 'stars' };
  const CARD = ['JP', 'BR', 'CH', 'CA', 'MX', 'IN', 'KR', 'TR', 'EG', 'KE', 'ZA', 'JM', 'GR', 'SE', 'GB', 'FR', 'ES', 'DE', 'US', 'CN', 'AR', 'NP', 'SA', 'VN', 'PT', 'UA', 'BT', 'MA', 'PH', 'NG', 'MN', 'LK'];
  const PICK0 = 3, PICK1 = 8, TRANS = 12, RECAP = 9, AWARD = 50;
  const D = {}; let SEGS = [], DUR = 0, OUTV = {}, WOUT = {}, r = 44;
  // ---------------- data + montage ----------------
  function prep(w, P) { const o = { P, R: { world: w, phase: P.phase, cracked: P.cracked, splash: P.splash, threats: P.threats, breaks: P.breaks }, idx: Object.fromEntries(P.ids.map((id, i) => [id, i])),
      EV: P.events, OUT: {}, HOW: {}, PLOP: {}, LAND: {}, JUMPS: [], FIN: {} };
    for (const e of P.events) { if (e.type === 'out') { o.OUT[e.id] = e.t; o.HOW[e.id] = e.how; } if (e.type === 'plop') o.PLOP[e.id] = e; if (e.type === 'land') (o.LAND[e.id] = o.LAND[e.id] || []).push(e); if (e.type === 'jump') o.JUMPS.push(e); if (e.type === 'finish') o.FIN[e.id] = e.t; }
    o.gEnd = Math.max(...P.events.filter(e => e.type === 'finish' || e.type === 'plop').map(e => e.t)) + 4; return o; }   // + «N left!» and a breath
  // protected game-time windows of a world (scripted moments, Nepal shots): a montage cut never goes through them
  function guard(w) { const W_ = D[w], O = W_.OUT, F = W_.FIN, L = W_.LAND, J = id => W_.JUMPS.filter(e => e.id === id), g = [];
    for (const h of W_.HOLD) g.push([h.g0 - 1, h.g1 + 1]);
    if (w === 'volcano') g.push([O.US, O.US + 4.5]);
    if (w === 'jungle') { g.push([L.CH[1].t - 1, O.CH + 1]); g.push([J('JM')[0].t - 2.5, J('BT')[0].t + 2]); }
    if (w === 'ice') g.push([J('BR')[0].t - 1, F.BR + 1]);
    if (w === 'space') g.push([O.JP, 1e9]);   // the final world is not cut: the duel builds from Japan's fall to the end
    return g; }
  // owner 12.12: a stretch with no fall > 15.5 s is cut to ~8 s (keeps 3.5 s after the last fall and 4.5 s before the next one — the
  // victim's lead-in); a cut = 1 frame jump + a short white flash. warp = [[g0, g1, speed]]: speed Infinity = cut, < 1 = slow motion.
  function warps(w) { const W_ = D[w], wp = [], F = [2.5, ...Object.values(W_.OUT)].sort((a, b) => a - b), G = guard(w);
    for (let i = 1; i < F.length; i++) { const a = F[i - 1] + 3.5, b = F[i] - 4.5; if (F[i] - F[i - 1] <= 15.5) continue;
      let free = [[a, b]]; for (const [x, y] of G) free = free.flatMap(([p, q]) => y <= p || x >= q ? [[p, q]] : [[p, Math.min(q, x)], [Math.max(p, y), q]].filter(([m, n]) => n - m > 0));
      const best = free.sort((m, n) => (n[1] - n[0]) - (m[1] - m[0]))[0]; if (best && best[1] - best[0] >= 2) wp.push([best[0], best[1], Infinity]); }
    if (w === 'space') { const S = W_, jpOut = S.OUT.JP, npJ = S.JUMPS.filter(e => e.id === 'NP'), npFin = S.FIN.NP;   // slow motion on the key jumps of the duel
      wp.push([jpOut - 1.0, jpOut + .5, .4], [npJ[npJ.length - 2].t - .1, npJ[npJ.length - 2].tLand + .2, .5], [npFin - 1.25, npFin + .35, .35]); }
    return wp.sort((p, q) => p[0] - q[0]); }
  function setData(all) {
    for (const w of ORDER) D[w] = prep(w, all[w]); r = D.volcano.P.r;
    for (const w of ORDER) D[w].HOLD = holds(w);
    D.space.gEnd = D.space.FIN.NP + 16;   // Nepal on the shore: the quiet moment + «Wait… who is that?!» + «NEPAL!»
    for (const w of ORDER) D[w].warp = warps(w);
    SEGS = []; let v = 0;
    SEGS.push({ kind: 'game', w: 'volcano', v0: 0, v1: vLen(D.volcano, D.volcano.gEnd) + (PICK1 - PICK0), pick: true }); v = SEGS[0].v1;
    for (const w of ORDER.slice(1)) { const pw = ORDER[ORDER.indexOf(w) - 1]; SEGS.push({ kind: 'recap', w: pw, v0: v, v1: v + RECAP }); v += RECAP;   // «N left!»: the fallen of the world in a row (8-min minimum, LONG_RULES)
      SEGS.push({ kind: 'trans', w, from: pw, v0: v, v1: v + TRANS }); v += TRANS;
      const len = vLen(D[w], D[w].gEnd); SEGS.push({ kind: 'game', w, v0: v, v1: v + len }); v += len; }
    SEGS.push({ kind: 'award', v0: v, v1: v + AWARD }); DUR = v + AWARD;
    OUTV = {}; WOUT = {}; for (const w of ORDER) for (const id of Object.keys(D[w].OUT)) { OUTV[id] = vOf(w, D[w].OUT[id]) + .35; WOUT[id] = w; }
    CUTS = []; for (const w of ORDER) for (const [a, , f] of D[w].warp) if (f === Infinity) CUTS.push(vOf(w, a));
    buildCam(); buildBursts();
    return DUR; }
  let CUTS = [], CAMCUTS = [];
  const vLen = (S, g) => { let v = g; for (const [a, b, f] of S.warp) v += (Math.min(g, b) - Math.min(g, a)) * (1 / f - 1); return v; };
  function gOfW(S, dv) { let g = 0, v = 0; for (const [a, b, f] of S.warp) { if (dv < v + (a - g)) return g + (dv - v); v += a - g; g = a; if (f === Infinity) { g = b; continue; }
      const L = (b - a) / f; if (dv < v + L) return a + (dv - v) * f; v += L; g = b; } return g + (dv - v); }
  function at(v) { const s = SEGS.find(q => v >= q.v0 && v < q.v1) || SEGS[SEGS.length - 1], u = v - s.v0;
    if (s.kind !== 'game') return { ...s, u };
    if (s.pick) return { ...s, g: u < PICK0 ? u : u < PICK1 ? null : gOfW(D.volcano, u - (PICK1 - PICK0)), u };
    return { ...s, g: gOfW(D[s.w], u), u }; }
  function vOf(w, g) { const s = SEGS.find(q => q.kind === 'game' && q.w === w); if (s.pick) return g < PICK0 ? g : vLen(D.volcano, g) + PICK1 - PICK0; return s.v0 + vLen(D[w], g); }
  const gOf = v => { const a = at(v); return a.kind === 'game' ? a.g : null; };
  function bs(w, id, g) { const P = D[w].P, f = cl(g * P.fps, 0, P.frames.length - 1), i0 = Math.floor(f), i1 = Math.min(P.frames.length - 1, i0 + 1), u = f - i0, k = D[w].idx[id], a = P.frames[i0][k], b = P.frames[i1][k];
    if (a[3] !== b[3]) return a; return a.map((x, j) => typeof x === 'number' && j !== 3 ? x + (b[j] - x) * u : x); }
  // ---------------- Nepal shots (owner 12.12): in every world the camera HOLDS Nepal close (×1.75) for ~2 s while Earth talks about others ----------------
  function holds(w) { const W_ = D[w], F = W_.FIN, O = W_.OUT, J = id => W_.JUMPS.filter(e => e.id === id);
    if (w === 'volcano') return [{ g0: F.BR - 3.8, g1: F.BR - 1.6, ids: ['NP'], line: 'E12' }];                       // «Where's Brazil?…» — the camera is on Nepal
    if (w === 'jungle') return [{ g0: F.JP - .4, g1: F.JP + 1.8, ids: ['NP'], line: 'E18' }];                          // «Japan, smooth as always.»
    if (w === 'ice') return [{ g0: O.BT + .25, g1: O.BT + 2.45, ids: ['NP'], line: 'E23' }];                            // Bhutan gone; «Only three left!»
    const j = J('NP')[1]; return [{ g0: j.tLand + .1, g1: j.tLand + 2.2, ids: ['NP'], line: 'E26' }]; }                // «Two left! Brazil and… wait… who is that?!»
  // ---------------- camera (probe fix1): CLOSE ×1.5 following the hero, wide only at a world's start; smooth precomputed track (τ 0.4 s), hard cut only at a
  // segment start / a montage cut. Hero per game time: Nepal hold > scripted scene > the next victim (lead-in → fall) > the latest jumper > wide.
  const ZF = 1.5, TAU_C = .4, CFPS = 30; let TRACK = [], BEATS = {};
  function beats(w) { const W_ = D[w], O = W_.OUT, L = W_.LAND, F = W_.FIN, J = id => W_.JUMPS.filter(e => e.id === id), B = [];
    const LEAD = { tip: 4, sink: 4, crack: 3, lava: 3.5, parrots: 3, icicle: 3.2, slip: 3, pushed: 4, hole: 3 };
    const falls = Object.entries(O).sort((a, b) => a[1] - b[1]); let prev = -9;
    for (const [id, t] of falls) { const host = (W_.P.scuffle || []).find(s => s.ids.includes(id)), ids = host ? host.ids : [id];
      B.push({ g0: Math.max(t - (LEAD[W_.HOW[id]] || 3), prev + 1.2), g1: t + 1.3, ids, fall: id, pri: 1, z: host ? 1.55 : 1.6 }); prev = t; }
    if (w === 'volcano') { B.push({ g0: 0, g1: PICK0, ids: ['MX'], pri: 4, z: 1.55, dx: 120 }); B.push({ g0: PICK0, g1: PICK0 + 1.6, wide: 1, pri: 4 }); B.push({ g0: O.US, g1: O.US + 4, ids: ['US'], pri: 2, z: 1.45, follow: 1 }); }
    else B.push({ g0: 0, g1: 3.6, wide: 1, pri: 4 });   // the threat fires once on an EMPTY platform: the whole abyss
    if (w === 'jungle') { B.push({ g0: L.CH[1].t - .3, g1: O.CH + 1.3, ids: ['CH'], pri: 2, z: 1.65 }); B.push({ g0: J('JM')[0].t - 2.2, g1: J('BT')[0].t + 1.2, ids: ['CA'], pri: 2, z: 1.5, dx: 160 }); }
    if (w === 'ice') B.push({ g0: J('BR')[1].t - .3, g1: J('BR')[1].t + 3, ids: ['BR'], pri: 2, z: 1.6 });
    for (const h of W_.HOLD) B.push({ ...h, pri: 3, z: 1.75, dx: 0 });
    const last = Math.max(...Object.values(F), ...Object.values(O)); B.push({ g0: last + 1.3, g1: 1e9, shore: 1, pri: 1 });   // «N left!»: the survivors on the far shore
    return B; }
  function heroAt(w, id, g) { const s = bs(w, id, g); let x = s[0], y = s[1]; const o = D[w].OUT[id];
    if ((s[3] === 3 || s[3] === 5) && o != null) { const q = bs(w, id, o); y = lerp(q[1], Math.min(y, 1000), .55); x = lerp(q[0], x, .7); } return { x, y }; }
  function target(w, g) { const W_ = D[w], act = BEATS[w].filter(b => g >= b.g0 && g < b.g1);
    const b = act.sort((p, q) => q.pri - p.pri || q.g0 - p.g0)[0];
    if (b && b.wide) return { x: 960, y: 540, z: 1 };
    if (b && b.shore) { const L = LIFTS_WORLDS[w].ledgeR; return { x: L.edge + 230, y: L.stand - 90, z: 1.4 }; }
    let ids = b ? b.ids : null;
    if (!ids) { const j = W_.JUMPS.filter(e => e.t <= g && [1, 2].includes(bs(w, e.id, g)[3])).pop(); if (!j) return { x: 960, y: 540, z: 1 }; ids = [j.id]; }
    const ps = ids.map(id => heroAt(w, id, g)), x = ps.reduce((a, p) => a + p.x, 0) / ps.length, y = ps.reduce((a, p) => a + p.y, 0) / ps.length;
    return { x: x + (b && b.dx != null ? b.dx : 70), y: y - 40, z: b ? b.z || ZF : 1.35 }; }
  function buildCam() { BEATS = {}; for (const w of ORDER) BEATS[w] = beats(w);
    TRACK = []; CAMCUTS = []; let c = null, d = null, seg0 = null, pT = null, lastCut = -9; const n = Math.ceil(DUR * CFPS) + 2, a = 1 - Math.exp(-2 / CFPS / TAU_C), mv = (p, T) => { p.x += (T.x - p.x) * a; p.y += (T.y - p.y) * a; p.z += (T.z - p.z) * a; };
    for (let i = 0; i < n; i++) { const v = i / CFPS, A = at(v); if (A.kind !== 'game' || A.g == null) { TRACK.push(null); c = d = null; continue; }
      const cut = CUTS.some(t => t > v - 1 / CFPS && t <= v) || seg0 !== A.v0; seg0 = A.v0;
      const T = target(A.w, A.g), dT = pT ? Math.hypot(T.x - pT.x, T.y - pT.y) : 0, soon = [...CUTS, ...SEGS.map(q => q.v0)].some(t => t > v && t < v + 3.5),
        jump = d && pT && !soon && ((dT > 420 && v - lastCut > 5) || (dT > 140 && v - lastCut > 8.5));   // a new hero far away: a hard cut, not a long pan (scene length)
      if (jump) { CAMCUTS.push(v); lastCut = v; } if (cut) lastCut = v; pT = T;
      if (!c || cut || jump) { c = { ...T }; d = { ...T }; } else { const p = { ...d }; mv(c, T); mv(d, c);
        const m = Math.hypot(d.x - p.x, d.y - p.y) * d.z, lim = 32 * 60 / CFPS; if (m > lim) { d.x = p.x + (d.x - p.x) * lim / m; d.y = p.y + (d.y - p.y) * lim / m; } }   // a pan never faster than 32 screen px per 60-fps frame
      TRACK.push({ ...d }); } }
  function cam(v) { const f = cl(v * CFPS, 0, TRACK.length - 1), i0 = Math.floor(f), A = TRACK[i0] || TRACK[i0 + 1] || { x: 960, y: 540, z: 1 }, B = TRACK[i0 + 1] || A, u = f - i0;
    const k = { x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u), z: Math.min(1.85, lerp(A.z, B.z, u)) }; let sx = 0, sy = 0;
    const a = at(v); if (a.kind === 'game' && a.g != null) for (const e of Object.values(D[a.w].PLOP)) { const u2 = a.g - e.t; if (u2 < 0 || u2 > .3) continue; const q = (1 - u2 / .3) * 6; sx += q * sin(u2 * 150); sy += q * cos(u2 * 120); }
    return { ...k, sx, sy }; }
  const toScreen = (k, x, y) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = cl(k.x, hw, 1920 - hw), cy = cl(k.y, hh, 1080 - hh); return [960 + (x - cx) * z + (k.sx || 0), 540 + (y - cy) * z + (k.sy || 0), z]; };
  // ---------------- mouths (probe fix1): open only while speaking (LIFTS_SPEECH) or in a short burst (≤ 0.45 s) on the ball's own beat; idle mouths rotate ----------------
  const OPENM = /^(grinT|yellT|roarT|smirkT|biteT|gulpT|clenchP|laughP|wheeP|gaspP|ohP|tongueP|lickP|dizzyP|smileF|smirkF|laugh|grin|roar|bite|scream|chatter|o_big)$/;
  const HAPPYC = ['smileT', 'smugP', 'pressP'], FEARC = ['puffP', 'tightT', 'flatP', 'pressP', 'wavyP'];
  const CLOSE = { laughP: 'H', wheeP: 'H', grinT: 'H', tongueP: 'H', lickP: 'H', smirkT: 'smugP', smirkF: 'smugP', clenchP: 'tightT', gaspP: 'F', ohP: 'F', yellT: 'F', biteT: 'F', gulpT: 'F', dizzyP: 'F' };
  const speaking = (id, v) => (window.LIFTS_SPEECH || []).some(L => L.who === id && v >= L.start - .05 && v <= L.end + .05);
  let BURST = {};
  function buildBursts() { BURST = {};
    for (const w of ORDER) { const W_ = D[w], EV = W_.EV, common = [...EV.filter(e => e.type === 'out' || e.type === 'crack').map(e => e.t), ...(W_.P.splash || []).map(s => s.t), ...(W_.P.threats || []).map(s => s.t)];
      BURST[w] = {}; for (const id of W_.P.ids) { const own = EV.filter(e => (e.id === id && ['jump', 'land', 'out', 'shove', 'finish'].includes(e.type))).map(e => e.t);
        const ts = [...own, ...common].sort((a, b) => a - b), Wn = []; let end = -9; for (const t of ts) if (t >= end + .2) { Wn.push([t, t + .45]); end = t + .45; } BURST[w][id] = Wn; } } }
  function mouthRule(w, id, i, g, v, st, o) {
    if (speaking(id, v)) { o.mouth = 'yellT'; o.mouthK = .65 + .35 * Math.abs(sin(v * 17)); return o; }
    if (!OPENM.test(o.mouth)) return o;
    if (BURST[w][id] && BURST[w][id].some(q => g >= q[0] && g < q[1])) return o;
    const c = CLOSE[o.mouth] || 'F'; o.mouth = c === 'H' ? HAPPYC[i % HAPPYC.length] : c === 'F' ? FEARC[(i + Math.floor(v / 3)) % FEARC.length] : c; o.mouthK = 1; return o; }
  const FAM = [['smileT', 'smugP', 'pressP', 'hmP', 'chewT', 'puffP', 'tightT', 'flatP', 'wavyP'], ['gaspP', 'ohP', 'yellT', 'gulpT', 'biteT', 'clenchP'], ['laughP', 'wheeP', 'grinT', 'tongueP', 'lickP', 'smirkT']];
  function dedupe(list) { const used = new Set(), vis = list.filter(q => q.vis).sort((a, b) => a.pri - b.pri); if (vis.length < 4) return;
    for (const q of vis) { if (q.m.mouth === 'yellT' && speaking(q.id, q.v)) { used.add('yellT'); continue; } if (!used.has(q.m.mouth)) { used.add(q.m.mouth); continue; }
      const fam = FAM.find(F => F.includes(q.m.mouth)) || FAM[0], alt = fam.find(x => !used.has(x)); if (alt) { q.m.mouth = alt; used.add(alt); } } }
  // ---------------- the board never hides a ball (probe fix1): see-through where a ball is under it ----------------
  const BOARD_R = [1436 - 8, 58 - 8, 1824 + 8, 274 + 8];
  function underBoard(v) { const a = at(v); if (a.kind !== 'game' || a.g == null) return 0; const k = window.CAM_FIX || cam(v);
    for (const id of D[a.w].P.ids) { const st = bs(a.w, id, a.g); if (st[3] === 5) continue; const [x, y, z] = toScreen(k, st[0], st[1]), rr = r * z * 1.25;
      if (x + rr > BOARD_R[0] && x - rr < BOARD_R[2] && y + rr > BOARD_R[1] && y - rr < BOARD_R[3]) return 1; } return 0; }
  function boardCover(v) { let m = 0; for (const d of [-.3, -.15, 0, .15, .3]) m = Math.max(m, underBoard(v + d) * (1 - Math.abs(d) / .4)); return m; }
  // ---------------- props ----------------
  const glove = (...q) => FUF.glove(...q);
  function arms(kind, t) { return (c, rr) => { const s = .42 * rr, g = (...q) => glove(c, ...q);
    if (kind === 'flail') for (const sd of [-1, 1]) g(sd * .8 * rr, -.1 * rr, sd * (1.15 + .1 * sin(t * 11 + sd)) * rr, (-.75 + .15 * sin(t * 15 + sd * 2)) * rr, .34 * rr, sd * .4 + sin(t * 13 + sd) * .5, 'open');
    else if (kind === 'up') { g(.9 * rr, 0, 1.1 * rr, -.95 * rr, s, -.2, 'open'); g(-.9 * rr, 0, -1.1 * rr, -.95 * rr, s, .2, 'open'); }
    else if (kind === 'cheer') { const w = sin(t * 12) * .2; g(.9 * rr, 0, 1.15 * rr, (-1 + w) * rr, s, -.2, 'fist'); g(-.9 * rr, 0, -1.15 * rr, (-1 - w) * rr, s, .2, 'fist'); }
    else if (kind === 'samba') { const w = sin(t * 9); g(.9 * rr, 0, (1.2 + .2 * w) * rr, (-.8 + .5 * w) * rr, s, -.3, 'open'); g(-.9 * rr, 0, (-1.2 + .2 * w) * rr, (-.3 - .5 * w) * rr, s, .3, 'open'); }
    else if (kind === 'pushR' || kind === 'pushL') { const d = kind === 'pushR' ? 1 : -1; g(d * .9 * rr, -.05 * rr, d * 1.45 * rr, -.15 * rr, s * 1.1, -d * 1.4, 'open'); g(d * .9 * rr, .3 * rr, d * 1.4 * rr, .28 * rr, s * 1.1, -d * 1.5, 'open'); }
    else if (kind === 'wave') { const w = sin(t * 9) * .25; g(.9 * rr, .05 * rr, 1.25 * rr, -.6 * rr, s, -.4 + w, 'open'); }
    else if (kind === 'balance') { const w = sin(t * 9) * .3; g(.85 * rr, 0, 1.4 * rr, (-.2 + w) * rr, s, -.2, 'open'); g(-.85 * rr, 0, -1.4 * rr, (-.2 - w) * rr, s, .2, 'open'); }
    else if (kind === 'hug') { g(.9 * rr, .2 * rr, .45 * rr, .55 * rr, s, -1.4, 'fist'); g(-.9 * rr, .2 * rr, -.45 * rr, .55 * rr, s, 1.4, 'fist'); } }; }
  const calculator = (t, txt) => (c, rr) => { c.save(); c.translate(1.25 * rr, .15 * rr); c.rotate(-.15); const w = .62 * rr, h = .86 * rr;   // CH: a big calculator held in the right glove
    c.fillStyle = '#5A6270'; c.strokeStyle = INK; c.lineWidth = .05 * rr; FRA.rrect(c, -w / 2, -h / 2, w, h, .08 * rr); c.fill(); c.stroke();
    c.fillStyle = '#B8F0B0'; c.fillRect(-w * .4, -h * .42, w * .8, h * .26); c.fillStyle = '#123'; c.font = `900 ${(.17 * rr) | 0}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, -h * .29);
    for (let i = 0; i < 9; i++) { c.fillStyle = i === 8 ? '#F0A030' : '#DDE'; c.fillRect(-w * .38 + (i % 3) * w * .28, -h * .08 + Math.floor(i / 3) * h * .17, w * .2, h * .12); }
    c.restore(); glove(c, .95 * rr, .25 * rr, 1.1 * rr, .35 * rr, .36 * rr, -.6, 'fist'); };
  const chute = k => (c, rr) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .04 * rr;   // US: the little parachute in soot
    for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * .7 * rr, -.6 * rr); c.lineTo(s * 1.3 * rr, -2.3 * rr); c.stroke(); }
    c.beginPath(); c.moveTo(-1.6 * rr, -2.2 * rr); c.quadraticCurveTo(0, -3.6 * rr, 1.6 * rr, -2.2 * rr); c.closePath(); c.fillStyle = '#E8E4DA'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(40,30,35,.55)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc((-1.1 + .55 * i) * rr, (-2.6 - .25 * hash(i)) * rr, .2 * rr, 0, TAU); c.fill(); } c.restore(); };
  const trophy = (c, rr) => { c.save(); c.translate(1.3 * rr, -.2 * rr); const s = rr / 60; c.scale(s, s); c.lineWidth = 3; c.strokeStyle = INK;
    c.fillStyle = CLIB.U.grad(c, -30, 0, 30, 0, [[0, '#C98A10'], [.5, '#FFE36A'], [1, '#B07808']]);
    c.beginPath(); c.moveTo(-30, -50); c.lineTo(30, -50); c.quadraticCurveTo(30, 0, 6, 8); c.lineTo(6, 26); c.lineTo(20, 34); c.lineTo(-20, 34); c.lineTo(-6, 26); c.lineTo(-6, 8); c.quadraticCurveTo(-30, 0, -30, -50); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(-34, -30, 12, PI * .5, PI * 1.5); c.stroke(); c.beginPath(); c.arc(34, -30, 12, -PI * .5, PI * .5); c.stroke(); c.restore(); glove(c, 1.0 * rr, .25 * rr, 1.15 * rr, .5 * rr, .36 * rr, -.4, 'fist'); };
  const medal = col => (c, rr) => { c.save(); c.strokeStyle = '#C0302A'; c.lineWidth = .1 * rr; c.beginPath(); c.moveTo(-.4 * rr, -.85 * rr); c.lineTo(0, .55 * rr); c.lineTo(.4 * rr, -.85 * rr); c.stroke();
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = .05 * rr; c.beginPath(); c.arc(0, .7 * rr, .22 * rr, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  // ---------------- emotions (from the events of the ball's own world) ----------------
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const IDLEC = ['smileT', 'pressP', 'flatP', 'hmP', 'smugP', 'puffP', 'chewT', 'tightT'];
  function mood(w, id, g, st, v) {
    const W_ = D[w], i = CARD.indexOf(id), fit = CLIB.outfit(id, g), o = { mouth: IDLEC[(i + Math.floor(v / 4)) % IDLEC.length], brow: fit.brow || 'flat', lid: blink(i, v), look: [.5 + .2 * sin(v * .6 + i), .1 * cos(v * .5 + i * 2)], wide: 0, fear: 0, jit: [0, 0], arms: null, tilt: 0, props: [] };
    const land = (W_.LAND[id] || []).filter(e => e.t <= g).pop(), out = W_.OUT[id], how = W_.HOW[id];
    for (const e of W_.EV) { if (e.type !== 'out' || e.id === id) continue; const u = g - e.t; if (u < 0 || u > 1.4) continue; const q = bs(w, e.id, g);
      o.mouth = ['gaspP', 'ohP', 'yellT', 'gulpT'][Math.floor(hash(i * 5.1) * 4)]; o.brow = 'up'; o.wide = u < .1 ? u / .1 : 1 - seg(u, 1, 1.4); o.lid = 0; o.look = [cl((q[0] - st[0]) / 220, -1, 1), cl((q[1] - st[1]) / 220, -1, 1)]; }
    if (st[3] === 0) { const front = W_.P.ids.filter(j => bs(w, j, g)[3] === 0)[0] === id; if (front && id !== 'NP') { o.mouth = 'wavyP'; o.brow = 'worried'; o.fear = .25; o.look = [.9, .5]; o.jit = [1.2 * sin(v * 40), 0]; } }
    if (st[3] === 1) { o.mouth = ['MX', 'BR'].includes(id) ? 'wheeP' : 'clenchP'; o.brow = ['MX', 'BR'].includes(id) ? 'up' : 'angry'; o.lid = 0; o.look = [1, .3]; o.arms = 'up'; }
    if (st[3] === 2 && land && g - land.t < .6) { o.mouth = 'smileT'; o.brow = 'up'; o.look = [.8, .2]; }
    // the victim before its fall: the rule reads on the face (tip: fear grows as the lift rises; sink: looks down; crack: «uh-oh»; threat: stares at the warning)
    if (out != null && st[3] === 2 && g > out - 3.2) { const k = seg(g, out - 3.2, out);
      if (how === 'tip') { o.mouth = 'biteT'; o.brow = 'worried'; o.fear = .8 * k; o.lid = 0; o.look = [0, -.9]; o.jit = [3 * k * sin(g * 85), 0]; o.arms = 'hug'; }
      if (how === 'sink') { o.mouth = 'gulpT'; o.brow = 'worried'; o.fear = .7 * k; o.lid = 0; o.look = [0, 1]; }
      if (how === 'crack' && land && g > land.t + .25) { o.mouth = 'ohP'; o.brow = 'up'; o.wide = 1; o.look = [0, 1]; o.lid = 0; }
      if ((how === 'lava' || how === 'parrots' || how === 'icicle' || how === 'hole') && g > out - 1.0) { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.lid = 0; o.fear = .6; o.look = how === 'icicle' ? [0, -1] : how === 'lava' ? [0, 1] : [-.8, 0]; }
      if (how === 'slip') { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.arms = 'balance'; o.tilt = .25 * sin(g * 14); } }
    if (st[3] === 3 || st[3] === 5) { o.mouth = how === 'hole' ? 'dizzyP' : 'yellT'; o.brow = 'worried'; o.wide = 1; o.lid = 0; o.fear = .6; o.look = [0, -1]; o.arms = 'flail';
      if (id === 'US' && w === 'volcano' && g - out > .45) { o.mouth = 'smugP'; o.brow = 'up'; o.arms = null; o.props.push(chute(seg(g - out, .45, .7))); } }
    if (st[3] === 4) { const u = g - W_.FIN[id]; o.mouth = u < .4 ? 'gaspP' : (i % 2 ? 'laughP' : 'grinT'); o.brow = 'up'; o.arms = u < 2.5 ? 'cheer' : null; o.happy = 1; o.look = [-.6, -.2]; }
    // ---- scenes
    if (id === 'CH' && w === 'jungle' && st[3] === 2 && (W_.LAND.CH || [])[1] && g >= W_.LAND.CH[1].t) { o.props.push(calculator(v, g - W_.LAND.CH[1].t < 1.8 ? '92%' : 'OK!')); o.mouth = 'hmP'; o.brow = 'sly'; o.look = [.9, .5]; o.lid = .3; }
    if (id === 'CA' && w === 'jungle' && st[3] === 0) { o.arms = 'wave'; o.mouth = 'smileT'; o.brow = 'up'; o.look = [-.9, 0]; }
    if (id === 'BR' && w === 'ice' && (st[3] === 2 || st[3] === 1)) { o.arms = 'samba'; o.tilt = .3 * sin(v * 9); o.mouth = 'grinT'; o.brow = 'up'; }
    if (id === 'NP' && w === 'ice' && D.ice.OUT.BT != null && g > D.ice.OUT.BT && g < D.ice.OUT.BT + 3.5) { o.mouth = 'flatP'; o.brow = 'worried'; o.lid = .45; o.look = [-.6, .9]; o.arms = null; o.happy = 0; }
    if (id === 'NP' && st[3] === 0 && !o.wide) { o.mouth = 'smileT'; o.lid = .3; o.brow = 'flat'; }   // the quiet one: calm on every ledge
    return o; }
  // ---------------- one ball ----------------
  function drawBall(c, w, id, g, st, v, m, extra = []) {
    const fit = CLIB.outfit(id, v), i = CARD.indexOf(id), props = [...(fit.props || []), ...m.props]; if (m.arms) props.push(arms(m.arms, v + i));
    const br = sin(v * 2.4 + i * 1.3), tint = LIFTS_WORLDS[w].tint;
    const b = { x: 0, y: r, r, id, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK ?? 1, happy: m.happy,
      sx: st[4] * (1 + .025 * br), sy: st[5] * (1 - .025 * br), mouthY: fit.mouthY || 0, rim: `rgba(${tint[0]},${tint[1]},${tint[2]},.55)`, under: fit.under || [], inside: extra, props, over: fit.over || [] };
    if (st[3] === 0 || st[3] === 2 || st[3] === 4) { c.save(); c.fillStyle = 'rgba(10,8,20,.4)'; c.beginPath(); c.ellipse(st[0], st[1] + r * .98, r, r * .2, 0, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.translate(st[0], st[1]); c.rotate(st[2] + m.tilt); FUF.ball(c, b); c.restore();
    if (window.LIFTS_FACES) { const T = c.getTransform(); LIFTS_FACES.push({ id, x: T.a * st[0] + T.e, y: T.d * st[1] + T.f, r: r * T.a * st[4], mouth: m.mouth, brow: m.brow }); }
  }
  const camSet = (c, s, k) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = cl(k.x, hw, 1920 - hw), cy = cl(k.y, hh, 1080 - hh); c.setTransform(s * z, 0, 0, s * z, s * (960 - cx * z + (k.sx || 0)), s * (540 - cy * z + (k.sy || 0))); };
  const markOf = (id, upto) => { const k = ORDER.indexOf(upto); return k > 0 ? MARK[ORDER[k - 1]] : null; };   // survivors carry the last world they passed
  // ---------------- a game frame ----------------
  function drawGame(c, w, g, v, s, cam) {
    const W_ = D[w], R = W_.R; camSet(c, s, cam || { x: 960, y: 540, z: 1 });
    LFA.bg(c, w); LFW.rails(c, R, g);
    const hz = C.hazards(R, g);
    for (const h of hz) if (h.kind === 'lava' && h.ph === 'warn') LFW.threat(c, h, g);
    for (const p of C.platforms(R, g)) { const brk = R.breaks[p.id], o = {}; if (p.cracked && brk != null && g > brk - .5) { o.spread = seg(g, brk - .38, brk); o.crackK = .55 + .4 * o.spread; } LFW.platform(c, p, g, w, o); }
    for (const h of hz) if (h.kind === 'lava' && h.ph !== 'warn') LFW.threat(c, h, g);
    for (const h of hz) if (h.kind === 'blackhole' || (h.kind === 'icicles' && h.ph === 'warn')) LFW.threat(c, h, g);
    const order = W_.P.ids.map(id => ({ id, v, st: bs(w, id, g) })).filter(q => q.st[3] !== 5 && q.st[0] > -60 && q.st[0] < 1980).sort((a, b) => (a.st[3] === 3) - (b.st[3] === 3));
    const mk = markOf(null, w), fadeMark = 1 - seg(g, 6, 14), kc = cam || { x: 960, y: 540, z: 1 };
    for (const q of order) { const i = CARD.indexOf(q.id); q.m = mouthRule(w, q.id, i, g, v, q.st, mood(w, q.id, g, q.st, v)); const [x, y, z] = toScreen(kc, q.st[0], q.st[1]), rr = r * z;
      q.vis = x > -rr && x < 1920 + rr && y - rr < 1080 + rr && y + rr > -rr; q.pri = q.st[3] === 0 ? 100 - q.st[0] / 20 : q.st[3]; }
    dedupe(order);
    for (const q of order) { const ex = mk && fadeMark > 0 && !W_.OUT[q.id] ? [(c2, rr) => { c2.save(); c2.globalAlpha *= fadeMark; LFW.mark(mk)(c2, rr); c2.restore(); }] : [];
      if (q.st[3] === 3 && W_.HOW[q.id] === 'lava') ex.push(LFW.mark('soot')); drawBall(c, w, q.id, g, q.st, v, q.m, ex); }
    for (const h of hz) if (h.kind === 'parrots' || (h.kind === 'icicles' && h.ph !== 'warn')) LFW.threat(c, h, g);
    for (const e of Object.values(W_.PLOP)) LFW.splash(c, w, e.x, e.y - 20, (g - e.t) / 1.1);
    if (w === 'jungle' && W_.PLOP.MX) croc(c, W_.PLOP.MX, g);   // the scheme's joke ×1: Mexico falls — a crocodile snaps past in the river
    LFW.particles(c, w, v);
  }
  function croc(c, e, g) { const u = (g - e.t + .35) / 1.5; if (u < 0 || u > 1) return; const up = sin(PI * u), snap = abs(sin(u * PI * 3)), x = e.x + 70 - 60 * u, y = e.y + 10;
    c.save(); c.translate(x, y - 46 * up); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round';
    for (const sd of [-1, 1]) { c.save(); c.rotate(sd * (.08 + .42 * snap)); c.fillStyle = sd < 0 ? '#4E8A2E' : '#3E7424'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-120, sd * -6); c.quadraticCurveTo(-128, sd * -26, -100, sd * -30); c.lineTo(-4, sd * -26); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#FFF'; for (let i = 0; i < 6; i++) { const xx = -110 + i * 16; c.beginPath(); c.moveTo(xx, sd * -6); c.lineTo(xx + 6, sd * 6); c.lineTo(xx + 12, sd * -6); c.closePath(); c.fill(); } c.restore(); }
    c.fillStyle = '#FFE65A'; c.beginPath(); c.arc(-20, -28, 9, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(-21, -35, 3, 14); c.restore(); }
  // ---------------- «N LEFT!» after a world: the fallen of that world in a row (with the world's mark), the survivors on the far shore ----------------
  function drawRecap(c, sg, v, s) { const w = sg.w, W_ = D[w], u = v - sg.v0, g = W_.gEnd;
    drawGame(c, w, g, v, s, { x: 960 + 40 * sin(u * .35), y: 540, z: 1 + .018 * u }); c.setTransform(s, 0, 0, s, 0, 0);   // a slow push-in: no frozen frames (STATIKA)
    c.fillStyle = `rgba(14,8,24,${.62 * eo(seg(u, 0, .5))})`; c.fillRect(0, 0, 1920, 1080);
    const left = CARD.filter(id => !WOUT[id] || ORDER.indexOf(WOUT[id]) > ORDER.indexOf(w)).length, fallen = Object.keys(W_.OUT).sort((a, b) => W_.OUT[a] - W_.OUT[b]);
    const ts = .6 + .4 * eo(seg(u, .2, .6)) + .05 * sin(PI * seg(u, .2, .8)); c.save(); c.globalAlpha = seg(u, .2, .4); c.translate(960, 250); c.scale(ts, ts);
    LFA.label(c, `${left} LEFT!`, 0, 0, 120, { fill: '#FFD21A', glow: 'rgba(255,160,60,.55)' }); c.restore();
    c.save(); c.globalAlpha = seg(u, .8, 1.1); LFA.label(c, 'OUT:', 960, 470, 54, {}); c.restore();
    const per = Math.min(8, fallen.length), rows = Math.ceil(fallen.length / per), RR = fallen.length > 8 ? 54 : 62;
    fallen.forEach((id, j) => { const row = Math.floor(j / per), n = j % per, cnt = Math.min(per, fallen.length - row * per), x = 960 + (n - (cnt - 1) / 2) * RR * 2.6, y = 610 + row * RR * 3.5, i = CARD.indexOf(id);
      const pop = eo(seg(u, 1.1 + .22 * j, 1.45 + .22 * j)); if (pop <= 0) return; const fit = CLIB.outfit(id, v), bob = sin(v * 2 + i) * 3;
      c.save(); c.translate(x, y + bob); c.scale(pop, pop);
      FUF.ball(c, { id, x: 0, y: 0, r: RR, t: v, shadow: 0, look: [0, .5], lid: .35 + .2 * blink(i, v), brow: 'worried', mouth: ['flatP', 'wavyP', 'puffP', 'tightT', 'pressP'][i % 5], sx: 1, sy: 1, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,200,160,.35)', under: fit.under || [], inside: [LFW.mark(MARK[w])], props: [...(fit.props || [])], over: fit.over || [] }); c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - RR) * s, r: RR * s, mouth: 'recap', brow: '' });
      c.save(); c.globalAlpha = pop; c.font = '900 18px "Arial Black"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#1A0610'; const nm = CLIB.NAME[id]; c.strokeText(nm, x, y + RR + 26); c.fillStyle = '#FFE6C8'; c.fillText(nm, x, y + RR + 26); c.restore(); });
    LFA.board(c, CARD, OUTV, v, { alpha: .9 });
    if (u < .14) { c.fillStyle = `rgba(255,248,236,${.5 * (1 - u / .14)})`; c.fillRect(0, 0, 1920, 1080); } }
  // ---------------- transition: the survivors walk onto the new world's shore (marked by the world they passed) ----------------
  function drawTrans(c, sg, v, s) {
    const w = sg.w, W_ = D[w], u = v - sg.v0, zt = 1 + .02 * u; c.setTransform(s * zt, 0, 0, s * zt, s * 260 * (1 - zt), s * 640 * (1 - zt)); LFA.bg(c, w);   // a slow push-in towards the left shore (the survivors walk in there) LFW.rails(c, W_.R, 0);
    for (const p of C.platforms(W_.R, 0)) LFW.platform(c, p, 0, w);
    const mk = MARK[sg.from];
    W_.P.ids.forEach((id, j) => { const st = bs(w, id, 0).slice(), del = .25 * j, k = eo(seg(u, del, del + 2.6)); st[0] = lerp(-160 - 40 * j, st[0], k); st[1] -= abs(sin((u - del) * 9)) * 18 * (1 - k) * (k > 0 ? 1 : 0);
      if (st[0] < -60) return; const m = { mouth: IDLEC[(CARD.indexOf(id) + 3) % IDLEC.length], brow: 'flat', lid: blink(j, v), look: [1, 0], wide: 0, fear: 0, jit: [0, 0], arms: k < 1 ? null : null, tilt: 0, props: [] };
      if (id === 'NP') { m.mouth = 'smileT'; m.lid = .3; } drawBall(c, w, id, 0, st, v, m, [LFW.mark(mk)]); });
    LFW.particles(c, w, v);
  }
  // ---------------- the award (middle piece: bg_award + code; the crane pieces of award_anim come with the draft) ----------------
  const POD = { NP: [958, 626, 70], BR: [575, 680, 64], JP: [1339, 708, 62] };
  // the award = 3 pieces (ENGINE card): A = award_anim 8.8→14.0 s (the crane comes down to the stage; 14.0–14.7 s not used — it settles
  // too fast for the ±3 px pins), a 0.25 s dissolve into B = the still bg_award + code (trophy, faces, the crowd, confetti), C = award_anim
  // 0→8.8 s (the crane rises to the fireworks), then the top frame held ~10 s + fireworks by code (the calm end-screen shot).
  // The balls on the moving pieces: the step tops = the pinned points of tools/arena/data/lifts_award_track.js (OpenCV, ±3 px checked),
  // everything else through that frame's homography (bg → video). window.AWARD_OVERLAY: draw the balls only (transparent) — the cloud
  // renders that layer, the chain lays it over the real award_anim frames (the video itself is not in the public repo).
  const AW = { A0: 211, A1: 336, AF: 24, DIS: .25, C0: 31.2 }; AW.LA = (AW.A1 - AW.A0) / AW.AF; AW.C1 = AW.C0 + 211 / AW.AF;
  function awardPart(u) { if (u < AW.LA) return { kind: 'vid', f: AW.A0 + u * AW.AF }; if (u < AW.LA + AW.DIS) return { kind: 'dis', f: AW.A1, k: (u - AW.LA) / AW.DIS };
    if (u < AW.C0) return { kind: 'still' }; if (u < AW.C1) return { kind: 'vid', f: (u - AW.C0) * AW.AF }; return { kind: 'vid', f: 211, hold: 1 }; }
  function awMap(f, x, y) { const T = window.LIFTS_AWARD; if (!T) return [x, y, 1]; const i = cl(Math.round(f), 0, T.frames.length - 1), H = T.frames[i];
    const m = (px, py) => { const w = H[6] * px + H[7] * py + H[8]; return [(H[0] * px + H[1] * py + H[2]) / w, (H[3] * px + H[4] * py + H[5]) / w]; };
    const a = m(x, y), b = m(x + 10, y); return [a[0], a[1], Math.hypot(b[0] - a[0], b[1] - a[1]) / 10]; }
  function awPin(f, id) { const T = window.LIFTS_AWARD; if (!T) return null; const p = T.pins[id][cl(Math.round(f), 0, T.pins[id].length - 1)]; return p; }
  function drawAward(c, v, s) {
    const u = v - SEGS[SEGS.length - 1].v0, P = awardPart(u), ov = window.AWARD_OVERLAY && P.kind !== 'still';
    c.setTransform(s, 0, 0, s, 0, 0);
    if (ov) c.clearRect(0, 0, 1920, 1080);
    else if (P.kind === 'still' || P.kind === 'dis') LFA.bg(c, 'award');
    else { c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); const [x0, y0, sc] = awMap(P.f, 0, 0), [x1] = awMap(P.f, 1920, 0); c.save(); c.setTransform(s * (x1 - x0) / 1920, 0, 0, s * (x1 - x0) / 1920, s * x0, s * y0); LFA.bg(c, 'award'); c.restore(); c.setTransform(s, 0, 0, s, 0, 0); }   // preview only: the still moved like the crane
    const f = P.kind === 'dis' ? P.f : P.f, still = P.kind === 'still', k = P.kind === 'dis' ? eo(P.k) : 1;
    const place = (x, y) => { if (still) return [x, y, 1]; const q = awMap(f, x, y); return P.kind === 'dis' ? [lerp(q[0], x, k), lerp(q[1], y, k), lerp(q[2], 1, k)] : q; };
    const outs = CARD.filter(id => !POD[id]).sort((a, b) => ORDER.indexOf(WOUT[a]) - ORDER.indexOf(WOUT[b]));
    outs.forEach((id, j) => { const row = j < 15 ? 0 : 1, n = row ? j - 15 : j, bx = 120 + n * (row ? 125 : 120) + (row ? 60 : 0), by = row ? 1010 : 905, i = CARD.indexOf(id);
      const [x, y, sc] = place(bx, by), rr = (row ? 46 : 42) * sc; if (y - 2 * rr > 1080 || x < -rr || x > 1920 + rr) return;
      const fit = CLIB.outfit(id, v), mk = MARK[WOUT[id]], hop = abs(sin(v * 4 + i)) * 8 * sc;
      c.save(); c.translate(x, y - rr - hop); FUF.ball(c, { id, x: 0, y: rr, r: rr, t: v, shadow: 0, look: [cl((958 - bx) / 600, -1, 1), -.6], lid: blink(i, v), brow: 'up', mouth: ['smileT', 'smugP', 'pressP', 'hmP', 'puffP', 'chewT'][(i + Math.floor((v + i * .37) / 4.5)) % 6], sx: 1, sy: 1, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,220,120,.5)', under: fit.under || [], inside: [LFW.mark(mk)], props: [...(fit.props || []), arms(i % 3 ? 'cheer' : 'wave', v + i)], over: fit.over || [] }); c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - rr - hop) * s, r: rr * s, mouth: 'award', brow: '' }); });
    for (const [id, [bx, by, br]] of Object.entries(POD)) { const fit = CLIB.outfit(id, v), i = CARD.indexOf(id), win = id === 'NP';
      let [x, y, sc] = place(bx, by); if (!still) { const p = awPin(f, id); if (p) { const q = P.kind === 'dis' ? [lerp(p[0], bx, k), lerp(p[1], by, k), lerp(p[2], 1, k)] : p; [x, y, sc] = q; } }
      const rr = br * sc; if (y - 2 * rr > 1080) continue;
      const props = [...(fit.props || []), medal(win ? '#FFD23A' : id === 'BR' ? '#D8DDE6' : '#D08A4A')]; if (win) props.push(trophy); else props.push(arms('cheer', v + i));
      const cyc = (L, p) => L[Math.floor((v + i) / p) % L.length], mo = speaking(id, v) ? 'yellT' : win ? cyc(['smileT', 'smugP', 'smileT', 'pressP'], 5.5) : id === 'BR' ? cyc(['smugP', 'hmP', 'smileT', 'pressP'], 6.5) : cyc(['pressP', 'smileT', 'chewT', 'smugP'], 6);
      c.save(); c.translate(x, y - rr); FUF.ball(c, { id, x: 0, y: rr, r: rr, t: v, shadow: 0, look: win ? [.2, -.3] : [cl((958 - bx) / 300, -1, 1), -.3], lid: win ? .3 : 0, brow: 'up', mouth: mo, mouthK: mo === 'yellT' ? .65 + .35 * abs(sin(v * 17)) : 1, sx: 1, sy: 1, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,220,120,.6)', under: fit.under || [], inside: id === 'NP' ? [] : [LFW.mark(id === 'BR' || id === 'JP' ? 'stars' : 'frost')], props, over: fit.over || [] }); c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - rr) * s, r: rr * s, mouth: 'award', brow: '' }); }
    c.save(); c.globalCompositeOperation = ov ? 'source-over' : 'lighter'; const conf = P.kind === 'vid' && P.hold ? .5 : 1;
    if (P.kind === 'vid' && P.hold) for (let i = 0; i < 40; i++) { const tw = .5 + .5 * sin(v * (3 + 2 * hash(i * 2.3)) + i); c.globalAlpha = tw; c.fillStyle = '#FFF4C8'; c.beginPath(); c.arc(80 + hash(i * 5.1) * 1760, 40 + hash(i * 8.7) * 560, 3 + 4 * tw, 0, TAU); c.fill(); } c.globalAlpha = 1;   // twinkles: the end screen never freezes
    for (let i = 0; i < 60 * conf; i++) { const x = hash(i * 3.1) * 1920, y = ((hash(i * 1.9) * 1200 + v * (80 + 60 * hash(i))) % 1200) - 60; c.fillStyle = ['#FFD23A', '#FF5AA0', '#5AD2FF', '#9BFF6A'][i % 4]; c.save(); c.translate(x, y); c.rotate(v * 3 + i); c.fillRect(-5, -2.5, 10, 5); c.restore(); }
    if (P.kind === 'vid' && (P.hold || u > AW.C0 + 5)) for (let b = 0; b < 5; b++) { const per = 2.6, ph = (u + b * .53) % per, bx = 300 + 330 * b + 60 * hash(b * 7 + Math.floor((u + b * .53) / per)), byy = 170 + 90 * hash(b * 3.3 + Math.floor((u + b * .53) / per));   // fireworks by code on the top frame
      if (ph > 1.3) continue; const q = ph / 1.3, col = ['#FFD23A', '#FF6AB0', '#6AE0FF', '#B8FF6A', '#FFA040'][b];
      for (let n = 0; n < 18; n++) { const a = n / 18 * TAU, d = 150 * eo(q); c.globalAlpha = (1 - q) * .9; c.fillStyle = col; c.beginPath(); c.arc(bx + cos(a) * d, byy + sin(a) * d + 40 * q * q, 4.5 * (1 - q * .6), 0, TAU); c.fill(); } }
    c.restore();
  }
  // ---------------- PICK YOUR COUNTRY! (as the probe: all 32 on basalt steps) ----------------
  function drawPick(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0); const L = v - PICK0; LFA.bg(c, 'volcano', { blur: 5, dim: .62 });
    c.fillStyle = 'rgba(40,6,20,.25)'; c.fillRect(0, 0, 1920, 1080); const RR = 56, rowY = [392, 566, 740, 914];
    rowY.forEach((y, row) => { const x0 = 960 - 4 * 176 - 40, x1 = 960 + 4 * 176 + 40;
      c.fillStyle = CLIB.U.grad(c, 0, y - 6, 0, y + 46, [[0, '#4A3440'], [.2, '#2E1E28'], [1, '#160A12']]); FRA.rrect(c, x0, y - 6, x1 - x0, 50, 12); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,140,40,.55)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 9; i++) { const xx = x0 + 40 + i * 160 + 40 * hash(i + row * 9); c.moveTo(xx, y + 2); c.lineTo(xx + 18, y + 20); c.lineTo(xx + 6, y + 40); } c.stroke(); c.restore(); });
    CARD.forEach((id, n) => { const row = Math.floor(n / 8), col = n % 8, x = 960 + (col - 3.5) * 176, y = rowY[row], i = n;
      const pop = eo(seg(L, .05 + .02 * n, .3 + .02 * n)), sc = pop + .12 * sin(PI * seg(L, .05 + .02 * n, .45 + .02 * n)); if (sc <= 0) return;
      const fit = CLIB.outfit(id, v), h = hash(i * 3.7), br = sin(v * 2.6 + i), look = [.25 * sin(v * .9 + i * 1.3), .25 + .15 * cos(v * .7 + i)], wave = h < .28 && L > .8, hop = h > .82 ? abs(sin(v * 5 + i)) * 10 : 0;
      c.save(); c.translate(x, y - hop); c.scale(sc, sc); c.fillStyle = 'rgba(10,0,6,.5)'; c.beginPath(); c.ellipse(0, hop + 2, RR * .95, RR * .18, 0, 0, TAU); c.fill();
      const props = [...(fit.props || [])]; if (wave) props.push(arms('wave', v + i));
      FUF.ball(c, { id, x: 0, y: 0, r: RR, t: v, shadow: 0, look, lid: blink(i, v), brow: fit.brow || 'up', mouth: IDLEC[(n + Math.floor(v * .6)) % IDLEC.length], sx: 1 + .03 * br, sy: 1 - .03 * br, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,120,40,.45)', under: fit.under || [], inside: [], props, over: fit.over || [] }); c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - RR - hop) * s, r: RR * s, mouth: 'pick', brow: '' });
      c.save(); c.globalAlpha = pop; c.font = '900 19px "Arial Black"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#1A0610'; const nm = CLIB.NAME[id]; c.strokeText(nm, x, y + 30); c.fillStyle = '#FFE6C8'; c.fillText(nm, x, y + 30); c.restore(); });
    const u = seg(L, 0, .3), ts = .5 + .5 * eo(u) + .06 * sin(PI * u) + .02 * sin(v * 5);
    c.save(); c.translate(960, 150); c.scale(ts, ts); LFA.label(c, 'PICK YOUR COUNTRY!', 0, 0, 92, { fill: '#FFD21A', glow: 'rgba(255,120,40,.55)' }); c.restore();
    if (L < .14) { c.fillStyle = `rgba(255,240,220,${.6 * (1 - L / .14)})`; c.fillRect(0, 0, 1920, 1080); } }
  function draw(c, v, s = 1) { const a = at(v);
    if (a.kind === 'award') return drawAward(c, v, s);
    if (a.kind === 'trans') return drawTrans(c, a, v, s);
    if (a.kind === 'recap') return drawRecap(c, a, v, s);
    if (a.g == null) return drawPick(c, v, s);
    const k = window.CAM_FIX || cam(v); drawGame(c, a.w, a.g, v, s, k);
    c.setTransform(s, 0, 0, s, 0, 0);
    if (v < PICK0) { const u = seg(v, 0, .3), sc = 1 + .06 * sin(PI * u);   // owner 12.12: the title is there from frame 0 (no fade-in)
      c.save(); c.globalAlpha = 1 - seg(v, 2.75, 2.98); c.translate(880, 190); c.scale(sc, sc);
      LFA.label(c, '32 COUNTRIES.', 0, -46, 82, { glow: 'rgba(255,120,40,.5)' }); LFA.label(c, '1 SURVIVOR.', 0, 46, 82, { fill: '#FFD21A', glow: 'rgba(255,120,40,.5)' }); c.restore(); }
    LFA.board(c, CARD, OUTV, v, { alpha: 1 - .78 * (window.CAM_FIX ? 0 : boardCover(v)) });
    const fl = [PICK1, ...(a.v0 > 0 ? [a.v0] : []), ...CUTS].map(t => v - t).filter(u => u >= 0 && u < .14)[0];   // a white flash on every hard cut
    if (fl != null) { c.fillStyle = `rgba(255,248,236,${.55 * (1 - fl / .14)})`; c.fillRect(0, 0, 1920, 1080); } }
  function montage() { return SEGS.map(q => ({ kind: q.kind, w: q.w, v0: +q.v0.toFixed(2), v1: +q.v1.toFixed(2) })); }
  // ---------------- meta for the checks (lifts1_checks.mjs) and the stop-list timeline (d2/timeline.js) ----------------
  function meta() { return { end: DUR, cuts: [...CUTS, ...CAMCUTS].sort((a, b) => a - b), camcuts: CAMCUTS, segs: montage(), pick: [PICK0, PICK1], holds: ORDER.flatMap(w => D[w].HOLD.map(h => ({ w, v0: vOf(w, h.g0), v1: vOf(w, h.g1), line: h.line }))) }; }
  function tlMeta() {
    const actions = [], effects = [], mustSee = [], aw0 = SEGS[SEGS.length - 1].v0, scenes = [PICK0, PICK1, ...SEGS.slice(1).map(s => s.v0), ...CUTS, ...CAMCUTS, aw0 + AW.LA + AW.DIS, aw0 + AW.C0];   // the award: dissolve into the still, the crane piece
    for (const w of ORDER) { const W_ = D[w];
      for (const e of W_.JUMPS) { const l = (W_.LAND[e.id] || []).find(q => q.t > e.t) || (W_.FIN[e.id] != null && W_.FIN[e.id] > e.t ? { t: W_.FIN[e.id] } : null);
        if (l && vOf(w, l.t) - vOf(w, e.t) >= .3 && !CUTS.some(c => c > vOf(w, e.t) && c < vOf(w, l.t) + .3)) actions.push({ start: vOf(w, e.t), end: vOf(w, l.t) + .3, name: `${w} ${e.id} jump + landing` }); }
      for (const id of Object.keys(W_.OUT)) actions.push({ start: vOf(w, W_.OUT[id]), end: vOf(w, W_.PLOP[id] ? W_.PLOP[id].t : W_.OUT[id] + 1.2), name: `${w} ${id} falls (${W_.HOW[id]})` });
      for (const h of [...(W_.P.splash || []), ...(W_.P.threats || [])]) effects.push({ start: vOf(w, Math.max(0, h.t - .8)), end: vOf(w, h.t + 1), name: `${w} threat warning + hit` });
      for (const b of BEATS[w]) if (b.ids && !b.wide) { const v0 = vOf(w, Math.max(0, b.g0)) + .3, v1 = vOf(w, Math.min(b.g1, W_.gEnd)); for (const id of b.ids) { const o = W_.OUT[id] != null ? Math.min(v1, vOf(w, W_.OUT[id]) + 1) : v1; if (o - v0 >= .6) mustSee.push({ id, from: v0, to: o }); } } }
    return { end: DUR, cuts: [PICK0, PICK1, ...SEGS.slice(1).map(s => s.v0), ...CUTS], scenes: [...new Set(scenes.map(x => +x.toFixed(3)))].sort((a, b) => a - b), firstEvent: .4, title: { present: true, required: true },
      actions, effects, mustSee, speech: (window.LIFTS_SPEECH || []).map(L => ({ who: L.who, start: L.start, end: L.end })) }; }
  // every event of every world in VIDEO time (for the sound mix: tools/arena/sound_lifts_1.mjs)
  function cueTimes() { const o = { segs: montage(), award: { v0: SEGS[SEGS.length - 1].v0, static0: AW.LA + AW.DIS, crane: AW.C0, hold: AW.C1 }, worlds: {} };
    for (const w of ORDER) { const W_ = D[w], V = g => +vOf(w, g).toFixed(3), P = W_.P;
      o.worlds[w] = { out: Object.fromEntries(Object.entries(W_.OUT).map(([id, t]) => [id, V(t)])), how: W_.HOW, plop: Object.fromEntries(Object.entries(W_.PLOP).map(([id, e]) => [id, V(e.t)])),
        land: Object.fromEntries(Object.entries(W_.LAND).map(([id, L]) => [id, L.map(e => V(e.t))])), jump: Object.fromEntries(P.ids.map(id => [id, W_.JUMPS.filter(e => e.id === id).map(e => V(e.t))])),
        fin: Object.fromEntries(Object.entries(W_.FIN).map(([id, t]) => [id, V(t)])), shove: P.events.filter(e => e.type === 'shove').map(e => ({ id: e.id, v: V(e.t) })),
        threats: [...(P.splash || []), ...(P.threats || [])].map(h => ({ v: V(h.t), col: h.col, band: h.band })).sort((a, b) => a.v - b.v), breaks: Object.values(P.breaks || {}).map(V),
        holds: W_.HOLD.map(h => ({ v0: V(h.g0), v1: V(h.g1), line: h.line })), g0: V(0), gEnd: V(W_.gEnd) }; }
    return o; }
  return { setData, draw, at, vOf, bs, montage, meta, tlMeta, cueTimes, cam, underBoard, boardCover, D, CARD, get DUR() { return DUR; }, get OUTV() { return OUTV; } };
})();
