// tools/arena/scene_maze.js — long_maze_probe («ЛАБИРИНТ → АРЕНА»): MAZE.draw(c, t, k) draws one frame (k = canvas width / 1920).
// World and rules: maze_model.js (MZM); art: maze_art.js (MZA); heroes' outfits: lib/heroes_wear.js (theme 'heroes').
// Layers: floor → spikes → water → footprints / trails → depth-sorted (hedge rows, doors, balls, loose keys, exit flags) → effects → UI (counter, minimap, titles).
window.MAZE = (() => {
  const M = MZM, A = MZA, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, hash = FRA.hash;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a)), eio = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
  const R = M.R, IX = Object.fromEntries(M.IDS.map((id, i) => [id, i]));
  const EV = M.SIM.EV, evT = (type, who, extra = () => true) => (EV.find(e => e.type === type && (!who || e.who === who) && extra(e)) || {}).t;
  // ---------------- key times (from the simulation, never hand-typed)
  const T = { ruPick: evT('pick', 'RU'), usHit: evT('hit', 'US'), brPick: evT('pick', 'BR'), egPick: evT('pick', 'EG'), egDoor: evT('door', 'EG'), egExit: evT('exit', 'EG'),
    ngDeath: evT('death', 'NG'), arHit: evT('hit', 'AR'), arPick: evT('pick', 'AR') };
  T.WIDE = 34.6; T.END = 45.0;
  // ---------------- camera (step moves 0.3–0.5 s between holds; z = 1 is the whole map)
  const smooth = (id, t, w = .35) => { let x = 0, y = 0, n = 0; for (let u = -w; u <= w + 1e-6; u += w / 4) { const b = M.ball(id, cl(t + u, M.T0, M.TEND)); x += b.x; y += b.y; n++; } return { x: x / n, y: y / n }; };
  // close-ups on the events: ball 2R·z = 2·16·4.3 = 138 px = 12.7 % of 1080 (task fix1: ≥ 12–14 %); the hook starts at 4.2 (12.4 %)
  const ZC = 4.3, ZH = 4.2;
  const look = (id, t, k = .16, w = .3) => { const p = smooth(id, t, w), b = M.ball(id, t); return { x: p.x + cl(b.vx * k, -110, 110), y: p.y + cl(b.vy * k * .7, -50, 50) }; };
  // the red key's story (2.75–8.3): Russia → (hit) the rolling key → Brazil
  const redStory = t => { const r = look('RU', t); if (t < T.usHit - .25) return { x: r.x + 30, y: r.y };
    const kk = M.key('red', Math.min(t, T.brPick)), b = smooth('BR', t), u = eio(seg(t, T.usHit - .25, T.usHit + .6)), v = eio(seg(t, T.usHit + .6, T.brPick + .3));
    const r0 = M.ball('RU', Math.min(t, T.usHit)), a = { x: lerp(r0.x + 30, kk.x, u), y: lerp(r0.y, kk.y, u) }, m = { x: (kk.x + b.x) / 2, y: (kk.y + b.y) / 2 };
    return t < T.brPick + .3 ? { x: lerp(a.x, m.x, v), y: lerp(a.y, m.y, v) } : { x: lerp(m.x, b.x, seg(t, T.brPick + .3, T.brPick + 1.1)), y: lerp(m.y, b.y, seg(t, T.brPick + .3, T.brPick + 1.1)) }; };  const SEGS = [
    { t0: -1, t1: 2.0, f: t => { const p = look('RU', Math.max(0, t), .25); return { x: p.x + lerp(120, 50, seg(t, 0, 2)), y: p.y - lerp(98, 62, seg(t, .9, 1.8)), z: ZH }; } },      // hook: close, the crowd bursts out behind Russia
    { t0: 2.0, t1: 2.75, f: () => ({ x: 40, y: -24, z: 1.3 }) },                                                                  // a step out: the whole crowd and the keys
    { t0: 2.75, t1: 8.3, f: t => { const p = redStory(t); return { x: p.x, y: p.y - 26, z: ZC }; } },
    { t0: 8.3, t1: T.egExit + .9, f: t => { const p = look('EG', Math.min(t, T.egExit - .2), .2); return { x: p.x, y: p.y - 26, z: ZC }; } },
    { t0: T.egExit + .9, t1: 29.0, f: t => { const tt = Math.min(t, T.ngDeath + .05), p = look('NG', tt, .3, .22); return { x: p.x, y: p.y - 26, z: ZC }; } },
    { t0: 29.0, t1: T.WIDE, f: t => { const a = smooth('BR', t), b = smooth('AR', t), w = seg(t, 29.0, 29.6), tt = t > T.arPick + .6 ? smooth('AR', t) : null;
      const m = tt ? { x: lerp((a.x + b.x) / 2, tt.x, seg(t, T.arPick + .6, T.arPick + 1.4)), y: lerp((a.y + b.y) / 2, tt.y, seg(t, T.arPick + .6, T.arPick + 1.4)) } : { x: lerp(b.x, (a.x + b.x) / 2, w), y: lerp(b.y, (a.y + b.y) / 2, w) };
      return { x: m.x, y: m.y - 26, z: ZC }; } },
    { t0: T.WIDE, t1: 99, f: () => ({ x: 0, y: -6, z: 1.0 }) }];
  const STEP = { 2.0: .35, 2.75: .35, 8.3: .45, [T.egExit + .9]: .4, 29.0: .4, [T.WIDE]: .5 };  function clampCam(o) { const hw = 960 / o.z, hh = 540 / o.z, mx = 120, my = 110;
    o.x = cl(o.x, Math.min(0, M.X0 - mx + hw), Math.max(0, M.X1 + mx - hw)); o.y = cl(o.y, Math.min(0, M.Y0 - my + hh), Math.max(0, M.Y1 + my - hh)); return o; }
  function camAt(t) {
    if (window.CAM_FIX) return window.CAM_FIX;
    const i = SEGS.findIndex(s => t >= s.t0 && t < s.t1), S = SEGS[Math.max(0, i)], cur = clampCam(S.f(t)), d = STEP[S.t0];
    if (i > 0 && d && t < S.t0 + d) { const P = clampCam(SEGS[i - 1].f(S.t0)), u = eio(seg(t, S.t0, S.t0 + d)), zz = Math.exp(lerp(Math.log(P.z), Math.log(cur.z), u)); return { x: lerp(P.x, cur.x, u), y: lerp(P.y, cur.y, u), z: zz }; }
    return cur; }
  // ---------------- moods (closed mouths only: no voices in the probe); squid_mouths.js spreads the kinds (pool)
  const POOL = { go: ['pressP', 'tightT', 'flatP', 'hmP'], happy: ['smugP', 'smileT', 'chewT', 'puffP'], calm: ['flatP', 'hmP', 'wavyP', 'pressP'], fear: ['wavyP', 'pressP', 'flatP', 'hmP'] };
  const blink = (i, t) => { const p = (t + i * .73) % (3.1 + (i % 4) * .45); return p < .12 ? sin(p / .12 * Math.PI) : 0; };
  function mood(id, t, b) {
    const i = IX[id], sp = hyp(b.vx, b.vy), o = { look: sp > 20 ? [b.vx / sp * .9, b.vy / sp * .6] : [sin(t * .7 + i) * .5, .2 * sin(t * .5 + i * 2)], lid: 0, brow: 'sly', pool: POOL.go, wide: 0, happy: 0, dizzy: 0, sweat: 0, squint: 0 };
    const a = b.act, carry = b.keys.length > 0;
    if (a === 'calm') { o.brow = 'sly'; o.lid = .38; o.pool = ['smugP', 'flatP']; }
    else if (a === 'sprint') { o.brow = 'up'; o.pool = ['smileT', 'smugP']; o.happy = .5; }
    else if (a === 'celebrate' || a === 'smug' || (carry && a !== 'panic' && a !== 'knock' && a !== 'dizzy')) { o.brow = a === 'smug' ? 'sly' : 'up'; o.pool = POOL.happy; o.happy = a === 'celebrate' ? 1 : .6; if (a === 'celebrate' || (carry && sin(t * 1.3 + i) > .6)) o.look = [o.look[0] * .3, -.9]; }
    else if (a === 'ambush') { o.brow = 'angry'; o.squint = .45; o.pool = ['smugP']; }
    else if (a === 'chase' || a === 'grab') { o.brow = 'angry'; o.pool = ['tightT', 'pressP']; }
    else if (a === 'panic' || a === 'flee') { o.brow = 'worried'; o.wide = .9; o.pool = POOL.fear; o.sweat = 1; }
    else if (a === 'knock') { o.brow = 'worried'; o.wide = 1; o.pool = ['wavyP', 'pressP', 'flatP', 'hmP']; o.look = [-o.look[0], -o.look[1]]; }
    else if (a === 'dizzy') { o.dizzy = 1; o.brow = 'worried'; o.pool = ['wavyP', 'hmP', 'pressP', 'flatP']; }
    else if (a === 'angry') { o.brow = 'angry'; o.pool = ['tightT', 'hmP']; }
    else if (a === 'idle' || a === 'wait') { o.brow = 'flat'; o.pool = POOL.calm; o.look = [sin(t * .9 + i) * .8, .3]; }
    else if (a === 'door') { o.brow = 'up'; o.pool = POOL.happy; o.happy = .8; }
    // the idle CA / SE / IN watch the water come (fear before the panic)
    if (a === 'idle' && M.waterDist(b.x, b.y, t) < R + 60) { o.brow = 'worried'; o.wide = .7; o.pool = POOL.fear; o.sweat = .6; const e = edgeVec(b.x, b.y); o.look = [e[0], e[1] * .7]; }
    // Nigeria sees the spikes too late
    if (id === 'NG' && T.ngDeath && t > T.ngDeath - .55 && t < T.ngDeath) { o.brow = 'worried'; o.wide = 1; o.pool = ['wavyP']; o.happy = 0; }
    // Russia just knocked by USA: shock
    // draft 15.12 (stop-list p.7: AR smugP 30.7–45, IN flatP 36.8–45): a long mood changes its face — the pool's first (preferred) kind turns every 5 s
    if (o.pool.length > 1) { const q = Math.floor((t + i * 1.7) / 5) % o.pool.length; o.pool = [...o.pool.slice(q), ...o.pool.slice(0, q)]; }
    o.lid = Math.max(o.lid, blink(i, t)); return o; }
  const edgeVec = (x, y) => { const d = [x - M.X0, M.X1 - x, y - M.Y0, M.Y1 - y], m = Math.min(...d); return m === d[0] ? [-1, 0] : m === d[1] ? [1, 0] : m === d[2] ? [0, -1] : [0, 1]; };
  // ---------------- one ball
  const SLV = { RU: '#D9262C', US: '#2C4A8C', EG: '#F2C230', NG: '#FF8A00' };
  function ball(c, id, t, k, z) {
    const b = M.ball(id, t); if (b.mode === 'out') return;
    if (b.mode === 'dead') return deathFx(c, id, t, b, z);
    const i = IX[id], sp = hyp(b.vx, b.vy), m = mood(id, t, b), fit = CLIB.outfit(id, t, 'heroes');
    let air = 0, rot = cl(b.vx / 700, -.16, .16), sx = 1, sy = 1;
    const br = sin(t * 2.4 + i * 1.3); sx *= 1 + .025 * br; sy *= 1 - .025 * br;
    const hop = Math.min(1, sp / 130); air += hop * 4.5 * abs(sin(t * (6 + sp / 40) + i)); if (hop > .2) { const q = abs(cos(t * (6 + sp / 40) + i)); sx *= 1 + .06 * hop * (1 - q); sy *= 1 - .06 * hop * (1 - q); }
    if (b.act === 'celebrate') { const u = (t - M.actSince(id, t)); air += 14 * abs(sin(u * 7)); sy *= 1 + .05 * sin(u * 14); }
    if (b.mode === 'knock') { const u = t - M.actSince(id, t); rot = b.spin / 1.6 * (1 - Math.exp(-1.6 * u)); air = 26 * sin(Math.PI * cl(u / 1.0)); sx = 1 + .1 * sin(u * 20) * Math.exp(-2 * u); }
    if (b.mode === 'dizzy') rot = .12 * sin(t * 6);
    const X = b.x, Y = b.y + 5;
    // soft shadow, cast to the lower right (the sun is upper left), farther and paler when in the air
    { const sx0 = X + 3 + air * .35, sy0 = b.y + 3 + air * .12, rx = R * 1.05 * (1 - air * .005), g = c.createRadialGradient(sx0, sy0, 1, sx0, sy0, rx); g.addColorStop(0, `rgba(30,28,10,${.42 - air * .005})`); g.addColorStop(.7, `rgba(30,28,10,${.25 - air * .003})`); g.addColorStop(1, 'rgba(30,28,10,0)');
      c.save(); c.translate(sx0, sy0); c.scale(1, .42); c.translate(-sx0, -sy0); c.fillStyle = g; c.beginPath(); c.arc(sx0, sy0, rx, 0, TAU); c.fill(); c.restore(); }
    // wading (only key carriers go into the water, on the way to their door): two widening ripples + droplets
    if (M.waterDist(b.x, b.y, t) < R && air < 2) { c.save(); for (let q = 0; q < 2; q++) { const u = (t * 1.6 + q / 2) % 1; c.strokeStyle = `rgba(255,255,255,${.75 * (1 - u)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X, b.y + 3, R * (1 + .9 * u), R * (.36 + .3 * u), 0, 0, TAU); c.stroke(); }
      c.fillStyle = 'rgba(220,242,255,.9)'; for (let q = 0; q < 4; q++) { const u = (t * 2.3 + q / 4) % 1, a = q * 1.7 + 1; c.beginPath(); c.arc(X + cos(a) * R * (.7 + .6 * u), b.y - 4 - 22 * u * (1 - u) * 4, 2.4 * (1 - u), 0, TAU); c.fill(); } c.restore(); }
    const props = [...(fit.props || [])];
    if (m.sweat) props.push((c3, r) => { for (let q = 0; q < 2; q++) { const u = (t * 1.7 + q / 2 + i * .3) % 1; drop(c3, (q ? 1 : -1) * (.62 + .4 * u) * r, (-.85 + .9 * u * u) * r, .12 * r, (1 - u * .6) * m.sweat); } });
    FUF.ball(c, { id, x: X, y: Y, r: R, t, shadow: 0, air, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, happy: m.happy, squint: m.squint, dizzy: m.dizzy, pool: m.pool, mouth: m.pool[0], mouthK: 1,
      sx, sy, rot, mouthY: 0, under: [...(fit.under || [])], inside: [...(fit.inside || [])], props, over: [...(fit.over || [])], flagO: id === 'JP' ? { disc: .25 } : undefined, measure: !!window.FU_KEY });
    if (window.MZ_FACES) { const Tm = c.getTransform(); window.MZ_FACES.push({ id, x: Tm.a * X + Tm.e, y: Tm.d * (Y - air - R) + Tm.f, r: R * Tm.a, mouth: m.pool[0], act: b.act }); }
    if (b.mode === 'dizzy') stars(c, X, Y - air - 2 * R - 6, t, 1);
    // held keys: over the head in a raised hand (Russia can hold 3 — fanned)
    const n = b.keys.length; if (n && b.mode !== 'door') b.keys.forEach((col, q) => { const lift = b.act === 'celebrate' ? 12 + 6 * sin(t * 9) : 3 * sin(t * 4 + i), kx = X + 24 + (q - (n - 1) / 2) * 20, ky = Y - air - 2 * R - 8 - lift;
      FUF.glove(c, X + .96 * R, Y - air - .85 * R, kx - 11, ky + 1, 9, -.2, 'fist', { sleeve: SLV[id] || '#E8E2D2' });
      A.key(c, kx, ky, M.COLORS[col], { s: 17, k, t, lift: 0, shadow: false, beam: 0, roll: -.25 + .08 * sin(t * 3 + q), lwK: 1, sparkle: true }); });
    // door: the key flies from the hand into the lock, flash
    if (b.mode === 'door') { const dr = M.DOORS.find(d => M.SIM.drec[d.col] && hyp(d.front[0] - b.x, d.front[1] - b.y) < 140) || M.doorOf(b.keys[0] || 'orange'), u = t - M.actSince(id, t);
      const lockX = dr.side === 'N' || dr.side === 'S' ? dr.gate[0] : dr.gate[0], lockY = dr.side === 'N' ? M.Y0 + M.WT - 36 : dr.side === 'S' ? M.Y1 - 36 : M.cy(dr.j) + M.CW / 2 + 2 - 36;
      if (u < .95) { const q = eio(seg(u, .2, .9)), kx = lerp(X + 4, lockX, q), ky = lerp(Y - 2 * R - 12, lockY, q); A.key(c, kx, ky, dr.hex, { s: 17, k, t, lift: 0, shadow: false, roll: lerp(-.25, dr.side === 'W' ? Math.PI : 0, q) }); }
      if (u > .85 && u < 1.35) { const q = seg(u, .85, 1.35); c.save(); c.globalAlpha = 1 - q; const g = c.createRadialGradient(lockX, lockY, 2, lockX, lockY, 30 + 60 * q); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, CLIB.U.hexA(dr.hex, .8)); g.addColorStop(1, CLIB.U.hexA(dr.hex, 0)); c.fillStyle = g; c.fillRect(lockX - 100, lockY - 100, 200, 200); c.restore(); } }
  }
  function drop(c, x, y, s, a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = '#A9E4FF'; c.strokeStyle = INK; c.lineWidth = .16 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); }
  function stars(c, x, y, t, a) { for (let q = 0; q < 3; q++) { const an = t * 5 + q * TAU / 3, px = x + cos(an) * 16, py = y + sin(an) * 5; c.save(); c.globalAlpha = a; c.fillStyle = '#FFE14A'; c.strokeStyle = INK; c.lineWidth = 1.2;
      CLIB.U.starN(c, px, py, 5.5, 5, .45, t * 3 + q); c.fill(); c.stroke(); c.restore(); } }
  // ---------------- death on the spikes: pop up in fear (0–0.4 s), a smoke puff + stars, then the ghost floats up (to +2.0 s)
  function deathFx(c, id, t, b, z) {
    const u = t - (M.SIM.deadT[id] ?? t); if (u > 2.4) return;
    if (u < .42) { const air = 34 * sin(Math.PI * u / .42 * .5), fit = CLIB.outfit(id, t, 'heroes');
      FUF.ball(c, { id, x: b.x, y: b.y + 5, r: R, t, shadow: 0, air, look: [0, -.8], lid: 0, brow: 'worried', wide: 1, pool: ['wavyP'], mouth: 'wavyP', sx: 1 - .1 * u, sy: 1 + .15 * u, rot: .3 * sin(u * 30), under: fit.under || [], over: fit.over || [], props: fit.props || [] }); }
    if (u > .3 && u < 1.3) { const q = seg(u, .3, 1.3); c.save(); c.globalAlpha = 1 - q; for (let p = 0; p < 9; p++) { const an = p * TAU / 9 + .3, rr = 10 + 30 * q, px = b.x + cos(an) * rr, py = b.y - 18 + sin(an) * rr * .6 - 14 * q;
        c.fillStyle = p % 2 ? '#E6E1EA' : '#C9C2D0'; c.beginPath(); c.arc(px, py, 9 + 6 * q, 0, TAU); c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(26,20,40,.5)'; c.stroke(); } c.restore(); stars(c, b.x, b.y - 40 - 10 * q, t, 1 - q); }
    if (u > .45) { const q = seg(u, .45, 2.4), y = b.y - 10 - 150 * eio(q), a = .72 * (q < .8 ? 1 : 1 - (q - .8) / .2);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(240,248,255,.9)'; c.beginPath(); c.moveTo(b.x - R, y - R); for (let s = 0; s <= 6; s++) { const xx = b.x - R + s * R / 3; c.lineTo(xx, y + R * .2 + (s % 2 ? 9 : 0) + 3 * sin(t * 8 + s)); } c.lineTo(b.x + R, y - R); c.closePath(); c.fill();
      FUF.ball(c, { id, x: b.x, y: y + R * .3, r: R, t, shadow: 0, look: [0, -.2], lid: .92, brow: 'flat', pool: ['flatP'], mouth: 'flatP', pale: .75, sx: 1 + .03 * sin(t * 3), sy: 1 - .03 * sin(t * 3), rot: .08 * sin(t * 2) });
      c.strokeStyle = '#FFE14A'; c.lineWidth = 3; c.beginPath(); c.ellipse(b.x, y - 2 * R - 2, 11, 3.5, 0, 0, TAU); c.stroke(); c.restore(); }
  }
  // ---------------- effects: hit bursts (USA's push is bigger), pick-up sparkles
  function fx(c, t) {
    for (const e of EV) { const u = t - e.t; if (u < 0 || u > 1.1) continue;
      if (e.type === 'hit') { const big = e.power > 400, q = seg(u, 0, big ? .55 : .4); if (q >= 1 && u > .7) continue; c.save(); c.globalAlpha = 1 - q;
        c.strokeStyle = big ? '#FFB020' : '#FFFFFF'; c.lineWidth = big ? 6 : 4; c.beginPath(); c.ellipse(e.x, e.y - 14, (14 + (big ? 70 : 45) * q), (6 + (big ? 30 : 20) * q), 0, 0, TAU); c.stroke();
        c.fillStyle = big ? '#FFE14A' : '#FFFFFF'; CLIB.U.starN(c, e.x - e.ux * 8, e.y - 18, (big ? 26 : 18) * (1 - q * .5), 8, .45, u * 4); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
        if (big) { c.strokeStyle = '#FF7A00'; c.lineWidth = 3; for (let p = 0; p < 7; p++) { const an = Math.atan2(e.uy, e.ux) + (p - 3) * .28, r0 = 20 + 40 * q, r1 = r0 + 26; c.beginPath(); c.moveTo(e.x + cos(an) * r0, e.y - 14 + sin(an) * r0 * .6); c.lineTo(e.x + cos(an) * r1, e.y - 14 + sin(an) * r1 * .6); c.stroke(); } }
        c.restore(); }
      if (e.type === 'pick' && u < .8) { const kk = M.ball(e.who, e.t), q = seg(u, 0, .8), hex = M.COLORS[e.key]; c.save(); c.globalAlpha = 1 - q;
        for (let p = 0; p < 10; p++) { const an = p * TAU / 10, rr = 12 + 42 * q; c.fillStyle = p % 2 ? '#FFFFFF' : hex; CLIB.U.starN(c, kk.x + cos(an) * rr, kk.y - 36 + sin(an) * rr * .7, 5 * (1 - q * .6), 4, .4); c.fill(); } c.restore(); } } }
  // ---------------- Egypt's trait: glowing footprints ahead of him along the way he will walk (to the key, then to his door)
  function footprints(c, t) {
    if (!T.egDoor || t > T.egDoor + .3) return; const pts = []; let px = null, py = null, acc = 0, side = 1;
    for (let u = 0; u <= 7 && t + u < T.egDoor + .2; u += .04) { const b = M.ball('EG', t + u); if (px == null) { px = b.x; py = b.y; continue; } const d = hyp(b.x - px, b.y - py); acc += d;
      if (acc > 24) { acc = 0; const ux = (b.x - px) / (d || 1), uy = (b.y - py) / (d || 1); side = -side; pts.push({ x: b.x - uy * 6 * side, y: b.y + ux * 6 * side, a: Math.atan2(uy, ux), u }); } px = b.x; py = b.y; }
    for (const p of pts) { if (p.u < .35) continue; const a = cl(1 - p.u / 7) * (.55 + .45 * sin(t * 4 - p.u * 3)); c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.a);
      const g = c.createRadialGradient(0, 0, 1, 0, 0, 12); g.addColorStop(0, 'rgba(255,225,120,.9)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(-12, -12, 24, 24);
      c.fillStyle = '#FFE58A'; c.beginPath(); c.ellipse(0, 0, 6, 3.4, 0, 0, TAU); c.fill(); for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(6.5, (q - 1) * 2.4, 1.3, 0, TAU); c.fill(); } c.restore(); } }
  // ---------------- Nigeria's trait: a speed trail (green-white streak + two after-images)
  function trail(c, t) { const b = M.ball('NG', t); if (b.mode !== 'run' || hyp(b.vx, b.vy) < 110) return;
    c.save(); c.lineCap = 'round'; for (let q = 0; q < 14; q++) { const u0 = t - q * .03, u1 = t - (q + 1) * .03, p0 = M.ball('NG', u0), p1 = M.ball('NG', u1), a = (1 - q / 14) * .55;
      c.strokeStyle = `rgba(0,150,80,${a})`; c.lineWidth = 2 * R * (1 - q / 16); c.beginPath(); c.moveTo(p0.x, p0.y - R + 5); c.lineTo(p1.x, p1.y - R + 5); c.stroke();
      c.strokeStyle = `rgba(255,255,255,${a * .8})`; c.lineWidth = R * .5 * (1 - q / 16); c.stroke(); }
    for (const [dt, a] of [[.09, .28], [.18, .16]]) { const p = M.ball('NG', t - dt); c.globalAlpha = a; c.fillStyle = '#00A859'; c.beginPath(); c.arc(p.x, p.y + 5 - R, R, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.rect(p.x - R / 3, p.y + 5 - 2 * R, 2 * R / 3, 2 * R); c.fill(); }
    c.restore(); }
  // ---------------- exit flags (planted outside the door)
  function exitFlag(c, id, t, k) { const ot = M.SIM.outT[id]; if (ot == null || t < ot) return; const dr = M.DOORS.find(d => (M.evs('exit', id)[0] || {}).door === d.col); if (!dr) return;
    const pop = eio(seg(t, ot, ot + .35)), x = dr.outside[0] + (dr.side === 'N' || dr.side === 'S' ? 52 : 0), y = dr.outside[1] + (dr.side === 'W' || dr.side === 'E' ? 30 : dr.side === 'N' ? 10 : -6), h = 62 * pop;
    c.save(); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#E8E2D2'; c.stroke();
    if (pop > .6) { const w = 40, fh = 26, fx0 = x + 1, fy0 = y - h; c.save(); c.translate(fx0, fy0); c.transform(1, .06 * sin(t * 4), 0, 1, 0, 0); FUA.FLAG[id](c, 0, 0, w, fh, {}); c.lineWidth = 1.6; c.strokeStyle = INK; c.strokeRect(0, 0, w, fh); c.restore(); }
    c.fillStyle = '#FFE14A'; c.beginPath(); c.arc(x, y - h - 2, 3, 0, TAU); c.fill(); c.restore(); }
  // ---------------- the whole frame
  function draw(c, t, k = 1) {
    const cam = camAt(t), z = cam.z, s = k * z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2F9FE8'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(s, 0, 0, s, k * 960 - cam.x * s, k * 540 - cam.y * s);
    const V = { x0: cam.x - 960 / z, x1: cam.x + 960 / z, y0: cam.y - 540 / z, y1: cam.y + 540 / z };
    A.floor(c, V, z, t); A.spikes(c, z, t); A.water(c, V, z, t);
    footprints(c, t); trail(c, t);
    // depth-sorted list
    const L = [];
    const b0 = Math.max(0, M.fineRowOf(V.y0) - 1), b1 = Math.min(M.FH - 1, M.fineRowOf(V.y1 + A.H + 90) + 1), a0 = Math.max(0, M.fineColOf(V.x0) - 1), a1 = Math.min(M.FW - 1, M.fineColOf(V.x1) + 1);
    for (let b = b0; b <= b1; b++) L.push({ y: M.tileY(b) + M.tileH(b), f: () => A.hedgeRow(c, b, a0, a1, z, t) });
    for (const dr of M.DOORS) L.push({ y: dr.side === 'N' ? M.Y0 + M.WT + .5 : dr.side === 'S' ? M.Y1 + .5 : M.cy(dr.j) + M.CW / 2 + 4.5, f: () => A.door(c, dr, M.doorOpen(dr.col, t), z, t) });
    for (const id of M.IDS) { const b = M.ball(id, t); L.push({ y: b.y + 1, f: () => ball(c, id, t, k, z) }); L.push({ y: 1e5, f: () => exitFlag(c, id, t, k) }); }
    for (const col of M.CORDER) { const q = M.key(col, t); if (q.used || q.holder) continue; const rolling = hyp(M.key(col, t + .03).x - q.x, M.key(col, t + .03).y - q.y) > .6;
      L.push({ y: q.y + .5, f: () => A.key(c, q.x, q.y, q.hex, { s: 21, k: z, t, z: q.z, beam: q.z > 0 ? 0 : 1, spin: rolling ? null : t * 1.6 + M.CORDER.indexOf(col), roll: rolling ? q.rot : 0, lift: rolling ? 8 : undefined }) }); }
    L.sort((p, q) => p.y - q.y); for (const it of L) it.f();
    fx(c, t);
    // ---- screen space
    c.setTransform(k, 0, 0, k, 0, 0);
    const vg = c.createRadialGradient(960, 540, 420, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,20,40,.38)'); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
    // warm sun from the upper left: a soft-light grade (richer colour, depth) + a gentle glow; cooler in the far lower right
    c.save(); c.globalCompositeOperation = 'soft-light'; const sl = c.createLinearGradient(0, 0, 1920, 1080); sl.addColorStop(0, 'rgba(255,214,140,.55)'); sl.addColorStop(.55, 'rgba(255,200,130,.18)'); sl.addColorStop(1, 'rgba(40,70,140,.35)'); c.fillStyle = sl; c.fillRect(0, 0, 1920, 1080); c.restore();
    const lg = c.createRadialGradient(160, 60, 40, 160, 60, 1300); lg.addColorStop(0, 'rgba(255,236,180,.22)'); lg.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080);
    if (!window.NO_OVERLAY) { counter(c, t); minimap(c, t, cam); titles(c, t); }
  }
  // ---------------- UI: KEYS LEFT + 8 key icons (used ones grey)
  function txt(c, s, x, y, o = {}) { c.save(); c.font = `900 ${o.size || 40}px "Arial Black"`; c.textAlign = o.align || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = (o.size || 40) * .2; c.strokeStyle = o.ink || INK; c.strokeText(s, x, y); c.fillStyle = o.fill || '#FFFFFF'; c.fillText(s, x, y); c.restore(); }
  function counter(c, t) {
    const a = seg(t, 2.9, 3.3); if (a <= 0) return; const left = M.keysLeft(t), last = M.SIM.EV.filter(e => e.type === 'key used' && e.t <= t).pop(), pop = last ? 1 + .25 * Math.exp(-6 * (t - last.t)) * (t - last.t < 1 ? 1 : 0) : 1;
    c.save(); c.globalAlpha = a; c.translate(96, 54); c.fillStyle = 'rgba(16,22,40,.72)'; c.beginPath(); c.roundRect(0, 0, 470, 132, 18); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    c.save(); c.translate(24, 36); c.scale(pop, pop); txt(c, 'KEYS LEFT:', 0, 0, { size: 34 }); txt(c, String(left), 268, 0, { size: 40, fill: '#FFE14A' }); c.restore();
    M.CORDER.forEach((col, q) => { const used = M.key(col, t).used, x = 40 + q * 56, y = 96; if (used) { c.globalAlpha = a * .45; }
      A.key(c, x, y + 12, used ? '#8A8F9C' : M.COLORS[col], { s: 23, k: 1.3, t, lift: 12, shadow: false, glow: !used, sparkle: false, roll: -.5 });
      if (used) { c.globalAlpha = a; c.lineWidth = 4; c.strokeStyle = '#E2252B'; c.beginPath(); c.moveTo(x - 12, y - 10); c.lineTo(x + 12, y + 10); c.moveTo(x + 12, y - 10); c.lineTo(x - 12, y + 10); c.stroke(); }
      c.globalAlpha = a; });
    c.restore(); }
  // ---------------- minimap (bottom-right; hidden in the wide shot)
  let MM = null;
  function minimap(c, t, cam) {
    const a = cl((cam.z - 1.6) / .8); if (a <= 0) return;
    const W = 330, Hh = Math.round(W * (M.Y1 - M.Y0) / (M.X1 - M.X0)), X = 1920 - 96 - W, Y = 1080 - 54 - Hh, sc = W / (M.X1 - M.X0), wx = x => X + (x - M.X0) * sc, wy = y => Y + (y - M.Y0) * sc;
    if (!MM) { MM = document.createElement('canvas'); MM.width = W * 2; MM.height = Hh * 2; const m = MM.getContext('2d'); m.scale(2 * sc, 2 * sc); m.translate(-M.X0, -M.Y0);
      m.fillStyle = '#E8D9AE'; m.fillRect(M.X0, M.Y0, M.X1 - M.X0, M.Y1 - M.Y0); m.fillStyle = '#2E8B3C';
      for (let b = 0; b < M.FH; b++) for (let q = 0; q < M.FW; q++) if (M.hedge(q, b)) m.fillRect(M.tileX(q) - .5, M.tileY(b) - .5, M.tileW(q) + 1, M.tileH(b) + 1); }
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(16,22,40,.75)'; c.beginPath(); c.roundRect(X - 10, Y - 10, W + 20, Hh + 20, 14); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    c.drawImage(MM, X, Y, W, Hh);
    c.fillStyle = 'rgba(47,159,232,.9)'; for (const B of M.allBands(t)) { const x0 = Math.max(B.x0, M.X0), y0 = Math.max(B.y0, M.Y0), x1 = Math.min(B.x1, M.X1), y1 = Math.min(B.y1, M.Y1); c.fillRect(wx(x0), wy(y0), (x1 - x0) * sc, (y1 - y0) * sc); }
    for (const dr of M.DOORS) { c.fillStyle = dr.hex; c.beginPath(); c.arc(wx(dr.gate[0]), wy(dr.gate[1]), 5.5, 0, TAU); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    for (const col of M.CORDER) { const q = M.key(col, t); if (q.used || q.holder) continue; const pu = .7 + .3 * sin(t * 6); c.fillStyle = CLIB.U.hexA(q.hex, .45 * pu); c.beginPath(); c.arc(wx(q.x), wy(q.y), 8, 0, TAU); c.fill(); c.fillStyle = q.hex; c.beginPath(); c.arc(wx(q.x), wy(q.y), 3.8, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.2; c.stroke(); }
    for (const id of M.IDS) { const b = M.ball(id, t); if (b.mode === 'out' || (b.mode === 'dead')) continue; const x = wx(b.x), y = wy(b.y), r = 7;
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const fw = 2 * r * Math.max(1, (FUA.ASP[id] || 1.5) * .82); FUA.FLAG[id](c, x - fw / 2, y - r, fw, 2 * r, { ball: true }); c.restore();
      c.lineWidth = 1.6; c.strokeStyle = b.keys.length ? M.COLORS[b.keys[0]] : INK; if (b.keys.length) c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
    // the camera's view
    const vx0 = wx(cam.x - 960 / cam.z), vy0 = wy(cam.y - 540 / cam.z); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.setLineDash([6, 4]); c.strokeRect(vx0, vy0, 1920 / cam.z * sc, 1080 / cam.z * sc); c.setLineDash([]);
    c.restore(); }
  // ---------------- titles
  const TITLES = [{ a: .15, b: 2.75, y: 112, parts: [['16 COUNTRIES. 8 DOORS. ', '#FFFFFF'], ['1 CHAMPION.', '#FFE14A']] }, { a: 5.6, b: 8.2, y: 112, parts: [['PICK YOUR COUNTRY!', '#FFE14A']] }];
  function titles(c, t) { window.MZ_TEXT = []; for (const T2 of TITLES) { if (t < T2.a || t > T2.b) continue; const inn = eio(seg(t, T2.a, T2.a + .3)), out = 1 - seg(t, T2.b - .25, T2.b), sc = (.6 + .4 * inn) * (1 + .03 * sin(t * 5));
      c.save(); c.font = '900 66px "Arial Black"'; const full = T2.parts.map(p => p[0]).join(''), w = c.measureText(full).width, fit = Math.min(1, 1600 / w); c.translate(960, T2.y); c.scale(sc * fit, sc * fit); c.globalAlpha = Math.min(inn, out);
      let x = -w / 2; for (const [s, col] of T2.parts) { txt(c, s, x, 0, { size: 66, fill: col }); x += c.measureText(s).width; } c.restore();
      window.MZ_TEXT.push({ x0: 960 - w * fit / 2, x1: 960 + w * fit / 2, y0: T2.y - 45, y1: T2.y + 45, a: T2.a, b: T2.b }); } }
  return { draw, camAt, T, SEGS, mood };
})();
