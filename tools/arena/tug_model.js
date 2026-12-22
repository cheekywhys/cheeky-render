// tools/arena/tug_model.js — long_squid_g2 «TUG OF WAR» (game 2 of «ИГРА В КАЛЬМАРА», 150 s; video time = game time).
// The whole game as functions of time, no drawing: the teams, every player's place and pose, the rope displacement D(t), the axe, the falls,
// the lines (voices), the camera, the events. Used by the page (tools/arena/scene_tug.js) AND by node (tools/arena/squid_g2_check.mjs):
// a plain script that sets globalThis.TUGM.
// World = the background picture (notes/refs/squid/squid_tug_ai.png 2048×1152) scaled to 1920×1080; below y 1080 the pit and the
// concrete go on (scene_tug draws them) so the camera can tilt down after the falling team.
// D > 0 = the rope (and every player holding it) moves right. s(side) = the «back» direction: L team → −1, R team → +1.
(function (G) {
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
  const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
  const hash = x => { const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const K = 1920 / 2048, DUR = 138;   // fix2 (13.12): the game ends at 138 s (was 150)
  const MUSIC = { file: 'music_lib/Racecar - The Grey Room _ Density & Time.mp3', from: 0, to: DUR, fadeOut: 1.2, lufs: -30, duckDb: -6 };   // fix2: cut to the new length, soft 1.2 s fade
  // ---------------- the place (world px)
  const R = 27, SP = 62, EDGE_L = 722, EDGE_R = 1198, ROPE_Y = 566, FLOOR_Y = 599, CX = 960;
  const FRONT = { L: 652, R: 1268 };   // the front players stand 70 px from their edge at D = 0
  const feetY = k => k % 2 ? 590 : 599; // a light zig-zag: the odd ones half a step further back on the platform
  // ---------------- the teams (front player first). Chosen from the 36 who passed game 1 (out/long_squid_g1/positions.json, state 3):
  // every team mixes regions; the big ones spread: T1 IN FR GB, T2 CA SA, T3 BR DE CN RU (the strong one), T4 none — the weak one;
  // its captain (the front) GR is a middle, well-known country. RU and UA never meet (UA is in T1, RU in T3).
  const TEAMS = { 1: ['FR', 'IN', 'NG', 'GB', 'MA', 'UA', 'CO', 'FI', 'LB'], 2: ['CA', 'KE', 'NL', 'SA', 'CI', 'CH', 'LK', 'AT', 'CY'],
                  3: ['BR', 'DE', 'GH', 'CN', 'RO', 'MN', 'RU', 'DK', 'IE'], 4: ['GR', 'CZ', 'NP', 'KR', 'LR', 'BE', 'NZ', 'HR', 'SE'] };
  const NUM = { BR: 51, IN: 41, CA: 7, NG: 13, KR: 4, NL: 27, CH: 15, GR: 9, CN: 57, RU: 16, UA: 32, DE: 44, FR: 43, GB: 47, SA: 17, MA: 49, RO: 18, IE: 24, CI: 12, LR: 1, DK: 31, NZ: 21,
    SE: 39, NP: 46, FI: 56, KE: 40, LK: 30, MN: 25, LB: 6, CY: 33, CO: 48, BE: 3, HR: 58, CZ: 36, GH: 54, AT: 8 };   // the players' numbers from game 1 (the same jackets)
  const SIDE = { 1: 'L', 2: 'R', 3: 'L', 4: 'R' }, s_ = t => SIDE[t] === 'R' ? 1 : -1;
  const IDS = [1, 2, 3, 4].flatMap(t => TEAMS[t]), WHO = {}; for (const t of [1, 2, 3, 4]) TEAMS[t].forEach((id, k) => { WHO[id] = { team: t, k }; });
  // fix1 (13.12): team 4 stands 60 px further back, so after the slow drag its front GR is still ~2 balls from the edge at «Lean back!»
  // and the three half-ball steps forward end over the platform.
  const OFF4 = 72;
  const base = (t, k) => FRONT[SIDE[t]] + (t === 4 ? OFF4 : 0) + s_(t) * k * SP;
  const CAPTAIN = 'GR';
  // ---------------- the two matches: rope keys [t, D] (eased between keys; equal neighbours = a stand-off that trembles)
  const M = [
    { n: 1, L: 1, R: 2, win: 1, lose: 2, walk: [6.9, 11.2], pick: [11.2, 12.6], start: 13.0, tc: 63.25,
      keys: [[13.0, 0], [14.3, 0], [16.0, 30], [21.5, 30], [24.5, -18], [30.4, -18], [32.3, 22], [37.8, 22], [39.0, 5], [39.8, 5], [41.0, -14], [41.8, -14], [43.0, -30],
             [47.3, -30], [48.3, -44], [53.2, -44], [54.6, -50], [58.6, -50], [60.4, -62]],
      slip: { team: 2, k: 4, t: 47.3 } },
    { n: 2, L: 3, R: 4, win: 4, lose: 3, walk: [70.8, 74.6], pick: [74.6, 75.6], start: 75.6, tc: 117.05,
      // fix1: a slow, nearly steady drag (22 px in 13 s); «Lean back!» 90.0–91.2; three steps of 28 px (half a ball), 0.85 s each, T3 pitches
      // forward 0.6 s after steps 1 and 2 and falls on its face after step 3 (the yank).
      keys: [[75.6, 0], [76.0, 0], [80.0, -8], [81.0, -8], [84.6, -15], [85.4, -15], [89.0, -22], [97.6, -22],
             [98.45, -50], [99.05, -50], [99.9, -78], [100.5, -78], [101.35, -106], [102.15, -84], [104.2, -84], [105.5, -50], [107.4, -50],
             [108.7, -15], [110.9, -15], [112.2, 18], [114.1, 18], [115.2, 45]],
      lean: [90.0, 91.2], freeze: [91.2, 97.6], steps: [[97.6, 98.45, 99.05], [99.05, 99.9, 100.5], [100.5, 101.35, 101.35]], yank: [101.35, 102.15] } ];
  const AXE = { shake: .6, fall: .6,   // draft fix (stop-list p.3): the release tremble .2 → .6 s, so «released, falls, cuts» lasts 1.2 s; the chop time stays
 drop: 92, hitAt: .531, up: [1.6, 3.1] };   // d(u) = drop·u² over the fall; the blade edge reaches the rope (72 px) at u = .885 → .531 s
  for (const m of M) { m.tr = m.tc - AXE.shake - AXE.hitAt; }
  // T1 after its win: tumble back at the cut, get up, a short fist pump, walk off left; T3 walks in from the left after it; T4 from the right.
  // At the end T1 walks back onto the left platform (T3 fell from it): 18 on the platforms.
  const T1OFF = [67.0, 70.6], T1BACK = [129.6, 134.0];
  const WALKV = 760;   // walk-in distance (px) from off the screen
  // ---------------- D(t)
  function D(m, v) { const ks = m.keys; if (v <= ks[0][0]) return 0;
    for (let i = 0; i < ks.length - 1; i++) { const [a, da] = ks[i], [b, db] = ks[i + 1]; if (v >= b) continue;
      if (da === db) { const fr = m.freeze && v >= m.freeze[0] && v < m.yank[0], amp = (fr ? .5 : 2.6) * seg(v, a, a + .5) * (1 - seg(v, b - .4, b));
        return da + amp * (sin(v * 9.3 + m.n) * .65 + sin(v * 15.7 + 2 * m.n) * .35); }
      return lerp(da, db, eio((v - a) / (b - a))); }
    return ks[ks.length - 1][1]; }
  const Dvel = (m, v) => (D(m, v + 1 / 60) - D(m, v - 1 / 60)) * 30;
  const Dend = m => m.keys[m.keys.length - 1][1];
  // ---------------- the losers' chain after the cut: they slide to the edge (the cut rope drags them), teeter, go over one by one
  const SLIDE_A = 950, FALL_G = 760;
  const CHAIN = {};
  for (const m of M) { const t = m.lose, s = s_(t), edge = SIDE[t] === 'R' ? EDGE_R : EDGE_L, de = Dend(m); let prevOver = -9; const out = [];
    TEAMS[t].forEach((id, k) => { const x0 = base(t, k) + de, xe = edge + s * 6, dist = abs(x0 - xe), tEdge = m.tc + .12 + Math.sqrt(2 * dist / SLIDE_A) + .03 * hash(k * 3.7 + m.n);
      const hold = (k === 0 ? .1 : .05) + .22 * hash(k * 5.1 + m.n * 2), over = Math.max(tEdge + hold, prevOver + .14 + .22 * hash(k * 3.7 + m.n * 5)); prevOver = over;   // one by one, uneven gaps
      const vx = -s * (90 + 70 * hash(k * 2.3 + m.n)), spin = -s * (2.2 + 2.4 * hash(k * 4.9 + m.n)), g = FALL_G * (.92 + .16 * hash(k * 1.3 + m.n));
      out.push({ id, k, x0, xe, tEdge, over, vx, spin, g }); });
    CHAIN[m.n] = out; for (const q of out) q.m = m.n; }
  const chainOf = id => { const w = WHO[id]; for (const m of M) if (m.lose === w.team) return CHAIN[m.n][w.k]; return null; };
  // ---------------- one player at time v → { x (centre), y (centre), feet: [x, y], rot (rad, + = clockwise), mode, hands, sp (walk speed), ph (walk phase), … }
  // modes: off | walk | idle | pick | pull | slipped | tumble | cheer | drag | belly | fall | gone
  function walkPose(t, k, x0, x1, a, b, v, o = {}) { const u = seg(v, a, b), x = lerp(x0, x1, u), sp = abs(x1 - x0) / (b - a), fy = feetY(k);
    return { x, y: fy - R, feet: [x, fy], rot: 0, mode: 'walk', hands: null, sp, ph: (v - a) * sp / 30 + k * .5, dir: Math.sign(x1 - x0), ...o }; }
  function state(id, v) {
    const { team: t, k } = WHO[id], s = s_(t), b0 = base(t, k), fy = feetY(k), side = SIDE[t];
    const m = t <= 2 ? M[0] : M[1], isWin = m.win === t;
    // --- before the walk-in / T3 + T4 before their match: off the screen
    if (v < m.walk[0] - .001 && !(t === 1 && v >= T1BACK[0])) return { x: b0 + s * WALKV, y: fy - R, feet: [b0 + s * WALKV, fy], rot: 0, mode: 'off' };
    if (v < m.walk[1]) return walkPose(t, k, b0 + s * WALKV, b0, m.walk[0] + .06 * k, m.walk[1], v);
    // --- picking the rope up: bend to the rope on the floor, grab, straighten (the rope rises into the hands)
    if (v < m.pick[1]) { const u = seg(v, m.pick[0], m.pick[1]), bend = sin(u * Math.PI) * .42, lift = eio(seg(u, .45, 1));
      return { x: b0, y: fy - R + bend * 6, feet: [b0, fy], rot: -s * bend, mode: 'pick', hands: 'rope', lift, sp: 0, ph: 0 }; }
    // --- the match
    if (v < m.tc) { const d = D(m, v), vel = Dvel(m, v), gain = cl(s * vel / 30, -1, 1);   // gain > 0: the rope moves to this team's back
      let lean = .2 + .12 * cl((v - m.start) / 1.2) + .08 * gain + .03 * sin(v * 1.7 + k), x = b0 + d, rot, mode = 'pull', y = fy - R, extra = {};
      if (v < m.start) lean = .2 * seg(v, m.pick[1], m.start);
      // M2: T4 lean back on «Lean back!», the stand-off, the three slow steps forward; T3 pitched forward on the yank, dragged on their bellies
      // fix1: T4 is dragged nearly upright (≤15°), then «Lean back!»: the whole team leans back 41° as one, the bodies go back and up a little,
      // the legs (drawn from the hips to the shoes) brace forward; each of the three steps: the forward foot, then the back foot, half a ball.
      if (m.lean && t === 4) { const L = eio(seg(v, m.lean[0], m.lean[1])) * (1 - .45 * seg(v, m.yank[0], m.yank[1]));
        if (v < m.lean[1]) lean = Math.min(lean, .26);
        if (L > 0) { const ln = lerp(lean, .72, L), fx = x - s * R * .5 * L; let fF = fx - s * .36 * R, fB = fx + s * .36 * R, lF = 0, lB = 0, bobS = 0;
          m.steps.forEach(([a, b], n) => { if (v < a || v >= b) return; const u = seg(v, a, b), da = D(m, a), dd = D(m, b) - da, x0 = b0 + da - s * R * .5 * L;
            fF = x0 - s * .36 * R + dd * eio(seg(u, 0, .55)); fB = x0 + s * .36 * R + dd * eio(seg(u, .45, 1)); lF = sin(Math.PI * seg(u, 0, .55)); lB = sin(Math.PI * seg(u, .45, 1)); bobS = sin(Math.PI * u);
            extra.step = u; extra.stepK = n; });
          return { x: x + s * R * .62 * L, y: fy - R - 7 * L - 3 * bobS, feet: [fx, fy], shoes: [[fF, fy - 8 * lF], [fB, fy - 8 * lB]], legs: L, rot: s * ln, mode, hands: 'rope', sp: abs(vel), ph: v * 2 + k * .7, gain, lean: ln, ...extra }; } }
      if (m.lean && t === 3) {
        // after steps 1 and 2 the rope suddenly gives: T3 pitch forward for 0.6 s and pull again; after step 3 — the yank, on their faces
        for (const [, b, c] of m.steps) if (c > b && v >= b && v < c) { const n = sin(Math.PI * seg(v, b, c)), ln = lerp(lean, -.5, n);
          return { x: x - s * R * .55 * n, y: fy - R + 5 * n, feet: [x - s * R * .2 * n, fy], rot: s * ln, mode, hands: 'rope', sp: abs(vel), ph: v * 2 + k * .7, gain, lean: ln, nod: n }; }
        if (v >= m.yank[0]) { const u = seg(v, m.yank[0], m.yank[1]); const fall = eo(u);
          rot = lerp(s * lean, -s * 1.25, fall); y = lerp(fy - R, fy - R * .62, eo(seg(u, .4, 1))); mode = u < 1 ? 'pitch' : 'belly';
          // a try to get up between two heaves (106.0–107.3: the back ones rise on their knees, the next heave drops them again)
          if (v >= 106.0 && v < 107.6 && k % 2 === 1) { const w = sin(seg(v, 106.0, 107.6) * Math.PI); rot = lerp(rot, -s * .45, w); y = lerp(y, fy - R * .9, w); extra.tryUp = w; }
          return { x, y, feet: [x - s * 4, fy], rot, mode, hands: 'rope', sp: abs(vel), ph: v * 3 + k, gain, ...extra }; } }
      // M1: the slip
      if (m.slip && t === m.slip.team && k === m.slip.k && v >= m.slip.t && v < m.slip.t + 2.6) { const u = v - m.slip.t, down = u < .45 ? eo(u / .45) : u < 1.8 ? 1 : 1 - eio(seg(u, 1.8, 2.6));
        return { x, y: fy - R + down * R * .42, feet: [x - s * (8 + 18 * down), fy - down * 6], rot: s * (lean + .55 * down), mode: down > .05 ? 'slipped' : 'pull', hands: 'rope', sp: abs(vel), ph: v * 4, gain, slipU: u, feetUp: down }; }
      rot = s * lean;
      const lb = Math.max(0, lean - .15);   // the body hangs back over the heels and sinks a little: the lean reads even on a round body
      return { x: x + s * R * 1.25 * lb, y: fy - R + R * .32 * lb, feet: [x - s * R * .45 * lean, fy], rot, mode, hands: 'rope', sp: abs(vel), ph: v * 2 + k * .7, gain, lean, ...extra }; }
    // --- after the cut
    if (t === m.lose) { const q = CHAIN[m.n][k], x0 = q.x0, u = v - m.tc - .12;
      if (v < q.over) { const xs = u > 0 ? x0 - s * Math.min(abs(x0 - q.xe), .5 * SLIDE_A * u * u) : x0, at = v >= q.tEdge;
        const tip = at ? .55 + .25 * sin((v - q.tEdge) * 22) : .25 + .3 * seg(u, 0, .4);
        const lying = m.n === 2, rr = lying ? -s * 1.25 : -s * tip, yy = lying ? fy - R * .62 : fy - R;
        return { x: xs, y: yy, feet: [xs + s * 6, fy], rot: rr, mode: at ? 'teeter' : 'drag', hands: 'rope', sp: 200, ph: v * 6 + k, chain: q }; }
      const w = v - q.over, x = q.xe + q.vx * w, cx = cl(x, EDGE_L + R * 1.1, EDGE_R - R * 1.1), y = fy - R + .5 * q.g * w * w;
      if (y > 1080 + 760) return { x: cx, y, feet: [cx, y + R], rot: 0, mode: 'gone' };
      return { x: cx, y, feet: [cx, y + R], rot: (m.n === 2 ? -s * 1.25 : -s * .8) + q.spin * w, mode: 'fall', hands: 'flail', fw: w, chain: q }; }
    // winners: tumble back at the cut (sit on the floor, legs up), get up, cheer
    const xe = b0 + Dend(m), u = v - m.tc;
    const back = s * (16 + 14 * hash(k * 2.2 + t)), tum = eo(seg(u, 0, .35)) * (1 - eio(seg(u, 1.7, 2.5)));
    const xr = xe + back * eo(seg(u, 0, .35)) + (b0 - xe - back) * eio(seg(u, 2.5, 3.6));   // after getting up they step back to their places
    if (t === 1 && v >= T1OFF[0]) {   // T1 walks off left, comes back at the end
      if (v < T1OFF[1]) return walkPose(t, k, b0, b0 - WALKV, T1OFF[0] + .05 * (8 - k), T1OFF[1], v);
      if (v < T1BACK[0]) return { x: b0 - WALKV, y: fy - R, feet: [b0 - WALKV, fy], rot: 0, mode: 'off' };
      if (v < T1BACK[1]) return walkPose(t, k, b0 - WALKV, b0, T1BACK[0] + .06 * k, T1BACK[1], v, { back: 1 });
      if (v < T1BACK[1] + 3.0) return { x: b0, y: fy - R, feet: [b0, fy], rot: 0, mode: 'cheer', hands: 'cheer', sp: 0, ph: v * 4 + k };   // fix1: back, cheering silently
      return { x: b0, y: fy - R, feet: [b0, fy], rot: 0, mode: 'idle', hands: null, sp: 0, ph: 0 }; }
    const mode = u < 2.5 ? 'tumble' : 'cheer';
    return { x: xr, y: fy - R + tum * R * .4, feet: [xr - s * 10 * tum, fy - tum * 10], rot: s * 1.05 * tum, mode, hands: u < 2.5 ? null : 'cheer', sp: abs(b0 - xe - back) / 1.1 * (u > 2.5 && u < 3.6 ? 1 : 0), ph: v * 4 + k, tum, feetUp: tum }; }
  // ---------------- the axe: drop (world px) at time v
  function axe(v) { for (const m of M) { const a = m.tr, sh = v - a; if (sh < -.001 || v > m.tc + AXE.up[1] + .01) continue;
      if (sh < AXE.shake) return { drop: 0, shake: 1, m: m.n, phase: 'shake' };
      const f = sh - AXE.shake; if (f < AXE.fall) return { drop: AXE.drop * K * Math.pow(f / AXE.fall, 2) / K, m: m.n, phase: 'fall', u: f / AXE.fall };
      const up = seg(v, m.tc + AXE.up[0], m.tc + AXE.up[1]), bounce = v < m.tc + .35 ? 5 * sin(seg(v, m.tr + AXE.shake + AXE.fall, m.tc + .35) * Math.PI) : 0;
      return { drop: AXE.drop * (1 - eio(up)) - bounce, m: m.n, phase: up > 0 ? 'up' : 'down' }; }
    return { drop: 0, phase: 'rest' }; }
  // ---------------- lines (planned timing; tools/arena/data/squid_g2_speech.js replaces them with the real takes)
  const SPEECH = [];
  const say = (who, start, dur, text) => SPEECH.push({ who, start, end: +(start + dur).toFixed(2), text });
  const chant = (t, start) => TEAMS[t].forEach(id => say(id, start, .55, 'Pull!'));
  say('SPK', .5, 2.4, 'Game two. Tug of war.'); say('SPK', 4.6, 2.1, 'Nine players per team.');
  chant(2, 14.1); chant(1, 21.3); say('CA', 25.5, .8, 'Hold on!'); chant(2, 30.3); chant(1, 37.6); chant(1, 39.6); chant(1, 41.6); say('CA', 48.6, .8, 'Hold on!'); chant(1, 53.0); say('CA', 55.6, .8, 'Hold on!'); chant(1, 58.4);
  say('BR', 72.6, .8, 'Too easy!');
  chant(3, 75.8); chant(3, 79.3); say('GR', 81.4, .8, 'Hold on!'); chant(3, 82.8); chant(3, 86.3); say('GR', 89.2, .8, 'Lean back!'); chant(3, 92.6); chant(3, 95.1); say('GR', 96.6, .8, 'Three steps!');
  chant(4, 102.3); chant(4, 103.6); say('BR', 105.6, .8, 'Hold on!'); chant(4, 107.2); chant(4, 110.7); say('BR', 112.4, .8, 'Hold on!'); chant(4, 113.9);
  say('GR', 126.5, .8, 'We did it!');   // fix1: no chorus at 134 — T1 comes back and cheers silently
  say('SPK', 133.0, 2.1, 'Game two is over.');   // fix2: was 141.8
  // falling cries (ElevenLabs, no words): each loser as it goes over the edge
  for (const m of M) for (const q of CHAIN[m.n]) SPEECH.push({ who: q.id, start: +(q.over + .03).toFixed(2), end: +(q.over + .88).toFixed(2), text: '(falling cry)', cry: 1 });
  SPEECH.sort((a, b) => a.start - b.start);
  // ---------------- the camera: keys [t, target]; target = {x, y, z} or a function of v; eased between keys (hold = two equal keys)
  const W0 = { x: 960, y: 540, z: 1 };
  const front = (t, z, dy = 0) => v => { const q = state(TEAMS[t][0], v); return { x: q.x - s_(t) * 70, y: q.y - 8 + dy, z }; };
  const at = (id, z, dx = 0) => v => { const q = state(id, v); return { x: q.x + dx, y: q.y - 6, z }; };
  const mark = z => v => ({ x: CX + ropeD(v), y: ROPE_Y - 20, z });
  const AXEC = { x: 960, y: 470, z: 2.0 }, F12 = { x: 960, y: 560, z: 1.55 };
  // fix1: «Lean back!» → the fall of T3: ONE medium shot of T4 (x 443–1920: the whole T4, the rope, the mark and the front of T3), no moves;
  // T4's joy after the pit: a medium shot of T4 (x 790–1920)
  // fix2: «Lean back!» → the end of step 3: a medium shot of T4 ONLY (z 2.78 → balls 150 px; x 1140–1831: GR + 6 neighbours, the rope runs
  // off to the left, no T3, no mark), fixed; then a cut to T3 falling on their faces and dragged on their bellies.
  const MEDT4 = { x: 1485.5, y: 565, z: 2.78 }, MEDJ = { x: 1560, y: 560, z: 1.7 };
  const step = (a, b, tg) => [[a, W0], [a, tg], [b, tg], [b, W0]];   // a close-up = a hard cut in and a hard cut out (two keys at one time)
  const CAM = [[0, W0],
    ...step(11.4, 14.0, F12), ...step(16.2, 19.2, front(2, 2.4)), ...step(21.0, 24.4, front(1, 2.4)), ...step(26.6, 29.4, mark(2.7)),
    ...step(37.2, 40.4, front(1, 2.3)), ...step(46.9, 49.9, at('CI', 2.3)), ...step(55.0, 57.4, front(2, 2.4)),
    [60.2, W0], [60.2, front(2, 2.3)], [61.7, front(2, 2.3)], [61.7, AXEC], [63.45, AXEC], [63.45, W0], [63.6, W0],                                   // the front at the edge → the axe
    [64.9, { x: 960, y: 900, z: 1.05 }], [66.4, { x: 960, y: 1250, z: 1.1 }], [67.2, { x: 960, y: 1250, z: 1.1 }], [68.5, W0],   // tilt down after the falling team, back up
    ...step(72.2, 74.2, front(3, 2.2)), ...step(81.0, 83.6, front(4, 2.4)), ...step(85.8, 88.0, front(4, 2.7, 22)),            // «Too easy!»; T4 dragged; GR glances at the edge
    [88.9, W0], [88.9, MEDT4], [101.35, MEDT4],                              // «Lean back!» → hold → «Three steps!» → 3 steps: T4 only
    ...step(101.35, 104.0, front(3, 2.2)),                                    // CUT: T3 fall on their faces, dragged on their bellies ...step(104.6, 106.4, front(4, 2.3)), ...step(108.6, 110.8, mark(2.7)),
    [112.0, W0], [112.0, front(3, 2.4)], [115.0, front(3, 2.4)], [115.0, AXEC], [117.2, AXEC],                                // T3 front at the edge → the axe; 117.2 CUT to the pit
    [122.2, MEDJ], [126.1, MEDJ], [126.1, front(4, 2.3)], [127.9, front(4, 2.3)], [127.9, W0], [133.0, W0], [133.0, { x: 996, y: 540, z: 1.0 }], [DUR + 2.5, { x: 996, y: 470, z: 1.1 }]];   // fix3: a wide shot of all 18 (T1 x 129 … T4 x 1863), slow push-in up toward them (less pit), still moving on the last frame
  const PIT = [117.2, 122.2];
  const CUTS = [...new Set([...CAM.filter((k, i) => i && k[0] === CAM[i - 1][0]).map(k => k[0]), ...PIT])].sort((a, b) => a - b);   // hard cuts of the camera   // the second fall seen from the bottom of the pit (a cut in and a cut out)
  const ev = (fn, v) => typeof fn === 'function' ? fn(v) : fn;
  function cam(v) { if (v >= PIT[0] && v < PIT[1]) return { pit: 1, x: 960, y: 540, z: 1 };
    let i = 0; while (i < CAM.length - 1 && v >= CAM[i + 1][0]) i++;
    if (i >= CAM.length - 1) return { ...ev(CAM[CAM.length - 1][1], v) };
    const [a, A] = CAM[i], [b, B] = CAM[i + 1], u = eio(seg(v, a, b)), p = ev(A, v), q = ev(B, v);
    return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), z: lerp(p.z, q.z, u) }; }
  const ropeD = v => v < M[0].tc ? D(M[0], v) : v >= M[1].pick[0] && v < M[1].tc ? D(M[1], v) : 0;
  // ---------------- events (stop-list p.10) and «cuts» (the pit)
  const EVENTS = [{ t: .5, name: 'speaker: Game two' }, { t: 1.0, name: 'team draw: flags fly into 4 teams' }, { t: 6.9, name: 'teams 1 + 2 walk in' }, { t: 11.2, name: 'they pick up the rope' },
    { t: 14.3, name: 'T2 pulls first' }, { t: 21.5, name: 'T1 pulls back (lead changes)' }, { t: 30.4, name: 'T2 leads again' }, { t: 37.8, name: 'T1 heaves ×3' },
    { t: 47.3, name: 'CI slips, sits down' }, { t: 53.2, name: 'T1 heave' }, { t: 58.6, name: 'T1 last heave: CA at the edge' }, { t: M[0].tr, name: 'the axe released' }, { t: M[0].tc, name: 'the axe cuts the rope' },
    { t: 67.0, name: 'T1 walks off' }, { t: 68.2, name: 'LEFT: 27' }, { t: 68.2, name: 'a new rope is lowered' }, { t: 70.8, name: 'teams 3 + 4 walk in' }, { t: 74.6, name: 'they pick up the rope' },
    { t: 76.0, name: 'T3 drags T4' }, { t: 81.1, name: 'T4 slides closer to the edge' }, { t: 84.6, name: 'T4 dragged' }, { t: 90.0, name: 'T4 leans back as one' }, { t: 93.0, name: 'the mark frozen' },
    { t: 97.6, name: 'step 1' }, { t: 98.45, name: 'T3 pitch forward' }, { t: 99.05, name: 'step 2' }, { t: 99.9, name: 'T3 pitch forward' }, { t: 100.5, name: 'step 3' }, { t: 101.35, name: 'T3 fall on their faces' }, { t: 103.8, name: 'T4 heave' }, { t: 106.0, name: 'T3 tries to get up' },
    { t: 107.4, name: 'T4 heave' }, { t: 110.9, name: 'T4 heave' }, { t: 114.1, name: 'T4 heave: BR at the edge' }, { t: M[1].tr, name: 'the axe released' }, { t: M[1].tc, name: 'the axe cuts the rope' },
    { t: 122.2, name: 'T4 cheers' }, { t: 129.6, name: 'T1 walks back in' }, { t: 136.5, name: 'T4 sit down, tired' }, { t: 133.0, name: 'speaker: Game two is over' }, { t: 135.0, name: 'LEFT: 18' }];
  for (const m of M) for (const q of CHAIN[m.n]) EVENTS.push({ t: q.over, name: `${q.id} falls` });
  EVENTS.sort((a, b) => a.t - b.t);
  // ---------------- fix1: the view from the bottom of the pit (screen px 1920×1080). Two dark concrete walls of the pit rise to a light slit of sky
  // between the platforms (narrower to the top: we look up and a little along the pit); the axe and a piece of the cut rope in the slit.
  // T3 go over the left lip one by one and fall straight at the camera: each from the slit (scale ~1) to past the lens (scale 11) in PITF.T s.
  const SLIT = { top: [800, 1120], bot: [660, 1260], y0: -20, y1: 1100 };
  const slitX = (y, side) => { const u = (y - SLIT.y0) / (SLIT.y1 - SLIT.y0); return lerp(SLIT.top[side], SLIT.bot[side], u); };
  const PITF = { T: 2.3, lipT: .45, VP: [960, 300], smax: 13 };
  function pitFallers(v) { const out = [];
    for (const q of CHAIN[2]) { const w = v - q.over; if (w < -PITF.lipT) continue; const k = q.k;
      const ly = 250 + 330 * hash(k * 5.7 + 2), lip = [slitX(ly, 0) + 18, ly];   // where he goes over: the left lip of the slit
      if (w < 0) { out.push({ q, x: lip[0] + 20 - 10 * sin(v * 22 + k), y: lip[1] - 20, sc: 2.0, rot: -.6 + .25 * sin(v * 22 + k), w, lip: 1 }); continue; }   // teetering on the lip
      const d = 1 - w / PITF.T; if (d <= 1 / PITF.smax) continue;
      const sc = Math.min(PITF.smax, 2.0 / d);
      const tg = [PITF.VP[0] + 110 * (hash(k * 3.1 + 1) - .5) * 2, PITF.VP[1] + 90 * (hash(k * 7.3 + 4) - .5) * 2];   // where he drifts to (then flies past the lens)
      const p = [lerp(lip[0], tg[0], eo(cl(w / .9))), lerp(lip[1], tg[1], eo(cl(w / .9)))];
      out.push({ q, x: PITF.VP[0] + (p[0] - PITF.VP[0]) * sc, y: PITF.VP[1] + (p[1] - PITF.VP[1]) * sc + 40 * sc, sc, rot: -.6 + q.spin * w * .5, w }); }
    return out.sort((a, b) => a.sc - b.sc); }
  G.TUGM = { MUSIC, SLIT, slitX, PITF, pitFallers, OFF4, CUTS, NUM, K, DUR, R, SP, EDGE_L, EDGE_R, ROPE_Y, FLOOR_Y, CX, FRONT, feetY, TEAMS, SIDE, s_, IDS, WHO, base, CAPTAIN, M, AXE, T1OFF, T1BACK, D, Dvel, Dend, ropeD, CHAIN, chainOf, state, axe, SPEECH, CAM, PIT, cam, EVENTS,
    U: { cl, seg, lerp, eio, eo, hash } };
})(typeof window !== 'undefined' ? window : globalThis);
