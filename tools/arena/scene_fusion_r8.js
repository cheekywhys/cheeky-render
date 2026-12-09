// tools/arena/scene_fusion_r8.js — long_fusion_1 PROBE (LONG_RULES Б): round 8 NORWAY + SWEDEN → NORWEDEN as one animated scene, 40 s.
// window.SCENE = FSR: draw(c, t, s) (s = output width / 1920), END, tlMeta(). Built on the key-frame helpers (KEYS.H) and the studio (FUS).
// State before the round: 7 new countries in the gallery, 7 pairs back in their seats with badges.
// LINES = who talks when (mouths move; the voices come later, after the owner checks the texts) — the same lines are in the storyboard §3 R8.
window.FSR = (() => {
  const { ease, cl, lerp } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const F = FUS, K = KEYS, H = K.H, { starN, rgrad } = CLIB.U;
  const END = 40, R8 = 7, A = 'NO', B = 'SE', N = 'N8';
  const seg = (t, a, b) => cl((t - a) / (b - a));
  // ---------------- who talks (seconds) ----------------
  const LINES = [
    ['EARTH', 0.3, 2.0, "Who's next? Spotlight… go!"], ['US', 2.2, 3.0, 'Pick me!'], ['NO', 3.8, 4.6, 'Me?! Ja!'], ['EARTH', 4.6, 5.3, 'Norway!'],
    ['IT', 5.6, 6.4, 'Not me…'], ['SE', 7.0, 7.7, 'Finally!'], ['EARTH', 7.6, 8.5, 'And… Sweden!'], ['NO', 8.9, 9.6, 'Wheee!'],
    ['NO', 10.6, 12.0, 'Hey, neighbour. Nice cross.'], ['SE', 12.1, 13.2, 'Mine is yellower!'], ['CROWD', 13.2, 13.9, 'Ooooh!'],
    ['EARTH', 13.9, 15.2, 'Into the capsules!'], ['NO', 16.2, 17.6, 'Knock knock! Let me out!'], ['SE', 17.8, 18.9, "It's warm in here!"],
    ['EARTH', 19.0, 19.9, 'Hold still, please!'], ['EARTH', 22.2, 23.7, 'Hnnngh… come ON!'], ['CROWD', 24.6, 26.9, 'Three! Two! One!'],
    ['N8', 28.6, 30.2, "I'm NORWEDEN! Look at my flag!"], ['EARTH', 30.4, 32.4, 'Norweden! Sixteen million people!'], ['CROWD', 32.6, 33.6, 'Ten out of ten!'],
    ['NO', 36.2, 37.2, "That's my kid!"], ['SE', 37.3, 38.0, 'OUR kid!'], ['EARTH', 38.6, 39.5, "Who's next?"] ];
  const MOUTHS = ['yellT', 'ohP', 'grinT', 'wheeP', 'laughP', 'ohP'];
  const talking = (who, t) => LINES.find(L => L[0] === who && t >= L[1] && t < L[2]);
  const talkMouth = (who, t, base) => talking(who, t) ? MOUTHS[Math.floor(t * 11 + who.length * 3) % MOUTHS.length] : base;
  // ---------------- places ----------------
  const SA = F.SEATS[K.SEAT_OF[A]], SB = F.SEATS[K.SEAT_OF[B]], CA = F.CAPS.A, CB = F.CAPS.B, CC = F.CAPS.C, PED = F.PED[R8];
  const STAGE_A = [840, 800], STAGE_B = [1090, 790], R_ST = 60, R_CAP = 50;
  const EARTH_POD = [F.PODIUM.x, 768, 72], EARTH_LEV = [1046, 660, 64];
  const arc = (p0, p1, u, h) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - sin(PI * u) * h];
  // ---------------- camera: steps (t, cx, cy, z, step length) ----------------
  const CAM = [[0, 960, 540, 1, 0], [3.6, 330, 500, 1.35, .3], [5.0, 960, 540, 1, .45], [6.9, 1590, 520, 1.35, .3], [8.2, 960, 540, 1, .4], [10.3, 960, 680, 1.35, .35],
    [11.0, 965, 720, 1.5, .35], [13.6, 960, 600, 1.25, .45], [15.6, 960, 470, 2.0, .35], [19.2, 860, 620, 1.4, .5], [22.0, 1000, 530, 1.75, .3],
    [24.3, 960, 470, 1.6, .3], [27.2, 960, 470, 1.6, 0], [28.0, 960, 580, 1.12, .25], [30.4, 820, 650, 1.5, .35], [33.8, 960, 540, 1, .5]];
  function cam(t) { let i = 0; while (i + 1 < CAM.length && CAM[i + 1][0] <= t) i++; const k = CAM[i], p = CAM[Math.max(0, i - 1)], u = k[4] > 0 ? ease.io(seg(t, k[0], k[0] + k[4])) : 1;
    return [lerp(p[1], k[1], u), lerp(p[2], k[2], u), lerp(p[3], k[3], u)]; }
  // ---------------- small props ----------------
  const ski = t => (c, r) => { const hit = Math.max(0, sin(t * 16)) ** 3; c.save(); c.translate(.95 * r, -.1 * r); c.rotate(-1.2 + hit * .5);   // Norway knocks on the glass with a ski
    c.fillStyle = '#C8102E'; c.beginPath(); c.roundRect(-.08 * r, -1.4 * r, .16 * r, 1.9 * r, .08 * r); c.fill(); c.strokeStyle = ART.INK; c.lineWidth = .035 * r; c.stroke();
    c.fillStyle = '#FFFFFF'; c.fillRect(-.08 * r, -.5 * r, .16 * r, .1 * r); c.beginPath(); c.ellipse(0, -1.4 * r, .08 * r, .12 * r, 0, PI, TAU); c.fill(); c.stroke(); c.restore();
    FUF.glove(c, .9 * r, .1 * r, .95 * r, -.1 * r, .42 * r, -.6, 'fist'); };
  // ---------------- the frame ----------------
  function draw(c, t, s) {
    const [cx0, cy0, z] = cam(t), shake = t > 27.2 && t < 27.9 ? (1 - seg(t, 27.2, 27.9)) * 14 : 0;
    const cx = cx0 + shake * sin(t * 70), cy = cy0 + shake * cos(t * 61);
    H.camSet(c, s, cx, cy, z); if (window.TL) TL.cam(Math.max(1, z));
    F.bg(c, t);
    const done = t < 37.0 ? R8 : R8 + 1, galN = t < 35.6 ? R8 : R8 + 1;
    H.gallery(c, t, galN);
    // the counter sits on the gallery banner (world space: it zooms with the studio)
    if (z <= 1.02) F.counter(c, t < 35.6 ? R8 : R8 + 1);   // only in the wide shot (zoomed in it would sit in the top margin)
    if (z <= 1.02 && t > 35.6 && t < 36.4) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,230,140,${.5 * (1 - seg(t, 35.6, 36.4))})`; c.beginPath(); c.ellipse(960, 98, 300, 40, 0, 0, TAU); c.fill(); c.restore(); }

    // --- crowd mood by phase ---
    let mood = 'calm', focus = [960, 600], jump = 0; const over = {};
    if (t < 3.6) focus = [500, 450]; else if (t < 5.0) { mood = 'gasp'; focus = [SA.x, SA.y]; } else if (t < 7.0) focus = [1500, 450];
    else if (t < 8.6) { mood = 'gasp'; focus = [SB.x, SB.y]; } else if (t < 13.6) { mood = 'clap'; focus = [960, 760]; } else if (t < 24.3) focus = [960, 480];
    else if (t < 27.2) { mood = 'cheer'; focus = [960, 300]; } else if (t < 28.4) { mood = 'gasp'; focus = [960, 560]; }
    else if (t < 31.5) { mood = 'cheer'; jump = 1 - seg(t, 30.4, 31.5); focus = [960, 700]; over.FI = { mouth: 'ohP', b: { wide: 1 }, arms: null }; over.DK = { mouth: 'gaspP', b: { wide: 1 }, arms: 'cheer' }; }
    else if (t < 33.8) { mood = 'laugh'; focus = [900, 700]; } else { mood = 'clap'; focus = [PED.x, PED.y]; }
    if (talking('US', t)) over.US = { mouth: talkMouth('US', t), arms: 'cheer' };
    if (talking('IT', t)) over.IT = { mouth: talkMouth('IT', t), arms: 'fold', brow: 'worried' };
    if (talking('CROWD', t)) for (const id of ['MX', 'BR', 'GB', 'IN', 'TR', 'CA', 'NZ', 'GR']) over[id] = Object.assign({}, over[id], { mouth: talkMouth('CROWD', t + hash(id.charCodeAt(0))) });
    // the pair: seated until 8.6, then on the move
    const away = [];
    const nIn = seg(t, 8.6, 10.2), sIn = seg(t, 8.8, 10.4), backA = seg(t, 34.0, 36.0), backB = seg(t, 34.4, 36.6);
    if (t >= 8.6 && backA < 1) away.push(A); if (t >= 8.8 && backB < 1) away.push(B);
    if (t < 8.6) { // spotlit in the seat: the stand draws it, we override the face
      if (t >= 3.6) over[A] = { mouth: talkMouth(A, t, 'gaspP'), b: { wide: 1, air: t < 4.4 ? SA.r * .9 * sin(PI * seg(t, 3.6, 4.4)) : 0 }, arms: t < 5 ? 'cheer' : 'wave', look: [0, -.5] };
      if (t >= 7.0) over[B] = { mouth: talkMouth(B, t, 'wheeP'), b: { wide: 1, air: t < 7.8 ? SB.r * .9 * sin(PI * seg(t, 7.0, 7.8)) : 0 }, arms: 'wave2', look: [0, -.5] };
    }
    if (t >= 37 && backA >= 1) over[A] = { mouth: talkMouth(A, t, 'smugP'), arms: 'pose' };
    if (t >= 37 && backB >= 1) over[B] = { mouth: talkMouth(B, t, 'grinT'), arms: 'cheer' };
    H.stands(c, t, { done, away, mood, focus, jump, over });
    // --- the machine ---
    const pull = t < 22.0 ? 0 : t < 24.0 ? .32 + .04 * sin(t * 40) * (t > 22.3 ? 1 : 0) : lerp(.36, 1, ease.o(seg(t, 24.0, 24.25))), relax = seg(t, 33, 34.5);
    const knob = F.lever(c, pull * (1 - relax), { jam: t > 22.3 && t < 24.0, t });
    if (window.TL && t > 21.5 && t < 24.6) TL.box(c, 'lever', 922, Math.min(556, knob[1] - 12), 998, 626);   // the whole lever: housing + stick + knob
    const hum = seg(t, 24.2, 24.8) * (1 - seg(t, 27.2, 27.4));
    F.machineGlow(c, hum, t, ['#BA0C2F', '#FECC02', '#006AA7', '#FFFFFF']); F.pipeFlow(c, seg(t, 24.2, 26.6) * (1 - seg(t, 27.2, 27.3)), ['#BA0C2F', '#FFFFFF', '#00205B'], ['#006AA7', '#FECC02'], t);
    // doors: A/B open until the pair is in (15.0–15.8), open again after the birth; C opens for the newcomer
    const doorA = t < 15.0 ? 1 : t < 27.9 ? 1 - seg(t, 15.0, 15.7) : seg(t, 28.4, 29.0), doorB = t < 15.2 ? 1 : t < 27.9 ? 1 - seg(t, 15.2, 15.9) : seg(t, 28.6, 29.2);
    const doorC = seg(t, 27.8, 28.3);
    // --- the pair on the stage / in the capsules ---
    const pairPos = (id) => { const isA = id === A, S = isA ? SA : SB, ST = isA ? STAGE_A : STAGE_B, C = isA ? CA : CB, inU = isA ? nIn : sIn, back = isA ? backA : backB;
      const capIn = isA ? seg(t, 13.8, 15.0) : seg(t, 14.1, 15.3);
      if (t < 13.8 + (isA ? 0 : .3) && inU < 1) { const [x, y] = arc([S.x, S.y], ST, ease.io(inU), 220); return { x, y, r: lerp(S.r, R_ST, inU), air: 0, land: 0 }; }
      if (capIn <= 0) return { x: ST[0], y: ST[1], r: R_ST, land: seg(t, isA ? 10.2 : 10.4, isA ? 10.5 : 10.7) };
      if (capIn < 1) { const [x, y] = arc(ST, [C.x, C.floor - 2], ease.io(capIn), 150); return { x, y, r: lerp(R_ST, R_CAP, capIn), cap: false }; }
      if (back <= 0) return { x: C.x, y: C.floor - 2, r: R_CAP, cap: true };
      const [x, y] = arc([C.x, C.floor - 2], [S.x, S.y], ease.io(back), 260); return { x, y, r: lerp(R_CAP, S.r, back), cap: false };
    };
    const inCap = { A: false, B: false }, stageBalls = [];
    for (const id of [A, B]) { if (!away.includes(id)) continue; const P = pairPos(id), isA = id === A;
      const o = { mouth: talkMouth(id, t, 'grinT'), look: [isA ? .7 : -.7, -.2] };
      if (P.land > 0 && P.land < 1) o.b = { sy: 1 - .18 * sin(PI * P.land), sx: 1 + .14 * sin(PI * P.land) };
      if (t >= 10.5 && t < 13.8) { o.arms = isA ? (t < 12 ? 'wave' : 'fold') : (t > 12 ? 'pose' : 'wave2'); o.look = [isA ? .9 : -.9, 0]; if (!isA && t > 12) o.brow = 'sly'; if (isA && t > 12.1) o.mouth = talkMouth(id, t, 'puffP'); }
      if (P.cap) { inCap[isA ? 'A' : 'B'] = true;
        if (t < 24.2) { if (isA) { o.arms = 'press'; o.extra = t > 16 && t < 18 ? ski(t) : null; o.b = { sx: 1.04 }; o.look = [1, 0]; o.mouth = talkMouth(id, t, 'tongueP'); P.x += 8; }
          else { o.arms = 'press'; o.b = { sx: 1.06, sy: .97 }; o.look = [-1, 0]; o.mouth = talkMouth(id, t, t > 17.6 && t < 19 ? 'puffP' : 'smugP'); o.brow = 'angry'; P.x -= 8; } }
        else if (t < 28.4) { o.mouth = isA ? 'gaspP' : 'ohP'; o.look = [isA ? .6 : -.6, -.6]; o.b = { wide: 1 }; }
        else { o.mouth = 'ohP'; o.b = { wide: 1, dizzy: 1 }; o.look = [isA ? 1 : -1, .3]; } }
      else if ((isA ? backA : backB) > 0) { o.arms = 'cheer'; o.mouth = 'wheeP'; }
      stageBalls.push([id, P, o]); }
    for (const [w, id] of [['A', A], ['B', B]]) { const bl = stageBalls.find(q => q[0] === id && q[1].cap);
      if (bl) H.ball(c, id, bl[1].x, bl[1].y, bl[1].r, t, Object.assign({ shadow: .4 }, bl[2])); F.glassSheen(c, w); F.capsuleDoor(c, w, w === 'A' ? doorA : doorB, t); }
    // the newcomer inside C, then out
    const born = t >= 27.2, outU = seg(t, 28.0, 29.2), fly = seg(t, 33.8, 35.6);
    if (born && t < 28.0) H.ball(c, N, CC.x, CC.floor - 2, 52, t, { mouth: 'ohP', b: { wide: 1 }, shadow: .3 });
    F.capsuleDoor(c, 'C', 1 - (1 - doorC) * (t > 24 && t < 28.3 ? 1 : 0), t);
    for (const [id, P, o] of stageBalls) if (!P.cap) H.ball(c, id, P.x, P.y, P.r, t, o);
    F.smoke(c, t > 27.3 && t < 30 ? seg(t, 27.3, 29.8) : 0, t);
    if (born && t >= 28.0 && fly < 1) {
      let x, y, r, o = { mouth: talkMouth(N, t, 'wheeP'), brow: 'sly', look: [.3, .2] };
      if (fly <= 0) { const u = ease.o(outU); x = lerp(CC.x, 960, u); y = lerp(CC.floor - 2, 730, u) - sin(PI * outU) * 120; r = lerp(52, 82, u);
        o.b = { rot: (1 - ease.o(outU)) * TAU * 2 }; if (outU >= 1) { o.arms = t < 30.4 ? 'pose' : 'wave'; o.b = { sy: 1 + .05 * sin(t * 6), sx: 1 - .04 * sin(t * 6) }; o.look = t > 30.4 ? [-.7, -.1] : [.3, .2]; } }
      else { const u = ease.io(fly); [x, y] = arc([960, 730], [PED.x, PED.y + 4], u, 110); r = lerp(82, 29, u); o.arms = 'cheer'; o.b = { sy: 1.08, sx: .94 };
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const uu = Math.max(0, u - i * .025); const [px, py] = arc([960, 730], [PED.x, PED.y + 4], uu, 110); c.fillStyle = `rgba(255,230,140,${.6 * (1 - i / 12)})`; starN(c, px + (hash(i) - .5) * 20, py - r + (hash(i * 2) - .5) * 20, 8 - i * .4, 4, .3); c.fill(); } c.restore(); }
      H.ball(c, N, x, y, r, t, o);
      if (outU >= 1 && fly <= 0 && t < 33.8) F.plate(c, 'NORWEDEN', x, y + 72, 34);
    }
    F.flash(c, t >= 27.2 ? Math.max(0, 1 - seg(t, 27.2, 28.2)) ** 1.5 : 0);
    // --- the host ---
    const goU = seg(t, 19.8, 22.0), backU = seg(t, 24.6, 26.0);   // back to the podium during the countdown (before the blast)
    if (t < 19.8 || backU >= 1) { const say = talkMouth('EARTH', t, t > 28.4 ? 'laughP' : t > 27.1 ? 'gaspP' : t > 24 ? 'yellT' : 'grinT');
      const look = t < 3.6 ? [-.7, -.6] : t < 7 ? [-.9, -.5] : t < 8.6 ? [.9, -.5] : t > 30 && t < 33.8 ? [1, 0] : t >= 33.8 ? [.5, -.9] : [.9, -.2];
      H.earthAtPodium(c, t, { mouth: say, look, arm: (talking('EARTH', t) || t > 33.8) ? [-1.25, -.8 + .15 * sin(t * 7)] : null, freeKind: 'open', armA: .5 }); }
    else if (t < 22.0) { const u = ease.io(goU), [x, y] = arc(EARTH_POD.slice(0, 2), EARTH_LEV.slice(0, 2), u, 160);
      F.earth(c, { x, y, r: lerp(72, 64, u), t, mouth: talkMouth('EARTH', t, 'grinT'), look: [.9, -.2], rot: u * .6, micHand: 'R' }); if (goU < .3) { const im = F.IMG.studio, k = im.width / 1920; c.drawImage(im, 545 * k, 748 * k, 175 * k, 100 * k, 545, 748, 175, 100); } }
    else if (t < 24.6) { // pulling: hangs on the stuck lever, swings, the lever gives at 24.0 and Earth drops
      const hang = t > 22.3 && t < 24.0, drop = seg(t, 24.0, 24.45), r = 64;
      let x = EARTH_LEV[0], y = EARTH_LEV[1], rot = 0, sx = 1, sy = 1;
      if (hang) { const up = ease.o(seg(t, 22.3, 22.6)), bo = abs(sin((t - 22.6) * 9)) * (t > 22.6 ? 1 : 0);   // jumps ON the stuck lever and bounces on it with all its weight
        x = lerp(EARTH_LEV[0], knob[0] + 26, up); y = lerp(EARTH_LEV[1], knob[1] - 6, up) - sin(PI * seg(t, 22.3, 22.6)) * 60 - bo * 14; sy = 1 - .16 * (1 - bo) * (t > 22.6 ? 1 : 0); sx = 2 - sy; rot = .15 * sin((t - 22.3) * 5); }
      else if (t >= 24.0 && drop < 1) { y = lerp(knob[1] - 6, EARTH_LEV[1], ease.i(drop)) - sin(PI * drop) * 30; x = lerp(knob[0] + 26, EARTH_LEV[0] + 20, drop); rot = drop * 1.2; }
      else if (t >= 24.45 && t < 24.8) { const q = seg(t, 24.45, 24.8); sy = 1 - .2 * sin(PI * q); sx = 1 + .15 * sin(PI * q); }
      const handOn = t < 24.3, arm = handOn ? [(knob[0] - x) / r, (knob[1] - (y - r)) / r] : [-1.2, -.9 + .2 * sin(t * 6)];
      F.earth(c, { x, y, r, t, micHand: 'R', mouth: talkMouth('EARTH', t, t < 24.3 ? 'clenchP' : t < 27.2 ? 'yellT' : 'ohP'), wink: 0, look: [-.8, -.6], arm, armA: .3, freeKind: handOn ? 'fist' : 'open', rot, sx, sy, b: {} });
    } else { const u = ease.io(backU), [x, y] = arc(EARTH_LEV.slice(0, 2), EARTH_POD.slice(0, 2), u, 150);
      F.earth(c, { x, y, r: lerp(64, 72, u), t, mouth: 'laughP', look: [.4, -.3], rot: -u * .6, micHand: 'R' });
      if (backU > .8) { const im = F.IMG.studio, k = im.width / 1920; c.drawImage(im, 545 * k, 748 * k, 175 * k, 100 * k, 545, 748, 175, 100); } }
    // --- screen layer ---
    H.screen(c, s);
    F.dim(c, t < 8.6 ? .45 * seg(t, .3, .9) * (1 - seg(t, 8.2, 8.6)) : 0);
    if (t > .3 && t < 8.6) {   // the two beams, drawn in world space over the dim
      H.camSet(c, s, cx, cy, z);
      const sa = seg(t, .5, 3.6), pa = sa < 1 ? [SA.x + sin(sa * 9 + 1) * 260 * (1 - sa) ** 1.4, SA.y - SA.r + cos(sa * 7) * 100 * (1 - sa) ** 1.4] : [SA.x, SA.y - SA.r];
      F.spot(c, F.LAMPS.L, pa, sa < 1 ? 80 : SA.r * 1.7, 1);
      if (t > 5.0) { const sb = seg(t, 5.0, 7.0), pb = sb < 1 ? [SB.x - sin(sb * 8 + 2) * 260 * (1 - sb) ** 1.4, SB.y - SB.r + cos(sb * 6) * 100 * (1 - sb) ** 1.4] : [SB.x, SB.y - SB.r];
        F.spot(c, F.LAMPS.R, pb, sb < 1 ? 80 : SB.r * 1.7, 1); }
      // the spotlit balls again, over the dim
      if (t >= 3.6) { const q = over[A]; H.ball(c, A, SA.x, SA.y, SA.r, t, Object.assign({ shadow: 0 }, q)); }
      if (t >= 7.0) { const q = over[B]; H.ball(c, B, SB.x, SB.y, SB.r, t, Object.assign({ shadow: 0 }, q)); }
      H.screen(c, s);
    }
    // captions (screen space, inside the 5 % margin)
    if (t > 24.6 && t < 27.2) { const n = 3 - Math.floor((t - 24.6) / .8 + 1e-6); if (n >= 1) F.countdown(c, n, ((t - 24.6) % .8) / .8); }
    if (t > 30.8 && t < 34.2) { c.save(); c.globalAlpha = seg(t, 30.8, 31.1) * (1 - seg(t, 33.9, 34.2)); F.caption(c, '16 MILLION PEOPLE', 960, 975, 62, { fill: '#FFFFFF', stroke: '#2A0848' }); c.restore(); }
    if (t > 31.0 && t < 33.7) F.rateIt(c, seg(t, 31.0, 31.6) * (1 - seg(t, 33.3, 33.7)) || .001, 960, 160);
    if (t < 2.2) { c.save(); c.globalAlpha = seg(t, .2, .5) * (1 - seg(t, 1.9, 2.2)); F.caption(c, 'ROUND 8', 960, 975, 60, { fill: '#FFE14A', stroke: '#2A0848' }); c.restore(); }
  }
  function tlMeta() {
    const act = (start, end, name) => ({ start, end, name });
    return { end: END, cuts: [], firstEvent: .5, title: { present: true, required: false },
      actions: [act(.5, 3.6, 'spot A searches'), act(3.6, 4.6, 'Norway picked'), act(5.0, 7.8, 'Sweden picked'), act(8.6, 10.7, 'jump to the stage'), act(10.6, 13.2, 'trash talk'),
        act(13.8, 15.9, 'into the capsules'), act(16.0, 19.0, 'knock + glass faces'), act(19.8, 22.0, 'Earth to the lever'), act(22.2, 24.5, 'lever stuck, Earth hangs'),
        act(24.2, 27.2, 'hum + 3-2-1'), act(27.2, 29.2, 'flash + birth'), act(28.6, 31.5, 'crowd jumps'), act(30.4, 34.2, 'fact + rate it'), act(33.8, 35.6, 'fly to the gallery'), act(34.0, 37.2, 'parents back + badges')],
      effects: [{ start: 27.2, end: 28.2, name: 'flash' }, { start: 27.3, end: 29.8, name: 'smoke' }, { start: .3, end: 8.6, name: 'dim + spotlights' }],
      mustSee: [{ id: 'NO', from: 3.6, to: 15.8 }, { id: 'SE', from: 7.0, to: 15.8 }, { id: 'EARTH', from: 19.8, to: 24.5 }, { id: 'lever', from: 22.2, to: 24.3, key: true }, { id: 'N8', from: 28.4, to: 35.6 }] };
  }
  return { draw, END, tlMeta, LINES };
})();
window.SCENE = window.FSR;
