// tools/arena/scene_final.js — long_squid_g4 «SQUID» (90 s): draws the duel from tools/arena/final_model.js (FNM) — the field, the lines lighting up,
// the guards ○ △ □ on the four towers (watching, one shoots as in game 1: flash, tracer, impact, no blood), KR and GB (moods by what they do:
// hops, dashes, shoves, balancing on a line, clinches, the fall, the cheer), slow-motion vignette, the board, the card. API like scene_glass: draw(c, v, s), tlMeta(), DUR.
window.FNS = (() => {
  const M = FNM, { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const eo = ease.o, seg = (t, a, b) => cl((t - a) / (b - a)), R = M.R, DUR = M.DUR, idx = { KR: 0, GB: 1 };
  const speech = () => window.SQUID_SPEECH || M.SPEECH;
  const speakL = (id, v) => speech().find(L => L.who === id && v >= L.start - .03 && v <= L.end + .03);
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const OUTB = { KR: M.V_LEFT1 };   // the board crosses KR's flag after «eliminated»
  const other = id => id === 'KR' ? 'GB' : 'KR';
  const slowK = v => { let k = 0; for (const [a, b] of M.SLOW_V) k = Math.max(k, seg(v, a - .3, a) * (1 - seg(v, b, b + .4))); return k; };
  // ================= moods
  function mood(id, v, st, op) {
    const i = idx[id], g = st.g, o = { mouth: 'pressP', brow: 'angry', browK: .8, lid: blink(i, v), look: [1, 0], wide: 0, fear: 0, jit: [0, 0], sweat: 0, mouthK: 1, happy: 0, arms: null };
    const pick = (list, per = 2.8) => list[(i * 3 + Math.floor(v / per + hash(i) * 2)) % list.length];
    const burst = (a, b) => { o.burst = [a, b]; };
    const tw = (k = .03) => [k * R * sin(v * 47 + i), k * .7 * R * cos(v * 41 + i)];
    if (op) { const dx = op.x - st.x, dy = (op.y - op.h) - (st.y - st.h), d = Math.hypot(dx, dy) || 1; o.look = [dx / d * .95, dy / d * .6]; }
    const s0 = st.seg ? M.vOf(st.seg.g0) : 0;   // video time the move began
    switch (st.mode) {
      case 'idle': o.mouth = id === 'KR' ? pick(['smugP', 'tightT', 'puffP']) : pick(['tightT', 'pressP', 'hmP']); o.brow = 'angry'; break;
      case 'ready': case 'brace': o.mouth = pick(['tightT', 'puffP']); o.brow = 'angry'; o.browK = 1; o.arms = 'fists'; break;
      case 'walk': case 'side': case 'back': o.mouth = pick(['tightT', 'pressP', 'hmP', 'puffP']); o.brow = 'angry'; break;
      case 'hop': o.mouth = pick(['smugP', 'tightT', 'puffP']); o.brow = 'angry'; o.browK = .7; break;
      case 'dash': case 'block': case 'sidestep': o.mouth = 'tightT'; o.brow = 'angry'; o.browK = 1; o.wide = .3; break;
      case 'charge': o.mouth = 'yellT'; burst(s0, s0 + .45); o.brow = 'angry'; o.browK = 1; o.arms = 'fists'; break;
      case 'lunge': o.mouth = 'yellT'; burst(s0, s0 + .45); o.brow = 'angry'; o.browK = 1; o.arms = st.u > .55 ? 'shove' : 'fists'; break;
      case 'shove': o.mouth = 'tightT'; o.brow = 'angry'; o.browK = 1; o.arms = 'shove'; break;
      case 'clinch': o.mouth = pick(['tightT', 'puffP', 'pressP'], 1.1); o.brow = 'angry'; o.browK = 1; o.arms = 'shove'; o.sweat = 1; o.jit = tw(.025); break;
      case 'knock': case 'fly': o.mouth = 'gaspP'; burst(s0, s0 + .45); o.brow = 'up'; o.wide = 1; o.fear = .9; o.lid = 0; o.arms = 'flail'; o.look = [-o.look[0] * .3, .7]; break;
      case 'balance': o.mouth = 'wavyP'; o.brow = 'up'; o.wide = 1; o.fear = 1; o.lid = 0; o.sweat = 1; o.arms = 'balance'; o.look = [.4 * sin(v * 3), .9]; o.jit = tw(.03); break;
      case 'recover': o.mouth = pick(['puffP', 'tightT']); o.brow = 'angry'; o.sweat = 1; break;
      case 'taunt': o.mouth = 'smugP'; o.brow = 'angry'; o.browK = .5; o.happy = .3; break;
      case 'caught': { const T = M.TOWERS[M.SHOT.tower], dx = T.x - st.x, dy = T.y - (st.y - R), d = Math.hypot(dx, dy); o.look = [dx / d, dy / d]; o.mouth = 'wavyP'; o.brow = 'up'; o.wide = 1; o.fear = 1; o.lid = 0; o.sweat = 1; o.jit = tw(.04); break; }
      case 'shock': o.mouth = 'gaspP'; burst(M.SHOT.v, M.SHOT.v + .45); o.brow = 'up'; o.wide = 1; o.lid = 0; o.fear = .6; { const k = M.FIN.to; const dx = k[0] - st.x, dy = k[1] - st.y, d = Math.hypot(dx, dy) || 1; o.look = [dx / d, dy / d * .6]; } break;
      case 'stare': o.mouth = 'flatP'; o.brow = 'worried'; o.wide = .5; { const k = M.FIN.to; const dx = k[0] - st.x, dy = k[1] - st.y, d = Math.hypot(dx, dy) || 1; o.look = [dx / d, dy / d * .6]; } break;
      case 'cheer': o.happy = 1; o.mouth = pick(['smileT', 'smugP', 'smileT'], 1.6); o.brow = 'up'; o.look = [.3 * sin(v * 1.3), -.4]; o.arms = 'cheer'; o.lid = Math.max(o.lid, .25); break;
    }
    // in slow motion everything is bigger: wide eyes on both
    const sk = slowK(v); if (sk > 0 && !/cheer|dead/.test(st.mode)) { o.wide = Math.max(o.wide, .6 * sk); o.sweat = 1; }
    // the one watching the other on the line: tense
    if (op && /balance/.test(op.mode) && st.mode !== 'taunt') { o.brow = 'angry'; o.mouth = 'tightT'; }
    return mouthRule(id, i, v, o); }
  const SHOUT_M = ['yellT', 'ohP', 'biteT'];
  function mouthRule(id, i, v, o) {
    const L = speakL(id, v);
    if (L) { o.mouth = id === 'GB' && /Cheers/.test(L.text) ? 'laughP' : o.fear > .5 ? 'ohP' /* fix1: a scared cry («Whoa!» on the line) */ : SHOUT_M[(i + Math.round(L.start)) % SHOUT_M.length]; o.mouthK = .6 + .4 * abs(sin(v * 17)); o.lid = Math.min(o.lid, .5); return o; }
    const open = /^(gaspP|ohP|yellT|gulpT|biteT|clenchP|wheeP|laughP|grinT)$/.test(o.mouth);
    if (open && !(o.burst && v >= o.burst[0] && v < o.burst[1])) { o.mouth = o.happy ? 'smileT' : 'tightT'; o.mouthK = 1; }
    return o; }
  // ================= arms (green sleeves, as games 1–3) and sweat
  const SUIT = '#1E7E62';
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); };
  const sweat = t => (c, rr) => { for (let k = 0; k < 2; k++) { const u = (t * 1.6 + k / 2) % 1; drop(c, (k ? 1 : -.9) * (.5 + .45 * u) * rr, (-.8 + .95 * u * u) * rr, .11 * rr, 1 - u * .6); } };
  const Gl = (c, ax, ay, hx, hy, s, a, kind) => FUF.glove(c, ax, ay, hx, hy, s, a, kind, { sleeve: SUIT });
  const arms = (kind, t, dir) => (c, rr) => { const s = .42 * rr, d = dir || 1;
    if (kind === 'cheer') { const w = sin(t * 10) * .18; Gl(c, .75 * rr, -.25 * rr, (1.15 + w) * rr, -1.15 * rr, s, -.6, 'open'); Gl(c, -.75 * rr, -.25 * rr, (-1.15 - w) * rr, -1.15 * rr, s, .6, 'open'); }
    else if (kind === 'flail') { const w = sin(t * 26), w2 = cos(t * 23); Gl(c, .8 * rr, -.1 * rr, (1.3 + .2 * w) * rr, (-.7 + .6 * w) * rr, s, -.4, 'open'); Gl(c, -.8 * rr, -.1 * rr, (-1.3 - .2 * w2) * rr, (-.7 + .6 * w2) * rr, s, .4, 'open'); }
    else if (kind === 'shove') { Gl(c, .7 * d * rr, .1 * rr, 1.45 * d * rr, -.05 * rr, s, d > 0 ? 0 : PI, 'open'); Gl(c, .6 * d * rr, .35 * rr, 1.4 * d * rr, .3 * rr, s, d > 0 ? 0 : PI, 'open'); }
    else if (kind === 'balance') { const w = sin(t * 14) * .3; Gl(c, .8 * rr, -.1 * rr, 1.45 * rr, (-.25 + w) * rr, s, -.2, 'open'); Gl(c, -.8 * rr, -.1 * rr, -1.45 * rr, (-.25 - w) * rr, s, .2, 'open'); }
    else if (kind === 'fists') { Gl(c, .75 * rr, .15 * rr, 1.0 * rr, .55 * rr, s, .3, 'fist'); Gl(c, -.75 * rr, .15 * rr, -1.0 * rr, .55 * rr, s, -.3, 'fist'); }
    else if (kind === 'urge') { const w = sin(t * 12) * .2; Gl(c, .75 * rr, -.2 * rr, (1.25 + w) * rr, -.75 * rr, s, -.4, 'open'); } };
  const sun = (c, rr) => { c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(-.5 * rr, -.6 * rr, 0, -.5 * rr, -.6 * rr, 1.2 * rr); gr.addColorStop(0, 'rgba(255,240,210,.18)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = gr; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); };
  // ================= one player
  const DEADM = ['flatP', 'pressP'];
  function deathPose(id, v) {   // as game 1: a jerk at the hit, falls to the side away from the tower, greys
    const u = M.gOf(v) - M.G_SHOT, T = M.TOWERS[M.SHOT.tower], side = Math.sign(M.FIN.to[0] - T.x) || 1;
    const jerk = u < M.FALL[0] + .1 ? sin(cl(u / .18) * PI) : 0, f = seg(u, M.FALL[0], M.FALL[1]), fe = f < .82 ? (f / .82) ** 2 : 1 + .12 * sin((f - .82) / .18 * PI);
    return { dx: side * (8 * jerk + R * .75 * Math.min(1, fe)), dy: -6 * jerk, rot: side * 1.45 * Math.min(1.08, fe), grey: seg(u, .2, 1.2), u }; }
  function drawPlayer(c, id, v, st, m, op) {
    const i = idx[id], fit = CLIB.outfit(id, v, 'squid'); let x = st.x, y = st.y - st.h, rot = 0, grey = 0;
    if (st.mode === 'dead') { const d = deathPose(id, v); x += d.dx; y += d.dy; rot = d.rot; grey = d.grey;
      m = Object.assign({}, m, { mouth: d.u < .2 ? 'ohP' : DEADM[0], lid: d.u < .2 ? 0 : 1, wide: d.u < .2 ? 1 : 0, brow: 'up', fear: 0, look: [0, -.3], jit: [0, 0], arms: null, sweat: 0, happy: 0 }); }
    const br = sin(v * 2.4 + i * 1.3), air = st.h > 2;
    // the shadow on the sand (smaller when high)
    c.save(); c.fillStyle = 'rgba(90,50,10,.30)'; c.beginPath(); c.ellipse(st.x, st.y + 1, R * (st.mode === 'dead' ? 1.25 : 1) * (1 - st.h / 160), R * .2, 0, 0, TAU); c.fill(); c.restore();
    // lean into the motion, squash on landings, the wobble on the line, idle bounce (KR on his toes)
    const dir = op ? Math.sign(op.x - st.x) || 1 : 1;
    if (/dash|charge|lunge/.test(st.mode)) rot += .16 * dir * sin(cl(st.u * 1.2) * PI);
    if (st.mode === 'clinch') rot += .1 * dir;
    if (st.mode === 'knock' || st.mode === 'fly') rot += -.5 * dir * sin(st.u * PI) * (st.mode === 'fly' ? 1.6 : 1);
    if (st.mode === 'balance') rot += .32 * sin(v * 5.2 + i) + .12 * sin(v * 11.3);
    if (st.mode === 'idle' && id === 'KR' && v < 7) y -= 6 * abs(sin(v * 4.2));
    let sx = 1 + .02 * br, sy = 1 - .02 * br;
    const sq = st.mode === 'hop' || st.mode === 'recover' ? Math.max(0, 1 - st.h / 6) * .8 : /ready|brace/.test(st.mode) ? .55 : st.mode === 'clinch' ? .25 : 0;
    if (sq > 0) { sx *= 1 + .14 * sq; sy *= 1 - .14 * sq; }
    if (air && !/dead/.test(st.mode)) { sx *= .95; sy *= 1.06; }
    if (!air && st.mode !== 'dead') { c.save(); c.translate(x, y - .96 * R); CLIB.U.sqShoes(c, R, /walk|side|back|dash|charge|lunge|sidestep|block/.test(st.mode) ? v * 9 * PI : 0, /walk|side|back|dash|charge|lunge|sidestep|block/.test(st.mode) ? .9 : 0); c.restore(); }
    const props = [...(fit.props || [])]; if (m.sweat) props.push(sweat(v + i));
    if (m.arms) props.push(arms(m.arms, v + i, dir));
    const under = air || st.mode === 'dead' ? [(c2, rr) => CLIB.U.sqShoes(c2, rr, air ? v * 9 : 0, air ? .8 : .3)] : [];
    c.save(); c.translate(x, y - (sy < 1 ? 0 : 0) + (sy < 1 ? R * (1 - sy) : 0)); c.rotate(rot);
    FUF.ball(c, { id, x: 0, y: -R + R, r: R, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, browK: m.browK, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK, happy: m.happy || 0,
      sx, sy, mouthY: 0, under, inside: [sun], props, over: [] });
    if (grey > 0) { c.save(); c.translate(0, -R); c.beginPath(); c.arc(0, 0, R * 1.06, 0, TAU); c.clip(); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${grey.toFixed(3)})`; c.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,26,${(.14 * grey).toFixed(3)})`; c.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); c.restore(); }
    const TM = c.getTransform(); c.restore();
    if (window.SQ_FACES && st.mode !== 'dead') SQ_FACES.push({ id, x: TM.e - TM.c * R, y: TM.f - TM.d * R, r: R * Math.hypot(TM.a, TM.b), mouth: m.mouth, brow: m.brow, mode: st.mode });
  }
  // ================= guards on the four towers: watch the pair; the shooter fires as in game 1
  function drawGuards(c, v, focus) {
    const sh = M.SHOT, u = v - sh.v, out = [];
    M.TOWERS.forEach((T, k) => { const shooter = k === sh.tower, aimAt = shooter && v >= sh.v - 1.2 ? [M.FIN.to[0], M.FIN.to[1] - R] : focus;
      const a = Math.atan2(aimAt[1] - (T.y - 30), aimAt[0] - T.x), rec = shooter && u >= 0 && u < .35 ? 1 - u / .35 : 0;
      const mz = SQA.guard(c, T.x, T.y, 17, { sym: T.sym, aim: a, recoil: rec, t: v }); if (shooter) out.push({ mz, a }); });
    FNA.rails(c); return out[0]; }
  // ================= camera
  const camOf = k => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: cl(k.x, hw, 1920 - hw), cy: cl(k.y, hh, 1080 - hh) }; };
  function camAt(v) { const k = window.CAM_FIX || M.cam(v); let sx = 0, sy = 0;
    for (const s of M.SHOVES) { const u = v - M.vOf(s.g); if (u >= 0 && u < .22) { const amp = 4 * (1 - u / .22); sx += amp * sin(u * 150); sy += amp * cos(u * 120); } }   // a jolt at each shove
    { const u = v - M.SHOT.v; if (u >= 0 && u < .28) { const amp = 6 * (1 - u / .28); sx += amp * sin(u * 140); sy += amp * cos(u * 110); } }   // the shot (game 1)
    return { ...k, sx, sy }; }
  // ================= the world
  function drawWorld(c, v) {
    const ST = { KR: M.state('KR', v), GB: M.state('GB', v) };
    FNA.bg(c, v); FNA.lines(c, v);
    const mid = [(ST.KR.x + ST.GB.x) / 2, (ST.KR.y + ST.GB.y) / 2 - R];
    const sh = drawGuards(c, v, mid);
    const list = M.IDS.map(id => ({ id, st: ST[id], op: ST[other(id)] })).sort((p, q) => p.st.y - q.st.y);
    for (const q of list) q.m = mood(q.id, v, q.st, q.op.mode === 'dead' ? null : q.op);
    for (const q of list) drawPlayer(c, q.id, v, q.st, q.m, q.op);
    // the shot: muzzle flash, tracer, the impact flash on KR (no blood) — game 1's pieces
    if (sh) { const u = v - M.SHOT.v, kr = [M.FIN.to[0], M.FIN.to[1] - R];
      SQA.muzzleFlash(c, sh.mz[0], sh.mz[1], sh.a, u / .12, false); SQA.tracer(c, sh.mz[0], sh.mz[1], kr[0], kr[1], u / .15, false); SQA.impact(c, kr[0], kr[1], (u - .08) / .35, false); }
  }
  function draw(c, v, s = 1) {
    const cam = camAt(v), q = camOf(cam);
    c.setTransform(s * q.z, 0, 0, s * q.z, s * (960 - q.cx * q.z + (cam.sx || 0)), s * (540 - q.cy * q.z + (cam.sy || 0))); if (window.TL && TL.cam) TL.cam(q.z);
    drawWorld(c, v);
    c.setTransform(s, 0, 0, s, 0, 0); FNA.vignette(c, slowK(v));
    if (!window.NO_OVERLAY) overlay(c, v, s);
  }
  function overlay(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0);
    if (v >= M.CUT_INTRO - .4) FNA.board(c, v, { ids: ['KR', 'GB'], out: OUTB, alpha: eo(seg(v, M.CUT_INTRO - .4, M.CUT_INTRO + .2)) });
    FNA.card(c, v, M.V_LEFT1, 1, 960, 880, M.V_LEFT1 + 2.6);
  }
  // ================= timeline meta for tools/stoplist_long.mjs
  function tlMeta() {
    const actions = [], effects = [];
    for (const id of M.IDS) { let last = null; for (const sg of M.S[id]) { const a = M.vOf(sg.g0), b = M.vOf(sg.g1);
      // draft fix: quick moves of one player that follow each other with no stop (a feint: up → down, a sidestep → the lunge) are ONE action for the eye
      const quick = sg.kind === 'go' && (/dash|charge|lunge|sidestep|block/.test(sg.mode) || sg.hops);
      if (quick && last && a - last.end < .06) { last.end = b; last.name += ` + ${sg.hops ? 'hops' : sg.mode}`; continue; }
      if (!quick) last = null;
      if (sg.kind === 'knock') actions.push({ start: a, end: b, name: `${id} knocked (${sg.mode})` });
      else if (sg.kind === 'go' && /dash|charge|lunge|sidestep|block/.test(sg.mode)) actions.push(last = { start: a, end: b, name: `${id} ${sg.mode}` });
      else if (sg.kind === 'go' && sg.hops) actions.push(last = { start: a, end: b, name: `${id} hops ×${sg.hops}` });
      else if (sg.kind === 'hold' && sg.mode === 'balance') actions.push({ start: a, end: b, name: `${id} balances on the line` }); } }
    actions.push({ start: M.SHOT.v, end: M.vOf(M.G_SHOT + M.FALL[1]), name: 'KR falls (shot)' });
    for (const s of M.SHOVES) effects.push({ start: M.vOf(s.g), end: M.vOf(s.g) + .22, name: 'shove jolt' });
    effects.push({ start: M.SHOT.v, end: M.SHOT.v + .28, name: 'the shot' }, { start: 1.0, end: 5.6, name: 'the lines light up' });
    return { end: DUR, cuts: M.CUTS.slice(), scenes: M.CUTS.slice(), firstEvent: M.EVENTS[0].t, title: { present: false, required: false }, actions, effects, events: M.EVENTS, mustSee: [],
      dead: [{ id: 'KR', t: M.SHOT.v }], speech: speech().map(L => ({ who: L.who, start: L.start, end: L.end })) };
  }
  return { draw, tlMeta, camAt, DUR, mood };
})();
