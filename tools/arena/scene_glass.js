// tools/arena/scene_glass.js — long_squid_g3 «GLASS BRIDGE» (180 s): draws the game from tools/arena/glass_model.js (GLM) — the hall, the bridge,
// the guards ○ and △ on the towers (watching the leader, never shooting), the players (moods by what they do), the crack, the shards, the drop,
// the board with the order + the timer, the draw panel, the cards. API like scene_tug: draw(c, v, s), tlMeta(), DUR.
window.GLS = (() => {
  const M = GLM, { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const eo = ease.o, seg = (t, a, b) => cl((t - a) / (b - a)), R = M.R, DUR = M.DUR;
  const idx = Object.fromEntries(M.IDS.map((id, i) => [id, i]));
  const OUT = {}; for (const a of M.FALLS) OUT[a.who] = a.ts + .9;   // the board crosses a flag ~1 s after the drop starts
  const speech = () => window.SQUID_SPEECH || M.SPEECH;
  const speakL = (id, v) => speech().find(L => L.who === id && v >= L.start - .03 && v <= L.end + .03);
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const FAM = ['smileT', 'smugP', 'pressP', 'hmP', 'puffP', 'tightT', 'flatP', 'wavyP', 'chewT'];
  const leaderAt = v => { let a = M.ATT[0]; for (const q of M.ATT) if (v >= q.t0) a = q; return a; };
  const lastFall = v => { let a = null; for (const q of M.FALLS) if (v >= q.tc) a = q; return a; };
  // ================= moods
  function mood(id, v, st, lead) {
    const i = idx[id], o = { mouth: 'pressP', brow: 'up', browK: .6, lid: blink(i, v), look: [.7, .1], wide: 0, fear: 0, jit: [0, 0], sweat: 0, mouthK: 1, happy: 0 };
    const pick = (list, per = 3.5) => list[(i * 3 + Math.floor(v / per + hash(i) * 2)) % list.length];
    const burst = (a, b) => { o.burst = [a, b]; };
    const tw = (k = .03) => [k * R * sin(v * 47 + i), k * .7 * R * cos(v * 41 + i)];
    // watching the leader: look at him
    if (lead && lead.st && id !== lead.id) { const dx = lead.st.x - st.x, dy = lead.st.y - st.y, d = Math.hypot(dx, dy) || 1; o.look = [dx / d * .9, dy / d * .6]; }
    switch (st.mode) {
      case 'walk': case 'idle': case 'hop':
        o.mouth = pick(['pressP', 'flatP', 'wavyP', 'tightT', 'hmP', 'puffP']); o.brow = i % 3 ? 'worried' : 'up'; o.fear = .2 + .2 * hash(i); o.sweat = hash(i * 6.1) > .7 ? 1 : 0;
        if (st.mode === 'hop') { o.look = [.6, .6]; o.mouth = pick(['tightT', 'pressP', 'puffP']); o.brow = 'angry'; o.browK = .7; }
        break;
      case 'cheer': o.happy = 1; o.brow = 'up'; o.mouth = pick(['smileT', 'smugP', 'smileT', 'hmP']); o.look = [.3 * sin(v * 1.3 + i), -.3]; o.fear = 0; break;
      case 'lead': { const k = st.kind;
        o.look = st.look || [1, .2]; o.brow = 'worried'; o.fear = .45; o.wide = .4; o.mouth = pick(['wavyP', 'flatP', 'pressP', 'tightT']); o.sweat = 1;
        if (k === 'bold') { o.brow = 'angry'; o.browK = 1; o.fear = 0; o.wide = 0; o.mouth = pick(['smugP', 'tightT', 'smugP']); o.sweat = 0; }
        if (k === 'eyes') { o.lid = Math.max(o.lid, st.eyesShut || 0); o.mouth = st.eyesShut > .5 ? 'tightT' : 'wavyP'; o.jit = tw(.04 * (st.tremble || 0)); }
        if (k === 'peek') { o.fear = .4 + .6 * cl(st.look[1]); o.wide = cl(st.look[1]); if (st.shudder > 0) { o.jit = tw(.07 * st.shudder); o.mouth = 'wavyP'; } }
        if (k === 'runup' || k === 'count') { o.brow = 'angry'; o.browK = .9; o.fear = .1; o.wide = 0; o.mouth = k === 'runup' ? pick(['puffP', 'tightT']) : pick(['pressP', 'hmP']); }
        if (k === 'tiptoe' || k === 'win') { o.jit = tw(.025 * (st.tremble || 0)); o.look = [.7, .55]; }
        if (k === 'rush') { o.fear = .7; o.wide = .7; o.jit = tw(.03); if (st.flinch > 0) { o.mouth = 'gaspP'; burst(st.att.t0 + .4, st.att.t0 + .75); o.lid = 0; } }
        if (k === 'push' && st.shoved > 0) { o.mouth = 'gaspP'; burst(M.PUSH.tShove, M.PUSH.tShove + .45); o.wide = 1; o.fear = 1; o.lid = 0; o.look = [.8, .5]; }
        if (k === 'dither' || k === 'push') o.look = st.look;
        break; }
      case 'jump': case 'step': { const k = st.kind; o.look = [.6, .7]; o.wide = .8; o.fear = .6;
        if (k === 'bold' || k === 'runup') { o.brow = 'angry'; o.browK = 1; o.mouth = 'yellT'; burst(st.att.tj, st.att.tj + .45); o.fear = 0; o.wide = .2; }
        else if (k === 'eyes') { o.lid = 1; o.mouth = 'tightT'; }
        else if (k === 'push') { o.mouth = 'ohP'; burst(st.att.tj, st.att.tj + .45); o.wide = 1; o.fear = 1; o.lid = 0; }
        else if (k === 'step') { o.mouth = 'pressP'; }
        else { o.mouth = 'gaspP'; burst(st.att.tj, st.att.tj + .45); }
        if (k === 'tiptoe') { o.mouth = 'tightT'; o.brow = 'worried'; o.jit = tw(.03); o.look = [.5, .8]; }
        break; }
      case 'land': if (st.att.ok) { o.happy = st.relief; o.brow = 'up'; o.mouth = st.relief > .3 ? pick(['smileT', 'puffP', 'smileT']) : 'wavyP'; o.lid = Math.max(o.lid, .3 * st.relief); o.look = [.6, .3]; o.fear = .3 * (1 - st.relief); }
        else { o.mouth = st.wob ? 'wavyP' : st.att.kind === 'eyes' ? 'tightT' : 'hmP'; o.lid = st.att.kind === 'eyes' ? 1 : o.lid; o.brow = 'up'; o.look = [.5, .4]; o.fear = .3; if (st.wob) { o.wide = 1; o.fear = .8; } }
        break;
      case 'crack': o.lid = 0; o.wide = 1; o.fear = 1; o.brow = 'up'; o.mouth = 'wavyP'; o.look = [0, 1]; o.jit = tw(.05 * st.cu); o.sweat = 1; break;
      case 'fall': o.fear = 1; o.wide = 1; o.brow = 'up'; o.mouth = 'wavyP'; o.look = [.3 * sin(v * 9 + i), -.7]; o.lid = 0; break;
      case 'push': o.brow = 'angry'; o.browK = 1; o.mouth = 'tightT'; o.look = [1, .1];
        if (st.shove > 0) { o.mouth = 'gaspP'; burst(M.PUSH.tShove, M.PUSH.tShove + .4); }
        if (v > M.PUSH.ts) { o.brow = 'worried'; o.mouth = 'flatP'; o.look = [.4, .9]; o.fear = .5; o.wide = .6; } break;
    }
    // everybody else flinches when a pane shatters, then stays scared a moment; relief when it holds
    const f = lastFall(v); if (f && id !== f.who && !/fall|crack|jump|step/.test(st.mode)) { const w = v - f.ts;
      if (w >= -.5 && w < 0) { o.fear = Math.max(o.fear, .6); o.wide = 1; o.look = o.look; }
      if (w >= 0 && w < .45) { o.mouth = REACT[(i * 3 + f.fi) % REACT.length]; burst(f.ts, f.ts + .45);   // draft fix (stop-list p.7): five different shocked mouths, not one
        o.wide = 1; o.lid = 0; o.brow = 'up'; }
      else if (w >= .45 && w < 2.4) { o.fear = Math.max(o.fear, .7); o.wide = Math.max(o.wide, .6); o.brow = 'worried'; o.mouth = pick(['wavyP', 'flatP', 'pressP']); o.happy = 0; } }
    return mouthRule(id, i, v, o); }
  const SHOUT_M = ['yellT', 'ohP', 'biteT'], REACT = ['gaspP', 'ohP', 'wheeP', 'biteT', 'clenchP'];
  function mouthRule(id, i, v, o) {
    const L = speakL(id, v);
    if (L) { if (L.cry) { o.mouth = 'ohP'; o.mouthK = .9 + .15 * sin(v * 40); } else { o.mouth = SHOUT_M[(i + Math.round(L.start)) % SHOUT_M.length]; o.mouthK = .6 + .4 * abs(sin(v * 17)); } o.lid = Math.min(o.lid, .5); return o; }
    const open = /^(gaspP|ohP|yellT|gulpT|biteT|clenchP|wheeP|laughP|grinT)$/.test(o.mouth);
    if (open && !(o.burst && v >= o.burst[0] && v < o.burst[1])) { o.mouth = o.happy ? 'smileT' : 'wavyP'; o.mouthK = 1; }
    return o; }
  // draft fix (stop-list p.7): no mouth on more than ~25 % of the faces on screen — the open (burst) mouths too; a speaking face keeps its mouth
  function dedupe(list, v) { const used = {}, vis = list.filter(q => q.vis && q.m), lim = Math.max(1, Math.floor(vis.length * .25)), isOpen = m => /^(gaspP|ohP|yellT|biteT|wheeP|clenchP)$/.test(m);
    const speaking = vis.filter(q => speakL(q.id, v)); for (const q of speaking) used[q.m.mouth] = (used[q.m.mouth] || 0) + 1;
    for (const q of vis) { if (speakL(q.id, v)) continue; const m = q.m.mouth; used[m] = (used[m] || 0) + 1; if (used[m] <= lim) continue;
      const pool = isOpen(m) ? REACT.filter(a => a !== 'yellT') : FAM.filter(a => !(q.m.happy && /wavy|flat/.test(a)) && !(q.m.fear > .5 && /smile|smug|chew/.test(a)));
      const alt = pool.slice().sort((a, b) => (used[a] || 0) - (used[b] || 0))[0]; used[m]--; q.m.mouth = alt; used[alt] = (used[alt] || 0) + 1; } }  // ================= props: sweat, arms (green sleeves)
  const SUIT = '#1E7E62';
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); };
  const sweat = t => (c, rr) => { for (let k = 0; k < 2; k++) { const u = (t * 1.6 + k / 2) % 1; drop(c, (k ? 1 : -.9) * (.5 + .45 * u) * rr, (-.8 + .95 * u * u) * rr, .11 * rr, 1 - u * .6); } };
  const G = (c, ax, ay, hx, hy, s, a, kind) => FUF.glove(c, ax, ay, hx, hy, s, a, kind, { sleeve: SUIT });
  const arms = (kind, t) => (c, rr) => { const s = .42 * rr;
    if (kind === 'cheer') { const w = sin(t * 10) * .18; G(c, .75 * rr, -.25 * rr, (1.15 + w) * rr, -1.15 * rr, s, -.6, 'open'); G(c, -.75 * rr, -.25 * rr, (-1.15 - w) * rr, -1.15 * rr, s, .6, 'open'); }
    else if (kind === 'flail') { const w = sin(t * 26), w2 = cos(t * 23); G(c, .8 * rr, -.1 * rr, (1.3 + .2 * w) * rr, (-.7 + .6 * w) * rr, s, -.4, 'open'); G(c, -.8 * rr, -.1 * rr, (-1.3 - .2 * w2) * rr, (-.7 + .6 * w2) * rr, s, .4, 'open'); }
    else if (kind === 'shove') { G(c, .7 * rr, .1 * rr, 1.45 * rr, -.05 * rr, s, 0, 'open'); G(c, .6 * rr, .35 * rr, 1.4 * rr, .3 * rr, s, 0, 'open'); }
    else if (kind === 'balance') { const w = sin(t * 14) * .25; G(c, .8 * rr, -.1 * rr, 1.45 * rr, (-.15 + w) * rr, s, -.2, 'open'); G(c, -.8 * rr, -.1 * rr, -1.45 * rr, (-.15 - w) * rr, s, .2, 'open'); }
    else if (kind === 'fists') { G(c, .75 * rr, .15 * rr, 1.0 * rr, .55 * rr, s, .3, 'fist'); G(c, -.75 * rr, .15 * rr, -1.0 * rr, .55 * rr, s, -.3, 'fist'); }
    else if (kind === 'urge') { const w = sin(t * 12) * .2; G(c, .75 * rr, -.2 * rr, (1.25 + w) * rr, -.75 * rr, s, -.4, 'open'); } };
  const sun = (c, rr) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(-.5 * rr, -.6 * rr, 0, -.5 * rr, -.6 * rr, 1.2 * rr); g.addColorStop(0, 'rgba(210,230,255,.16)'); g.addColorStop(1, 'rgba(210,230,255,0)'); c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); };
  // ================= one player
  function drawPlayer(c, id, v, st, m) {
    if (st.mode === 'off' || st.mode === 'gone') return;
    const i = idx[id], fit = CLIB.outfit(id, v, 'squid'), air = /jump|fall|step/.test(st.mode) || (st.mode === 'hop' && st.hopU > 0 && st.hopU < 1);
    const br = sin(v * 2.4 + i * 1.3);
    // a soft shadow on the glass / the ledge (not while falling)
    if (st.mode !== 'fall') { const gy = st.mode === 'jump' || st.mode === 'step' || st.mode === 'hop' ? null : st.feet[1];
      if (gy != null) { c.save(); c.fillStyle = 'rgba(20,30,60,.30)'; c.beginPath(); c.ellipse(st.feet[0], gy + 1, R * .95, R * .2, 0, 0, TAU); c.fill(); c.restore(); } }
    const walking = st.mode === 'walk';
    if (!air) { c.save(); c.translate(st.feet[0], st.feet[1] - .96 * R); CLIB.U.sqShoes(c, R, walking ? st.ph * PI : 0, walking ? .9 : 0); c.restore(); }
    const props = [...(fit.props || [])]; if (m.sweat) props.push(sweat(v + i));
    let armK = st.mode === 'fall' && !st.hang ? 'flail' : st.mode === 'cheer' ? 'cheer' : st.mode === 'push' && st.shove > 0 && st.shove < 1 ? 'shove' : st.wob ? 'balance' : null;
    if (st.mode === 'jump' && st.kind === 'push') armK = 'flail';
    if (st.mode === 'lead' && st.kind === 'eyes' && st.eyesShut > .5) armK = 'fists';
    const L = speakL(id, v); if (L && /Hurry|Just go/.test(L.text)) armK = 'urge';
    if (armK) props.push(arms(armK, v + i));
    const under = air ? [(c2, rr) => CLIB.U.sqShoes(c2, rr, st.mode === 'fall' ? v * 9 : 0, st.mode === 'fall' ? .8 : .3)] : [];
    let sx = 1 + .02 * br, sy = 1 - .02 * br;
    const sq = Math.max(st.crouch || 0, st.sq || 0, st.settle ? st.settle * .6 : 0, st.mode === 'land' && st.lu < .18 ? sin(st.lu / .18 * PI) : 0);
    if (sq > 0) { sx *= 1 + .14 * sq; sy *= 1 - .14 * sq; }
    if ((st.mode === 'jump') && st.ju > .1 && st.ju < .9) { sx *= .94; sy *= 1.07; }
    // fix1: the ones waiting fidget — sway from foot to foot, a nervous bounce now and then, a shiver
    let fx = 0, fy = 0, frot = 0; if (st.mode === 'idle') { const h = hash(i * 4.3), ph = v * (1.6 + .9 * h) + i * 1.9; frot = .07 * sin(ph); fx = 2.5 * sin(ph);
      const bp = (v * .45 + h * 3) % 3; if (bp < .5) fy = -7 * abs(sin(bp / .5 * PI * 2)); if (hash(i * 9.1) > .6) fx += .9 * sin(v * 38 + i); }
    c.save(); c.translate(st.x + fx, st.y + fy + (sy < 1 ? R * (1 - sy) : 0)); c.rotate((st.rot || 0) + frot);
    FUF.ball(c, { id, x: 0, y: R, r: R, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, browK: m.browK, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK, happy: m.happy || 0,
      sx, sy, mouthY: 0, under, inside: [sun], props, over: [] });
    const TM = c.getTransform(); c.restore();
    if (window.SQ_FACES) SQ_FACES.push({ id, x: TM.e, y: TM.f, r: R * Math.hypot(TM.a, TM.b), mouth: m.mouth, brow: m.brow, mode: st.mode });
  }
  // ================= guards on both towers, watching the leader (the rifle follows him), never shooting
  const GUARDS = [{ x: 116, y: 414, sym: 'circle' }, { x: 1806, y: 414, sym: 'tri' }];
  function drawGuards(c, v, focus) { for (const g of GUARDS) { const a = Math.atan2(focus[1] - (g.y - 30), focus[0] - g.x); SQA.guard(c, g.x, g.y, 19, { sym: g.sym, aim: a, recoil: 0, t: v }); } GLA.rails(c); }
  // ================= camera
  const camOf = k => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: cl(k.x, hw, 1920 - hw), cy: cl(k.y, hh, 1080 - hh) }; };
  function camAt(v) { const k = window.CAM_FIX || M.cam(v); let sx = 0, sy = 0;
    for (const a of M.FALLS) { const u = v - a.ts; if (u >= 0 && u < .25) { const amp = 5 * (1 - u / .25); sx += amp * sin(u * 150); sy += amp * cos(u * 120); } }   // a short jolt at the shatter
    return { ...k, sx, sy }; }
  // ================= the world
  function drawWorld(c, v) {
    const ST = {}; for (const id of M.IDS) ST[id] = M.state(id, v);
    const a = leaderAt(v), lead = { id: a.who, st: ST[a.who] };
    if (!lead.st || lead.st.mode === 'gone' || lead.st.mode === 'fall') { const C = M.changeAt(v); lead.id = C.line[0]; lead.st = ST[lead.id]; }
    GLA.bg(c, v);
    drawGuards(c, v, lead.st && lead.st.mode !== 'off' ? [lead.st.x, lead.st.y] : [960, 590]);
    const TMx = c.getTransform(), CW = c.canvas.width, CH = c.canvas.height, onScr = (x, y) => { const px = TMx.a * x + TMx.e, py = TMx.d * y + TMx.f; return px > -20 && px < CW + 20 && py > -20 && py < CH + 20; };
    const list = M.IDS.map(id => ({ id, st: ST[id] })).filter(q => q.st.mode !== 'off' && q.st.mode !== 'gone');
    for (const q of list) { q.m = mood(q.id, v, q.st, lead); q.vis = onScr(q.st.x, q.st.y); }
    dedupe(list, v);
    const P = M.panes(v);
    // falling players (below the glass plane) behind the bridge; then the bridge; the shards; the standing players
    for (const q of list) if (q.st.mode === 'fall') drawPlayer(c, q.id, v, q.st, q.m);
    GLA.bridge(c, v, P);
    for (const f of M.FALLS) if (v >= f.ts && v < f.ts + 2.2) GLA.shards(c, GLA.corners(f.row, f.lane), f, v - f.ts);
    const stand = list.filter(q => q.st.mode !== 'fall').sort((p, q) => p.st.feet[1] - q.st.feet[1] || p.st.x - q.st.x);
    for (const q of stand) drawPlayer(c, q.id, v, q.st, q.m);
  }
  function draw(c, v, s = 1) {
    const cam = camAt(v), q = camOf(cam);
    c.setTransform(s * q.z, 0, 0, s * q.z, s * (960 - q.cx * q.z + (cam.sx || 0)), s * (540 - q.cy * q.z + (cam.sy || 0))); if (window.TL && TL.cam) TL.cam(q.z);
    drawWorld(c, v);
    if (!window.NO_OVERLAY) overlay(c, v, s);
  }
  function overlay(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0);
    const a = leaderAt(v), C = M.changeAt(v);
    if (v >= 5.4) GLA.board(c, v, { order: M.ORDER, out: OUT, alpha: ease.o(seg(v, 5.4, 6.0)), timer: M.timerLeft(v), lead: v >= M.T_START && v < M.FIN.t ? (OUT[a.who] && v >= a.ts ? C.line[0] : a.who) : null });
    GLA.drawPanel(c, v, M.ORDER);
    GLA.card(c, v, M.T_LEFT2, 2, 960, 860);
  }
  // ================= timeline meta for tools/stoplist_long.mjs
  function tlMeta() {
    const actions = [], effects = [];
    for (const a of M.ATT) { actions.push({ start: a.tj - (a.kind === 'tiptoe' || a.kind === 'push' ? 0 : .3), end: a.tl + .15, name: `${a.who} ${a.kind === 'tiptoe' ? 'steps' : 'jumps'} to row ${a.row + 1}` });
      if (!a.ok) { effects.push({ start: a.tc, end: a.ts, name: `the crack runs over the pane (${a.who})` }, { start: a.ts, end: a.ts + .35, name: 'the pane shatters' });
        actions.push({ start: a.ts, end: a.ts + 1.45, name: `${a.who} falls through` }); }
      if (a.kind === 'wobble') actions.push({ start: a.tl, end: a.tc, name: `${a.who} wobbles on the landing` });
      if (a.kind === 'runup') actions.push({ start: a.tj - 1.25, end: a.tj, name: `${a.who} backs up and runs` }); }
    for (let k = 1; k < M.CH.length; k++) { const C = M.CH[k]; C.line.forEach((id, n) => { const st = C.from[id] ?? (C.R0 - n), d = C.R0 - n - st; if (d > 0) actions.push({ start: C.t + .12 + .2 * Math.min(n, 6), end: C.t + .12 + .2 * Math.min(n, 6) + d * M.STEP, name: `${id} hops forward ×${d}` }); }); }
    if (M.PUSH) actions.push({ start: M.PUSH.tHop, end: M.PUSH.tHop + M.STEP, name: `${M.PUSH.pusher} hops onto the leader's pane` }), effects.push({ start: M.PUSH.tShove, end: M.PUSH.tj, name: 'the shove' });
    effects.push({ start: .6, end: 6.0, name: 'the draw panel' });
    const cuts = M.CUTS.slice();
    return { end: DUR, cuts, scenes: cuts, firstEvent: M.EVENTS[0].t, title: { present: false, required: false }, actions, effects, events: M.EVENTS, mustSee: [],
      dead: M.FALLS.map(a => ({ id: a.who, t: a.ts })), speech: speech().map(L => ({ who: L.who, start: L.start, end: L.end })) };
  }
  return { draw, tlMeta, camAt, DUR, mood, OUT };
})();
