// d2/fu_scenes.js — fusion_1 timeline: 8 scenes on the owner's track (REVENGE Super Slowed from 0:13.7, beat 0.4885 s,
// drop 9.49 s, end 19.26 s). FU.draw(c, t, ks) paints the frame at time t (ks = output width / 1080).
// fix1: grown-up faces (fu_face.js), a symbol morph on every result (fu_props1.js, ≥1.2 s, then ≥0.4 s whole), all 8 results
// dressed, a night background per country after the drop (fu_bg.js). window.FU_WORLD = draw only the world (no background, header,
// full-screen flashes) on a transparent canvas — for the header-overlap check.
window.FU = (() => {
  const A = FUA, F = FRA, P1 = FUP, P2 = FUQ, { ease, cl, seg, lerp, INK } = ART, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hash = F.hash;
  const B = .4885, DROP = 9.49, END = 19.26;
  // layout (1080×1920): header flags at y 150, names at 266 (header bottom ≈ 300); the result ball centred halfway between the
  // header bottom and the screen bottom, 63 % of the width; the pair balls 37 % each, inside x ≤ 950
  const HY = 150, HH = 118, NY = 266, CY = 1106, R = 340, GY = CY + R, PR = 205;
  const RIM = 'rgba(255,130,40,.6)';
  const SC = [
    { k: 0, A: 'IE', B: 'MX', C: 'IT', t0: 0, m: .73, f: .98, t1: 2.442 },
    { k: 1, A: 'PE', B: 'LB', C: 'CA', t0: 2.442, m: 3.17, f: 3.42, t1: 4.885 },
    { k: 2, A: 'ID', B: 'MC', C: 'PL', t0: 4.885, m: 5.61, f: 5.86, t1: 7.327 },
    { k: 3, A: 'LR', B: 'GR', C: 'US', t0: 7.327, m: 9.2, f: 9.4, t1: DROP, tense: true },
    { k: 4, C: 'US', t0: DROP, f: DROP, t1: 11.933, only: true },
    { k: 5, A: 'BE', B: 'AT', C: 'DE', t0: 11.933, m: 12.421, f: 12.91, t1: 14.375 },
    { k: 6, A: 'TR', B: 'AO', C: 'SU', t0: 14.375, m: 14.864, f: 15.352, t1: 16.818 },
    { k: 7, A: 'VN', B: 'KG', C: 'CN', t0: 16.818, m: 17.306, f: 17.794, t1: END },
  ];
  const BGID = { 4: 'US', 5: 'DE', 6: 'SU', 7: 'CN' };
  const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i].t0) return SC[i]; return SC[0]; };
  const EV = [DROP + B, DROP + 2 * B, DROP + 3 * B, DROP + 4 * B, 12.91, 12.91 + B, 12.91 + 2 * B, 15.352, 15.352 + B, 15.352 + 2 * B, 17.794, 17.794 + B, 17.794 + 2 * B];
  // the symbol morph on each result: starts 0.15 s before the flash peak, runs 1.2 s, then ≥0.41 s whole
  const morphK = (S, t) => S.k === 4 ? seg(t, 9.34, 10.54) : seg(t, S.f - .15, S.f + 1.05);

  // ---------- life ----------
  const breathe = (t, ph = 0) => 1 + .018 * sin(t * 3.3 + ph) + .006 * sin(t * 7.1 + ph * 2);
  const blink = (t, seed) => { const p = (t + hash(seed) * 3) % 2.6; return p < .12 ? sin(p / .12 * Math.PI) : 0; };
  const jit = (t, a) => [a * (hash(Math.floor(t * 15) * 1.7) - .5) * 2, a * (hash(Math.floor(t * 15) * 2.9 + 4) - .5) * 2];
  const wob = u => u < 0 ? 0 : Math.exp(-u * 6.5) * cos(u * 21);
  const qb = (a, b, c2, e) => (1 - e) * (1 - e) * a + 2 * e * (1 - e) * b + e * e * c2;
  // a hat drawn smaller and higher: anchor ay (in r), scale s, lifted by up (in r)
  const hatAt = (fn, ay, s, up) => (c, r, b) => { c.save(); c.translate(0, (ay - up) * r); c.scale(s, s); c.translate(0, -ay * r); fn(c, r, b); c.restore(); };
  // glove fingertips curling over the front rim of something held on the palm
  const tips = (c, x, y, s) => { c.save(); c.lineWidth = s * .035; c.strokeStyle = INK; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + (i - 1.5) * s * .2, y + Math.abs(i - 1.5) * s * .03, s * .1, s * .13, 0, 0, TAU); c.fillStyle = '#F4EEE3'; c.fill(); c.stroke(); } c.restore(); };
  // dust puffs (a landing / dusting off)
  const dust = (c, x, y, u, s = 1) => { if (u < 0 || u > .7) return; const k = u / .7; for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI * -1, d = 40 + 160 * ease.o(k) * (.6 + .4 * hash(i)); c.fillStyle = `rgba(235,225,210,${.7 * (1 - k)})`; c.beginPath(); c.arc(x + cos(a) * d * s, y + sin(a) * d * .35 - 30 * k, (22 + 40 * k) * (.7 + .3 * hash(i * 3)), 0, TAU); c.fill(); } };

  // ---------- camera ----------
  function camera(t) {
    const S = sceneAt(t); let s = 1, dx = 0, dy = 0;
    const shake = (u, amp, dur) => { if (u < 0 || u > dur) return; const k = 1 - u / dur, f = Math.floor(u * 60); dx += amp * k * (hash(f * 3.7 + amp) - .5) * 2; dy += amp * k * (hash(f * 5.3 + amp + 1) - .5) * 2; };
    if (t < DROP) {
      if (S.k <= 3) {
        if (S.k === 3 && t < S.f) s = 1 + .15 * ease.io(seg(t, S.t0, 9.38));
        else if (t < S.f) s = 1 + .06 * ease.io(seg(t, S.t0, S.f));
        else { const u = t - S.f; s = 1 + .03 * sin(Math.PI * cl(u / .7)) * (u < .7 ? 1 : 0) + .012 * seg(t, S.f + .7, S.t1); }
        if (S.tense && t > 9.2) shake(t - 9.2, 8, .3);
      }
    } else {
      const u = t - DROP;
      s = 1 + .08 * (u < .06 ? u / .06 : Math.exp(-(u - .06) * 9)); shake(u, 25, .3);
      for (const e of EV) { const v = t - e; if (v >= 0 && v < .6) { s += .05 * (v < .06 ? v / .06 : Math.exp(-(v - .06) * 10)); shake(v, 15, .25); } }
      if (S.k === 7) s += .06 * (1 - ease.io(seg(t, 18.28, 18.9))) * (t > S.f ? 1 : ease.o(seg(t, S.t0, S.f)));
    }
    return { s: Math.max(1, s), dx, dy };
  }

  // ---------- header ----------
  function fitTxt(c, s, x, y, size, maxW) {
    c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; const w = c.measureText(s).width; const k = Math.min(1, maxW / w);
    ART.txt(c, s, x, y, { size: size * k, stroke: Math.max(8, size * k * .22) });
  }
  function header(c, t) {
    const S = sceneAt(t); if (!S) return;
    const hc0 = S.only ? -1 : (S.k === 3 ? 9.2 : S.f - .25), hc1 = S.k === 3 ? 9.45 : S.f;
    const col = S.only ? 1 : ease.io(seg(t, hc0, hc1));
    if (col < 1) {
      const k = 1 - col, xa = lerp(540, 270, k), xb = lerp(540, 810, k), hh = HH * (.35 + .65 * k);
      c.save(); c.globalAlpha = cl(k * 1.6);
      A.badge(c, S.A, xa, HY, hh); A.badge(c, S.B, xb, HY, hh);
      ART.txt(c, '+', 540, HY, { size: 96 * k + 20, stroke: 18 });
      c.globalAlpha = cl(k * 3 - 2); if (k > .67) { fitTxt(c, A.NAME[S.A], xa, NY, 50, 440); fitTxt(c, A.NAME[S.B], xb, NY, 50, 440); }
      c.restore();
    }
    if (col > 0) {
      const k = S.only ? 1 : ease.back(seg(t, hc0 + .08, hc1 + .05)), hh = 138 * k;
      if (hh > 2) { const bx = A.badge(c, S.C, 540, HY + 6, hh); c.save(); c.translate(540, NY + 22); c.scale(k, k); fitTxt(c, A.NAME[S.C], 0, 0, 64, 700); c.restore();
        const tb = S.k === 3 || S.only ? DROP : S.f; A.bolts(c, 540, HY + 6, bx.w / 2 + 6, bx.h / 2 + 6, (t >= tb - .02 && t < tb + .4) ? 1 - seg(t, tb + .25, tb + .4) : 0, t); }
    }
  }

  // ---------- pairs (fix3): every pair fuses its own way, entry + fusion one continuous action from frame 0 of the scene ----------
  // the pair balls are ~38 % of the width (r 205) and stand 100 px lower than before (centre y PC); FUSE = the fusion-action window
  const PC = CY + 100, PG = PC + PR;
  // put a ball's CENTRE at (cx, cy) whatever its rotation / squash (the ball rotates about its base point)
  const atC = (b, cx, cy) => { const r = b.r, sy = b.sy || 1, rt = b.rot || 0; b.x = cx - r * sy * sin(rt); b.y = PG; b.air = PG - cy - r * sy * cos(rt); return b; };
  const pb = (id, side, ph, t, o = {}) => { const dark = t >= DROP;
    return Object.assign({ id, r: PR, t, sx: 1 / breathe(t, ph), sy: breathe(t, ph), rot: 0, look: [side, 0], lid: blink(t, ph * 7), mouth: dark ? 'smirkF' : 'smileF',
      brow: dark ? 'angry' : 'sly', browK: .6, squint: dark ? .3 : .12, rim: dark ? RIM : null, jit: [0, 0] }, o); };
  const sq = (b, ax, ay) => { b.sx *= ax; b.sy *= ay; return b; };
  function glowRing(c, x, y, k, t) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(255,255,255,${.5 * k})`; c.lineWidth = 10; c.beginPath(); c.ellipse(x, y, 380 - i * 30, 210 - i * 20, 0, t * 10 + i * 1.6, t * 10 + i * 1.6 + 1.8); c.stroke(); } c.restore(); }
  // a sweat drop sliding down the side of the head (ball-local), cycle 0.6 s
  const sweat = (t, s, ph) => (c2, r) => { const k = ((t + ph) % .6) / .6, x = s * (.62 + .1 * k) * r, y = (-.78 + .5 * k) * r, z = .085 * r;
    c2.save(); c2.globalAlpha = k > .85 ? (1 - k) / .15 : 1; c2.translate(x, y); c2.beginPath(); c2.moveTo(0, -z * 1.9); c2.quadraticCurveTo(z * 1.1, -z * .2, z, z * .35); c2.arc(0, z * .35, z, 0, Math.PI); c2.quadraticCurveTo(-z * 1.1, -z * .2, 0, -z * 1.9);
    c2.fillStyle = '#9BDCFF'; c2.fill(); c2.lineWidth = r * .022; c2.strokeStyle = INK; c2.stroke(); c2.fillStyle = 'rgba(255,255,255,.8)'; c2.beginPath(); c2.arc(-z * .35, z * .1, z * .28, 0, TAU); c2.fill(); c2.restore(); };
  const FUSE = { 0: [0, .98], 1: [2.592, 3.42], 2: [5.035, 5.86], 3: [7.327, 9.4], 5: [11.933, 12.91], 6: [14.375, 15.352], 7: [16.818, 17.794] };
  const PAIRS = {};
  // 1. Ireland + Mexico: fly in already spinning, grab hands and whirl in a dance (2 turns), fusing in the spin
  PAIRS[0] = (c, S, t) => {
    const p = cl((t - S.t0) / (S.f - S.t0)), d = p < .15 ? lerp(640, 290, ease.o(p / .15)) : lerp(290, 0, ease.i(seg(p, .3, 1))), th = 4 * Math.PI * Math.pow(p, 1.5);
    // fix4 faces: Ireland — a happy open smile (tongue, no teeth); Mexico — a confident squinting smirk, it leads; on the turn both laugh
    const laugh = p > .35;
    const one = (id, ang, ph, mx) => { const z = sin(ang), cx = 540 + d * cos(ang), k = 1 + .1 * z, side = cos(ang) > 0 ? -1 : 1;
      const b = pb(id, side, ph, t, { r: PR * k, rot: .2 * cos(ang) * cl(d / 200), mouth: laugh ? 'laughP' : mx ? 'smugP' : 'smileF', mouthK: laugh ? .9 + .15 * sin(t * 30) : 1, brow: mx ? 'sly' : 'up', squint: mx ? .45 : laugh ? .3 : .1, happy: laugh && p > .6 ? 1 : 0 });
      return { b: atC(b, cx, PC + 60 * z - 26 * Math.abs(sin(2 * th))), z, cx }; };   // the back one higher, so both stay readable
    const a = one(S.A, th + Math.PI, 0, false), b = one(S.B, th, 1.3, true), [bk, fr] = a.z < b.z ? [a, b] : [b, a];
    A.ball(c, bk.b);
    A.ball(c, fr.b);
    // joined hands raised over their heads, in front of both (visible through the whole spin)
    if (d > PR * .35) { const mx = (a.cx + b.cx) / 2, my = PC - 1.3 * PR; for (const e of [a, b]) { const s = Math.sign(mx - e.cx) || 1; FUF.glove(c, e.cx + s * PR * .55, PC - .75 * PR, mx - s * 14, my, PR * .3, 0, 'fist', { bend: -s * 20 }); } }
    glowRing(c, 540, PC, ease.io(seg(t, S.m, S.f - .03)), t);
  };
  // 2. Peru + Lebanon: Lebanon crouches, jumps high and plops onto Peru from above — both squash like dough into one lump
  PAIRS[1] = (c, S, t) => {
    const p = cl((t - S.t0) / (S.f - S.t0)), ink = ease.o(cl(p / .15)), cr = sin(Math.PI * seg(p, .15, .32)), jk = seg(p, .3, .72), q = ease.o(seg(p, .72, 1)), wob2 = .06 * sin(TAU * 3 * seg(p, .72, 1)) * q;
    const pe = pb(S.A, 1, 0, t, { look: [lerp(1, .2, jk), lerp(0, -1, ease.o(cl(jk * 2)))], wide: .5 * cl(jk * 2), brow: q > 0 ? 'up' : 'worried', mouth: q > 0 ? 'puffP' : 'o', mouthK: q > 0 ? q : 1, squint: q > 0 ? .6 * q : .1 });
    sq(pe, 1 + .45 * q + wob2, 1 - .45 * q - wob2);
    atC(pe, p < .15 ? lerp(-PR, 430, ink) : lerp(430, 540, ease.io(seg(p, .15, .72))), PG - PR * pe.sy);
    const peTop = PG - 2 * PR * pe.sy;
    const lb = pb(S.B, -1, 1.3, t, { look: [-1, jk > 0 ? .8 : 0], mouth: q > 0 ? 'puffP' : 'wheeP', mouthK: q > 0 ? q : jk > 0 ? 1 : .55, brow: 'up', wide: jk > 0 && q === 0 ? .4 : 0, squint: q > 0 ? .6 : 0, rot: -.5 * sin(Math.PI * jk) });
    sq(lb, (1 + .15 * cr) * (1 + .5 * q + wob2), (1 - .2 * cr + .12 * sin(Math.PI * jk)) * (1 - .5 * q - wob2));
    const x0 = lerp(1080 + PR, 860, ink), land = peTop - PR * lb.sy, e = ease.io(jk);
    const cx = jk > 0 ? lerp(860, 540, e) : x0, cy = jk > 0 ? qb(PG - PR * lb.sy, 430, land, jk) : (p < .72 ? PG - PR * lb.sy : land);
    atC(lb, q > 0 ? 540 : cx, q > 0 ? land : cy);
    A.ball(c, pe); A.ball(c, lb);
    glowRing(c, 540, PG - 2 * PR * pe.sy, ease.io(seg(t, S.m, S.f - .03)), t);
  };
  // 3. Indonesia + Monaco: look at each other like in a mirror, repeat each other's moves in sync (tilt, blink), do a somersault
  //    at the same moment and collide in the air
  PAIRS[2] = (c, S, t) => {
    const p = cl((t - S.t0) / (S.f - S.t0)), g0 = p < .15 ? lerp(640, 250, ease.o(p / .15)) : 250, fk = ease.io(seg(p, .55, 1));
    const tilt = .26 * sin(TAU * seg(p, .15, .52)), lidK = p > .4 && p < .47 ? 1 : 0, upLook = -.7 * sin(Math.PI * seg(p, .15, .4));
    const g = lerp(g0, PR * .95, ease.i(fk)), lift = 330 * sin(Math.PI / 2 * fk);
    for (const [id, s, ph] of [[S.A, 1, 0], [S.B, -1, 0]]) {
      const b = pb(id, s, ph, t, { rot: s * (tilt + TAU * fk), lid: lidK, look: [s, upLook], brow: 'up', browK: 1.2, wide: fk > 0 ? .7 : 0, mouth: fk > 0 ? 'gaspP' : 'hmP', squint: fk > 0 ? 0 : .12 });   // fix4: the SAME face on purpose (the joke)
      if (fk > .97) sq(b, .9, 1.06);
      A.ball(c, atC(b, 540 - s * g, PC - lift));
    }
    glowRing(c, 540, PC - lift, ease.io(seg(t, S.m, S.f - .03)), t);
  };
  // 5. Belgium + Austria: Belgium rolls in and lies on its side (bands horizontal), Austria jumps on top — squashed like a sandwich
  PAIRS[5] = (c, S, t) => {
    const p = cl((t - S.t0) / (S.f - S.t0)), rk = ease.o(cl(p / .3)), ink = ease.o(cl(p / .18)), cr = sin(Math.PI * seg(p, .2, .34)), jk = seg(p, .34, .68), q = ease.o(seg(p, .68, 1)), w2 = .05 * sin(TAU * 3 * seg(p, .68, 1)) * q;
    const bx0 = lerp(-PR, 440, rk), bx = lerp(bx0, 540, ease.io(seg(p, .6, 1)));
    const be = pb(S.A, 1, 0, t, { rot: Math.PI / 2 - (440 - bx0) / PR, mouth: 'flatP', mouthK: 1, wide: .4 * cl(jk * 2), brow: jk > .3 ? 'worried' : 'flat', look: [-.6, 0] });
    be.sx *= .9 * (1 - .4 * q - w2); be.sy *= 1 + .38 * q + w2;   // lying: the local x axis is the world vertical
    atC(be, bx, PG - PR * be.sx);
    const beTop = PG - 2 * PR * be.sx;
    const at = pb(S.B, -1, 1.3, t, { mouth: 'tongueP', mouthK: jk > 0 ? 1.2 : .8, brow: 'up', squint: .35, look: [-1, jk > 0 ? .8 : 0], rot: -.35 * sin(Math.PI * jk) });
    sq(at, (1 + .15 * cr) * (1 + .4 * q + w2), (1 - .2 * cr + .1 * sin(Math.PI * jk)) * (1 - .42 * q - w2));
    const land = beTop - PR * at.sy, e = ease.io(jk), stand = PG - PR * at.sy;
    const cx = jk > 0 ? lerp(870, bx, e) : lerp(1080 + PR, 870, ink), cy = p >= .68 ? land : jk > 0 ? qb(stand, 520, land, jk) : stand;
    atC(at, p >= .68 ? bx : cx, cy);
    A.ball(c, be); A.ball(c, at);
    glowRing(c, bx, beTop, ease.io(seg(t, S.m, S.f - .03)), t);
  };
  // 6. Turkey + Angola (fix4): Angola, greedy, licks its lips, grabs Turkey in a bear hug, opens its mouth WIDE; Turkey (dot eyes, a scared
  //    «o») is pushed into the mouth, then sinks INSIDE it (clipped by the mouth, the teeth over it), the mouth shuts, the cheeks puff,
  //    «gulp» — a lump goes down the body → flash
  PAIRS[6] = (c, S, t) => {
    const p = cl((t - S.t0) / (S.f - S.t0)), ink = ease.o(cl(p / .15)), gk = ease.back(seg(p, .15, .33)), pull = ease.io(seg(p, .28, .44));
    const open = ease.o(seg(p, .22, .38)) * (1 - ease.i(seg(p, .8, .86))), front = ease.io(seg(p, .36, .52)), sink = seg(p, .52, .8), lump = seg(p, .86, 1);
    const shut = p >= .86, cheek = ease.back(seg(p, .84, .92)), swell = 1 + .14 * seg(p, .5, .88);
    const ax = lerp(lerp(1080 + PR, 755, ink), 560, ease.io(seg(p, .45, 1)));
    let trIn = null;
    const ao = pb(S.B, -1, 1.3, t, { r: PR * swell, mouth: p < .22 ? 'lickP' : shut ? 'pressP' : 'gulpT', mouthK: p < .22 ? 1 : shut ? cheek : .5 + 1.9 * open, mouthY: 0,
      brow: 'angry', browK: .8, squint: shut ? .45 : .15, look: [-1, 0], wide: 0,
      over: [(c2, r, b) => {
        if (trIn) { const g = FUF.gulpGeom(r, b), E = new Path2D(); E.ellipse(g.x, g.y, g.w * .97, g.h * .97, 0, 0, TAU);   // Turkey inside the mouth
          c2.save(); c2.clip(E); const rr = g.h * lerp(1.15, .28, trIn), cy = g.y + g.h * .45 * trIn;
          A.ball(c2, { id: S.A, x: g.x, y: cy + rr, r: rr, t, shadow: 0, rot: .6 * trIn, sx: 1 - .25 * trIn, sy: 1 + .1 * trIn, wide: 1, dots: true, mouth: 'ohP', brow: 'worried', look: [0, -.6] });
          c2.fillStyle = `rgba(30,0,10,${.45 * trIn})`; c2.fill(E); c2.restore(); FUF.gulpTeeth(c2, r, g); c2.lineWidth = .05 * r; c2.strokeStyle = INK; c2.stroke(E); }
        if (lump > 0) { const ly = lerp(.5, .82, ease.io(lump)) * r, lr = .2 * r * (1 - .3 * lump);   // the «gulp» lump going down
          c2.save(); const gr = c2.createRadialGradient(-.05 * r, ly - .06 * r, lr * .1, 0, ly, lr * 1.2); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(.55, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(20,0,20,.55)');
          c2.fillStyle = gr; c2.beginPath(); c2.arc(0, ly, lr * 1.2, 0, TAU); c2.fill(); c2.lineWidth = .03 * r; c2.strokeStyle = 'rgba(20,0,20,.75)'; c2.beginPath(); c2.arc(0, ly, lr * 1.1, .2, Math.PI - .2); c2.stroke(); c2.restore(); }
      }] });
    sq(ao, 1 + .12 * cheek * (1 - lump) + .05 * sin(Math.PI * lump), 1 - .04 * cheek);
    const acy = PG - ao.r * ao.sy; atC(ao, ax, acy);
    const g = FUF.gulpGeom(ao.r, ao), mx = ax + g.x * ao.sx, my = acy + g.y * ao.sy;   // the open mouth in the world
    const tr0x = lerp(-PR, 540 - 215, ink), bx = lerp(tr0x, ax - ao.r * 1.05, pull), by = lerp(PC, acy - .05 * ao.r, pull);
    const trx = lerp(bx, mx, front), trcy = lerp(by, my, front), trr = lerp(PR, g.h * ao.sy * 1.3, front);
    if (p >= .52 && p < .82) trIn = sink;
    A.ball(c, ao);
    if (p < .52) { const tb = pb(S.A, 1, 0, t, { r: trr, wide: 1, dots: true, brow: 'worried', browK: 1, mouth: 'ohP', mouthK: 1, look: [1, -.3], rot: .4 * front, jit: jit(t, 3 * gk) });
      sq(tb, 1 - .25 * front, 1 + .1 * front); atC(tb, trx, trcy); A.ball(c, tb);
      if (gk > 0 && front < .7) { const ar = ao.r * .3 * gk * (1 - front / .7);   // the bear-hug arms wrap round Turkey
        FUF.glove(c, ax - .7 * ao.r, acy - .25 * ao.r, trx - .55 * trr, trcy - .35 * trr, ar, -.6, 'fist', { bend: -60 });
        FUF.glove(c, ax - .7 * ao.r, acy + .35 * ao.r, trx - .5 * trr, trcy + .45 * trr, ar, .6, 'fist', { bend: -60 }); } }
    glowRing(c, ax, acy, ease.io(seg(t, S.m, S.f - .03)), t);
  };  // 7. Vietnam + Kyrgyzstan: circle each other along a spiral, faster and faster like a whirlwind, and fuse in the centre
  PAIRS[7] = (c, S, t) => {
    const p = cl((t - S.t0) / (S.f - S.t0)), d = 560 * (1 - Math.pow(p, 1.25)), th = 6 * Math.PI * Math.pow(p, 2.1), ry = .32;
    // whoosh trails behind both along the spiral
    c.save(); c.lineCap = 'round'; for (const off of [0, Math.PI]) for (let j = 0; j < 3; j++) {
      c.strokeStyle = `rgba(255,255,255,${.35 - j * .1})`; c.lineWidth = 16 - j * 4; c.beginPath();
      for (let i = 0; i <= 14; i++) { const pp = cl(p - (i / 14) * .12 - j * .02), dd = 560 * (1 - Math.pow(pp, 1.25)) + PR * .9, a2 = 6 * Math.PI * Math.pow(pp, 2.1) + off;
        const x = 540 + dd * cos(a2), y = PC + dd * ry * sin(a2); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore();
    const one = (id, ang, ph, s) => { const z = sin(ang), k = 1 + .12 * z, b = pb(id, -Math.sign(cos(ang)) || s, ph, t, { r: PR * k, rot: -.35 * cos(ang) * cl(d / 300) + .2 * sin(th * 2), mouth: 'dizzyP', dizzy: p > .3 ? 1 : 0, wide: .3, brow: 'worried', squint: 0 });   // fix4: dizzy — spiral eyes, woozy mouth
      if (p > .85) sq(b, 1 - .5 * (p - .85), 1 - .5 * (p - .85));   // towards the centre both shrink up
      return { b: atC(b, 540 + d * cos(ang), PC + d * ry * z), z }; };
    const a = one(S.A, th + Math.PI, 0, 1), b = one(S.B, th, 1.3, -1);
    for (const e of a.z < b.z ? [a, b] : [b, a]) A.ball(c, e.b);
    glowRing(c, 540, PC, ease.io(seg(t, S.m, S.f - .03)), t);
  };
  function popShape(u, kk = 1) {
    const air = u < .38 ? 170 * kk * 4 * (u / .38) * (1 - u / .38) : 0, w = wob(u - .38);
    const st = u < .38 ? 1 - u / .38 : 0;
    return { air, sx: (1 - .22 * kk * st) * (1 + .16 * w), sy: (1 + .26 * kk * st) * (1 - .16 * w), sc: .55 + .45 * ease.back(cl(u / .16)) };
  }
  function result(c, S, t, b, kk = .45) {
    const u = t - S.f, p = popShape(u, kk), br = breathe(t, S.k);
    const base = { id: S.C, x: 540, y: GY, r: R * p.sc, t, air: p.air, sx: p.sx / br, sy: p.sy * br, look: [0, 0], lid: blink(t, S.k * 3 + 1), mouth: 'smileF', squint: .15,
      measure: true, rim: t >= DROP ? RIM : null };
    const bb = Object.assign(base, b || {}); if (b && b.air != null) bb.air = p.air + b.air;
    A.ball(c, bb);
  }

  const DRAW = {};
  // 1) IRELAND + MEXICO = ITALY: the eagle flies off the flag (up-right, away from the hat), orange → red; pizza on the palm,
  //    tossed and caught, the slice pulled with stretching cheese; «ma che vuoi» pinched fingers; a wink
  DRAW[0] = (c, S, t) => {
    if (t < S.f) return PAIRS[0](c, S, t);

    const mk = morphK(S, t);
    const toss = seg(t, 1.15, 1.6), inAir = toss > 0 && toss < 1, caught = t >= 1.6;
    const pinch = ease.back(seg(t, 1.64, 1.82)), wink = t > 1.95 && t < 2.3;
    const look = t < 1.15 ? [lerp(0, .9, seg(t, 1.0, 1.12)), lerp(0, -.8, seg(t, 1.0, 1.12))] : inAir ? [-.7, -.9 * sin(Math.PI * toss) - .1] : t < 1.9 ? [-.5, -.2] : [0, 0];
    const hand = (c2, r) => {
      const hk = ease.back(seg(t, 1.02, 1.16)); if (hk <= 0) return;
      const dip = caught ? 22 * wob(t - 1.6) : 0, hx = -.86 * r, hy = -.42 * r + dip, PRz = .64 * r * hk;
      FUF.glove(c2, -.8 * r, .05 * r, hx, hy, .3 * r * hk, .1, 'palmUp');
      const py = inAir ? -380 * 4 * toss * (1 - toss) : 0, sq = inAir ? Math.abs(cos(toss * TAU)) * .8 + .2 : 1;
      c2.save(); c2.translate(hx - .02 * r, hy - .14 * r + py); c2.scale(-1, 1);   // mirrored: the slice pulls out to the lower LEFT, away from the face
      P1.pizza(c2, 0, 0, PRz, { squash: sq, t, rot: inAir ? .3 * sin(toss * 9) : .04, pull: caught ? ease.o(seg(t, 1.72, 2.15)) * .9 : 0 });
      c2.restore();
      if (!inAir) tips(c2, hx + .05 * r, hy - .14 * r + PRz * .62, .3 * r * hk);
      if (pinch > 0) { const sh = sin(t * 24) * .12; FUF.glove(c2, .84 * r, .05 * r, 1.0 * r, (-.32 + .05 * sin(t * 24)) * r, .36 * r * pinch, sh, 'pinch', { bend: .1 * r }); }
    };
    result(c, S, t, { flagDraw: P1.flagIT(mk), look, lidR: wink ? 1 : blink(t, 5), winkR: wink, lidL: wink ? .25 : blink(t, 5), mouth: inAir ? 'o' : 'smileT', mouthY: .1, brow: wink ? 'up' : 'sly', squint: .42,
      props: [A.handlebar(t), hatAt(A.chefHat(t, ease.back(seg(t, S.f + .05, S.f + .3))), -.8, .74, .16)], over: [hand] });
    // the golden eagle leaves the flag: out of the flash, to the right and up, away from the hat and the header
    const ek = seg(t, S.f - .02, S.t1 + .3);
    if (ek > 0 && ek < 1) { const x = qb(600, 760, 1260, ek), y = qb(980, 520, 400, ek), sc = .3 + .7 * ease.o(cl(ek / .2));
      P1.eagle(c, x, y, 250 * sc, t * 13, { dir: 1, tilt: -.3 }); }
  };
  // 2) PERU + LEBANON = CANADA: Lebanon waters its cedar; the cedar curls into the maple leaf; trapper hat, flannel, pancakes with syrup
  DRAW[1] = (c, S, t) => {
    if (t < S.f) return PAIRS[1](c, S, t);

    const mk = morphK(S, t);
    for (let i = 0; i < 7; i++) { const ph = t - S.f - i * .1; if (ph < 0) continue; const x = 90 + i * 150 + 70 * sin(t * 2 + i), y = 370 + ph * 420 + 30 * sin(t * 3 + i * 2); if (y < 1480) P1.leaf(c, x, y, 34, t * 3 + i); }
    const pk = ease.back(seg(t, S.f + .1, S.f + .3)), syr = ease.o(seg(t, 3.85, 4.45)), jk = ease.back(seg(t, 3.7, 3.9)), happy = t > 4.3;
    const hands = (c2, r) => {
      if (pk > 0) { const hx = -.9 * r, hy = -.36 * r; FUF.glove(c2, -.8 * r, .05 * r, hx, hy, .3 * r * pk, .1, 'palmUp'); P1.pancakes(c2, hx, hy - .1 * r, .6 * r * pk, syr, t); }
      if (jk > 0) { const hx = .98 * r, hy = -.3 * r, tl = -.5 * ease.io(seg(t, 3.8, 4.1)) * (1 - ease.io(seg(t, 4.4, 4.6)));
        P1.syrupJug(c2, hx, hy - .1 * r, .42 * r * jk, tl, 0, 0, 0, t); FUF.glove(c2, .84 * r, .05 * r, hx, hy, .28 * r * jk, 0, 'fist'); }
    };
    result(c, S, t, { flagDraw: P1.flagCA(mk), look: happy ? [0, 0] : t > S.f + .15 ? [-.8, -.4] : [0, 0], happy: happy ? 1 : 0, mouth: happy ? 'smileT' : 'smileF', brow: 'sly', squint: .2,
      mid: [P1.flannel()], props: [P1.trapper(t, ease.back(seg(t, S.f + .05, S.f + .3)))], over: [hands] });
    for (let i = 0; i < 2; i++) { const ph = t - S.f - .4 - i * .3; if (ph > 0) P1.leaf(c, i ? 930 : 120, 380 + ph * 380, 44, -t * 2.5 + i); }
  };
  // 3) INDONESIA + MONACO = POLAND: they look at each other — the same flag?! The result pops out upside down (red top), flips over,
  //    lands in dust, blinks, shrugs
  DRAW[2] = (c, S, t) => {
    if (t < S.f) return PAIRS[2](c, S, t);
    // fix2: pops out upside down → dazed blink, looks down at itself (5.86–6.08) → flips (6.08–6.55) → the winged-hussar wings
    // open behind it (6.22–6.88; visible 6.22–7.33 = 1.1 s, fully open and held 6.88–7.33 = 0.45 s before the cut — draft fix),
    // the szyszak helmet lands → proud grin
    const fk = ease.io(seg(t, 6.08, 6.55)), land = 6.55, wk = ease.o(seg(t, 6.22, 6.88)), proud = t > 6.7;
    dust(c, 540 - R * .75, GY, t - land, -1); dust(c, 540 + R * .75, GY, t - land, 1);
    const rp = Math.PI * (1 - fk), dazed = t < 6.08;
    result(c, S, t, { flagDraw: P1.flagPL(), rot: rp, x: 540 - R * sin(rp), air: 120 * sin(Math.PI * fk) + R * (1 - cos(rp)), wide: fk < 1 ? .6 : 0, brow: fk < 1 ? 'worried' : 'up', browK: .7,
      look: dazed ? [0, t > 5.95 ? .9 : 0] : [0, 0], lid: (t > 5.97 && t < 6.04) || (t > land + .12 && t < land + .22) ? 1 : 0, mouth: proud ? 'smirkF' : 'o', mouthK: proud ? 1.1 : 1, squint: proud ? .25 : 0,
      under: [P2.hussarWings(wk, t)], props: [P2.szyszak(t, ease.back(seg(t, 6.5, 6.72)))] });
  };
  // 4) LIBERIA + GREECE — the lull (fix3: TENSION, nobody stands still): the camera creeps in ×1.0→1.15, they glance at each other
  //    nervously, sweat drops, the shaking grows 2→8 px, they crouch; ~8.9 they back off to the edges, charge and butt foreheads
  //    at 9.40 (the flash), the USA jumps out at exactly 9.49
  const gulpK = (t, ph) => { const g = ((t + ph * .37) % .8) / .8; return g > .8 ? .35 : 1; };   // a nervous gulp every 0.8 s: the wavy mouth presses shut
  DRAW[3] = (c, S, t) => {
    const u = t - S.t0, inK = ease.o(seg(u, 0, .45)), cr = ease.io(seg(t, 7.8, 8.9)), back = ease.io(seg(t, 8.9, 9.12)), go = ease.i(seg(t, 9.12, 9.38));
    const amp = 2 + 6 * seg(t, 7.6, 8.9), hit = t > 9.36 ? 1 : 0;
    const gap = lerp(lerp(lerp(640, 270, inK), 450, back), PR * .93, go);
    for (const [id, s, ph] of [[S.A, 1, 0], [S.B, -1, 1.7]]) {
      const j = jit(t + ph, amp), glance = sin(t * 2.4 + ph) > -.1;
      const b = pb(id, s, ph, t, { jit: [j[0] * .5, j[1] * .5], look: go > 0 || back > 0 ? [s, 0] : glance ? [s, .15] : [-.2 * s, -.1], lid: blink(t, ph * 9), eye: 1.1, wide: go > 0 ? 0 : .3,
        squint: go > 0 ? .3 : 0, brow: go > 0 || back > .5 ? 'angry' : 'worried', browK: .7, mouth: t > 9.08 ? 'clenchP' : 'wavyP', mouthK: gulpK(t, ph), fear: seg(t, 8.2, 9.2) * .7 * (1 - go),
        rot: s * (.05 * sin(t * 3) - .2 * back * (1 - go) + .3 * go), over: t > 7.9 && go === 0 ? [sweat(t, s, ph)] : [] });
      sq(b, (1 + .1 * cr) * (1 - .15 * hit), (1 - .15 * cr * (1 - go)) * (1 + .06 * hit));
      if (t < 9.4) A.ball(c, atC(b, 540 - s * gap + j[0], PG - PR * b.sy + j[1]));
    }
  };
  // 5) USA on the drop: aviators fall onto the eyes, cowboy hat, Liberia's star multiplies into the canton, Greece's stripes go red;
  //    b1 a bald eagle lands on the hat, b2 two fighter jets, b3 dollars burst, b4 a bite of a huge burger (thumb up)
  DRAW[4] = (c, S, t) => {
    const u = t - DROP, b1 = DROP + B, b2 = DROP + 2 * B, b3 = DROP + 3 * B, b4 = DROP + 4 * B;
    const drop = 1 - ease.o(seg(u, 0, .22)), bounce = u > .22 ? .05 * wob(u - .22) : 0;
    A.sparks(c, 540, CY, u, 70, 760, true);
    // jets (behind the ball), right-up across the sky
    for (const [d, y0, s] of [[0, 840, 250], [.12, 700, 210]]) { const k = seg(t, b2 + d - .2, b2 + d + .8); if (k > 0 && k < 1) P2.jet(c, lerp(-380, 1460, k), y0 - 250 * k, s, -.14, t, 700); }
    // dollars burst from behind the ball (b3) and rain down
    for (let i = 0; i < 20; i++) { const v = t - (b3 + i * .018); if (v < 0) continue; const x = 540 + (hash(i) - .5) * 1500 * v, y = CY - 150 - (700 + 400 * hash(i * 3)) * v + 1900 * v * v;
      if (y < 2000) P2.dollar(c, x, y, 140, hash(i * 7) * 3 + v * (2 + 3 * hash(i)), cos(v * 7 + i)); }
    const tk = ease.back(seg(t, b2 - .1, b2 + .1)), bk = ease.back(seg(t, b4 - .5, b4 - .3));
    const toMouth = ease.io(seg(t, b4 - .14, b4)) * (1 - .55 * ease.io(seg(t, b4 + .06, b4 + .3))), bitten = t >= b4;
    const hands = (c2, r) => {
      if (tk > 0) FUF.glove(c2, .84 * r, .05 * r, 1.0 * r, -.28 * r, .32 * r * tk, 0, 'thumb', { bend: .05 * r });
      if (bk > 0) { const hx = lerp(-.98 * r, -.64 * r, toMouth), hy = lerp(.02 * r, .4 * r, toMouth);
        P2.burger(c2, hx + .03 * r, hy - .04 * r, .64 * r * bk, bitten ? 1 : 0, -.08 + .1 * toMouth);
        FUF.glove(c2, -.8 * r, .2 * r, hx - .22 * r, hy + .1 * r, .26 * r * bk, .3, 'fist'); }
    };
    result(c, S, t, { flagDraw: P1.flagUS(morphK(S, t)), mouth: u < .45 ? 'yellT' : bitten ? 'chewT' : 'smirkF', brow: 'sly', browK: .5, squint: .3, look: [0, -.2 * drop],
      props: [hatAt(A.cowboyHat(t, ease.back(seg(u, 0, .14))), -.86, .8, .1), A.aviators(drop + bounce, drop * .5)], over: [hands] }, .35);
    // the bald eagle flies in and lands on the hat crown, wings beating
    const ek = seg(t, b1 - .32, b1 + .05); if (ek > 0) { const e = ease.o(ek), x = lerp(150, 520, e), y = lerp(580, 600, e) - 40 * sin(Math.PI * e), land = t > b1 + .05;
      P2.baldEagle(c, x, y, 250 * (.5 + .5 * ease.o(cl(ek / .25))), land ? t * 9 : t * 26, { dir: 1 }); }
  };
  // 6) BELGIUM + AUSTRIA = GERMANY: the bands turn 90° and repaint black-red-gold; pickelhaube, monocle; b2 a supercar drifts in
  //    on burning tyres, b3 a beer mug raised — foam flies at the camera
  DRAW[5] = (c, S, t) => {
    if (t < S.f) return PAIRS[5](c, S, t);
    const b2 = S.f + B, b3 = S.f + 2 * B, mk = morphK(S, t);
    const mg = ease.back(seg(t, b3 - .14, b3 + .04)), clink = sin(Math.PI * seg(t, b3, b3 + .3));
    const beer = (c2, r) => { if (mg <= 0) return; const hx = .9 * r, hy = lerp(.1, -.3, mg) * r;
      c2.save(); c2.translate(hx + .05 * r, hy - .2 * r); c2.scale(-1, 1); P2.beerMug(c2, 0, 0, .66 * r * mg, .2 * clink, t, seg(t, b3, b3 + .7)); c2.restore();
      FUF.glove(c2, .8 * r, .05 * r, hx, hy, .28 * r * mg, 0, 'fist'); };
    // b1: the supercar sweeps diagonally IN FRONT of the ball (3/4, at the camera), slowing in the middle — whole ≥0.8 s; tyre smoke + sparks
    const ck = seg(t, S.f + .02, S.f + 1.42), ce = ck + .13 * sin(TAU * ck);
    result(c, S, t, { flagDraw: P1.flagDE(mk), mouth: 'tightT', mouthK: t > b3 ? 1.6 : 1, browL: 'flat', browR: 'up', browK: .8, squint: .3, look: ck > 0 && ck < 1 ? [lerp(1, -1, ce), .5] : [0, 0],
      props: [P2.pickelhaube(t, ease.back(seg(t, S.f + .05, S.f + .3))), P2.monocle(t)], over: [beer] });
    if (ck > 0 && ck < 1) P2.supercar(c, lerp(1320, -440, ce), lerp(1330, 1480, ce), lerp(250, 430, ce), { t, drift: .3, spin: t * 40, smoke: 1, sparks: 1 });
  };
  // 7) TURKEY + ANGOLA = USSR: the crescent bends into the sickle, the machete into the hammer, the star flies up; b1 tanks roll in,
  //    b2 heavy missiles launch at the sides, b3 they burst far over the city — the flash lights it up, the USSR smirks
  DRAW[6] = (c, S, t) => {
    if (t < S.f) return PAIRS[6](c, S, t);
    const b1 = S.f, b2 = S.f + B, b3 = S.f + 2 * B, mk = morphK(S, t);
    // two heavy missiles launch at the sides (b1+0.1) and fly off into the distance over the city (shrinking), bursting there at b3
    for (const [x0, x1, y1, d, y0] of MIS) { const k = seg(t, b1 + .1 + d, b3 + d * .5); if (k > 0 && k < 1) { const e = Math.pow(k, 1.8);
      P2.missile(c, lerp(x0, x1, e), lerp(y0, y1, e), 270 * (1 - .72 * e), t, { tilt: (x1 - x0) * .0006 }); } }
    const smirk = ease.o(seg(t, b3, b3 + .3));
    result(c, S, t, { flagDraw: P1.flagSU(mk), heavy: true, mouth: 'smirkT', mouthK: .85 + .35 * smirk, brow: 'angry', browK: .7, squint: .6, look: t > b2 && t < b3 ? [.3, -.7] : t >= b3 ? [.7, -.4] : [.1, 0],
      under: [P2.coatUnder(t)], mid: [P2.furCollar()], props: [P2.ushanka(t)], over: [P2.cigar(t)] });
    // tanks in front, at the sides (over the coat's shoulders), barrels at us
    const tk = ease.o(seg(t, b1, b1 + .5)), roll = t * 2 + (1 - tk) * 3;
    P2.tank(c, lerp(-330, 150, tk), 1478, 215, -1, roll, { dust: 1 - tk * .6, recoil: t > b1 + .35 ? wob(t - b1 - .35) : 0, flash: cl(1 - (t - b1 - .35) / .12) * (t > b1 + .35 ? 1 : 0) });
    P2.tank(c, lerp(1410, 930, tk), 1478, 215, 1, roll + 1, { dust: 1 - tk * .6, recoil: t > b1 + .42 ? wob(t - b1 - .42) : 0, flash: cl(1 - (t - b1 - .42) / .12) * (t > b1 + .42 ? 1 : 0) });
  };
  // 8) VIETNAM + KYRGYZSTAN = CHINA (the finale): Vietnam's star stays big, the sun's rays break off and fly into the 4 small stars;
  //    b2 a golden serpent dragon arcs around (outside the flag), b3 the money hand — notes in the fist, bundles pour from the sleeve,
  //    bright fireworks; the dragon flies off to the left into the loop
  const ringPath = (() => {
    const P = [[1340, 1760], [1120, 1560], [960, 1380]];
    const Rx = 1.26 * R, Ry = 1.6 * R, Cy = CY + .12 * R;
    for (let i = 0; i <= 40; i++) { const th = Math.PI * (.9 + .72 * i / 40); P.push([540 - cos(th) * Rx, Cy + sin(th) * Ry * (sin(th) < 0 ? 1 : .75)]); }
    P.push([250, 600], [60, 580], [-400, 600], [-1100, 640]);
    const Ls = [0]; for (let i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P, Ls, len: Ls[Ls.length - 1] };
  })();
  const atArc = (pl, a) => { const P = pl.P, n = P.length;
    if (a <= 0) { const d = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) || 1, tx = (P[1][0] - P[0][0]) / d, ty = (P[1][1] - P[0][1]) / d; return [P[0][0] + tx * a, P[0][1] + ty * a, tx, ty]; }
    if (a >= pl.len) { const d = Math.hypot(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]) || 1, tx = (P[n - 1][0] - P[n - 2][0]) / d, ty = (P[n - 1][1] - P[n - 2][1]) / d; return [P[n - 1][0] + tx * (a - pl.len), P[n - 1][1] + ty * (a - pl.len), tx, ty]; }
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pl.Ls[m] <= a) lo = m; else hi = m; }
    const k = (a - pl.Ls[lo]) / (pl.Ls[hi] - pl.Ls[lo] || 1), d = pl.Ls[hi] - pl.Ls[lo] || 1;
    return [lerp(P[lo][0], P[hi][0], k), lerp(P[lo][1], P[hi][1], k), (P[hi][0] - P[lo][0]) / d, (P[hi][1] - P[lo][1]) / d]; };
  // the body follows the path with a travelling wave along its whole length
  const snakePts = (pl, Ah, BL, t, wig) => Array.from({ length: 61 }, (_, i) => { const s = i / 60, [x, y, tx, ty] = atArc(pl, Ah - s * BL), w = wig * sin(TAU * 1.6 * s - t * 9) * (.35 + .65 * s); return [x - ty * w, y + tx * w]; });
  const RING_END = ringPath.Ls[3 + 40];
  DRAW[7] = (c, S, t) => {
    if (t < S.f) return PAIRS[7](c, S, t);
    const b2 = S.f + B, b3 = S.f + 2 * B, dk = t - b2, mk = morphK(S, t);
    const yk = ease.back(seg(t, b3 - .1, b3 + .1));
    const lookUp = dk > 0 && t < 18.9 ? [.6 - 1.5 * cl(dk / .6), -.5] : t > 18.96 ? [-.8, -.5] : [0, 0];
    // fireworks (b3) behind the ball
    P2.firework(c, 200, 600, b3 + .04, t, [45, 330], 250); P2.firework(c, 880, 560, b3 + .16, t, [130, 200], 230); 
    result(c, S, t, { flagDraw: P1.flagCN(mk), mouth: 'smileT', mouthY: .08, look: lookUp, brow: 'sly', squint: .45,
      props: [A.longMoustache(t), P2.douli(t, ease.back(seg(t, S.f + .05, S.f + .3)))], over: [P2.moneyHand(yk, t, -1, b3 + .25)] });   // on the screen-left side, clear of the dragon
    // the golden dragon — around the rim (clear of the flag); its head waits up-left, then it flies off to the left
    if (dk > 0) {
      const Ah = t < 18.86 ? RING_END * ease.o(cl(dk / .58)) : t < 18.96 ? RING_END + (t - 18.86) * 300 : RING_END + 30 + 3400 * Math.pow(t - 18.96, 1.6);
      P2.dragon(c, snakePts(ringPath, Ah, 1500, t, 20), 80, t, {});
    }
  };

  // ---------- the frame ----------
  function bgOpts(S, t) {
    if (S.k !== 6) return {};
    const b3 = S.f + 2 * B;
    return { blast: c => { for (const [, x1, y1, d] of MIS) P2.blast(c, x1, y1 + 40, t - b3 - d * .5, 190); }, flash: t > b3 ? Math.exp(-(t - b3) * 5) : 0 };
  }
  const MIS = [[100, 150, 640, 0, 1270], [980, 925, 620, .06, 1270]];
  function draw(c, t, ks = 1) {
    t = Math.max(0, Math.min(END - 1e-6, t));
    const S = sceneAt(t), world = window.FU_WORLD;
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (world) c.clearRect(0, 0, 1080, 1920);
    else if (t < DROP) A.skyBG(c, t, S.k === 3 ? ease.io(seg(t, 7.7, 9.4)) : 0); else FUB.draw(c, t, BGID[S.k], bgOpts(S, t));
    const cam = camera(t); if (window.TL) TL.cam(cam.s);
    c.save(); c.translate(540 + cam.dx, CY + cam.dy); c.scale(cam.s, cam.s); c.translate(-540, -CY);
    DRAW[S.k](c, S, t);
    if (!S.only && !world) { const fk = t < S.f ? ease.i(seg(t, S.f - .12, S.f)) : 1 - seg(t, S.f, S.f + .22); A.mergeFlash(c, 540, CY, fk, t, 640, t >= DROP); }
    c.restore();
    if (world) return;
    c.save(); c.translate(cam.dx * .5, cam.dy * .5); header(c, t); c.restore();
    let wf = 0; if (t >= 9.34 && t < DROP) wf = ease.o(seg(t, 9.34, 9.4)) * .95; if (t >= DROP) wf = .85 * (1 - seg(t, DROP, DROP + .1));
    if (wf > 0) { c.fillStyle = `rgba(255,255,255,${wf})`; c.fillRect(0, 0, 1080, 1920); }
  }
  const plan = () => ({ end: END, beat: B, drop: DROP, scenes: SC.map(s => ({ k: s.k, A: s.A, B: s.B, C: s.C, t0: s.t0, m: s.m, f: s.f, t1: s.t1 })), events: EV, fuse: FUSE, pairR: PR, pairCY: PC });
  // the static part of timeline.json (d2/timeline.js → tools/stoplist_check.mjs): cuts, main actions (the pair fusion + the symbol
  // morph), effects (merge flash, the white drop flash, camera punches + shakes), the first event (the first merge flash)
  const tlMeta = () => ({
    end: END, cuts: SC.slice(1).map(s => s.t0), firstEvent: SC[0].f, title: { present: false, required: false },
    actions: [...Object.entries(FUSE).map(([k, [a, b]]) => ({ start: a, end: b, name: `слияние ${SC[k].A}+${SC[k].B}` })),
      ...SC.map(S => ({ start: S.k === 4 ? 9.34 : S.f - .15, end: S.k === 4 ? 10.54 : S.f + 1.05, name: `морф ${S.C}` }))],
    effects: [...SC.filter(S => !S.only).map(S => ({ start: S.f - .12, end: S.f + .22, name: `вспышка слияния ${S.C}` })),
      { start: 9.2, end: 9.5, name: 'тряска перед дропом' }, { start: 9.34, end: DROP + .3, name: 'белая вспышка + толчок дропа' },
      ...EV.map(e => ({ start: e, end: e + .3, name: 'толчок камеры на бит' }))],
  });
  if (window.TL) TL.setMeta(tlMeta());
  return { draw, plan, tlMeta, sceneAt, END, SC, CY, R, GY };
})();
