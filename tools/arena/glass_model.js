// tools/arena/glass_model.js — long_squid_g3 «GLASS BRIDGE» (game 3 of «ИГРА В КАЛЬМАРА», 180 s; video time = game time).
// The whole game as functions of time, no drawing: the draw order, the bridge layout (which pane of each row holds), every attempt
// (who, which pane, holds or breaks), every player's place and pose, the panes (intact / cracking / broken), the lines, the camera, the events.
// Used by the page (scene_glass.js) AND by node (glass_plan.mjs, squid_g3_check.mjs): a plain script that sets globalThis.GLM.
// World = the background picture (notes/refs/squid/squid_glass_ai.png 2048×1152) scaled to 1920×1080 (K = 0.9375).
// HONESTY: the layout and every choice come from one PRNG (mulberry32(SEED)); the seed was picked by tools/arena/glass_plan.mjs from the
// first seeds that give the story the task needs (16 falls, the last two cross). A fragile pane ALWAYS breaks, a tempered one ALWAYS holds;
// a row once known is never missed (the players behind walk only on known panes).
(function (G) {
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
  const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
  const hash = x => { const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const sin = Math.sin, abs = Math.abs;
  // fix2 (13.12): the start is 10.75 s shorter — the announcement + THE ORDER in 0–6 s, LR's first jump at ~7.0 s; everything after moves earlier
  const SH = 10.75, K = 1920 / 2048, DUR = 180 - SH;
  const MUSIC = { file: 'music_lib/Stats - The Grey Room _ Density & Time.mp3', from: 0, to: DUR, fadeOut: 1.2, lufs: -30, duckDb: -6 };
  // ---------------- the place (world px), measured on the picture (glass_plan.mjs --measure): the ledges' top faces y 565 (back) … 614 (front);
  // the left top face ends at x 278 (back) / 242 (front), the right one starts at 1642 / 1673 (the inner side faces make them slant).
  const R = 22, ROWS = 20, BACK_Y = 566, FRONT_Y = 614;
  const LANE_Y = [579, 601];             // feet line of the far (0) and the near (1) pane
  const xL = y => lerp(278, 242, (y - 565) / 49), xR = y => lerp(1642, 1673, (y - 565) / 49);
  const rowX = (r, y) => lerp(xL(y), xR(y), (r + .5) / ROWS);   // the centre of row r at depth y
  const paneC = (r, lane) => [rowX(r, LANE_Y[lane]), LANE_Y[lane]];
  // ---------------- the players: the 18 who passed game 2 (team 1 + team 4), the same jackets and numbers
  const NUM = { FR: 43, IN: 41, NG: 13, GB: 47, MA: 49, UA: 32, CO: 48, FI: 56, LB: 6, GR: 9, CZ: 36, NP: 46, KR: 4, LR: 1, BE: 3, NZ: 21, HR: 58, SE: 39 };
  const POOL = ['FR', 'IN', 'NG', 'MA', 'UA', 'CO', 'FI', 'LB', 'GR', 'CZ', 'NP', 'LR', 'BE', 'NZ', 'HR', 'SE'];   // the last two places are fixed by the task: GB and KR
  // ---------------- the random game
  const SEED = 1104;   // set by glass_plan.mjs
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function game(seed) {
    const rnd = mulberry(seed * 7919 + 13);
    const pool = POOL.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const order = [...pool, ...(rnd() < .5 ? ['GB', 'KR'] : ['KR', 'GB'])];
    const safe = []; for (let r = 0; r < ROWS; r++) safe.push(rnd() < .5 ? 0 : 1);
    const att = []; let R0 = -1; const line = order.slice();
    while (R0 < ROWS - 1 && line.length) { const who = line[0], row = R0 + 1, lane = rnd() < .5 ? 0 : 1, ok = lane === safe[row];
      att.push({ who, row, lane, ok, n: order.indexOf(who) }); R0++; if (!ok) line.shift(); }
    return { order, safe, att, alive: line.slice() };
  }
  // the story the task needs (glass_plan.mjs searches the seeds with this test)
  const FAIL_KINDS = ['bold', 'dither', 'eyes', 'peek', 'runup', 'count', 'tiptoe', 'push', 'wobble', 'bold', 'eyes', 'dither', 'runup', 'peek', 'rush', 'tiptoe'];
  const PUSH_I = FAIL_KINDS.indexOf('push'), RUSH_I = FAIL_KINDS.indexOf('rush');
  function storyOk(g) {
    const falls = g.att.filter(a => !a.ok), wins = g.att.filter(a => a.ok);
    if (falls.length !== 16 || g.alive.length !== 2) return false;
    const w16 = wins.filter(a => a.n < 16).map(a => a.n), w17 = wins.filter(a => a.n === 16);
    if (w17.length !== 1 || wins.some(a => a.n === 17) || w16.length !== 3) return false;   // the 17th makes exactly one tense jump, the 18th none
    if (!(w16[0] >= 1 && w16[0] <= 4 && w16[1] >= 5 && w16[1] <= 9 && w16[2] >= 10 && w16[2] <= 14)) return false;   // one «it holds!» at the start, the middle, the end
    if (w16.includes(PUSH_I) || w16.includes(RUSH_I) || w16.includes(PUSH_I + 1)) return false;   // the pushed, the rushed and the pusher: one attempt each
    return true;
  }
  const GAME = game(SEED);
  const ORDER = GAME.order, SAFE = GAME.safe, IDS = ORDER.slice();
  // ---------------- the timeline of the attempts
  // fail slot: [t0 … tj) hesitation (by kind) · tj take-off · tl landing · tc crack starts (0.5 s) · ts the pane shatters, the ball drops · t1 end
  // win slot: 2.2 s hesitation, the jump, 0.9 s relief.
  const FLY = .8, CRACK = .5, AFTER = 2.9;   // the flight 0.8 s (a small action must be seen ≥ 0.8 s)
  const LF = { bold: 7.4, dither: 10.4, eyes: 8.8, peek: 9.2, runup: 8.6, count: 8.4, tiptoe: 9.6, push: 10.6, wobble: 9.2, rush: 7.6 };
  const T_START = 15.0 - SH, T_LASTFALL_END = 163.4 - SH;
  const ATT = []; { let fi = 0; for (const a of GAME.att) ATT.push({ ...a, kind: a.ok ? 'win' : FAIL_KINDS[fi++] }); }
  { const wins = ATT.filter(a => a.ok && a.n < 16).length, sumF = ATT.filter(a => !a.ok).reduce((s, a) => s + LF[a.kind], 0);
    const kf = (T_LASTFALL_END - T_START - wins * 3.6) / sumF;   // scale the fail slots so the 16th fall's slot ends at 165
    let t = T_START;
    for (const a of ATT) { a.t0 = t;
      if (a.ok) { const hes = a.n === 16 ? 1.5 : 2.2; a.tj = t + hes; a.tl = a.tj + FLY; a.t1 = a.tl + .9; }
      else { const L = LF[a.kind] * kf, extra = a.kind === 'wobble' ? .9 : a.kind === 'tiptoe' ? 1.1 - FLY : 0;
        a.tj = t + L - AFTER - CRACK - .12 - FLY - extra; a.tl = a.kind === 'tiptoe' ? a.tj + 1.1 : a.tj + FLY; a.tc = a.tl + .12 + (a.kind === 'wobble' ? .9 : 0); a.ts = a.tc + CRACK; a.t1 = t + L; }
      t = a.t1; } }
  const FALLS = ATT.filter(a => !a.ok); FALLS.forEach((a, i) => { a.fi = i; });
  const PUSH = FALLS[PUSH_I], RUSH = FALLS[RUSH_I];
  // the push: the pusher (the next in line) hops onto the leader's pane 1.7 s before the shove, shoves at tj − .3; the leader flies off unwillingly
  if (PUSH) { PUSH.pusher = ORDER[PUSH.n + 1]; PUSH.tHop = PUSH.tj - 1.7; PUSH.tShove = PUSH.tj - .3; }
  // ---------------- the line changes: [t, R0, line]; every player's spot = R0 − n (spot ≥ 0: a known pane of that row; ≤ −1: the left ledge; ≥ 20: the right ledge)
  const CH = [{ t: -1, R0: -1, line: ORDER.slice(), from: {} }];
  { let R0 = -1, line = ORDER.slice();
    for (const a of ATT) { const prev = {}; line.forEach((id, n) => { prev[id] = R0 - n; });
      if (a.ok) { R0++; CH.push({ t: a.tl + .3, R0, line: line.slice(), from: { ...prev, [a.who]: R0 }, after: a }); }
      else { R0++; line = line.slice(1); if (a === PUSH) prev[PUSH.pusher] = R0 - 1;
        CH.push({ t: a.ts + 1.0, R0, line: line.slice(), from: prev, after: a }); } }
    // the end: the 17th (on row 19) hops onto the right ledge and steps in, the 18th runs after him over the known panes
    const prev = {}; line.forEach((id, n) => { prev[id] = R0 - n; }); CH.push({ t: ATT[ATT.length - 1].tl + .55, R0: R0 + 2, line: line.slice(), from: prev, fin: 1 }); }
  const FIN = CH[CH.length - 1];
  // fix1 (13.12): the left ledge holds the whole queue of 18 from the first frame: a crowd of 6 columns × 3 depths (x 236 … 36, feet y 597 / 579 / 612)
  const LEDGE_Y = [597, 579, 612];
  const spotPos = s => { if (s <= -1) { const q = -s - 1, col = Math.floor(q / 3), d = q % 3; return [236 - 40 * col - (d === 1 ? 14 : d === 2 ? 10 : 0) - 4 * (col % 2), LEDGE_Y[d]]; }
    if (s >= ROWS) { const q = s - ROWS; return [[1702, LANE_Y[1] + 2], [1758, LANE_Y[0]]][Math.min(q, 1)]; }
    return paneC(s, SAFE[s]); };
  const STEP = .8;   // one hop of a player behind: 0.6 s in the air + 0.2 s settling (≥ 0.8 s)
  // ---------------- one player at time v → { x, y (centre), feet: [x, y], rot, mode, hands, … }
  // modes: off | walk | idle | hop | lead | jump | land | crack | fall | gone | push | cheer
  const attOf = id => ATT.filter(a => a.who === id);
  function changeAt(v) { let i = 0; while (i < CH.length - 1 && v >= CH[i + 1].t) i++; return CH[i]; }
  const delayN = n => .12 + .2 * Math.min(n, 6);
  function hopArc(p, q, u, hgt = 26) { return [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - hgt * 4 * u * (1 - u)]; }
  function spotPose(id, v) {
    const C = changeAt(v), n = C.line.indexOf(id); if (n < 0) return null;
    const to = C.R0 - n, from = C.from[id] ?? to, steps = to - from, d = C.t + delayN(n), u = steps > 0 ? (v - d) / STEP : 1;
    if (steps <= 0 || u >= steps) { const p = spotPos(to); return { x: p[0], y: p[1] - R, feet: p, rot: 0, mode: C.fin && to >= ROWS ? 'cheer' : 'idle', spot: to }; }
    const k = Math.max(0, Math.floor(u)), f = Math.max(0, u - k), a = from + k, b = a + 1, p = spotPos(a), q = spotPos(b), onLedge = (a <= -1 && b <= -1) || (a >= ROWS && b >= ROWS);
    if (u < 0) return { x: p[0], y: p[1] - R, feet: p, rot: 0, mode: 'idle', spot: from };
    if (onLedge) { const x = lerp(p[0], q[0], eio(f)), y = lerp(p[1], q[1], eio(f)); return { x, y: y - R, feet: [x, y], rot: 0, mode: 'walk', sp: abs(q[0] - p[0]) / STEP, ph: (v - d) * 3, dir: 1 }; }
    const hf = seg(f, 0, .75), [x, y] = hopArc(p, q, hf), settle = f > .75 ? sin(seg(f, .75, 1) * Math.PI) : 0;
    return { x, y: y - R, feet: [x, y], rot: .12 * sin(hf * Math.PI), mode: 'hop', hopU: hf, settle, dir: 1 }; }
  const WALK_IN = [0, 0];   // fix1: no walk-in — the queue stands on the ledge from the first frame
  function state(id, v) {
    const n0 = ORDER.indexOf(id);
    // the walk-in onto the left ledge (the queue spots, from off the screen on the left)
    if (false) { const p = spotPos(-1 - n0), a = WALK_IN[0] + .1 * n0, b = WALK_IN[1] + .1 * n0;
      if (v < a) return { x: p[0] - 700, y: p[1] - R, feet: [p[0] - 700, p[1]], rot: 0, mode: 'off' };
      const x = lerp(p[0] - 700, p[0], seg(v, a, b)); return { x, y: p[1] - R, feet: [x, p[1]], rot: 0, mode: 'walk', sp: 700 / (b - a), ph: (v - a) * 3 + n0 * .5, dir: 1 }; }
    // own attempts
    for (const a of attOf(id)) if (v >= a.t0 && v < (a.ok ? a.t1 : 1e9)) return leadPose(a, v);
    // the pusher on the leader's pane
    if (PUSH && id === PUSH.pusher && v >= PUSH.tHop && v < PUSH.ts + 1.0) return pusherPose(v);
    const sp = spotPose(id, v); if (sp) return sp;
    return { x: 0, y: 0, feet: [0, 0], rot: 0, mode: 'gone' };
  }
  // the leader's own attempt: hesitation by kind → take-off → flight → landing → (holds: relief | breaks: crack, the drop)
  function leadPose(a, v) {
    const P0 = spotPos(a.row - 1), P1 = paneC(a.row, a.lane), dirLane = a.lane === 0 ? -1 : 1, base = { kind: a.kind, att: a };
    if (v < a.tj) { const u = v - a.t0, h = a.tj - a.t0; let dx = 0, dy = 0, rot = 0, look = [1, .2], lean = 0, extra = {};
      switch (a.kind) {
        case 'dither': { const ph = u / h; const w = ph < .3 ? 0 : ph < .55 ? -1 : ph < .8 ? 1 : 0, sm = sin(seg(ph, .3, .55) * Math.PI) - sin(seg(ph, .55, .8) * Math.PI) * 0;
          lean = ph < .3 ? 0 : ph < .55 ? sin(seg(ph, .3, .55) * Math.PI) * -1 : ph < .8 ? sin(seg(ph, .55, .8) * Math.PI) : 0; void w; void sm;
          dx = 8 * abs(lean); dy = 7 * lean; rot = .12 * lean; look = [.6, lean < 0 ? -.4 : lean > 0 ? .7 : .1 * sin(u * 3)]; break; }
        case 'bold': { const c2 = seg(v, a.tj - .35, a.tj); dy = 6 * c2; extra.sq = c2; look = [1, .15]; break; }
        case 'eyes': extra.eyesShut = seg(v, a.tj - 2.0, a.tj - 1.7); extra.tremble = seg(v, a.tj - 2.0, a.tj - 1.5); look = [.8, .3]; break;
        case 'peek': { const p = sin(seg(v, a.t0 + .8, a.t0 + 3.0) * Math.PI); dx = 14 * p; rot = .35 * p; look = [.4, .95 * p + .2 * (1 - p)]; extra.shudder = seg(v, a.t0 + 1.9, a.t0 + 2.2) * (1 - seg(v, a.t0 + 2.6, a.t0 + 3.0)); break; }
        case 'runup': { const b1 = seg(v, a.tj - 1.25, a.tj - .7), r1 = seg(v, a.tj - .5, a.tj); dx = -20 * eio(b1) + 20 * eio(r1); extra.walk = b1 > 0 && b1 < 1 ? -1 : r1 > 0 ? 1 : 0; look = [1, .1]; break; }
        case 'count': { for (const k of [1.6, 1.05, .5]) { const w = seg(v, a.tj - k, a.tj - k + .4); if (w > 0 && w < 1) { dy = -12 * sin(w * Math.PI); extra.sq = sin(w * Math.PI) < .3 ? .5 : 0; extra.nod = 1; } } look = [1, .25]; break; }
        case 'tiptoe': look = [.8, .45]; extra.tremble = .5; break;
        case 'wobble': look = [1, .2]; break;
        case 'push': { const ph = u / h; lean = sin(seg(ph, .1, .45) * Math.PI) * -1 + sin(seg(ph, .45, .7) * Math.PI); dx = 6 * abs(lean); dy = 6 * lean; look = [.5, lean < 0 ? -.4 : .6];
          if (v >= PUSH.tShove) { const s2 = seg(v, PUSH.tShove, a.tj); dx = 10 * s2; rot = .4 * s2; extra.shoved = s2; } break; }
        case 'rush': look = [.9, .5 * (1 - seg(v, a.tj - .5, a.tj))]; extra.flinch = seg(v, a.t0 + .4, a.t0 + .6) * (1 - seg(v, a.t0 + 1.2, a.t0 + 1.6)); break;
        case 'win': look = [1, .3]; if (a.n === 16) extra.tremble = 1; break; }
      if (a.kind === 'push') dx += 12 * seg(v, PUSH.tHop + .3, PUSH.tHop + .7);   // makes room for the pusher on his pane
      if (a.kind !== 'tiptoe' && a.kind !== 'push') extra.crouch = seg(v, a.tj - .3, a.tj);
      return { x: P0[0] + dx, y: P0[1] - R + dy + 5 * (extra.crouch || 0), feet: [P0[0] + dx * .5, P0[1]], rot, mode: 'lead', lean, look, ...extra, ...base }; }
    if (v < a.tl) { const u = (v - a.tj) / (a.tl - a.tj), hgt = a.kind === 'tiptoe' ? 10 : a.kind === 'bold' || a.kind === 'runup' ? 52 : a.kind === 'push' ? 18 : 36;
      const uu = a.kind === 'tiptoe' ? eio(u) : u, [x, y] = hopArc(P0, P1, uu, hgt);
      return { x, y: y - R, feet: [x, y], rot: (a.kind === 'push' ? .5 : .18) * sin(u * Math.PI) * (a.kind === 'push' ? 1 : 1), mode: a.kind === 'tiptoe' ? 'step' : 'jump', ju: u, ...base }; }
    if (a.ok) { const u = v - a.tl; return { x: P1[0], y: P1[1] - R, feet: P1, rot: 0, mode: 'land', lu: u, relief: seg(u, .25, .7), ...base }; }
    if (v < a.ts) { const u = v - a.tl, wob = a.kind === 'wobble' && v < a.tc ? sin(u * 18) * .3 * (1 - seg(v, a.tc - .2, a.tc)) : 0;
      return { x: P1[0] + 3 * wob, y: P1[1] - R, feet: P1, rot: wob, mode: v < a.tc ? 'land' : 'crack', lu: u, cu: seg(v, a.tc, a.ts), wob: abs(wob) > .02 ? 1 : 0, ...base }; }
    const w = v - a.ts - .12, g = 300, drift = (a.lane ? 1 : -1) * 10;
    if (w < 0) return { x: P1[0], y: P1[1] - R + 3, feet: P1, rot: 0, mode: 'fall', fw: 0, hang: 1, ...base };   // a cartoon beat: hangs in the air an instant
    const y = P1[1] - R + .5 * g * w * w; if (y > 2400) return { x: 0, y: 0, feet: [0, 0], rot: 0, mode: 'gone' };
    void dirLane; return { x: P1[0] + drift * w, y, feet: [P1[0] + drift * w, y + R], rot: (a.fi % 2 ? 1 : -1) * 1.6 * w, mode: 'fall', fw: w, hands: 'flail', ...base }; }
  function pusherPose(v) {
    const a = PUSH, P0 = spotPos(a.row - 2), P1 = spotPos(a.row - 1), Q = [P1[0] - 15 * (1 - seg(v, a.ts + .4, a.ts + .9)), P1[1]];
    if (v < a.tHop + STEP) { const [x, y] = hopArc(P0, Q, eio(seg(v, a.tHop, a.tHop + STEP))); return { x, y: y - R, feet: [x, y], rot: 0, mode: 'hop', kind: 'pusher' }; }
    const s = seg(v, a.tShove - .25, a.tShove), back = seg(v, a.tShove, a.tShove + .35);
    return { x: Q[0] - 6 * s + 14 * eo(back) * (1 - seg(v, a.tShove + .6, a.tShove + 1.1)), y: Q[1] - R, feet: Q, rot: -.25 * s + .45 * eo(back) * (1 - seg(v, a.tShove + .6, a.tShove + 1.1)), mode: 'push', shove: back, kind: 'pusher' }; }
  // ---------------- the panes at time v: [row][lane] → { st: 'ok' | 'crack' | 'broken', u (crack 0..1), ts, imp: [x,y] }
  function panes(v) { const out = [];
    for (let r = 0; r < ROWS; r++) { out.push([{ st: 'ok' }, { st: 'ok' }]);
      for (const a of FALLS) if (a.row === r && v >= a.tc) out[r][a.lane] = v < a.ts ? { st: 'crack', u: seg(v, a.tc, a.ts), att: a } : { st: 'broken', ts: a.ts, att: a }; }
    return out; }
  // ---------------- lines (planned; tools/arena/data/squid_g3_speech.js replaces them with the real takes)
  const SPEECH = [], say = (who, start, dur, text) => SPEECH.push({ who, start: +start.toFixed(2), end: +(start + dur).toFixed(2), text });
  say('SPK', .5, 2.6, 'Game three. Glass bridge.');
  { const d = FALLS.find(a => a.kind === 'dither'); say(d.who, d.t0 + .8, .9, 'Which one?'); }
  { const d = FALLS.filter(a => a.kind === 'dither')[1]; if (d) say(d.who, d.t0 + 1.2, .9, 'Which one?'); }
  if (PUSH) { say(PUSH.pusher, PUSH.tHop - 1.3, .8, 'Just go!'); say(PUSH.who, PUSH.tShove + .05, .8, 'Wait, no!'); say(PUSH.pusher, PUSH.ts + .9, .7, 'Sorry!'); }
  if (RUSH) { const n1 = ORDER[RUSH.n + 1], n2 = ORDER[RUSH.n + 2]; say(n1, RUSH.t0 + .35, .8, 'Hurry up!'); say(n2, RUSH.t0 + 1.35, .8, 'Hurry up!'); }
  // fix2: shouts in the long quiet stretches (stop-list p.9 ≤ 8 s), each by the player who hesitates there
  { const a = ATT.find(q => q.ok); say(a.who, a.t0 + .8, .9, 'Please hold!'); }                                // fix3: MA before his first jump — the pane holds, relief
  { const a = FALLS.find(q => q.kind === 'tiptoe'); say(a.who, a.t0 + 1.6, 1.0, "Don't look down!"); }         // BE, to himself, before the tiptoe step
  { const a = FALLS.filter(q => q.kind === 'bold')[1]; say(a.who, a.t0 + 1.15, .8, 'Here I go!'); }           // SE, before his bold jump
  { const a = FALLS.filter(q => q.kind === 'runup')[1]; say(a.who, a.t0 + .3, 1.0, 'Okay, okay.'); }          // LB, psyching himself up (the gap 125–136 s of the draft)
  { const a = FALLS.filter(q => q.kind === 'tiptoe')[1]; say('KR', a.t0 + 1.8, .9, 'Almost there!'); }         // KR (the last in line), the gap before UA's step (8.3 s in the draft too)
  const T_OVER = 172.4 - SH, T_LEFT2 = 174.8 - SH;
  say(ORDER[16], FIN.t + 2.2, .9, "We're safe!");
  say('SPK', T_OVER, 2.0, 'Game three is over.');
  for (const a of FALLS) SPEECH.push({ who: a.who, start: +(a.ts + .1).toFixed(2), end: +(a.ts + .95).toFixed(2), text: '(falling cry)', cry: 1 });
  SPEECH.sort((p, q) => p.start - q.start);
  // ---------------- the timer on the board: 03:00 until the first step onto the bridge (fix2), then real time; it stops when the last player steps onto the right ledge
  const T_FINISH = FIN.t + delayN(1) + 3 * STEP, T_STEP0 = ATT[0].tj;   // the 18th's last step ends; LR's take-off
  const T_TOTAL = 160;   // owner 13.12 (after fix3): 02:40 until the first step, then real time — the rush lands at ~00:30
  const timerLeft = v => Math.max(0, T_TOTAL - Math.max(0, Math.min(v, T_FINISH) - T_STEP0));
  // ---------------- the camera: the follow camera (z 1.8) on the leader; a step in on every crack; short wide shots (hard cuts) ~ every 30 s
  const ZF = 3, ZC = 4,   // fix1: ×3 follow (~8 rows), the crack step to ×4
    W0 = { x: 960, y: 540, z: 1 };
  function followX(v) {   // the leader's «rest» x, eased over each jump/hop of the line front
    let a = ATT[0]; for (const q of ATT) if (v >= q.t0) a = q;
    const p0 = a.row > 0 ? rowX(a.row - 1, 590) : spotPos(-1)[0], p1 = rowX(a.row, 590),   // fix1: the row's middle (both lanes) — no jump when the next leader stands on the other lane
      u = eio(seg(v, a.tj - .15, a.tl + .55)); return lerp(p0, p1, u); }
  const WIDE = [];
  for (const target of [44, 74, 104, 134].map(x => x - SH)) { const a = FALLS.filter(q => q.tj - q.t0 > 3.4).sort((p, q) => abs(p.t0 + 1 - target) - abs(q.t0 + 1 - target))[0];
    if (a) WIDE.push([a.tj - 2.6, a.tj - .8]); }
  function cam(v) {
    if (v < T_START) { const u = eio(seg(v, 1.0, T_START)); return { x: lerp(960, 560, u), y: lerp(540, 520, u), z: lerp(1, 1.7, u) }; }   // fix1 intro: the whole bridge + the crowd, then a slow push in toward the crowd
    for (const [a, b] of WIDE) if (v >= a && v < b) return { ...W0, wide: 1 };
    if (v >= T_OVER) { const u = seg(v, T_OVER, DUR + 1.5); return { x: lerp(960, 1080, u), y: lerp(540, 548, u), z: lerp(1.0, 1.12, u), wide: 1 }; }   // the end: the whole bridge, a slow push in
    let x = followX(v) + 70, y = 585, z = ZF;
    if (v >= FIN.t - .2) { const u = eio(seg(v, FIN.t - .2, FIN.t + 2.6)); x = lerp(x, 1560, u); }
    for (const a of FALLS) { const es = u => .5 - .5 * Math.cos(Math.PI * u), kin = es(seg(v, a.tc - .1, a.tc + .4)), kout = es(seg(v, a.ts + .05, a.ts + .55)),   // fix1: sine ease, 0.5 s each way (≤ 40 px/frame)
      k = kin * (1 - kout);
      if (k > 0) { const p = paneC(a.row, a.lane); x = lerp(x, p[0] + 45, k); y = lerp(y, p[1] - 25, k); z = lerp(z, ZC, k); } }
    return { x, y, z }; }
  const CUTS = [T_START, ...WIDE.flat(), T_OVER].sort((p, q) => p - q);
  // ---------------- events (stop-list)
  const EVENTS = [{ t: .5, name: 'speaker: Game three. Glass bridge.' }, { t: .6, name: 'the draw: the order of the 18' }];
  for (const a of ATT) { EVENTS.push({ t: a.tj, name: `${a.who} ${a.kind === 'tiptoe' ? 'steps' : 'jumps'} to row ${a.row + 1} (${a.lane ? 'near' : 'far'})` });
    if (a.ok) EVENTS.push({ t: a.tl, name: `the pane holds: ${a.who}` }); else { EVENTS.push({ t: a.tc, name: `the pane cracks under ${a.who}` }, { t: a.ts, name: `${a.who} falls` }); } }
  if (PUSH) EVENTS.push({ t: PUSH.tHop, name: `${PUSH.pusher} hops onto ${PUSH.who}'s pane` }, { t: PUSH.tShove, name: `${PUSH.pusher} shoves ${PUSH.who}` });
  for (const L of SPEECH) if (!L.cry) EVENTS.push({ t: L.start, name: `${L.who}: ${L.text}` });
  EVENTS.push({ t: FIN.t, name: 'the last two cross to the right ledge' }, { t: T_LEFT2, name: 'LEFT: 2' });
  EVENTS.sort((p, q) => p.t - q.t);
  G.GLM = { K, DUR, MUSIC, R, ROWS, BACK_Y, FRONT_Y, LANE_Y, xL, xR, rowX, paneC, NUM, POOL, SEED, game, storyOk, mulberry, GAME, ORDER, SAFE, IDS, ATT, FALLS, PUSH, RUSH, FAIL_KINDS,
    CH, FIN, spotPos, STEP, state, panes, SPEECH, T_OVER, T_LEFT2, T_FINISH, T_STEP0, SH, timerLeft, cam, CUTS, WIDE, EVENTS, WALK_IN, T_START, changeAt,
    U: { cl, seg, lerp, eio, eo, hash } };
})(typeof window !== 'undefined' ? window : globalThis);
