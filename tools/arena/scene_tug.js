// tools/arena/scene_tug.js — long_squid_g2 «TUG OF WAR» (150 s): draws the game from tools/arena/tug_model.js (TUGM) — the hall with the pit,
// the guards on both towers (watching, never shooting), the rope through the players' hands (green sleeves, fists round the rope, the rope at
// the middle of the ball), the red mark, the axe on its pistons, the chain falls (tilt down after team 2; the view from the bottom of the pit
// for team 3), the board with the 4 teams, the team draw, the cards. API like scene_squid: draw(c, v, s), tlMeta(), DUR.
window.TUG = (() => {
  const T = TUGM, { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const eo = ease.o, eio = ease.io, seg = (t, a, b) => cl((t - a) / (b - a)), R = T.R, DUR = T.DUR;
  const idx = Object.fromEntries(T.IDS.map((id, i) => [id, i]));
  const SUIT = '#1E7E62';
  const OUT = {}; for (const m of T.M) for (const q of T.CHAIN[m.n]) OUT[q.id] = q.over + .9;   // the board crosses a flag ~1 s after its fall starts
  const speech = () => window.SQUID_SPEECH || T.SPEECH;
  const speakL = (id, v) => speech().find(L => L.who === id && v >= L.start - .03 && v <= L.end + .03);
  // ================= moods
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const FAM = [['smileT', 'smugP', 'pressP', 'hmP', 'puffP', 'tightT', 'flatP', 'wavyP', 'chewT'], ['gaspP', 'ohP', 'yellT']];
  function mood(id, v, st) {
    const { team: t, k } = T.WHO[id], s = T.s_(t), i = idx[id], m = t <= 2 ? T.M[0] : T.M[1];
    const o = { mouth: 'pressP', brow: 'up', browK: .6, lid: blink(i, v), look: [-s * .6, 0], wide: 0, fear: 0, jit: [0, 0], sweat: 0, mouthK: 1, happy: 0 };
    const pick = (list, per = 3.5) => list[(i * 3 + Math.floor(v / per + hash(i) * 2)) % list.length];
    const burst = (a, b) => { o.burst = [a, b]; };
    switch (st.mode) {
      case 'walk': o.mouth = pick(['smugP', 'hmP', 'smileT', 'pressP', 'flatP', 'tightT', 'puffP']); o.brow = i % 3 ? 'up' : 'angry'; o.look = [st.dir * .7, .1];
        if (hash(i * 2.2) > .62) { o.fear = .25; o.mouth = 'wavyP'; o.look = [st.dir * .4, .45]; o.brow = 'worried'; }   // a nervous glance at the pit
        if (t === 3 && v < 75) { o.mouth = pick(['smugP', 'smileT', 'hmP', 'smugP']); o.brow = 'up'; o.fear = 0; }   // the strong team walks in cocky
        if (t === 1 && st.back) { o.mouth = pick(['smileT', 'smugP', 'hmP']); o.happy = 1; o.fear = 0; o.brow = 'up'; }
        break;
      case 'pick': o.mouth = pick(['pressP', 'tightT', 'hmP', 'flatP']); o.look = [-s * .3, .6]; o.brow = 'angry'; break;
      case 'pull': case 'slipped': { const g = st.gain || 0;
        if (g > .15) { o.brow = 'angry'; o.browK = .9; o.mouth = pick(['tightT', 'pressP', 'smugP', 'puffP', 'hmP']); o.sweat = hash(i * 6.1) > .6 ? 1 : 0; }
        else if (g < -.15) { o.brow = 'worried'; o.fear = .35 + .3 * hash(i); o.wide = .6; o.mouth = pick(['wavyP', 'flatP', 'puffP', 'pressP', 'tightT']); o.sweat = 1; o.jit = [.03 * R * sin(v * 47 + i), .02 * R * cos(v * 41 + i)]; o.look = [-s * .4, .35]; }
        else { o.brow = 'angry'; o.browK = .8; o.mouth = pick(['puffP', 'tightT', 'pressP', 'wavyP', 'flatP', 'hmP']); o.sweat = hash(i * 3.3) > .5 ? 1 : 0; o.jit = [.02 * R * sin(v * 53 + i), 0]; o.lid = Math.max(o.lid, .25); }
        if (m.n === 2 && t === 3 && v < 88.5 && g > .05) { o.mouth = pick(['smugP', 'smileT', 'tightT', 'hmP']); o.brow = 'up'; o.sweat = 0; }   // T3 drags T4: overconfident
        if (m.n === 2 && t === 4 && v >= 76 && v < m.lean[0] && g < -.02) { o.brow = 'worried'; o.fear = .3 + .3 * hash(i); o.wide = .5; o.mouth = pick(['wavyP', 'flatP', 'puffP', 'pressP', 'tightT']); o.sweat = 1; o.look = [-s * .4, .3]; }   // fix1: the slow drag
        if (m.n === 2 && t === 4 && v >= m.lean[0] && v < m.yank[0]) { o.brow = 'angry'; o.browK = 1; o.fear = 0; o.wide = 0; o.jit = [0, 0]; o.mouth = pick(['pressP', 'tightT', 'puffP', 'flatP']); o.look = [-s * .8, -.05]; o.sweat = hash(i) > .4 ? 1 : 0; }
        if (m.n === 2 && t === 3 && v >= m.lean[1] && v < m.lean[1] + 2.6) { o.brow = 'up'; o.mouth = pick(['hmP', 'flatP', 'wavyP']); o.wide = .5; o.look = [-s * .9, 0]; o.fear = .1; }   // the rope froze: puzzled
        if (m.n === 2 && t === 3 && v >= m.steps[0][0] && v < m.yank[0]) { o.wide = 1; o.brow = 'up'; o.mouth = 'wavyP'; o.fear = .4 + .4 * (st.nod || 0); o.look = [-s * .3, .5 * (st.nod || 0)]; o.jit = [.04 * R * sin(v * 60 + i), .03 * R * cos(v * 55 + i)]; }   // the rope gives: they pitch forward
        if (m.n === 2 && t === 4 && v >= m.yank[0]) { o.fear = 0; o.wide = 0; o.brow = 'angry'; o.mouth = pick(['tightT', 'pressP', 'smugP', 'puffP']); }
        if (m.n === 1 && t === 2 && k === 0 && v >= 60.0) { o.fear = 1; o.wide = 1; o.mouth = 'wavyP'; o.brow = 'worried'; o.look = [-s * .5, .8]; o.jit = [.05 * R * sin(v * 70), .03 * R * cos(v * 63)]; }   // CA at the edge
        if (m.n === 2 && t === 4 && k === 0 && v >= 85.8 && v < 89.2) { o.fear = .9; o.wide = 1; o.mouth = 'wavyP'; o.look = [-s * .4, .85]; }   // GR's toes at the edge
        if (st.mode === 'slipped') { const u = st.slipU; if (u < .45) { o.mouth = 'gaspP'; burst(m.slip.t, m.slip.t + .4); o.wide = 1; o.lid = 0; o.brow = 'up'; } else { o.mouth = u < 1.8 ? 'puffP' : 'tightT'; o.brow = 'worried'; o.sweat = 1; } }
        break; }
      case 'pitch': o.mouth = 'gaspP'; burst(m.yank[0], m.yank[0] + .42); o.wide = 1; o.lid = 0; o.brow = 'up'; o.fear = .8; o.look = [-s * .2, .7]; break;
      case 'belly': o.brow = 'worried'; o.fear = .6 + .3 * hash(i); o.wide = .8; o.mouth = pick(['wavyP', 'flatP', 'puffP', 'pressP']); o.sweat = 1; o.look = [-s * .7, .1]; o.jit = [.03 * R * sin(v * 50 + i), 0];
        if (st.tryUp > .2) { o.mouth = 'tightT'; o.brow = 'angry'; } break;
      case 'drag': case 'teeter': o.fear = 1; o.wide = 1; o.brow = 'up'; o.mouth = pick(['wavyP', 'flatP', 'wavyP']); o.look = [-s * .4, .8]; o.jit = [.05 * R * sin(v * 70 + i), .04 * R * cos(v * 66 + i)]; o.sweat = 1; break;
      case 'fall': o.fear = 1; o.wide = 1; o.brow = 'up'; o.mouth = 'wavyP'; o.look = [.3 * sin(v * 9 + i), -.6]; o.lid = 0; break;
      case 'tumble': { const u = v - m.tc; if (u < .35) { o.mouth = 'ohP'; burst(m.tc, m.tc + .35); o.wide = 1; o.brow = 'up'; } else { o.mouth = pick(['smileT', 'hmP', 'puffP', 'smugP']); o.brow = 'up'; o.happy = .5; } o.look = [-s * .3, -.2]; break; }
      case 'cheer': o.happy = 1; o.brow = 'up'; o.mouth = pick(['smileT', 'smugP', 'hmP', 'smileT', 'chewT']); o.look = [.3 * sin(v * 1.3 + i), -.3];
        if (t === 4 && v >= 136.5) { o.mouth = pick(['puffP', 'smileT', 'smugP', 'hmP']); o.lid = Math.max(o.lid, .35); o.happy = .6; } break;
      case 'idle': o.happy = .6; o.brow = 'up'; o.mouth = pick(['smileT', 'smugP', 'puffP', 'hmP']); o.look = [.5, -.1]; o.lid = Math.max(o.lid, .2); break;
    }
    return mouthRule(id, i, v, o, st);
  }
  const CHANT_M = ['yellT', 'ohP', 'biteT', 'gaspP', 'wheeP'];
  function mouthRule(id, i, v, o, st) {
    const L = speakL(id, v);
    if (L) { if (L.cry) { o.mouth = 'ohP'; o.mouthK = .9 + .15 * sin(v * 40); } else { o.mouth = L.text === 'Pull!' ? CHANT_M[(i * 2 + Math.round(L.start)) % CHANT_M.length] : 'yellT'; o.mouthK = .6 + .4 * abs(sin(v * 17)); } o.lid = Math.min(o.lid, .5); return o; }   // draft fix: a team chant — 5 different shouting mouths (stop-list p.7: ≤30 % the same)
    const open = /^(gaspP|ohP|yellT|gulpT|biteT|clenchP|wheeP|laughP|grinT)$/.test(o.mouth);
    if (open && !(o.burst && v >= o.burst[0] && v < o.burst[1])) { o.mouth = o.happy ? 'smileT' : 'wavyP'; o.mouthK = 1; }
    return o; }
  function dedupe(list) { const used = {}, vis = list.filter(q => q.vis && q.m), lim = Math.max(1, Math.floor(vis.length * .2));
    for (const q of vis) { const m = q.m.mouth; if (/^(yellT|ohP|gaspP)$/.test(m)) continue; used[m] = (used[m] || 0) + 1; if (used[m] <= lim) continue;
      const fam = FAM[0], alt = fam.filter(a => !(q.m.happy && /wavy|flat/.test(a))).sort((a, b) => (used[a] || 0) - (used[b] || 0))[0]; used[m]--; q.m.mouth = alt; used[alt] = (used[alt] || 0) + 1; } }
  // ================= small props: sweat drops, green-sleeved arms
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); };
  const sweat = t => (c, rr) => { for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i / 2) % 1; drop(c, (i ? 1 : -.9) * (.5 + .45 * u) * rr, (-.8 + .95 * u * u) * rr, .11 * rr, 1 - u * .6); } };
  const G = (c, ax, ay, hx, hy, s, a, kind) => FUF.glove(c, ax, ay, hx, hy, s, a, kind, { sleeve: SUIT });
  const arms = (kind, t) => (c, rr) => { const s = .42 * rr;
    if (kind === 'cheer') { const w = sin(t * 10) * .18; G(c, .75 * rr, -.25 * rr, (1.15 + w) * rr, -1.15 * rr, s, -.6, 'open'); G(c, -.75 * rr, -.25 * rr, (-1.15 - w) * rr, -1.15 * rr, s, .6, 'open'); }
    else if (kind === 'wave') { const w = sin(t * 9) * .3; G(c, .75 * rr, -.2 * rr, (1.2 + w * .3) * rr, (-1.1 + w * .2) * rr, s, -.5 + w, 'open'); }
    else if (kind === 'flail') { const w = sin(t * 26), w2 = cos(t * 23); G(c, .8 * rr, -.1 * rr, (1.3 + .2 * w) * rr, (-.7 + .6 * w) * rr, s, -.4, 'open'); G(c, -.8 * rr, -.1 * rr, (-1.3 - .2 * w2) * rr, (-.7 + .6 * w2) * rr, s, .4, 'open'); } };
  const sun = (c, rr) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(-.5 * rr, -.6 * rr, 0, -.5 * rr, -.6 * rr, 1.2 * rr); g.addColorStop(0, 'rgba(255,240,200,.14)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); };
  // ================= the rope(s) at time v → polylines (world)
  const FLOOR = T.FLOOR_Y + 3, mid = (a, b, dy) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy];
  function handPts(id, v, st) { const { team: t } = T.WHO[id], s = T.s_(t), y = st.mode === 'pick' ? lerp(FLOOR, st.y - 3, st.lift) : st.y - 3;
    const bx = st.x + s * 1.06 * R, fx = st.x - s * 1.06 * R; return { back: [bx, y + (st.mode === 'belly' || st.mode === 'pitch' ? 4 : 0)], front: [fx, y + (st.mode === 'belly' || st.mode === 'pitch' ? 4 : 0)] }; }
  const LYING = [[190, FLOOR], [470, FLOOR + 2], [T.EDGE_L - 4, FLOOR - 3], [T.EDGE_L + 40, 650], [960, 712], [T.EDGE_R - 40, 650], [T.EDGE_R + 4, FLOOR - 3], [1450, FLOOR + 2], [1730, FLOOR]];
  function tail(p, s) { return [[p[0] + s * 42, p[1] + 2], [p[0] + s * 92, FLOOR], [p[0] + s * 150, FLOOR + 2]]; }
  function ropes(v, ST) {
    const out = [], hooks = null; let markAt = null;
    // new rope for match 2 lowered on two hooks (68.2 → 70.4), the hooks open and rise (70.4 → 71.4)
    const low = [68.2, 70.4];
    for (const m of T.M) {
      const L = T.TEAMS[m.L], Rr = T.TEAMS[m.R];
      if (v < m.pick[0]) { if (m.n === 1 || v >= low[1]) { out.push({ pts: LYING }); markAt = [960, 712]; }
        else if (m.n === 2 && v >= low[0]) { const u = eio(seg(v, low[0], low[1])), y = lerp(-60, FLOOR - 40, u); const pts = [[190, y + 30], [560, y], [960, y + 22], [1360, y], [1730, y + 30]];
          out.push({ pts, hooks: [[560, y], [1360, y]] }); markAt = [960, y + 22]; }
        continue; }
      if (v < m.tc) {   // held: through every hand, a tail behind each rear player, taut (or slack) over the pit
        const hs = id => handPts(id, v, ST[id]); const pL = [], pR = [];
        for (let k = L.length - 1; k >= 0; k--) { const h = hs(L[k]); pL.push(h.back, h.front); }
        for (let k = 0; k < Rr.length; k++) { const h = hs(Rr[k]); pR.push(h.front, h.back); }
        const lift = ST[L[0]].mode === 'pick' ? ST[L[0]].lift : 1, slack = m.steps ? m.steps.reduce((a, [x, y]) => a + (v >= x && v < y + .25 ? sin(seg(v, x, y + .25) * PI) : 0), 0) : 0;
        const sag = lerp(110, 3, lift) + 16 * slack, mp = mid(pL[pL.length - 1], pR[0], sag);
        const pts = [...tail(pL[0], -1).reverse(), ...pL, mp, ...pR, ...tail(pR[pR.length - 1], 1)];
        out.push({ pts }); const D = T.ropeD(v), mx = T.CX + D; markAt = [mx, ropeYAt(pts, mx)]; continue; }
      // after the cut: the losers' piece (through the hands, over the edge, down the fallers) + the winners' piece (dropped on the floor)
      if (m.n === 2 || v < m.tc + 12) {
        const lose = T.TEAMS[m.lose], ls = T.s_(m.lose), edge = ls > 0 ? T.EDGE_R : T.EDGE_L, u = seg(v, m.tc, m.tc + .6);
        const pts = []; let anyPlat = false, lastFall = null;
        const ch = T.CHAIN[m.n];
        for (const q of ch) { const st = ST[q.id]; if (st.mode === 'gone') continue;
          if (st.mode === 'fall') { pts.push([st.x, st.y]); lastFall = st; }
          else { if (!anyPlat) { if (lastFall) pts.push([edge, T.ROPE_Y + 2]); else pts.push([edge - ls * 14, T.ROPE_Y + 170 * eo(u)], [edge, T.ROPE_Y + 2]); }
            anyPlat = true; const h = handPts(q.id, v, st); pts.push(h.front, h.back); } }
        if (pts.length && lastFall && pts.length >= 1) pts.unshift([pts[0][0] + 6, pts[0][1] + 60]);   // the free end hangs below the first faller
        if (anyPlat) pts.push(...tail(pts[pts.length - 1], ls)); else if (lastFall) pts.push([lastFall.x - 10, lastFall.y - 70]);
        if (m.n === 1 || !(v >= T.PIT[0] && v < T.PIT[1])) if (pts.length > 1) out.push({ pts });
        // winners: their piece lies on the floor in front of them; the cut end springs back over the edge and hangs into the pit
        const win = T.TEAMS[m.win], ws = T.s_(m.win), wedge = ws > 0 ? T.EDGE_R : T.EDGE_L;
        const xs = win.map(id => ST[id]).filter(q => q.mode !== 'off').map(q => q.x); if (xs.length) {
          const far = ws > 0 ? Math.max(...xs) : Math.min(...xs), near = ws > 0 ? Math.min(...xs) : Math.max(...xs), walking = win.some(id => ST[id].mode === 'walk');
          const w = [[far + ws * 60, FLOOR + 2], [far, FLOOR + 3], [lerp(far, near, .5), FLOOR + 4], [near, FLOOR + 3]];
          const end0 = [960, T.ROPE_Y], end1 = walking ? [near - ws * 50, FLOOR + 3] : [wedge - ws * 12, 640], k = eo(u);
          if (walking) w.push(end1); else w.push([wedge + ws * 4, FLOOR - 3], [lerp(end0[0], end1[0], k), lerp(end0[1], end1[1], k) + 30 * sin(k * PI)]);
          out.push({ pts: w }); markAt = w[w.length - 1]; } }
    }
    return { list: out, markAt };
  }
  function ropeYAt(pts, x) { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return lerp(y0, y1, (x - x0) / (x1 - x0)); } return T.ROPE_Y; }
  // ================= one player
  function drawPlayer(c, id, v, st, m) {
    if (st.mode === 'off' || st.mode === 'gone') return;
    const { team: t, k } = T.WHO[id], s = T.s_(t), i = idx[id], fit = CLIB.outfit(id, v, 'squid');
    const onPlat = !/fall/.test(st.mode), lying = /belly|pitch|tumble|slipped|fall/.test(st.mode) || (st.mode === 'drag' && st.chain && st.chain.m === 2) || st.mode === 'teeter' && st.chain && st.chain.m === 2;
    const br = sin(v * 2.4 + i * 1.3);
    // shadow on the platform
    if (onPlat) { c.save(); c.fillStyle = 'rgba(30,30,40,.28)'; c.beginPath(); c.ellipse(st.x, (st.feet ? st.feet[1] : st.y + R) + 1, R * (lying ? 1.3 : 1.0), R * .2, 0, 0, TAU); c.fill(); c.restore(); }
    // planted shoes (standing, pulling, walking): in the world, flat on the floor; lying/falling: drawn with the body
    const walking = st.mode === 'walk' || (st.mode === 'cheer' && st.sp > 3), standShoes = !lying;
    if (standShoes && st.shoes) {   // fix1 (T4 leaning back / stepping): two green legs from the hips to the shoes, each shoe on its own (a step lifts it)
      const ca = cos(st.rot || 0), sa = sin(st.rot || 0);
      st.shoes.forEach((p, n) => { const side = n ? s : -s, lx = side * .3 * R, ly = .7 * R, hx = st.x + lx * ca - ly * sa, hy = st.y + lx * sa + ly * ca;
        c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .36 * R + 3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(p[0], p[1] - .14 * R); c.stroke();
        c.strokeStyle = SUIT; c.lineWidth = .36 * R; c.stroke(); c.restore();
        c.save(); c.translate(p[0] - side * .36 * R, p[1] - .96 * R); CLIB.U.sqShoes(c, R, 0, 0, { only: side }); c.restore(); }); }
    else if (standShoes) { c.save(); c.translate(st.feet[0], st.feet[1] - .96 * R); if (st.step) c.translate(-s * 10 * st.step, -4 * st.step); CLIB.U.sqShoes(c, R, walking ? st.ph * PI : (st.mode === 'pull' ? sin(v * 7 + i) * .4 : 0), walking ? .9 : st.step ? st.step : 0); c.restore(); }
    const props = [...(fit.props || [])]; if (m.sweat) props.push(sweat(v + i));
    const armK = st.hands === 'cheer' ? (st.mode === 'cheer' && t === 4 && v >= 129.6 && v < 134 ? 'wave' : 'cheer') : st.hands === 'flail' ? 'flail' : null;
    if (armK && !(t === 4 && v >= 136.5 && st.mode === 'cheer')) props.push(arms(armK, v + i));
    const under = lying ? [(c2, rr) => CLIB.U.sqShoes(c2, rr, st.mode === 'fall' ? v * 9 : 0, st.mode === 'fall' ? .8 : 0)] : [];
    let bob = walking ? abs(sin(st.ph * PI)) * 5 : 0, sx = 1 + .02 * br, sy = 1 - .02 * br;
    if (st.mode === 'cheer' && t === 4 && v >= 122.2 && v < 126.0) bob += 14 * abs(sin((v - 122.2) * 6 + k));   // T4 jumps for joy
    if (st.mode === 'cheer' && t === 4 && v >= 136.5) { const u = v - 136.5 - .1 * k; if (u > 0 && u < .35) { sy *= 1 - .12 * sin(u / .35 * PI); sx *= 1 + .1 * sin(u / .35 * PI); } }   // plop down, tired
    if (st.mode === 'pull' && (st.gain || 0) < -.15) { sx *= 1.03; sy *= .97; }
    c.save(); c.translate(st.x, st.y - bob); c.rotate(st.rot || 0);
    FUF.ball(c, { id, x: 0, y: R, r: R, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, browK: m.browK, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK, happy: m.happy || 0,
      sx, sy, mouthY: 0, under, inside: [sun], props, over: [] });
    const TM = c.getTransform(); c.restore();
    if (window.SQ_FACES) SQ_FACES.push({ id, x: TM.e, y: TM.f, r: R * Math.hypot(TM.a, TM.b), mouth: m.mouth, brow: m.brow, mode: st.mode });
    // the arms on the rope: from the shoulders to two fists round the rope at the ball's middle height (one on each side)
    if (st.hands === 'rope') { const h = handPts(id, v, st), ca = cos(st.rot || 0), sa = sin(st.rot || 0), sh = (lx, ly) => [st.x + lx * ca - ly * sa, st.y - bob + lx * sa + ly * ca];
      for (const [hp, side] of [[h.back, s], [h.front, -s]]) { const [ax, ay] = sh(side * .72 * R, .18 * R); G(c, ax, ay, hp[0], hp[1], .42 * R, PI / 2 - side * .35, 'fist'); } }
  }
  // ================= guards: on both towers, watching (the rifle follows the action), never shooting
  const GUARDS = [{ x: 127, y: 412, sym: 'circle' }, { x: 1793, y: 412, sym: 'tri' }];
  function drawGuards(c, v, focus) { for (const g of GUARDS) { const a = Math.atan2(focus[1] - (g.y - 30), focus[0] - g.x); SQA.guard(c, g.x, g.y, 19, { sym: g.sym, aim: a, recoil: 0, t: v }); } TGA.rails(c); }
  // ================= camera
  const camOf = (k, ymax = 1080) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: cl(k.x, hw, 1920 - hw), cy: cl(k.y, hh, ymax - hh) }; };
  const TILT = [63.6, 68.6];
  function camAt(v) { const k = window.CAM_FIX || T.cam(v); let sx = 0, sy = 0;
    for (const m of T.M) { const u = v - m.tc; if (u >= 0 && u < .3) { const a = 9 * (1 - u / .3); sx += a * sin(u * 140); sy += a * cos(u * 110); } }   // the chop
    return { ...k, sx, sy }; }
  // ================= the world
  function drawWorld(c, v, cam) {
    const ST = {}; for (const id of T.IDS) ST[id] = T.state(id, v);
    const vis = camOf(cam, v >= TILT[0] && v < TILT[1] ? 1980 : 1080);
    TGA.bg(c); TGA.below(c, vis.cy - 540 / vis.z, vis.cy + 540 / vis.z, v);
    // the guards look at the rope's middle; at a fall: into the pit
    const fallNow = T.M.some(m => v >= m.tc && v < m.tc + 4), focus = fallNow ? [960, 820] : [T.CX + T.ropeD(v), T.ROPE_Y];
    drawGuards(c, v, focus);
    const RP = ropes(v, ST);
    // hooks + cables of the new rope
    for (const q of RP.list) if (q.hooks) for (const [hx, hy] of q.hooks) { c.strokeStyle = '#2A2E35'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx, 50); c.lineTo(hx, hy - 14); c.stroke(); hook(c, hx, hy); }
    { const u = seg(v, 70.4, 71.4); if (u > 0 && u < 1) for (const hx of [560, 1360]) { const hy = lerp(FLOOR - 40, -40, eio(u)); c.strokeStyle = '#2A2E35'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx, 50); c.lineTo(hx, hy - 14); c.stroke(); hook(c, hx, hy, 1); } }
    // the players: list with moods, deduped among the faces on screen
    const TMx = c.getTransform(), CW = c.canvas.width, CH = c.canvas.height, onScr = (x, y) => { const px = TMx.a * x + TMx.e, py = TMx.d * y + TMx.f; return px > -20 && px < CW + 20 && py > -20 && py < CH + 20; };
    const list = T.IDS.map(id => ({ id, st: ST[id] })).filter(q => q.st.mode !== 'off' && q.st.mode !== 'gone');
    for (const q of list) { q.m = mood(q.id, v, q.st); q.vis = onScr(q.st.x, q.st.y); }
    dedupe(list);
    // ropes behind the players (they hold them at their middle; the fists are drawn over the rope)
    for (const q of RP.list) TGA.rope(c, q.pts);
    if (RP.markAt) TGA.mark(c, RP.markAt[0], RP.markAt[1], v);
    list.sort((a, b) => (a.st.feet ? a.st.feet[1] : 2000) - (b.st.feet ? b.st.feet[1] : 2000) || a.st.x - b.st.x);
    for (const q of list) drawPlayer(c, q.id, v, q.st, q.m);
    // the axe in front of the rope, the chop
    const ax = T.axe(v); TGA.axe(c, ax.drop, ax.shake, v);
    for (const m of T.M) TGA.chop(c, 960, T.ROPE_Y, (v - m.tc) / .5);
    // the speaker talks
    const sp = speech().find(L => L.who === 'SPK' && v >= L.start && v <= L.end); TGA.speakerWaves(c, v, sp ? 1 : 0);
  }
  function hook(c, x, y, open = 0) { c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 12, -PI * .1, PI * (1.1 - .4 * open)); c.stroke();
    c.strokeStyle = '#9AA2AC'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#5A616C'; c.fillRect(-6, -22, 12, 10); c.restore(); }
  // ================= the pit view (match 2): looking up from the bottom, team 3 falls toward the camera holding its rope
  function drawPit(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0); const sh = v < T.PIT[0] + .4 ? 3 * (1 - seg(v, T.PIT[0], T.PIT[0] + .4)) : 0; TGA.pitBack(c, v, sh);
    const ch = T.CHAIN[2], shown = T.pitFallers(v);   // fix1: the geometry is in the model (checked by squid_g2_check)
    // the losers' rope: through the fallers in chain order, the rest still up on the left lip (thicker as it comes closer)
    const ord = shown.slice().sort((a, b) => a.q.k - b.q.k), pts = ord.map(o => [o.x, o.y]); const upNext = ch.find(q => v < q.over - T.PITF.lipT);
    if (upNext) pts.push([T.slitX(560, 0) + 6, 560]);
    if (pts.length > 1) TGA.rope(c, pts, { w: 10 + 2 * Math.min(6, Math.max(...ord.map(o => o.sc))), shadow: false });
    for (const o of shown) { const id = o.q.id, i = idx[id], rr = R * o.sc * 1.2;
      const m = mouthRule(id, i, v, { mouth: 'wavyP', brow: 'up', lid: 0, look: [.2 * sin(v * 7 + i), .3], wide: 1, fear: 1, jit: [0, 0], happy: 0, mouthK: 1 }, {});
      c.save(); c.translate(o.x, o.y); c.rotate(o.rot); c.scale(o.sc, o.sc);
      FUF.ball(c, { id, x: 0, y: R, r: R, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: [0, 0], fear: m.fear, mouth: m.mouth, mouthK: m.mouthK, happy: 0, sx: 1, sy: 1, mouthY: 0,
        under: [(c2, r2) => CLIB.U.sqShoes(c2, r2, v * 9, .8)], inside: [sun], props: [...(CLIB.outfit(id, v, 'squid').props || []), arms('flail', v + i)], over: [] });
      if (window.SQ_FACES) { const TM = c.getTransform(); SQ_FACES.push({ id, x: TM.e, y: TM.f, r: rr, mouth: m.mouth, mode: 'fall' }); }
      c.restore(); void rr; }
  }
  // ================= draw one frame
  function draw(c, v, s = 1) {
    const cam = camAt(v);
    if (cam.pit && !window.CAM_FIX) { drawPit(c, v, s); if (window.TL && TL.cam) TL.cam(1); }
    else { const q = camOf(cam, v >= TILT[0] && v < TILT[1] ? 1980 : 1080);
      c.setTransform(s * q.z, 0, 0, s * q.z, s * (960 - q.cx * q.z + (cam.sx || 0)), s * (540 - q.cy * q.z + (cam.sy || 0))); if (window.TL && TL.cam) TL.cam(q.z);
      drawWorld(c, v, cam); }
    if (!window.NO_OVERLAY) overlay(c, v, s);
    for (const tc of T.PIT) { const u = v - tc; if (u >= 0 && u < .12) { c.setTransform(s, 0, 0, s, 0, 0); c.fillStyle = `rgba(255,255,255,${.35 * (1 - u / .12)})`; c.fillRect(0, 0, 1920, 1080); } }
  }
  function overlay(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0);
    const active = v < 68.2 ? [1, 2] : v >= 70.8 && v < 122.2 ? [3, 4] : null;
    if (v >= 6.6) TGA.board(c, v, { teams: T.TEAMS, out: OUT, active, alpha: ease.o(seg(v, 6.6, 7.2)) });
    TGA.drawPanel(c, v, T.TEAMS);
    TGA.card(c, v, 68.2, 27, 960, 840, 70.6);
    TGA.card(c, v, 135.0, 18, 960, 840);   // fix2: was 144.2
  }
  // ================= timeline meta for tools/stoplist_long.mjs
  function tlMeta() {
    const actions = [], effects = [];
    for (const m of T.M) { actions.push({ start: m.walk[0], end: m.walk[1], name: `teams ${m.L} + ${m.R} walk in` }, { start: m.pick[0], end: m.pick[1], name: 'they pick up the rope' });
      for (let i = 0; i < m.keys.length - 1; i++) { const [a, da] = m.keys[i], [b, db] = m.keys[i + 1]; if (da !== db && b - a >= .8) actions.push({ start: a, end: b, name: `the rope moves ${da} → ${db}` }); else if (da !== db) effects.push({ start: a, end: b, name: `a jerk / a step of the rope ${da} → ${db}` }); }
      actions.push({ start: m.tr, end: m.tr + T.AXE.shake + T.AXE.fall, name: 'the axe: released, falls, cuts' }); effects.push({ start: m.tc, end: m.tc + .5, name: 'the chop flash + camera jolt' });
      for (const q of T.CHAIN[m.n]) actions.push({ start: q.over, end: q.over + 1.9, name: `${q.id} falls into the pit` });
      if (m.steps) for (const [a, , c2] of m.steps) actions.push({ start: a, end: c2, name: 'T4 one step forward' });
      if (m.lean) actions.push({ start: m.lean[0], end: m.lean[1], name: 'T4 leans back as one' });
      if (m.yank) effects.push({ start: m.yank[0], end: m.yank[1], name: 'the yank: T3 pitched forward' });
      if (m.slip) { effects.push({ start: m.slip.t, end: m.slip.t + .45, name: 'CI slips' }); actions.push({ start: m.slip.t + 1.8, end: m.slip.t + 2.6, name: 'CI gets up' }); } }
    actions.push({ start: 68.2, end: 70.4, name: 'the new rope lowered' }, { start: T.T1OFF[0], end: T.T1OFF[1], name: 'T1 walks off' }, { start: T.T1BACK[0], end: T.T1BACK[1], name: 'T1 walks back' });
    effects.push({ start: 1.0, end: 7.2, name: 'the team draw panel' });
    const cuts = T.CUTS.slice();
    return { end: DUR, cuts, scenes: cuts, firstEvent: T.EVENTS[0].t, title: { present: false, required: false }, actions, effects, events: T.EVENTS, mustSee: [],
      dead: T.M.flatMap(m => T.CHAIN[m.n].map(q => ({ id: q.id, t: q.over }))), speech: speech().map(L => ({ who: L.who, start: L.start, end: L.end })) };
  }
  return { draw, tlMeta, camAt, DUR, mood, ropes, OUT };
})();
