// tools/arena/scene_squid_scenes.js — long_squid_scenes (owner 13.12): the 3 scenes between the games + the award after game 4, as ONE clip of 45 s
// (each piece is cut out of it into the final video):  0–10 EGG (dorm, between games 1 and 2) · 10–20 BED (dorm, between 2 and 3) · 20–30 TEA (dinner,
// between 3 and 4) · 30–45 AWARD (the game 4 field). No voices, no new sounds. Props: tools/arena/scenes_art.js (SCA). API like scene_final: draw(c, v, s), tlMeta(), DUR.
window.SSC = (() => {
  const { cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const seg = (t, a, b) => cl((t - a) / (b - a)), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
  const SCENES = [{ id: 'egg', t0: 0, dur: 10, bg: 'dorm' }, { id: 'bed', t0: 10, dur: 10, bg: 'dorm' }, { id: 'tea', t0: 20, dur: 10, bg: 'dinner' }, { id: 'award', t0: 30, dur: 15, bg: 'final' }];
  const DUR = 45, SUIT = '#1E7E62';
  // the players' numbers (game 1 jackets, tug_model NUM)
  const NUM = { FR: 43, BR: 51, IN: 41, CA: 7, DE: 44, KE: 40, GR: 9, GB: 47, KR: 4, NG: 13, FI: 56, CZ: 36, BE: 3, SE: 39 };
  const IDS = Object.keys(NUM);
  // ================= the dorm: bed k (0..8) — left post x = 39 + 207k; the lower mattress top y 692, the upper 538 (measured on squid_dorm_ai.png → 1920×1080)
  const BED = k => 39 + 207 * k, LOW = 692, UP = 538;
  // ================= one countryball, world coords; m = mood: { mouth, brow, browK, look, lid, wide, fear, sweat, happy, squint, jit, sx, sy, rot, hands: [fn(c, rr, toL)], shoes, mouthK }
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  function ball(c, id, x, y, r, t, m = {}) {
    const i = IDS.indexOf(id), br = sin(t * 2.4 + i * 1.3), fit = CLIB.outfit(id, t, 'squid');
    let sx = (m.sx || 1) * (1 + .02 * br), sy = (m.sy || 1) * (1 - .02 * br);
    const toL = (wx, wy) => [(wx - x) / sx, (wy - y) / sy + r];   // world → ball-local (centre origin)
    if (m.shoes !== false) { c.save(); c.translate(x, y - .96 * r); CLIB.U.sqShoes(c, r, m.walk ? t * 9 * PI : 0, m.walk ? .9 : 0); c.restore(); }
    const props = [...(fit.props || [])]; if (m.sweat) props.push(sweatP(t + i));
    for (const h of m.hands || []) props.push((c2, rr) => h(c2, rr, toL));
    FUF.ball(c, { id, x, y, r, t, shadow: m.shadow ?? 1, look: m.look || [0, 0], lid: Math.max(m.lid || 0, blink(i, t)), brow: m.brow || 'sly', browK: m.browK ?? 1, wide: m.wide || 0, jit: m.jit || [0, 0], fear: m.fear || 0,
      mouth: m.mouth || 'pressP', mouthK: m.mouthK ?? 1, happy: m.happy || 0, squint: m.squint, sx, sy, rot: m.rot || 0, mouthY: 0, under: [], inside: [], props, over: m.over || [] });
    return { x, y, r, sx, sy, toL, face: [x, y - r * sy + .1 * r * sy], mouth: [x, y - r * sy + .36 * r * sy] }; }
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); };
  const sweatP = t => (c, rr) => { for (let k = 0; k < 2; k++) { const u = (t * 1.6 + k / 2) % 1; drop(c, (k ? 1 : -.9) * (.5 + .45 * u) * rr, (-.8 + .95 * u * u) * rr, .11 * rr, 1 - u * .6); } };
  // a glove from the side of the ball to a WORLD point (hx, hy); kind fist|open|pinch|palmUp; side ±1
  const hand = (side, hx, hy, kind = 'fist', a = 0, o = {}) => (c, rr, toL) => { const [lx, ly] = toL(hx, hy); FUF.glove(c, side * .78 * rr, .12 * rr, lx, ly, .42 * rr, a, kind, { sleeve: SUIT, ...o }); if (o.pinky) pinky(c, lx, ly, .42 * rr, a); };
  const restHand = (side, kind = 'fist') => (c, rr) => FUF.glove(c, side * .78 * rr, .12 * rr, side * 1.0 * rr, .58 * rr, .42 * rr, side * .3, kind, { sleeve: SUIT });
  function pinky(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a - 1.25); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = s * .09; c.beginPath(); c.roundRect(s * .15, -s * .12, s * .95, s * .25, s * .12); c.fill(); c.stroke();
    c.lineWidth = s * .05; c.beginPath(); c.moveTo(s * .55, -s * .1); c.lineTo(s * .55, s * .1); c.stroke(); c.restore(); }   // fix1: the pinky, long and white, clearly OUT
  // ================= the camera: { x, y, z } world, z ≥ 1 (clamped inside the picture)
  const camOf = k => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: cl(k.x, hw, 1920 - hw), cy: cl(k.y, hh, 1080 - hh) }; };
  const step = (t, t0, d, A, B) => { const u = eio(seg(t, t0, t0 + d)); return { x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u), z: lerp(A.z, B.z, u) }; };
  const WIDE = { x: 960, y: 540, z: 1 };
  const bgDraw = (c, key) => c.drawImage(SCA.IMG[key], 0, 0, 1920, 1080);

  // ======================================================= SCENE 1 — EGG (10 s)
  // 7 of the 36 who passed game 1 on the bunks; the guard hands out the last two boxes (KE, FR); everybody already holding a box eats the egg
  // (to the mouth, a bite, chewing — 3 bites and it is gone); FR sniffs, wrinkles his nose, puts the egg down, pulls a baguette from under the pillow, bites happily.
  const E = { CA: [0, LOW], BR: [1, UP], IN: [2, LOW], DE: [3, UP], FR: [4, LOW], KE: [5, LOW], GR: [6, UP] };
  const seatOf = id => [BED(E[id][0]) + (id === 'FR' ? 102 : 78), E[id][1]], RE = 48;   // FR sits off the pillow: the baguette comes out from under it
  const EG = { give: { KE: [.8, 1.8], FR: [2.6, 3.6] }, guardIn: [0, .8], toFR: [1.8, 2.6], guardOut: [3.6, 5.2],
    open: [3.7, 4.5], up: [4.5, 5.3], sniff: [5.3, 6.1], down: [6.1, 6.9], pull: [6.9, 7.7], bite: [8.0, 8.8], chew: [8.8, 10], push: [3.6, 4.2] };   // fix1: to the mouth 8.0–8.5, bite 8.5–8.8, chewing 1.2 s
  const GUARD_Y = 850, GR_R = 76;   // keys fix: the guard closer and bigger — his arm reaches the bunk
  function guardX(t) { const kx = seatOf('KE')[0] + 40, fx = seatOf('FR')[0] + 60;
    if (t < EG.guardIn[1]) return lerp(2010, kx, eo(seg(t, ...EG.guardIn))); if (t < EG.toFR[0]) return kx; if (t < EG.toFR[1]) return lerp(kx, fx, eio(seg(t, ...EG.toFR)));
    if (t < EG.guardOut[0]) return fx; return lerp(fx, 2060, eio(seg(t, ...EG.guardOut))); }
  // an eater: 3 bites, each cycle 2.3 s from its own offset: raise 0.8 → bite (mouth open 0.3 s) → chew 1.2; afterwards licks lips once and sits happy
  function eater(id, t, got) { const off = hash(IDS.indexOf(id) * 5.1) * 1.2, tt = t - got - off; const out = { bite: 0, hand: 0, mouth: 'pressP', egg: 1 };
    if (tt < 0) return { ...out, hand: 0 };
    const cyc = 2.3, n = Math.floor(tt / cyc), u = tt - n * cyc;
    if (n >= 3) { const w = tt - 3 * cyc; return { bite: 1, hand: 0, egg: 0, mouth: w < .35 ? 'lickP' : 'smugP', happy: w > .35 ? .6 : 0 }; }
    const up = eio(seg(u, 0, .8)), dn = 1 - eio(seg(u, 1.1, 1.8));
    return { bite: n / 3 + (u > .85 ? 1 / 3 : 0), hand: Math.min(up, dn), egg: 1, mouth: u > .78 && u < 1.08 ? 'ohP' : u >= 1.08 ? 'chewT' : 'pressP', mouthK: u >= 1.08 ? .7 + .3 * abs(sin(u * 11)) : 1 }; }
  function sceneEgg(c, t) {
    bgDraw(c, 'dorm');
    const gx = guardX(t), stack = 2 - (t > EG.give.KE[1] ? 1 : 0) - (t > EG.give.FR[1] ? 1 : 0);
    const order = ['BR', 'DE', 'GR', 'CA', 'IN', 'KE', 'FR'];   // the upper bunks first (behind the lower bunks' fronts)
    for (const id of order) {
      const [sx, sy] = seatOf(id), got = EG.give[id] ? EG.give[id][1] : 0, i = IDS.indexOf(id);
      if (id === 'FR') { drawFR(c, t, sx, sy); continue; }
      // the box: on the lap (open) once given; while given: flies from the guard's stack to the lap
      const boxAt = [sx, sy + 6], giving = EG.give[id] && t >= EG.give[id][0] && t < EG.give[id][1];
      const e = eater(id, t, got), lookG = [Math.sign(gx - sx) * .9, .2];
      const hands = [];
      if (t >= got) { const ep = eggPos(sx, sy, e.hand, RE); if (e.egg) hands.push(hand(1, ep[0] + 8, ep[1] + 4, 'fist', -.4)); else hands.push(restHand(1, 'open')); hands.push(hand(-1, boxAt[0] - 22, boxAt[1] - 8, 'open', .3)); }
      else hands.push(restHand(1), restHand(-1));
      const m = t >= got ? { mouth: e.mouth, mouthK: e.mouthK, brow: e.hand > .5 ? 'up' : 'sly', happy: e.happy || (e.mouth === 'chewT' ? .55 : 0), look: e.hand > .2 ? [0, .5] : [0, .6], hands }
        : { mouth: 'hmP', brow: 'worried', look: lookG, hands, sweat: 0 };
      if (giving) m.look = lookG, m.wide = .5;
      const b = ball(c, id, sx, sy, RE, t, m);
      if (t >= got) { SCA.foodBox(c, boxAt[0], boxAt[1] + 18, RE * 1.05, { lid: 1 }); if (e.egg) { const ep = eggPos(sx, sy, e.hand, RE); SCA.egg(c, ep[0], ep[1], RE * .27, -.2, { bite: e.bite }); } }
      if (giving) { const u = eio(seg(t, ...EG.give[id])), from = [gx - 30, GUARD_Y - GR_R * .7 - 30], to = [boxAt[0], boxAt[1] + 18]; SCA.foodBox(c, lerp(from[0], to[0], u), lerp(from[1], to[1], u) - 40 * sin(u * PI), RE * 1.05, { lid: 0 }); }
    }
    // the guard in front, on the floor; reaches with the box while giving
    const giv = Object.entries(EG.give).find(([, [a, b]]) => t >= a && t < b);
    SCA.guardCarry(c, gx, GUARD_Y, GR_R, { t, n: stack - (giv ? 1 : 0) + (giv && t < giv[1][0] + .05 ? 1 : 0), walk: (t < EG.guardIn[1]) || (t >= EG.toFR[0] && t < EG.toFR[1]) || t >= EG.guardOut[0] });
    if (giv) { const [id, [a, b]] = giv, u = eio(seg(t, a, b)), [sx, sy] = seatOf(id), hx = lerp(gx - 30, sx + 10, u), hy = lerp(GUARD_Y - GR_R * .9, sy + 10, u); SCA.guardArm(c, gx - GR_R * .5, GUARD_Y - GR_R * 1.1, hx, hy - 10, GR_R); }
  }
  // the egg: from the box (hand 0) up to the mouth (hand 1)
  const eggPos = (sx, sy, k, r) => [lerp(sx + r * .55, sx + r * .1, k), lerp(sy - 4, sy - r + .36 * r + 4, k)];
  function drawFR(c, t, sx, sy) {
    const r = RE, gotBox = t >= EG.give.FR[1], lid = eio(seg(t, ...EG.open)), boxAt = [sx, sy + 24];
    const mouthP = [sx, sy - r + .36 * r], noseP = [sx + 2, sy - r + .14 * r], restEgg = [sx + r * 1.45, sy - 6];   // the egg put down on the mattress, to his right
    let eggP = null, eggA = -.2, m = { mouth: 'pressP', brow: 'sly', look: [0, .5], hands: [] };
    // the hungry wait + receiving
    if (t < EG.give.FR[0]) { m = { mouth: 'hmP', brow: 'up', browK: .6, look: [Math.sign(guardX(t) - sx) * .9, .1], hands: [restHand(1), restHand(-1)] }; }
    else if (!gotBox) { m = { mouth: 'smugP', brow: 'up', look: [.8, .3], wide: .3, hands: [restHand(1, 'open'), restHand(-1, 'open')] }; }
    else {
      const up = eio(seg(t, ...EG.up)), dn = eio(seg(t, ...EG.down)), pull = eio(seg(t, ...EG.pull)), bite = seg(t, EG.bite[0] + .45, EG.bite[0] + .7);
      if (t < EG.up[0]) { eggP = null; m = { mouth: 'smugP', brow: 'sly', look: [0, .7], hands: [hand(1, sx + 26, boxAt[1] - 36, 'open', -.6), hand(-1, sx - 26, boxAt[1] - 36, 'open', .6)] }; }
      else if (t < EG.down[0]) {   // the egg up to the nose, sniff (the nose wrinkles: squint + worried brows + the tongue to the side)
        const box = [sx + r * .1, boxAt[1] - 30]; eggP = [lerp(box[0], noseP[0] + r * .32, up), lerp(box[1], noseP[1] + 4, up)];
        const sn = seg(t, EG.sniff[0], EG.sniff[0] + .5), dis = seg(t, EG.sniff[0] + .5, EG.sniff[0] + .8);
        m = { mouth: dis > 0 ? 'sideTongueP' : 'pressP', brow: dis > 0 ? 'worried' : 'up', browK: 1, squint: .2 + .6 * dis, lid: sn > 0 && dis === 0 ? .55 : 0, look: [.5, .2], happy: 0, sy: 1 - .04 * sin(sn * PI * 4) * (1 - dis), rot: -.12 * dis,
          hands: [hand(1, eggP[0] + 10, eggP[1] + 6, 'fist', -.6), hand(-1, sx - 26, boxAt[1] - 36, 'open', .6)] }; }
      else {   // the egg goes down onto the mattress; then the baguette from under the pillow (left), into the mouth, a bite, chewing (fix1)
        const ep0 = [noseP[0] + r * .32, noseP[1] + 4]; eggP = t < EG.down[1] ? [lerp(ep0[0], restEgg[0], dn), lerp(ep0[1], restEgg[1], dn) - 30 * sin(dn * PI)] : restEgg;
        m = { mouth: t < EG.pull[0] ? 'wavyP' : 'smugP', brow: t < EG.pull[0] ? 'worried' : 'sly', squint: t < EG.pull[0] ? .5 : .2, look: t < EG.pull[0] ? [.7, .3] : [-.8, .2], hands: [], over: [] };
        if (t < EG.down[1]) m.hands.push(hand(1, eggP[0] + 8, eggP[1] + 4, 'fist', -.4)); else m.hands.push(restHand(1, 'open'));
        if (t >= EG.pull[0]) { const B = bagPose(t, sx, sy); m.bag = B;
          m.hands.unshift(hand(-1, B.grip[0], B.grip[1], 'fist', .3));
          if (t >= EG.pull[1]) m.hands.unshift((c2, rr, toL) => { const [lx, ly] = toL(B.x, B.y); SCA.baguette(c2, lx, ly, B.L, B.a, { bite: B.bite }); });   // a prop: the mouth is drawn OVER its end = the end is in the mouth
          if (t >= EG.bite[0]) { const ch = t >= EG.bite[1], op = t < EG.bite[0] + .45; m.mouth = ch ? 'chewT' : op ? 'ohP' : 'puffP'; m.mouthK = ch ? .7 + .3 * abs(sin(t * 11)) : op ? 1.25 : 1;   // final fix: open on the loaf 0.45 s, then closed on the piece while tearing it off m.happy = ch ? 1 : 0; m.brow = 'up'; m.look = [-.2, -.1]; m.squint = ch ? .3 : 0;
            m.rot = ch ? .04 * sin(t * 6) : 0; m.sy = ch ? 1 + .035 * sin(t * 17) : 1;
            if (ch) m.over.push(cheeks(t)); }
          else if (t >= EG.pull[1]) { m.mouth = 'smugP'; m.look = [-.5, .1]; } } }
    }
    // draw: the baguette sliding out from under the pillow (behind the ball), the ball, the box, the egg, the crumbs
    if (m.bag && t < EG.pull[1]) { const B = m.bag; c.save(); c.beginPath(); c.rect(BED(E.FR[0]) + 62, 0, 1920, 1080); c.clip(); SCA.baguette(c, B.x, B.y, B.L, B.a); c.restore(); }
    ball(c, 'FR', sx, sy, r, t, m);
    if (gotBox) SCA.foodBox(c, boxAt[0], boxAt[1], r * 1.05, { lid, egg: t < EG.up[0] && lid > .6 });
    if (eggP) SCA.egg(c, eggP[0], eggP[1], r * .2, eggA, { bite: 0 });
    if (t >= EG.bite[0] + .45) crumbs(c, t - EG.bite[0] - .45, mouthP);
  }
  // the baguette pose (world): start (x, y), angle a, the end at a + L; under the pillow → out → the end INTO the mouth → bite → pulled back a little
  function bagPose(t, sx, sy) {
    const r = RE, L = r * 2.3, py = sy - 12, pil0 = BED(E.FR[0]) + 30, out = eio(seg(t, ...EG.pull));
    const S0 = [pil0 - 70 + 120 * out, py + 2], a0 = .05;
    const a1 = -.32, d = [cos(a1), sin(a1)], mouth = [sx, sy - r + .36 * r], E1 = [mouth[0] + d[0] * .04 * r, mouth[1] + d[1] * .04 * r], S1 = [E1[0] - d[0] * L, E1[1] - d[1] * L];
    const up = eio(seg(t, EG.pull[1], EG.bite[0])), back = eio(seg(t, EG.bite[0] + .45, EG.bite[1])), cut = L * .18 * seg(t, EG.bite[0] + .4, EG.bite[0] + .5);
    let x = lerp(S0[0], S1[0], up), y = lerp(S0[1], S1[1], up), a = lerp(a0, a1, up);
    x -= d[0] * .45 * r * back - d[0] * cut; y -= d[1] * .45 * r * back - d[1] * cut;   // the bitten piece stays in the mouth: shift the loaf so its new end is where the old one was, then pull back
    const grip = [x + cos(a) * L * .4, y + sin(a) * L * .4 + 4];
    return { x, y, a, L, bite: seg(t, EG.bite[0] + .4, EG.bite[0] + .5), grip }; }
  const cheeks = t => (c, rr) => { const k = .5 + .5 * sin(t * 17); c.save(); c.strokeStyle = INK; c.lineWidth = .035 * rr; c.fillStyle = 'rgba(255,170,170,.35)';
    for (const s of [-1, 1]) { const cx = s * .36 * rr, cy = .3 * rr, rad = (.12 + .03 * k) * rr; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.fill(); c.beginPath(); c.arc(cx, cy, rad, s > 0 ? -1.3 : PI - 1.2, s > 0 ? 1.2 : PI + 1.3); c.stroke(); }
    c.restore(); };
  function crumbs(c, a, [mx, my]) { if (a > .6) return; c.save(); for (let i = 0; i < 7; i++) { const h = hash(i * 4.3), vx = (h - .5) * 60, x = mx - 6 + vx * a, y = my + 4 + 40 * a + 160 * a * a * (.6 + .4 * h);
    c.globalAlpha = 1 - a * .7; c.fillStyle = i % 2 ? '#E9B866' : '#FBEBC4'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 2.2 + 1.6 * h, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  const WIDE_EGG = { x: 780, y: 640, z: 1.3 };   // keys fix: the 7 bunks fill the frame (z 1.0 made the balls tiny)
  function camEgg(t) { const [fx, fy] = seatOf('FR'); const C = { x: fx - 10, y: fy - 70, z: 2.25 }; return t < EG.push[0] ? WIDE_EGG : step(t, EG.push[0], EG.push[1] - EG.push[0], WIDE_EGG, C); }

  // ======================================================= SCENE 2 — BED (10 s)
  // the rest of game 2's survivors nervous on the bunks; SE in front builds a bunk bed from a flat box: 3 stages, a hex key; proud; one spare bolt.
  const B2 = { GB: [1, LOW], KR: [2, UP], NG: [3, LOW], FI: [5, UP], CZ: [6, LOW], BE: [7, LOW] };
  const FLOOR = 985, BX = 700, BW = 300, BH = 400, SE_R = 58, TW = BW * .06;
  // fix1: proud 0.9 s → looks at the bolt (eyes wide) 0.8 s → confused + «?» 0.8 s; SE stands right at the post (no rubber arm)
  const BD = { open: [.2, 1.0], walk: [1.0, 1.8], st: [[1.8, 2.8], [3.6, 4.6], [5.4, 6.2]], key: [[2.8, 3.6], [4.6, 5.4], [6.2, 7.0]], proudWalk: [7.0, 7.8], proud: [7.8, 8.6], notice: [8.6, 9.4], conf: [9.2, 10], close: [8.6, 9.1] };
  const AT_POST = BX + BW + TW / 2 + SE_R + 4;
  function seX(t) { const a = 1250, b = AT_POST, c2 = AT_POST + 50; if (t < BD.walk[0]) return a; if (t < BD.walk[1]) return lerp(a, b, eio(seg(t, ...BD.walk))); if (t < BD.proudWalk[0]) return b; return lerp(b, c2, eio(seg(t, ...BD.proudWalk))); }
  function stage(t) { let s = 0; BD.st.forEach(([a, b], i) => { s = Math.max(s, i + eio(seg(t, a, b))); }); return t < BD.st[0][0] ? 0 : s; }
  const JOINTS = [[BX + BW, FLOOR - BH * .22], [BX + BW, FLOOR - BH * .13 + 8], [BX + BW, FLOOR - BH * .27]];   // the bolt heads on the right post, at SE's height
  function question(c, x, y, s, k, t) { if (k <= 0) return; c.save(); c.translate(x, y); const sc = eo(cl(k * 1.6)) * (1 + .06 * sin(t * 7)); c.scale(sc, sc); c.rotate(.12 * sin(t * 3));
    c.font = `900 ${s}px "Arial Black", Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = s * .14; c.strokeStyle = INK; c.strokeText('?', 0, 0); c.fillStyle = '#FFE14A'; c.fillText('?', 0, 0); c.restore(); }
  function sceneBed(c, t) {
    bgDraw(c, 'dorm');
    for (const [id, [k, y]] of Object.entries(B2)) { const i = IDS.indexOf(id), sx = BED(k) + 78, sp = hash(i * 2.7);
      const look = [sin(t * (1.1 + sp) + i) * .8, .1 + .3 * sin(t * .7 + i * 2)], kinds = ['wavyP', 'pressP', 'flatP', 'tightT'];
      ball(c, id, sx, y, RE, t, { mouth: kinds[(i + Math.floor(t / 1.9 + sp * 3)) % 4], brow: 'worried', browK: 1, fear: .45, sweat: 1, wide: .35 + .2 * sin(t * 2 + i), look, jit: [.025 * RE * sin(t * 43 + i), .02 * RE * cos(t * 37 + i)],
        hands: [restHand(1, i % 2 ? 'fist' : 'open'), (c2, rr) => FUF.glove(c2, -.78 * rr, .12 * rr, -.35 * rr, .45 * rr + .05 * rr * sin(t * 9 + i), .42 * rr, .5, 'fist', { sleeve: SUIT })] }); }
    const st = stage(t), open = eio(seg(t, ...BD.open));
    SCA.flatBox(c, 1420, FLOOR, 330, 120, { open });
    if (t >= BD.open[1] && st < 3) SCA.partsPile(c, BX + BW / 2, FLOOR, BW, st);
    SCA.bunk(c, BX, FLOOR, BW, BH, st);
    const x = seX(t), y = FLOOR;
    let m = { mouth: 'smugP', brow: 'sly', look: [-.8, .2], hands: [] }, key = null, bolt = null, q = 0;
    if (t < BD.walk[0]) { const fl = [1420 - 120, FLOOR - 140 - 60 * open]; m = { mouth: 'smugP', brow: 'up', browK: .6, look: [.8, .3], happy: .3, hands: [hand(1, fl[0], fl[1], 'open', -.5), restHand(-1)] }; }
    else if (t < BD.st[0][0]) m = { mouth: 'tightT', brow: 'sly', look: [-.9, 0], walk: 1, hands: [restHand(1), restHand(-1)] };
    else if (t < BD.proudWalk[0]) {
      const k = BD.key.findIndex(([a, b]) => t >= a && t < b), s = BD.st.findIndex(([a, b]) => t >= a && t < b);
      if (k >= 0) { const [jx, jy] = JOINTS[k], u = seg(t, ...BD.key[k]), turn = Math.floor(u * 4) * PI / 2 + eio((u * 4) % 1) * PI / 2;   // 4 quarter turns
        key = { x: jx + 2, y: jy, a: PI * .15 + .6 * sin(turn) }; m = { mouth: 'tightT', brow: 'angry', browK: .7, squint: .45, look: [-.9, (jy - (y - SE_R)) / 200], hands: [hand(-1, jx + 16 + 5 * cos(turn), jy + 4 * sin(turn), 'fist', -PI * .9), restHand(1)] }; }
      else { const j = s >= 0 ? JOINTS[s] : JOINTS[2]; m = { mouth: 'puffP', brow: 'sly', look: [-.9, -.4], hands: [hand(-1, j[0] + 14, j[1] - 6, 'open', .2), restHand(1, 'open')] }; } }
    else if (t < BD.notice[0]) { const p = eio(seg(t, BD.proudWalk[1], BD.proudWalk[1] + .4)); m = { mouth: 'smileT', brow: 'up', browK: .7, happy: p, sy: 1 + .05 * p, sx: 1 - .02 * p, look: [-.5, -.3], walk: t < BD.proudWalk[1] ? 1 : 0,
        hands: [hand(-1, x - SE_R * 1.05, y - SE_R * 1.05, 'thumb', -.3), restHand(1, 'fist')] }; }
    else { const u = eio(seg(t, BD.notice[0], BD.notice[0] + .45)), conf = seg(t, ...BD.conf);
      const palm = [x + SE_R * 1.35, y - SE_R * .45 - 22 * u];   // to the side, below the eyes: the bolt never covers the face
      m = { mouth: conf > 0 ? 'wavyP' : t < BD.notice[0] + .45 ? 'ohP' : 'pressP', brow: conf > 0 ? 'worried' : 'up', browK: 1, happy: 0, wide: conf > 0 ? .5 : .9, look: [.85, .35], rot: .1 * conf + .03 * sin(t * 4) * conf, hands: [restHand(-1, 'open'), hand(1, palm[0], palm[1], 'palmUp', -.1)] };
      bolt = palm; q = conf; }
    if (t >= BD.walk[1] - .3 && t < BD.proudWalk[0] && !key) key = { x: x - SE_R * .9, y: y - SE_R * .45, a: PI * .6, idle: 1 };   // the key waits in his left hand
    ball(c, 'SE', x, y, SE_R, t, m);
    if (bolt) SCA.bolt(c, bolt[0] - 12, bolt[1] - 16, 54, -.12);   // fix1: the spare bolt is BIG (≈ the ball's radius)
    else if (key && !key.idle) SCA.hexKey(c, key.x, key.y, 34, key.a);
    question(c, x + 8, y - SE_R * 2.55, SE_R * 1.1, q, t);
  }
  function camBed(t) { const x = seX(t); const A = { x: (x + BX + BW / 2) / 2 + 30, y: 760, z: 1.55 }; if (t < BD.close[0]) return A; return step(t, BD.close[0], BD.close[1] - BD.close[0], A, { x: x + 30, y: FLOOR - SE_R * 1.45, z: 3.0 }); }
  // ======================================================= SCENE 3 — TEA (10 s)
  // fix1 MEDIUM SHOT: the table is shortened (SCA.dinnerMid: the middle of squid_dinner_ai.png cut out between the pilasters, chandelier + candelabra go) and the
  // picture fills the frame at ×1.71 → GB in the left chair, KR in the right, both big; the cup's whole trip stays in frame.
  const T3 = { GB: [307, 617], KR: [1613, 617], R: 113, TY: 446, CUP: 34,
    sip1: [.2, 1.2, 2.2, 3.0], push: [4.0, 4.8], glide: [4.8, 6.0], back: [6.2, 7.0], glide2: [7.0, 8.2], shrug: [8.2, 9.0], sip2: [9.0, 9.8],
    cam: [[0, WIDE], [1.4, 'GB'], [2.8, 'KR'], [4.0, WIDE], [8.2, 'GB']] };
  const cupGB = [482, T3.TY], cup2 = [585, T3.TY], cupKR = [1390, T3.TY];
  function cup2X(t) { if (t < T3.glide[0]) return cup2[0] + 25 * eio(seg(t, T3.push[0] + .4, T3.push[1])); if (t < T3.back[0]) return lerp(cup2[0] + 25, cupKR[0], eo(seg(t, ...T3.glide)));
    if (t < T3.glide2[0]) return cupKR[0] - 20 * eio(seg(t, T3.back[0] + .4, T3.back[1])); return lerp(cupKR[0] - 20, cup2[0] + 45, eo(seg(t, ...T3.glide2))); }
  // GB's own cup: on the saucer (0) or at the mouth (1); the sip phases
  function sipK(t) { const [a, b, c2, d] = T3.sip1; if (t < T3.sip2[0]) return eio(seg(t, a, b)) * (1 - eio(seg(t, c2, d))); return eio(seg(t, T3.sip2[0], T3.sip2[1])); }
  function sceneTea(c, t) {
    c.drawImage(SCA.dinnerMid(), 0, 0, 1920, 1080);
    const R = T3.R, k = sipK(t), [gx, gy] = T3.GB, [kx, ky] = T3.KR;
    // the cup positions
    const mouthGB = [gx + 10, gy - R + .36 * R + 4], cupP = [lerp(cupGB[0], mouthGB[0] + R * .42, k), lerp(cupGB[1] - 4, mouthGB[1] - 2, k)], tilt = -.75 * seg(k, .6, 1);
    const c2x = cup2X(t), atKR = t >= T3.glide[1] - .1 && t < T3.glide2[0];
    // GB: a calm smug sipper, the pinky out; pushes the second cup; shrugs
    const gm = { mouth: k > .7 ? 'pressP' : 'smugP', brow: 'sly', browK: .8, squint: .55, lid: k > .8 ? .6 : 0, look: k > .5 ? [.2, .3] : [.9, -.1], hands: [] };
    const hdl = [cupP[0] + T3.CUP * 1.05 * cos(tilt), cupP[1] - T3.CUP * .65 + T3.CUP * 1.05 * sin(tilt)];
    gm.hands.push(hand(1, hdl[0], hdl[1], 'pinch', -.5));
    if (t >= T3.push[0] && t < T3.glide[0] + .3) { const u = eio(seg(t, T3.push[0], T3.push[1])); gm.hands.push(hand(-1, lerp(gx + 70, c2x - T3.CUP * 1.3, Math.min(1, u * 1.4)), T3.TY - T3.CUP * .9, 'open', 1.2)); gm.look = [1, 0]; gm.mouth = 'smugP'; gm.brow = 'up'; gm.browK = .5; }
    else if (t >= T3.shrug[0] && t < T3.sip2[0]) { const u = sin(seg(t, ...T3.shrug) * PI); gm.hands = [hand(1, gx + R * 1.25, gy - R * (1.2 + .35 * u), 'palmUp', -.3), hand(-1, gx - R * 1.25, gy - R * (1.2 + .35 * u), 'palmUp', .3)]; gm.brow = 'up'; gm.browK = 1; gm.mouth = 'flatP'; gm.squint = .2; gm.look = [.6, -.2]; gm.sy = 1 + .04 * u; }
    else gm.hands.push(restHand(-1, 'fist'));
    if (t >= T3.glide2[1] - .3 && t < T3.shrug[0]) { gm.look = [.9, .2]; gm.wide = .2; }
    ball(c, 'GB', gx, gy, R, t, { ...gm, shoes: false });
    // KR: glaring the whole time (angry, squint, trembling with rage); pushes the cup back
    const km = { mouth: 'tightT', brow: 'angry', browK: 1, squint: .6, look: [-1, 0], jit: [.02 * R * sin(t * 47), .015 * R * cos(t * 41)], fear: 0, hands: [restHand(1, 'fist'), restHand(-1, 'fist')] };
    if (atKR) { km.look = [-.6, .6]; if (t >= T3.back[0]) { const u = eio(seg(t, T3.back[0], T3.back[1])); km.hands = [restHand(1, 'fist'), hand(-1, lerp(kx - 70, c2x + T3.CUP * 1.3, Math.min(1, u * 1.4)), T3.TY - T3.CUP * .9, 'open', -1.2 + PI)]; km.mouth = 'puffP'; km.rot = -.06 * u; } }
    ball(c, 'KR', kx, ky, R, t, { ...km, shoes: false });
    // the cups (over the table, in front of the balls' edges)
    SCA.saucer(c, cupGB[0], cupGB[1], T3.CUP); SCA.saucer(c, c2x, cup2[1], T3.CUP); SCA.cup(c, c2x, cup2[1] - 5, T3.CUP, { steam: t });
    SCA.cup(c, cupP[0], cupP[1], T3.CUP, { tilt, steam: k < .3 ? t : null });
    { const [lx, ly] = hdl; FUF.glove(c, lx, ly, lx, ly, .42 * R, -.5, 'pinch', { sleeve: SUIT, noArm: true }); pinky(c, lx + .1 * R, ly + .05 * R, .42 * R, 1.0); }   // the fingers over the handle, the PINKY sticking out (fix1: always, bigger)
  }
  function camTea(t) { const P = { GB: { x: T3.GB[0] + 110, y: T3.GB[1] - 140, z: 2.1 }, KR: { x: T3.KR[0] - 110, y: T3.KR[1] - 140, z: 2.1 } };
    let cur = WIDE; for (let i = 1; i < T3.cam.length; i++) { const [a, w] = T3.cam[i], prev = T3.cam[i - 1][1], A = typeof prev === 'string' ? P[prev] : prev, B = typeof w === 'string' ? P[w] : w; if (t >= a) cur = step(t, a, .42, A, B); }
    return cur; }

  // ======================================================= THE AWARD (15 s) — the game 4 field; GB where game 4 left him; the golden piggy bank on a cable
  const AW = { up: [1.0, 1.8], down: [2.0, 7.0], land: 7.0, slack: [7.2, 8.4], hug: [7.4, 8.6], lift: [8.6, 11.2], over: 11.2, burst: 11.2, out: [11.2, 11.7] };
  // fix1: CLOSE all the time — GB R 44 (diameter ≈ 1/5 of the frame at z 2.5), the piggy 64; the piggy enters from just above the frame and is whole in it
  // for most of its way down; the notes bigger. The dead KR is NOT drawn; the towers stay where they were in game 4 (off this close frame).
  const PIG = 64, AR = 44, AZ = 2.5, PIG_H = PIG * 2.1;
  function awardGB() { const s = FNM.state('GB', FNM.DUR - .05); return [s.x, s.y]; }
  const camAwardY = gy => gy - 170;
  function pigPos(t) { const [gx, gy] = awardGB(), land = [gx + AR * 2.6, gy], top = [gx + AR * 2.6, camAwardY(gy) - 540 / AZ - 6];
    if (t < AW.down[0]) return [top[0], top[1], 0]; if (t < AW.land) { const u = seg(t, ...AW.down), e = 1 - Math.pow(1 - u, 2.2); return [top[0], lerp(top[1], land[1], e), 0]; }
    if (t < AW.lift[0]) return [land[0], land[1], 0];
    const u = eio(seg(t, ...AW.lift)), over = [gx, gy - 2 * AR + 3]; return [lerp(land[0], over[0], u), lerp(land[1], over[1], u) - 30 * sin(u * PI), .25 * sin(u * PI)]; }
  function notes(c, t) {   // banknotes: a trickle from the slot while it comes down, then a burst when it is over GB's head; each falls fluttering
    const N = []; for (let i = 0; i < 60; i++) { const burst = i >= 26, t0 = burst ? AW.burst + (i - 26) * .05 : AW.down[0] + .6 + i * .2; if (t < t0) continue; const age = t - t0; if (age > 4.2) continue;
      const p = pigPos(t0), h1 = hash(i * 1.7), h2 = hash(i * 3.9), vx = burst ? (h1 - .5) * 300 : (h1 - .5) * 50, vy0 = burst ? -260 - 160 * h2 : 10;
      const x = p[0] + (h1 - .5) * 60 + vx * age + 22 * sin(age * 3 + i), y = p[1] - PIG * 1.3 + vy0 * age + 150 * age * age * (burst ? 1 : .5);
      N.push([x, y, 16, sin(age * 2.4 + i) * .8, cos(age * 5 + i * 2)]); }
    for (const n of N) SCA.note(c, ...n); }
  function sceneAward(c, t) {
    FNA.bg(c, 90); FNA.lines(c, 90);
    const [gx, gy] = awardGB(), [px, py, tilt] = pigPos(t);
    FNM.TOWERS.forEach(T => SQA.guard(c, T.x, T.y, 17, { sym: T.sym, aim: Math.atan2(gy - 30 - (T.y - 30), gx - T.x), t })); FNA.rails(c);
    const sl = seg(t, ...AW.slack); if (t < AW.slack[1]) { const top = [px, py - PIG_H - .1 * PIG]; c.save(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); const ty = t < AW.land ? top[1] : top[1] - 200 * eio(sl);
      c.moveTo(top[0], ty); c.quadraticCurveTo(top[0] + 40 * sin(sl * PI), ty - 200, top[0], -400); c.stroke(); c.strokeStyle = '#9AA2AD'; c.lineWidth = 2; c.stroke(); c.restore(); }
    const R = AR; let x = gx, y = gy, m;
    if (t < AW.up[0]) { m = { mouth: (Math.floor(t / 1.6) % 2) ? 'smugP' : 'smileT', happy: 1, brow: 'up', look: [.3 * sin(t * 1.3), -.4], hands: [cheer(t, 1), cheer(t, -1)] }; y -= 30 * abs(sin(t * 3.4 + 1)); }
    else if (t < AW.land) { const u = seg(t, ...AW.up); m = { mouth: u > .4 && u < .9 ? 'ohP' : 'smugP', brow: 'up', wide: .6, happy: 0, look: [.5, -1], hands: [restHand(1, 'open'), restHand(-1, 'open')] }; }
    else if (t < AW.hug[0]) m = { mouth: 'smugP', brow: 'up', wide: .5, look: [1, .1], hands: [restHand(1, 'open'), restHand(-1, 'open')] };
    else if (t < AW.lift[0]) { const u = eio(seg(t, ...AW.hug)); x = lerp(gx, gx + 30, u); m = { mouth: 'smileT', happy: 1, brow: 'up', look: [1, 0], rot: .12 * u, hands: [hand(1, px - PIG * .5, py - PIG * .6, 'open', .4), hand(-1, px - PIG * .2, py - PIG * 1.2, 'open', -.4)] }; }
    else if (t < AW.over) { const u = seg(t, ...AW.lift); x = lerp(gx + 30, gx, eio(u)); const strain = sin(u * PI);
      m = { mouth: 'tightT', brow: 'angry', browK: 1, squint: .7, sweat: 1, fear: 0, look: [0, -.6], sy: 1 - .2 * strain, sx: 1 + .12 * strain, jit: [.03 * R * sin(t * 50), .02 * R * cos(t * 44)],
        hands: [hand(1, px + PIG * .35, py - PIG * .25, 'open', -.6), hand(-1, px - PIG * .35, py - PIG * .25, 'open', .6)] }; }
    else { const w = t - AW.over, b = abs(sin(w * 3.2)); y -= 8 * b; m = { mouth: (Math.floor(w / 1.4) % 2) ? 'smugP' : 'smileT', happy: 1, brow: 'up', look: [.3 * sin(w * 1.5), -.5], sy: 1 - .06 * (1 - b),
        hands: [hand(1, px + PIG * .35, py - PIG * .25 - 8 * b, 'open', -.6), hand(-1, px - PIG * .35, py - PIG * .25 - 8 * b, 'open', .6)] }; }
    const pigY = t >= AW.over ? py - 8 * abs(sin((t - AW.over) * 3.2)) : py, lifting = t >= AW.lift[0];
    if (!lifting) SCA.piggy(c, px, pigY, PIG, { t, tilt });
    ball(c, 'GB', x, y, R, t, m);
    if (lifting) SCA.piggy(c, px, pigY, PIG, { t, tilt });
    notes(c, t);
  }
  const cheer = (t, s) => (c, rr) => { const w = sin(t * 10) * .18; FUF.glove(c, s * .75 * rr, -.25 * rr, s * (1.15 + w) * rr, -1.15 * rr, .42 * rr, -s * .6, 'open', { sleeve: SUIT }); };
  function camAward(t) { const [gx, gy] = awardGB(); const A = { x: gx + AR * 1.4, y: camAwardY(gy), z: AZ }; return { x: A.x - 12 * sin(t * .4), y: A.y + 6 * sin(t * .5), z: AZ + .25 * (1 - eio(seg(t, 0, 2))) }; }
  // ======================================================= the clip
  const sceneAt = v => { for (let i = SCENES.length - 1; i >= 0; i--) if (v >= SCENES[i].t0) return [SCENES[i], v - SCENES[i].t0]; return [SCENES[0], v]; };
  const DRAW = { egg: sceneEgg, bed: sceneBed, tea: sceneTea, award: sceneAward }, CAM = { egg: camEgg, bed: camBed, tea: camTea, award: camAward };
  function camAt(v) { const [S, t] = sceneAt(v); return window.CAM_FIX || CAM[S.id](t); }
  function draw(c, v, s = 1) {
    const [S, t] = sceneAt(v), q = camOf(camAt(v));
    c.setTransform(s * q.z, 0, 0, s * q.z, s * (960 - q.cx * q.z), s * (540 - q.cy * q.z)); if (window.TL && TL.cam) TL.cam(q.z);
    DRAW[S.id](c, t);
    c.setTransform(s, 0, 0, s, 0, 0);
  }
  // ================= the key moments (for the shots script and the storyboard)
  const KEYS = [[.3, 'EGG: wide — the guard hands out boxes, all eat'], [EG.give.FR[0] + .6, 'EGG: FR gets his box'], [EG.sniff[0] + .7, 'EGG: FR sniffs — yuck'], [EG.pull[0] + .5, 'EGG: the baguette from under the pillow'], [EG.bite[0] + .15, 'EGG: FR bites the baguette'], [9.6, 'EGG: FR chews, happy'],
    [10 + .8, 'BED: SE opens the flat box'], [10 + 2.6, 'BED: stage 1 — the frames'], [10 + 3.5, 'BED: the hex key'], [10 + 4.5, 'BED: stage 2'], [10 + 6.3, 'BED: stage 3'], [10 + 8.2, 'BED: SE proud'], [10 + 9.0, 'BED: SE sees the bolt'], [10 + 9.7, 'BED: the bolt + «?»'],
    [20 + .8, 'TEA: wide — GB sips, pinky out'], [20 + 2.0, 'TEA: GB close'], [20 + 3.4, 'TEA: KR glares'], [20 + 5.4, 'TEA: the cup slides to KR'], [20 + 7.6, 'TEA: KR pushes it back'], [20 + 8.6, 'TEA: GB shrugs'], [20 + 9.7, 'TEA: GB sips again'],
    [30 + .6, 'AWARD: GB cheering'], [30 + 3.5, 'AWARD: the golden piggy comes down'], [30 + 6.0, 'AWARD: notes pour out'], [30 + 8.0, 'AWARD: GB hugs it'], [30 + 9.8, 'AWARD: lifting, straining'], [30 + 12.5, 'AWARD: over his head, notes fly'], [44.95, 'AWARD: the last frame']];
  // ================= timeline meta for tools/stoplist_long.mjs
  function tlMeta() { const A = (s, a, b, n) => ({ start: SCENES[s].t0 + a, end: SCENES[s].t0 + b, name: n });
    const actions = [A(0, ...EG.give.KE, 'guard gives KE a box'), A(0, ...EG.give.FR, 'guard gives FR a box'), A(0, ...EG.open, 'FR opens'), A(0, ...EG.up, 'FR egg to the nose'), A(0, ...EG.sniff, 'FR sniffs'), A(0, ...EG.down, 'FR puts the egg down'), A(0, ...EG.pull, 'FR pulls the baguette'), A(0, ...EG.bite, 'FR bites'),
      A(1, ...BD.open, 'SE opens the box'), ...BD.st.map((s, i) => A(1, ...s, `stage ${i + 1}`)), ...BD.key.map((s, i) => A(1, ...s, `key ${i + 1}`)), A(1, ...BD.proudWalk, 'SE steps aside'), A(1, BD.notice[0], BD.notice[1], 'SE notices the bolt'),
      A(2, T3.sip1[0], T3.sip1[1], 'GB lifts the cup'), A(2, ...T3.push, 'GB pushes the cup'), A(2, ...T3.glide, 'the cup slides'), A(2, ...T3.back, 'KR pushes back'), A(2, ...T3.glide2, 'the cup slides back'), A(2, ...T3.shrug, 'GB shrugs'), A(2, ...T3.sip2, 'GB sips'),
      A(3, ...AW.up, 'GB looks up'), A(3, ...AW.down, 'the piggy comes down'), A(3, ...AW.hug, 'GB hugs'), A(3, ...AW.lift, 'GB lifts')];
    return { end: DUR, cuts: SCENES.slice(1).map(S => S.t0), scenes: SCENES.map(S => S.t0), firstEvent: .3, title: { present: false, required: false }, actions, effects: [], events: KEYS.map(([t, name]) => ({ t, name })), mustSee: [], dead: [], speech: [] }; }
  return { eater, draw, tlMeta, camAt, DUR, SCENES, KEYS, NUM, IDS, EG, BD, T3, AW, seatOf, pigPos, awardGB, ball };
})();
