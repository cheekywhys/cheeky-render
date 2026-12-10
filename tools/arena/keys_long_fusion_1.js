// tools/arena/keys_long_fusion_1.js — STOP 1 of long_fusion_1 «COUNTRY FUSION SHOW»: posed key frames (no timeline yet), the fused-flag sheet,
// the sheet of the 15 new countries + the host, 3 thumbnails. The example round for K02–K08 is round 8 NORWAY + SWEDEN → NORWEDEN
// (7 new countries already in the gallery). K09 — twist «Switzerland refuses» (round 6), K10 — the final bow.
window.KEYS = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { grad, rgrad, hexA, starN } = CLIB.U;
  const F = FUS;
  // ---------------- cast: 16 pairs, A sits on the left stand, B on the right ----------------
  const PAIRS = F.FUSED.map(f => [f.a, f.b]);
  const LEFT = PAIRS.map(p => p[0]), RIGHT = PAIRS.map(p => p[1]);
  // seat order (shuffled, deterministic) so a pair is never in the same place on both sides
  const shuffle = (arr, s) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // v2 (10.12): the seats stay as in the published order (order2); the 12 new countries take the seats of the 6 removed pairs (A ↔ A, B ↔ B)
  const OLD_PAIRS = [['IN', 'NP'], ['SI', 'SK'], ['MX', 'IT'], ['CH', 'DK'], ['AU', 'NZ'], ['DE', 'NL'], ['IE', 'CI'], ['JP', 'FI'], ['MY', 'LR'], ['TR', 'GR'], ['ID', 'MC'], ['US', 'CA'], ['NO', 'SE'], ['BR', 'AR'], ['TD', 'RO'], ['GB', 'FR']];
  const REPL = { SI: 'BT', SK: 'KE', MX: 'PT', IT: 'LK', AU: 'EG', NZ: 'MN', IE: 'KR', CI: 'JM', MY: 'LB', LR: 'ZA', TD: 'CY', RO: 'PE' };
  const SEAT_OF = {}; shuffle(OLD_PAIRS.map(p => p[0]), 11).forEach((id, i) => SEAT_OF[REPL[id] || id] = i); shuffle(OLD_PAIRS.map(p => p[1]), 29).forEach((id, i) => SEAT_OF[REPL[id] || id] = 16 + i);
  if (LEFT.some(id => SEAT_OF[id] == null || SEAT_OF[id] > 15) || RIGHT.some(id => SEAT_OF[id] == null || SEAT_OF[id] < 16)) throw new Error('SEAT_OF: a pair is not seated A-left / B-right');
  // ---------------- helpers ----------------
  const camSet = (c, s, cx, cy, z) => { z = Math.max(1, z); const hw = 960 / z, hh = 540 / z; cx = Math.min(1920 - hw, Math.max(hw, cx)); cy = Math.min(1080 - hh, Math.max(hh, cy));
    c.setTransform(s * z, 0, 0, s * z, s * (960 - cx * z), s * (540 - cy * z)); };
  const screen = (c, s) => c.setTransform(s, 0, 0, s, 0, 0);
  const lookAt = (x, y, tx, ty) => { const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1; return [dx / d * .9, dy / d * .6]; };
  // fix1 10.12: o.busy ('R' / 'L' / 'LR') = the outfit's hand already holds a prop → no second glove on that side (no third hand)
  function arms(kind, t, o = {}) { return (c, r) => { const bz = o.busy || '', g = (cc, ax, ...q) => { if ((ax > 0 && bz.includes('R')) || (ax < 0 && bz.includes('L'))) return; FUF.glove(cc, ax, ...q); }, s = .42 * r;
    if (kind === 'wave') { const w = sin(t * 9) * .25; g(c, .9 * r, .05 * r, 1.25 * r, -.6 * r, s, -.4 + w, 'open'); g(c, -.9 * r, .1 * r, -1.05 * r, .45 * r, s, .3, 'fist'); }
    else if (kind === 'wave2') { const w = sin(t * 9) * .25; g(c, .9 * r, .05 * r, 1.25 * r, -.6 * r, s, -.4 + w, 'open'); g(c, -.9 * r, .05 * r, -1.25 * r, -.6 * r, s, .4 - w, 'open'); }
    else if (kind === 'cheer') { g(c, .9 * r, 0, 1.15 * r, -.95 * r, s, -.2, 'open'); g(c, -.9 * r, 0, -1.15 * r, -.95 * r, s, .2, 'open'); }
    else if (kind === 'clap') { const k = abs(sin(t * 14)) * .12; g(c, .9 * r, .15 * r, (.25 + k) * r, .62 * r, s, -1.2, 'open'); g(c, -.9 * r, .15 * r, -(.25 + k) * r, .62 * r, s, 1.2, 'open'); }
    else if (kind === 'press') { g(c, .9 * r, .1 * r, .62 * r, -.05 * r, s * 1.1, -.2, 'open', { noArm: true }); g(c, -.9 * r, .1 * r, -.62 * r, -.05 * r, s * 1.1, .2, 'open', { noArm: true }); }
    else if (kind === 'fold') { g(c, .9 * r, .2 * r, -.2 * r, .55 * r, s, -1.6, 'fist'); g(c, -.9 * r, .2 * r, .2 * r, .62 * r, s, 1.6, 'fist'); }
    else if (kind === 'push') { g(c, -.9 * r, 0, -1.5 * r, -.15 * r, s * 1.1, 1.4, 'open'); g(c, -.9 * r, .3 * r, -1.45 * r, .3 * r, s * 1.1, 1.5, 'open'); }
    else if (kind === 'pose') { g(c, .9 * r, 0, 1.25 * r, -.85 * r, s, -.3, 'thumb'); g(c, -.9 * r, .2 * r, -.75 * r, .8 * r, s, .6, 'fist'); }
    else if (kind === 'cover') { g(c, .9 * r, .1 * r, .3 * r, -.22 * r, s * 1.05, -.3, 'open', { noArm: false }); g(c, -.9 * r, .1 * r, -.3 * r, -.22 * r, s * 1.05, .3, 'open'); }   // fix1: hands over the eyes (the flash)
    else if (kind === 'cardL') { g(c, -.9 * r, 0, -1.0 * r, -.95 * r, s, .2, 'fist'); g(c, .9 * r, .1 * r, 1.0 * r, .45 * r, s, -.3, 'fist'); }
    else if (kind === 'card') { g(c, .9 * r, 0, 1.0 * r, -.95 * r, s, -.2, 'fist'); g(c, -.9 * r, .1 * r, -1.0 * r, .45 * r, s, .3, 'fist'); }
    else if (kind === 'bow') { g(c, .9 * r, .2 * r, .7 * r, .95 * r, s, -.6, 'open'); g(c, -.9 * r, .2 * r, -1.3 * r, .1 * r, s, 1.2, 'open'); }
    if (o.extra) o.extra(c, r); }; }
  const abs = Math.abs;
  function ball(c, id, x, y, r, t, o = {}) {
    // fix1 10.12: o.theme = this ball's outfit set for this frame (race / surf / blow); outfit.lift raises the ball (it rides an animal)
    const f = CLIB.outfit(id, t, o.theme || CLIB.theme), props = [...(f.props || [])]; if (o.arms) props.push(arms(o.arms, t + (o.ph || 0), Object.assign({}, o, { busy: f.busy })));
    const bb = Object.assign({}, o.b || {}); if (f.lift) bb.air = (bb.air || 0) + f.lift * r;
    FUF.ball(c, Object.assign({ id, x, y, r, t: t + (o.ph || 0), look: o.look || [0, 0], mouth: o.mouth || f.mouth, ...(window.MOUTH_FILTER ? window.MOUTH_FILTER(id, o.mouth || f.mouth, t, o, c, x, y - (bb.air || 0) - r, r) : {}), brow: o.brow || f.brow, mouthY: f.mouthY || 0,
      under: f.under || [], over: o.noHat ? [] : (f.over || []), props, shadow: o.shadow ?? .7 }, bb));
  }
  // the stands: every seated country (except `away`), looking at `focus`, with a crowd mood: calm | gasp | laugh | clap | cheer
  function stands(c, t, o = {}) {   // o.over: { id: {mouth, arms, b, look} } per-ball overrides; o.jump 0…1: the crowd bounces in its seats
    const away = new Set(o.away || []), mood = o.mood || 'calm', focus = o.focus || [960, 600], done = o.done || 0, ov = o.over || {}, jump = o.jump || 0, sway = o.sway || 0;
    const order = Object.keys(SEAT_OF).sort((a, b) => F.SEATS[SEAT_OF[a]].row - F.SEATS[SEAT_OF[b]].row);
    for (const id of order) { if (away.has(id)) continue;
      const S = F.SEATS[SEAT_OF[id]], h = hash(SEAT_OF[id] * 3.7), ph = h * 10;
      const look = lookAt(S.x, S.y - S.r, focus[0], focus[1]);
      let mouth, arm = null, b = {}, brow;
      // owner 09.12: the emotion is carried by the BROWS, the EYE shape and the BODY (a small mouth in the stands is barely seen)
      if (mood === 'gasp') { mouth = h < .5 ? 'ohP' : 'gaspP'; b = { wide: 1 }; arm = h < .15 ? 'cheer' : null; brow = 'up'; }
      else if (mood === 'hope') {   // the beam is choosing: worried-hopeful brows, eyes a bit wide, leaning forward and trembling, some «pick me!» hands
        mouth = h < .5 ? 'pressP' : 'puffP'; brow = 'worried'; b = { wide: .35, browK: 1.25, sy: .96, sx: 1.03, rot: .035 * sin(t * 13 + ph * 5) }; arm = h < .28 ? 'cheer' : null; }
      else if (mood === 'oh') {   // the flash: «oh!» — brows high, eyes wide open, the body stretches up
        mouth = h < .5 ? 'ohP' : 'gaspP'; brow = 'up'; b = { wide: 1, browK: 1.5, sy: 1.08, sx: .94 }; arm = h < .35 ? 'cover' : null; }
      else if (mood === 'shock') {   // an error / a failure: high brows, tiny pupils, the body jumps back and shakes
        mouth = 'gaspP'; brow = 'up'; b = { wide: 1, dots: 1, browK: 1.7, sy: 1.1, sx: .92, rot: .05 * sin(t * 31 + ph * 3) }; arm = h < .3 ? 'cheer' : null; }
      else if (mood === 'laugh') {   // «Ha-ha-ha»: closed happy eyes, the body shakes with laughter
        mouth = h < .6 ? 'laughP' : 'wheeP'; arm = h < .35 ? 'clap' : null; brow = 'up'; b = { happy: 1, sy: 1 + .06 * abs(sin(t * 12 + ph)), sx: 1 - .04 * abs(sin(t * 12 + ph)), rot: .07 * sin(t * 6 + ph * 2) }; }
      else if (mood === 'clap') { mouth = h < .5 ? 'grinT' : 'laughP'; arm = h < .6 ? 'clap' : null; brow = 'up'; b = { browK: .6 }; }
      else if (mood === 'cheer') { mouth = h < .5 ? 'wheeP' : 'laughP'; arm = h < .55 ? 'cheer' : 'clap'; b = { happy: h < .7 ? 1 : 0, wide: h < .7 ? 0 : .6 }; brow = 'up'; }
      if (jump > 0) b = Object.assign({}, b, { air: jump * S.r * .55 * Math.max(0, sin(t * 9 + ph)) });
      // fix1: nobody freezes — breathing, blinking, small head turns; o.sway: the whole hall rocks in time (the 3-2-1 chant)
      const bp = 2.6 + 1.8 * h, bu = (t + ph * 3) % bp, lid = bu < .14 ? sin(bu / .14 * Math.PI) : 0;
      b = Object.assign({ sy: 1 + .03 * sin(t * 2.3 + ph), sx: 1 - .022 * sin(t * 2.3 + ph), lid, rot: sway ? sway * sin(t * Math.PI / .8) : 0 }, b);
      look[0] += .12 * sin(t * .9 + ph * 2); look[1] += .08 * cos(t * .7 + ph);
      const q = ov[id] || {}; ball(c, id, S.x, S.y, S.r, t, { ph, look: q.look || look, mouth: q.mouth || mouth, arms: q.arms !== undefined ? q.arms : arm, brow: q.brow || brow, b: Object.assign({}, b, q.b || {}), shadow: .5, extra: q.extra, st: 1 });
      // badge of the «child» on the seat beside the parent (fix2: the parents stay in the hall)
      const k = PAIRS.findIndex(p => p.includes(id)); if (k >= 0 && k < done) F.badge(c, S.x + S.r * (S.side ? -1.05 : 1.05), S.y - S.r * .25, S.r * .34, F.FUSED[k].id); }
  }
  function gallery(c, t, n, o = {}) {   // pedestals 1…n filled with the new countries; o.hero = { i, arms, mouth, wink } (fix1: the newest one waves and winks)
    for (let i = 0; i < n; i++) { if (o.skip === i) continue; const P = F.PED[i], id = F.FUSED[i].id;
      if (o.hero && o.hero.i === i) { const hh = o.hero; ball(c, id, P.x, P.y + 4, 29, t, { ph: i * 1.3, look: [0, .3], mouth: hh.mouth || 'wheeP', arms: hh.arms || 'wave', shadow: 0, gal: 1, b: { lidR: hh.wink ? 1 : 0, sy: 1 + .05 * sin(t * 5), sx: 1 - .04 * sin(t * 5) } }); continue; }
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, P.x, P.y, 0, 50, [[0, 'rgba(255,200,255,.5)'], [1, 'rgba(255,200,255,0)']]); c.beginPath(); c.ellipse(P.x, P.y, 50, 16, 0, 0, TAU); c.fill(); c.restore();
      ball(c, id, P.x, P.y + 4, 29, t, { ph: i * 1.3, look: [0, .4], mouth: i % 3 ? 'grinT' : 'smugP', shadow: 0, gal: 1 }); }
  }
  function earthAtPodium(c, t, o = {}) { const x = F.PODIUM.x, y = 768, r = 72;
    F.earth(c, Object.assign({ x, y, r, t, look: [.6, -.2] }, o));
    // the podium's front drawn again over the host (copied from the background)
    const im = F.IMG.studio, k = im.width / 1920; c.drawImage(im, 545 * k, 748 * k, 175 * k, 100 * k, 545, 748, 175, 100); }
  function machineBalls(c, t, A, B, o = {}) {   // the pair inside capsules A and B
    const ra = 50; for (const [w, id, extra] of [['A', A, o.a || {}], ['B', B, o.b || {}]]) { const C = F.CAPS[w];
      ball(c, id, C.x + (extra.dx || 0), C.floor - 2, ra, t, Object.assign({ shadow: .4 }, extra)); F.glassSheen(c, w); F.capsuleDoor(c, w, extra.open ?? 0, t); } }
  // ---------------- key frames ----------------
  const KEYS = ['K01_hook', 'K02_search', 'K03_jump', 'K04_capsules', 'K05_lever', 'K06_birth', 'K07_fact', 'K08_gallery', 'K09_swiss', 'K10_bow'];
  const THUMBS = ['T1_plus', 'T2_machine', 'T3_lineup'];
  const R8 = 7, A8 = 'NO', B8 = 'SE', N8 = 'N8';
  const KF = {
    K01_hook(c, s) { const t = 1.1; screen(c, s); F.bg(c, t); gallery(c, t, 0);   // 0:01 — beams sweep, the hall bounces and shouts, Earth rolls in onto the podium
      for (const [L, to] of [[F.LAMPS.L, [430, 470]], [F.LAMPS.R, [1480, 430]], [F.LAMPS.ML, [760, 820]], [F.LAMPS.MR, [1250, 760]]]) F.spot(c, L, to, 95, .8);
      stands(c, t, { mood: 'cheer', focus: [637, 690], jump: 1, over: { US: { arms: 'cheer', mouth: 'yellT' }, BR: { arms: 'wave2', mouth: 'yellT' } } });
      F.earth(c, { x: 600, y: 760, r: 72, t, mouth: 'laughP', look: [.6, -.2], rot: -.35, sx: 1.06, sy: .95, arm: [-1.3, -.8], freeKind: 'open', armA: .5 });
      { const im = F.IMG.studio, k = im.width / 1920; c.drawImage(im, 545 * k, 748 * k, 175 * k, 100 * k, 545, 748, 175, 100); }
      c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(500 - i * 6, 660 + i * 26); c.lineTo(420 - i * 14, 660 + i * 26); c.stroke(); } c.restore();
      F.caption(c, '32 COUNTRIES → 16 NEW', 960, 118, 74, { fill: '#FFFFFF', stroke: '#2A0848', glow: 'rgba(255,120,240,.4)' });
      F.caption(c, 'PICK YOUR COUNTRY!', 960, 965, 66, { fill: '#FFE14A', stroke: '#2A0848' }); },
    K02_search(c, s) { const t = 41; screen(c, s); F.bg(c, t); gallery(c, t, R8); stands(c, t, { done: R8, focus: [500, 450] }); earthAtPodium(c, t, { mouth: 'ohP', look: [-.8, -.6], arm: [-1.2, -.3] });
      F.dim(c, .5); const S = F.SEATS[SEAT_OF[A8]], S2 = F.SEATS[SEAT_OF[B8]];
      ball(c, A8, S.x, S.y, S.r, t, { mouth: 'ohP', look: [0, -.8], brow: 'up', b: { wide: 1 } }); F.spot(c, F.LAMPS.L, [S.x, S.y - S.r], S.r * 1.7, 1);
      F.spot(c, F.LAMPS.R, [S2.x + 160, S2.y - 40], 90, .55);   // the second beam still searching
      F.counter(c, R8); F.caption(c, 'WHO IS NEXT?', 960, 960, 60, { fill: '#FFFFFF', stroke: '#2A0848' }); },
    K03_jump(c, s) { const t = 44; camSet(c, s, 960, 600, 1.35); F.bg(c, t); gallery(c, t, R8); stands(c, t, { done: R8, away: [A8, B8], mood: 'clap', focus: [960, 700] }); earthAtPodium(c, t, { mouth: 'grinT', look: [.9, 0] });
      F.spot(c, F.LAMPS.ML, [840, 760], 110, .8); F.spot(c, F.LAMPS.MR, [1090, 735], 110, .8);
      ball(c, A8, 840, 800, 60, t, { arms: 'wave', mouth: 'grinT', look: [-.6, -.3] }); ball(c, B8, 1090, 690, 60, t, { arms: 'wave2', mouth: 'wheeP', look: [.6, -.3], b: { air: 70, sy: 1.06, sx: .95 } }); },
    K04_capsules(c, s) { const t = 48; camSet(c, s, 960, 470, 2.05); F.bg(c, t); F.lever(c, 0);
      machineBalls(c, t, A8, B8, { a: { arms: 'press', mouth: 'tongueP', look: [1, 0], b: { sx: 1.04 }, dx: 8 }, b: { arms: 'press', mouth: 'puffP', look: [-1, 0], brow: 'angry', dx: -8 } });
      ARA.label(c, 'NORWAY', F.CAPS.A.x, 570, 22, { fill: '#FFFFFF' }); ARA.label(c, 'SWEDEN', F.CAPS.B.x, 570, 22, { fill: '#FFFFFF' }); },
    K05_lever(c, s) { const t = 52; camSet(c, s, 990, 470, 1.6); F.bg(c, t); F.machineGlow(c, .8, t, ['#BA0C2F', '#FECC02', '#006AA7']);
      F.pipeFlow(c, .8, ['#BA0C2F', '#FFFFFF', '#00205B'], ['#006AA7', '#FECC02'], t);
      machineBalls(c, t, A8, B8, { a: { mouth: 'gaspP', look: [.6, -.6], b: { wide: 1 } }, b: { mouth: 'ohP', look: [-.6, -.6], b: { wide: 1 } } });
      const [kx, ky] = F.lever(c, .75); F.earth(c, { x: 1046, y: 660, r: 64, t, micHand: 'R', mouth: 'yellT', wink: 0, look: [-.8, -.6], arm: [(kx - 1046) / 64 + .02, (ky - 660 + 64) / 64 + .05], armA: .3, freeKind: 'fist', sx: 1.05, sy: .96, rot: -.12 });
      screen(c, s); F.countdown(c, 3, .2); },
    K06_birth(c, s) { const t = 57; camSet(c, s, 960, 560, 1.12); F.bg(c, t); gallery(c, t, R8); stands(c, t, { done: R8, away: [A8, B8], mood: 'gasp', focus: [960, 600] });
      machineBalls(c, t, A8, B8, { a: { mouth: 'ohP', look: [1, .4], b: { wide: 1, dizzy: 1 } }, b: { mouth: 'gaspP', look: [-1, .4], b: { wide: 1 } } });
      F.smoke(c, .55, t, 960, 600); ball(c, N8, 960, 720, 86, t, { arms: 'pose', mouth: 'wheeP', brow: 'sly', look: [.3, .2], b: { sy: 1.04, sx: .97 } });
      F.flash(c, .35); F.plate(c, 'NORWEDEN', 960, 800, 40); earthAtPodium(c, t, { mouth: 'ohP', wink: 0, look: [1, -.2], b: { wide: 1 } }); },
    K07_fact(c, s) { const t = 60; camSet(c, s, 820, 650, 1.55); F.bg(c, t); stands(c, t, { done: R8, away: [A8, B8], mood: 'laugh', focus: [960, 650] });
      earthAtPodium(c, t, { mouth: 'grinT', look: [1, 0] }); ball(c, N8, 940, 740, 78, t, { arms: 'wave', mouth: 'grinT', look: [-.7, -.1] }); F.plate(c, 'NORWEDEN', 940, 812, 30);
      screen(c, s); F.caption(c, '16 MILLION PEOPLE', 960, 975, 62, { fill: '#FFFFFF', stroke: '#2A0848' }); F.rateIt(c, 1, 960, 150); },
    K08_gallery(c, s) { const t = 64; screen(c, s); F.bg(c, t); gallery(c, t, R8); const P = F.PED[R8];
      stands(c, t, { done: R8 + 1, focus: [P.x, P.y], mood: 'clap' }); earthAtPodium(c, t, { mouth: 'laughP', look: [.6, -.9], arm: [-1.2, -.9] });
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const u = i / 16, x = lerp(960, P.x, u), y = lerp(560, P.y - 60, u) - sin(u * PI) * 60; c.fillStyle = `rgba(255,230,140,${.6 * u})`; starN(c, x + (hash(i) - .5) * 30, y + (hash(i * 2) - .5) * 30, 6 + 6 * u, 4, .3); c.fill(); } c.restore();
      ball(c, N8, P.x, P.y - 40, 36, t, { arms: 'cheer', mouth: 'wheeP', look: [0, -.4], b: { sy: 1.08, sx: .94 } });
      F.counter(c, R8 + 1); },
    K09_swiss(c, s) { const t = 33; camSet(c, s, 960, 440, 1.75); F.bg(c, t); F.lever(c, 0);
      // Switzerland sits ON TOP of capsule A, arms folded, chocolate in hand; Denmark pushes it from below; capsule B waits open
      const C = F.CAPS.A; F.capsuleDoor(c, 'A', 1, t);
      ball(c, 'DK', C.x + 40, C.floor - 2, 50, t, { arms: 'push', mouth: 'clenchP', brow: 'angry', look: [-1, -.6], b: { sx: 1.08, sy: .93, rot: -.15 } });
      ball(c, 'CH', C.x - 4, 352, 46, t, { arms: 'fold', mouth: 'flatP', brow: 'flat', look: [-.4, 0] });
      ARA.label(c, 'NEUTRAL!', C.x - 4, 236, 26, { fill: '#FFFFFF', stroke: '#2A0848' });
      F.capsuleDoor(c, 'B', 1, t); F.earth(c, { x: 1175, y: 640, r: 56, t, micHand: 'R', mouth: 'wavyP', wink: 0, look: [-.9, -.8], arm: [-1.4, -.9], freeKind: 'palmUp' }); },
    K10_bow(c, s) { const t = 600; camSet(c, s, 1120, 665, 1.3); F.bg(c, t); stands(c, t, { done: 16, away: [], mood: 'cheer', focus: [960, 720] });
      const pos = []; for (let i = 0; i < 16; i++) { const row = i < 8 ? 0 : 1, k = row ? i - 8 : i, x = 780 + k * 104 + (row ? 52 : 0), y = row ? 900 : 790; pos.push([x, y, row]); }
      pos.forEach(([x, y, row], i) => ball(c, F.FUSED[i].id, x, y, row ? 54 : 48, t, { ph: i, arms: i % 4 === 1 ? 'bow' : i % 2 ? 'wave' : 'cheer', mouth: ['wheeP', 'grinT', 'laughP', 'smugP'][i % 4], b: { rot: i % 4 === 1 ? .25 : 0 } }));
      earthAtPodium(c, t, { mouth: 'laughP', arm: [-1.3, -.9] });
      c.save(); for (let i = 0; i < 90; i++) { const x = hash(i * 1.7) * 1920, y = hash(i * 3.9) * 1000, a = hash(i * 5.3) * TAU; c.fillStyle = ['#FF4A6A', '#FFE14A', '#4AD0FF', '#7AFF8A', '#FFFFFF'][i % 5]; c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-7, -3, 14, 6); c.restore(); } c.restore();
      screen(c, s); F.caption(c, '16 NEW COUNTRIES!', 960, 118, 74, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,120,240,.4)' }); },
    // ---------------- thumbnails (1280×720, drawn in 1920×1080 units) ----------------
    T1_plus(c, s) { const t = 5; screen(c, s); F.bg(c, t); F.dim(c, .35);
      ball(c, 'US', 300, 780, 180, t, { mouth: 'grinT', look: [.6, 0], brow: 'sly' }); ball(c, 'CA', 940, 780, 180, t, { mouth: 'smileT', look: [-.6, 0] });
      ARA.label(c, '+', 620, 600, 150, { fill: '#FFFFFF' }); ARA.label(c, '=', 1262, 600, 150, { fill: '#FFFFFF' });
      ball(c, 'N14', 1620, 820, 230, t, { mouth: 'gaspP', look: [-.4, -.3], b: { wide: 1 } });
      F.caption(c, 'COUNTRY FUSION!', 960, 140, 128, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,120,240,.5)' }); },
    T2_machine(c, s) { const t = 8; camSet(c, s, 960, 450, 1.9); F.bg(c, t); F.machineGlow(c, 1, t, ['#FFFFFF', '#FFE14A']); F.pipeFlow(c, 1, ['#C8102E', '#FFFFFF'], ['#002395', '#FFFFFF', '#ED2939'], t);
      machineBalls(c, t, 'GB', 'FR', { a: { arms: 'press', mouth: 'yellT', look: [1, 0], brow: 'angry' }, b: { arms: 'press', mouth: 'gaspP', look: [-1, 0], b: { wide: 1 } } });
      screen(c, s); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 960, 470, 0, 260, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(600, 150, 720, 640); c.restore();
      ARA.label(c, '?', 960, 470, 230, { fill: '#FFE14A', stroke: '#2A0848' }); F.caption(c, 'WHAT DID WE MAKE?', 960, 960, 110, { fill: '#FFFFFF', stroke: '#2A0848' }); },
    T3_lineup(c, s) { const t = 11; screen(c, s); F.bg(c, t); F.dim(c, .25);
      const ids = ['N16', 'N8', 'N14', 'N15', 'N12', 'N11']; ids.forEach((id, i) => ball(c, id, 200 + i * 304, i % 2 ? 980 : 900, 150, t, { ph: i, mouth: ['wheeP', 'grinT', 'laughP', 'smugP', 'grinT', 'ohP'][i], look: [0, -.2] }));
      F.earth(c, { x: 960, y: 560, r: 150, t, mouth: 'laughP', look: [0, 0], arm: [-1.4, -.8] });
      F.caption(c, '16 NEW COUNTRIES', 960, 120, 120, { fill: '#FFE14A', stroke: '#2A0848', glow: 'rgba(255,120,240,.5)' }); },
    seats_debug(c, s) { screen(c, s); F.bg(c, 0);
      F.ROWS_L.forEach((row, ri) => { c.fillStyle = ['#00FF00', '#FFFF00', '#00FFFF'][ri]; for (const [x, y] of row) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.beginPath(); c.arc(1915 - x, y, 5, 0, TAU); c.fill(); } });
      F.SEATS.forEach((S, i) => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; c.beginPath(); c.arc(S.x, S.y - S.r, S.r, 0, TAU); c.stroke(); ARA.label(c, String(i), S.x, S.y - S.r, 16); }); },
    // ---------------- sheets ----------------
    flags_sheet(c, s) { screen(c, s); c.fillStyle = '#1A0A30'; c.fillRect(0, 0, 1920, 1600);
      ARA.label(c, 'LONG_FUSION_1 — 16 FUSED FLAGS (A + B = NEW)', 960, 50, 40, { fill: '#FFE14A' });
      F.FUSED.forEach((f, i) => { const col = i % 4, row = Math.floor(i / 4), x0 = 30 + col * 470, y0 = 110 + row * 370;
        c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.roundRect(x0, y0, 450, 350, 18); c.fill();
        const fl = (id, x, y, h) => { const asp = FUA.ASP[id] || 1.5, w = h * asp; c.save(); FUA.FLAG[id](c, x - w / 2, y - h / 2, w, h, {}); c.restore(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; if (id !== 'NP' && id !== 'N10') c.strokeRect(x - w / 2, y - h / 2, w, h); };
        fl(f.a, x0 + 95, y0 + 75, 70); fl(f.b, x0 + 355, y0 + 75, 70); ARA.label(c, '+', x0 + 225, y0 + 75, 46);
        ARA.label(c, CLIB.NAME[f.a], x0 + 95, y0 + 132, 17); ARA.label(c, CLIB.NAME[f.b], x0 + 355, y0 + 132, 17);
        fl(f.id, x0 + 225, y0 + 225, 120); ARA.label(c, `${i + 1}. ${f.name}`, x0 + 225, y0 + 318, 28, { fill: '#FFE14A' }); }); },
    balls_new(c, s) { screen(c, s); F.bg(c, 7); F.dim(c, .55);
      const ids = ['MC', 'TD', 'RO', 'IE', 'CI', 'SI', 'SK', 'MY', 'LR', 'DK', 'NZ', 'NO', 'SE', 'NP', 'FI'];
      ids.forEach((id, i) => { const x = 140 + (i % 8) * 235, y = 330 + Math.floor(i / 8) * 420; ball(c, id, x, y, 88, 3 + i * .37, { look: [0, 0] }); ARA.label(c, CLIB.NAME[id], x, y + 50, 26); });
      F.earth(c, { x: 1785, y: 750, r: 110, t: 3, mouth: 'grinT', arm: [-1.3, -.8] }); ARA.label(c, 'HOST: EARTH', 1785, 805, 26, { fill: '#FFE14A' }); },
    fused_balls(c, s) { screen(c, s); F.bg(c, 9); F.dim(c, .55);
      F.FUSED.forEach((f, i) => { const x = 140 + (i % 8) * 235, y = 330 + Math.floor(i / 8) * 420; ball(c, f.id, x, y, 88, 3 + i * .41, { look: [0, 0], noHat: true }); ARA.label(c, f.name, x, y + 50, 24, { fill: '#FFE14A' }); }); },
  };
  const size = n => n.startsWith('T') ? [1280, 720] : n === 'flags_sheet' ? [1920, 1600] : [1920, 1080];
  const draw = (c, n, s) => KF[n](c, s * 1920 / size(n)[0] * size(n)[0] / 1920);
  return { KEYS, THUMBS: [...THUMBS, 'flags_sheet', 'balls_new', 'fused_balls'], size, draw, SEAT_OF, LIVE: n => PAIRS.filter((_, k) => k !== n).flat(),   // LIVE(k): who sits in the stands during round k+1 (everybody but its own pair)
    H: { camSet, screen, lookAt, arms, ball, stands, gallery, earthAtPodium, machineBalls } };
})();
