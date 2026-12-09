// tools/arena/scene_long_ring_1.js — long_ring_1 «32 COUNTRIES. 1 SURVIVOR.» (9:40, 16:9): camera, emotions from the physics events,
// the staged looks (sumo, hanging + cocoa, Swiss neutrality, the British queue, the prayer, the final + victory), round mechanics on
// screen (2 gaps, spikes + «PSSHH» + ghosts, falling floor tiles, the small ring), captions and the 32-country board.
// Reads positions.json (LRS.setData) — the physics is never run here. Uses ARA (arena_art), SCN (scene_test1 helpers) and KEYS (keys_long_ring_1).
window.LRS = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;
  const C = ARENA_CORE, ST = ARENA_STAGES.long_ring_1, { SUMO, HANG, SWISS, QUEUE, PRAY, FINAL: F } = ST;
  const S0 = SUMO.L, H0 = HANG.L, SO = SUMO.O, HO = HANG.O, K = KEYS, H = SCN;
  const { hexA, rgrad, grad, starN } = CLIB.U;
  const seg = (t, a, b) => cl((t - a) / (b - a)), eo = ease.o, eio = ease.io;
  let cfg = null, P = null, idx = {}, OUT = {}, EXITS = [], HITS = [], HOW = {}, SHOTS = [], BUMPS = [], GROUPS = [];
  const ORDER = K.ORDER, HALO = { BR: 1, AU: 1 };
  const T_SF0 = 428.4, T_FIN0 = 492.5, T_SLOW = [F.T_LEAP, F.T_OUT], T_WIN = F.T_WIN;   // fix2: slow motion 2 s, the victory at 523
  // «so close»: real physics episodes (seed 78) where a ball's centre got over a gap mouth and it stayed in (found by a scan, not staged):
  // shock + flailing on the edge, then relief; the camera steps in. CLASH = hard collisions picked to fill stretches without events (buildShots).
  const NM = [], NM0 = [[41.9, 42.4, 'ID'], [66.8, 67.3, 'GB'], [92.3, 93.5, 'JP'], [99.0, 102.0, 'CN'], [144.7, 146.7, 'JP'], [154.6, 155.5, 'MX'], [216.6, 217.0, 'MX'],
    [234.6, 235.3, 'US'], [257.8, 258.3, 'FR'], [275.6, 276.5, 'AR'], [309.6, 310.0, 'MX']].map(([t0, t1, id]) => ({ t0, t1, id }));
  // more real episodes (t0, duration, id) used only to fill stretches without events
  const NMX = [[1.9, 1.2, 'GB'], [12.8, 1.2, 'US'], [25.9, 1.5, 'IT'], [51.3, 2.4, 'VN'], [75.0, .4, 'SA'], [97.7, .4, 'ID'], [111.6, .7, 'ID'], [122.5, .9, 'AR'],
    [123.0, 1.7, 'CH'], [133.8, .5, 'JP'], [143.5, .6, 'JP'], [166.9, .8, 'TR'], [177.7, .4, 'IN'], [193.6, .9, 'AU'], [220.9, .9, 'UA'], [226.2, .7, 'DE'], [230.2, .4, 'FR'], [271.0, .4, 'UA']];
  let CLASH = [], PEEK = [];

  function setData(c0, p0) {
    cfg = c0; P = p0; idx = Object.fromEntries(P.ids.map((id, i) => [id, i]));
    if (P.tiles && cfg.ring.tiles) { cfg.ring.tiles.fall = P.tiles.fall; cfg.ring.tiles.crack = P.tiles.crack; }
    if (cfg.ring.spikes && cfg.ring.spikes.cycle) cfg.ring.spikes.cyc = P.spikes || [];   // fix2: retractable spikes (decided by the physics)
    EXITS = P.events.filter(e => e.type === 'exit'); OUT = Object.fromEntries(EXITS.map(e => [e.id, e.t])); HOW = Object.fromEntries(EXITS.map(e => [e.id, e.how]));
    HITS = P.events.filter(e => e.type === 'hit' && e.v > 950);
    buildLive(); buildShots();
  }
  function bs(id, t) {
    const f = t * P.fps, i0 = Math.max(0, Math.min(P.frames.length - 1, Math.floor(f))), i1 = Math.min(P.frames.length - 1, i0 + 1), u = f - i0, k = idx[id];
    const a = P.frames[i0][k], b = P.frames[i1][k]; if (!a) return null; if (!b) return a;
    return a.map((v, j) => j === 6 ? a[6] : j === 5 ? v : v + (b[j] - v) * u);
  }
  const rad = id => P.r[idx[id]];
  const ringAt = t => C.ringAt(cfg, t);

  // ================= camera: focus (world) shown at screen (768, 540), zoom z =================
  // the general shot follows the crowd: the fewer balls left, the closer (24+ → 1.03×, 16 → 1.2×, 8 → 1.45×, 4 → 1.65×) and the more
  // it leans to where they are (smoothed centroid, ±1.5 s), so small outfits stay readable late in the video
  let LIVEP = null;
  function buildLive() {
    const n = Math.ceil(cfg.dur * 5) + 1, raw = [];
    for (let i = 0; i < n; i++) { const t = i / 5; let x = 0, y = 0, c = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const id of P.ids) { const s = bs(id, t); if (s && s[6] !== 2) { const r = rad(id) * s[2]; x += s[0]; y += s[1]; c++; x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r - 20); y1 = Math.max(y1, s[1] + r); } }
      raw.push(c ? { x: x / c, y: y / c, n: c, x0, x1, y0, y1 } : { x: 780, y: 494, n: 0, x0: 700, x1: 860, y0: 420, y1: 560 }); }
    const KEYS_ = ['x', 'y', 'n', 'x0', 'x1', 'y0', 'y1'];
    LIVEP = raw.map((_, i) => { const o = Object.fromEntries(KEYS_.map(k => [k, 0])); let w = 0; for (let j = -7; j <= 7; j++) { const p = raw[i + j]; if (!p) continue; const k = 1 - Math.abs(j) / 8; for (const q of KEYS_) o[q] += p[q] * k; w += k; } for (const q of KEYS_) o[q] /= w; return o; });
  }
  const liveAt = t => { const f = cl(t * 5, 0, LIVEP.length - 1), i = Math.floor(f), j = Math.min(LIVEP.length - 1, i + 1), u = f - i, a = LIVEP[i], b = LIVEP[j]; return Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k], u)])); };
  // fix2: the general shot frames the bounding box of the balls still in play, so the group fills ≥ 40 % of the frame height
  // (aim ~48 % of the frame on its larger side — the balls lie in a row on the floor, so often the width; never wider than 1380 px /
  // taller than 900 px on screen, 1.03…2.8×); smoothed ±1.5 s
  const gen = t => {
    if (t < T_FIN0) { const L = liveAt(t), w = Math.max(60, L.x1 - L.x0), h = Math.max(60, L.y1 - L.y0);
      const z = cl(Math.min(Math.max(1.03, Math.min(740 / w, 520 / h)), 1380 / w, 900 / h, 2.8), 1.0, 2.8);
      return { x: (L.x0 + L.x1) / 2 + 10 * sin(.29 * t), y: (L.y0 + L.y1) / 2 + 6 * cos(.33 * t), z: z * (1 + .012 * sin(.41 * t + .5)) }; }
    const u = eio(seg(t, T_FIN0, T_FIN0 + 5)); return { x: 780 + 8 * sin(.29 * t), y: lerp(494, 500, u), z: lerp(1.03, 1.42, u) + .015 * sin(.41 * t) }; };
  const wide = t => t < T_FIN0 ? { x: 780 + 10 * sin(.29 * t), y: 494, z: 1.0 } : { x: 780, y: 500, z: 1.38 };
  const hook = t => { const g = gen(t), u = eio(seg(t, 0, 5)); return { x: g.x, y: lerp(g.y - 70, g.y, u), z: lerp(1.0, g.z, u) }; };
  // a smooth path through precomputed samples (10 Hz, averaged ±0.5 s — the data is known ahead, so the camera can «anticipate»)
  function smoothPath(fn, t0, t1) {
    const n = Math.max(2, Math.ceil((t1 - t0) * 10) + 1), raw = Array.from({ length: n + 10 }, (_, i) => fn(t0 + (i - 5) * .1));
    const pts = Array.from({ length: n }, (_, i) => { let x = 0, y = 0, w = 0; for (let j = -5; j <= 5; j++) { const p = raw[i + 5 + j]; if (!p) continue; const k = 1 - Math.abs(j) / 6; x += p.x * k; y += p.y * k; w += k; } return w ? { x: x / w, y: y / w } : null; });
    return t => { const f = cl((t - t0) * 10, 0, n - 1), i = Math.floor(f), j = Math.min(n - 1, i + 1), u = f - i, a = pts[i], b = pts[j]; if (!a || !b) return a || b || { x: 780, y: 494 }; return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) }; };
  }
  const centroid = (ids, t, dy = 0) => { let x = 0, y = 0, n = 0; for (const id of ids) { const s = bs(id, t); if (!s || s[6] === 2) continue; x += s[0]; y += s[1]; n++; } return n ? { x: x / n, y: y / n + dy } : null; };
  const follow = (ids, t0, t1, z, dy = 0, dx = 0) => { const p = smoothPath(t => { const q = centroid(ids, t, dy); return q ? { x: q.x + dx, y: q.y } : null; }, t0, t1); return t => ({ ...p(t), z }); };
  const followAny = (id, t0, t1, z, dy = 0, clampY = 2000) => { const p = smoothPath(t => { const s = bs(id, t); return s ? { x: s[0], y: Math.min(clampY, s[1] + dy) } : null; }, t0, t1); return t => ({ ...p(t), z }); };
  // keep the focus such that the ring stays sensible on screen (not too far off the ring)
  // fix2: a push-in is never looser than the general shot (which keeps the whole group ≥ 40 %), up to 2.8×
  const zMin = (f, t) => t < T_FIN0 ? { ...f, z: Math.max(f.z, Math.min(gen(t).z, 2.8)) } : f;
  const clampF = f => { const dx = f.x - 780, dy = f.y - 474, d = Math.hypot(dx, dy), m = 430; return d > m ? { ...f, x: 780 + dx / d * m, y: 474 + dy / d * m } : f; };

  function buildShots() {
    const S = [], add = (t, d, to, tag) => S.push({ t, d, to, tag });
    NM.splice(0, NM.length, ...NM0.map(m => ({ ...m })));
    const busy = [[0, 10.5], [206, 212.8], [331, 341.6], [428, 435], [492, 535]];
    // --- staged scenes
    { const t0 = SUMO.t0, mid = follow(['AR', 'BR'], t0, SUMO.t1, 2.3);
      add(t0, SUMO.blend, mid, 'sumo'); add(22.7 + SO, .3, t => ({ ...mid(t), z: 2.55 }), 'sumo');
      add(24.5 + SO, .55, t => { const p = bs('BR', Math.min(t, 26.5 + SO)) || [790, 900]; return { x: p[0] + 10, y: Math.min(p[1], 940) - 50, z: 2.4 }; }, 'sumo');
      add(26.2 + SO, .45, gen, 'gen'); busy.push([t0 - .5, 26.9 + SO]); }
    { const hf = (t, z) => { const e = H0.edge(ringAt(t)), m = centroid(['NL', 'CH'], t) || { x: e[0], y: e[1] }; return { x: (e[0] + m.x) / 2 + 20, y: (e[1] + m.y) / 2 + 40, z }; };
      const hp = smoothPath(t => hf(t, 1), HANG.t0, HANG.t1);
      add(HANG.t0, HANG.blend, t => ({ ...hp(t), z: 1.7 }), 'hang'); add(29.1 + HO, .45, t => ({ ...hp(t), z: 2.35 }), 'hang');
      add(33.4 + HO, .35, t => { const e = H0.edge(ringAt(t)); return { x: e[0] + 26, y: e[1] + 50, z: 2.8 }; }, 'hang');
      add(35.55 + HO, .4, gen, 'gen'); busy.push([HANG.t0 - .5, 36.2 + HO]); }
    { const trio = follow(['CH', 'DE', 'PL'], SWISS.t0, SWISS.t1, 2.15, -30);
      add(SWISS.t0, SWISS.blend, trio, 'swiss');
      add(197.75, .45, t => { const g = ringAt(t).gaps[0], p = C.polar(ringAt(t), g.a, ringAt(t).R); return { x: p[0] - 40, y: p[1] - 40, z: 2.35 }; }, 'swiss');
      const chf = followAny('CH', 198.5, 201.8, 2.45, -20, 930); add(198.7, .6, chf, 'swiss');
      add(201.7, .6, follow(['DE', 'PL'], 201.5, 206, 2.2, -40), 'swiss');
      add(205.2, .8, wide, 'wide'); busy.push([SWISS.t0 - .5, 205.2]); }
    { const g = t => { const r = ringAt(t), a = r.gaps[0].a, p = C.polar(r, a - 15 * D, r.R - 70); return { x: p[0], y: p[1] - 30 }; };
      add(QUEUE.t0, QUEUE.blend, t => ({ ...g(t), z: 2.1 }), 'queue');
      add(321.6, .5, t => { const s = bs('GB', 321.6); return { x: s[0] - 30, y: s[1] - 70, z: 2.6 }; }, 'queue');
      add(323.6, .5, t => ({ ...g(t), z: 2.2 }), 'queue');
      add(328.8, .7, wide, 'wide'); busy.push([QUEUE.t0 - .5, 328.8]); }
    { const vf = followAny('VA', PRAY.t0, PRAY.t1, 2.6, -80); add(PRAY.t0, PRAY.blend, vf, 'pray'); add(403.5, 2.5, t => ({ ...vf(t), z: 3.0 }), 'pray');
      add(409.6, .6, gen, 'gen'); busy.push([PRAY.t0 - .5, 410.3]); }
    // --- interludes: wide for the round captions
    add(206.2, .8, wide, 'wide'); add(212.2, .8, gen, 'gen');
    add(331.0, .8, wide, 'wide'); add(338.2, .8, gen, 'gen');
    add(428.2, .8, wide, 'wide');
    const floor = t => { const g = gen(t); return { ...g, y: g.y + 25 }; };   // semi-final: the group framed, a bit of the floor below
    add(434.6, 1.2, floor, 'floor');
    // --- final (all staged): pair / Vatican moments 2.5–3×
    const pair = (t0, t1, z, dy = -30) => follow(['JP', 'VA'], t0, t1, z, dy);
    const va = (t0, t1, z, dy = -60) => followAny('VA', t0, t1, z, dy);
    add(492.6, .8, wide, 'wide');
    // fix2: the whole final 2.5–3× (no shot of the empty ring), three beats readable without sound
    add(499.3, .8, pair(499.2, 502.9, 2.5), 'final'); add(502.5, .4, pair(502.4, 504.6, 2.6, -20), 'final');
    add(504.2, .35, va(504.1, 507.9, 3.0, -40), 'finalVA');                         // 1) clinging to the edge
    add(507.6, .5, va(507.5, 512.6, 2.8, -80), 'finalVA');                          // 2) the prayer, the beam
    add(511.9, .45, pair(511.8, 515.2, 2.6, -40), 'final');                         //    Japan glares, stamps
    add(514.8, .45, pair(514.7, 517.8, 2.5, -40), 'final');                         // 3) the run-up
    add(517.4, .35, pair(517.3, 519.8, 2.85, -60), 'slow');                         //    slow motion: over the Vatican
    add(519.5, .35, t => { const s = bs('JP', Math.min(t, 521.4)) || [1000, 900], v = bs('VA', t) || [900, 700]; return { x: lerp(s[0], v[0], .45), y: Math.min(lerp(s[1], v[1], .45), 900) - 40, z: 2.5 }; }, 'final');
    add(520.9, .5, va(520.8, 523.6, 3.0, -60), 'finalVA'); add(523.0, .35, va(522.9, 526.6, 2.8, -80), 'win');
    add(526.2, .8, t => { const v = bs('VA', t) || [780, 720]; return { x: v[0], y: v[1] - 150, z: 2.1 }; }, 'ghosts');
    add(529.0, .6, va(528.9, 531.8, 2.6, -70), 'win'); add(531.6, .8, va(531.5, 535, 2.2, -140), 'win');
    // --- exits by physics (gap / spike / floor hole): a step in on the exit, a look at the fall or the ghost, back
    for (const e of EXITS) {
      if (e.how === 'staged') continue;
      const r = ringAt(e.t), fx = lerp(r.cx, e.x, .88), fy = lerp(r.cy, e.y, .88) + (e.how === 'spike' ? -70 : 10), z = e.t > T_SF0 && e.t < T_FIN0 ? 2.0 : 1.75;
      add(e.t - .42, .35, t => zMin({ x: fx, y: fy, z }, t), 'exit');
      if (e.how === 'spike') add(e.t + 1.0, .7, t => ({ x: fx + 20, y: fy - 150, z: 1.6 }), 'exit');
      else add(e.t + .8, .6, t => { const s = bs(e.id, Math.min(t, e.t + 1.7)); return s ? { x: lerp(fx, s[0], .6), y: Math.min(lerp(fy, s[1], .6), 900), z: 1.65 } : { x: fx, y: fy, z: 1.65 }; }, 'exit');
      add(e.t + 2.2, .5, t => (e.t > T_SF0 && e.t < T_FIN0 ? floor(t) : gen(t)), 'back');
      busy.push([e.t - .6, e.t + 2.8]);
    }
    // --- «so close» (NM): step in on the ball at the mouth, hold through the relief; back unless another shot follows anyway
    const backTo = t => t > T_SF0 && t < T_FIN0 ? floor(t) : gen(t);
    const soon = (a, b) => S.some(s => s.t > a && s.t < b);
    // --- clashes («BONK», owner 08.12: ~20, evenly over the video): one per equal slot of 0…T_FIN0, the hardest hit there that is not
    //     next to another event; then the stretches still > 7.8 s get a real «so close» episode (NMX), and only then a «peek»
    { const TL0 = cfg.ring.tiles || {}, pts = [0, 4.5, 9, 207.2, 332.0, 429.3, 493.4, ...EXITS.map(e => e.t), ...NM.map(m => m.t0), ...(TL0.fall || []).map(f => f[1]), ...(TL0.crack || []).map(f => f[1]), ...(P.spikes || []).map(c => c[2])];   // fix2: every spike rise is an event
      const HITSC = P.events.filter(e => e.type === 'hit' && e.v > (e.t > 330 ? 560 : 950));   // late rounds: few balls, softer hits
      for (const S2 of [SUMO, HANG, SWISS, QUEUE, PRAY]) for (let t = S2.t0; t <= S2.t1; t += 4) pts.push(t);
      const staged = (id, t) => [SUMO, HANG, SWISS, QUEUE, PRAY].some(S2 => t > S2.t0 - 1.5 && t < S2.t1 + .5 && S2.balls.includes(id));
      const winOpen = (id, t) => { const ex = cfg.exits.find(e => e.id === id); return ex && t > ex.win[0] - 1 && t < (OUT[id] ?? ex.win[1]) + .5; };
      CLASH = []; const NSLOT = 20, SL = T_FIN0 / NSLOT, near = (t, d) => pts.some(p => Math.abs(p - t) < d);
      for (let k = 0; k < NSLOT; k++) { const a = k * SL, b = (k + 1) * SL, mid = (a + b) / 2;
        let best = null; for (const h of HITSC) { if (h.t < a + 1 || h.t > b - 1 || near(h.t, 2.6)) continue;
          const p = bs(h.a, h.t), q = bs(h.b, h.t); if (!p || !q || p[6] !== 0 || q[6] !== 0 || staged(h.a, h.t) || staged(h.b, h.t) || winOpen(h.a, h.t) || winOpen(h.b, h.t)) continue;
          const sc = h.v - 15 * Math.abs(h.t - mid) - (h.a === 'VA' || h.b === 'VA' ? 250 : 0); if (!best || sc > best.sc) best = { sc, h }; }
        if (!best) continue; const h = best.h, va = (bs(h.a, h.t + .25) || [0, 0]), vb = (bs(h.b, h.t + .25) || [0, 0]), pa = bs(h.a, h.t), pb = bs(h.b, h.t);
        // the «winner» keeps its line (moved less after the hit), the other one gets the dizzy stars; the Vatican is never the bully
        const ma = Math.hypot(va[0] - pa[0], va[1] - pa[1]), mb = Math.hypot(vb[0] - pb[0], vb[1] - pb[1]); let A = ma <= mb ? h.a : h.b, B = A === h.a ? h.b : h.a;
        if (A === 'VA') [A, B] = [B, A];
        CLASH.push({ t: h.t, a: A, b: B, x: (pa[0] + pb[0]) / 2, y: (pa[1] + pb[1]) / 2, v: h.v }); }
      CLASH.sort((p, q) => p.t - q.t);
      // real «so close» episodes (physics scan) for what is still empty
      for (let pass = 0; pass < 4; pass++) { const s = [...pts, ...CLASH.map(k => k.t), ...NM.map(m => m.t0)].filter(t => t < T_FIN0).sort((a, b) => a - b); let added = 0;
        for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; if (b - a <= 7.8) continue;
          const c = NMX.filter(([t0, , id]) => t0 > a + 2.4 && t0 < b - 2.4 && !staged(id, t0) && !winOpen(id, t0) && !NM.some(m => m.t0 === t0)).sort((p, q) => Math.abs(p[0] - (a + b) / 2) - Math.abs(q[0] - (a + b) / 2))[0];
          if (c) { NM.push({ t0: c[0], t1: c[0] + c[1], id: c[2] }); added++; } }
        if (!added) break; }
      NM.sort((p, q) => p.t0 - q.t0); pts.push(...NM.map(m => m.t0));
      // still empty (the semi-final has almost no hits): a «peek» — the ball nearest to the edge looks down into the abyss and gulps
      PEEK = []; { const s = [...pts, ...CLASH.map(k => k.t)].filter(t => t < T_FIN0).sort((a, b) => a - b);
        for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; if (b - a <= 7.8) continue;
          for (let n = 1, N = Math.ceil((b - a) / 7); n < N; n++) { const t = a + (b - a) * n / N, r0 = ringAt(t);
            const live = P.ids.filter(id => { const q = bs(id, t); return q && q[6] === 0 && !staged(id, t) && !winOpen(id, t); }); if (!live.length) continue;
            const holes = r0.gaps.length ? r0.gaps : [{ a: PI / 2, half: 0 }];
            const id = live.map(id => { const q = bs(id, t), ph = Math.atan2(q[1] - r0.cy, q[0] - r0.cx); return { id, d: Math.min(...holes.map(g => Math.abs(C.angDiff(ph, g.a)) - g.half)) + (PEEK.slice(-2).some(p => p.id === id) ? 10 : 0) }; }).sort((p, q) => p.d - q.d)[0].id;
            PEEK.push({ t, id }); } } }
      for (const m of NM) {
        add(m.t0 - .4, .35, t => clampF(followAny(m.id, m.t0 - .5, m.t1 + 1.6, 2.2, -30)(t)), 'close');
        if (!soon(m.t0, m.t1 + 1.8)) add(m.t1 + 1.25, .6, backTo, 'back');
        busy.push([m.t0 - .7, m.t1 + 1.9]);
      }
      for (const k of PEEK) { add(k.t - .35, .35, t => clampF(followAny(k.id, k.t - .5, k.t + 2.4, 2.3, -30)(t)), 'peek');
        if (!soon(k.t, k.t + 2.3)) add(k.t + 2.0, .6, backTo, 'back'); busy.push([k.t - .6, k.t + 2.6]); }
      for (const k of CLASH) { add(k.t - .35, .3, t => clampF(follow([k.a, k.b], k.t - .5, k.t + 2.4, 2.1, -20)(t)), 'clash');
        if (!soon(k.t, k.t + 2.3)) add(k.t + 1.9, .6, backTo, 'back'); busy.push([k.t - .6, k.t + 2.6]); }
    }
    // --- group push-ins in every free stretch (≥ 4 s): the densest cluster of balls, or the Vatican (every 4th, 2.6×)
    busy.sort((a, b) => a[0] - b[0]);
    const free = []; let cur = 0; for (const [a, b] of busy) { if (a > cur + 4) free.push([cur, a]); cur = Math.max(cur, b); }
    let n = 0; GROUPS = [];
    for (const [a, b] of free) {
      for (let s = a + .4; s + 3.4 < b - .6; s += 7.2) {
        const L = Math.min(3.8, b - .6 - s - .5), live = P.ids.filter(id => { const q = bs(id, s); return q && q[6] === 0; });
        if (!live.length) continue;
        let ids, z = 1.85, dy = -20; n++;
        if (n % 4 === 0 && live.includes('VA')) { ids = ['VA']; z = 2.6; dy = -50; }
        else { let best = null; for (const id of live) { const p = bs(id, s + L / 2), near = live.filter(o => { const q = bs(o, s + L / 2); return q && Math.hypot(q[0] - p[0], q[1] - p[1]) < 200; });
            const sc = near.length - (GROUPS.slice(-3).some(g => g.ids.includes(id)) ? 2 : 0); if (!best || sc > best.sc) best = { sc, ids: near.slice(0, 5) }; }
          ids = best.ids; }
        const fp = follow(ids, s, s + L, z, dy), inSF = s > T_SF0 && s < T_FIN0;
        add(s, .55, t => zMin(clampF(fp(t)), t), ids.length === 1 ? 'groupVA' : 'group'); add(s + L, .6, inSF ? floor : gen, 'back');
        GROUPS.push({ t: s, d: L, ids });
      }
    }
    SHOTS = S.sort((a, b) => a.t - b.t);
    BUMPS = [...EXITS.filter(e => e.how !== 'staged').map(e => e.t), ...CLASH.map(k => k.t), 209.0, 333.4, 429.5, 493.0];
  }
  function cam(t) {
    // start from the last fully-blended shot, blend the later ones in (cheap: the earlier targets are overridden anyway)
    let j = -1; for (let i = 0; i < SHOTS.length; i++) { const s = SHOTS[i]; if (s.t > t) break; if (t >= s.t + s.d) j = i; }
    let c = j >= 0 ? SHOTS[j].to(t) : hook(t);
    for (let i = j + 1; i < SHOTS.length; i++) { const s = SHOTS[i]; if (s.t > t) break; const tg = s.to(t), u = eo(seg(t, s.t, s.t + s.d)); c = { x: lerp(c.x, tg.x, u), y: lerp(c.y, tg.y, u), z: lerp(c.z, tg.z, u) }; }
    if (t < 10.5 && j < 0) c = hook(t);
    let pull = 0, sx = 0, sy = 0;
    for (const tb of BUMPS) { const u = t - tb; if (u < 0 || u > .9) continue; pull = Math.max(pull, u < .12 ? u / .12 : 1 - (u - .12) / .78);
      if (u < .3) { const k = (1 - u / .3) * 6; sx += k * sin(u * 160); sy += k * cos(u * 130); } }
    c.z = Math.max(1.0, c.z * (1 - .035 * eo(pull)));
    return { ...c, sx, sy };
  }

  // ================= emotions =================
  const FALLMOUTH = id => ({ JM: 'wheeP', NG: 'wheeP', BR: 'wavyP', NL: 'yellT' })[id] || ['yellT', 'gaspP', 'yellT', 'wavyP'][Math.floor(hash(idx[id] * 5.3) * 4)];
  const blink = (i, t) => { const p = 2.7 + 2.1 * hash(i * 3.3), ph = hash(i * 7.1) * p, u = (t + ph) % p; return u < .13 ? Math.sin(u / .13 * PI) * 1.05 : 0; };
  function mood(id, t, st) {
    const i = idx[id], fit0 = CLIB.outfit(id, t), o = { mouth: fit0.mouth, brow: fit0.brow || 'sly', wide: 0, jit: [0, 0], lid: blink(i, t), look: [.35 * sin(t * .6 + i), .2 * cos(t * .5 + i * 2)], anger: 0, fear: 0 };
    for (const e of EXITS) { if (e.id === id) continue; const u = t - e.t; if (u < 0 || u > 1.3) continue; const d = Math.hypot(st[0] - e.x, st[1] - e.y); if (d > 360) continue;
      const k = u < .1 ? u / .1 : 1 - Math.max(0, (u - .9) / .4); o.mouth = 'gaspP'; o.wide = k; o.brow = 'up'; o.fear = .5 * k; o.lid = 0; o.look = [cl((e.x - st[0]) / 200, -1, 1), cl((e.y - st[1]) / 200, -1, 1)];
      o.jit = [3 * k * sin(t * 94), 2 * k * cos(t * 81)]; }
    for (const h of HITS) { if (h.a !== id && h.b !== id) continue; const u = t - h.t; if (u < 0 || u > .7) continue; if (o.mouth === 'gaspP') continue;
      const k = u < .08 ? u / .08 : 1 - Math.max(0, (u - .45) / .25); o.mouth = 'clenchP'; o.brow = 'angry'; o.anger = .8 * k; o.lid = 0; const other = bs(h.a === id ? h.b : h.a, t); if (other) o.look = [cl((other[0] - st[0]) / 120, -1, 1), cl((other[1] - st[1]) / 120, -1, 1)]; }
    // «so close»: panic over the mouth, then relief (sweat, a happy breath)
    for (const m of NM) { if (m.id !== id) continue;
      if (t > m.t0 - .25 && t < m.t1 + .15) { const r0 = ringAt(t); o.mouth = 'gaspP'; o.wide = 1; o.brow = 'up'; o.fear = .7; o.lid = 0; o.flailNM = true;
        o.look = [cl((st[0] - r0.cx) / 300, -1, 1), cl((st[1] - r0.cy) / 300, -1, 1)]; o.jit = [3 * sin(t * 90), 2 * cos(t * 77)]; }
      else if (t >= m.t1 + .15 && t < m.t1 + 1.7) { o.mouth = 'smileT'; o.brow = 'up'; o.lid = .4; o.fear = 0; o.wide = 0; o.look = [0, -.4]; o.relief = 1 - seg(t, m.t1 + 1.2, m.t1 + 1.7); } }
    // clash: the winner yells at the other one, the other is dizzy (stars drawn in draw)
    for (const k of CLASH) { const u = t - k.t; if (u < 0 || u > 1.9 || (id !== k.a && id !== k.b)) continue; const oth = bs(id === k.a ? k.b : k.a, t);
      const lk = oth ? [cl((oth[0] - st[0]) / 120, -1, 1), cl((oth[1] - st[1]) / 120, -1, 1)] : [0, 0];
      if (id === k.a) { o.mouth = 'yellT'; o.mouthK = .8 + .2 * sin(t * 12); o.brow = 'angry'; o.anger = .8 * (1 - seg(u, 1.4, 1.9)); o.lid = 0; o.look = lk; }
      else if (u > .12) { o.mouth = 'wavyP'; o.brow = 'worried'; o.lid = .25; o.anger = 0; o.look = [.5 * sin(t * 6), .5 * cos(t * 6)]; o.dizzy = 1 - seg(u, 1.5, 1.9); } }
    // peek: looks down/out at the abyss, gulps, sweats
    // three kinds in turn: gulp at the abyss / suspicious side-eye at the nearest neighbour / shiver with chattering teeth
    PEEK.forEach((k, i) => { const u = t - k.t; if (k.id !== id || u < 0 || u > 2.1) return; const r0 = ringAt(t), dx = st[0] - r0.cx, dy = st[1] - r0.cy, dd = Math.hypot(dx, dy) || 1, kind = i % 3;
      if (kind === 0) { o.mouth = u < 1.1 ? 'wavyP' : 'biteT'; o.brow = 'worried'; o.fear = .6; o.lid = 0; o.wide = .6; o.look = [dx / dd, Math.max(.4, dy / dd)]; o.jit = [1.5 * sin(t * 70), 0]; o.relief = 1; }
      else if (kind === 1) { let nb = null, bd = 1e9; for (const j of P.ids) { if (j === id) continue; const q = bs(j, t); if (!q || q[6] !== 0) continue; const d = Math.hypot(q[0] - st[0], q[1] - st[1]); if (d < bd) { bd = d; nb = q; } }
        o.mouth = 'hmP'; o.brow = 'angry'; o.anger = .25; o.lid = .5; o.wide = 0; o.look = nb ? [cl((nb[0] - st[0]) / 80, -1, 1), cl((nb[1] - st[1]) / 80, -1, 1)] : [1, 0]; }
      else { o.mouth = 'biteT'; o.mouthK = .8 + .2 * sin(t * 40); o.brow = 'worried'; o.fear = .8; o.lid = 0; o.wide = .3; o.look = [0, -.2]; o.jit = [3 * sin(t * 95), 2 * cos(t * 88)]; } });
    // a ball whose exit window is open (it is being drawn to the gap): worried
    const ex = cfg.exits.find(e => e.id === id); if (ex && t > ex.win[0] && OUT[id] == null || (ex && OUT[id] != null && t > ex.win[0] && t < OUT[id])) { o.mouth = 'wavyP'; o.brow = 'worried'; o.fear = .4; o.lid = 0; }
    if (OUT[id] != null && t >= OUT[id] && st[6] === 2) { o.mouth = FALLMOUTH(id); o.wide = 1; o.brow = ['JM', 'NG'].includes(id) ? 'up' : 'worried'; o.lid = 0; o.look = [0, -1]; o.fear = ['JM', 'NG'].includes(id) ? 0 : .6; o.flail = true; }
    return o;
  }
  function drawBall(c, id, t, st, add = {}) {
    const i = idx[id], r = rad(id) * st[2], o = Object.assign(mood(id, t, st), add.mood || {}), fit = CLIB.outfit(id, t);
    if ((o.flail || o.flailNM) && !add.noFlail) add.props = [...(add.props || []), H.flailArms(t)];
    if (o.relief > 0) add.props = [...(add.props || []), H.sweat(t, 1, 2)];
    const br = sin(t * 2.4 + i * 1.3), b = { x: 0, y: r, r, id, t, shadow: 0, look: o.look, lid: o.lid, brow: o.brow, browK: o.browK, wide: o.wide, jit: o.jit, fear: o.fear, mouth: o.mouth, mouthK: o.mouthK ?? 1,
      sx: (1 + .025 * br) * (add.sx || 1), sy: (1 - .025 * br) * (add.sy || 1), eye: o.eye || 1, mouthY: o.mouthY ?? fit.mouthY ?? 0, halo: HALO[id] || 0,
      under: [...(add.under || []), ...(fit.under || [])], inside: [H.angerFill(o.anger)], props: [...(fit.props || []), ...(add.props || [])], over: [...(add.hideHat ? [] : (fit.over || [])), ...(add.over || [])] };
    Object.assign(b, add.b || {});
    const sq = add.sq ?? st[4], sa = add.sa ?? st[5];
    c.save(); c.translate(st[0], st[1]);
    if (sq) { c.rotate(sa); c.scale(1 - sq, 1 + .55 * sq); c.rotate(-sa); }
    // a face behind the (opaque) board is not a visible face: not reported to the timeline (stop-list p.7 «text on a face»)
    const m = c.getTransform(), under = window.TL && (m.e / KS + .58 * r * Math.hypot(m.a, m.b) / KS > 1536);
    c.rotate((add.rot ?? 0) + st[3]);
    if (add.alpha != null) c.globalAlpha *= add.alpha;
    if (under) { const tb = TL.ball; TL.ball = (cc, q) => tb(cc, { ...q, face: false }); try { FUF.ball(c, b); } finally { TL.ball = tb; } } else FUF.ball(c, b);
    c.restore();
  }
  const wallRot = (st, ring) => Math.atan2(st[1] - ring.cy, st[0] - ring.cx) - PI / 2;
  const toward = (st, id, t, k = 120) => { const o = bs(id, t); return o ? [cl((o[0] - st[0]) / k, -1, 1), cl((o[1] - st[1]) / k, -1, 1)] : [0, 0]; };
  const pushArms = (dir, k = 1) => (c, r) => { for (const s of [-1, 1]) FUF.glove(c, dir * .75 * r, s * .25 * r, dir * (1.05 + .05 * k) * r, (s * .32 - .05) * r, .3 * r, dir > 0 ? 0 : PI, 'open'); };

  // ================= SUMO (test1 insert, local time L = t − SO) =================
  function sumoAdd(id, t, st, ring) {
    const L = t - SO, push = ST.track(S0.push, L), dp = (ST.track(S0.push, L + .05) - push) / .05, q = S0.quiver(L), inS = eo(seg(L, 17.6, 17.6 + SUMO.blend));
    const s = id === 'AR' ? -1 : 1, strain = .75 + .25 * sin(t * 5.3 + s), oth = bs(id === 'AR' ? 'BR' : 'AR', t) || st, toOpp = Math.atan2(oth[1] - st[1], oth[0] - st[0]);
    if (id === 'AR' && L >= S0.T_DODGE) { const u = seg(L, S0.T_DODGE, S0.T_DODGE + .75), land = L > S0.T_DODGE + .75;
      const wave = land && L > 24.6 && L < 26.4 ? (c, r) => FUF.glove(c, -.8 * r, 0, -1.15 * r, (-.65 + .05 * sin(t * 14)) * r, .3 * r, -.6 + .35 * sin(t * 14), 'open') : null;
      return { rot: wallRot(st, ring) + .3 * sin(PI * u), under: [H.legs(t, { spread: land ? .45 : .3 })], props: wave ? [wave] : [], mood: { mouth: 'smugP', brow: 'sly', look: land ? [-.8, .6] : [-.6, .3], lid: .35 } }; }
    if (L < S0.T_CHARGE) { const lean = (.34 + .05 * strain) * inS;
      return { rot: wallRot(st, ring) + s * lean, under: [H.legs(t, { spread: .45, slide: -s * (.7 + cl(Math.abs(dp) * 20, 0, .7)) * inS + q * 200 })],
        props: [H.sweat(t + (s > 0 ? .3 : 0), s, 3)], sq: .07 * inS * strain, sa: toOpp, b: { faceX: .3 * s * inS },
        mood: { mouth: 'puffP', mouthK: 1.25 + .1 * strain, brow: 'angry', browK: 1.35, anger: (s > 0 ? .55 : .45) * inS, look: [s, -.15], lid: .12, jit: [q * 300, 0] } }; }
    const T_FLIP = S0.T_EXIT + .1, T_AGONY = T_FLIP + .62;
    if (L < T_FLIP) { const u = seg(L, S0.T_CHARGE, S0.T_EXIT); return { rot: wallRot(st, ring) + .35 + .4 * u, under: [H.legs(t, { spread: .7 })], props: [H.flailArms(t)], mood: { mouth: 'gaspP', brow: 'up', wide: 1, look: [1, .6], lid: 0 } }; }
    const f = eio(seg(L, T_FLIP, T_AGONY)), ag = seg(L, T_AGONY - .15, T_AGONY + .1), sob = sin(t * 9);
    return { rot: -TAU * f + .12 * sin(t * 6) * ag, under: [H.legs(t, { only: -1, spread: .3 })], noFlail: true,
      props: [(c, r) => {
        const kx = .98 * r + .03 * r * sob, ky = .42 * r; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(.3 * r, .72 * r); c.lineTo(kx, ky); c.lineTo(.88 * r, 1.02 * r);
        c.strokeStyle = INK; c.lineWidth = .22 * r; c.stroke(); c.strokeStyle = '#F2EBDD'; c.lineWidth = .14 * r; c.stroke();
        c.fillStyle = '#2A1A14'; c.beginPath(); c.ellipse(.96 * r, 1.06 * r, .15 * r, .085 * r, .2, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .025 * r; c.stroke(); c.restore();
        FUF.glove(c, .7 * r, -.05 * r, kx - .02 * r, ky - .12 * r, .3 * r, 1.2, 'fist'); FUF.glove(c, -.2 * r, .7 * r, kx - .04 * r, ky + .1 * r, .3 * r, 1.9, 'fist');
        c.save(); c.strokeStyle = INK; c.lineWidth = .065 * r; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-.44 * r, -.24 * r); c.lineTo(-.22 * r, -.13 * r); c.lineTo(-.44 * r, -.02 * r); c.stroke(); c.restore();
        if (ag > 0) { const u = (t * .7) % 1; H.drop(c, .36 * r, (.55 * eo(u)) * r, .2 * r * ag, 1 - .5 * u); }
      }],
      b: { hideL: true, browL: 'worried', browR: 'worried', browK: 1.6 }, stars: ag,
      mood: { mouth: 'gaspP', mouthK: .95 + .12 * sob, brow: 'worried', lid: 0, look: [-.2, -.7], anger: 0, wide: .3, jit: [1.5 * sin(t * 60), 0] } };
  }
  function sumoExtras(c, t, ring, A, B) {
    const L = t - SO, r = rad('AR'), inS = eo(seg(L, 17.8, 17.6 + SUMO.blend + .2)), ux = B[0] - A[0], uy = B[1] - A[1], Dd = Math.hypot(ux, uy) || 1, u = [ux / Dd, uy / Dd];
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; let v = [-u[1], u[0]]; if (v[0] * (ring.cx - mx) + v[1] * (ring.cy - my) < 0) v = [-v[0], -v[1]];
    const push = ST.track(S0.push, L), dp = (ST.track(S0.push, L + .05) - push) / .05, shove = cl(Math.abs(dp) * 30);
    for (const [X, d, sd] of [[A, u, 1], [B, [-u[0], -u[1]], 7]]) {
      const n = [(X[0] - ring.cx), (X[1] - ring.cy)], nl = Math.hypot(...n); n[0] /= nl; n[1] /= nl;
      for (const fs of [-.25, .2]) { const fx = X[0] + n[0] * 1.12 * r - d[0] * (.25 + fs) * r, fy = X[1] + n[1] * 1.12 * r - d[1] * (.25 + fs) * r;
        H.sparks(c, fx, fy, -d[0], -d[1], -n[0], -n[1], t + sd + fs, (.45 + .55 * shove) * inS, sd + fs * 10);
        for (let i = 0; i < 2; i++) H.dust(c, fx, fy, (t * 1.4 + i * .5 + sd * .13 + fs) % 1, .5 + .3 * shove, -d[0]); }
    }
    const q = S0.quiver(L) * 400;
    for (const [X, d, lat, hl] of [[A, u, [.82, -.8], [.93, -.93]], [B, [-u[0], -u[1]], [.7, -.68], [.84, -.84]]]) for (let k = 0; k < 2; k++) {
      const ax = X[0] + d[0] * .5 * r + v[0] * lat[k] * r, ay = X[1] + d[1] * .5 * r + v[1] * lat[k] * r;
      const O = [X[0] + d[0] * Dd, X[1] + d[1] * Dd], tx = O[0] - d[0] * .08 * r + v[0] * hl[k] * r, ty = O[1] - d[1] * .08 * r + v[1] * hl[k] * r;
      FUF.glove(c, ax, ay, lerp(ax + d[0] * .3 * r, tx, inS) + q, lerp(ay + d[1] * .3 * r, ty, inS), .3 * r, Math.atan2(d[1], d[0]) + PI / 2 + (k ? .25 : -.25), 'open', { bend: (k ? 1 : -1) * 6 });
    }
  }

  // ================= HANG + cocoa (test1 insert, L = t − HO) =================
  const SH = { sip1: [30.0, 31.3], shrug: [31.9, 33.75], talk: [32.25, 33.3], sip2: [34.0, 34.95] };
  function hangLook(id, t, st, ring) {
    const L = t - HO;
    if (id === 'CH') {
      const sip = Math.max(sin(PI * seg(L, ...SH.sip1)), sin(PI * seg(L, ...SH.sip2))), shrug = eio(seg(L, SH.shrug[0], SH.shrug[0] + .35)) * (1 - eio(seg(L, SH.shrug[1] - .35, SH.shrug[1])));
      const TALK = [[0, 'ohP', .65], [.17, 'flatP', 1], [.27, 'gaspP', .45], [.42, 'smileT', 1], [.55, 'gaspP', .6], [.7, 'pressP', 1], [.8, 'gaspP', .4], [.93, 'flatP', 1]];
      const tu = seg(L, ...SH.talk), talking = L > SH.talk[0] && L < SH.talk[1], sy = TALK.filter(k => k[0] <= tu).pop();
      const mouth = talking ? sy[1] : sip > .3 ? 'pressP' : shrug > .3 ? 'smileT' : 'flatP';
      return { rot: wallRot(st, ring) + .1 * shrug * sin(PI * seg(L, SH.shrug[0], SH.shrug[1])), under: [H.legs(t, { spread: .4 })], sq: .05 * shrug, sa: wallRot(st, ring),
        mood: { mouth, mouthK: talking ? sy[2] : 1, brow: shrug > .2 ? 'up' : 'flat', browK: 1 + .5 * shrug, lid: sip > .3 ? .55 : shrug > .2 ? .1 : .42 + .08 * sin(t), look: shrug > .2 ? [0, .15] : sip > .3 ? [.3, .2] : [-.7, .4], mouthY: -.03 * shrug },
        sip, shrug, mug: 1, lv: 1 - .32 * seg(L, SH.sip1[0] + .25, SH.sip1[1] - .2) - .3 * seg(L, SH.sip2[0] + .2, SH.sip2[1] - .2) };
    }
    if (L < H0.T_IN) return { rot: wallRot(st, ring), mood: { mouth: 'ohP', brow: 'worried', wide: .5, look: [-.3, .8], lid: 0 } };
    if (L < H0.T_GRAB) return { rot: 0, under: [H.legs(t, { kick: 1 })], props: [H.flailArms(t)], noFlail: true, mood: { mouth: 'gaspP', brow: 'up', wide: 1, look: [0, -1], lid: 0, fear: .5 } };
    if (L < H0.T_LET) { const slipping = L > H0.T_SLIP0, tr = slipping ? 2.6 : 1.4, look = slipping ? [.15, -1] : [.95, .05];
      return { rot: .025 * sin(t * 47) * tr, under: [H.legs(t, { kick: 1 })], props: [H.shine(look, 1.2)], noFlail: true,
        mood: { mouth: 'wavyP', mouthK: .8, brow: 'worried', browK: 1.5, wide: .35, eye: 1.2, look, lid: 0, fear: slipping ? .6 : .3, jit: [1.2 * tr * sin(t * 70), .8 * tr * cos(t * 63)] } }; }
    return { rot: 0, under: [H.legs(t, { kick: 1 })], mood: { mouth: 'yellT', brow: 'worried', wide: 1, look: [0, -1], lid: 0, fear: .7 } };
  }
  function nlHands(c, t, st, ring) {
    const L = t - HO, r = rad('NL') * st[2], a = H0.edgeA(ring), pr = ring.R + ring.wall / 2, slips = H0.SLIPS, tg = [-sin(a), cos(a)], rd = [cos(a), sin(a)];
    const hands = [-1, 1].map(s => { const px = ring.cx + rd[0] * (pr + s * 10), py = ring.cy + rd[1] * (pr + s * 10); return { s, hx: px + tg[0] * 4, hy: py + tg[1] * 4 + 5 }; });
    c.save(); c.lineCap = 'round';
    for (const { s, hx, hy } of hands) { const sh = [st[0] + s * .62 * r, st[1] - .55 * r];
      c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(...sh); c.quadraticCurveTo((sh[0] + hx) / 2 + s * 6, (sh[1] + hy) / 2, hx, hy); c.stroke(); c.strokeStyle = '#F2EBDD'; c.lineWidth = .13 * r; c.stroke();
      c.fillStyle = '#F2EBDD'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(hx, hy, .19 * r, .16 * r, a, 0, TAU); c.fill(); c.stroke(); }
    ARA.post(c, ring, a, t);
    for (const { s, hx, hy } of hands) for (let f = 0; f < 3; f++) { const along = (f - 1) * .1 * r * s;
      const si = s < 0 ? [0, 2, null][f] : [1, 3, null][f], ts = si != null ? slips[si] : null, u = ts != null ? seg(L, ts, ts + .25) : 0;
      const fx = hx + rd[0] * along - tg[0] * .2 * r, fy = hy + rd[1] * along - tg[1] * .2 * r - 4 + u * .35 * r; c.globalAlpha = 1 - .85 * u;
      c.fillStyle = '#F2EBDD'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(fx, fy, .06 * r, .1 * r, a + PI / 2, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1; }
    c.restore();
  }
  // Switzerland's arms + the mug (in the ball's frame): idle at the side; sip — at the mouth; shrug — on the right palm
  function chArms(c, t, st, add) {
    const r = rad('CH') * st[2], sip = add.sip || 0, sh = add.shrug || 0, lv = add.lv ?? 1;
    c.save(); c.translate(st[0], st[1]); c.rotate(add.rot ?? 0);
    let mx = lerp(1.02 * r, .46 * r, sip), my = lerp(.2 * r, .4 * r, sip), ma = lerp(0, -.7, sip);
    mx = lerp(mx, 1.32 * r, sh); my = lerp(my, -.62 * r, sh); ma = lerp(ma, .05 * sin(t * 3), sh);
    const s = .78 * r;
    if (sh > .02) { c.save(); c.scale(-1, 1); FUF.glove(c, .78 * r, .05 * r, lerp(.95, 1.3, sh) * r, lerp(.35, -.28, sh) * r, .3 * r, lerp(.6, -.1, sh), sh > .4 ? 'palmUp' : 'open'); c.restore(); }
    if (sh > .4) { FUF.glove(c, .78 * r, .05 * r, mx - .02 * r, my + s * .44, .3 * r, -.1, 'palmUp'); H.mug(c, mx, my, s, ma, lv, t); }
    else { H.mug(c, mx, my, s, ma, lv, t, add.steam ?? 1); FUF.glove(c, .78 * r, .2 * r, mx + s * .5 * cos(ma), my + s * .5 * sin(ma) + .05 * r, .3 * r, .5 + ma, 'fist'); }
    c.restore();
  }

  // ================= SWISS «neutrality» =================
  const SWS = { sip1: [194.9, 196.1], sip2: [197.6, 201.6] };
  function swissLook(id, t, st, ring) {
    const S = SWISS;
    if (id === 'CH') {
      const sip = Math.max(sin(PI * seg(t, ...SWS.sip1)), seg(t, 197.6, 197.9) * (1 - seg(t, 201.3, 201.6)));
      const lv = 1 - .25 * seg(t, 195.1, 196.0) - .35 * seg(t, 197.9, 201.2), falling = t > S.T_EXIT;
      const hit = t > S.T_HIT && t < S.T_HIT + .35 ? 1 - seg(t, S.T_HIT, S.T_HIT + .35) : 0;
      return { rot: falling ? .05 * sin(t * 2) : wallRot(st, ring) + .15 * hit, under: [H.legs(t, falling ? { kick: 1 } : { spread: .4 })], noFlail: true, sip, lv, mug: 1, steam: falling ? .6 : 1,
        mood: { mouth: sip > .3 ? 'pressP' : 'flatP', brow: 'flat', lid: sip > .3 ? .6 : .45, look: falling ? [.2, -.3] : [.3, .2], wide: .25 * hit, jit: [4 * hit * sin(t * 90), 0] } };
    }
    const other = id === 'DE' ? 'PL' : 'DE', dir = id === 'DE' ? -1 : 1, lk = toward(st, other, t);
    if (t < S.T_BAM) { const k = eo(seg(t, S.t0, S.t0 + .6)), shove = .5 + .5 * sin(t * 7 + dir);
      return { rot: wallRot(st, ring) - dir * .22 * k, under: [H.legs(t, { spread: .5, slide: dir * .5 * k })], props: [H.sweat(t + (dir > 0 ? .4 : 0), -dir, 2), pushArms(-dir, shove)], sq: .05 * shove * k, sa: Math.atan2(lk[1], lk[0]),
        mood: { mouth: 'clenchP', brow: 'angry', anger: .55 * k, lid: 0, look: lk } }; }
    if (t < 197.6) return { rot: wallRot(st, ring) - dir * .3, under: [H.legs(t, { spread: .7 })], mood: { mouth: id === 'PL' ? 'yellT' : 'gaspP', brow: id === 'PL' ? 'angry' : 'up', anger: id === 'PL' ? .7 : 0, wide: id === 'DE' ? 1 : 0, lid: 0, look: id === 'DE' ? [1, .3] : lk } };
    const g = ringAt(t).gaps[0], gp = C.polar(ring, g.a, ring.R), lg = [cl((gp[0] - st[0]) / 150, -1, 1), cl((gp[1] - st[1]) / 150, -1, 1)];
    if (t < 200.2) return { rot: wallRot(st, ring), under: [H.legs(t, { spread: .45 })], mood: { mouth: 'gaspP', brow: 'up', wide: 1, fear: .4, lid: 0, look: lg, jit: [2 * sin(t * 80), 0] } };
    // blame: they glare at each other, pointing
    return { rot: wallRot(st, ring) - dir * .1, under: [H.legs(t, { spread: .45 })], props: [(c, r) => FUF.glove(c, -dir * .78 * r, -.05 * r, -dir * 1.25 * r, (-.15 + .05 * sin(t * 9)) * r, .28 * r, dir > 0 ? PI : 0, 'open')],
      mood: { mouth: t < 203 ? 'yellT' : 'clenchP', mouthK: .8 + .2 * sin(t * 11), brow: 'angry', anger: .45, lid: 0, look: lk } };
  }

  // ================= QUEUE =================
  function queueLook(id, t, st, ring) {
    const p = QUEUE.P[id], out = t > p.out - .05, base = { under: [H.legs(t, out ? { kick: 1 } : { spread: .3 })], noFlail: true };
    const look = id === 'GB' ? [.9, .3] : [.95, .1];
    if (out) return { ...base, rot: (t - p.out) * .6 * (id === 'CA' ? -1 : 1) + .35, mood: { mouth: id === 'AU' ? 'wheeP' : 'smileT', brow: 'up', lid: .3, look: [0, -.6] } };
    if (id === 'GB') { const tip = seg(t, 321.8, 322.2) * (1 - seg(t, 322.9, 323.3));
      return { ...base, rot: wallRot(st, ring) + .12 * tip, hideHat: tip > 0,
        props: tip > 0 ? [(c, r) => { FUF.glove(c, -.8 * r, -.1 * r, -.82 * r, (-.6 - .35 * tip) * r, .28 * r, -.3, 'fist'); c.save(); c.translate(-.8 * r, (-.05 - .3 * tip) * r); c.rotate(-.35 * tip); CLIB.U.bowler(t)(c, r * .85); c.restore(); }] : [],
        mood: { mouth: 'smileT', brow: 'up', lid: .35, look: t > 321.6 && t < 323.3 ? [-.9, .2] : look } }; }
    return { ...base, rot: wallRot(st, ring), mood: { mouth: id === 'CA' ? (t > 322.2 && t < 323.4 ? 'ohP' : 'hmP') : 'smileT', brow: 'up', lid: .3, look } };
  }

  // ================= PRAY =================
  function prayAdd(id, t, st, ring) {
    if (id === 'VA') return { rot: wallRot(st, ring), props: [K.prayHands], mood: { mouth: 'ohP', mouthK: .7 + .2 * sin(t * 7), brow: 'worried', look: [0, -1], lid: .15, wide: .2 } };
    const chew = sin(t * 9), va = bs('VA', t), sd = va && va[0] > st[0] ? 1 : -1;
    return { rot: wallRot(st, ring), hideHat: true, mood: { mouth: 'biteT', mouthK: .8 + .2 * chew, brow: 'worried', wide: .7, look: [.9 * sd, .1], lid: 0, jit: [2.5 * sin(t * 80), 1.5 * cos(t * 70)], fear: .45 },
      over: [CLIB.U.sombrero(t, .62, { dx: 0, dy: .64 + .025 * chew, rot: PI, sy: 1 }), (c, r) => { c.fillStyle = '#1A0E30'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((-.09 + i * .09) * r, (.43 + .025 * chew) * r, .045 * r, 0, PI); c.fill(); } FUF.glove(c, -.85 * r, .2 * r, -.95 * r, .52 * r, .3 * r, -.5, 'fist'); FUF.glove(c, .85 * r, .2 * r, .95 * r, .52 * r, .3 * r, .5, 'fist'); }, H.sweat(t, -1, 2)] };
  }

  // ================= FINAL + VICTORY =================
  const inWin = (t, a, b) => t >= a && t < b;
  // fix2 final, three beats: 1) shove + cling (B1 / EDGE)  2) prayer + beam (B2)  3) run-up, slow-motion leap over the squashed Vatican
  function finalLook(id, t, st, ring) {
    const shove = inWin(t, 502.7, F.EDGE[1]);
    if (id === 'JP') {
      const lk = toward(st, 'VA', t, 90), dir = lk[0] >= 0 ? 1 : -1;
      if (t >= F.T_OUT) return { rot: 0, under: [H.legs(t, { kick: 1 })], props: [H.flailArms(t)], noFlail: true, mood: { mouth: 'yellT', brow: 'worried', wide: 1, fear: .7, lid: 0, look: [0, -1] } };
      if (t >= F.T_LEAP) { const late = t > F.T_LEAP + 1.1; return { rot: 0, under: [H.legs(t, { spread: .9 })], props: late ? [H.flailArms(t)] : [], noFlail: true, mood: late ? { mouth: 'gaspP', brow: 'up', wide: 1, lid: 0, look: [.3, 1] } : { mouth: 'yellT', brow: 'angry', anger: .8, lid: 0, look: [-1, .6] } }; }
      if (t >= F.T_RUN) return { rot: wallRot(st, ring) + .3, under: [H.legs(t * 2.4, { kick: 1 })], noFlail: true, mood: { mouth: 'yellT', brow: 'angry', anger: .9, lid: 0, look: [-1, .2] } };
      if (inWin(t, 512.6, F.T_RUN)) return { rot: wallRot(st, ring), under: [H.legs(t, { spread: .6 })], props: [H.sweat(t, 1, 2)], mood: { mouth: 'clenchP', brow: 'angry', browK: 1.3, anger: 1, lid: 0, look: lk } };
      if (shove) return { rot: wallRot(st, ring) + dir * .3, under: [H.legs(t, { spread: .5, slide: -dir * .7 })], props: [pushArms(dir)], sq: .06, sa: Math.atan2(lk[1], lk[0]), mood: { mouth: 'clenchP', brow: 'angry', anger: .7, lid: 0, look: lk } };
      if (inWin(t, 500.2, 501.8)) return { rot: wallRot(st, ring), under: [H.legs(t, { spread: .5 })], props: [K.armsUp(t)], mood: { mouth: 'smugP', brow: 'sly', lid: .2, look: lk } };
      if (inWin(t, F.B2[0], 512.6)) return { rot: wallRot(st, ring), under: [H.legs(t, { spread: .4 })], mood: { mouth: 'clenchP', brow: 'angry', anger: .5, lid: 0, look: lk } };
      return { rot: wallRot(st, ring), under: [H.legs(t, { spread: .45 })], mood: { mouth: 'smugP', brow: 'sly', lid: .25, look: lk } };
    }
    // VA
    const lk = toward(st, 'JP', t, 90), dir = lk[0] >= 0 ? 1 : -1, wr = wallRot(st, ring);
    if (t >= T_WIN) { const crown = [K.crownFn(t)], dance = inWin(t, 529.2, 531.6) ? .25 * sin((t - 529.2) * PI * 2) : 0;
      return { rot: wr + dance, over: crown, props: [K.armsUp(t)], under: [H.legs(t, { spread: .45 })], mood: { mouth: 'laughP', brow: 'up', lid: 0, look: [0, -.2], wide: .3 } }; }
    if (t >= F.T_EXIT) return { rot: wr, props: [K.prayHands], mood: { mouth: 'ohP', brow: 'up', lid: 0, look: [sin(t * 2.5), -.3], wide: .6 } };
    // squashed flat under the leap, eyes shut, still praying
    if (inWin(t, F.T_LEAP - .25, F.T_EXIT)) { const k = eo(seg(t, F.T_LEAP - .25, F.T_LEAP + .1)); return { rot: wr, sy: 1 - .38 * k, sx: 1 + .2 * k, props: [K.prayHands], mood: { mouth: 'ohP', mouthK: .5, brow: 'worried', lid: .9, look: [0, -1] } }; }
    // clinging to the edge: both gloves grip the gap post behind it
    if (inWin(t, F.EDGE[0], F.EDGE[1])) return { rot: wr + .14 * sin(t * 9), under: [H.legs(t, { kick: 1 })], noFlail: true,
      props: [(c, r) => { for (const s of [-1, 1]) FUF.glove(c, .7 * r, s * .3 * r, (1.25 + .05 * sin(t * 23 + s)) * r, (s * .22 - .35) * r, .32 * r, -.4, 'fist'); }],
      mood: { mouth: 'wavyP', brow: 'worried', browK: 1.4, fear: .7, lid: 0, wide: .5, look: [1, -.3], jit: [1.5 * sin(t * 70), 0] } };
    if (inWin(t, 502.7, F.EDGE[0])) return { rot: wr, under: [H.legs(t, { spread: .7 })], props: [H.flailArms(t)], noFlail: true, mood: { mouth: 'gaspP', brow: 'up', wide: 1, fear: .6, lid: 0, look: lk } };
    // the prayer (and through the run-up): eyes closed, calm — «under protection»
    if (t >= F.B2[0] + .3) return { rot: wr, props: [K.prayHands], mood: { mouth: 'ohP', mouthK: .6 + .2 * sin(t * 7), brow: 'flat', look: [0, -1], lid: .85, wide: 0 } };
    return { rot: wr, props: [K.prayHands], mood: { mouth: 'ohP', mouthK: .7 + .2 * sin(t * 7), brow: 'worried', look: [0, -1], lid: .15, wide: .2 } };
  }
  function stagedAdd(id, t, st, ring) {
    if (t >= SUMO.t0 && t < SUMO.t1 && SUMO.balls.includes(id)) return sumoAdd(id, t, st, ring);
    if (t >= HANG.t0 && t < HANG.t1 && HANG.balls.includes(id)) return hangLook(id, t, st, ring);
    if (t >= SWISS.t0 && t < SWISS.t1 && SWISS.balls.includes(id)) return swissLook(id, t, st, ring);
    if (t >= QUEUE.t0 && t < QUEUE.t1 && QUEUE.balls.includes(id)) return queueLook(id, t, st, ring);
    if (t >= PRAY.t0 && t < PRAY.t1 && PRAY.balls.includes(id)) return prayAdd(id, t, st, ring);
    if (t >= F.t0 && F.balls.includes(id)) return finalLook(id, t, st, ring);
    return {};
  }

  // ================= round mechanics on screen =================
  // fix2: retractable spikes — hidden: a dark slot in the floor (safe); blinking red .8 s before they shoot out; up: steel spikes with a glow
  function drawSpikes(c, ring, t) {
    const sp = ring.spikes; if (!sp || sp.on < .01) return;
    sp.segs.forEach(([a0, a1], si) => { const up = sp.up[si], bl = sp.blink[si], n = Math.max(2, Math.round((a1 - a0) / (7 * D)));
      const flash = bl > 0 ? .5 + .5 * Math.sign(sin(t * PI * 2 * 5)) : 0;
      // the slot
      c.save(); c.globalAlpha *= sp.on; c.lineCap = 'round'; c.strokeStyle = '#0A0618'; c.lineWidth = 12; c.beginPath(); c.arc(ring.cx, ring.cy, ring.R - 6, a0, a1); c.stroke();
      c.strokeStyle = bl > 0 ? `rgba(255,${flash ? 40 : 120},${flash ? 60 : 150},1)` : up > 0 ? '#FF3C7A' : 'rgba(255,60,122,.55)'; c.lineWidth = bl > 0 ? 7 : 4; c.beginPath(); c.arc(ring.cx, ring.cy, ring.R - 1, a0, a1); c.stroke();
      if (bl > 0 && flash) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,40,70,.55)'; c.lineWidth = 26; c.beginPath(); c.arc(ring.cx, ring.cy, ring.R - 10, a0, a1); c.stroke(); }
      c.restore();
      if (up <= .01) return;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, base = 13 * D * .55;
        const h = sp.h * sp.on * (up < 1 ? ease.back ? Math.min(1.12, ease.back(up)) : up : 1), Rb = ring.R - 2, tip = [ring.cx + cos(a) * (Rb - h), ring.cy + sin(a) * (Rb - h)], b1 = [ring.cx + cos(a - base / 2) * Rb, ring.cy + sin(a - base / 2) * Rb], b2 = [ring.cx + cos(a + base / 2) * Rb, ring.cy + sin(a + base / 2) * Rb];
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,60,120,${.3 * up})`; c.beginPath(); c.arc(...tip, 16, 0, TAU); c.fill(); c.restore();
        c.beginPath(); c.moveTo(...b1); c.lineTo(...tip); c.lineTo(...b2); c.closePath();
        c.fillStyle = grad(c, b1[0], b1[1], b2[0], b2[1], [[0, '#8A90A8'], [.5, '#F4F6FF'], [1, '#5A6078']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
    });
  }
  function drawTiles(c, ring, t) {
    const T = cfg.ring.tiles, w = (T.a1 - T.a0) / T.n, th = 26, fallAt = Object.fromEntries(T.fall || []), crackAt = Object.fromEntries(T.crack || []);
    for (let i = 0; i < T.n; i++) {
      const s = T.a0 + w * i + .6, e = T.a0 + w * (i + 1) - .6, tf = fallAt[i], f = tf != null ? cl((t - tf) / 1.1) : null, appear = eo(seg(t, T.t0 + i * .07, T.t0 + i * .07 + .35));
      if (f != null && f >= 1) continue;
      const mid = (s + e) / 2 * D, cracked = crackAt[i] != null && t >= crackAt[i];
      c.save(); let ox = 0, oy = 0, rot = 0;
      if (f != null) { oy = 380 * f * f; ox = cos(mid) * 40 * f; rot = (i % 2 ? 1 : -1) * 1.2 * f; c.globalAlpha = 1 - .7 * f; }
      else if (cracked) { ox = 1.6 * sin(t * 47 + i); oy = 1.2 * cos(t * 39 + i); }
      c.globalAlpha *= appear;
      const px = ring.cx + cos(mid) * (ring.R + 10), py = ring.cy + sin(mid) * (ring.R + 10); c.translate(px + ox, py + oy); c.rotate(rot); c.translate(-px, -py);
      c.beginPath(); c.arc(ring.cx, ring.cy, ring.R + th - 4, s * D, e * D); c.arc(ring.cx, ring.cy, ring.R - 4, e * D, s * D, true); c.closePath();
      c.fillStyle = grad(c, ring.cx, ring.cy + ring.R - 20, ring.cx, ring.cy + ring.R + 30, [[0, '#3A4478'], [1, '#141A3A']]); c.fill(); c.strokeStyle = cracked ? '#FFB060' : '#FF8A1E'; c.lineWidth = 4; c.stroke();
      if (cracked) { c.strokeStyle = '#FFE0A0'; c.lineWidth = 3; c.beginPath(); const r1 = ring.R + 2, r2 = ring.R + th - 6;
        c.moveTo(ring.cx + cos(mid - .02) * r1, ring.cy + sin(mid - .02) * r1); c.lineTo(ring.cx + cos(mid + .01) * (r1 + 9), ring.cy + sin(mid + .01) * (r1 + 9)); c.lineTo(ring.cx + cos(mid - .015) * (r1 + 15), ring.cy + sin(mid - .015) * (r1 + 15)); c.lineTo(ring.cx + cos(mid + .02) * r2, ring.cy + sin(mid + .02) * r2); c.stroke(); }
      c.restore();
    }
  }
  // popped on a spike: deflates flat («PSSHH!»), then its ghost rises waving
  function drawPop(c, id, t, e) {
    const u = t - e.t; if (u < 0 || u > 3.3) return;
    const ring = ringAt(e.t), x = e.x, y = e.y, rot = Math.atan2(y - ring.cy, x - ring.cx) - PI / 2;
    if (u < 1.7) { c.save(); c.globalAlpha *= 1 - seg(u, 1.2, 1.7); K.deflated(c, t, id, x, y, eo(cl(u / .9)) * .95, rot); c.restore(); }
    if (u < 1.5) { c.save(); c.globalAlpha *= 1 - seg(u, 1.0, 1.5); const nx = (x - ring.cx) / Math.hypot(x - ring.cx, y - ring.cy), ny = (y - ring.cy) / Math.hypot(x - ring.cx, y - ring.cy), dl = 120 + 40 * Math.abs(nx);   // label outside the wall, away from every face
      K.puff(c, x - 26, y - 58, 56 * (.6 + .4 * eo(cl(u / .3))), t, 'PSSHH!', [x + nx * dl, y + ny * dl]); c.restore(); }
    if (u > .5) { const v = seg(u, .5, 3.3); c.save(); c.globalAlpha *= sin(PI * Math.min(1, v * 1.4)) ** .5 * (1 - seg(v, .8, 1)); K.ghost(c, t, id, x + 24 * sin(u * 2.2), y - 40 - 300 * eo(v), .9); c.restore(); }
  }
  // a hat (the outfit's «over» layer) left behind on a physics exit: pops up off the head, then flutters down like a leaf and fades
  function drawHatFly(c, e, t) {
    const u = t - e.t; if (u < 0 || u > 2.3) return; const fit = CLIB.outfit(e.id, e.t); if (!fit.over || !fit.over.length) return;
    const s0 = bs(e.id, e.t); if (!s0) return; const ring = ringAt(e.t), side = (s0[0] >= ring.cx ? 1 : -1), r = rad(e.id) * s0[2];
    const up = eo(cl(u / .35)), down = Math.max(0, u - .35);
    const x = s0[0] + side * 34 * u + 22 * sin(u * 5.5), y = s0[1] - 80 * up + 95 * down, rot = side * (.5 * up + .35 * sin(u * 4.5) + .25 * down);
    c.save(); c.globalAlpha *= 1 - seg(u, 1.7, 2.3); c.translate(x, y); c.rotate(rot); const sc = 1 - .15 * seg(u, .3, 2.3); c.scale(sc, sc);
    for (const f of fit.over) f(c, r); c.restore();
  }
  // the 31 ghosts of the victory (fix2: brief, 526–531.8, close around the Vatican): rise from below to three arcs above it and clap
  function drawGhosts(c, t) {
    if (t < 526 || t > 532) return; const ids = ORDER.filter(id => id !== 'VA'), v = bs('VA', Math.min(t, 531.0)) || [780, 720];
    ids.forEach((id, i) => { const row = i % 3, k = Math.floor(i / 3), n = row === 0 ? 11 : 10, a = (198 + (k + .5) * 144 / n) * D, R = 165 + 62 * row,
      tx = v[0] + cos(a) * R, ty = v[1] + sin(a) * R * .9 + 10, t0 = 526.0 + (k % 5) * .1 + row * .12;
      const u = eo(seg(t, t0, t0 + 1.1)); if (u <= 0) return; const x = lerp(v[0] + (i - 15) * 12, tx, u), y = lerp(v[1] + 260, ty, u) + 5 * sin(t * 2.2 + i), clap = Math.abs(sin(t * 7 + i));
      c.save(); c.globalAlpha *= .9 * u * (1 - seg(t, 531.2, 531.9)); const s = .42;
      c.translate(x, y); const m = c.getTransform(); c.translate(-x, -y);   // ghost face behind the board: not reported (as in drawBall)
      const under = window.TL && (m.e / KS + .58 * 44 * s * Math.hypot(m.a, m.b) / KS > 1536), tb = under && TL.ball; if (under) TL.ball = (cc, q) => tb(cc, { ...q, face: false });
      try { K.ball(c, t, id, x, y, { s, m: { mouth: 'laughP', brow: 'up', lid: .2, look: [cl((v[0] - x) / 150, -1, 1), .5] }, b: { pale: 1 },
        props: [(c2, r) => { for (const sd of [-1, 1]) FUF.glove(c2, sd * .78 * r, .05 * r, sd * (.16 + .3 * clap) * r, .55 * r, .26 * r, sd * .3, 'open'); }] }); } finally { if (under) TL.ball = tb; }
      c.restore(); });
  }

  // ================= the frame =================
  let LAYER = null, SMALL = null;
  const layerFor = c => { const cv = c.canvas; if (!LAYER) LAYER = document.createElement('canvas'); if (LAYER.width !== cv.width || LAYER.height !== cv.height) { LAYER.width = cv.width; LAYER.height = cv.height; } const l = LAYER.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, LAYER.width, LAYER.height); l.setTransform(c.getTransform()); return l; };
  const STAGEWIN = () => [[SUMO.t0, 26.3 + SO, ['AR', 'BR']], [HANG.t0, 35.6 + HO, ['NL', 'CH']], [SWISS.t0, 205.0, ['CH', 'DE', 'PL']], [QUEUE.t0, 328.8, ['GB', 'CA', 'AU']], [PRAY.t0, 409.6, ['VA', 'MX']]];
  function spotlight(t) {
    for (const [a, b, ids] of STAGEWIN()) if (t > a && t < b + .4) { const k = eo(seg(t, a, a + .6)) * (1 - seg(t, b, b + .4)); const live = ids.filter(id => { const s = bs(id, t); return s && s[6] !== 2; }); if (!live.length) return null;
      let x = 0, y = 0; live.forEach(id => { const s = bs(id, t); x += s[0] / live.length; y += s[1] / live.length; }); return { ids, k, at: { x, y } }; }
    return null;
  }
  // balls drawn in the ring layer although the physics marks them «out» (state 2): hanging NL, BR flying off in the sumo, the queue at the mouth, JP leaping
  const inRingOverride = (id, t) => (id === 'NL' && t >= HANG.t0 && t < HANG.exitAt.NL) || (id === 'BR' && t >= SUMO.t0 && t < SUMO.exitAt.BR + .1) || (id === 'JP' && t >= F.T_LEAP && t < F.T_EXIT + .2);
  let KS = 1;
  function draw(c, t, k) {   // k = output width / 1920
    KS = k; const ring = ringAt(t), cm = cam(t), W = 1920, Hh = 1080;
    c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    ARA.background(c, t, W, Hh, (cm.x - 790) * cm.z, (cm.y - 492) * cm.z);
    c.setTransform(k * cm.z, 0, 0, k * cm.z, k * (768 - cm.x * cm.z + cm.sx), k * (540 - cm.y * cm.z + cm.sy));
    if (window.TL) TL.cam(cm.z);
    let fl = 0; for (const e of EXITS) { if (e.how === 'spike') continue; const te = e.how === 'staged' ? e.t + 2.2 : e.t + cfg.fall.T, u = t - te; if (u > -.1 && u < .5) fl = Math.max(fl, 1 - Math.abs(u - .1) / .4); }
    ARA.abyss(c, t, ring.cx, 990, fl);
    const live = P.ids.map(id => ({ id, st: bs(id, t) })).filter(o => o.st);
    // falling balls behind the ring (small first); popped ones are drawn as deflate + ghost
    for (const o of live.filter(o => o.st[6] === 2 && HOW[o.id] !== 'spike' && !inRingOverride(o.id, t)).sort((a, b) => a.st[2] - b.st[2])) {
      const add = stagedAdd(o.id, t, o.st, ring); drawBall(c, o.id, t, o.st, Object.assign(add, { alpha: cl(o.st[2] / .3) }, HOW[o.id] === 'physics' && t > OUT[o.id] + .05 ? { hideHat: true } : {}));
      if (o.id === 'BR' && add.stars) H.painStars(c, o.st[0], o.st[1], rad('BR') * o.st[2], t, add.stars);
      if (o.id === 'CH' && add.mug) chArms(c, t, o.st, add);
    }
    // the ring: semi-final — the lower half is tiles
    const sfTiles = cfg.ring.tiles && t >= cfg.ring.tiles.t0 && t < cfg.ring.tiles.t1;
    if (sfTiles) { ARA.ring(c, { ...ring, gaps: [{ a: PI / 2, half: PI / 2 * seg(t, cfg.ring.tiles.t0, cfg.ring.tiles.t0 + .4) + .001 }] }, t, { noGapFx: true }); drawTiles(c, ring, t); }
    else ARA.ring(c, ring, t);
    if (t > 492.9 && t < 493.6) { const u = seg(t, 492.9, 493.6); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,230,120,${.8 * (1 - u)})`; c.lineWidth = 30 * (1 - u) + 4; c.beginPath(); c.arc(ring.cx, ring.cy, ring.R + 10, 0, TAU); c.stroke(); c.restore(); }
    drawSpikes(c, ring, t);
    for (const e of EXITS) { const u = t - e.t; if (u < 0 || u > .3 || e.how === 'staged') continue; c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, 160); g.addColorStop(0, `rgba(255,255,255,${.9 * (1 - u / .3)})`); g.addColorStop(.4, `rgba(255,80,80,${.5 * (1 - u / .3)})`); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(e.x, e.y, 160, 0, TAU); c.fill(); c.restore(); }
    // holy beam on the Vatican: the prayer, the edges of the final, the victory
    const vaS = bs('VA', t); if (vaS) { const bk = Math.max(eo(seg(t, 398.9, 399.5)) * (1 - seg(t, 409.2, 409.8)), eo(seg(t, 509.0, 509.6)) * (1 - seg(t, 514.6, 515.2)), eo(seg(t, 516.6, 517.2)) * (1 - seg(t, 520.0, 520.5)),
        eo(seg(t, 522.8, 523.3)));
      if (bk > 0) H.lightBeam(c, vaS[0], vaS[1] - 20, bk, t); }
    // JP run-up: dust puffs kicked up behind it (fix2, beat 3)
    if (t >= F.T_RUN && t < F.T_LEAP + .2) { const s = bs('JP', t), s0 = bs('JP', t - .1); if (s && s0) { const dx = s[0] - s0[0], dy = s[1] - s0[1], dl = Math.hypot(dx, dy) || 1, r = rad('JP');
      const n = [s[0] - ring.cx, s[1] - ring.cy], nl = Math.hypot(...n) || 1, fx = s[0] + n[0] / nl * .9 * r - dx / dl * .5 * r, fy = s[1] + n[1] / nl * .9 * r - dy / dl * .5 * r, k = 1 - seg(t, F.T_LEAP, F.T_LEAP + .2);
      for (let i = 0; i < 4; i++) H.dust(c, fx - dx / dl * i * 14, fy - dy / dl * i * 14, (t * 1.8 + i * .27) % 1, (.7 + .2 * i) * k, -dx / dl); } }
    // JP motion trail in the slow motion
    if (t > T_SLOW[0] && t < F.T_OUT) for (let i = 3; i >= 1; i--) { const s = bs('JP', t - .35 * i); if (s) drawBall(c, 'JP', t, s, { ...finalLook('JP', t, s, ring), alpha: .12 + .05 * (3 - i) }); }
    const spot = spotlight(t), inRing = live.filter(o => o.st[6] !== 2 || inRingOverride(o.id, t)), focus = id => spot && spot.ids.includes(id);
    const others = inRing.filter(o => !focus(o.id)), lay = spot && spot.k > .01 ? layerFor(c) : c;
    for (const o of others) { const add = stagedAdd(o.id, t, o.st, ring); drawBall(lay, o.id, t, o.st, add); if (o.id === 'CH' && add.mug) chArms(lay, t, o.st, add);
      if (o.id === 'CH' && OUT.CH > t && t >= HANG.t1 && t < SWISS.t0) chArms(lay, t, o.st, { sip: 0, shrug: 0, rot: wallRot(o.st, ring), lv: .4 }); }
    if (lay !== c) {
      lay.setTransform(1, 0, 0, 1, 0, 0); lay.globalCompositeOperation = 'source-atop'; lay.fillStyle = `rgba(0,0,0,${(.45 * spot.k).toFixed(3)})`; lay.fillRect(0, 0, LAYER.width, LAYER.height); lay.globalCompositeOperation = 'source-over';
      const sw = Math.round(LAYER.width / 2), shh = Math.round(LAYER.height / 2); if (!SMALL) SMALL = document.createElement('canvas'); if (SMALL.width !== sw || SMALL.height !== shh) { SMALL.width = sw; SMALL.height = shh; }
      const sm = SMALL.getContext('2d'); sm.clearRect(0, 0, sw, shh); sm.imageSmoothingQuality = 'high'; sm.drawImage(LAYER, 0, 0, sw, shh);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.globalAlpha = 1 - spot.k; c.drawImage(LAYER, 0, 0); c.globalAlpha = spot.k; c.drawImage(SMALL, 0, 0, LAYER.width, LAYER.height); c.restore();
      const m = spot.at; c.save(); const g = c.createRadialGradient(m.x, m.y, 120, m.x, m.y, 420); g.addColorStop(0, 'rgba(6,4,24,0)'); g.addColorStop(1, `rgba(6,4,24,${.3 * spot.k})`); c.fillStyle = g; c.fillRect(m.x - 3000, m.y - 3000, 6000, 6000); c.restore(); }
    let sumoA = null, sumoB = null;
    for (const o of inRing.filter(o => focus(o.id))) { const add = stagedAdd(o.id, t, o.st, ring); drawBall(c, o.id, t, o.st, add);
      if (o.id === 'AR') sumoA = o.st; if (o.id === 'BR') sumoB = o.st; if (o.id === 'CH' && add.mug) chArms(c, t, o.st, add); }
    if (sumoA && sumoB && t - SO >= 18.2 - .6 && t - SO < S0.T_CHARGE && t < SUMO.t1) sumoExtras(c, t, ring, sumoA, sumoB);
    if (t >= H0.T_GRAB + HO - .05 && t < HANG.exitAt.NL) { const s = bs('NL', t); if (s) nlHands(c, t, s, ring); }
    // Swiss: the BAM between Germany and Poland, the knock on Switzerland
    for (const [tb, a, b, s] of [[SWISS.T_BAM, 'DE', 'PL', 34], [SWISS.T_HIT, 'DE', 'CH', 24]]) { const u = t - tb; if (u < 0 || u > .45) continue; const p = bs(a, t), q = bs(b, t); if (!p || !q) continue;
      c.save(); c.globalAlpha *= 1 - seg(u, .3, .45); K.bump(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 20, s * (.6 + .4 * eo(cl(u / .12))), t); c.restore(); }
    for (const e of EXITS) if (e.how === 'spike') drawPop(c, e.id, t, e);
    for (const e of EXITS) if (e.how === 'physics') drawHatFly(c, e, t);
    for (const kk of CLASH) { const u = t - kk.t; if (u < -.05 || u > 1.9) continue;
      if (u < .45) { const p = bs(kk.a, t), q = bs(kk.b, t); if (p && q) { c.save(); c.globalAlpha *= 1 - seg(u, .3, .45); K.bump(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 20, 30 * (.6 + .4 * eo(cl(u / .12))), t); c.restore(); } }
      const s = bs(kk.b, t); if (s && u > .12) H.painStars(c, s[0], s[1], rad(kk.b) * s[2], t, 1 - seg(u, 1.5, 1.9)); }
    drawGhosts(c, t);
    // ---- screen space
    c.setTransform(k, 0, 0, k, 0, 0);
    if (t > T_SLOW[0] - .3 && t < T_SLOW[1] + .4) {   // slow motion: desaturated except the two, blue vignette
      const kk = eo(seg(t, T_SLOW[0] - .3, T_SLOW[0] + .2)) * (1 - seg(t, T_SLOW[1], T_SLOW[1] + .4)), M = new DOMMatrix([cm.z, 0, 0, cm.z, 768 - cm.x * cm.z + cm.sx, 540 - cm.y * cm.z + cm.sy]);
      c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${.55 * kk})`; c.beginPath(); c.rect(0, 0, W, Hh);
      for (const [id, R] of [['VA', 34], ['JP', 56]]) { const s = bs(id, t); if (!s) continue; const p = new DOMPoint(s[0], s[1]).matrixTransform(M), rr = R * cm.z; c.moveTo(p.x + rr, p.y); c.arc(p.x, p.y, rr, 0, TAU, true); }
      c.fill('evenodd'); c.restore();
      c.fillStyle = rgrad(c, 768, 540, 400, 1100, [[0, 'rgba(0,0,30,0)'], [1, `rgba(0,10,50,${.55 * kk})`]]); c.fillRect(0, 0, W, Hh);
    }
    if (t > 523 && t < 536) { c.save(); c.globalAlpha = eo(seg(t, 523, 523.5)); K.confetti(c, t, 150); c.restore(); }
    captions(c, t);
    const rimCol = ring.color, out = {}; for (const [id, te] of Object.entries(OUT)) if (t >= te) out[id] = cl((t - te) / .8);
    const lastEx = Math.max(-9, ...EXITS.filter(e => e.t <= t).map(e => e.t));
    K.board(c, k, out, { pop: t - lastEx < .5, rim: hexA(rimCol, .7), glow: t > 4.5 && t < 9 ? .6 + .4 * sin(t * 6) : 0, hl: t >= T_WIN ? ['VA'] : t > 4.5 && t < 9 ? [] : null });
  }
  function cap(c, s, x, y, size, o, t, a, b, fade = .35) {
    if (t < a || t > b) return; const u = seg(t, a, a + .35), v = seg(t, b - fade, b);
    c.save(); c.globalAlpha = 1 - v; c.translate(x, y); const s2 = ease.back ? ease.back(u) * (1 + .025 * sin(t * 5)) : 1; c.scale(s2, s2); ARA.label(c, s, 0, 0, size, o); c.restore();
  }
  function captions(c, t) {
    if (t < 3.05) { const u = seg(t, 2.55, 3.05); c.save(); c.globalAlpha = 1 - u; c.translate(768, 100); const p = (1 + .03 * sin(t * 5)) * (1 - .2 * ease.i(u)); c.scale(p, p);
      ARA.label(c, '32 COUNTRIES. 1 SURVIVOR.', 0, 0, 72, { fill: '#FFFFFF', glow: 'rgba(46,242,224,.45)' }); c.restore(); }
    if (t > 4.5 && t < 9) { const u = seg(t, 4.5, 4.85), v = seg(t, 8.6, 9); c.save(); c.globalAlpha = 1 - v; c.translate(1040, 110); const s = ease.back(u); c.scale(s, s);
      ARA.label(c, 'PICK YOUR COUNTRY!', 0, 0, 72, { fill: '#FFD21A', glow: 'rgba(255,210,30,.45)' });
      c.strokeStyle = '#FFD21A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(300, 46); c.quadraticCurveTo(400, 86, 430, 160); c.stroke(); c.fillStyle = '#FFD21A'; c.beginPath(); c.moveTo(410, 175); c.lineTo(452, 190); c.lineTo(450, 140); c.closePath(); c.fill(); c.restore(); }
    cap(c, 'ROUND 2: 2 GAPS!', 768, 115, 92, { fill: '#FFB040', glow: 'rgba(255,138,30,.55)' }, t, 207.2, 212.2);
    cap(c, 'AFTER YOU!', 768, 102, 70, { fill: '#FFFFFF', glow: 'rgba(255,138,30,.4)' }, t, 321.9, 323.4, .25);
    cap(c, 'ROUND 3: SPIKES!', 768, 115, 92, { fill: '#FF6FA8', glow: 'rgba(255,60,122,.55)' }, t, 332.0, 337.8);
    cap(c, 'SEMI-FINAL:', 768, 101, 72, { fill: '#FFB040', glow: 'rgba(255,138,30,.5)' }, t, 429.0, 434.6);
    cap(c, 'THE FLOOR FALLS!', 768, 181, 86, { fill: '#FFFFFF', glow: 'rgba(255,138,30,.45)' }, t, 429.3, 434.6);
    cap(c, 'FINAL', 768, 112, 92, { fill: '#FFD21A', glow: 'rgba(255,210,30,.55)' }, t, 493.4, 499.4);
    cap(c, 'JAPAN vs VATICAN', 768, 206, 74, { fill: '#FFFFFF', glow: 'rgba(255,210,30,.4)' }, t, 493.8, 499.4);
    cap(c, 'VATICAN WINS!', 768, 124, 110, { fill: '#FFD21A', glow: 'rgba(255,210,30,.55)' }, t, 523.2, 529.4, .5);
  }
  function meta() {
    const stages = [['sumo', SUMO], ['hang', HANG], ['swiss', SWISS], ['queue', QUEUE], ['pray', PRAY], ['final', F]].map(([name, S]) => ({ name, t0: S.t0, t1: Math.min(S.t1, cfg.dur) }));
    const actions = [...stages.map(s => ({ start: s.t0, end: s.t1, name: s.name })), ...EXITS.filter(e => e.how !== 'staged').map(e => ({ start: Math.max(0, e.t - .6), end: e.t + (e.how === 'spike' ? 3.0 : cfg.fall.T), name: `exit ${e.id}` })),
      ...GROUPS.map(g => ({ start: g.t, end: g.t + g.d, name: 'group' })),
      ...NM.map(m => ({ start: m.t0 - .25, end: m.t1 + 1.7, name: `close ${m.id}` })), ...CLASH.map(k => ({ start: k.t, end: k.t + 1.9, name: `clash ${k.a}-${k.b}` })),
      ...PEEK.map(k => ({ start: k.t, end: k.t + 2.1, name: `peek ${k.id}` }))];
    return { end: cfg.dur, exits: EXITS, stages, actions, nearMiss: NM, clashes: CLASH, peeks: PEEK, shots: SHOTS.map(s => ({ t: s.t, d: s.d })) };
  }
  // camera check (tools/arena/camera_check.mjs): the camera, the shot in charge, the on-screen box of the balls still in play
  function camDbg(t) { const c = cam(t); let tag = 'hook'; for (const s of SHOTS) { if (s.t > t) break; tag = s.tag; }
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0; for (const id of P.ids) { const s = bs(id, t); if (!s || s[6] === 2) continue; const r = rad(id) * s[2]; n++; x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r); }
    const X = x => 768 + (x - c.x) * c.z + (c.sx || 0), Y = y => 540 + (y - c.y) * c.z + (c.sy || 0);   // screen 1920×1080 (as in draw)
    return { t, z: c.z, tag, n, h: n ? (y1 - y0) * c.z / 1080 : 0, w: n ? (x1 - x0) * c.z / 1536 : 0, box: n ? [X(x0), Y(y0), X(x1), Y(y1)].map(v => Math.round(v)) : null }; }
  return { setData, draw, cam, camDbg, bs, meta, ORDER, shots: () => SHOTS, groups: () => GROUPS, clashes: () => CLASH, nearMiss: () => NM, peeks: () => PEEK };
})();
window.SCENE = window.LRS;
