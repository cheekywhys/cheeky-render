// d2/fr_scenes.js — flags_russia timeline: 8 scenes × 4 beats on the beat grid of tasks/flags_russia_music (MONTAGEM URANIUM
// Slowed; beats.json + the drop found in the wave at 9.648 s = beat 16). FR.draw(c, t, ks) paints the frame at time t
// (ks = canvas px per frame px). FR.plan = the timing table for the checks (scenes, beats, events, camera, title boxes).
// fix1 (06.12): every scene 4 beats (the grid is extended past the clip: ~19.25 s), short Gosudarst hands (no rope arms),
// Russia jumps to its flag in the hook, clean night sky, a real cedar, the Druk dragon, big crossed sabres, a big AK,
// the finale with gold glowing wings and stronger fire; sparkle trails and launch bursts on every symbol.
window.FR = (() => {
  const { ease, cl, seg, lerp, txt, INK } = ART;
  const A = FRA, TAU = Math.PI * 2;
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };   // an action object for timeline.json (d2/timeline.js)
  // ---- beat grid (music_user2, 06.12): the owner's track «MONTAGEM URANIUM (SUPER SLOWED)» from 0:00, exactly 20.0 s long.
  // beats_user2.json (26 beats, checked against the wave: every onset ~0.03 s before the listed beat, the silence 10.0–10.2,
  // the drop hit 10.252 = beat 16) + the same spacing (mean of beats 20–25, 0.648 s) to the end. 31 beats:
  // 4+4+4+4 (light) | drop | Saudi 3, Mozambique 3, Bhutan 4, Russia finale 5. The 31st beat would end at 20.28 → the video
  // ends at the track end, 20.0 s (no silent tail): the last (loop) beat is 0.37 s.
  const BJ = [0.035, 0.58, 1.207, 1.846, 2.461, 3.135, 3.785, 4.435, 5.074, 5.712, 6.374, 7.024, 7.639, 8.313, 8.94, 9.59, 10.252, 10.983, 11.714, 12.458, 13.154, 13.804, 14.454, 15.105, 15.743, 16.393];
  const SP = (16.393 - 13.154) / 5, B = BJ.slice(); while (B.length < 32) B.push(+(B[B.length - 1] + SP).toFixed(3));
  const NB = [4, 4, 4, 4, 3, 3, 3, 6], I0 = NB.map((_, k) => NB.slice(0, k).reduce((a, x) => a + x, 0));
  const END = Math.min(B[31], 20.0);
  const DEF = [
    { id: 'RU', name: 'RUSSIA', dark: false },
    { id: 'TRUS', name: 'TURKEY · USA', dark: false },
    { id: 'CA', name: 'CANADA', dark: false },
    { id: 'LB', name: 'LEBANON', dark: false },
    { id: 'SA', name: 'SAUDI ARABIA', dark: true },
    { id: 'MZ', name: 'MOZAMBIQUE', dark: true },
    { id: 'BT', name: 'BHUTAN', dark: true },
    { id: 'RU2', name: 'RUSSIA', dark: true },
  ];
  const SC = DEF.map((d, k) => { const i0 = I0[k], nb = NB[k]; return { ...d, k, t0: k ? B[i0] : 0, t1: k < 7 ? B[i0 + nb] : END, beats: [...Array(nb).keys()].map(i => B[i0 + i]) }; });
  const bt = (k, i) => i < NB[k] ? SC[k].beats[i] : SC[k].t1;   // absolute time of beat i of scene k (i = NB → the scene end)
  // layout (frame px): light — title 150, flag centre 380 (h 240), caption 572, ball contact 1700 r 340 (scene 1: flag 400 h 280);
  // dark — same header, ball contact 1440 r 216 (the scene opens wide), camera focus (540, 812) zooms ×1.45 in 0.25 s then pushes on
  const L = { TY: 150, FY: 380, FH: 240, CY: 572, BY: 1700, BR: 340, DBY: 1440, DBR: 216, FX: 540, FYc: 812 };
  const HL = k => k === 0 ? { fy: 520, fh: 320, cy: 740 } : { fy: L.FY, fh: L.FH, cy: L.CY };

  // ---- small motion helpers ----
  const pulse = (t, t0, d = .1) => { const k = seg(t, t0, t0 + d); return k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0; };
  const decay = (t, t0, d = .35) => t < t0 ? 0 : Math.max(0, 1 - (t - t0) / d);
  const breathe = (t, seed = 0, a = .025) => { const s = Math.sin((t + seed) * TAU / 1.15); return { sy: 1 + a * s, sx: 1 - a * .55 * s }; };
  const squash = (t, t0, a = .1) => { const k = t - t0; if (k < 0 || k > .45) return 0; return a * Math.exp(-k * 9) * Math.cos(k * 28); };
  const blink = (t, seed = 0) => { const p = ((t + seed * .77) % 2.7) / 2.7; return p > .955 ? Math.sin((p - .955) / .045 * Math.PI) : 0; };
  const jit = (t, a) => [Math.sin(t * 97) * a, Math.cos(t * 83) * a];
  const shakeXY = (t, amp) => amp ? [Math.sin(t * 91.3) * amp, Math.cos(t * 77.7) * amp] : [0, 0];
  // fly along a raised arc from p to q (k 0..1, easeInOut), with lift h
  const arcPt = (p, q, k, h) => { const e = ease.io(cl(k)); return [lerp(p[0], q[0], e), lerp(p[1], q[1], e) - Math.sin(Math.PI * e) * h]; };
  // a sparkle trail behind a flying symbol (positions a little back along the same arc)
  const trail = (c, p, q, k, h, col = '255,240,170', n = 7, sz = 34) => {
    if (k <= 0 || k >= 1) return;
    for (let i = 1; i <= n; i++) { const kk = k - i * .035; if (kk <= 0) break; const [x, y] = arcPt(p, q, kk, h), a = (1 - i / (n + 1)) * .9;
      A.glint(c, x + Math.sin(i * 7.1) * 10, y + Math.cos(i * 5.3) * 10, sz * (1 - i / (n + 2)), a, col); }
  };
  // the burst at the flag when a symbol launches: a ring of sparks + a glint, 0.35 s
  const burst = (c, x, y, lt, t0, dark, sz = 1) => {
    const k = seg(lt, t0, t0 + .35); if (k <= 0 || k >= 1) return;
    const col = dark ? '255,170,90' : '200,240,255';
    A.glint(c, x, y, 120 * sz * (1 - k * .5), 1 - k, col);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3, d = (30 + 140 * ease.o(k)) * sz; A.glint(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, 22 * sz * (1 - k), 1 - k, col); }
  };
  // an expanding shockwave ring (transformations)
  const ring = (c, x, y, lt, t0, d, r0, r1, col = '255,200,80', w = 26) => {
    const k = seg(lt, t0, t0 + d); if (k <= 0 || k >= 1) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},${(1 - k) * .85})`; c.lineWidth = w * (1 - k * .6);
    c.beginPath(); c.ellipse(x, y, lerp(r0, r1, ease.o(k)), lerp(r0, r1, ease.o(k)) * .9, 0, 0, TAU); c.stroke(); c.restore();
  };

  function sceneAt(t) { for (let k = SC.length - 1; k >= 0; k--) if (t >= SC[k].t0) return SC[k]; return SC[0]; }

  // ---- camera per scene: { s, ox, oy, shake } (zoom about the focus (540, 812) in dark scenes) ----
  var HOLD = .3;
  // the finale's timing (local, 5 beats of ~0.648 s, the last one cut to 0.37 s by the 20.0 s end): the dragon flies in
  // 0→0.82 (launch ≥0.8), dives 0.82→0.89, transformation 0.89→1.69; fire jets on b2+.15 (left) and b3−.04 (right), smirk;
  // from b3+.36 the camera / size / header go back to frame 0; b4 = the crack + red → blue (the loop)
  // fix5 (6 beats, the last cut to 0.37 s): Russia reaches 0→.18 and snatches the coiled Druk off Bhutan, it unwinds and flies over
  // (.18→.82), dives (→.89): FLASH, the transformation .89→1.69 (fast growth); fire jets b2+.2 (left) and b3−.04 (right), smirk;
  // on b4 the horns tremble and crack, at b4+.12 they burst off = the loop (≥0.8 s: camera, size, header, red → blue, frame 0)
  const finT = b => ({ reachE: .18, flyE: .82, tf0: .89, spit: [[b[2] + .2, -1], [b[3] - .04, 1]], trem: b[4], geo0: b[4] + .12, bL: b[4] + .12 });
  function camera(S, lt) {
    const d = S.t1 - S.t0, b = S.beats.map(x => x - S.t0);
    let s = 1, ox = 0, oy = 0, sh = 0;
    if (!S.dark) {
      if (S.k > 0 && lt < .15) ox = 1080 * (1 - ease.o(lt / .15));                 // new scene slides in from the right on the beat
      if (S.k < 3 && lt > d - .13) ox = -1080 * ease.i((lt - (d - .13)) / .13);    // old scene leaves to the left
      s += .05 * pulse(lt, b[1], .12);                                              // punch on the launch
      if (S.k === 0) s += .04 * pulse(lt, b[2], .12);
      if (S.k === 3) { s += .04 * pulse(lt, b[3], .12); sh = 10 * decay(lt, b[3], .3); }
    } else {
      // wide for the first 0.3 s (title + flag readable), then the 0.25 s zoom ×1.45 (easeOutCubic), then a slow push
      // (+10 %; the finale only +5 % so both gold wings stay in the frame)
      const push = S.k === 7 ? .05 : .1;
      s = 1 + .45 * ease.o(cl((lt - HOLD) / .25)) + push * ease.io(cl((lt - HOLD - .25) / (d - HOLD - .25)));
      s *= 1 + .05 * pulse(lt, b[1], .12);
      // music_user2: Saudi 3 beats (lock + clang on b2), Mozambique 3 (shot glint b2, puff b2+.1), finale 5 (see finT)
      if (S.k === 4) sh = Math.max(26 * decay(lt, 0, .35), 8 * decay(lt, b[2], .25));
      if (S.k === 6) { s *= 1 + .05 * pulse(lt, 1.35, .14); sh = 6 * decay(lt, 1.35, .2); }   // the ring closes
      if (S.k === 7) { const F = finT(b); sh = Math.max(24 * decay(lt, F.tf0, .4), 9 * decay(lt, F.spit[0][0], .25), 9 * decay(lt, F.spit[1][0], .25), 4 * (lt > F.trem && lt < F.bL ? 1 : 0), 8 * decay(lt, F.bL, .2));
        s *= 1 + .09 * pulse(lt, F.tf0, .16) + .04 * pulse(lt, F.spit[0][0], .12) + .04 * pulse(lt, F.spit[1][0], .12);
        s = lerp(s, 1, ease.io(seg(lt, F.geo0, d))); }   // the loop: the camera opens back to frame 0 (from the smirk on)
      if (S.k === 5) { sh = Math.max(8 * decay(lt, b[2], .25), 12 * decay(lt, b[2] + .1, .3)); s *= 1 + .04 * pulse(lt, b[2], .1) + .04 * pulse(lt, b[2] + .1, .1); }
      if (S.k === 4) s *= 1 + .05 * pulse(lt, b[2], .1);
    }
    // safezone (YouTube UI covers y > 1500 and x > 950): the action is lifted, the header stays where it was (header() cancels it).
    // Light scenes 2–4: a fixed lift; dark: the lift grows with the zoom (0 in the 0.3 s wide shot and when the loop lands on frame 0)
    // center (owner 06.12): in the dark scenes the main ball's visual centre sits HALFWAY between the caption's bottom (on screen,
    // the header is not lifted) and the frame bottom; the lift that does it grows with the zoom (0 on the wide shot / the loop end)
    let lift = S.k > 0 && !S.dark ? LIFT_L : 0;
    if (S.dark) { const cap = L.FYc + (CAPB - L.FYc) * s, want = (cap + 1920) / 2, vc = L.FYc + (L.DBY - L.DBR + VIS[S.k] * L.DBR - L.FYc) * s;
      lift = (vc - want) * cl((s - 1) / .45); }
    oy -= lift;
    return { s, ox, oy, sh, lift };
  }
  // CAPB = the caption's bottom in the scene (baseline 572 + .2716·54, glyph descent 12, stroke 6, measured); VIS = the visual-mass
  // offset of the main ball (× r, up = −): the finale's ushanka + horns lift its mass ≈ .125 r
  var LIFT_L = 170, CAPB = 605, VIS = { 4: 0, 5: 0, 6: 0, 7: -.125 }, CAM = null;   // CAM = the current frame's camera (header() cancels the lift with it)
  const toScreen = (cam, x, y) => [L.FX + (x - L.FX) * cam.s + cam.ox, L.FYc + (y - L.FYc) * cam.s + cam.oy];

  // ---- header: title + flag (+ symbol hide / electric) + caption ----
  function header(c, S, o) {
    const hl = HL(S.k), dy = CAM ? CAM.lift / CAM.s : 0;   // the header is not lifted: shift it back down in world units
    c.save(); c.translate(0, dy);
    txt(c, o.name || S.name, o.x ?? 540, L.TY, { size: o.size || 92, stroke: 18 });
    const box = A.badge(c, o.id, o.x ?? 540, (o.fy ?? hl.fy) + (o.dy || 0), o.fh || hl.fh, o.flagO || {});
    if (o.elec > 0) { const [u, v, z] = A.SYMBOL[o.id]; A.electric(c, box.x + box.w * u, box.y + box.h * v, box.h * z * .62, box.h * z * .55, o.elec, o.t, S.dark ? 'red' : 'blue'); }
    if (o.cap) A.caption(c, o.cap[0], o.cap[1], o.x ?? 540, hl.cy, o.capK, { size: o.capSize || 54 });
    c.restore();
    return { ...box, y: box.y + dy };   // in the (lifted) world: the symbols fly out of the flag where it is seen
  }
  const symPos = (box, id) => { const [u, v] = A.SYMBOL[id]; return [box.x + box.w * u, box.y + box.h * v]; };
  const elecK = (lt, b1, a = .4) => lt < b1 + a ? cl((lt - (b1 - .18)) / .12) * (1 - cl((lt - (b1 + a - .15)) / .15)) : 0;
  const H = (c, x, y, s, a = 0, fist = true) => A.hand(c, x, y, s, a, '#F4F4F4', { fist });

  // Russia as the envious peeker: a small ball with the ushanka, always breathing
  function russia(c, x, y, r, o = {}) {
    const br = breathe(o.t || 0, 1.7, .035);
    A.ball(c, { x, y, r, id: 'RU', rot: o.rot || 0, look: o.look || [0, -.3], brow: o.brow || 'up', browK: 1, eye: o.eye || 1.05, mouth: o.mouth || 'lick', mouthK: o.mouthK ?? 1, t: o.t,
      props: [ART.ushanka()], sx: (o.sx || 1) * br.sx, sy: (o.sy || 1) * br.sy, lid: o.lid, shadow: o.shadow ?? 0, tear: o.tear, jit: o.jit, pale: o.pale, air: o.air });
  }

  // ======================= SCENES (lt = local time, b = local beats) =======================
  const DRAW = [];
  // Russia's arm: from the side of the body (mid height) out and up to the hand — reads as an arm, never across the face
  function ruArm(c, cx, cy, R, s, hx, hy, k = 1) {
    if (k <= 0) return;
    const p = [cx + s * R * .94, cy - R * .02], q = [lerp(p[0], hx, k), lerp(p[1], hy, k)];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > R * .12) A.arm(c, p, q, R * .12, '#F4F4F4', s * R * .32 * k);
    return q;
  }
  // 1) RUSSIA — from frame 0 it stands under its own flag, digging in it with both arms (the flag jerks, electricity runs
  // over it); yanks on beat 1… the arms come back to the sides, the palm opens: one dust speck. Shock, then hurt.
  DRAW[0] = (c, S, lt, b, t) => {
    const R = 330, cx = 540, hl = HL(0), FB = hl.fy + hl.fh / 2, cy = 1210;     // flag bottom edge 680; ball centre 1210 (contact 1540)
    const yank = b[1], back = ease.io(seg(lt, yank, yank + .3)), open = ease.io(seg(lt, yank + .35, yank + .6)), gone = seg(lt, b[2] + .05, b[2] + 1.0);
    const dig = lt < yank;
    // the flag: jerked by the digging hands, yanked down on beat 1 and snapping back
    const tug = dig ? 10 + 9 * Math.sin(lt * 23) : 0, yk = 46 * pulse(lt, yank, .22) + 12 * decay(lt, yank + .22, .3) * Math.sin(lt * 50);
    const flagRot = dig ? Math.sin(lt * 31) * .03 + Math.sin(lt * 17) * .018 : .03 * decay(lt, yank, .4) * Math.sin(lt * 40);
    const elec = dig ? .6 + .4 * Math.abs(Math.sin(lt * 11)) : Math.max(0, 1 - (lt - yank) / .35);
    c.save(); c.translate(540, hl.fy - hl.fh / 2); c.rotate(flagRot); c.scale(1, 1 + (tug + yk) / hl.fh); c.translate(-540, -(hl.fy - hl.fh / 2));
    header(c, S, { id: 'RU', t: lt, elec });
    c.restore();
    const face = dig ? 'dig' : lt < b[2] ? 'look' : lt < b[3] ? 'shock' : 'hurt';
    const reachUp = dig ? .07 + .02 * Math.sin(lt * 23) : .07 * (1 - back), sq = squash(lt, yank + .1, .1) + squash(lt, b[2], .06) + squash(lt, b[3], .08), br = breathe(lt);
    const look = face === 'dig' ? [Math.sin(lt * 7) * .3, -1] : face === 'look' ? [.7, -.1] : face === 'shock' ? [.6 + .15 * Math.sin(lt * 30), -.3] : [-.3, .35];
    A.ball(c, { x: cx + (dig ? Math.sin(lt * 13) * 8 : 0), y: cy + R, r: R, id: 'RU', sx: br.sx + sq - reachUp * .6, sy: br.sy - sq + reachUp, look, t: lt, lid: face === 'hurt' ? .25 : blink(lt),
      brow: face === 'dig' ? 'angry' : face === 'shock' ? 'up' : face === 'hurt' ? 'worried' : 'up', browK: 1,
      eye: face === 'shock' ? 1.15 : 1, pupil: face === 'shock' ? .26 : .42, mouth: face === 'dig' ? 'grin' : face === 'look' ? 'smile' : face === 'shock' ? 'o' : 'wobble',
      tear: face === 'hurt' ? cl((lt - b[3]) / .25) : 0, tearDrop: face === 'hurt' ? cl((lt - b[3] - .15) / .45) : 0,
      jit: face === 'shock' ? jit(lt, 5) : [0, 0], rot: face === 'hurt' ? -.05 : dig ? Math.sin(lt * 9) * .04 : Math.sin(lt * 2.2) * .03, props: [ART.ushanka()] });
    const bcy = cy - R * reachUp;   // the body rises a little when it stretches up
    // the arms: up into the flag while digging (hands take turns plunging in), back to the sides after the yank
    const down = ease.io(seg(lt, b[3], b[3] + .3));
    for (const s of [-1, 1]) {
      const dg = dig ? Math.max(0, Math.sin(lt * 15 + (s > 0 ? 0 : Math.PI))) : 0;
      const up = [cx + s * (165 + 22 * Math.sin(lt * 9 + s)), FB - 8 - dg * 95], side = [cx + s * R * 1.12, bcy + R * (s > 0 ? -.08 * open : .05) + R * .25 * down];
      const hx = lerp(up[0], side[0], back), hy = lerp(up[1], side[1], back);
      ruArm(c, cx, bcy, R, s, hx, hy, 1 - back);
      H(c, hx, hy, 76, s > 0 ? lerp(-.4, .5 + .6 * open, back) : lerp(.4, -.3, back), !(dig && dg > .35) && !(s > 0 && open > .5));
    }
    // the "catch": one grey dust speck on the open right palm, blown away after the shock
    if (open > 0 && gone < 1) {
      const x = cx + R * 1.12 + gone * 200 + Math.sin(lt * 5) * 8, y = bcy - R * .08 * open - 60 - open * 10 - gone * 420 + Math.sin(lt * 7) * 6, a = open * (1 - cl((gone - .75) / .25));
      c.save(); c.globalAlpha = a; c.fillStyle = '#9A9AA8'; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3.5; for (let i = 0; i < 4; i++) { const ang = i * Math.PI / 2 + lt * 3; c.beginPath(); c.moveTo(x + Math.cos(ang) * 19, y + Math.sin(ang) * 19); c.lineTo(x + Math.cos(ang) * 31, y + Math.sin(ang) * 31); c.stroke(); }
      c.restore();
    }
    A.caption(c, '(NOTHING)', '💀', 540, hl.cy, seg(lt, yank + .2, yank + .45), { size: 54 });
  };

  // 2) TURKEY + USA — moon & star and the stars fly out, the sky turns to night; Russia jumps for a star from below
  DRAW[1] = (c, S, lt, b, t) => {
    const fly = seg(lt, b[1], b[1] + .9), night = ease.io(seg(lt, b[1] + .05, b[2] + .35));
    const xs = [290, 800], ids = ['TR', 'US'];
    const boxes = ids.map((id, i) => header(c, S, { id, name: ['TURKEY', 'USA'][i], x: xs[i], size: 74, fh: 190, t: lt, flagO: { hide: cl(fly * 1.4) },
      elec: elecK(lt, b[1]), cap: i ? ['(STARS)', '⭐'] : ['(MOON)', '🌙'], capK: seg(lt, b[1], b[1] + .25), capSize: 44 }));
    boxes.forEach(bx => burst(c, ...symPos(bx, ids[boxes.indexOf(bx)]), lt, b[1], false, .8));
    // the crescent + star of Turkey → the moon high left: crisp, with a thin tight halo only
    const pTR = symPos(boxes[0], 'TR'), moon = [190, 760];
    if (fly > 0) {
      trail(c, pTR, moon, fly, 120);
      const [mx, my] = (p => [p[0] + Math.sin(lt * 1.7) * 6 * ease.io(fly), p[1] + Math.sin(lt * 2.3) * 9 * ease.io(fly)])(arcPt(pTR, moon, fly, 120)), sc = lerp(.5, 1.15, ease.io(fly)), R = 92 * sc;
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(mx, my, R * .95, mx, my, R * 1.3); g.addColorStop(0, `rgba(255,248,200,${.4 * night})`); g.addColorStop(1, 'rgba(255,248,200,0)');
      c.fillStyle = g; c.beginPath(); c.arc(mx, my, R * 1.3, 0, TAU); c.fill(); c.restore();
      const mg = c.createLinearGradient(mx - R, my - R, mx + R, my + R); mg.addColorStop(0, '#FFFBE6'); mg.addColorStop(1, '#F3D77A');
      A.crescent(c, mx, my, R, mg, { ink: 5 }); ob(c, 'moon', mx, my, R);
      c.save(); c.beginPath(); c.arc(mx, my, R, 0, TAU); c.arc(mx + R * .25, my, R * .8, 0, TAU, true); c.clip('evenodd'); c.fillStyle = 'rgba(200,160,60,.35)';
      for (const [u, v, rr] of [[-.75, -.2, .12], [-.6, .45, .09], [-.82, .2, .07]]) { c.beginPath(); c.arc(mx + u * R, my + v * R, rr * R, 0, TAU); c.fill(); } c.restore();
      c.fillStyle = '#FFF6D0'; A.star(c, mx + 128 * sc, my, 42 * sc, Math.PI); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
      A.glint(c, mx - R * .55, my - R * .55, 60 * sc, .5 + .3 * Math.sin(lt * 6));
    }
    const pUS = symPos(boxes[1], 'US'), STARS = [[620, 650], [760, 600], [905, 700], [980, 860], [700, 820], [860, 990], [560, 930], [990, 560], [600, 1240]];
    const grab = seg(lt, b[2], b[3]), away = seg(lt, b[3], b[3] + .5);
    STARS.forEach((q, i) => {
      const k = seg(lt, b[1] + i * .02, b[1] + .9); if (k <= 0) return;
      let [x, y] = arcPt([pUS[0] + (i % 3 - 1) * 20, pUS[1] + (i / 3 | 0) * 12 - 12], q, k, 90);
      x += Math.sin(lt * 1.5 + i) * 6 * k; y += Math.cos(lt * 1.9 + i) * 6 * k;
      const s = lerp(7, i === 8 ? 46 : 32 + 8 * A.hash(i), ease.io(k)), tw = .88 + .12 * Math.sin(lt * 7 + i);
      if (i === 8) { x += Math.sin(lt * 4) * 10 - away * 420; y += -away * 520 + Math.cos(lt * 5) * 8 - grab * 30; }
      ob(c, 'star' + i, x, y, s);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, s * .6, x, y, s * 1.5); g.addColorStop(0, 'rgba(255,240,160,.35)'); g.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 1.5, 0, TAU); c.fill(); c.restore();
      const sg = c.createLinearGradient(x - s, y - s, x + s, y + s); sg.addColorStop(0, '#FFF6A8'); sg.addColorStop(.5, '#FFD83A'); sg.addColorStop(1, '#F2A81A');
      c.fillStyle = sg; A.star(c, x, y, s * tw); c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - s * .18, y - s * .3, s * .12, s * .07, -.6, 0, TAU); c.fill();
      A.glint(c, x + s * .5, y - s * .5, s * .9, Math.max(0, Math.sin(lt * 3 + i * 2.1)) * .8);
      if (i === 8 && away > 0) { c.strokeStyle = `rgba(255,240,160,${.8 * (1 - away)})`; c.lineWidth = 6; c.lineCap = 'round'; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + 30 + j * 12, y + 40 + j * 10); c.lineTo(x + 110 + j * 12, y + 140 + j * 10); c.stroke(); } }
    });
    // the balls (their own flags keep the symbols; only the header flags empty)
    const br = breathe(lt), sq = squash(lt, b[1], .07) + squash(lt, b[3], .07), laugh = Math.abs(Math.sin(lt * 14)) * .04;
    A.ball(c, { x: xs[0], y: L.BY, r: 245, id: 'TR', sx: br.sx + sq + laugh, sy: br.sy - sq - laugh, rot: -.06 + Math.sin(lt * 14) * .03, happy: 1, mouth: 'laugh', mouthK: .9 + .1 * Math.sin(lt * 14), t: lt, look: [.4, 0], brow: 'up' });
    A.ball(c, { x: xs[1], y: L.BY, r: 250, id: 'US', sx: br.sy, sy: br.sx - sq, rot: .05, look: lt > b[2] ? [-.6, .5] : [-.2, -.2], lid: .35, mouth: 'smirk', t: lt, brow: 'up', browK: .6,
      props: [ART.shades(lt > b[2] + .2 ? lerp(1, .55, ease.io(seg(lt, b[2] + .2, b[3]))) : 1)] });
    // Russia from below, centre: peeks up, jumps for the low star with one short hand, the star zips away, Russia drops back
    const up = ease.o(seg(lt, b[2] - .05, b[2] + .3)), jump = ease.io(seg(lt, b[2] + .15, b[3])), back = ease.i(seg(lt, b[3] + .1, b[3] + .55));
    if (up > 0 && back < 1) {
      const rx = 545, ry = lerp(lerp(2230, 1700, up), 1580, jump * (1 - back)) + back * 900;   // safezone: peeks up to 1700 (was 1900)
      russia(c, rx, ry, 150, { t: lt, look: away > 0 ? [-.4, -1] : [.4, -1], mouth: away > 0 ? 'frown' : 'lick', brow: away > 0 ? 'worried' : 'up', jit: jit(lt, 1.5), sy: 1 + .08 * jump * (1 - jump) * 4 });
      const qh = ruArm(c, rx, ry - 150, 150, 1, rx + 75 + 10 * jump, ry - 335 - 20 * jump); H(c, qh[0], qh[1], 52, -.6, away > 0);
    }
  };
  // 3) CANADA — the maple leaf flies into its hand; Russia tries to bite it, Canada yanks it away
  DRAW[2] = (c, S, lt, b, t) => {
    const fly = seg(lt, b[1], b[1] + .9), box = header(c, S, { id: 'CA', t: lt, flagO: { hide: cl(fly * 1.5) }, elec: elecK(lt, b[1]), cap: ['(MAPLE LEAF)', '🍁'], capK: seg(lt, b[1], b[1] + .25) });
    burst(c, ...symPos(box, 'CA'), lt, b[1], false);
    const R = L.BR, cx = 520, yank = ease.io(seg(lt, b[3], b[3] + .4));
    const leafHand = [lerp(800, 330, yank), lerp(1250, 1000, yank)];
    const inK = ease.o(seg(lt, b[2] - .05, b[2] + .35)) * (1 - ease.io(seg(lt, b[3] + .3, b[3] + .7)));
    const annoyed = lt > b[3] + .05;
    // fix3: the cookie. The left hand brings it TO THE MOUTH 3 times (0.24 s up, chomp, 0.25 s back down); Canada opens wide,
    // chomps (crumbs fly), then chews with a puffed cheek and happy squinting eyes; the cookie gets smaller, the bites show.
    const TB = [.3, b[1] + .36, b[2] + .22];
    let reach = 0, phase = 'idle', pk = 0, nb = 0;
    TB.forEach(tb => {
      if (lt >= tb) nb++;
      const u = lt < tb ? ease.io(seg(lt, tb - .24, tb)) : 1 - ease.io(seg(lt, tb + .05, tb + .3)); reach = Math.max(reach, u);
      if (lt >= tb - .24 && lt < tb - .03) { phase = 'open'; pk = seg(lt, tb - .24, tb - .03); }
      else if (lt >= tb - .03 && lt < tb + .07) phase = 'chomp';
      else if (lt >= tb + .07 && lt < tb + .55) { phase = 'chew'; pk = seg(lt, tb + .07, tb + .55); }
    });
    if (annoyed) { phase = 'idle'; }
    const puff = phase === 'chew' ? Math.min(1, pk * 6, (1 - pk) * 5) : 0, chewJ = puff * .02 * Math.sin(lt * 17);
    const br = breathe(lt), sq = squash(lt, b[1], .06) + squash(lt, b[3], .08) + squash(lt, TB[0], .05) + squash(lt, TB[1], .05) + squash(lt, TB[2], .05);
    const look = annoyed ? [.7, 0] : phase === 'open' || phase === 'chomp' ? [-.45, .45] : phase === 'chew' ? [.15, 0] : lt > b[2] ? [.6, -.1] : lt > b[1] - .1 ? [.4, -.5] : [-.3, .3];
    const rot = annoyed ? -.08 : Math.sin(lt * 2) * .03, sx = br.sx + sq + chewJ, sy = br.sy - sq - chewJ;
    A.ball(c, { x: cx, y: L.BY, r: R, id: 'CA', sx, sy, rot, t: lt, happy: puff > .4 ? 1 : 0, eye: phase === 'open' ? 1.12 : 1,
      look, brow: annoyed ? 'angry' : phase === 'chew' ? 'up' : null, browK: .6, lid: phase === 'idle' ? blink(lt) : 0,
      mouth: annoyed ? 'frown' : phase === 'open' ? 'o' : phase === 'chomp' ? 'bite' : phase === 'chew' ? 'chew' : 'smile', mouthK: phase === 'open' ? .5 + .6 * pk : phase === 'chomp' ? .35 : 1,
      mouthY: phase === 'chew' ? .02 : 0, over: [cheekPuff(puff)], props: [toque] });
    // the mouth on screen (the ball is drawn about its contact point: rotate, scale, then up by r)
    const mxl = look[0] * .12 * R * sx, myl = -(R - .38 * R) * sy, mouthP = [cx + mxl * Math.cos(rot) - myl * Math.sin(rot), L.BY + mxl * Math.sin(rot) + myl * Math.cos(rot)];
    const cr = 122 * (1 - .07 * nb), rest = [cx - R * .98, 1580 + Math.sin(lt * 3) * 6], at = [mouthP[0] - cr * .68, mouthP[1] + 8];
    const ck = [lerp(rest[0], at[0], reach), lerp(rest[1], at[1], reach) - 60 * Math.sin(Math.PI * reach) * .4];
    cookie(c, ck[0], ck[1], cr, nb, lt);
    H(c, ck[0] - cr * .6, ck[1] + cr * .5, 60, .35 + .25 * reach);
    TB.forEach(tb => crumbs(c, at[0] + cr * .85, at[1] + 10, lt - tb));
    if (fly > 0) {
      const p = symPos(box, 'CA'), [x, y] = fly < 1 ? arcPt(p, leafHand, fly, 150) : leafHand, s = lerp(96, 150, ease.io(fly));
      trail(c, p, leafHand, fly, 150, '255,200,170');
      A.maple(c, x, y - 80, s, '#D52B1E', { detail: true, rot: Math.sin(lt * 3) * .15 + (1 - fly) * 3 }); ob(c, 'leaf', x, y - 80, s / 2);
      A.glint(c, x - s * .4, y - 80 - s * .55, s * .7, .4 + .4 * Math.max(0, Math.sin(lt * 4)));
      if (fly > .85) H(c, x, y + 20, 58, -.2);
    }
    if (inK > 0) {
      const bite = lt > b[3] - .02 ? (Math.sin((lt - b[3]) * 30) > 0 ? 'bite' : 'o') : 'o';
      russia(c, 1080 + 120 - inK * 290, 1300, 160, { rot: -.5, t: lt, look: [-1, -.2], mouth: lt > b[3] + .25 ? 'frown' : bite, brow: lt > b[3] + .25 ? 'worried' : 'angry', shadow: 0 });
    }
  };
  // fix3: a big golden chocolate-chip cookie (lumpy edge, a darker baked rim, a top highlight, chunky chips with their own
  // shine) with nb bites taken out of its right side (each bite = 3 overlapping tooth scallops, outlined)
  const BITES = [[-.32, 1.02], [.34, 1.0], [.02, .86]];   // [angle, distance in cookie radii]
  const biteCircles = (x, y, cr, i) => { const [a, dd] = BITES[i], bx = x + Math.cos(a) * cr * dd, by = y + Math.sin(a) * cr * dd, tx = -Math.sin(a), ty = Math.cos(a);
    return [[bx, by, cr * .3], [bx + tx * cr * .24 - Math.cos(a) * cr * .05, by + ty * cr * .24 - Math.sin(a) * cr * .05, cr * .2], [bx - tx * cr * .24 - Math.cos(a) * cr * .05, by - ty * cr * .24 - Math.sin(a) * cr * .05, cr * .2]]; };
  function cookie(c, x, y, cr, nb, lt) {
    const body = new Path2D(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = cr * (1 + .035 * Math.sin(a * 7 + 1) + .025 * Math.sin(a * 11)); body[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } body.closePath();
    const bites = []; for (let i = 0; i < nb; i++) bites.push(...biteCircles(x, y, cr, i));
    c.save();
    for (const [bx, by, br] of bites) { c.beginPath(); c.rect(x - cr * 3, y - cr * 3, cr * 6, cr * 6); c.arc(bx, by, br, 0, TAU, true); c.clip('evenodd'); }   // each bite cut away
    c.save(); c.shadowColor = 'rgba(40,15,0,.45)'; c.shadowOffsetY = cr * .08; c.shadowBlur = cr * .12; c.fillStyle = '#C98A3A'; c.fill(body); c.restore();
    const g = c.createRadialGradient(x - cr * .3, y - cr * .35, cr * .1, x, y, cr * 1.05); g.addColorStop(0, '#FFE1A0'); g.addColorStop(.55, '#F0B65A'); g.addColorStop(.85, '#D8913C'); g.addColorStop(1, '#A9672A');
    c.fillStyle = g; c.fill(body);
    c.save(); c.clip(body);
    c.fillStyle = 'rgba(160,95,35,.35)'; for (let i = 0; i < 14; i++) { const a = i * 2.4, d = cr * .75 * A.hash(i * 1.3); c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, cr * .035, 0, TAU); c.fill(); }   // baked pores
    for (const [u, v, s] of [[-.45, -.2, .15], [.1, .38, .17], [-.15, .52, .12], [.42, -.08, .14], [-.55, .28, .12], [.05, -.48, .15], [-.12, -.02, .13], [.38, .42, .11], [.6, -.45, .1]]) {   // chocolate chunks
      const cx2 = x + u * cr, cy2 = y + v * cr, s2 = s * cr; c.fillStyle = '#3D1E0A'; c.beginPath();
      for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + u * 3, rr = s2 * (.8 + .3 * A.hash(j + u * 10)); c[j ? 'lineTo' : 'moveTo'](cx2 + Math.cos(a) * rr, cy2 + Math.sin(a) * rr * .85); } c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,220,180,.55)'; c.beginPath(); c.ellipse(cx2 - s2 * .3, cy2 - s2 * .3, s2 * .28, s2 * .14, -.6, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(255,250,220,.55)'; c.beginPath(); c.ellipse(x - cr * .38, y - cr * .5, cr * .32, cr * .12, -.5, 0, TAU); c.fill();   // top highlight
    c.restore();
    c.lineWidth = cr * .065; c.strokeStyle = INK; c.stroke(body);
    c.restore();
    // the bite edges: the scallops outlined (inside the cookie only), with a darker crumb-colour inner rim
    if (nb) { c.save(); c.clip(body); for (const [bx, by, br] of bites) { c.save(); for (const [ox, oy, orr] of bites) if (ox !== bx || oy !== by) { c.beginPath(); c.rect(x - cr * 3, y - cr * 3, cr * 6, cr * 6); c.arc(ox, oy, orr, 0, TAU, true); c.clip('evenodd'); }
      c.beginPath(); c.arc(bx, by, br + cr * .04, 0, TAU); c.strokeStyle = '#B5732E'; c.lineWidth = cr * .07; c.stroke(); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.strokeStyle = INK; c.lineWidth = cr * .055; c.stroke(); c.restore(); } c.restore(); }
  }
  // crumbs from a bite (dt = time since the chomp): 10 golden bits fly out and fall, 0.7 s
  function crumbs(c, x, y, dt) {
    if (dt < 0 || dt > .7) return; const a = 1 - dt / .7;
    for (let i = 0; i < 10; i++) { const vx = (A.hash(i * 3.7) - .3) * 520, vy = -260 - 300 * A.hash(i * 1.9), px = x + vx * dt, py = y + vy * dt + 1500 * dt * dt, s = 7 + 7 * A.hash(i * 5.1);
      c.save(); c.globalAlpha = a; c.translate(px, py); c.rotate(i + dt * 9); c.fillStyle = i % 3 ? '#E6A955' : '#4A2410'; c.strokeStyle = INK; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-s, -s * .4); c.lineTo(s * .3, -s); c.lineTo(s, s * .2); c.lineTo(-s * .2, s * .8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  }
  // a puffed-out cheek while chewing (ball-local, drawn over the face): the right cheek bulges past the outline + a blush
  const cheekPuff = p => (c, r) => {
    if (p <= 0) return;
    c.save(); const a = .42, bx = Math.cos(a) * r * .93, by = Math.sin(a) * r * .93, rr = r * .2 * p;
    c.fillStyle = '#D52B1E'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    c.save(); c.beginPath(); c.rect(-3 * r, -3 * r, 6 * r, 6 * r); c.arc(0, 0, r * .955, 0, TAU, true); c.clip('evenodd');   // only outside the body (covers the outline under the bump)
    c.beginPath(); c.arc(bx, by, rr, 0, TAU); c.fill(); c.stroke(); c.restore();   // the bulge over the outline (Canada's red side band)
    c.fillStyle = `rgba(255,110,130,${.5 * p})`; c.beginPath(); c.ellipse(r * .52, r * .25, r * .14 * (.7 + .3 * p), r * .09, 0, 0, TAU); c.fill();
    c.strokeStyle = `rgba(30,20,40,${.7 * p})`; c.lineWidth = .03 * r; c.beginPath(); c.arc(r * .5, r * .3, r * .16, -.5, 1.1); c.stroke();   // the round cheek line
    c.restore();
  };
  const toque = (c, r) => {   // Canada: a red winter toque with a white band and pompom
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = INK;
    c.fillStyle = '#D52B1E'; c.beginPath(); c.moveTo(-.8 * r, -.62 * r); c.bezierCurveTo(-.78 * r, -1.35 * r, .78 * r, -1.35 * r, .8 * r, -.62 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-.88 * r, -.6 * r); c.bezierCurveTo(-.88 * r, -.86 * r, .88 * r, -.86 * r, .88 * r, -.6 * r); c.bezierCurveTo(.6 * r, -.48 * r, -.6 * r, -.48 * r, -.88 * r, -.6 * r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -1.2 * r, .17 * r, 0, TAU); c.fill(); c.stroke(); c.restore();
  };
  // 4) LEBANON — the cedar grows into a big real tree, Lebanon sips juice in its shade; Russia saws it down; Lebanon goes pale
  DRAW[3] = (c, S, lt, b, t) => {
    const fly = seg(lt, b[1] - .1, b[1] + .75), grow = ease.io(seg(lt, b[1] + .6, b[3])), fall = ease.i(seg(lt, b[3], b[3] + .32));   // done before the silence (pause)
    const quiet = seg(t, 9.92, 10.04);   // the music falls silent (10.0–10.2 s) before the drop: Lebanon freezes in horror — a pause
    const box = header(c, S, { id: 'LB', t: lt, flagO: { hide: cl(fly * 1.5) }, elec: elecK(lt, b[1]), cap: ['(CEDAR)', '🌲'], capK: seg(lt, b[1], b[1] + .25) });
    burst(c, ...symPos(box, 'LB'), lt, b[1], false);
    const tb = [610, 1745], sawing = lt > b[2] + .1 && lt < b[3];
    if (fly > 0) {
      const p = symPos(box, 'LB'), [x, y] = fly < 1 ? arcPt(p, tb, fly, 120) : tb, h = lerp(lerp(110, 300, ease.io(fly)), 1020, grow);
      trail(c, p, tb, fly, 120, '210,255,190'); ob(c, 'cedar', x, y - h * .5, h * .5);
      c.save(); c.translate(x, y); c.rotate(fall * 1.45 + (fly < 1 ? (1 - fly) * .6 : 0));
      A.cedarTree(c, 0, 0, h, { sway: Math.sin(lt * 1.6) * .25 + (sawing ? Math.sin(lt * 34) * .3 : 0) }); c.restore();
      if (grow > 0 && grow < 1) A.glint(c, x, y - h * .9, 90, Math.sin(Math.PI * grow), '220,255,200');
      if (fall > 0 && fall < 1) { c.fillStyle = '#E8C48A'; for (let i = 0; i < 12; i++) { const k = A.hash(i); c.beginPath(); c.arc(tb[0] - 30 + k * 80, tb[1] - 60 - fall * 160 * k, 7, 0, TAU); c.fill(); } }
    }
    const br = breathe(lt), fear = ease.o(seg(lt, b[3] + .03, b[3] + .3)), sq = squash(lt, b[1] + .6, .05);
    const shade = grow * (1 - fall);
    // fix3: the cocktail. The hand holds the glass at the mouth, the bendy straw IN the mouth: two long sips (eyes shut in
    // bliss, cheeks sucked in, the juice level drops, juice runs up the straw), between them the glass comes down a little
    // and Lebanon goes "ahh" (happy squint, big smile). From the fall (beat 3) — as before: pale, the glass drops.
    const SIPS = [[.06, b[1] + .2], [b[2] - .08, b[3] - .1]];
    const sipK = SIPS.map(([a, z]) => seg(lt, a, z)), sipping = !fear && sipK.some(k => k > 0 && k < 1);
    const ahh = !fear && !sipping && lt > SIPS[0][1] ? Math.min(1, (lt - SIPS[0][1]) / .12) : 0;
    const level = 1 - .42 * ease.io(sipK[0]) - .4 * ease.io(sipK[1]);   // juice level 1 → .18
    const atMouth = fear ? 0 : Math.max(...SIPS.map(([a, z]) => ease.io(seg(lt, a - .12, a)) * (1 - ease.io(seg(lt, z, z + .14)))));
    const suck = sipping ? .75 + .25 * Math.sin(lt * 14) : 0;
    const LR = 300, lrot = fear ? 0 : Math.sin(lt * 2) * .03, lsx = br.sx + sq - .02 * suck, lsy = br.sy - sq + .015 * suck;
    const llook = fear ? [.6, -.5] : sipping ? [.25, .2] : lt > b[2] ? [.5, -.2] : [.3, .1];
    A.ball(c, { x: 320, y: L.BY, r: LR, id: 'LB', sx: lsx, sy: lsy, t: lt, rot: lrot,
      look: llook, lid: fear ? 0 : sipping ? 1 : ahh ? 0 : blink(lt), happy: ahh > .5 && !sipping ? 1 : 0, eye: fear ? 1.2 : 1, pupil: fear ? .25 : .42, brow: fear ? 'up' : sipping ? 'up' : null, browK: .5,
      mouth: fear ? 'o' : sipping ? 'o' : 'smile', mouthK: fear ? .6 : sipping ? .12 : 1, fear, pale: fear * .8, jit: fear ? jit(lt, 4 * (1 - .85 * quiet)) : [0, 0],
      over: [(cc, r) => { if (shade > 0) { cc.save(); cc.beginPath(); cc.arc(0, 0, r, 0, TAU); cc.clip(); cc.fillStyle = `rgba(10,40,20,${.28 * shade})`; cc.fillRect(-r, -r, 2 * r, 2 * r); cc.restore(); } },
        (cc, r) => { if (suck <= 0) return; cc.save(); cc.strokeStyle = INK; cc.lineWidth = .032 * r; cc.lineCap = 'round';   // sucked-in cheeks: ")  (" dimples
          for (const s of [-1, 1]) { cc.beginPath(); cc.arc(s * (.34 + .05 * suck) * r + llook[0] * .12 * r, .4 * r, .12 * r, s > 0 ? Math.PI * .7 : -Math.PI * .3, s > 0 ? Math.PI * 1.3 : Math.PI * .3); cc.stroke(); } cc.restore(); }] });
    const mxl = llook[0] * .12 * LR * lsx, myl = -.62 * LR * lsy, lm = [320 + mxl * Math.cos(lrot) - myl * Math.sin(lrot), L.BY + mxl * Math.sin(lrot) + myl * Math.cos(lrot)];
    // the glass: held to the right of the mouth (lowered a little between the sips); drops when scared
    const GS = 1.28, gx = lm[0] + 172 * GS + (1 - atMouth) * 40 + fear * 60, gy = lm[1] + 82 * GS + (1 - atMouth) * 60 + fear * 260, gr = fear * .9;
    c.save(); c.translate(gx, gy); c.scale(GS, GS);
    cocktail(c, 0, 0, gr, level, sipping ? Math.max(...sipK.map(k => k > 0 && k < 1 ? Math.min(1, k * 5) : 0)) : 0, lt); c.restore();
    if (fear < .3) { H(c, gx - 60 * GS, gy + 30 * GS, 64, .25); }
    if (ahh > 0 && ahh < 1 || (lt > SIPS[0][1] && lt < SIPS[0][1] + .45 && !fear)) { const q = seg(lt, SIPS[0][1], SIPS[0][1] + .45); for (let i = 0; i < 3; i++) A.glint(c, lm[0] - 60 + i * 60, lm[1] - 40 - q * 120 - i * 25, 40, Math.sin(Math.PI * q) * .8, '255,250,210'); }
    // Russia with a saw, from the right edge: the saw is held at Russia's side and cuts the trunk
    const inK = ease.o(seg(lt, b[2] - .05, b[2] + .3)) * (1 - ease.io(seg(lt, b[3] + .06, b[3] + .34)));
    if (inK > 0) {
      const rr = 150, rx = 1080 + 160 - inK * 320, rcy = 1700 - rr, saw = sawing ? Math.sin(lt * 26) * 38 : 0;
      russia(c, rx, 1700, rr, { rot: -.3, t: lt, look: [-1, -.1], mouth: 'grin', brow: 'angry', shadow: 0, jit: sawing ? jit(lt, 2) : [0, 0] });
      const hx = rx - rr * 1.02 + saw, hy = rcy + 10;
      c.save(); c.translate(hx, hy); c.rotate(-.06);
      const bl = c.createLinearGradient(0, -24, 0, 26); bl.addColorStop(0, '#F2F6FA'); bl.addColorStop(1, '#8D9AAA');
      c.fillStyle = bl; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-290, -16); c.lineTo(-30, -24); c.lineTo(-30, 22); c.lineTo(-290, 14); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); for (let i = 0; i < 16; i++) { const x = -290 + i * 16.2; c.lineTo(x, 14); c.lineTo(x + 8, 28); } c.lineTo(-30, 22); c.fillStyle = '#9AA6B4'; c.fill(); c.lineWidth = 3; c.stroke();
      const hg = c.createLinearGradient(0, -38, 0, 34); hg.addColorStop(0, '#C0703A'); hg.addColorStop(1, '#6A3414'); c.fillStyle = hg; c.lineWidth = 5; A.rrect(c, -40, -38, 74, 70, 18); c.fill(); c.stroke();
      c.fillStyle = 'rgba(0,0,0,.6)'; A.rrect(c, -22, -20, 38, 32, 10); c.fill(); c.restore();
      H(c, hx, hy + 2, 50, -1.5);
      if (sawing) for (let i = 0; i < 5; i++) { const k = (lt * 3 + i / 5) % 1; c.fillStyle = `rgba(232,196,138,${1 - k})`; c.beginPath(); c.arc(tb[0] + 40 + k * 90, tb[1] - 60 + k * 70 - Math.sin(k * 3) * 40, 6, 0, TAU); c.fill(); }
    }
  };
  // fix3: a pretty cocktail glass (local: centre (x, y), 190 tall, rotation rot): tapered glass with rim and shine, a sunrise
  // juice (orange → grenadine) at `level`, ice cubes and bubbles, an orange wheel on the rim, a paper umbrella, a striped
  // bendy straw whose tip is at (-172, -82) = Lebanon's mouth when held up; `flow` 0..1 = juice running up the straw.
  function cocktail(c, x, y, rot, level, flow, lt) {
    const T = -95, Bt = 95, wt = 62, wb = 44, side = yy => lerp(wt, wb, (yy - T) / (Bt - T));
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round';
    const glass = new Path2D(); glass.moveTo(-wt, T); glass.lineTo(wt, T); glass.lineTo(wb, Bt - 8); glass.quadraticCurveTo(wb, Bt, wb - 10, Bt); glass.lineTo(-wb + 10, Bt); glass.quadraticCurveTo(-wb, Bt, -wb, Bt - 8); glass.closePath();
    c.fillStyle = 'rgba(215,242,255,.38)'; c.fill(glass);
    c.save(); c.clip(glass);
    const jt = Bt - 8 - (Bt - T - 26) * level;   // juice top
    const jg = c.createLinearGradient(0, jt, 0, Bt); jg.addColorStop(0, '#FFCB52'); jg.addColorStop(.55, '#FF8A1E'); jg.addColorStop(1, '#E0304A');
    c.fillStyle = jg; c.fillRect(-wt, jt, 2 * wt, Bt - jt + 4);
    c.fillStyle = 'rgba(255,240,190,.75)'; c.fillRect(-wt, jt, 2 * wt, 5);   // the meniscus
    if (flow > 0) for (let i = 0; i < 6; i++) { const q = (lt * 1.4 + i / 6) % 1; c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-25 + 50 * A.hash(i * 2.1), lerp(Bt - 10, jt + 8, q), 3 + 2 * A.hash(i), 0, TAU); c.fill(); }
    for (const [u, s, a] of [[-26, 30, .3], [16, 28, -.25], [-2, 24, .9]]) {   // ice cubes floating at the top of the juice
      const iy = Math.min(Bt - 30, jt + 4) + Math.sin(lt * 3 + u) * 3; c.save(); c.translate(u, iy); c.rotate(a + Math.sin(lt * 2 + u) * .08);
      c.fillStyle = 'rgba(235,250,255,.72)'; A.rrect(c, -s / 2, -s / 2, s, s, 7); c.fill(); c.strokeStyle = 'rgba(120,170,200,.9)'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-s * .3, -s * .32, s * .25, s * .1); c.restore();
    }
    c.restore();
    // straw: inside the glass, up, a bend, over to the mouth (red/white stripes)
    const SP3 = [[8, Bt - 22], [8, T - 46], [-14, T - 64], [-172, -82 - 0]];
    const strawPath = () => { c.beginPath(); c.moveTo(...SP3[0]); c.lineTo(...SP3[1]); c.quadraticCurveTo(8, T - 64, ...SP3[2]); c.lineTo(...SP3[3]); };
    strawPath(); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); strawPath(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 11; c.stroke();
    c.setLineDash([12, 12]); c.lineDashOffset = 0; strawPath(); c.strokeStyle = '#E8344E'; c.lineWidth = 11; c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
    if (flow > 0) {   // juice running up the straw
      const len = 175 + 30 + 160, Lf = len * flow; c.setLineDash([Lf, 2000]); strawPath(); c.strokeStyle = 'rgba(255,140,30,.85)'; c.lineWidth = 7; c.stroke(); c.setLineDash([]);
    }
    // glass front: outline, rim, shine, drops
    c.lineWidth = 5; c.strokeStyle = INK; c.stroke(glass);
    c.fillStyle = 'rgba(230,248,255,.6)'; c.beginPath(); c.ellipse(0, T, wt, 9, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(-wt + 12, T + 14); c.lineTo(-wt + 24, T + 14); c.lineTo(-wb + 18, Bt - 18); c.lineTo(-wb + 8, Bt - 18); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(wt - 22, T + 20, 6, 70);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (const [u, v] of [[30, 10], [-14, 52], [24, 64], [-30, -20]]) { c.beginPath(); c.ellipse(u, v, 3, 4.5, 0, 0, TAU); c.fill(); }
    // the orange wheel on the rim (right)
    c.save(); c.translate(wt - 6, T - 4); c.rotate(.25 + Math.sin(lt * 2) * .03);
    c.fillStyle = '#FF9A1A'; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#FFE7A8'; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill();
    c.fillStyle = '#FFB43A'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 26, i * TAU / 8 + .08, (i + 1) * TAU / 8 - .08); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-12, -14, 9, 4, -.6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-4, 26, 8, 14);   // the cut that sits it on the rim
    c.restore();
    // the paper umbrella (from the left of the rim, leaning right, above the straw bend)
    c.save(); c.translate(-34, T + 10); c.rotate(.26 + Math.sin(lt * 2.4) * .04);
    c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -150); c.stroke(); c.strokeStyle = '#F2E3C0'; c.lineWidth = 3.5; c.stroke();
    c.translate(0, -150); const cw = 78;
    c.beginPath(); c.moveTo(-cw, 18); c.quadraticCurveTo(-cw * .9, -40, 0, -46); c.quadraticCurveTo(cw * .9, -40, cw, 18); for (let i = 3; i >= -3; i--) c.quadraticCurveTo((i + .5) * cw / 3, 8, i * cw / 3, 18 - (i === -3 ? 0 : 0)); c.closePath();
    c.save(); c.clip(); for (let i = -3; i < 3; i++) { c.fillStyle = i % 2 ? '#FF4F8B' : '#FFD23F'; c.beginPath(); c.moveTo(0, -46); c.lineTo(i * cw / 3 - 4, 30); c.lineTo((i + 1) * cw / 3 + 4, 30); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-cw * .35, -22, cw * .25, 8, -.4, 0, TAU); c.fill(); c.restore();
    c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -48, 6, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    c.restore();
    c.restore();
  }
  // 5) SAUDI ARABIA (the drop) — the sabre leaves the flag, splits into two big crossed sabres (flash at the crossing);
  // they sway and clang on the beats; Russia sees them and hides
  // music_user2: 3 beats — the sabre leaves at 0.3 (right after the drop flash, when the zoom starts; flight 0.9 s), splits
  // 1.05 → b2, locks with a flash + clang on b2 (Russia, peeking since b1+.25, hides), sways to the end
  DRAW[4] = (c, S, lt, b, t) => {
    const L0 = .3, fly = seg(lt, L0, L0 + .9), split = ease.io(seg(lt, L0 + .75, b[2])), rise = ease.o(seg(lt, 0, .4)), bLk = b[2];
    const box = header(c, S, { id: 'SA', t: lt, flagO: { hide: cl(fly * 1.5) }, elec: elecK(lt, L0), cap: ['(SWORD)', '⚔️'], capK: seg(lt, L0, L0 + .25) });
    burst(c, ...symPos(box, 'SA'), lt, L0, true);
    const R = L.DBR, cx = 540, by = L.DBY + (1 - rise) * 700, br = breathe(lt), sq = squash(lt, b[1], .08) + squash(lt, bLk, .06);
    const sway = .08 * Math.sin((lt - bLk) / SP * Math.PI) * (lt > bLk ? 1 : 0);
    const angry = lt > b[1] - .1, ccy = by - R;
    A.ball(c, { x: cx, y: by, r: R, id: 'SA', sx: br.sx + sq, sy: br.sy - sq, t: lt, look: lt > bLk - .4 ? [-.8, 0] : [0, -.3], brow: angry ? 'angry' : null, lid: angry ? .3 : blink(lt), mouth: angry ? 'grin' : 'smile', props: [ghutra] });
    if (fly > 0) {
      const p = symPos(box, 'SA'), q = [cx, ccy - R * .2];
      if (split <= 0) trail(c, p, q, fly, -60, '255,190,120');
      const [x, y] = arcPt(p, q, fly, -60), Lb = lerp(210, 600, ease.io(fly));
      // final pose: hilts at the ball's sides, the blades cross above the head; the left sabre is the mirror of the right one
      const H1 = [cx + R * 1.18, ccy + R * .55], X = [cx, ccy - R * 1.75], aim = Math.atan2(X[1] - H1[1], X[0] - H1[0]);
      for (const s of (split > 0 ? [1, -1] : [1])) {
        const hx = lerp(x, cx + s * (H1[0] - cx), split), hy = lerp(y, H1[1], split), ang = lerp(-Math.PI / 2 + (1 - fly) * 2.6, aim, split) + sway * (split > .9 ? 1 : 0);
        ob(c, s > 0 ? 'sabre' : 'sabre2', hx, hy, Lb / 2);
        c.save(); c.translate(hx, hy); if (s < 0) c.scale(-1, 1); c.rotate(ang);
        A.saber(c, Lb, { glint: lt > bLk ? cl((lt - bLk) / .5) : 0 });
        c.restore();
        if (split > .9) { const gx = hx - s * Math.cos(aim) * Lb * .1, gy = hy - Math.sin(aim) * Lb * .1; H(c, gx, gy, 54, s * .5); }
      }
      // the flash where the blades cross (when they lock, and a clang on every beat after)
      const fl = decay(lt, bLk, .45);   // the lock: on the last beat, when Russia sees it and hides
      if (fl > 0) { A.glint(c, X[0], X[1] + 10, 260 * fl + 60, fl, '255,245,200'); ring(c, X[0], X[1] + 10, lt, bLk, .35, 40, 240, '255,230,160', 14); }
    }
    const peek = ease.o(seg(lt, b[1] + .25, b[1] + .5)) * (1 - ease.i(seg(lt, bLk, bLk + .22)));   // a shorter peek
    if (peek > 0) russia(c, -130 + peek * 230, 1400, 140, { rot: .45, t: lt, look: [1, -.3], eye: lt > bLk - .25 ? 1.25 : 1, pupil: lt > bLk - .25 ? .22 : .42, mouth: lt > bLk - .25 ? 'o' : 'lick', brow: 'up', jit: lt > bLk - .25 ? jit(lt, 4) : [0, 0] });
  };
  const ghutra = (c, r) => {   // Saudi: white headcloth with a black agal
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.fillStyle = '#FAFAFA';
    c.beginPath(); c.moveTo(-1.02 * r, -.2 * r); c.bezierCurveTo(-1.05 * r, -1.25 * r, 1.05 * r, -1.25 * r, 1.02 * r, -.2 * r); c.lineTo(1.12 * r, .45 * r); c.lineTo(.9 * r, .3 * r); c.bezierCurveTo(.9 * r, -.85 * r, -.9 * r, -.85 * r, -.9 * r, .3 * r); c.lineTo(-1.12 * r, .45 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(200,40,50,.5)'; c.lineWidth = .02 * r; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * .2 * r, -.95 * r); c.lineTo(i * .25 * r, -.7 * r); c.stroke(); }
    c.strokeStyle = '#151515'; c.lineWidth = .11 * r; c.beginPath(); c.ellipse(0, -.78 * r, .82 * r, .2 * r, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.restore();
  };
  // 6) MOZAMBIQUE — the AK flies into its hands; Russia licks its lips at it; Mozambique aims; Russia vanishes in a puff
  DRAW[5] = (c, S, lt, b, t) => {
    // music_user2: 3 beats — the AK leaves at 0.25 (flight 0.9 s), Russia leans in on b1, the aim b2−.3…b2, the shot glint on b2,
    // the puff b2+.1, Mozambique laughs to the end
    const L0 = .25, bS = b[2], bR = b[1] - .05, fly = seg(lt, L0, L0 + .9), aim = ease.io(seg(lt, bS - .3, bS - .02)), poof = seg(lt, bS + .1, bS + .5), spin = ease.io(seg(lt, bS + .2, bS + .65));
    const box = header(c, S, { id: 'MZ', t: lt, flagO: { hide: cl(fly * 1.5) }, elec: elecK(lt, L0), cap: ['(AK-47)', '💥'], capK: seg(lt, L0, L0 + .25) });
    burst(c, ...symPos(box, 'MZ'), lt, L0, true);
    const R = L.DBR, cx = 430, br = breathe(lt), sq = squash(lt, L0 + .6, .07) + squash(lt, bS + .1, .06), ccy = L.DBY - R;
    A.ball(c, { x: cx, y: L.DBY, r: R, id: 'MZ', fx: .25, sx: br.sx + sq, sy: br.sy - sq, t: lt, rot: lt > bS + .1 ? Math.sin(lt * 9) * .04 : 0,
      look: lt > bR + .15 && lt < bS + .3 ? [.8, -.1] : [.2, -.4], lid: .25, brow: lt > bR + .15 ? 'angry' : null, mouth: lt > bS + .2 ? 'laugh' : lt > bS - .3 ? 'smirk' : 'grin', mouthK: .8 + .2 * Math.sin(lt * 14), mid: [mask] });
    if (fly > 0) {
      const p = symPos(box, 'MZ'), q = [cx - 70, ccy + R * .72];
      trail(c, p, q, fly, 80, '255,170,90');
      const [x, y] = fly < 1 ? arcPt(p, q, fly, 80) : q, Lg = lerp(100, 470, ease.io(fly));
      const rot = fly < 1 ? (1 - ease.io(fly)) * 3.5 - .12 : lerp(-.12, -.2, aim) - .1 * Math.sin(Math.PI * spin);   // after the puff: a smug lift of the muzzle
      c.save(); c.translate(x, y); c.rotate(rot); A.ak(c, Lg); c.restore(); ob(c, 'ak', x, y, Lg / 2);
      if (fly >= 1) { const k = Lg / 100, cr = Math.cos(rot), sr = Math.sin(rot), P = (u, v) => [x + (u * cr - v * sr) * k, y + (u * sr + v * cr) * k];
        H(c, ...P(4, 12), 54, rot); H(c, ...P(40, 3), 50, rot);
        A.glint(c, ...P(60, -3), 70, .5 + .4 * Math.sin(lt * 5)); }
      if (fly >= 1 && lt > bS && lt < bS + .12) { const k = Lg / 100, P = [x + 88 * k * Math.cos(rot), y + 88 * k * Math.sin(rot)]; A.glint(c, P[0], P[1], 90, 1 - (lt - bS) / .12, '255,220,120'); }
    }
    const inK = ease.o(seg(lt, bR, bR + .3)), scared = lt > bS - .3;
    if (inK > 0 && poof < .4) russia(c, 1200 - inK * 387, 1330, 140, { rot: -.45, t: lt, look: [-1, .1], mouth: scared ? 'o' : 'lick', brow: 'up', eye: scared ? 1.25 : 1, pupil: scared ? .22 : .42, jit: scared ? jit(lt, 5) : [0, 0], pale: scared ? .4 : 0 });
    if (poof > 0 && poof < 1) ART.puffs(c, 760, 1220, 190, poof);
  };
  const mask = (c, r) => { c.save(); c.fillStyle = '#111'; c.beginPath(); c.moveTo(-r, -.38 * r); c.quadraticCurveTo(0, -.46 * r, r, -.38 * r); c.lineTo(r, .08 * r); c.quadraticCurveTo(0, 0, -r, .08 * r); c.closePath(); c.fill(); c.restore(); };
  // the Druk's flight in Bhutan (fix5): out of the flag, a loop down the left, across and up to the right side of the ball, then
  // around the ball clockwise into a ring (¾ turn), the head resting on the crown
  const DRUK = [[0, 0], [250, 700], [400, 1010], [800, 830], [0, 0], [0, 0]];
  const catmull = (P, u) => { const n = P.length - 1, f = cl(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
    const q = j => .5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * k + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * k * k + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * k * k * k); return [q(0), q(1)]; };
  // draw a dragon heading along a direction (it faces -x; flipped so the belly stays down)
  const dragonAlong = (c, x, y, dx, dy, len, o) => { const a = Math.atan2(dy, dx); c.save(); c.translate(x, y); c.rotate(a + Math.PI); if (Math.cos(a) > 0) c.scale(1, -1); A.dragon(c, len, o); c.restore(); };
  // ---- the snake dragon: a polyline in the direction of travel, the head at arc length A, the body trailing behind it ----
  const polyline = pts => { const Ls = [0]; for (let i = 1; i < pts.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, Ls, len: Ls[Ls.length - 1] }; };
  const atArc = (pl, a) => {   // point + unit tangent at arc length a (before the start: straight on backwards)
    const P = pl.pts, n = P.length;
    if (a <= 0) { const d = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) || 1, tx = (P[1][0] - P[0][0]) / d, ty = (P[1][1] - P[0][1]) / d; return [P[0][0] + tx * a, P[0][1] + ty * a, tx, ty]; }
    if (a >= pl.len) { const d = Math.hypot(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]) || 1; return [P[n - 1][0], P[n - 1][1], (P[n - 1][0] - P[n - 2][0]) / d, (P[n - 1][1] - P[n - 2][1]) / d]; }
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pl.Ls[m] <= a) lo = m; else hi = m; }
    const k = (a - pl.Ls[lo]) / (pl.Ls[hi] - pl.Ls[lo] || 1), d = pl.Ls[hi] - pl.Ls[lo] || 1;
    return [lerp(P[lo][0], P[hi][0], k), lerp(P[lo][1], P[hi][1], k), (P[hi][0] - P[lo][0]) / d, (P[hi][1] - P[lo][1]) / d];
  };
  const snakePts = (pl, A, BL, t, wig) => Array.from({ length: 57 }, (_, i) => { const s = i / 56, [x, y, tx, ty] = atArc(pl, A - s * BL), w = wig * Math.sin(TAU * 1.1 * s + 1.3 + t * 3.2) * (.2 + .8 * s); return [x - ty * w, y + tx * w]; });
  // a ¾ ring around a ball (clockwise: from the right side, under, up the left, ends on the crown)
  const ringPts = (cx, cy, Rc, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const th = i / n * Math.PI * 1.5; return [cx + Math.cos(th) * Rc, cy + Math.sin(th) * Rc]; });
  const drawSnake = (c, P, U, t, o = {}) => { const flip = P[0][0] - P[2][0] > 0;   // head moving right → the belly flips to stay down / towards the ball
    A.dragon(c, U, { pts: P, unit: U, t, flipBelly: flip, glow: 'rgba(255,230,150,.8)', ...o }); };
  // 7) BHUTAN (fix5: 3 beats, NO transformation) — the Druk flies out of the flag (1.1 s), loops and coils proudly around Bhutan
  // in a ring, its head on Bhutan's crown; Bhutan shows off (nose up, smug); Russia sneaks up behind at the end
  DRAW[6] = (c, S, lt, b, t) => {
    const d = S.t1 - S.t0, o0 = .25, T1 = 1.35, out = seg(lt, o0, T1), proud = ease.o(seg(lt, T1 - .2, T1 + .2));
    const box = header(c, S, { id: 'BT', t: lt, flagO: { hide: cl(seg(lt, o0, o0 + .3) * 1.5), t: lt }, elec: elecK(lt, o0, .45), cap: ['(DRAGON)', '🐉'], capK: seg(lt, o0, o0 + .25) });
    burst(c, ...symPos(box, 'BT'), lt, o0, true, 1.2);
    const R = L.DBR, cx = 540, br = breathe(lt), sq = squash(lt, T1, .1), ccy = L.DBY - R;
    const sneak = ease.io(seg(lt, b[2] + .05, d));
    if (sneak > 0) russia(c, cx + 145 + sneak * 40, L.DBY - 2 * R + 230 - sneak * 60, 110, { rot: .3, t: lt, look: [-.6, .5], mouth: 'smirk', brow: 'angry', lid: .45 });
    // a warm gold aura when the ring closes
    if (proud > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx, ccy, R * .6, cx, ccy, R * 2); g.addColorStop(0, `rgba(255,215,120,${.35 * proud})`); g.addColorStop(1, 'rgba(255,160,40,0)'); c.fillStyle = g; c.fillRect(cx - R * 2, ccy - R * 2, R * 4, R * 4); c.restore(); }
    A.ball(c, { x: cx, y: L.DBY, r: R, id: 'BT', sx: br.sx + sq, sy: br.sy - sq, t: lt, rot: -.13 * proud + .02 * Math.sin(lt * 3),
      look: proud > .3 ? [.35, -.55] : out > .55 ? [.6, .2] : out > 0 ? [-.4, -.6] : [-.2, -.5], lid: proud > .3 ? .45 : 0,
      eye: out > 0 && proud < .3 ? 1.12 : 1, brow: proud > .3 ? 'up' : out > 0 ? 'up' : null, browK: proud > .3 ? .6 : 1, mouth: proud > .3 ? 'smirk' : out > 0 ? 'o' : 'smile', mouthK: proud > .3 ? 1.3 : .8 });
    if (out > 0) {
      const Rc = R * 1.0, ring = ringPts(cx, ccy, Rc), P = DRUK.slice(); P[0] = symPos(box, 'BT'); P[4] = [cx + Rc, ccy - 110]; P[5] = ring[0];
      const fl = Array.from({ length: 70 }, (_, i) => catmull(P, i / 69)), pl = polyline(fl.concat(ring.slice(1)));
      const U = lerp(150, 560, ease.io(seg(lt, o0, 1.1))), A0 = lerp(150 * 1.6, pl.len, ease.io(out));   // starts with the small dragon just out of the flag (a burst), ends on the crown
      const settle = Math.sin(lt * 2.2) * 6 * proud;   // the head breathes on the crown
      const SP6 = snakePts(pl, A0 + settle, U * 1.6, lt * 1.3, U * .035 * (1 - .7 * proud));
      drawSnake(c, SP6, U, lt * 1.3, { jewel: proud < .5 }); ob(c, 'drukBT', SP6[0][0], SP6[0][1], U * .25);
      if (proud > 0) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + lt * 1.5, q = (lt * 1.3 + i / 6) % 1; A.glint(c, cx + Math.cos(a) * R * 1.25, ccy + Math.sin(a) * R * 1.15 - q * 40, 46, proud * Math.sin(Math.PI * q), '255,235,160'); }
    }
  };  // 8) RUSSIA (finale) — the Druk flies out of Bhutan to Russia (growing, 0.8 s), dives in: Russia-dragon with gold glowing
  // wings, gold horns, a fire storm, the dragon now on ITS flag, a roar. LOOP (last beat): the horns and wings crack off,
  // the dragon bursts out and flies back to Bhutan (who leaves left), Russia is plain again, looks up at its flag in
  // disappointment and reaches up for it — camera, size, header and backdrop (red → blue) land exactly on frame 0.
  const FR0 = s => [540 + s * (165 + 22 * Math.sin(s)), 672];   // frame 0: where the digging hands are
  // a fire jet spat from the mouth corner M to side s: a quadratic curve out sideways and curling up (length 1.75 R);
  // the head shoots out in 0.18 s, the tail burns off after 0.2 s; layered red/orange/yellow blobs + a glow + sparks
  function fireJet(c, M, s, k, lt, R) {
    const Lj = R * 1.75, C = [M[0] + s * Lj * .62, M[1] - Lj * .08], E = [M[0] + s * Lj * .78, M[1] - Lj * 1.3];
    const P = u => [(1 - u) * (1 - u) * M[0] + 2 * u * (1 - u) * C[0] + u * u * E[0], (1 - u) * (1 - u) * M[1] + 2 * u * (1 - u) * C[1] + u * u * E[1]];
    const uh = ease.o(seg(k, 0, .4)), ut = ease.i(seg(k, .45, 1)); if (uh - ut < .01) return;
    const hp = P(uh);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(hp[0], hp[1], 10, hp[0], hp[1], R * 1.1);
    g.addColorStop(0, `rgba(255,200,80,${.6 * (1 - ut)})`); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.fillRect(hp[0] - R * 1.1, hp[1] - R * 1.1, R * 2.2, R * 2.2); c.restore();
    for (const [col, sc] of [['#D8200A', 1], ['#FF7A12', .74], ['#FFD23A', .5], ['#FFF6C8', .26]]) {
      c.fillStyle = col;
      for (let u = ut; u <= uh; u += .02) {
        const [x, y] = P(u), fl = 1 + .2 * Math.sin(lt * 47 + u * 23) , w = R * (.07 + .32 * u) * fl * sc * (u - ut < .08 ? (u - ut) / .08 * .7 + .3 : 1);
        c.beginPath(); c.arc(x + Math.sin(lt * 31 + u * 17) * R * .02, y, w, 0, TAU); c.fill();
      }
    }
    for (let i = 0; i < 7; i++) { const u = cl(uh - .05 - i * .07 * A.hash(i + 3)); if (u < ut) continue; const [x, y] = P(u), a = Math.sin(lt * 19 + i * 2.1);
      A.glint(c, x + s * R * .25 * A.hash(i), y - R * (.2 + .3 * A.hash(i * 2.3)) - (lt * 300 % 60), R * .22, .5 + .4 * a, '255,230,140'); }
  }
  DRAW[7] = (c, S, lt, b, t) => {
    // fix5: 6 beats (see finT). Bhutan (front left, smug) still wears the Druk as a ring; Russia's left hand snatches it by the
    // head (0→.18), the Druk unwinds and flies over Russia, growing (→.82), dives in, FLASH: the transformation .89→1.69 (fast
    // growth, 3 rings, a burst). Wings beat on every beat from b2, fire jets b2+.2 (left) / b3−.04 (right), smirk; Bhutan in shock.
    // b4: the horns tremble; b4+.12 they crack off = the loop (0.9 s): the dragon flies back to Bhutan, camera/size/header → frame 0, red → blue.
    const F = finT(b), d = S.t1 - S.t0, tf0 = F.tf0, bL = F.bL;
    const fly = seg(lt, F.reachE, F.flyE), dive = seg(lt, F.flyE, tf0), tfRaw = ease.o(seg(lt, tf0, tf0 + .8));
    const trem = lt > F.trem && lt < bL;
    const cracked = lt >= bL, brk = seg(lt, bL, d), off = ease.io(seg(lt, F.geo0, d)), raise = ease.io(seg(lt, F.geo0 + .08, d));
    const tf = cracked ? 0 : tfRaw, fk = tfRaw, fireA = 1 - ease.io(seg(lt, bL, d - .04));   // the fire fades out (alpha), it does not shrink into sparks
    const onFlag = ease.o(seg(lt, b[2] - .1, b[2] + .3)) * (1 - ease.io(seg(lt, bL, d - .04)));
    const roar = false;
    const SPIT = F.spit, SPD = .36;   // [start, side]; the rest = the smirk
    const spitK = SPIT.map(([t0]) => seg(lt, t0, t0 + SPD)), spitOn = spitK.findIndex(k => k > 0 && k < 1);
    const smirk = !cracked && lt > SPIT[0][0] && spitOn < 0;
    const beatW = cracked ? 0 : seg(lt, b[2] - .1, b[2] + .25), ph = (lt / SP) % 1;   // the finale's beats are SP apart from lt 0
    const bob = beatW * (.5 + .5 * Math.cos(TAU * ph));   // 1 on the beat (wings fully down, body up), 0 between
    // header: lands on the frame-0 flag (bigger, lower), tugged and electric in the last 0.15 s like frame 0
    const h0 = HL(0), fy = lerp(L.FY, h0.fy, off), fh = lerp(L.FH, h0.fh, off), tug = seg(lt, d - .15, d);
    const elecT = lt > tf0 && lt < tf0 + .8 ? cl((lt - tf0) / .12) * (1 - cl((lt - (tf0 + .55)) / .2)) : 0;
    c.save(); c.translate(540, fy - fh / 2); c.scale(1, 1 + 10 * tug / fh); c.translate(-540, -(fy - fh / 2));
    header(c, S, { id: 'RU', t: lt, fy, fh, flagO: { dragon: onFlag, t: lt }, elec: Math.max(elecT, .6 * tug), cap: ['(STOLEN)', '😈'], capK: seg(lt, tf0 + .1, tf0 + .35) * (1 - seg(lt, bL, bL + .2)) });
    c.restore();
    // Russia grows back to the frame-0 size and place (r 216 → 330, contact 1440 → 1540)
    const R = lerp(L.DBR, 330, off), cx = 540, contact = lerp(L.DBY, 1540, off), ccy = contact - R, brA = breathe(lt), brB = breathe(lt - d), br = { sx: lerp(brA.sx, brB.sx, off), sy: lerp(brA.sy, brB.sy, off) };   // the breathing lands in phase with frame 0
    // the Druk: a snake on one path — the ring around Bhutan (r 104), out of the crown up over Russia, then the dive into it
    let DG = null;
    if (dive < 1) {
      const bcy0 = L.DBY + 40 - 100, rg = ringPts(300, bcy0, 104), crown = rg[rg.length - 1], P1 = [560, L.DBY - 2 * L.DBR - 230], end = [cx, L.DBY - L.DBR];
      const arc = Array.from({ length: 40 }, (_, i) => arcPt(crown, P1, (i + 1) / 40, 240)), dv = Array.from({ length: 8 }, (_, i) => [lerp(P1[0], end[0], (i + 1) / 8), lerp(P1[1], end[1], (i + 1) / 8)]);
      const pl = polyline(rg.concat(arc, dv)), Lr = pl.Ls[rg.length - 1], La = pl.Ls[rg.length - 1 + arc.length];
      const Ah = dive > 0 ? lerp(La, pl.len, ease.i(dive)) : lerp(Lr, La, ease.io(fly)) + (fly <= 0 ? 4 * Math.sin(lt * 4) : 0);
      const U = lerp(259, 470, ease.io(fly)) * (1 - .85 * ease.i(dive));
      DG = { P: snakePts(pl, Ah, U * 1.6, lt * 1.3, U * .035), U };
    }
    const reachUp = .07 * raise, sq = squash(lt, tf0, .16) + squash(lt, SPIT[0][0], .07) + squash(lt, SPIT[1][0], .07) + squash(lt, bL, .1);
    const air = R * .07 * bob;   // the wing beat lifts the body on every beat
    if (fk > 0 && fireA > 0) {
      c.save(); c.globalAlpha = fireA; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx, ccy, R * .5, cx, ccy, R * 2.6); g.addColorStop(0, `rgba(255,190,60,${.55 * fk})`); g.addColorStop(1, 'rgba(255,90,0,0)'); c.fillStyle = g; c.fillRect(cx - R * 2.6, ccy - R * 2.6, R * 5.2, R * 5.2); c.restore();
      c.save(); c.globalAlpha = fireA; A.fire(c, cx, contact + 10, R * 1.3, fk * (roar ? 1.6 : 1.35), lt, { n: 20, spread: 1.15 }); c.restore();
    }
    // wings: a slow idle wave → from b2 a full beat per music beat (fully down on the beat), a shiver while roaring
    const flap = lerp(Math.sin(lt * 7) * .07, .2 * Math.cos(TAU * ph) - .04, beatW) + (roar ? .05 * Math.sin(lt * 30) : 0);
    const sp = spitOn >= 0 ? SPIT[spitOn][1] : 0, spk = spitOn >= 0 ? spitK[spitOn] : 0, lean = sp * .14 * Math.sin(Math.PI * spk);   // leans into the spit
    const WING = A.wings(1, '#FFD84A', '#FF5A00', flap, { glow: 'rgba(255,200,60,.95)', span: .9, bone: '#7A2E00' }), HORN = A.horns(1, '#FFF0A0', '#D86A00');
    // the crack: each wing / horn half flies off its side, spinning and falling, then fades
    const piece = (fn, s, dx, dy, ang) => {
      const u = ease.o(brk), a = 1 - seg(brk, .3, .8); if (a <= 0) return;   // gone well before the loop lands on frame 0
      c.save(); c.globalAlpha = a; c.translate(cx, ccy); c.beginPath(); c.rect(s > 0 ? 0 : -3000, -3000, 3000, 6000); c.clip();
      c.translate(s * dx * u, -dy * u + 700 * brk * brk); c.rotate(s * ang * brk); fn(c, R); c.restore();
    };
    if (cracked) for (const s of [-1, 1]) piece(WING, s, 330, 160, 1.1);
    const look = trem ? [0, -1] : !cracked ? (fly < 1 ? [-.6 + .6 * ease.io(fly), -.3 - .4 * fly] : spitOn >= 0 ? [sp * .45, -.75] : smirk ? [-.75, .15] : roar ? [0, .1] : [-.3, -.1])
      : brk < .35 ? [-.7, -.2] : [0, -1];
    const late = lt > d - .1;   // the last moment: the face turns from disappointed to determined (frame 0: digging, angry grin)
    const mouthK = (cracked && brk < .35) || trem ? 'o' : cracked ? (late ? 'grin' : 'frown') : roar || spitOn >= 0 ? 'roar' : smirk ? 'smirk' : 'grin';
    const rot = cracked ? -.06 * Math.sin(Math.PI * cl(brk * 1.6)) : lean + (smirk ? .05 * Math.sin(lt * 5) : 0);
    A.ball(c, { x: cx, y: contact, r: R, id: 'RU', sx: br.sx + sq - reachUp * .6, sy: br.sy - sq + reachUp, t: lt - d * off, look, air,   // t → frame 0's own (the idle sway lands in phase)
      lid: smirk ? .42 : !cracked && tf > .4 ? .3 : 0, eye: cracked && brk < .35 ? 1.15 : 1, pupil: cracked && brk < .35 ? .26 : .42,
      brow: !cracked || late ? 'angry' : brk < .35 ? 'up' : 'worried', browK: 1, redEye: tf > .55 ? 1 : 0, mouth: mouthK, mouthK: smirk ? 1.4 : 1,
      jit: roar || spitOn >= 0 ? jit(lt, 3) : trem ? jit(lt, 5) : cracked && brk < .2 ? jit(lt, 5) : [0, 0], rot,
      under: [A.wings(tf, '#FFD84A', '#FF5A00', flap, { glow: 'rgba(255,200,60,.95)', span: .9, bone: '#7A2E00' })], props: [ART.ushanka(), A.horns(tf, '#FFF0A0', '#D86A00')] });
    // the fire jets: out of the mouth sideways, curling up (never across the eyes), growing, then the tail burns off
    SPIT.forEach(([t0, s], i) => {
      const k = spitK[i]; if (k <= 0 || k >= 1) return;
      const th = s * .14 * Math.sin(Math.PI * k), mxl = s * .45 * .12 * R + s * .16 * R, Y0 = -.62 * R;   // mouth corner on the jet side
      const M = [cx + mxl * Math.cos(th) - Y0 * Math.sin(th), contact - air + mxl * Math.sin(th) + Y0 * Math.cos(th)];
      fireJet(c, M, s, k, lt, R);
    });
    if (fk > 0 && fireA > 0) { c.save(); c.globalAlpha = .8 * fireA; A.fire(c, cx, contact + 24, R * 1.0, fk * .8, lt + 3, { n: 10, spread: 1.1 }); c.restore(); }
    ring(c, cx, ccy, lt, tf0, .55, R * .8, R * 3.2, '255,230,120', 34);   // the one transformation of the video: the biggest
    ring(c, cx, ccy, lt, tf0 + .12, .5, R * .6, R * 2.6, '255,140,40', 24);
    ring(c, cx, ccy, lt, tf0 + .26, .5, R * .5, R * 2.1, '255,70,20', 18);
    burst(c, cx, ccy - R * .3, lt, tf0, true, 2.2);
    if (trem) for (const p of [[-.42, -1.55], [.42, -1.55], [-1.2, -.7], [1.2, -.7]]) A.glint(c, cx + p[0] * R, ccy - air + p[1] * R * .62, 70, .5 + .5 * Math.sin(lt * 60 + p[0]), '255,250,210');   // the horns crackle
    ring(c, cx, ccy, lt, SPIT[0][0], .45, R * .9, R * 2.6, '255,200,80', 24);
    if (cracked) {   // horn halves fly off + gold shards + glints = the crack
      for (const s of [-1, 1]) piece(HORN, s, 260, 260, 2.2);
      const u = ease.o(brk), a = 1 - seg(brk, 0, .8);
      if (a > 0) for (let i = 0; i < 12; i++) {
        const an = i / 12 * TAU + .4 * Math.sin(i * 2.3), dd = 60 + 360 * u, x = cx + Math.cos(an) * dd, y = ccy - 120 + Math.sin(an) * dd * .8 + 300 * brk * brk, sz = 22 * (1 - brk * .7);
        c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(i + brk * 6); c.fillStyle = i % 2 ? '#FFD84A' : '#FFF0A0'; c.strokeStyle = INK; c.lineWidth = 4;
        c.beginPath(); c.moveTo(0, -sz); c.lineTo(sz * .7, sz * .5); c.lineTo(-sz * .6, sz * .7); c.closePath(); c.fill(); c.stroke(); c.restore();
      }
      if (brk < .3) for (const p of [[-.5, -1.6], [.5, -1.6], [-1.1, -1.1], [1.1, -1.1]]) A.glint(c, cx + p[0] * R, ccy + p[1] * R * .6, 110, 1 - brk / .3, '255,240,170');
    }
    // Bhutan, plain and lost (front left) → from b2 in SHOCK at Russia-dragon (huge eyes, open mouth, pale, shaking, leans
    // back, flinches at every fire jet); on the loop it gets its dragon back, smiles and leaves to the left
    // Bhutan (front left): still smug with its ring-Druk (nose up, smirk) → snatched: SHOCK (huge eyes, o-mouth, pale, sweat, !!)
    const bx = lerp(300, -260, ease.io(seg(lt, F.geo0, d))), bh = cracked && brk > .3, smug = lt < F.reachE + .04, shock = !cracked && lt > .22;
    const flinch = squash(lt, SPIT[0][0], .1) + squash(lt, SPIT[1][0], .1) + squash(lt, tf0, .1), shK = ease.o(seg(lt, .22, .45));
    A.ball(c, { x: bx - 18 * shK, y: L.DBY + 40, r: 100, id: 'BT', t: lt, sx: 1 + flinch, sy: 1 - flinch + .04 * shK * Math.sin(lt * 9),
      look: bh ? [.8, -.3] : smug ? [.35, -.55] : shock ? [.9, -.55] : [.6, -.8], lid: smug ? .45 : 0, brow: 'up', browK: smug ? .6 : 1,
      mouth: bh ? 'smile' : smug ? 'smirk' : 'o', mouthK: smug ? 1.3 : shock ? .7 + .3 * Math.sin(lt * 11) : .5,
      eye: smug ? 1 : shock ? 1.3 : 1.15, pupil: shock ? .2 : .42, pale: shock ? .45 * shK : 0, jit: bh || smug ? [0, 0] : jit(lt, shock ? 3 : 1.5), rot: smug ? -.13 + .02 * Math.sin(lt * 3) : shock ? -.12 * shK : .08 });
    if (shock) for (const [dx, dy, ph2] of [[-95, -150, 0], [92, -170, 1.7]]) {   // sweat drops flying off
      const q = (lt * 1.6 + ph2 * .3) % 1, x = bx - 18 * shK + dx * (1 + q * .4), y = L.DBY + dy + q * 60;
      c.save(); c.globalAlpha = shK * (1 - q); c.fillStyle = '#9ED8FF'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 16); c.quadraticCurveTo(x + 11, y + 2, x, y + 8); c.quadraticCurveTo(x - 11, y + 2, x, y - 16); c.fill(); c.stroke(); c.restore();
    }
    if (lt > .34 && !cracked) { const q = seg(lt, .34, .56); txt(c, '!!', 212,L.DBY - 220 - 12 * Math.sin(lt * 4) + (shock ? jit(lt, 3)[1] : 0), { size: 90 * ease.back(q), stroke: 14 }); }
    // the dragon: out of Bhutan → over Russia, growing from Bhutan-size to full (0.8 s, easeInOut), then the dive
    if (DG) { drawSnake(c, DG.P, DG.U, lt * 1.3, { jewel: lt < F.reachE }); ob(c, 'druk', DG.P[0][0], DG.P[0][1], DG.U * .25); }   // coiled on Bhutan → snatched, unwinds, flies, dives in
    if (lt > F.reachE && lt < F.reachE + .3) A.glint(c, 300, L.DBY - 160, 90, 1 - (lt - F.reachE) / .3, '255,235,160');   // the snatch
    // the loop: the dragon bursts out of Russia and flies back to Bhutan, off the left edge
    if (cracked) {
      const k = ease.io(seg(lt, bL, d)), P0 = [cx - 60, contact - 2 * R - 40], P1 = [bx - 120, L.DBY - 160];   // bursts out of the top, over the hat, not across the face
      const [x, y] = arcPt(P0, P1, k, 260), [x1, y1] = arcPt(P0, P1, Math.min(1, k + .03), 260), [xm, ym] = arcPt(P0, P1, Math.max(0, k - .03), 260);
      dragonAlong(c, x, y, x1 - xm || -1, y1 - ym, lerp(200, 470, ease.o(cl(k * 2))), { t: lt * 1.6, glow: 'rgba(255,230,150,.8)' }); ob(c, 'dragonBack', x, y, lerp(200, 470, ease.o(cl(k * 2))) * .25);
    }
    // Russia's own hands (white mitts at the sides, mid height): beckon the dragon in, fists for the roar,
    // on the loop they rise from the sides up to the frame-0 digging spots under the flag
    const bcy = ccy - R * reachUp - air, beck = ease.io(seg(lt, 0, .25)) * (1 - ease.io(seg(lt, b[1] + .25, b[1] + .5)));
    // the snatch: the left hand reaches to Bhutan's crown (0→.18), grips the Druk's head and pulls it up (→.34), lets go
    const grab = ease.io(seg(lt, 0, F.reachE)) * (1 - ease.io(seg(lt, .34, .56))), gH = DG ? DG.P[0] : [300, L.DBY - 160];
    for (const s of [-1, 1]) {
      const side = [cx + s * R * 1.12, bcy + R * .05], wig = Math.sin(lt * 14 + s) * .25 * beck;
      let hx = side[0] + s * R * .22 * beck, hy = side[1] - R * .3 * beck;
      if (s < 0) { hx = lerp(side[0] - R * .1, gH[0] + 6, grab); hy = lerp(side[1] - R * .2, gH[1] - 8, grab); }   // the snatching hand
      if (roar || spitOn >= 0) { const j = jit(lt + s, 3); hx += j[0]; hy += j[1] - R * .08; }
      if (sp && s === -sp) { const u = Math.sin(Math.PI * spk); hx += s * R * .12 * u; hy -= R * .55 * u; }   // the other fist pumps up (clear of the jet)
      const up = FR0(s); hx = lerp(hx, up[0], ease.i(raise)); hy = lerp(hy, up[1], ease.o(raise));   // up the outside first, then in under the flag — never across the hat
      ruArm(c, cx, bcy, R, s, hx, hy, 1);
      H(c, hx, hy, lerp(50, 76, off), lerp(s * .3 + wig, -s * .4, raise), beck < .5 && !(cracked && !raise));
    }
  };

  // ---- the whole frame ----
  function draw(c, t, ks = 1) {
    const S = sceneAt(t), lt = t - S.t0, b = S.beats.map(x => x - S.t0), cam = CAM = camera(S, lt), off = S.k === 7 ? ease.io(seg(lt, finT(b).bL, S.t1 - S.t0)) : 0;
    if (window.TL) TL.cam(cam.s);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // backdrop (screen space)
    if (!S.dark) { const night = S.k === 1 ? ease.io(seg(lt, b[1] + .05, b[2] + .35)) : 0; A.sky(c, t, night); }
    else { A.darkRed(c, t); A.embers(c, t, 70); if (off > 0) { c.save(); c.globalAlpha = off; A.sky(c, 0, 0); c.restore(); } }   // the loop: red → blue, smooth
    const [shx, shy] = shakeXY(t, cam.sh);
    c.setTransform(ks * cam.s, 0, 0, ks * cam.s, ks * (L.FX * (1 - cam.s) + cam.ox + shx), ks * (L.FYc * (1 - cam.s) + cam.oy + shy));
    DRAW[S.k](c, S, lt, b, t);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (S.dark && off < 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * (1 - off); A.embers(c, t + 40, 18); c.restore(); }
    // flashes: the drop (white + blur feel), the transformations
    const fl = Math.max(S.k === 4 ? decay(lt, 0, .2) : 0, S.k === 7 ? decay(lt, finT(b).tf0, .4) : 0);
    if (fl > 0) { c.fillStyle = `rgba(255,255,255,${fl})`; c.fillRect(0, 0, 1080, 1920); }
    // quiet before the drop: a soft darkening
    if (S.k === 3) { const q = seg(t, 9.6, 9.95); if (q > 0) { c.fillStyle = `rgba(20,10,30,${.3 * q})`; c.fillRect(0, 0, 1080, 1920); } }
    // vignette
    const g = c.createRadialGradient(540, 980, 520, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, S.dark ? `rgba(10,${Math.round(30 * off)},${Math.round(5 + 75 * off)},${(.55 - .27 * off).toFixed(3)})` : 'rgba(10,30,80,.28)');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  }

  // ---- the plan for the checks: scenes, beats, the timed events, the header box on screen ----
  // [scene, what, beat index, offset, duration, follow?, kind] — kind: 'launch' (≥0.6 s), 'tf' (transformation ≥0.8 s), 'dragon' (on view ≥0.8 s)
  // music_user2: durations from the scene-local beats (bt(k, i) = absolute beat i of scene k, i = NB → the scene end)
  const bd = (k, i, j) => +(bt(k, j) - bt(k, i)).toFixed(3), FN = finT(SC[7].beats.map(x => x - SC[7].t0)), f3 = x => +x.toFixed(3);
  const EVENTS = [
    [0, 'from frame 0: digs in its flag with both arms (flag jerks, electricity)', 0, -.035, f3(bt(0, 1))], [0, 'yank: arms back to the sides', 1, 0, .3],
    [0, 'palm opens: a dust speck + caption', 1, .35, .25, 1], [0, 'shock', 2, 0, .6], [0, 'offended, tear', 3, 0, .55],
    [1, 'moon/star + stars fly out, growing', 1, 0, .9, 0, 'launch'], [1, 'sky turns to night', 1, .05, .87], [1, 'Russia jumps for a star', 2, .15, .6], [1, 'star zips away', 3, 0, .5],
    [2, 'bite 1: cookie up to the mouth, chomp + crumbs, chew (puffed cheek, happy squint)', 0, .06, .79, 1], [2, 'bite 2', 1, .12, .79, 1], [2, 'bite 3', 2, -.02, .79, 1],
    [2, 'maple leaf flies to the hand, growing', 1, 0, .9, 0, 'launch'], [2, 'Russia leans in to bite', 2, -.05, .4], [2, 'Canada yanks the leaf', 3, 0, .4],
    [3, 'sip 1 through the straw (eyes shut, cheeks in, level 1 → .58)', 0, .06, f3(bd(3, 0, 1) + .14), 1], [3, '"ahh" (happy squint, smile)', 1, .2, f3(bd(3, 1, 2) - .28), 1],
    [3, 'sip 2 (level → .18) while Russia saws', 2, -.08, f3(bd(3, 2, 3) - .02)],
    [3, 'cedar flies out, growing', 1, -.1, .85, 0, 'launch'], [3, 'cedar grows into a big tree (from the launch, done before the fall)', 1, -.1, f3(bd(3, 1, 3) + .1), 1, 'tf'], [3, 'Russia saws', 2, -.05, .55], [3, 'tree falls + Lebanon pales, Russia runs off (all done before the silence)', 3, 0, .34],
    [3, 'PAUSE in the silence before the drop: Lebanon frozen in horror, the screen darkens', 3, f3(9.92 - bt(3, 3)), f3(10.252 - 9.92), 1],
    [4, 'DROP on beat 16: flash + dark red', 0, 0, .2], [4, 'sabre flies out, growing (right after the drop flash)', 0, .3, .9, 1, 'launch'], [4, 'splits into two big crossed sabres', 0, 1.05, f3(bd(4, 0, 2) - 1.05), 1],
    [4, 'menacing face', 1, -.1, .6], [4, 'Russia peeks (short)', 1, .25, f3(bd(4, 1, 2) - .03), 1], [4, 'lock flash + clang, sabres sway, Russia hides', 2, 0, .45],
    [5, 'AK flies into the hands, growing', 0, .25, .9, 1, 'launch'], [5, 'Russia leans in, licks its lips', 1, -.05, .3], [5, 'aims at Russia', 2, -.3, .28, 1], [5, 'shot: muzzle glint', 2, 0, .12],
    [5, 'Russia vanishes in a puff, Mozambique laughs', 2, .1, .4, 1],
    // fix5: Bhutan 3 beats, no transformation; the finale 6 beats with the only transformation of the video
    [6, 'Druk bursts out of the flag, loops down and round, growing, and coils into a ring around Bhutan (on view)', 0, .25, 1.1, 1, 'dragon'],
    [6, 'the ring closes (punch), head on the crown; Bhutan proud: nose up, smug smirk, gold aura', 2, f3(1.35 - bd(6, 0, 2)), f3(bd(6, 0, 3) - 1.35), 1],
    [6, 'Russia sneaks up behind', 2, .05, f3(bd(6, 2, 3) - .05)],
    [7, 'Russia snatches the Druk by the head + it unwinds off Bhutan and flies over Russia, growing', 0, 0, FN.flyE, 0, 'launch'],
    [7, 'Bhutan in shock (eyes, o-mouth, pale, sweat, !!)', 0, .22, f3(FN.bL - .22), 1], [7, 'the Druk dives into Russia + FLASH', 0, FN.flyE, f3(FN.tf0 - FN.flyE), 1],
    [7, 'Russia-dragon transformation (horns, gold wings, fire storm; 3 rings + burst)', 1, f3(FN.tf0 - bd(7, 0, 1)), .8, 1, 'tf'], [7, 'dragon appears on the RU flag', 2, -.1, .4],
    [7, 'SHOWCASE: wings beat on every beat (body bobs up)', 2, -.1, f3(bd(7, 2, 4) + .1)],
    [7, 'spits fire up-left (leans in, other fist pumps)', 2, .2, .36, 1], [7, 'spits fire up-right', 3, -.04, .36], [7, 'smug smirk', 3, .32, f3(bd(7, 3, 4) - .32), 1],
    [7, 'horns tremble and crackle (Russia looks up, o-mouth)', 4, 0, .12],
    [7, 'LOOP: horns+wings crack off, the dragon flies back to Bhutan, Russia plain looks up, arms to the flag; camera/size/header → frame 0, red → blue', 4, .12, f3(bd(7, 4, 6) - .12), 1],
  ];  function plan() {
    return {
      beats: B, end: END,
      scenes: SC.map(S => ({ k: S.k, name: S.name, dark: S.dark, t0: S.t0, t1: S.t1, dur: +(S.t1 - S.t0).toFixed(3), beats: S.beats })),
      events: EVENTS.map(([k, what, bi, off, d, follow, kind]) => { const S = SC[k], t = S.beats[bi] + off; return { scene: k, what, t: +t.toFixed(3), onBeat: bi, offset: off, dur: +d.toFixed(3), end: +(t + d).toFixed(3), follow: !!follow, kind: kind || '' }; }),
    };
  }
  // the header (title + flag) box on screen at time t (for the frame check)
  function headerBox(t) {
    const S = sceneAt(t), lt = t - S.t0, cam = { ...camera(S, lt), oy: 0 }, hl = HL(S.k);   // the header is never lifted
    const hw = S.k === 1 ? 470 : 330;   // half width of the title/flag block
    const [x0, y0] = toScreen(cam, 540 - hw, L.TY - 55), [x1, y1] = toScreen(cam, 540 + hw, hl.fy + hl.fh / 2 + 6);
    const [, fy] = toScreen(cam, 540, hl.fy);
    return { scene: S.k, lt, s: cam.s, x0, y0, x1, y1, flagCentreY: fy, capB: toScreen(cam, 540, CAPB)[1], vis: VIS[S.k] || 0 };
  }
  // the static part of timeline.json (d2/timeline.js → tools/stoplist_check.mjs): cuts = scene starts; actions = the launches /
  // transformations / dragons (EVENTS kind); effects = the camera moves of camera() (slides, punches, the ×1.45 zoom, shakes) + flashes
  function tlMeta() {
    const p = plan(), eff = [], E = (a, d, name) => eff.push({ start: +a.toFixed(3), end: +(a + d).toFixed(3), name });
    for (const S of SC) {
      const b = S.beats, d = S.t1 - S.t0;
      if (!S.dark) { if (S.k > 0) E(S.t0, .15, 'въезд сцены'); if (S.k < 3) E(S.t1 - .13, .13, 'уезд сцены'); E(b[1], .12, 'толчок'); if (S.k === 0) E(b[2], .12, 'толчок');
        if (S.k === 3) E(b[3], .3, 'толчок + тряска'); continue; }
      E(S.t0 + HOLD, .25, 'наезд ×1.45'); E(b[1], .12, 'толчок');
      if (S.k === 4) { E(S.t0, .35, 'вспышка дропа + тряска'); E(b[2], .25, 'тряска'); }
      if (S.k === 5) E(b[2], .4, 'выстрел: толчки + тряска');
      if (S.k === 6) E(S.t0 + 1.35, .2, 'толчок кольца');
      if (S.k === 7) { const F = finT(b.map(x => x - S.t0)); E(S.t0 + F.tf0, .4, 'вспышка превращения + тряска'); for (const [s] of F.spit) E(S.t0 + s, .25, 'толчок плевка');
        E(S.t0 + F.bL, d - F.bL, 'петля: треск, камера к кадру 0'); }
    }
    return { end: END, cuts: SC.slice(1).map(S => S.t0), firstEvent: p.events.find(e => e.t > 0).t, title: { present: false, required: false },
      actions: p.events.filter(e => /launch|tf|dragon/.test(e.kind)).map(e => ({ start: e.t, end: e.end, name: e.what.slice(0, 40) })), effects: eff };
  }
  if (window.TL) TL.setMeta(tlMeta());
  return { draw, plan, tlMeta, headerBox, SC, B, END, L, camera, sceneAt };
})();
