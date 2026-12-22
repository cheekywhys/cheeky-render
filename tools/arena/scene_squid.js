// tools/arena/scene_squid.js — «RED LIGHT, GREEN LIGHT». long_squid_probe (45 s) and long_squid_g1 (the whole game 1, 158 s): video time = game time.
// positions.json (squid_plan.mjs / squid_g1_plan.mjs) holds every centre; this file only draws: the field + doll + guards, the 60 players (moods from
// the lights and the events), shots (flash, tracer, impact; normal = the fall ≥ 1.2 s and greying; fire → ash; ICE → frost, a block, it shatters,
// the shards melt; CHEM → green, bubbles, the panic run, both pop into green splashes), the SAFE ones past the line (they plop down on the sand,
// breathe out, cheer), the camera (wide + steps 0.35–0.5 s to each event and back, slow push-ins only while everybody is frozen), the sniper
// close-ups and the views through the scope (the SAME world, magnified), captions, the board, the time-out volley and the end card.
window.SQUID = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const eo = ease.o, eio = ease.io, seg = (t, a, b) => cl((t - a) / (b - a));
  let P = null, idx = {}, r = 30, DUR = 45, SHOT = {}, SHOTS = [], TURNS = [], CARD = [], CROSS = {}, ARRIVE = {}, G1 = false, E = {}, CLOSES = [], SCOPES = [];
  // planned lines (draft timing; the voice pass replaces them via window.SQUID_SPEECH = [{who, start, end, text}])
  const PLAN_SPEECH = [
    { who: 'SPK', start: .5, end: 3.2, text: 'Game one. Red light, green light.' },
    { who: 'SPK', start: 4.65, end: 7.57, text: 'Player 0xx, eliminated.' },
    { who: 'IT', start: 11.65, end: 12.96, text: 'Ah... ah... choo!' },
    { who: 'BE', start: 21.0, end: 21.87, text: "Don't move!" },
    { who: 'SPK', start: 30.0, end: 31.96, text: 'Two minutes remaining.' },
    { who: 'BR', start: 32.1, end: 33.19, text: 'No way!' } ];
  const speech = () => window.SQUID_SPEECH || PLAN_SPEECH;
  const speaking = (id, v) => speech().some(L => L.who === id && v >= L.start - .03 && v <= L.end + .03);
  let CLOSE0 = 18.4, SCOPE0 = 19.6, SCOPE1 = 22.55;
  const FIRE = [.8, 1.8];
  const ICE = { frost: .8, hold: .85, crack: 1.1, gone: 1.85 };   // after the hit: frost 0–0.8, the block holds, cracks 0.85–1.1, shards fly 1.1–1.85, then melt on the sand
  const CHEMT = { green: .5, run: 1.7, pop: 2.0, popDur: .5 };
  const CALM = ['CH', 'FI'];
  const END = { step: 154.6, card0: 155.3, card1: 157.5 };   // g1: after the volley the camera steps to the line, then «LEFT: 36» big
  const SPK_LINES = { min1: { who: 'SPK', text: 'One minute remaining.', start: 90.0, end: 91.9 }, ten: { who: 'SPK', text: 'Ten seconds.', start: 140.0, end: 141.2 }, over: { who: 'SPK', text: 'Game one is over.', start: 155.5, end: 157.1 } };

  function setData(pos) {
    P = pos; r = P.r; DUR = P.dur; G1 = !!P.game; idx = Object.fromEntries(P.ids.map((id, i) => [id, i])); window.SQUID_NUM = P.num; SQUID_WEAR(P.ids);
    SHOTS = P.events.filter(e => e.type === 'shot'); SHOT = Object.fromEntries(SHOTS.map(e => [e.id, e])); TURNS = P.turns;
    CROSS = Object.fromEntries(P.events.filter(e => e.type === 'cross').map(e => [e.id, e.t])); ARRIVE = Object.fromEntries(P.events.filter(e => e.type === 'arrive').map(e => [e.id, e.t]));
    E = Object.fromEntries(SHOTS.filter(e => e.key && e.key !== 'MASS').map(e => [e.key, e]));
    CARD = P.ids.slice();
    PLAN_SPEECH[1].text = `Player ${String(P.num.JM).padStart(3, '0')}, eliminated.`;
    // the doll on every turn (quick turns: faster), + the g1 lines
    for (let k = PLAN_SPEECH.length - 1; k >= 0; k--) if (PLAN_SPEECH[k].who === 'DOLL' || PLAN_SPEECH[k].g1) PLAN_SPEECH.splice(k, 1);
    for (const q of TURNS) { if (q.t0 > DUR) continue; const red = q.to === 'face', d = (red ? 1.24 : 1.07) * (q.quick ? .75 : 1); PLAN_SPEECH.push({ who: 'DOLL', start: q.t0, end: q.t0 + d, text: red ? 'Red light!' : 'Green light!', g1: q.t0 > 45 }); }
    if (G1) {
      const lagLast = Object.keys(P.plan).filter(n => P.plan[n].xe != null).sort((a, b) => bs(b, 146)[0] - bs(a, 146)[0])[0];
      const first = P.events.find(e => e.type === 'cross');
      PLAN_SPEECH.push({ ...SPK_LINES.min1, g1: 1 }, { ...SPK_LINES.ten, g1: 1 }, { ...SPK_LINES.over, g1: 1 },
        { who: first.id, start: first.t + .4, end: first.t + 1.2, text: 'Made it!', g1: 1 },
        { who: E.E7.buddy, start: E.E7.t + 2.4, end: E.E7.t + 3.2, text: 'So cold!', g1: 1 },
        { who: RUN_WHO, start: 141.6, end: 142.1, text: 'Run!', g1: 1 },
        { who: lagLast, start: 146.0, end: 146.9, text: 'Wait for me!', g1: 1 },
        { who: 'TH', start: 149.9, end: 150.8, text: 'Oh no...', g1: 1 });
      PLAN_SPEECH.sort((a, b) => a.start - b.start);
      CLOSES = [{ a: 18.4, b: 19.6, tower: 0, id: 'NO' }, { a: E.E10.close[0], b: E.E10.close[1], tower: E.E10.tower, id: E.E10.id }];
      SCOPES = [{ a: 19.6, b: 22.55, id: 'NO', K: SCOPE_K }, { a: E.E8.scope[0], b: E.E8.scope[1], id: E.E8.id, K: [[0, -240, 170], [.7, -150, 80], [1.3, 60, 40], [1.8, 0, -4]].map(q => [E.E8.scope[0] + q[0], q[1], q[2]]) }];
    } else { CLOSES = [{ a: CLOSE0, b: SCOPE0, tower: 0, id: 'NO' }]; SCOPES = [{ a: SCOPE0, b: SCOPE1, id: 'NO', K: SCOPE_K }]; }
    buildSteps(); return DUR;
  }
  const RUN_WHO = 'NZ';   // a safe one shouts «Run!» to the crowd from behind the line
  function bs(id, v) { const f = cl(v * P.fps, 0, P.frames.length - 1), i0 = Math.floor(f), i1 = Math.min(P.frames.length - 1, i0 + 1), u = f - i0, k = idx[id], a = P.frames[i0][k], b = P.frames[i1][k];
    if (a[2] !== b[2]) return a; return a.map((x, j) => j === 2 ? x : x + (b[j] - x) * u); }
  // ================= the doll's head and the light
  function head(v) { let face = false, w = 1;
    for (const q of TURNS) { if (v < q.t0) break; const u = (v - q.t0) / (q.t1 - q.t0);
      if (u >= 1) { face = q.to === 'face'; w = 1; continue; }
      if (u < .5) { face = q.to !== 'face'; w = 1 - eio(u / .5); } else { face = q.to === 'face'; w = eio((u - .5) / .5); } }
    return { face, w }; }
  function light(v) { let L = 'green', since = -9, to = null; for (const q of TURNS) if (v >= q.t0) { L = q.to === 'face' ? 'red' : 'green'; since = q.t0; to = q; } return { L, since, turn: to }; }
  // ================= camera
  let STEPS = [];
  const at = id => ({ x: SHOT[id].x, y: SHOT[id].y });
  function buildSteps() {
    STEPS = [
      { v0: 3.65, tin: .35, v1: 5.8, tout: .5, p: () => ({ x: Math.min(at('JM').x - 30, 1249), y: Math.min(at('JM').y - 10, 440) }), z: 1.55 },
      { v0: 11.4, tin: .4, v1: 14.45, tout: .5, p: () => ({ x: at('IT').x - 40, y: at('IT').y - 10 }), z: 1.6 },
      { v0: 28.95, tin: .35, v1: 31.7, tout: .5, p: () => ({ x: at('MX').x - 20, y: at('MX').y - 50 }), z: 1.6 } ];
    if (!G1) return;
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const st = (v0, v1, p, z = 1.6, tin = .4, tout = .5) => STEPS.push({ v0, tin, v1, tout, p: () => p, z });
    st(E.E5.wob[0] - .5, E.E5.t + 1.9, at(E.E5.id));                                         // stumble
    st(E.E6.late[0] + .05, E.E6.t + 1.9, at(E.E6.id));                                       // quick red, too late
    st(E.E7.look[0] - .45, E.E7.t + 3.3, mid(at(E.E7.id), bs(E.E7.buddy, E.E7.t) && { x: bs(E.E7.buddy, E.E7.t)[0], y: bs(E.E7.buddy, E.E7.t)[1] }), 1.75);   // ICE + «So cold!»
    st(E.E9.lunge[0] - .55, E.E9.t + 1.9, mid(at(E.E9.id), { x: bs(E.E9.pusher, E.E9.t)[0], y: bs(E.E9.pusher, E.E9.t)[1] }));   // pushed
    { const a = at(E.E10.id), b = at(E.E11.id); STEPS.push({ v0: E.E10.close[1], tin: .001, v1: E.E11.t + 1.8, tout: .5, p: () => mid(a, b), z: 1.55 }); }   // after the close-up: a CUT straight in
    { const f = P.events.find(e => e.type === 'cross'); st(f.t - 1.0, f.t + 1.6, { x: 470, y: f.y }, 1.5, .5); }   // the first one over the line
    { const a = at(E.E12.id), c = { x: E.E12.contact[0], y: E.E12.contact[1] }, b = at(E.E13.id); st(E.E12.wob[0] - .5, E.E13.t + 1.1, { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 }, 1.5); }   // CHEM
    { const a = at(E.E14.id), b = at(E.E15.id); st(E.E14.late[0] + .05, E.E15.t + 1.8, mid(a, b), 1.55); }
    st(E.E16.oneFoot[0] - .3, E.E16.t + 1.9, at(E.E16.id));
  }
  // slow push-ins (only while everybody is frozen) — [v0, v1(back), target, z]
  const PUSH = [[120.9, 125.5, { x: 640, y: 600 }, 1.22]];
  function camField(v) {
    let k = { x: 960, y: 540, z: 1 };
    if (v >= SCOPE1 && v < 24.6) { const n = at0('NO'), u = eio(seg(v, 23.6, 24.6)); k = { x: lerp(n.x - 40, 960, u), y: lerp(n.y + 60, 540, u), z: lerp(1.4, 1, u) }; }
    if (G1 && SCOPES[1] && v >= SCOPES[1].b && v < SCOPES[1].b + 2.0) { const n = at(SCOPES[1].id), u = eio(seg(v, SCOPES[1].b + 1.4, SCOPES[1].b + 2.0)); k = { x: lerp(n.x - 30, 960, u), y: lerp(n.y + 40, 540, u), z: lerp(1.45, 1, u) }; }
    if (v >= 41 && v < (G1 ? 45.8 : 99)) { const u = eio(seg(v, 41, 45)), b = G1 ? eio(seg(v, 45.2, 45.8)) : 0; k = { x: lerp(960, 1182, u * (1 - b)), y: lerp(540, 662, u * (1 - b)), z: lerp(1, 1.3, u * (1 - b)) }; }
    for (const [a, b, p, z] of PUSH) if (G1 && v >= a && v < b + .6) { const u = eio(seg(v, a, b)) * (1 - eio(seg(v, b, b + .6))); k = { x: lerp(960, p.x, u), y: lerp(540, p.y, u), z: lerp(1, z, u) }; }
    if (G1 && v >= END.step) { const u = eio(seg(v, END.step, END.step + .45)); const w = seg(v, END.step + .45, DUR); k = { x: lerp(960, 600, u), y: lerp(540, 598, u), z: lerp(1, 1.08, u) + .04 * w };   /* fix1: z ≤ 1.12 — the whole zone behind the line (y 228..1030: the doll's head, the top places, the bottom row) stays below the board (screen y > 112) to the last frame */ }   // a slow push-in to the very end: no freeze (long stop-list p.2)   /* 13.12: the pile under the doll fully in frame */
    for (const s of STEPS) { if (v < s.v0 || v > s.v1 + s.tout) continue; const q = v < s.v0 + s.tin ? eo(seg(v, s.v0, s.v0 + s.tin)) : v <= s.v1 ? 1 : 1 - eio(seg(v, s.v1, s.v1 + s.tout));
      const p = s.p(); k = { x: lerp(k.x, p.x, q), y: lerp(k.y, p.y, q), z: lerp(k.z, s.z, q) }; }
    let sx = 0, sy = 0; for (const e of SHOTS) { const u = v - e.t; if (u < 0 || u > .28) continue; const a = (1 - u / .28) * (e.kind === 'fire' ? 9 : e.key === 'MASS' ? 4 : 6); sx += a * sin(u * 140); sy += a * cos(u * 110); }
    return { ...k, sx, sy };
  }
  const at0 = id => SHOT[id] ? { x: SHOT[id].x, y: SHOT[id].y } : (() => { const s = bs(id, 0); return { x: s[0], y: s[1] }; })();
  const camSet = (c, s, k) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = cl(k.x, hw, 1920 - hw), cy = cl(k.y, hh, 1080 - hh);
    c.setTransform(s * z, 0, 0, s * z, s * (960 - cx * z + (k.sx || 0)), s * (540 - cy * z + (k.sy || 0))); return { z, cx, cy }; };
  const camOf = k => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: cl(k.x, hw, 1920 - hw), cy: cl(k.y, hh, 1080 - hh) }; };
  const toScreen = (k, x, y) => { const q = camOf(k); return [960 + (x - q.cx) * q.z, 540 + (y - q.cy) * q.z]; };
  // ================= moods
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const GREENC = ['smileT', 'smugP', 'pressP', 'tightT', 'hmP', 'chewT', 'puffP'], FEARC = ['wavyP', 'tightT', 'flatP', 'pressP', 'puffP', 'hmP', 'chewT'], OPENR = ['gaspP', 'ohP', 'gulpT'];
  const DEADM = ['flatP', 'wavyP', 'pressP', 'tightT', 'hmP'];   // the bodies: different closed mouths (long stop-list p.7: one mouth ≤ 30 %)
  const HAPPYC = ['smileT', 'smugP', 'smileT', 'hmP', 'smugP'];
  const FAM = [['smileT', 'smugP', 'pressP', 'hmP', 'chewT', 'puffP', 'tightT', 'flatP', 'wavyP'], ['gaspP', 'ohP', 'yellT', 'gulpT', 'biteT', 'clenchP']];
  function safeMood(id, v, st, o, i) {   // past the line: run on to the spot (relieved), plop down on the sand + breathe out, sit up and cheer, then content
    const a = ARRIVE[id], c0 = CROSS[id];
    o.mouth = HAPPYC[(i + Math.floor(v / 4)) % HAPPYC.length]; o.brow = 'up'; o.browK = .5; o.fear = 0; o.wide = .2; o.happy = 1;
    if (v - c0 < 1.2) { o.burst = null; o.mouth = 'smileT'; o.wide = .5; }
    if (a == null || v < a) { o.arms = v - c0 < 1.0 ? 'cheer' : null; o.tilt = -.08; return o; }
    const u = v - a;
    if (u < 2.1) { const k = u < .8 ? eo(u / .8) : u < 1.75 ? 1 : 1 - eio(seg(u, 1.75, 2.1)); o.lie = (i % 2 ? 1 : -1) * 1.3 * k; o.lid = u > .3 && u < 1.8 ? 1 : 0; o.mouth = 'puffP'; o.sy = 1 - .12 * (u < .35 ? sin(u / .35 * PI) : 0); o.sx = 1 + .1 * (u < .35 ? sin(u / .35 * PI) : 0); o.breath = 1.8; return o; }
    if (u < 4.0) { o.arms = 'cheer'; o.mouth = 'smileT'; o.lid = 0; o.bob = 4 * abs(sin((u - 2.1) * 7)); return o; }
    // later: content; cheers when somebody else makes it (≤ 1.2 s after a crossing), squeezes the eyes at the time-out volley
    { const f = 1.6 + .9 * hash(i * 5.3), ph = hash(i * 2.9) * 6.28; o.bob = 1.2 + 1.8 * abs(sin(v * f + ph)); o.tilt = .05 * sin(v * f * .55 + ph * 1.7); }   // fix1: sitting, alive — a light own sway / bounce, never still
    for (const [n, t] of Object.entries(CROSS)) if (n !== id && v >= t && v < t + 1.2 && hash(i * 3 + t) > .45) { o.arms = 'cheer'; o.bob = 3 * abs(sin((v - t) * 8)); }
    if (G1 && v >= P.game) { const m = SHOTS.filter(e => e.key === 'MASS' && v >= e.t && v < e.t + .35); if (m.length) { o.lid = 1; o.sy = .95; } o.mouth = v > P.game + 3.5 ? 'pressP' : 'tightT'; o.brow = 'worried'; o.arms = null; o.happy = 0; o.look = [.9, 0]; }
    return o;
  }
  function mood(id, v, st) {
    const i = idx[id], { L, since, turn } = light(v), o = { mouth: 'smileT', brow: 'up', lid: blink(i, v), look: [0, 0], wide: 0, fear: 0, jit: [0, 0], arms: null, tilt: 0, sx: 1, sy: 1, bob: 0, sweat: 0, mouthK: 1 };
    const dx = SQA.DOLL_HEAD.x - st[0], dy = SQA.DOLL_HEAD.y - st[1]; o.look = [cl(dx / 500, -1, 1), cl(dy / 700, -.6, .6)];
    if (st[2] === 3) return mouthRule(id, i, v, safeMood(id, v, st, o, i));
    const walking = st[3] > 3, sprint = G1 && v >= P.sprint[0] && L === 'green';
    if (L === 'green') { o.mouth = GREENC[(i * 3 + Math.floor(v / 3.5 + hash(i) * 2)) % GREENC.length]; o.brow = i % 3 ? 'angry' : 'up'; o.browK = .7;
      if (walking) { const ph = st[4] * PI, sp = cl(st[3] / 22), h = abs(sin(ph)); o.bob = h * 7 * sp; o.sy = 1 - .07 * sp * (1 - h) ** 3 + .03 * sp * h; o.sx = 1 + .06 * sp * (1 - h) ** 3 - .02 * sp * h; o.tilt = (-.1 + .035 * sin(ph)) * sp; o.wide = .25; o.look = [o.look[0], o.look[1] + .1]; }
      if (sprint) { o.arms = 'run'; o.brow = 'worried'; o.wide = .7; o.sweat = hash(i * 6.1) > .4 ? 1 : 0; o.mouth = FEARC[(i + Math.floor(v / 2)) % FEARC.length]; o.tilt -= .08; } }
    else if (CALM.includes(id) && !(G1 && v >= P.game - 1.5)) { o.mouth = i % 2 ? 'smugP' : 'flatP'; o.brow = 'up'; o.browK = .4; o.lid = Math.max(blink(i, v), .35); o.fear = 0; }
    else { const u = v - since; o.mouth = FEARC[(i * 5 + Math.floor(v / 4 + hash(i * 2) * 3)) % FEARC.length]; o.brow = 'worried'; o.lid = blink(i, v * .6);
      const fk = cl((u - .15) / .5); o.fear = (.5 + .3 * hash(i)) * fk; o.wide = (.6 + .4 * hash(i * 4.4)) * fk; o.sweat = hash(i * 6.1) > .3 && u > .6 ? 1 : 0;
      const tr = (.018 + .02 * hash(i * 9)) * fk; o.rot = tr * sin(v * (38 + 9 * hash(i)) + i); o.jit = [.04 * r * fk * sin(v * 47 + i), .025 * r * fk * cos(v * 41 + i)];
      if (i % 5 === 2 && u > 1.2) { const w = (v + hash(i) * 5) % 4.5; if (w < 2.6) { o.lid = 1; o.wide = 0; } }
      if (u < .45) { const f0 = bs(id, since); const sp = cl(f0[3] / 35); o.tilt += .22 * sp * sin(u / .3 * PI) * (1 - seg(u, .15, .45)); o.sy = 1 - .05 * sp * sin(u / .3 * PI) * (1 - seg(u, 0, .45)); }
      if (turn && v < turn.t1 + .3) { o.look = [o.look[0] * .6, o.look[1]]; }
      if (G1 && v >= P.game - .6) { o.look = [-.2, -.5]; o.fear = 1; o.wide = 1; o.mouth = 'wavyP'; } }   // the time is up
    // reactions to a shot (neighbours flinch + squeeze the eyes, everybody near looks; the centre never moves)
    for (const e of SHOTS) { if (e.id === id) continue; const u = v - e.t; if (u < 0 || u > 2.2) continue; const d = Math.hypot(e.x - st[0], e.y - st[1]);
      if (d < 600) { o.look = [cl((e.x - st[0]) / 260, -1, 1), cl((e.y - st[1]) / 260, -1, 1)]; o.brow = 'up'; }
      if (d < 240 && u < .35) { o.lid = 1; o.sy = .94; o.sx = 1.04; o.brow = 'worried'; }
      else if (d < 380 && u < .8 && e.key !== 'MASS') { o.mouth = OPENR[(i + Math.floor(e.t)) % 3]; o.wide = .8; o.lid = 0; o.fear = .5; o.burst = [e.t + .35, e.t + .8]; } }
    // ---- probe heroes
    const S = P.slips;
    if (id === 'JM' && v >= S.JM.wob[0] && v < SHOT.JM.t) { const u = v - S.JM.wob[0]; o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.lid = 0; o.arms = 'balance'; o.look = [-.4, .8];
      o.tilt = (u < .26 ? .32 * sin(u * 24) : -.2) ; o.burst = [S.JM.wob[0], S.JM.wob[0] + .45]; if (u > .26) { o.mouth = 'tightT'; o.fear = .8; } }
    if (id === 'IT' && v >= S.IT.ah[0] - .1 && v < SHOT.IT.t) { const u = seg(v, S.IT.ah[0], S.IT.ah[1]); o.brow = 'up'; o.lid = .35 + .4 * u; o.look = [0, -.8]; o.tilt = .14 * u; o.sy = 1 + .05 * u; o.sx = 1 - .03 * u;
      if (v >= S.IT.move[0]) { const w = seg(v, S.IT.move[0], S.IT.move[0] + .35); o.mouth = 'yellT'; o.lid = 1; o.tilt = -.28 * (1 - w); o.sy = .88 + .12 * w; o.sx = 1.08 - .08 * w; o.burst = [S.IT.move[0], S.IT.move[0] + .4]; } }
    if (id === 'NO' && v >= S.NO.shiver[0] && v < SHOT.NO.t) { const k = seg(v, S.NO.shiver[0], S.NO.shiver[1]); o.mouth = k > .5 ? 'wavyP' : 'tightT'; o.brow = 'worried'; o.fear = .4 + .4 * k; o.sweat = 1; o.lid = 0; o.wide = .5;
      o.rot = (.03 + .05 * k) * sin(v * 70); o.jit = [.05 * r * k * sin(v * 83), .03 * r * k * cos(v * 77)]; o.look = [-.2, .3];
      if (v >= S.NO.move[0]) { o.mouth = 'gaspP'; o.wide = 1; o.burst = [S.NO.move[0], S.NO.move[0] + .4]; } }
    if (id === 'BE' && v > 20.9 && v < 22.1) { o.look = [cl((bs('NO', v)[0] - st[0]) / 80, -1, 1), cl((bs('NO', v)[1] - st[1]) / 80, -1, 1)]; o.brow = 'angry'; o.fear = .4; }
    if (id === 'MX' && v >= S.MX.fast[0] + .2 && v < S.MX.fast[1]) { o.mouth = 'smugP'; o.brow = 'up'; o.lid = .25; o.tilt = -.16 + .04 * sin(st[4] * PI); o.arms = 'run'; }
    if (id === 'MX' && v >= S.MX.fast[1] && v < SHOT.MX.t) { const u = v - S.MX.fast[1]; o.mouth = u < .45 ? 'gaspP' : 'tightT'; o.burst = [S.MX.fast[1], S.MX.fast[1] + .45]; o.brow = 'up'; o.wide = 1; o.lid = 0; o.fear = .7; o.arms = 'balance'; o.tilt = .26 * (1 - seg(u, .6, 1.0)) + .06 * sin(u * 20); o.look = [-.9, .2]; }
    if (id === 'BR' && v > 31.2 && v < 34) { const m = SHOT.MX; o.look = [cl((m.x - st[0]) / 200, -1, 1), cl((m.y - st[1]) / 200, -1, 1)]; o.brow = 'up'; o.wide = .7; o.fear = .5; }
    // ---- g1 beats: the victim's own reason before its shot, the pusher, the ice buddy, the chem partner
    const B = SHOT[id];
    if (G1 && B && B.key && B.key !== 'MASS' && v < B.t) {
      const burstAt = t0 => { o.burst = [t0, Math.min(t0 + .45, B.t - .15)]; };   // ends before the shot: the fall's own short «oh» follows (two short opens, not one long)
      if (B.wob && v >= B.wob[0]) { const u = v - B.wob[0]; o.mouth = u < .4 ? 'gaspP' : 'tightT'; burstAt(B.wob[0]); o.brow = 'up'; o.wide = 1; o.lid = 0; o.arms = 'balance'; o.tilt = u < .3 ? .3 * sin(u * 24) : -.22; o.look = [-.4, .8]; o.fear = .8; }
      if (B.look && v >= B.look[0]) { const u = seg(v, B.look[0], B.look[1]); o.look = [lerp(o.look[0], 1, u), -.2]; o.tilt = .16 * u; o.sx = 1 - .08 * u; o.brow = 'up'; o.mouth = 'hmP'; o.lid = 0;
        if (v >= B.move[0]) { o.mouth = 'gaspP'; burstAt(B.move[0]); o.wide = 1; o.look = [1, 0]; } }
      if (B.oneFoot && v >= B.oneFoot[0]) { const u = v - B.oneFoot[0], k = seg(v, B.oneFoot[0], B.oneFoot[1]); o.oneFoot = 1; o.arms = 'balance'; o.mouth = k > .6 ? 'wavyP' : 'tightT'; o.brow = 'worried'; o.wide = .8; o.lid = 0; o.sweat = 1; o.fear = .5 + .4 * k;
        o.tilt = (.05 + .14 * k) * sin(u * (3 + 4 * k)); o.look = [-.3, -.4]; o.bob = 4;
        if (v >= B.move[0]) { o.mouth = 'gaspP'; burstAt(B.move[0]); o.wide = 1; o.bob = 0; o.oneFoot = 0; } }
      if (B.late && v >= B.late[0]) { const u = v - B.late[0]; if (u < .3) { o.arms = 'run'; o.mouth = 'smugP'; o.tilt = -.18; } else { o.mouth = u < .75 ? 'gaspP' : 'tightT'; burstAt(B.late[0] + .3); o.arms = 'balance'; o.wide = 1; o.lid = 0; o.fear = .8; o.brow = 'up'; o.tilt = .24 * (1 - seg(u, .5, .95)) + .05 * sin(u * 22); o.look = [-.9, .2]; } }
      if (B.reason === 'flinch' && B.move && v >= B.move[0] - .05) { const u = v - B.move[0]; o.lid = u < .3 ? 1 : 0; o.sy = u < .25 ? .9 : 1; o.sx = u < .25 ? 1.07 : 1; o.mouth = u < .3 ? 'tightT' : 'gaspP'; burstAt(B.move[0] + .3); o.wide = u > .3 ? 1 : 0; o.brow = 'worried'; }
      if (B.reason === 'pushed' && B.lunge && v >= B.move[0] - .02) { const u = v - B.move[0]; o.tilt = -.3 * (1 - seg(u, .1, .5)); o.mouth = 'gaspP'; burstAt(B.move[0]); o.arms = 'balance'; o.wide = 1; o.lid = 0; o.look = [.6, 0]; }
      if (B.kind === 'chem2' && v >= B.t - (CHEMT.pop - CHEMT.run) - .02) { o.mouth = 'gaspP'; burstAt(B.t - .3); o.wide = 1; o.lid = 0; o.brow = 'up'; o.fear = 1; o.tilt = .25; } }
    if (G1) for (const e of SHOTS) {
      if (e.pusher === id && v >= e.lunge[0] && v < e.t + 1.5) { const u = v - e.lunge[0]; o.tilt = u < .25 ? -.32 * sin(u / .25 * PI / 2) : -.32 * (1 - seg(u, .25, .7)); o.arms = u < .3 ? 'run' : null; if (u > .25) { o.mouth = 'tightT'; o.wide = 1; o.look = [-1, 0]; o.fear = .9; o.brow = 'up'; } }
      if (e.buddy === id && v >= e.t && v < e.t + 4) { const u = v - e.t; o.look = [cl((e.x - st[0]) / 120, -1, 1), cl((e.y - st[1]) / 120, -1, 1)]; o.brow = 'up'; o.wide = 1; o.fear = .8; o.jit = [.06 * r * sin(v * 90), .03 * r * cos(v * 80)]; o.sweat = 0; o.mouth = 'wavyP'; o.frosty = cl((u - .3) / .8); } }
    if (G1 && P.plan[id] && P.plan[id].xe != null && v > 144 && v < P.game) { o.arms = L === 'green' ? 'run' : 'balance'; o.brow = 'worried'; o.wide = 1; o.sweat = 1; o.fear = .8; }
    return mouthRule(id, i, v, o);
  }
  function mouthRule(id, i, v, o) {
    if (speaking(id, v)) { o.mouth = id === 'IT' ? 'ohP' : 'yellT'; o.mouthK = .6 + .4 * abs(sin(v * 17)); o.lid = Math.min(o.lid, .5); return o; }
    const open = /^(gaspP|ohP|yellT|gulpT|biteT|clenchP|wheeP|laughP|grinT)$/.test(o.mouth);
    if (open && !(o.burst && v >= o.burst[0] && v < o.burst[1])) { o.mouth = FEARC[(i + Math.floor(v / 3)) % FEARC.length]; o.mouthK = 1; if (o.happy) o.mouth = 'smileT'; }
    return o; }
  function dedupe(list) { const used = {}, vis = list.filter(q => q.vis && q.m), lim = Math.max(1, Math.floor(vis.length * .2));
    for (const q of vis) { const m = q.m.mouth; used[m] = (used[m] || 0) + 1; if (used[m] <= lim) continue;
      const fam = FAM.find(F => F.includes(m)) || FAM[0], alt = fam.slice().sort((a, b) => (used[a] || 0) - (used[b] || 0))[0]; used[m]--; q.m.mouth = alt; used[alt] = (used[alt] || 0) + 1; } }
  // ================= arms (the players' cream gloves)
  function arms(kind, t) { return (c, rr) => { const s = .4 * rr, g = (...q) => FUF.glove(c, ...q);
    if (kind === 'balance') { const w = sin(t * 12) * .35; g(.85 * rr, 0, 1.4 * rr, (-.25 + w) * rr, s, -.2, 'open'); g(-.85 * rr, 0, -1.4 * rr, (-.25 - w) * rr, s, .2, 'open'); }
    else if (kind === 'run') { const w = sin(t * 9); g(.85 * rr, .1 * rr, (1.0 + .25 * w) * rr, (.25 - .3 * w) * rr, s, -.3, 'fist'); g(-.85 * rr, .1 * rr, (-1.0 + .25 * w) * rr, (.25 + .3 * w) * rr, s, .3, 'fist'); }
    else if (kind === 'cheer') { const w = sin(t * 10) * .18; g(.75 * rr, -.25 * rr, (1.15 + w) * rr, -1.15 * rr, s, -.6, 'open'); g(-.75 * rr, -.25 * rr, (-1.15 - w) * rr, -1.15 * rr, s, .6, 'open'); }
    else if (kind === 'flail') { const w = sin(t * 26), w2 = cos(t * 23); g(.8 * rr, -.1 * rr, (1.3 + .2 * w) * rr, (-.7 + .6 * w) * rr, s, -.4, 'open'); g(-.8 * rr, -.1 * rr, (-1.3 - .2 * w2) * rr, (-.7 + .6 * w2) * rr, s, .4, 'open'); } }; }
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); };
  const sweat = t => (c, rr) => { for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i / 2) % 1; drop(c, (i ? 1 : -.9) * (.5 + .45 * u) * rr, (-.8 + .95 * u * u) * rr, .11 * rr, 1 - u * .6); } };
  const sun = (c, rr) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(-.5 * rr, -.6 * rr, 0, -.5 * rr, -.6 * rr, 1.2 * rr); g.addColorStop(0, 'rgba(255,240,200,.16)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); };
  const frost = k => (c, rr) => { if (k <= 0) return; c.save(); c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.clip(); c.fillStyle = `rgba(215,240,255,${.35 * k})`; c.fillRect(-rr, -rr, 2 * rr, 2 * rr);
    c.strokeStyle = `rgba(255,255,255,${.8 * k})`; c.lineWidth = .05 * rr; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + .3; c.beginPath(); c.moveTo(cos(a) * rr * .6, sin(a) * rr * .6); c.lineTo(cos(a) * rr * 1.05, sin(a) * rr * 1.05); c.stroke(); } c.restore(); };
  // ================= one player
  const FALL0 = .1, FALL1 = 1.6;
  function deathPose(id, v) {
    const e = SHOT[id], u = v - e.t, T = P.towers[e.tower], side = Math.sign(e.x - T.x) || 1;
    const jerk = u < FALL0 + .1 ? sin(cl(u / .18) * PI) : 0, f = seg(u, FALL0, FALL1), fe = f < .82 ? (f / .82) ** 2 : 1 + .12 * sin((f - .82) / .18 * PI);
    const a = side * 1.45 * Math.min(1.08, fe);
    return { dx: side * (8 * jerk + r * .75 * Math.min(1, fe)), dy: -6 * jerk, rot: a, grey: seg(u, .2, 1.2), u, side };
  }
  function drawPlayer(c, id, v, st, m) {
    const i = idx[id], fit = CLIB.outfit(id, v, 'squid'); let x = st[0], y = st[1], rot = 0, grey = 0;
    if (st[2] === 2) return drawBurning(c, id, v, st);
    if (st[2] === 4) return drawIce(c, id, v, st);
    if (st[2] === 5 || st[2] === 6) return drawChem(c, id, v, st);
    if (st[2] === 1) { const d = deathPose(id, v); x += d.dx; y += d.dy; rot = d.rot; grey = d.grey;
      m = Object.assign({}, m, { mouth: d.u < .2 ? 'ohP' : DEADM[idx[id] % DEADM.length], lid: d.u < .2 ? 0 : 1, wide: d.u < .2 ? 1 : 0, brow: 'up', fear: 0, look: [0, -.3], jit: [0, 0], arms: null, sweat: 0, bob: 0, tilt: 0, rot: 0, sx: 1, sy: 1 }); }
    let walkSp = st[3];
    if (st[2] === 3) { const q = bs(id, v - 1 / 30); walkSp = Math.hypot(st[0] - q[0], st[1] - q[1]) * 30; if (walkSp > 3 && !m.lie) { const ph = st[4] * PI, h = abs(sin(ph)); m.bob = (m.bob || 0) + h * 6; } }
    const props = [...(fit.props || [])]; if (m.arms) props.push(arms(m.arms, v + i)); if (m.sweat) props.push(sweat(v));
    const brK = m.breath || 1, br = sin(v * 2.4 * (m.breath ? 1.4 : 1) + i * 1.3) * (light(v).L === 'red' && st[2] !== 3 ? .5 : 1) * brK, walking = walkSp > 3 && (st[2] === 0 || st[2] === 3);
    const oneFoot = m.oneFoot ? 1 : 0;
    const shoes = (c2, rr) => CLIB.U.sqShoes(c2, rr, oneFoot ? PI * .5 : st[4] * PI, walking ? cl(walkSp / 30) : oneFoot);
    const inside = [sun]; if (m.frosty) inside.push(frost(m.frosty * .6));
    c.save(); c.fillStyle = 'rgba(70,40,10,.32)'; c.beginPath(); c.ellipse(x, st[1] + r * .98, r * (st[2] === 1 || m.lie ? 1.25 : 1.0), r * .2, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(x + (m.lie ? Math.sign(m.lie) * r * .22 * abs(m.lie) / 1.3 : 0), y - (m.bob || 0)); c.rotate(rot + (m.tilt || 0) + (m.rot || 0) + (m.lie || 0));
    FUF.ball(c, { id, x: 0, y: r, r, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, browK: m.browK, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK, happy: m.happy || 0,
      sx: (m.sx || 1) * (1 + .022 * br), sy: (m.sy || 1) * (1 - .022 * br), mouthY: 0, under: [shoes], inside, props, over: [] });
    // greying without a canvas filter (filters cost ~0.5 s a ball per frame): desaturate + darken the ball's disc
    if (grey > 0) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.06, 0, TAU); c.clip(); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${grey.toFixed(3)})`; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,26,${(.14 * grey).toFixed(3)})`; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); c.restore(); }
    c.restore();
    if (window.SQ_FACES && (st[2] === 0 || st[2] === 3)) { const T = c.getTransform(); SQ_FACES.push({ id, x: T.a * x + T.e, y: T.d * y + T.f, r: r * T.a, mouth: m.mouth, brow: m.brow }); }
  }
  // ================= fire (probe)
  function drawBurning(c, id, v, st) {
    const e = SHOT[id], u = v - e.t, x = e.x, y = e.y; if (u >= FIRE[1]) return;
    const burn = cl(u / FIRE[0]), w = seg(u, FIRE[0], FIRE[1]);
    const m = { mouth: u < .3 ? 'ohP' : 'wavyP', mouthK: 1, brow: 'up', lid: 0, wide: 1, fear: 1, look: [.3 * sin(v * 13), -.4], jit: [.05 * r * sin(v * 61), .04 * r * cos(v * 57)], happy: 0 };
    const fk = (u < .06 ? u / .06 : 1) * (1 - seg(u, FIRE[0] - .1, FIRE[0] + .45)), fy = y + r * .93 * w, fr = r * (1 - .45 * w);
    if (!window.NO_FLAMES) SQA.ballFlames(c, x, fy, fr, v, fk, 'back');
    c.save(); c.translate(x, y + r);
    c.scale(1 - .3 * w, 1 - .93 * w); c.translate(0, -r); c.globalAlpha = 1 - seg(w, .55, 1);
    c.rotate(.06 * sin(v * 40) * (1 - w));
    c.filter = `sepia(${(.6 * burn).toFixed(2)}) saturate(${(1 - .6 * burn).toFixed(2)}) brightness(${(1 - .55 * burn - .3 * w).toFixed(2)})`;
    FUF.ball(c, { id, x: 0, y: r, r, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK, happy: 0,
      sx: 1 + .04 * sin(v * 30), sy: 1 - .04 * sin(v * 30), mouthY: 0, under: w < .4 ? [(c2, rr) => CLIB.U.sqShoes(c2, rr, 0, 0, { ash: burn > .5 })] : [], inside: [], props: [...(CLIB.outfit(id, v, 'squid').props || [])], over: [] });
    c.filter = 'none';
    if (w > 0) { c.fillStyle = `rgba(40,36,34,${(.55 + .4 * w).toFixed(2)})`; c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill(); }
    c.restore();
    if (!window.NO_FLAMES) SQA.ballFlames(c, x, fy, fr, v, fk, 'front');
    if (w > 0 && w < 1) { c.save(); const top = y + r - 2 * r * (1 - .93 * w);
      for (let k = 0; k < 40; k++) { const ph = ((w * 2.6 + hash(k * 3.3)) % 1), px = x + (hash(k * 7.1) - .5) * r * 1.7 * (1 - .4 * ph) + 3 * sin(v * 3 + k), py = lerp(top + r * .1, y + r - 3, ph);
        const g = 120 + 70 * hash(k * 2.2) | 0; c.fillStyle = `rgba(${g},${g - 4},${g - 8},${(.85 * (1 - .5 * ph)).toFixed(2)})`; c.fillRect(px - .8, py - .8, 1.2 + 1.3 * hash(k * 2.9), 1.2 + 1.3 * hash(k * 5.9)); }
      for (let k = 0; k < 5; k++) { const ph = ((w * 1.4 + k / 5) % 1), px = x + (hash(k * 4.4) - .5) * r * 1.4, py = y + r - r * .25 - ph * r * .5;
        c.fillStyle = `rgba(150,145,140,${(.22 * (1 - ph) * sin(PI * w)).toFixed(3)})`; c.beginPath(); c.arc(px, py, r * (.25 + .3 * ph), 0, TAU); c.fill(); }
      c.restore(); }
  }
  // ================= ICE: frost spreads from the hit (0–0.8 s, a scared face freezing still), the block around (holds), cracks (0.85–1.1),
  // the block and the ball burst into ice shards that fly and fall (1.1–1.85); on the sand the shards melt into a wet spot (drawGround)
  const iceShards = (() => { const L = []; for (let k = 0; k < 22; k++) { const a = hash(k * 5.1) * TAU, sp = 60 + 140 * hash(k * 2.3); L.push({ ox: (hash(k * 1.7) - .5) * 1.9, oy: (hash(k * 3.9) - .6) * 2.0, vx: cos(a) * sp, vy: -40 - 160 * hash(k * 4.7), gy: .75 + .3 * hash(k * 6.1), rot: (hash(k) - .5) * 14, s: .22 + .2 * hash(k * 8.3), tint: k % 4 === 0 }); } return L; })();
  function iceBlock(c, x, y, k, crack, t) {   // a translucent block around the ball (k = how much has formed)
    if (k <= 0) return; c.save(); c.globalAlpha = k;
    const W = r * 1.32, Ht = r * 1.38, Hb = r * 1.08, sh = new Path2D();
    sh.moveTo(x - W, y - Ht + 10); sh.lineTo(x - W + 12, y - Ht); sh.lineTo(x + W - 6, y - Ht - 4); sh.lineTo(x + W, y - Ht + 8); sh.lineTo(x + W + 3, y + Hb - 6); sh.lineTo(x + W - 8, y + Hb); sh.lineTo(x - W + 6, y + Hb + 2); sh.lineTo(x - W - 3, y + Hb - 10); sh.closePath();
    c.fillStyle = CLIB.U.grad(c, x - W, y - Ht, x + W, y + Hb, [[0, 'rgba(225,248,255,.38)'], [.5, 'rgba(160,215,245,.22)'], [1, 'rgba(120,190,235,.34)']]); c.fill(sh);
    c.save(); c.clip(sh); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x - W, y - Ht + 14); c.lineTo(x - W + 30, y - Ht); c.lineTo(x - W + 44, y - Ht); c.lineTo(x - W, y - Ht + 40); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + W * .45, y - Ht, 7, Ht + Hb); c.restore();
    c.strokeStyle = 'rgba(235,252,255,.95)'; c.lineWidth = 2.2; c.stroke(sh); c.strokeStyle = 'rgba(40,90,130,.55)'; c.lineWidth = 1; c.stroke(sh);
    if (crack > 0) { c.save(); c.clip(sh); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.lineCap = 'round';
      for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + .4, L = r * 1.6 * eo(crack) * (.6 + .4 * hash(j * 3.3)); c.beginPath(); c.moveTo(x, y - r * .1); let px = x, py = y - r * .1;
        for (let q = 1; q <= 3; q++) { px = x + cos(a + (hash(j * 7 + q) - .5) * .5) * L * q / 3; py = y - r * .1 + sin(a + (hash(j * 5 + q) - .5) * .5) * L * q / 3; c.lineTo(px, py); } c.stroke(); }
      c.restore(); }
    c.restore(); }
  function drawIce(c, id, v, st) {
    const e = SHOT[id], u = v - e.t, x = e.x, y = e.y; if (u >= ICE.gone) return;
    const fz = cl(u / ICE.frost), fr = eo(fz), T = P.towers[e.tower], hx = Math.sign(T.x - x) * r * .7, hy = -r * .2;
    if (u < ICE.crack) {
      const m = { mouth: u < .3 ? 'gaspP' : 'tightT', brow: 'up', lid: 0, wide: 1, fear: 1 - fz * .4, look: [.2, -.5], jit: [.05 * r * (1 - fz) * sin(v * 70), .04 * r * (1 - fz) * cos(v * 63)], happy: 0 };
      c.save(); c.fillStyle = 'rgba(70,40,10,.32)'; c.beginPath(); c.ellipse(x, y + r * .98, r * 1.2, r * .22, 0, 0, TAU); c.fill(); c.restore();
      c.save(); c.translate(x, y); c.rotate(.05 * sin(v * 50) * (1 - fz));
      c.filter = `saturate(${(1 - .45 * fr).toFixed(2)}) brightness(${(1 + .12 * fr).toFixed(2)})`;
      FUF.ball(c, { id, x: 0, y: r, r, t: u < ICE.frost ? v : e.t + ICE.frost, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: 1, happy: 0, sx: 1, sy: 1, mouthY: 0,
        under: [(c2, rr) => CLIB.U.sqShoes(c2, rr, 0, 0)], inside: [], props: [...(CLIB.outfit(id, e.t, 'squid').props || [])], over: [] });
      c.filter = 'none';
      // frost spreading from the hit point over the ball
      c.save(); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.clip(); const g = CLIB.U.rgrad(c, hx, hy, 0, r * 2.6 * fr + 1, [[0, 'rgba(235,250,255,.5)'], [.75, 'rgba(190,230,255,.28)'], [1, 'rgba(190,230,255,0)']]); c.fillStyle = g; c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
      c.strokeStyle = `rgba(255,255,255,${.75 * fr})`; c.lineWidth = 1.2; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, L = r * 2.2 * fr * (.4 + .6 * hash(j * 2.2)); c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + cos(a) * L, hy + sin(a) * L); for (const q of [.4, .7]) { const bx = hx + cos(a) * L * q, by = hy + sin(a) * L * q; c.moveTo(bx, by); c.lineTo(bx + cos(a + .7) * 6, by + sin(a + .7) * 6); } c.stroke(); }
      c.restore(); c.restore();
      iceBlock(c, x, y, seg(u, .45, ICE.frost), seg(u, ICE.hold, ICE.crack), v);
      // icy mist
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = CLIB.U.rgrad(c, x, y, r * .5, r * 2.2, [[0, `rgba(170,220,255,${.25 * fr})`], [1, 'rgba(170,220,255,0)']]); c.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6); c.restore();
      return; }
    // the shards fly and fall (1.1 → 1.85); a white burst
    const w = u - ICE.crack, gT = ICE.gone - ICE.crack;
    if (w < .12) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = CLIB.U.rgrad(c, x, y, 0, r * 2.6, [[0, `rgba(240,252,255,${.9 * (1 - w / .12)})`], [1, 'rgba(200,240,255,0)']]); c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); c.restore(); }
    for (const s of iceShards) { const p = iceShardPos(s, x, y, w); if (p.land && w > gT) continue; drawShard(c, p.x, p.y, s, p.rot, 1, id); }
  }
  function iceShardPos(s, x, y, w) { const g = 900, t = Math.max(0, w), px0 = x + s.ox * r, py0 = y + s.oy * r, yg = y + r * s.gy;
    let px = px0 + s.vx * t, py = py0 + s.vy * t + .5 * g * t * t, land = false; if (py >= yg) { const tl = (-s.vy + Math.sqrt(s.vy * s.vy + 2 * g * (yg - py0))) / g; px = px0 + s.vx * tl * 1.1; py = yg; land = true; }
    return { x: px, y: py, rot: land ? s.rot * .08 : s.rot * t, land }; }
  const FLAGCOL = {}; function flagCol(id) { if (FLAGCOL[id]) return FLAGCOL[id]; const cv = document.createElement('canvas'); cv.width = 12; cv.height = 8; const q = cv.getContext('2d'); FUA.FLAG[id](q, 0, 0, 12, 8, {}); const d = q.getImageData(0, 0, 12, 8).data; const cols = [];
    for (const [px, py] of [[2, 2], [9, 2], [6, 4], [2, 6], [9, 6]]) { const i = (py * 12 + px) * 4; cols.push(`rgb(${d[i]},${d[i + 1]},${d[i + 2]})`); } return FLAGCOL[id] = cols; }
  function drawShard(c, x, y, s, rot, a, id) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); const z = s.s * r;
    c.beginPath(); c.moveTo(-z, -z * .3); c.lineTo(z * .2, -z * .9); c.lineTo(z, z * .1); c.lineTo(-z * .1, z * .7); c.closePath();
    c.fillStyle = 'rgba(205,238,255,.9)'; c.fill(); if (s.tint) { c.globalAlpha *= .55; c.fillStyle = flagCol(id)[Math.floor(hash(s.ox * 9) * 5)]; c.fill(); c.globalAlpha /= .55; } c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(-z * .6, -z * .3); c.lineTo(z * .1, -z * .7); c.lineTo(0, -z * .2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,80,120,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-z, -z * .3); c.lineTo(z * .2, -z * .9); c.lineTo(z, z * .1); c.lineTo(-z * .1, z * .7); c.closePath(); c.stroke(); c.restore(); }
  // ================= CHEM: the hit ball turns green and bubbles (0–0.5), runs in panic (0.5–1.7) into its neighbour, both pop into green splashes (2.0)
  function bubbles(c, x, y, v, k, n = 9) { if (k <= 0) return; c.save(); for (let j = 0; j < n; j++) { const ph = (v * (.9 + .5 * hash(j)) + hash(j * 3.1)) % 1, a = hash(j * 7.7) * TAU, bx = x + cos(a) * r * .8 + 6 * sin(v * 5 + j), by = y + sin(a) * r * .6 - ph * r * 1.3, br = (2.5 + 5 * hash(j * 2.9)) * (1 - ph * .3) * k;
      c.globalAlpha = (1 - ph) * .9 * k; c.fillStyle = 'rgba(120,255,90,.75)'; c.strokeStyle = 'rgba(20,90,20,.9)'; c.lineWidth = 1.2; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(bx - br * .35, by - br * .35, br * .3, 0, TAU); c.fill(); } c.restore(); }
  function drawChem(c, id, v, st) {
    const e = SHOT[id], runner = e.kind === 'chem', R0 = runner ? e : SHOT[e.of], u = v - R0.t; if (u >= CHEMT.pop) return;
    const x = st[0], y = st[1], i = idx[id];
    const gk = runner ? cl(u / CHEMT.green) : seg(u, CHEMT.run, CHEMT.run + .15) * .55, running = runner && u >= CHEMT.green && u < CHEMT.run, squish = u >= CHEMT.run ? sin(seg(u, CHEMT.run, CHEMT.pop) * PI / 2) : 0;
    const m = runner ? { mouth: u < .35 ? 'gaspP' : 'wavyP', brow: 'up', lid: 0, wide: 1, fear: 1, look: running ? [.8 * sin(v * 9), -.3] : [0, -.4], jit: [.05 * r * sin(v * 71), .04 * r * cos(v * 67)], happy: 0, arms: running ? 'flail' : null }
                     : { mouth: u >= CHEMT.run ? 'gaspP' : 'tightT', brow: 'up', lid: 0, wide: 1, fear: 1, look: [cl((R0.x - x) / 100, -1, 1), 0], jit: [0, 0], happy: 0 };
    if (!runner && u >= CHEMT.run) m.mouth = 'gaspP';
    if (runner && u >= .35 && u < CHEMT.run && !(speaking(id, v))) m.mouth = 'wavyP';
    const ph = running ? v * 18 : 0, bob = running ? abs(sin(ph)) * 7 : 0;
    const dir = runner ? Math.sign((R0.contact ? R0.contact[0] : x) - R0.x) || 1 : 0;
    c.save(); c.fillStyle = 'rgba(70,40,10,.32)'; c.beginPath(); c.ellipse(x, y + r * .98, r, r * .2, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(x, y - bob); c.rotate((running ? .2 * dir + .1 * sin(v * 13) : 0) + (runner ? .12 : -.12) * squish * dir);
    const props = [...(CLIB.outfit(id, v, 'squid').props || [])]; if (m.arms) props.push(arms(m.arms, v + i));
    const sx = 1 + .14 * squish + .03 * sin(v * 30) * gk, sy = 1 - .12 * squish - .03 * sin(v * 30) * gk;
    FUF.ball(c, { id, x: 0, y: r, r, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: 1, happy: 0, sx, sy, mouthY: 0,
      under: [(c2, rr) => CLIB.U.sqShoes(c2, rr, ph, running ? 1 : 0)], inside: [(c2, rr) => { if (gk <= 0) return; c2.save(); c2.beginPath(); c2.arc(0, 0, rr, 0, TAU); c2.clip(); c2.fillStyle = `rgba(120,240,80,${(.3 * gk).toFixed(2)})`; c2.fillRect(-rr, -rr, 2 * rr, 2 * rr); c2.globalCompositeOperation = 'color'; c2.fillStyle = `rgba(90,235,60,${(.85 * gk).toFixed(2)})`; c2.fillRect(-rr, -rr, 2 * rr, 2 * rr);
        c2.globalCompositeOperation = 'source-over'; for (let j = 0; j < 6; j++) { c2.fillStyle = `rgba(120,255,80,${(.35 * gk).toFixed(2)})`; c2.beginPath(); c2.arc((hash(j * 3.3) - .5) * rr * 1.4, (hash(j * 5.3) - .3) * rr, rr * (.12 + .1 * hash(j)), 0, TAU); c2.fill(); } c2.restore(); }], props, over: [] });
    c.restore();
    bubbles(c, x, y - bob, v, runner ? gk : gk * .6, runner ? 11 : 5);
    if (window.SQ_FACES) {}
  }
  function chemSplash(c, x, y, u) {   // the pop: green blobs flying out + a ring (0 → 0.4 s)
    if (u < 0 || u > .45) return; const k = u / .45; c.save();
    c.globalAlpha = 1 - k; c.strokeStyle = 'rgba(150,255,110,.9)'; c.lineWidth = 6 * (1 - k); c.beginPath(); c.arc(x, y, r * (.6 + 1.6 * eo(k)), 0, TAU); c.stroke(); c.globalAlpha = 1;
    for (let j = 0; j < 16; j++) { const a = j / 16 * TAU + hash(j) * .4, d = r * (.3 + 2.0 * eo(k) * (.6 + .5 * hash(j * 2.1))), bx = x + cos(a) * d, by = y + sin(a) * d * .8 + 60 * k * k, br = r * (.16 + .14 * hash(j * 3.7)) * (1 - .5 * k);
      c.fillStyle = j % 3 ? '#5BE33A' : '#A6FF6E'; c.strokeStyle = '#1D6B12'; c.lineWidth = 1.6; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke(); }
    c.restore(); }
  function puddle(c, x, y, seed, k) {   // a green splat on the sand
    if (k <= 0) return; c.save(); c.translate(x, y); c.scale(1, .45); c.globalAlpha = .85;
    const pth = new Path2D(); for (let j = 0; j <= 18; j++) { const a = j / 18 * TAU, rr = r * (.9 + .35 * hash(seed + j * 1.7)) * k; const px = cos(a) * rr, py = sin(a) * rr; j ? pth.lineTo(px, py) : pth.moveTo(px, py); } pth.closePath();
    c.fillStyle = '#4CC72E'; c.fill(pth); c.strokeStyle = '#1D6B12'; c.lineWidth = 2.5; c.stroke(pth);
    for (let j = 0; j < 6; j++) { const a = hash(seed * 3 + j) * TAU, d = r * (1.3 + .5 * hash(seed + j * 9)) * k; c.fillStyle = '#4CC72E'; c.beginPath(); c.arc(cos(a) * d, sin(a) * d, r * .12 * k, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(220,255,200,.55)'; c.beginPath(); c.ellipse(-r * .3, -r * .25, r * .3 * k, r * .1 * k, -.3, 0, TAU); c.fill(); c.restore(); }
  // ================= guards
  function guardsState(v) {
    const alive = P.ids.filter(id => bs(id, v)[2] === 0).map(id => bs(id, v)), pool = alive.length ? alive : [[960, 600]], mx = pool.reduce((a, q) => a + q[0], 0) / pool.length, my = pool.reduce((a, q) => a + q[1], 0) / pool.length;
    return P.towers.map((T, k) => { const gx = T.x, gy = T.y - 28; let a = Math.atan2(my - gy, mx - gx), rec = 0, sh = null;
      for (const e of SHOTS) { if (e.tower !== k) continue; const lead = e.id === 'NO' ? 4.2 : e.scope ? e.t - e.scope[0] : e.close ? e.t - e.close[0] : e.key === 'MASS' ? .42 : .55, u0 = v - (e.t - lead), u1 = v - e.t; if (u0 < 0 || u1 > (e.key === 'MASS' ? .9 : 1.6)) continue;
        const ta = Math.atan2(e.y - gy, e.x - gx), w = u1 < .9 ? eio(cl(u0 / Math.min(.45, lead))) : 1 - eio(seg(u1, .9, 1.6)); a = lerp(a, ta, w); if (u1 >= 0 && u1 < .25) rec = (1 - u1 / .25) ** 2; sh = e; }
      return { x: gx, y: T.y, a, rec, sym: T.sym, sh }; });
  }
  // ================= the field world
  function drawGround(c, v) {
    for (const e of SHOTS) { const u = v - e.t; if (u < 0) continue;
      if (e.kind === 'fire') { SQA.ashPile(c, e.x, e.y + r * .98, r, v, u - FIRE[0], eo(seg(u, FIRE[0], FIRE[1]))); if (u > FIRE[0] + .45) { c.save(); c.translate(e.x, e.y); CLIB.U.sqShoes(c, r * 1.05, 0, 0, { ash: true }); c.restore(); } }
      if (e.kind === 'ice' && u >= ICE.crack) { const w = u - ICE.crack, melt = seg(u, ICE.gone + .2, ICE.gone + 3.5);
        c.save(); c.globalAlpha = .45 * seg(u, ICE.crack, ICE.gone) * (1 - seg(u, ICE.gone + 4, ICE.gone + 8)); c.fillStyle = '#9A6A34'; c.beginPath(); c.ellipse(e.x, e.y + r * .95, r * 1.9, r * .45, 0, 0, TAU); c.fill(); c.restore();   // wet sand
        if (u >= ICE.gone) for (const s of iceShards) { const p = iceShardPos(s, e.x, e.y, 9); drawShard(c, p.x, p.y, { ...s, s: s.s * (1 - melt) }, p.rot, 1 - melt * .6, e.id); } }
      if (e.kind === 'chem' || e.kind === 'chem2') { const R0 = e.kind === 'chem' ? e : SHOT[e.of], up = v - R0.t - CHEMT.pop; if (up >= 0) { const q = bs(e.id, R0.t + CHEMT.pop - .01); puddle(c, q[0], q[1] + r * .7, idx[e.id] * 7.3, eo(cl(up / .35))); } } }
  }
  function drawWorld(c, v, o = {}) {
    SQA.bg(c); SQA.lines(c, v);
    SQA.doll(c, head(v));
    const list = P.ids.map(id => ({ id, st: bs(id, v) })).sort((a, b) => a.st[1] - b.st[1]);
    const TM = c.getTransform(), CW = c.canvas.width, CH = c.canvas.height, onScr = (x, y) => { const sx = TM.a * x + TM.c * y + TM.e, sy = TM.b * x + TM.d * y + TM.f; return sx > -20 && sx < CW + 20 && sy > -20 && sy < CH + 20; };
    for (const q of list) if (q.st[2] === 0 || q.st[2] === 3) { q.m = mood(q.id, v, q.st); q.vis = onScr(q.st[0], q.st[1]); }   // dedupe among the faces IN the frame (the scope shows 5–6)
    dedupe(list);
    drawGround(c, v);
    for (const q of list) drawPlayer(c, q.id, v, q.st, q.m || {});
    const G = guardsState(v), muz = G.map(g => SQA.guard(c, g.x, g.y, 28, { sym: g.sym, aim: g.a, recoil: g.rec, t: v }));
    for (const e of SHOTS) { const u = v - e.t, g = G[e.tower], m = muz[e.tower], fire = e.kind === 'fire';
      if (u < -.05 || u > 9.5) continue;
      SQA.muzzleFlash(c, m[0], m[1], g.a, u / .12, fire); if (!o.noTracer) SQA.tracer(c, m[0], m[1], e.x, e.y, u / .15, fire); SQA.impact(c, e.x, e.y, (u - .04) / .3, fire);
      if (e.kind === 'ice') { c.save(); c.globalCompositeOperation = 'lighter'; if (u > 0 && u < .25) { c.fillStyle = CLIB.U.rgrad(c, e.x, e.y, 0, r * 2, [[0, `rgba(190,240,255,${1 - u / .25})`], [1, 'rgba(150,220,255,0)']]); c.fillRect(e.x - r * 2, e.y - r * 2, r * 4, r * 4); } c.restore(); }
      if (fire && !window.NO_SMOKE) SQA.smoke(c, e.x, e.y + r * .9, v, u - FIRE[0], r);
      if (e.kind === 'chem' || e.kind === 'chem2') { const R0 = e.kind === 'chem' ? e : SHOT[e.of], up = v - R0.t - CHEMT.pop; const q = bs(e.id, R0.t + CHEMT.pop - .01); chemSplash(c, q[0], q[1], up); } }
    { const m = P.slips.MX, q = bs('MX', Math.min(v, SHOT.MX.t - .01)); if (v > m.fast[1] && v < SHOT.MX.t + .1) SQA.dust(c, q[0] + 20, q[1] + r, ((v - m.fast[1]) % .5) / .5, 1); }
    { const s = P.slips.IT; if (v >= s.move[0] && v < s.move[0] + .5) { const q = bs('IT', v); SQA.sneezeSpray(c, q[0] - r * .15, q[1] + r * .3, (v - s.move[0]) / .45, -1); } }
    if (G1) for (const e of SHOTS) { if (!e.late) continue; const a = e.late[0] + .3; if (v > a && v < e.t + .05) { const q = bs(e.id, v); SQA.dust(c, q[0] + 18, q[1] + r, ((v - a) % .45) / .45, .9); } }
    if (G1) for (const [id, t] of Object.entries(ARRIVE)) { const u = v - t; if (u > 0 && u < .5) { const q = bs(id, t); SQA.dust(c, q[0], q[1] + r, u / .5, .7); } }
  }
  // ================= the sniper close-up: the guard big behind its balcony rail
  function drawClose(c, v, s, C) {
    const u = seg(v, C.a, C.b), T = P.towers[C.tower], z = 2.3 + .15 * eio(u);
    camSet(c, s, { x: T.x + 60, y: 300, z }); SQA.bg(c, { blur: 5, dim: .9 });
    c.setTransform(s, 0, 0, s, 0, 0);
    const tg = at0(C.id), a = Math.atan2(tg.y - (T.y - 28), tg.x - T.x), k = 1 + .05 * eio(u), scan = C.id === 'NO' ? 0 : .22 * sin((v - C.a) * 3.1) * (1 - eio(u));
    c.save(); c.translate(960, 600); c.scale(k, k); c.translate(-960, -600);
    c.fillStyle = CLIB.U.grad(c, 0, 0, 0, 140, [[0, '#7A1012'], [.7, '#C42222'], [1, '#8E1414']]); c.beginPath(); c.moveTo(-50, 0); c.lineTo(1970, 0); c.lineTo(1970, 110); c.lineTo(-50, 140); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,0,0,.6)'; c.lineWidth = 4; for (let x = 0; x < 1960; x += 70) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 10, 125); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, 140); c.lineTo(1970, 110); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(-50, 140); c.lineTo(1970, 110); c.lineTo(1970, 170); c.lineTo(-50, 200); c.closePath(); c.fill();
    SQA.guard(c, 700, 800, 250, { sym: T.sym, aim: a - .06 * (1 - eio(u)) + scan, recoil: 0, t: v });
    const RY = 840; c.fillStyle = CLIB.U.grad(c, 0, RY, 0, 1080, [[0, '#B9C0C6'], [.5, '#8E969E'], [1, '#6A7178']]); c.fillRect(-50, RY, 2020, 260);
    c.strokeStyle = 'rgba(40,45,50,.65)'; c.lineWidth = 3; for (let y = RY + 50; y < 1080; y += 52) { c.beginPath(); c.moveTo(-50, y); c.lineTo(1970, y); c.stroke(); }
    for (const x of [140, 760, 1380]) { c.fillStyle = '#7C848C'; c.fillRect(x, RY - 30, 70, 300); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x, RY - 30, 70, 300); }
    c.fillStyle = '#C9D0D6'; c.fillRect(-50, RY - 34, 2020, 22); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-50, RY - 34, 2020, 22); c.beginPath(); c.moveTo(-50, RY); c.lineTo(1970, RY); c.stroke();
    c.restore();
  }
  // ================= the scope: the world ×3 around the crosshair point
  const SCOPE_K = [[19.6, -260, 200], [20.25, -190, 90], [20.8, 70, 60], [21.25, 0, -4]];
  function scopePoint(v, S) { const n = SHOT[S.id], K = S.K; let p = [K[0][1], K[0][2]];
    for (let j = 0; j < K.length - 1; j++) { if (v >= K[j][0] && v < K[j + 1][0]) { const u = eio(seg(v, K[j][0], K[j + 1][0])); p = [lerp(K[j][1], K[j + 1][1], u), lerp(K[j][2], K[j + 1][2], u)]; } }
    if (v >= K[K.length - 1][0]) p = [K[K.length - 1][1], K[K.length - 1][2]];
    const sway = v < K[K.length - 1][0] ? 3 : 1.6; return { x: n.x + p[0] + sway * sin(v * 2.3), y: n.y + p[1] + sway * cos(v * 1.9) }; }
  function drawScope(c, v, s, S) {
    const p = scopePoint(v, S), u = v - SHOT[S.id].t, kick = u > 0 && u < .35 ? -60 * (1 - u / .35) ** 2 : 0;
    camSet(c, s, { x: p.x, y: p.y - kick / 3, z: 3.0, sx: 0, sy: kick }); drawWorld(c, v, { noTracer: true });
    c.setTransform(s, 0, 0, s, 0, 0); SQA.scope(c, v, { kick: 0, flash: u > 0 && u < .1 ? 1 - u / .1 : 0 });
  }
  // ================= captions + board (screen)
  function bigTimerPos(v, cam) {   // on empty sand: right of the crowd (world x 1450..1800 is empty after ~60 s), never over the doll
    if (!G1 || v < 60) return [340, 539, 78];
    const k = cam, [sx, sy] = toScreen(k, 1640, 600); return [cl(sx, 300, 1640), cl(sy, 300, 900), 78];
  }
  function overlay(c, v, s, cam) {
    c.setTransform(s, 0, 0, s, 0, 0);
    if (v < 3.8) { const u = seg(v, .1, .45), p = eo(u), sc = .6 + .4 * p + .08 * sin(PI * u), a = cl(u * 3) * (1 - seg(v, 3.45, 3.75));
      c.save(); c.globalAlpha = a; c.translate(820, 300); c.scale(sc, sc);
      SQA.label(c, '60 COUNTRIES.', 0, -42, 72, { glow: 'rgba(255,60,60,.35)' }); SQA.label(c, '1 WINNER.', 0, 42, 72, { fill: '#FF3B30', glow: 'rgba(255,60,60,.35)' }); c.restore(); }
    if (v >= 6.3 && v < 9.4) { const u = seg(v, 6.3, 6.65), sc = .55 + .45 * eo(u) + .07 * sin(PI * u) + .015 * sin(v * 5), a = cl(u * 3) * (1 - seg(v, 9.05, 9.35));
      c.save(); c.globalAlpha = a; c.translate(920, 300); c.scale(sc, sc); SQA.label(c, 'PICK YOUR COUNTRY!', 0, 0, 64, { fill: '#FFD21A', glow: 'rgba(255,200,40,.35)' }); c.restore(); }
    const OUT = Object.fromEntries(SHOTS.map(e => [e.id, e.t + .35]));
    SQA.board(c, CARD, OUT, v, { safe: CROSS });
    // the big timer: the probe's push-in, the g1 push-in, the last 10 s
    const BT = G1 ? [[41.3, 45.2], [121.3, 125.5], [139.6, 150.6]] : [[41.3, 99]];
    for (const [a, b] of BT) if (v >= a && v < b) { const k = seg(v, a, a + .4) * (1 - seg(v, b - .3, b)), [x, y, h] = bigTimerPos(v, cam); SQA.bigTimer(c, v, k, x, y, v > 139 ? 96 : h); }
    // the end: «LEFT: 36» big on the empty sand right of the line, below IT and right of VN (fix 13.12: at (1500,470) it covered JM's face)
    if (G1 && v >= END.card0) { const u = seg(v, END.card0, END.card0 + .35), sc = .9 * (.5 + .5 * eo(u) + .1 * sin(PI * u)), a = cl(u * 3), left = P.frames[P.frames.length - 1].filter(q => q[2] === 0 || q[2] === 3).length;
      const EX = 1530, EY = 850;
      c.save(); c.globalAlpha = a; c.translate(EX, EY); c.scale(sc, sc); c.fillStyle = 'rgba(10,11,16,.82)'; c.beginPath(); c.roundRect(-280, -95, 560, 190, 26); c.fill(); c.strokeStyle = 'rgba(255,59,48,.8)'; c.lineWidth = 5; c.stroke();
      if (window.TL && TL.box) TL.box(c, 'opaque:endcard', EX - 280 * sc, EY - 95 * sc, EX + 280 * sc, EY + 95 * sc);
      SQA.label(c, 'LEFT:', -95, 0, 96, { fill: '#FFFFFF' }); SQA.label(c, String(left), 165, 0, 120, { fill: '#FFD21A', glow: 'rgba(255,200,40,.35)' }); c.restore(); }
  }
  function draw(c, v, s = 1) {
    const C = CLOSES.find(q => v >= q.a && v < q.b), S = SCOPES.find(q => v >= q.a && v < q.b);
    let cam = window.CAM_FIX || camField(v);
    if (!window.CAM_FIX && C) drawClose(c, v, s, C);
    else if (!window.CAM_FIX && S) drawScope(c, v, s, S);
    else { camSet(c, s, cam); drawWorld(c, v); }
    if (!window.NO_OVERLAY) overlay(c, v, s, cam);
    for (const q of [...CLOSES, ...SCOPES]) for (const tc of [q.a, q.b]) { const u = v - tc; if (u >= 0 && u < .12) { c.setTransform(s, 0, 0, s, 0, 0); c.fillStyle = `rgba(255,255,255,${.35 * (1 - u / .12)})`; c.fillRect(0, 0, 1920, 1080); } }
  }
  // ================= timeline meta for tools/stoplist_long.mjs
  function tlMeta() {
    const actions = [], effects = [], events = [];
    for (const e of SHOTS) { events.push({ t: e.t, name: `${e.id} shot (${e.kind}${e.reason ? '/' + e.reason : ''})` });
      if (e.kind === 'fire') { actions.push({ start: e.t, end: e.t + FIRE[1], name: `${e.id} fire: burns + crumbles` }); effects.push({ start: e.t, end: e.t + FIRE[1] + 1.5, name: 'fire + ash smoke' }); }
      else if (e.kind === 'ice') { actions.push({ start: e.t, end: e.t + ICE.frost, name: `${e.id} ice: freezes` }); actions.push({ start: e.t + ICE.hold, end: e.t + ICE.gone, name: `${e.id} ice: cracks + shatters` }); }
      else if (e.kind === 'chem') { actions.push({ start: e.t, end: e.t + CHEMT.run, name: `${e.id} chem: green + panic run` }); actions.push({ start: e.t + CHEMT.run, end: e.t + CHEMT.pop + CHEMT.popDur, name: `${e.id} + partner pop` }); }
      else if (e.kind === 'chem2') {}
      else actions.push({ start: e.t + FALL0, end: e.t + FALL1, name: `${e.id} falls (shot)` });
      effects.push({ start: e.t - .02, end: e.t + .3, name: 'muzzle flash + tracer' }); }
    for (const q of TURNS) { actions.push({ start: q.t0, end: q.t1, name: `doll head turns to ${q.to}` }); events.push({ t: q.t0, name: `doll turns: ${q.to === 'face' ? 'red' : 'green'}${q.quick ? ' (quick)' : ''}` }); }
    const S = P.slips; events.push({ t: S.JM.wob[0], name: 'JM loses balance' }, { t: S.IT.ah[0], name: 'IT ah... ah...' }, { t: S.NO.shiver[0], name: 'NO shivers (scope)' }, { t: S.MX.fast[0], name: 'MX runs fast' });
    for (const q of CLOSES) events.push({ t: q.a, name: `sniper close-up (${q.id})` }); for (const q of SCOPES) events.push({ t: q.a, name: `scope view (${q.id})` });
    if (G1) { for (const [id, t] of Object.entries(CROSS)) events.push({ t, name: `${id} over the line` }); for (const [id, t] of Object.entries(ARRIVE)) actions.push({ start: t, end: t + .8, name: `${id} plops down on the sand` });
      events.push({ t: END.card0, name: 'LEFT: 36' }); }
    events.sort((a, b) => a.t - b.t);
    const cuts = [...CLOSES, ...SCOPES].flatMap(q => [q.a, q.b]).sort((a, b) => a - b);
    return { end: DUR, cuts, scenes: cuts, firstEvent: SHOTS[0].t, title: { present: true, required: true }, actions, effects, events, mustSee: [], dead: SHOTS.map(e => ({ id: e.id, t: e.t })),
      speech: speech().map(L => ({ who: L.who, start: L.start, end: L.end })) };
  }
  return { setData, draw, bs, head, light, deathPose, camField, tlMeta, get DUR() { return DUR; }, FALL: [FALL0, FALL1], FIRE, ICE, CHEMT, guardsState, speech, get CLOSES() { return CLOSES; }, get SCOPES() { return SCOPES; }, get STEPS() { return STEPS.map(s => ({ v0: s.v0, tin: s.tin, v1: s.v1, tout: s.tout })); }, CLOSE0, SCOPE0, SCOPE1, END };
})();
