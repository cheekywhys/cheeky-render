// tools/arena/scene_arena1.js — long_maze_1, the arena 4:30–10:50 (video) = ARENA1S.draw(c, Lv, k), Lv = video time − 270 (k = canvas width / 1920).
// Made from the probe's scene_battle.js (the probe stays as it is): the fight = battle_core.js + the modules (+ battle_a_egg_keep.js), the cast / plan /
// script = arena1_plan.js (tuned in node: arena1_sim.mjs). New here: the camera director (the hottest pair from the fight log + the speaker), the slow motion
// of the final (KR dodges the chop, the last arrow), the award (medal on a ribbon UNDER the face, the stands cheer), talking mouths (window.MAZE_SPEECH).
window.ARENA1S = (() => {
  const INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a)), eio = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
  const R = BCORE.R;
  const { CAST, PLAN, SCRIPT, T0, TEND, V0 } = window.ARENA1;
  const IX = Object.fromEntries(CAST.map((d, i) => [d.id, i]));
  const S = window.ARENA1_SIM || BCORE.run({ arena: 'colosseum', fighters: CAST, plan: PLAN, script: SCRIPT, T0, T1: TEND }), VW = BCORE.view(S)   /* frozen: node and each Chrome round floats differently, the tuned fight must be the same film everywhere */, LOG = S.log, AN = BCORE.AR.colosseum, TILT = AN.TILT;
  const ev = (type, f = () => true) => LOG.find(e => e.type === type && f(e));
  // key times (sim) — from the log, never hand-typed
  const T = { slam: (ev('slam') || {}).t, cloak: (ev('artifact', e => e.who === 'JP') || {}).t, crit: (ev('crit', e => e.src === 'JP') || {}).t, hole: (ev('ult', e => e.who === 'EG') || {}).t,
    beam: (ev('beam') || {}).t, egKO: (ev('ko', e => e.who === 'EG') || {}).t, pull: (ev('bigpull') || {}).t, usKO: (ev('ko', e => e.who === 'US') || {}).t, sheep: (ev('sheep') || {}).t,
    mxKO: (ev('ko', e => e.who === 'MX') || {}).t, storm: (ev('ult', e => e.who === 'JP') || {}).t, egg: (ev('egg') || {}).t, revive: (ev('revive') || {}).t, uaKO: (ev('ko', e => e.who === 'UA') || {}).t,
    chopFR: (ev('ult', e => e.who === 'AU') || {}).t, frKO: (ev('ko', e => e.who === 'FR') || {}).t, jpKO: (ev('ko', e => e.who === 'JP') || {}).t,
    dodge: (ev('ult', e => e.who === 'AU' && e.t > 320) || {}).t, last: (ev('ult', e => e.who === 'KR' && e.t > 340) || {}).t, auKO: (ev('ko', e => e.who === 'AU' && e.t > 300) || {}).t, END: TEND, WIDE: 999 };
  // ---------------- video ↔ fight time: slow motion on the dodge and on the last arrow (the rest 1 : 1)
  const SLOW = [[T.dodge - .6, T.dodge + .6, .6], [T.last - 2.0, T.last + .6, .4]];   // [sim from, sim to, speed]
  const simOf = Lv => { let s = Lv, v = 0, prev = 0; for (const [a, b, k] of SLOW) { const va = a + v; if (Lv < va) return Lv - v; const vb = va + (b - a) / k; if (Lv < vb) return a + (Lv - va) * k; v += (b - a) / k - (b - a); } return Lv - v; };
  const vidOf = s => { let v = 0; for (const [a, b, k] of SLOW) { if (s < a) return s + v; if (s < b) return a + v + (s - a) / k; v += (b - a) / k - (b - a); } return s + v; };
  const slowAt = Lv => { const s = simOf(Lv); return SLOW.some(([a, b]) => s >= a && s < b); };
  const AWARD = Math.max(vidOf(T.auKO) + 1.6, 360);   // video-local start of the award
  // ---------------- projection + view helpers (world-screen: X = x, Y = y·TILT − h)
  const p = (x, y, h = 0) => ({ x, y: y * TILT - h });
  let CAM = { x: 0, y: 0, z: 1 };
  const V = { p, at: (id, t) => VW.at(id, t),
    inView: (x, y, m = 0) => abs(x - CAM.x) < 960 / CAM.z + m && abs(y - CAM.y) < 540 / CAM.z + m,
    floorTf: (c, x, y) => { const q = p(x, y); c.translate(q.x, q.y); c.scale(1, TILT); },
    floorEllipse(c, x, y, rr, fill, stroke, lw) { const q = p(x, y); c.beginPath(); c.ellipse(q.x, q.y, rr, rr * TILT, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } },
    dust(c, x, y, L, n, spread, a) { const q = p(x, y); for (let i = 0; i < n; i++) { const an = i * TAU / n + i, d = spread * (.3 + .7 * Math.min(1, L * 2.2)) * (.6 + .4 * BCORE.hash('d' + i)), u = Math.min(1, L / .9);
        c.fillStyle = `rgba(214,184,132,${.55 * a})`; c.beginPath(); c.arc(q.x + cos(an) * d, q.y + sin(an) * d * TILT - 30 * u * BCORE.hash('h' + i), 12 + 18 * u, 0, TAU); c.fill(); } },
    cracks(c, x, y, rr, a, seed) { c.save(); V.floorTf(c, x, y); c.strokeStyle = `rgba(90,55,25,${.7 * a})`; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { let an = i * TAU / 9 + BCORE.hash(seed + i) * .5, d = 0; c.beginPath(); c.moveTo(0, 0); while (d < rr * (.6 + .4 * BCORE.hash(seed + i, 2))) { d += 18; an += (BCORE.hash(seed + i + d) - .5) * .7; c.lineTo(cos(an) * d, sin(an) * d); } c.stroke(); } c.restore(); },
    handOf(id, t) { const f = VW.at(id, t), q = p(f.x, f.y, R + f.air); return { x: q.x + f.face * 1.0 * R, y: q.y + .22 * R }; },
    excite: t => { let E = 0; for (const e of LOG) { if (e.t > t) break; const u = t - e.t; if (u > 3) continue; const w = { hit: .12, crit: .9, ko: 1, slam: .8, beam: .9, stun: .35, ult: .4, latch: .5, artifact: .3 }[e.type] || 0; E += w * Math.exp(-u / .7); } return Math.min(1, E); },
    open: (k, t) => cl(seg(t, -.5, .1) * (1 - seg(t, 3.2, 4.2))) };
  // ---------------- camera: holds + steps (0.3–0.45 s); close-ups ball 2R·z = 48·2.8 = 134 px = 12.4 % of 1080
  const ZC = 2.8, ZI = 2.5, ZW = 1.12;   // fix1: the wide shot closer (the arena bigger, balls ≈ 5 % of the height); the colosseum fills the frame
  const pos = (id, t, w = .3) => { let x = 0, y = 0, n = 0; for (let u = -w; u <= w + 1e-6; u += w / 4) { const f = VW.at(id, cl(t + u, T0, TEND)); x += f.x; y += f.y; n++; } return { x: x / n, y: y / n }; };
  const mid = (ids, t) => { const P = ids.map(id => pos(id, t)); return { x: P.reduce((s, q) => s + q.x, 0) / P.length, y: P.reduce((s, q) => s + q.y, 0) / P.length }; };
  const at = (q, z, dy = -40) => ({ x: q.x - (z > 1.5 ? 210 / z : 0), y: q.y * TILT + dy, z });   // close-ups: the camera looks a little LEFT of the subject so it sits right of centre, clear of the panel on the left
  // the director (sim time): intro groups, one wide shot ≤ 3 s, then the HOTTEST set from the log (who hits whom, ults, KOs, the speaker of a line) in shots of 2.6–4 s;
  // a big moment (ult, KO, egg, revive, sheep, the pull) gets its own shot from 0.7 s before to 1.8 s after; the camera fits the set (the clash ≥ 40 % of the frame)
  const W8 = { hit: 1, crit: 3, ult: 4, ko: 6, egg: 5, revive: 5, slam: 4, beam: 5, latch: 2, sheep: 4, stun: 1.5, bigpull: 4, reveal: 2, artifact: 4, miss: .4 };
  const BIG = new Set(['ult', 'ko', 'egg', 'revive', 'sheep', 'bigpull', 'artifact']);
  const who = e => [...new Set([e.src, e.dst, e.who, e.by, ...(e.hits || [])].filter(x => x && IX[x] != null))];
  // fix1 16.12: the speech is in VIDEO seconds and the arena now starts at MAZE_CUTS.SPLIT (270 − maze cuts), not at the plan's V0 = 270
  const VS = () => (window.MAZE_CUTS ? window.MAZE_CUTS.SPLIT : V0);
  const sayAt = () => (window.MAZE_SPEECH || []).filter(L => L.start >= VS() && IX[L.who] != null).map(L => ({ who: L.who, t: simOf(L.start - VS()), t1: simOf(L.end - VS()) }));
  function plan() { const SH = [{ t0: -1, t1: 2.0, ids: ['UA', 'EG', 'US'], z: ZI }, { t0: 2.0, t1: 3.85, ids: ['JP', 'MX', 'FR'], z: ZI }, { t0: 3.85, t1: 5.6, ids: ['AU', 'KR'], z: ZI },
      { t0: 5.6, t1: 8.4, wide: true }, { t0: 8.4, t1: 12.2, ids: ['US', 'FR'] }, { t0: 12.2, t1: 14.6, ids: ['EG', 'UA', 'MX', 'US'] }, { t0: 14.6, t1: 16.8, wide: true }];
    const SAY = sayAt(), END = T.auKO + 1.2; let t = 16.8;
    while (t < END) { const big = LOG.find(e => BIG.has(e.type) && e.t > t + .7 && e.t < t + 4.2 && who(e).length);
      if (big && big.t - .7 - t < 1.8) { const t1 = Math.min(END, big.t + 1.9), S2 = {}; for (const e of LOG) { if (e.t < big.t - .7 || e.t > t1) continue; for (const id of who(e)) S2[id] = (S2[id] || 0) + (W8[e.type] || 0) * (e === big ? 4 : 1); }
        const ids = Object.entries(S2).sort((a, b) => b[1] - a[1]).slice(0, big.type === 'bigpull' || big.type === 'ult' && big.mod === 'staff' ? 4 : 3).map(q => q[0]);
        if (big.t - .7 > t + .3) SH.push({ t0: t, t1: big.t - .7, ids: SH[SH.length - 1].ids || ids }); SH.push({ t0: Math.max(t, big.t - .7), t1, ids, big: big.type }); t = t1; continue; }
      const t1 = Math.min(END, t + 3.2), sc = {};
      for (const e of LOG) { if (e.t < t || e.t > t1) continue; const w = who(e); if (w.length < 1) continue; const k = w.slice(0, 2).sort().join('+'); sc[k] = (sc[k] || 0) + (W8[e.type] || .2); }
      for (const L of SAY) if (L.t < t1 && L.t1 > t) { const k = Object.keys(sc).find(q => q.split('+').includes(L.who)); if (k) sc[k] += 6; else sc[L.who] = (sc[L.who] || 0) + 6; }
      let best = Object.entries(sc).sort((a, b) => b[1] - a[1])[0]; const alive = S.ids.filter(id => VW.at(id, t).alive);
      const ids = best ? best[0].split('+') : alive.slice(0, 2); if (ids.length === 1) { const me = VW.at(ids[0], t); const o = alive.filter(id => id !== ids[0]).sort((a, b) => { const A = VW.at(a, t), B = VW.at(b, t); return hyp(A.x - me.x, A.y - me.y) - hyp(B.x - me.x, B.y - me.y); })[0]; if (o) ids.push(o); }
      const P = SH[SH.length - 1]; if (P.ids && P.ids.join() === ids.join() && !P.big) P.t1 = t1; else SH.push({ t0: t, t1, ids }); t = t1; }
    SH.push({ t0: END, t1: 999, award: true }); return SH; }
  const SHOTS = plan();
  // fit a set: centre of its box, zoom so the box fills ~half of the frame (clamped: close-ups ≤ 4.6, never below 2.4 = ball ≥ 10.7 % … the 12 % rule is checked on stills)
  const ZAW = .37 * 1080 / (2 * R);   // fin 16.12: the award close-up — Korea 37 % of the frame's height
  const ZMAX = 6.4;   // a clash of two = ≥ 40 % of the frame (task): two balls side by side at 6.0 ≈ 45 % of the width
  function fit(ids, t, zMin = 2.6) { const P = ids.map(id => { const f = VW.at(id, t), q = pos(id, t); return { x: q.x, y: q.y, alive: f.alive || t - (LOG.find(e => e.type === 'ko' && e.who === id) || { t: -9 }).t < .6 /* the KO pop stays framed .6 s, then the shot is the living */ }; }).filter(q => q.alive);
    if (!P.length) return { x: 0, y: -50, z: ZW }; const x0 = Math.min(...P.map(q => q.x)) - R * 1.3, x1 = Math.max(...P.map(q => q.x)) + R * 1.3, y0 = Math.min(...P.map(q => q.y)) * TILT - 2.6 * R, y1 = Math.max(...P.map(q => q.y)) * TILT + .6 * R;
    const z = cl(Math.min(.68 * 1920 / (x1 - x0), .68 * 1080 / (y1 - y0)), zMin, ZMAX); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z }; }
  const SEGS = SHOTS.map(s => ({ t0: s.t0, t1: s.t1, tag: s.wide ? 'wide' : s.award ? 'award' : s.big || 'pair', ids: s.ids,
    f: s.wide ? () => ({ x: 0, y: -50, z: ZW }) : s.award ? t => { const q = pos('KR', t), u = vidOf(t) - AWARD, w = eio(seg(u, .2, 2.2)), z = Math.exp(lerp(Math.log(ZMAX), Math.log(ZAW), w)) * (1 + .03 * seg(u, 2.2, 12)); return { free: 1, x: q.x, y: q.y * TILT + 4 - R + (540 - .5 * 1080) / z, z }; } /* fin 16.12 (owner): a push-in on Korea — centred, the ball ≈ 37 % of the height at «CHAMPION!», then a slow creep */ : t => fit(s.ids, t, s.z || 2.6) }));
  const STEP = Object.fromEntries(SEGS.map(s => [s.t0, s.tag === 'wide' ? .45 : .4]));
  const clampCam = o => { const hw = 960 / o.z, hh = 540 / o.z; o.x = cl(o.x, -980 + hw, 980 - hw); o.y = cl(o.y, -760 + hh, 640 - hh); if (o.z > 1.6 && !o.free) { o.y = Math.min(o.y, AN.southEdge + 40 - hh); o.x = cl(o.x, -(AN.RW + 60) + hw, AN.RW + 60 - hw); o.y = Math.max(o.y, -(AN.RW * TILT + AN.HW + 50) + hh); } return o; };   // fix1: close-ups stay on the sand — the stands only at the frame's edge;   // close-ups: the near rows only at the very bottom edge
  // the camera keeps faces out from under the panel (left) and the title (top, intro): a smooth nudge = the largest need within ±0.4 s, eased
  const PANEL = { x0: 96, x1: 272, y0: 160, y1: 492 }, TITLE = { x0: 540, x1: 1380, y0: 40, y1: 140, t1: 5.4 }, NUDGE = new Map();
  function need(t) { const C = camBase(t); let dx = 0, dy = 0, cap = 1e9, L = 1e9, Rr = -1e9;
    for (const id of VW.ids) { const f = VW.at(id, t); if (!f.alive) continue; const r = R * C.z, sx = (f.x - C.x) * C.z + 960, sy = (f.y * TILT - f.air - R - C.y) * C.z + 540;
      if (sx + r > PANEL.x0 - 260 && sx - r < PANEL.x1 + 24 && sy + r > PANEL.y0 && sy - r < PANEL.y1) dx = Math.max(dx, (PANEL.x1 + 24 - (sx - r)) / C.z);
      if (sx - r > PANEL.x1 + 24 && sx + r < 1920 && sy > 0 && sy < 1080) { cap = Math.min(cap, Math.max(0, 1500 - (sx + r)) / C.z); Rr = Math.max(Rr, f.x + R); }
      if (sx + r > PANEL.x0 - 260 && sx - r < PANEL.x1 + 24 && sy + r > PANEL.y0 && sy - r < PANEL.y1) L = Math.min(L, f.x - R);   // who is in frame right of the panel stays in frame
      if (t < TITLE.t1 + .3 && sx + r > TITLE.x0 && sx - r < TITLE.x1 && sy - r < TITLE.y1 + 14) dy = Math.max(dy, (TITLE.y1 + 14 - (sy - r)) / C.z); }
    // cannot clear the panel without losing someone on the right: zoom out (to 0.7×) so the span fits between the panel and the right edge
    return [Math.min(dx, cap), dy, cap]; }
  // what the nudge cannot clear (heroes on both sides): the panel fades to a ghost while a face is under it (eased, ±0.25 s)
  function underPanel(t) { const C = camAt(t); for (const id of VW.ids) { const f = VW.at(id, t); if (!f.alive) continue; const r = R * C.z, sx = (f.x - C.x) * C.z + 960, sy = (f.y * TILT - f.air - R - C.y) * C.z + 540;
      if (sx + r > PANEL.x0 && sx - r < PANEL.x1 + 10 && sy + r > PANEL.y0 && sy - r < PANEL.y1) return 1; } return 0; }
  const PA = new Map(); function panelA(t) { const key = Math.round(t * 60); if (PA.has(key)) return PA.get(key); let u = 0; for (let s = -5; s <= 5; s++) u = Math.max(u, underPanel(t + s * .05) * (1 - Math.abs(s) / 6));
    const a = 1 - .85 * Math.min(1, u * 1.2); PA.set(key, a); return a; }
  function nudge(t) { const key = Math.round(t * 60); if (NUDGE.has(key)) return NUDGE.get(key); let dx = 0, dy = 0;
    for (let s = -4; s <= 4; s++) { const w = 1 - Math.abs(s) / 5, [a, b] = need(t + s * .1); dx = Math.max(dx, a * w); dy = Math.max(dy, b * w); }
    const r = [Math.min(dx, need(t)[2]), dy, 1]; NUDGE.set(key, r); return r; }   // the right-edge cap of THIS moment wins over the smoothing
  function camAt(t) { if (window.CAM_FIX) return window.CAM_FIX; const C = camBase(t), [dx, dy, zk] = nudge(t); return { x: C.x - dx, y: C.y - dy, z: C.z * zk }; }
  function camBase(t) {
    const i = SEGS.findIndex(s => t >= s.t0 && t < s.t1), Sg = SEGS[Math.max(0, i)], cur = clampCam(Sg.f(t)), d = STEP[Sg.t0];
    if (i > 0 && d && t < Sg.t0 + d) { const P = clampCam(SEGS[i - 1].f(Sg.t0)), u = eio(seg(t, Sg.t0, Sg.t0 + d)); return { x: lerp(P.x, cur.x, u), y: lerp(P.y, cur.y, u), z: Math.exp(lerp(Math.log(P.z), Math.log(cur.z), u)) }; }
    return cur; }
  // ---------------- moods (closed mouths only, no voices in the probe); the pool's first kind turns every 4 s so faces keep changing
  const POOL = { fight: ['tightT', 'pressP', 'hmP', 'puffP'], happy: ['smugP', 'smileT', 'chewT', 'puffP'], fear: ['wavyP', 'pressP', 'flatP', 'hmP'], calm: ['flatP', 'hmP', 'smugP', 'pressP'] };
  const blink = (i, t) => { const q = (t + i * .73) % (2.9 + (i % 4) * .41); return q < .12 ? sin(q / .12 * Math.PI) : 0; };
  function mood(f, t) { const i = IX[f.id], o = { look: [f.face * .7, .05 * sin(t + i)], brow: 'angry', pool: POOL.fight, wide: 0, happy: 0, dizzy: 0, squint: 0, lid: 0 };
    const hitAgo = t - lastAt(f.id, ['hit', 'crit'], 'dst', t);
    if (f.busy === 'enter') { o.brow = 'up'; o.pool = POOL.happy; o.happy = .5; o.look = [-f.x / 400, -f.y / 400]; }
    else if (f.busy === 'taunt') { o.brow = 'sly'; o.pool = POOL.happy; o.squint = .3; o.look = [-f.x / 300, .1]; }
    else if (f.busy === 'dodge') { o.brow = 'worried'; o.pool = POOL.fear; o.wide = .5; }
    else if (f.busy === 'back') { o.brow = 'sly'; o.pool = POOL.calm; }
    if (f.atk >= 0) { o.brow = 'angry'; o.squint = .4; o.pool = POOL.fight; }
    if (hitAgo < .55) { o.brow = 'worried'; o.wide = 1; o.pool = POOL.fear; }
    if (f.stun) { o.dizzy = 1; o.brow = 'worried'; o.pool = ['wavyP', 'hmP', 'pressP', 'flatP']; }
    if (f.root || f.pulled) { o.brow = 'worried'; o.wide = .9; o.pool = POOL.fear; o.look = [sin(t * 6) * .4, .3]; }
    if (f.invis >= 0) { o.brow = 'sly'; o.squint = .5; o.pool = ['smugP', 'puffP', 'pressP']; }
    const ko = LOG.find(e => e.type === 'ko' && e.by === f.id && t - e.t > 0 && t - e.t < 2.5); if (ko) { o.brow = 'up'; o.pool = POOL.happy; o.happy = .8; }
    if (CUR_LV >= AWARD - 1.5) { o.brow = 'up'; o.pool = ['smileT', 'smugP', 'chewT']; o.happy = 1; o.look = [.2 * sin(t), -.5]; }
    if (o.pool.length > 1) { const q = Math.floor((t + i * 1.3) / 4) % o.pool.length; o.pool = [...o.pool.slice(q), ...o.pool.slice(0, q)]; }
    o.lid = Math.max(o.lid, blink(i, t)); return o; }
  const lastAt = (id, types, key, t) => { let r = -99; for (const e of LOG) { if (e.t > t) break; if (types.includes(e.type) && e[key] === id) r = e.t; } return r; };
  // ---------------- one fighter
  function fighter(c, f, t, k) {
    const i = IX[f.id], d = CAST[i], W = BCORE.W[d.weapon], q = p(f.x, f.y), air = f.air, sp = hyp(f.vx, f.vy);
    if (!f.alive) return;   /* fix2: drawn later, on top (see the frame loop) */
    const m = mood(f, t), fit = CLIB.outfit(f.id, t, 'heroes');
    let rot = cl(f.vx / 800, -.14, .14), sx = 1, sy = 1, hop = Math.min(1, sp / 140) * 5 * abs(sin(t * (7 + sp / 45) + i));
    const br = sin(t * 2.6 + i * 1.3); sx *= 1 + .025 * br; sy *= 1 - .025 * br;
    if (f.stun) { rot = .16 * sin(t * 7 + i); sx *= 1 + .04 * sin(t * 9); }
    const hitAgo = t - lastAt(f.id, ['hit', 'crit'], 'dst', t); if (hitAgo < .3) { const u = hitAgo / .3; sx *= 1 + .14 * (1 - u) * cos(u * 9); sy *= 1 - .14 * (1 - u) * cos(u * 9); }
    if (f.atk >= 0) { const w = W.wind / W.dur, a = f.atk < w ? f.atk / w : 1 - (f.atk - w) / (1 - w); sx *= 1 + .06 * a; rot += f.face * .12 * (f.atk < w ? -a : a); }
    const Y = q.y + 4, A = air + hop + (f.id === 'KR' && CUR_LV >= AWARD ? krHop(CUR_LV - AWARD).air : 0);
    // soft shadow (sun upper left → the shadow to the lower right), smaller in the air
    { const sx0 = q.x + 4 + A * .3, sy0 = q.y + 3, rx = R * 1.1 * (1 - A * .004); c.save(); c.translate(sx0, sy0); c.scale(1, .42); const g = c.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, `rgba(50,30,10,${.45 - A * .002})`); g.addColorStop(1, 'rgba(50,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
    // invisible: a shimmering glass silhouette; the reveal (crit) pops it back
    const rev = LOG.find(e => e.type === 'reveal' && e.who === f.id && t >= e.t && t - e.t < .3), inv = f.invis >= 0 ? Math.min(1, f.invis / .35) : rev ? 1 - (t - rev.t) / .3 : 0;
    const own = VW.insts(t).find(s => s.who === f.id && s.mod === d.weapon && !s.proj) || null, cast = (() => { const e = LOG.find(e => e.type === 'ult' && e.who === f.id && t >= e.t && t - e.t < .5); return e ? 1 - (t - e.t) / .5 : 0; })();
    const hold = (c2, r) => { c2.save(); c2.scale(f.face, 1); W.hold(c2, r, { p: f.atk, w: W.wind / W.dur, t, ult: own && own.u != null ? own : own, own, cast, up: f.tag }); c2.restore(); };
    const props = [...(fit.props || []), hold];
    const KH = f.id === 'KR' && CUR_LV >= AWARD ? krHop(CUR_LV - AWARD) : null;   // fin 16.12: the champion hops and cheers (the medal is drawn later, over everyone)
    const Ls = speakNow(f.id); let mouth = m.pool[0], pool = m.pool, mk = 1; if (Ls && !f.sheep) { mouth = OPEN[IX[f.id] % OPEN.length]; pool = undefined; mk = .55 + .45 * abs(sin((CUR_LV + VS() - Ls.start) * 16 + IX[f.id])); }
    if (KH) { sx *= KH.sx; sy *= KH.sy; rot = .07 * sin((CUR_LV - AWARD) * 4.4); m.look = [.15 * sin((CUR_LV - AWARD) * 1.3), -.12]; m.wide = .3; m.brow = 'up'; m.happy = 1;
      if (!Ls) { mouth = KH.open ? (KH.n % 2 ? 'laughP' : 'wheeP') : 'smileT'; pool = undefined; mk = 1; } }   // the mouth opens on each hop (≤ 0.4 s: stop-list p.7 «open mouth without a line»)
    if (f.id === 'KR' && T.dodge && t > T.dodge - .1 && t < T.dodge + .7) for (let s2 = 1; s2 <= 3; s2++) { const g = VW.at('KR', t - s2 * .07), qg = p(g.x, g.y); c.save(); c.globalAlpha = .22 * (1 - s2 / 4); c.fillStyle = '#E8E8F0'; c.beginPath(); c.arc(qg.x, qg.y + 4 - R, R, 0, TAU); c.fill(); c.restore(); }
    c.save(); if (inv > 0) c.globalAlpha = 1 - .78 * inv;
    if (f.sheep) { c.save(); c.translate(q.x, Y - A - R); BCORE.A.sheep.sheep(c, R * 2.3, t); c.restore(); }
    else FUF.ball(c, { id: f.id, x: q.x, y: Y, r: R, t, shadow: 0, air: A, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, happy: m.happy, squint: m.squint, dizzy: m.dizzy, pool, mouth, mouthK: mk,
      sx, sy, rot, mouthY: 0, under: [...(fit.under || [])], inside: [...(fit.inside || [])], props, over: [...(fit.over || [])], flagO: f.id === 'JP' ? { disc: .25 } : undefined, measure: !!window.FU_KEY });
    c.restore();
    if (inv > 0) { c.save(); c.globalAlpha = inv; c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(190,230,255,.85)'; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x + 1.5 * sin(t * 20), Y - A - R, R * 1.02, 0, TAU); c.stroke();
      for (let s = 0; s < 3; s++) { const an = t * 3 + s * 2.1; BART.sparkle(c, q.x + cos(an) * R * 1.1, Y - A - R + sin(an) * R * .9, 4, .8); } c.restore(); }
    if (rev) { const u = (t - rev.t) / .3; BART.glow(c, q.x, Y - A - R, R * (2 + 2 * u), '#C8E8FF', 1 - u); }
    if (window.BT_FACES) { const Tm = c.getTransform(); window.BT_FACES.push({ inv, id: f.id, x: Tm.a * q.x + Tm.e, y: Tm.d * (Y - A - R) + Tm.f, r: R * Tm.a, mouth, busy: f.busy, talk: !!Ls }); }
    // stun stars (more stars = stronger)
    if (f.stun) { const e = [...LOG].reverse().find(e => e.type === 'stun' && e.dst === f.id && e.t <= t); stars(c, q.x, Y - A - 2 * R - 10, t, e ? e.stars : 3); }
    // health bar under the ball (never on a face)
    if (inv < .6 && CUR_LV < AWARD) hpBar(c, f, q.x, q.y + 8, t);   // the award: no bar under the medal
  }
  function stars(c, x, y, t, n) { for (let s = 0; s < n; s++) { const an = t * 5.5 + s * TAU / n, px = x + cos(an) * (14 + n * 2), py = y + sin(an) * 5; c.save(); c.fillStyle = s % 2 ? '#FFE14A' : '#FFF6B0'; c.strokeStyle = INK; c.lineWidth = 1.3;
      CLIB.U.starN(c, px, py, 5.2 + (n > 4 ? 1 : 0), 5, .45, t * 3 + s); c.fill(); c.stroke(); c.restore(); } }
  function hpBar(c, f, x, y, t) { const w = 2 * R * 1.2, h = 6.5, u = f.hp / BCORE.HP, prev = hpAt(f.id, t - .6) / BCORE.HP;
    c.save(); c.beginPath(); c.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, h + 3, 3.5); c.fillStyle = INK; c.fill();
    c.beginPath(); c.roundRect(x - w / 2, y, w, h, 2.5); c.fillStyle = '#3A3344'; c.fill();
    if (prev > u) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - w / 2, y, w * prev, h); }
    const col = u > .55 ? '#4CD964' : u > .28 ? '#FFCC33' : '#FF4B3A'; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(0, w * u), h, 2.5); c.fillStyle = col; c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - w / 2 + 1, y + 1, Math.max(0, w * u - 2), 2);
    for (let k = 1; k < 4; k++) { c.fillStyle = 'rgba(26,20,40,.5)'; c.fillRect(x - w / 2 + w * k / 4 - .5, y, 1, h); } c.restore();
    if (window.BT_BARS) { const Tm = c.getTransform(); window.BT_BARS.push({ id: f.id, x0: Tm.a * (x - w / 2) + Tm.e, y0: Tm.d * y + Tm.f, x1: Tm.a * (x + w / 2) + Tm.e, y1: Tm.d * (y + h) + Tm.f }); } }
  const hpAt = (id, t) => VW.at(id, t).hp;
  // knocked out: pop up (0–0.45 s), smoke puff + stars, then the ghost floats up and away (1.0–3.1 s, fix2) — no blood
  // fix2: the ghost drifts AWAY from the nearest live fighter at the KO moment (+1.0 s), so it never lies over a face
  const KOSIDE = {}; function koSide(f, e) { if (KOSIDE[f.id]) return KOSIDE[f.id]; const tt = e.t + 1.0, me = VW.at(f.id, e.t); let best = null, bd = 1e9;
    for (const id of VW.ids) { if (id === f.id) continue; const g = VW.at(id, tt); if (!g.alive) continue; const d = hyp(g.x - me.x, (g.y - me.y) * TILT); if (d < bd) { bd = d; best = g; } }
    return (KOSIDE[f.id] = best && best.x > me.x ? -1 : 1); }
  function koFx(c, f, t) { const e = LOG.find(e => e.type === 'ko' && e.who === f.id); if (!e) return; const u = t - e.t; if (u > 3.1) return; const q = p(f.x, f.y);
    if (u < .45) { const air = 46 * sin(Math.PI * u / .45 * .5), fit = CLIB.outfit(f.id, t, 'heroes');
      FUF.ball(c, { id: f.id, x: q.x, y: q.y + 4, r: R, t, shadow: 0, air, look: [0, -.8], brow: 'worried', wide: 1, pool: ['wavyP'], mouth: 'wavyP', sx: 1 - .1 * u, sy: 1 + .15 * u, rot: .4 * sin(u * 28), under: fit.under || [], over: fit.over || [], props: fit.props || [] }); }
    if (u > .3 && u < 1.4) { const k = seg(u, .3, 1.4); c.save(); c.globalAlpha = 1 - k; for (let s = 0; s < 10; s++) { const an = s * TAU / 10 + .3, rr = 12 + 40 * k; c.fillStyle = s % 2 ? '#ECE6F0' : '#CBC3D3'; c.beginPath(); c.arc(q.x + cos(an) * rr, q.y - 22 + sin(an) * rr * .6 - 16 * k, 11 + 8 * k, 0, TAU); c.fill(); c.lineWidth = 1.3; c.strokeStyle = 'rgba(26,20,40,.5)'; c.stroke(); } c.restore();
      stars(c, q.x, q.y - 54 - 10 * k, t, 3); }
    if (u > 1.0) { const k = seg(u, 1.0, 3.1),   /* fix2: the ghost rises out of the smoke at 1.0 s, after the ult number is gone */ y = q.y - 12 - 230 * (1 - (1 - k) ** 2), x = q.x + koSide(f, e) * 30 * (1 - (1 - Math.min(1, k * 2)) ** 2) + 18 * sin(k * 4), a = .78 * (k < .78 ? 1 : 1 - (k - .78) / .22);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(240,248,255,.92)'; c.beginPath(); c.moveTo(x - R, y - R); for (let s = 0; s <= 6; s++) c.lineTo(x - R + s * R / 3, y + R * .25 + (s % 2 ? 10 : 0) + 3 * sin(t * 8 + s)); c.lineTo(x + R, y - R); c.closePath(); c.fill();
      FUF.ball(c, { id: f.id, x, y: y + R * .3, r: R, t, shadow: 0, look: [0, -.2], lid: .9, brow: 'flat', pool: ['flatP'], mouth: 'flatP', pale: .75, sx: 1 + .03 * sin(t * 3), sy: 1 - .03 * sin(t * 3), rot: .1 * sin(t * 2) });
      c.strokeStyle = '#FFE14A'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y - 2 * R - 3, 12, 4, 0, 0, TAU); c.stroke(); c.restore(); } }
  // ---------------- floor marks: footprints (from the record), paint blots from crits (melt away in 4 s)
  function floorMarks(c, t) {
    for (const id of VW.ids) { for (let s = 1; s <= 18; s++) { const tt = t - s * .13; if (tt < T0) break; const f = VW.at(id, tt); if (!f.alive || f.air > 2 || hyp(f.vx, f.vy) < 50) continue;
        const q = p(f.x, f.y), a = .22 * (1 - s / 19), ang = Math.atan2(f.vy * TILT, f.vx), side = s % 2 ? 1 : -1; c.fillStyle = `rgba(120,78,30,${a})`; c.beginPath(); c.ellipse(q.x - sin(ang) * 6 * side, q.y + cos(ang) * 3 * side + 2, 5, 3, ang, 0, TAU); c.fill(); } }
    for (const e of LOG) { if (e.type !== 'crit' || e.t > t || t - e.t > 4.6) continue; const u = t - e.t, f = VW.at(e.dst, e.t), cols = BART.paint(e.dst), a = u < .4 ? u / .4 : Math.max(0, 1 - (u - .4) / 4.2);
      for (let s = 0; s < 9; s++) { const an = s * 2.3 + .4, d = 30 + 55 * BCORE.hash(e.dst + s), q = p(f.x + cos(an) * d, f.y + sin(an) * d); c.fillStyle = BART.hexA(cols[s % cols.length], .85 * a);
        c.beginPath(); c.ellipse(q.x, q.y, (9 + 9 * BCORE.hash('b' + s)) * (1 - .3 * (1 - a)), (5 + 5 * BCORE.hash('c' + s)) * (1 - .3 * (1 - a)), an, 0, TAU); c.fill(); } } }
  // ---------------- event fx: impact stars, damage numbers (crit = big red), paint spray, icon flashes over the head
  function events(c, t) {
    for (const e of LOG) { const u = t - e.t; if (u < 0) break; if (u > 1.6) continue;
      if (e.type === 'hit' || e.type === 'crit') { const f = VW.at(e.dst, e.t), q = p(f.x, f.y, R + f.air), crit = e.type === 'crit', ult = /^ult/.test(e.kind || '');
        // fix1: a plain hit = a short flash, no number; crit and ult hits = a big number held ≥ 1 s
        if (!crit && !ult) { if (u < .16) { const a = 1 - u / .16; c.save(); c.translate(q.x, q.y); c.fillStyle = `rgba(255,250,220,${a})`; CLIB.U.starN(c, 0, 0, 22 * (.7 + u * 2.5), 8, .38); c.fill(); c.lineWidth = 1.5; c.strokeStyle = `rgba(26,20,40,${.8 * a})`; c.stroke(); c.restore(); } continue; }
        if (ult) { const same = LOG.filter(o => o.t === e.t && o.type === 'hit' && /^ult/.test(o.kind || '')), si = same.indexOf(e),
            kod = LOG.some(o => o.type === 'ko' && Math.abs(o.t - e.t) < .05 && same.some(s => s.dst === o.who)),   // fix2: the blow knocks someone out → the number is gone (0.95 s) before the ghost rises (1.0 s)
            hold = kod ? .8 : 1.1, fade = kod ? .15 : .3, k = u < .12 ? .4 + 5 * u : 1, a = u < hold ? 1 : 1 - (u - hold) / fade;
          if (si === 0 && u < hold + fade) { let ax = 0, ay = 1e9; for (const o of same) { const g = VW.at(o.dst, o.t), qq = p(g.x, g.y, R + g.air); ax += qq.x / same.length; ay = Math.min(ay, qq.y); }   // one blow on several balls: ONE number over the group, ×N
            const y = ay - 2 * R - 26 - 22 * Math.min(u, 1); BART.bigNum(c, '−' + e.dmg, ax, y, 50 * k, '#FFB01F', a); if (same.length > 1) BART.bigNum(c, '×' + same.length, ax + 104 * k, y + 6, 32 * k, '#FFFFFF', a); }
          if (u < .3) { const a2 = 1 - u / .3; c.save(); c.translate(q.x, q.y); c.rotate(u * 3); c.fillStyle = `rgba(255,200,90,${a2})`; CLIB.U.starN(c, 0, 0, 40 * (.6 + u * 2), 8, .42); c.fill(); c.lineWidth = 2; c.strokeStyle = `rgba(26,20,40,${a2})`; c.stroke(); c.restore(); } continue; }
        if (u < .3) { const a = 1 - u / .3; c.save(); c.translate(q.x, q.y); c.rotate(u * 3); c.fillStyle = crit ? `rgba(255,70,50,${a})` : `rgba(255,245,200,${a})`; CLIB.U.starN(c, 0, 0, (crit ? 46 : 26) * (.6 + u * 2), 8, .42); c.fill(); c.lineWidth = 2; c.strokeStyle = `rgba(26,20,40,${a})`; c.stroke(); c.restore(); }
        if (crit) { if (u < .7) { const cols = BART.paint(e.dst); for (let s = 0; s < 14; s++) { const an = s * 2.4 + .3, d = 20 + 120 * eio(Math.min(1, u / .55)) * (.5 + .5 * BCORE.hash('s' + s)), h = 60 * sin(Math.PI * Math.min(1, u / .55)) * BCORE.hash('t' + s);
              c.fillStyle = cols[s % cols.length]; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(q.x + cos(an) * d, q.y + sin(an) * d * .5 - h, 6 * (1 - u * .8), 0, TAU); c.fill(); c.stroke(); } }
          const k = u < .12 ? .4 + 5 * u : 1 + .05 * sin(u * 20) * (1 - u); if (u < 1.25) BART.bigNum(c, '−' + e.dmg, q.x, q.y - 2 * R - 22 - 26 * u, 52 * k, '#FF2B2B', u < 1 ? 1 : 1 - (u - 1) / .25);
          if (u < .35) BART.glow(c, q.x, q.y, 140, '#FF6A50', 1 - u / .35); } }
      if ((e.type === 'ult' || e.type === 'artifact') && u < 1.1) { const f = VW.at(e.who, e.t + Math.min(u, .3)), q = p(f.x, f.y, 2 * R + 46 + 10 * Math.min(1, u * 4) + f.air), a = u < .9 ? 1 : 1 - (u - .9) / .2, s = 44 * (u < .15 ? .5 + u / .3 : 1 + .06 * sin(u * 18));
        c.save(); c.translate(q.x, q.y); c.globalAlpha = a; if (u < .5) BART.glow(c, 0, 0, s * 2.4, '#FFFFFF', 1 - u * 2); drawIcon(c, e.type === 'ult' ? 'w' : 'a', e.type === 'ult' ? CAST[IX[e.who]].weapon : CAST[IX[e.who]].artifact, s, t); c.restore(); } } }
  function drawIcon(c, kind, key, s, t, o = {}) { const M = kind === 'w' ? BCORE.W[key] : BCORE.A[key]; if (!M) return; BART.tile(c, s, M.rar, (c2, s2, t2) => M.icon(c2, s2, t2), t, o); }
  // intro: the weapon icon over each hero, glowing, by groups (≥ 1.5 s each)
  const GROUPS = [[['UA', 'EG', 'US'], .1, 2.0], [['JP', 'MX', 'FR'], 2.0, 3.85], [['AU', 'KR'], 3.85, 5.6]];
  function introIcons(c, t) { for (const [ids, a, b] of GROUPS) { if (t < a || t > b) continue; const u = t - a, fade = Math.min(1, u / .2) * Math.min(1, (b - t) / .25);
      for (const id of ids) { const f = VW.at(id, t), q = p(f.x, f.y, 2 * R + 48 + f.air + 3 * sin(t * 3 + IX[id])); c.save(); c.translate(q.x, q.y); c.globalAlpha = fade; const s = 42 * (u < .25 ? .6 + 1.6 * u : 1);
        drawIcon(c, 'w', CAST[IX[id]].weapon, s, t); c.restore(); if (window.BT_TEXT) { const Tm = c.getTransform(); window.BT_TEXT.push({ kind: 'icon', x0: Tm.a * (q.x - s / 2) + Tm.e, y0: Tm.d * (q.y - s / 2) + Tm.f, x1: Tm.a * (q.x + s / 2) + Tm.e, y1: Tm.d * (q.y + s / 2) + Tm.f }); } } } }
  // ---------------- UI: the side panel (flag, health, weapon icon + ult charge ring, artifact icon; out = grey + red X), the title
  // fix1: half the size — compact rows (flag · health · weapon with the ult ring · artifact), ≥ 5 % off the frame edge
  function panel(c, t, k) { const BX = PANEL.x0, BY = PANEL.y0, PW = PANEL.x1 - PANEL.x0, PH = PANEL.y1 - PANEL.y0, RH = 40, X0 = BX + 8, Y0 = BY + 6, PAa = panelA(t) * (1 - seg(CUR_LV - AWARD, .3, 1.1)); if (PAa <= .01) return; c.save();   // fin 16.12: the award — the panel fades out (a clean champion shot) c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = PAa;
    c.beginPath(); c.roundRect(BX, BY, PW, PH, 12); c.fillStyle = 'rgba(26,20,40,.6)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,228,160,.55)'; c.stroke();
    CAST.forEach((d, i) => { const f = VW.at(d.id, t), y = Y0 + i * RH + RH / 2, out = !f.alive, W = BCORE.W[d.weapon];
      c.save(); if (out) c.globalAlpha *= .55;
      const spr = BART.sprite(d.id, 0); c.drawImage(spr, X0 - 2, y - 16, 32, 32);
      const bw = 64, bx = X0 + 34, by = y - 5, u = f.hp / BCORE.HP; c.beginPath(); c.roundRect(bx - 1.5, by - 1.5, bw + 3, 13, 4); c.fillStyle = INK; c.fill(); c.beginPath(); c.roundRect(bx, by, bw, 10, 3); c.fillStyle = '#3A3344'; c.fill();
      const prev = hpAt(d.id, t - .6) / BCORE.HP; if (prev > u) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(bx, by, bw * prev, 10); }
      c.beginPath(); c.roundRect(bx, by, Math.max(0, bw * u), 10, 3); c.fillStyle = out ? '#6A6470' : u > .55 ? '#4CD964' : u > .28 ? '#FFCC33' : '#FF4B3A'; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(bx + 1, by + 1, Math.max(0, bw * u - 2), 3);
      c.save(); c.translate(X0 + 118, y); drawIcon(c, 'w', d.weapon, 28, t, { noGlow: true, grey: out });
      if (W.ult && !out) { const used = [...LOG].reverse().find(e => e.type === 'ult' && e.who === d.id && e.t <= t), from = used ? used.t : T0, to = used ? used.t + W.ult.cd : W.ult.charge, ch = cl((t - from) / (to - from));
        BART.cooldown(c, 28, ch); if (ch >= 1) { c.lineWidth = 2.2; c.strokeStyle = `rgba(255,236,140,${.7 + .3 * sin(t * 6)})`; c.beginPath(); c.roundRect(-16, -16, 32, 32, 7); c.stroke(); } } c.restore();
      c.save(); c.translate(X0 + 150, y); if (d.artifact) { const usedA = LOG.some(e => (e.type === 'artifact' || e.type === 'egg') && e.who === d.id && e.t <= t); drawIcon(c, 'a', d.artifact, 24, t, { noGlow: true, grey: out || usedA }); }
      else { c.beginPath(); c.roundRect(-11, -11, 22, 22, 5); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); c.setLineDash([3, 3]); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke(); c.setLineDash([]); } c.restore();
      c.restore();
      if (out) { const e = LOG.find(e => e.type === 'ko' && e.who === d.id), q = cl((t - e.t - .5) / .3); c.save(); c.translate(X0 + 14, y); c.scale(q, q); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 8;
        c.beginPath(); c.moveTo(-12, -12); c.lineTo(12, 12); c.moveTo(12, -12); c.lineTo(-12, 12); c.stroke(); c.strokeStyle = '#FF2B2B'; c.lineWidth = 4.5; c.stroke(); c.restore(); } });
    c.restore(); if (window.BT_TEXT && PAa > .3) window.BT_TEXT.push({ kind: 'panel', x0: BX * k, y0: BY * k, x1: (BX + PW) * k, y1: (BY + PH) * k }); }
  function title(c, t, k) { const a = cl(seg(t, .15, .45)) * (1 - seg(t, 5.0, 5.4)); if (a <= 0) return; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = a; const y = 92, s = 64 * (t < .45 ? .8 + .2 * seg(t, .15, .45) : 1);
    c.font = `900 ${s}px "Arial Black"`; c.textBaseline = 'middle'; const p1 = '8 HEROES. ', p2 = '1 CHAMPION.', w1 = c.measureText(p1).width, w2 = c.measureText(p2).width, x0 = 960 - (w1 + w2) / 2;
    c.lineJoin = 'round'; c.lineWidth = s * .2; c.strokeStyle = INK; c.strokeText(p1, x0, y); c.strokeText(p2, x0 + w1, y); c.fillStyle = '#FFFFFF'; c.fillText(p1, x0, y); c.fillStyle = '#FFD23A'; c.fillText(p2, x0 + w1, y);
    c.restore(); if (window.BT_TEXT) window.BT_TEXT.push({ kind: 'title', x0: (x0 - 10) * k, y0: (y - s * .62) * k, x1: (x0 + w1 + w2 + 10) * k, y1: (y + s * .62) * k }); }
  function grade(c, k) { c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, 1920, 1080); g.addColorStop(0, 'rgba(255,200,120,.55)'); g.addColorStop(1, 'rgba(60,90,160,.35)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    c.globalCompositeOperation = 'source-over'; const v = c.createRadialGradient(960, 540, 500, 960, 540, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,0,.38)'); c.fillStyle = v; c.fillRect(0, 0, 1920, 1080);
    const s = c.createRadialGradient(260, -80, 50, 260, -80, 900); s.addColorStop(0, 'rgba(255,236,190,.3)'); s.addColorStop(1, 'rgba(255,236,190,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = s; c.fillRect(0, 0, 1920, 1080); c.restore(); }
  // ---------------- speech (video time), the award, the slow-motion look
  let CUR_LV = 0; const OPEN = ['ohP', 'gaspP', 'yellT', 'wheeP', 'laughP', 'biteT'];
  const speakNow = id => (window.MAZE_SPEECH || []).find(L => L.who === id && CUR_LV + VS() >= L.start - .03 && CUR_LV + VS() <= L.end + .03);
  { const ex0 = V.excite; V.excite = t => CUR_LV >= AWARD - .5 ? 1 : ex0(t); }
  // the medal hangs UNDER the face (task): the ribbon from the ball's lower rim, the disc below the ball — nothing crosses the face
  // (c is at the ball's centre, y down: the rim is at +r) — the disc pops in (overshoot) where it hangs, at 1.3 r
  function medal(c, r, u) { const k0 = seg(u, .3, .75), pop = k0 < 1 ? k0 * (1 + .35 * sin(k0 * Math.PI)) : 1, y = 1.3 * r, sw = .05 * sin(u * 3) * (1 - seg(u, 1.3, 3)) + .07 * sin(u * 8.7) * seg(u, .9, 1.6);
    if (pop <= 0) return; c.save(); c.translate(0, .8 * r); c.rotate(sw); c.scale(1.3 * pop, 1.3 * pop); c.translate(0, -.8 * r);   /* fin 16.12: bigger */ c.lineJoin = 'round';
    BART.glow(c, 0, y + .06 * r, .62 * r, '#FFE27A', .5 + .2 * sin(u * 4));   // fin 16.12: the medal shines
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * .5 * r, y - .5 * r); c.lineTo(sd * .1 * r, y - .1 * r); c.lineTo(sd * .0 * r, y - .16 * r); c.lineTo(sd * .36 * r, y - .56 * r); c.closePath();
      c.fillStyle = sd < 0 ? '#CD2E3A' : '#0047A0'; c.fill(); c.lineWidth = .035 * r; c.strokeStyle = INK; c.stroke(); }
    const g = c.createRadialGradient(-.08 * r, y - .06 * r, .02 * r, 0, y, .26 * r); g.addColorStop(0, '#FFF6B8'); g.addColorStop(.5, '#F5C542'); g.addColorStop(1, '#A8720E');
    c.beginPath(); c.arc(0, y + .06 * r, .24 * r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#FFFDF0'; CLIB.U.starN(c, 0, y + .06 * r, .12 * r, 5, .45, -Math.PI / 2); c.fill();
    // a glint sweeps across the disc every 1.4 s, two twinkles
    c.save(); c.beginPath(); c.arc(0, y + .06 * r, .24 * r, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; const gl = ((u + .4) / 1.4) % 1; c.translate((-.45 + .9 * gl) * r, y + .06 * r); c.rotate(.6);
    c.fillStyle = 'rgba(255,255,240,.75)'; c.fillRect(-.05 * r, -.4 * r, .1 * r, .8 * r); c.fillStyle = 'rgba(255,255,240,.35)'; c.fillRect(.08 * r, -.4 * r, .04 * r, .8 * r); c.restore();
    BART.sparkle(c, .17 * r, y - .1 * r, .11 * r * (.5 + .5 * abs(sin(u * 3.1))), 1); BART.sparkle(c, -.15 * r, y + .22 * r, .08 * r * (.5 + .5 * abs(sin(u * 2.3 + 1))), .9); c.restore(); }
  // ---------------- the award (fin 16.12, owner): a telephoto close-up — Korea big in the centre, the cheering stands BEHIND (a screen-space backdrop with a depth blur:
  // the real north stands are ~150 units behind Korea and never fit a 37 % close-up), a warm gold beam from above, thick bright confetti (falling + two cannon
  // bursts at «CHAMPION!»), Korea hops and cheers. Screen coords = 1920 × 1080 units (× k).
  function krHop(u) { const P0 = .9, PER = .72; if (u < P0) return { air: 0, sx: 1, sy: 1, open: false, n: 0 }; const x = (u - P0) / PER, n = Math.floor(x), ph = x - n, up = ph < .8;
    const g = up ? 0 : sin(Math.PI * (ph - .8) / .2), st = up ? .05 * sin(Math.PI * ph / .8) : 0;
    return { air: up ? 10 * sin(Math.PI * ph / .8) : 0, sx: 1 + .12 * g - st, sy: 1 - .12 * g + st, open: ph > .03 && ph < .58, n }; }
  const AWC = ['KR', 'KR', 'KR', 'KR', 'US', 'BR', 'JP', 'DE', 'FR', 'GB', 'IT', 'ES', 'CA', 'MX', 'AU', 'IN', 'TR', 'PL', 'SE', 'NL', 'AR', 'UA', 'EG', 'NG', 'ZA', 'CN', 'ID', 'TH', 'VN', 'PH', 'NZ', 'CH', 'PT', 'GR', 'KE', 'CO', 'CL'];
  const TIERS = [[24, 19], [84, 22], [152, 26], [230, 30], [320, 35], [424, 40], [544, 46]], WALL0 = 544, WALL1 = 652;   // [the row's floor y, the fan's radius], far → near
  const AFANS = TIERS.map(([yb, s], i) => { const n = Math.ceil(2100 / (s * 2.3)), h = (a, j) => BCORE.hash('aw' + a + i + '_' + j);
    return Array.from({ length: n }, (_, j) => ({ x: -80 + (j + (i % 2) * .5) * s * 2.3 + (h('x', j) - .5) * s * .5, id: AWC[Math.floor(h('i', j) * AWC.length)], ph: h('p', j) * TAU, sp: 8 + 5 * h('s', j), flag: h('f', j) > .6, arms: h('a', j) > .35, look: j % 2 })); });
  function fanA(g, F, yb, s, Lv) { const w = sin(Lv * F.sp + F.ph), jump = Math.max(0, w) * s * .75, sq = 1 + .07 * w, x = F.x, cy = yb - s - jump;
    if (F.flag && FUA.FLAG[F.id]) { const wv = sin(Lv * 6 + F.ph) * .5 + .4 * sin(Lv * 14 + F.ph); g.save(); g.translate(x + s * .85, cy); g.rotate(-.3 + wv * .4); g.strokeStyle = '#4A3420'; g.lineWidth = s * .12; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 2.6); g.stroke();
      g.translate(s * .05, -s * 2.6); g.transform(1, .14 * sin(Lv * 7 + F.ph), 0, 1, 0, 0); FUA.FLAG[F.id](g, 0, 0, s * 1.6, s * 1.05); g.lineWidth = s * .07; g.strokeStyle = INK; g.strokeRect(0, 0, s * 1.6, s * 1.05); g.restore(); }
    if (F.arms) { g.strokeStyle = INK; g.lineWidth = s * .2; g.lineCap = 'round'; for (const sd of [-1, 1]) { if (F.flag && sd > 0) continue; const a = sin(Lv * 15 + F.ph + sd); g.beginPath(); g.moveTo(x + sd * s * .85, cy + s * .1); g.lineTo(x + sd * s * (1.3 + .2 * a), cy - s * (.95 + .3 * a)); g.stroke(); } }
    g.drawImage(BART.sprite(F.id, F.look), x - s * 1.26 / sq, cy - s * 1.26 * sq, s * 2.52 / sq, s * 2.52 * sq);
    g.beginPath(); g.ellipse(x + (F.look ? 1 : -1) * s * .08, cy + s * .4, s * .2, s * (.11 + .08 * abs(w)), 0, 0, TAU); g.fillStyle = '#5A1020'; g.fill(); g.lineWidth = s * .06; g.strokeStyle = INK; g.stroke(); }   // a cheering mouth
  function stands(g, Lv) {
    g.fillStyle = BART.lin(g, 0, 0, 0, WALL0, [[0, '#B88E5C'], [1, '#D9B47E']]); g.fillRect(-20, -100, 1960, WALL0 + 100);
    TIERS.forEach(([yb, s], i) => { g.fillStyle = '#EED3A0'; g.fillRect(-20, yb - s * .12, 1960, s * .3); g.fillStyle = 'rgba(90,55,25,.5)'; g.fillRect(-20, yb + s * .18, 1960, s * .14);
      for (const F of AFANS[i]) fanA(g, F, yb, s, Lv); });
    g.fillStyle = BART.lin(g, 0, 0, 0, WALL0, [[0, 'rgba(255,232,185,.42)'], [.7, 'rgba(255,232,185,.12)'], [1, 'rgba(255,232,185,0)']]); g.fillRect(-20, -100, 1960, WALL0 + 100);   // air haze over the far rows
    // the arena wall: stone courses, a gold-lined coping, two Korean banners
    g.fillStyle = BART.lin(g, 0, WALL0, 0, WALL1, [[0, '#E2C08A'], [1, '#A87C4A']]); g.fillRect(-20, WALL0, 1960, WALL1 - WALL0);
    g.strokeStyle = 'rgba(110,70,30,.45)'; g.lineWidth = 2; for (let r = 0; r < 5; r++) { const y = WALL0 + 14 + r * 20; g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); for (let x = (r % 2) * 40; x < 1920; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 20); g.stroke(); } }
    g.fillStyle = '#F3E0B8'; g.fillRect(-20, WALL0 - 9, 1960, 16); g.fillStyle = '#C8901A'; g.fillRect(-20, WALL0 + 4, 1960, 5); g.fillStyle = INK; g.fillRect(-20, WALL0 - 11, 1960, 3); g.fillRect(-20, WALL0 + 9, 1960, 2.5);
    for (const bx of [330, 1590]) { g.save(); g.translate(bx, WALL0 + 12); g.rotate(.03 * sin(Lv * 2 + bx)); FUA.FLAG.KR(g, -66, 0, 132, 86); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-66, 0, 132, 86); g.restore(); }
    g.fillStyle = BART.lin(g, 0, WALL1 - 26, 0, WALL1, [[0, 'rgba(40,20,5,0)'], [1, 'rgba(40,20,5,.45)']]); g.fillRect(-20, WALL1 - 26, 1960, 26); }
  const CCOL = ['#FF3B5C', '#2D7DFF', '#FFD23A', '#3BE07A', '#FFFFFF', '#FF8A1F', '#C04BFF', '#FFE680'];
  function piece(c, x, y, s, rot, fl, col, a, rib) { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.scale(1, Math.max(.18, abs(fl)));
    if (rib) { c.strokeStyle = col; c.lineWidth = s * .3; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 8; j++) { const xx = -s * 1.4 + j * s * .35, yy = s * .35 * sin(j * 1.3 + rot * 2); j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
    else { c.fillStyle = col; c.fillRect(-s / 2, -s * .32, s, s * .64); if (fl > .55) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-s / 2, -s * .32, s, s * .22); } }
    c.restore(); }
  function confetti(c, u, layer) { const N = layer ? 55 : 290, A0 = seg(u, .2, .8);
    for (let i = 0; i < N; i++) { const h = j => BCORE.hash('cf' + layer + '_' + i, j), sp = 170 + 190 * h(1), Y = ((u + 8) * sp + h(2) * 1400) % 1400 - 120, X = h(3) * 2080 - 80 + 45 * sin(u * (1.2 + h(4)) + i);
      piece(c, X, Y, (layer ? 22 : 14) + 10 * h(5), u * (2 + 5 * h(7)) + i, cos(u * (5 + 7 * h(6)) + i * 1.7), CCOL[i % CCOL.length], A0, i % 9 === 0); }
    if (layer || u < 1.55) return; const tau = u - 1.55, A1 = 1 - seg(tau, 3, 4.2); if (A1 <= 0) return;   // two cannons at «CHAMPION!»
    for (const sd of [-1, 1]) for (let i = 0; i < 80; i++) { const h = j => BCORE.hash('cn' + sd + '_' + i, j), vx = -sd * (260 + 640 * h(1)), vy = -(1000 + 700 * h(2)), d = 1.5, e = (1 - Math.exp(-d * tau)) / d;
      piece(c, (sd < 0 ? 40 : 1880) + vx * e, 1110 + vy * e + 230 * tau * tau, 15 + 10 * h(3), tau * (4 + 6 * h(4)) + i, cos(tau * (6 + 8 * h(5)) + i), CCOL[(i + (sd > 0 ? 3 : 0)) % CCOL.length], A1, i % 11 === 0); } }
  let BGC = null;
  function awardBack(c, k, u, Lv, P) { const a = seg(u, .35, 1.5); if (a <= 0) return;
    if (!BGC || BGC.width !== c.canvas.width || BGC.height !== c.canvas.height) { BGC = document.createElement('canvas'); BGC.width = c.canvas.width; BGC.height = c.canvas.height; }
    const g = BGC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BGC.width, BGC.height); g.setTransform(k, 0, 0, k, 0, (1 - eio(a)) * 50 * k); stands(g, Lv);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.filter = `blur(${(2.4 * k).toFixed(2)}px)`; c.drawImage(BGC, 0, 0); c.filter = 'none';
    c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1;
    BART.glow(c, P.x, P.y, 560, '#FFC94A', .55 * a);
    c.globalCompositeOperation = 'screen'; const yb = P.y + P.r * 1.2, tx = P.x - 70;
    c.fillStyle = BART.lin(c, 0, 0, 0, yb, [[0, `rgba(255,232,150,${.62 * a})`], [.7, `rgba(255,214,120,${.26 * a})`], [1, 'rgba(255,214,120,0)']]);
    c.beginPath(); c.moveTo(tx - 120, -10); c.lineTo(tx + 120, -10); c.lineTo(P.x + 400, yb); c.lineTo(P.x - 400, yb); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { const o = (i - 2) * 70 + 25 * sin(Lv * .9 + i * 2), al = (.10 + .06 * sin(Lv * 1.7 + i)) * a; c.fillStyle = `rgba(255,240,190,${al})`; c.beginPath(); c.moveTo(tx + o * .4 - 14, -10); c.lineTo(tx + o * .4 + 14, -10); c.lineTo(P.x + o * 1.9 + 40, yb); c.lineTo(P.x + o * 1.9 - 40, yb); c.closePath(); c.fill(); }
    c.fillStyle = BART.rad(c, P.x, P.y + P.r, 0, P.r * 1.8, [[0, `rgba(255,226,140,${.55 * a})`], [1, 'rgba(255,226,140,0)']]); c.beginPath(); c.ellipse(P.x, P.y + P.r, P.r * 1.8, P.r * .5, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over'; confetti(c, u, 0); c.restore(); }
  function awardFront(c, k, u, Lv, P) { c.save(); c.setTransform(k, 0, 0, k, 0, 0); const a = seg(u, .35, 1.5);
    c.globalCompositeOperation = 'screen'; c.fillStyle = BART.lin(c, 0, 0, 0, P.y + P.r, [[0, `rgba(255,236,170,${.2 * a})`], [1, 'rgba(255,236,170,0)']]); const tx = P.x - 70;
    c.beginPath(); c.moveTo(tx - 100, -10); c.lineTo(tx + 100, -10); c.lineTo(P.x + 300, P.y + P.r); c.lineTo(P.x - 300, P.y + P.r); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 16; i++) { const h = j => BCORE.hash('sp' + i, j), y = ((Lv * (40 + 40 * h(1)) + h(2) * 700) % 700) - 40, x = tx + (y + 10) / (P.y + P.r + 10) * (P.x - tx) + (h(3) - .5) * (160 + 1.1 * y);
      if (abs(x - P.x) < P.r * .8 && abs(y - P.y) < P.r * .8) continue; BART.sparkle(c, x, y, 7 + 9 * h(4), a * (.4 + .6 * abs(sin(Lv * (2 + 3 * h(5)) + i)))); }   // gold dust in the beam (never on the face)
    confetti(c, u, 1); c.restore(); }
  function awardText(c, u, k) { const a = seg(u, 1.6, 2.1) * (1 - seg(u, 19.4, 20)); if (a <= 0) return; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = a; const s = 74 * (u < 2.1 ? .8 + .2 * seg(u, 1.6, 2.1) : 1 + .02 * sin(u * 4));
    c.font = `900 ${s}px "Arial Black"`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = s * .2; c.strokeStyle = INK; c.strokeText('CHAMPION!', 960, 100); c.fillStyle = '#FFD23A'; c.fillText('CHAMPION!', 960, 100); c.restore();
    if (window.BT_TEXT) window.BT_TEXT.push({ kind: 'title', x0: (960 - 260) * k, y0: (100 - s * .62) * k, x1: (960 + 260) * k, y1: (100 + s * .62) * k }); }
  function slowFx(c, k, Lv) { c.save(); c.setTransform(k, 0, 0, k, 0, 0); const v = c.createRadialGradient(960, 540, 300, 960, 540, 1100); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,30,60,.35)'); c.fillStyle = v; c.fillRect(0, 0, 1920, 1080);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + Lv * .2, r0 = 760 + 60 * sin(Lv * 3 + i); c.beginPath(); c.moveTo(960 + cos(an) * r0, 540 + sin(an) * r0 * .6); c.lineTo(960 + cos(an) * (r0 + 260), 540 + sin(an) * (r0 + 260) * .6); c.stroke(); } c.restore(); }
  // ---------------- one frame (Lv = video-local time; the fight is drawn at its own time t = simOf(Lv))
  function draw(c, Lv, k = 1) {
    CUR_LV = Lv; const t = simOf(Lv);
    const cam = camAt(t); CAM = cam; let shake = 0; for (const e of LOG) { if (e.t > t) break; const u = t - e.t; if (u < .3 && ['slam', 'beam', 'crit', 'ko'].includes(e.type)) shake = Math.max(shake, (e.type === 'crit' ? 5 : 9) * (1 - u / .3)); }
    const sxk = shake * sin(t * 90), syk = shake * cos(t * 77);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2A1E14'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(k * cam.z, 0, 0, k * cam.z, k * (960 - cam.x * cam.z + sxk), k * (540 - cam.y * cam.z + syk));
    AN.drawBack(c, V, t);
    if (window.ARENA_CLEAN) { AN.drawFront(c, V, t); grade(c, k); return; }   // covers (maze1_covers.mjs): the colosseum + crowd only, no fighters / icons / panel / titles
    floorMarks(c, t);
    const AU = Lv - AWARD, KP = AU >= 0 ? (q => ({ x: (q.x - cam.x) * cam.z + 960, y: (q.y * TILT + 4 - q.air - R - cam.y) * cam.z + 540, r: R * cam.z }))(VW.at('KR', t)) : null;   // fin 16.12: Korea on screen (1920 units)
    if (KP) awardBack(c, k, AU, Lv, KP);
    const I = VW.insts(t);
    for (const s of I) if (!s.proj) { const M = BCORE.W[s.mod] || BCORE.A[s.mod]; if (M && M.fx && s.mod !== 'hook' && s.mod !== 'egg') M.fx(c, s, t, V); }
    const F = VW.ids.map(id => VW.at(id, t)).sort((a, b) => a.y - b.y);
    for (const f of F) fighter(c, f, t, k);
    for (const s of I) { if (s.proj) { const M = BCORE.W[s.mod]; if (M && M.proj) M.proj(c, s, V, t); } else if (s.mod === 'hook' || s.mod === 'egg') { const M = BCORE.W[s.mod] || BCORE.A[s.mod]; M.fx(c, s, t, V); } }
    for (const s of I) if (!s.proj && s.mod === 'blaster' && s.fire >= 0) BCORE.W.blaster.fx(c, s, t, V);   // the beam over the balls
    for (const f of F) if (!f.alive) koFx(c, f, t);
    if (Lv >= AWARD) { const q = VW.at('KR', t), P = p(q.x, q.y); c.save(); c.translate(P.x, P.y + 4 - q.air - krHop(Lv - AWARD).air - R); medal(c, R, Lv - AWARD); c.restore(); }   // world coords: ball centre, the medal under it   // fix2: the KO pop + ghost over everyone (fighters, hook, beam) — nothing covers it
    events(c, t); introIcons(c, t);
    AN.drawFront(c, V, t);
    if (KP) awardFront(c, k, AU, Lv, KP);
    grade(c, k); if (slowAt(Lv)) slowFx(c, k, Lv); panel(c, t, k); title(c, t, k); if (Lv >= AWARD) awardText(c, Lv - AWARD, k);
    // the beam's white flash: sharp
    const b = LOG.find(e => e.type === 'beam' && t >= e.t && t - e.t < .18); if (b) { c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = `rgba(255,250,230,${.85 * (1 - (t - b.t) / .18)})`; c.fillRect(0, 0, 1920, 1080); c.restore(); }
  }
  return { draw, camAt: Lv => camAt(simOf(Lv)), camSim: camAt, simOf, vidOf, SLOW, AWARD, SHOTS, SEGS, T, S, VW, LOG, CAST, PLAN, SCRIPT, T0, TEND, ZC, R, p, drawIcon, IX, V0 };
})();
