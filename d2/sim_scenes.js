// d2/sim_scenes.js — similar_indonesia_1 «SIMILAR FLAGS TO INDONESIA 🇮🇩» (remake of «Similar Flags to Poland» on d2), STORYBOARD_similar_indonesia_1.md.
// Mechanics 1:1 as the old engine (CheekyWhys/remotion/src/similar/PolandV3.tsx, read only): one big ball in the middle, the flag ON the ball
// turns into the target flag by its own move, «= INDONESIA» pops up, the ball leaves, the next one comes in. Every country converges to
// INDONESIA. New look: live FUF balls, a saturated background with a warm key light, its own hue per country.
// Music FUNK UNIVERSO (Slowed): video 0 = track 1.701 s (= track beat 3, recording 2.611 s), so the track DROP (track 4.440 s) = JAPAN's start (video beat 5).
// Grid out/similar_indonesia_1/beats.json (beat 0.54775 s; video beats k·BEAT).
// POLAND (hook, 5 beats: wheel, light pop) · JAPAN (drop, 5: paint) · AUSTRIA (5: the ribbon falls) · SINGAPORE (5: salute) · BAHRAIN (5: zip + turn) ·
// MONACO (finale, 6: caption on beat 1 → INDONESIA on beat 2, tug of war over one red-white cloth, it rips on beat 5 → loop). 31 beats = 16.98 s.
// fix1 (owner 15.12): BRAKING — every transformation accelerates and brakes hard to a near stop at «became INDONESIA»; the HIT on the beat: glitch flash
// 0.12 s (white glow + RGB split 6 px) + camera punch +8 %; from the drop on the DARKENING (vignette, the ball goes burgundy, stern eyes) held to the change;
// POLAND (before the drop) only a pop +5 %. Slow camera push during the transformation. Ball 75 % of the width. Finale: crown / peci, labels, bigger cloth.
// SIM.draw(c, T, ks) draws the frame at T s (ks = output width / 1080).
window.SIM = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp, sqrt = Math.sqrt;
  const sm = (t, a, b) => ease.io(seg(t, a, b));
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);

  // ================= beat grid (tools/beat_grid.py + the strong hits 4.440 … 19.778 s of the track, linear fit; video 0 = track beat 3) =================
  const BEAT = .54775, B0 = 0, Bt = k => B0 + k * BEAT, TRACK0 = 1.701;
  const END = Bt(31);              // 16.980
  const TR = .35, TRL = .33;       // ball change (on the beat); the loop-in at the end

  // ================= layout =================
  const R = 405, CY = 1230, GY = CY + R, GY0 = GY;   // the big ball: Ø 810 (75 % of the width), centre halfway between the header bottom (~540) and the screen bottom
  const RP = 240, PGY = 1380, PCY = PGY - RP, PX = 310;   // the pair in the finale: each Ø 480 (44 % of the width), centres 310 / 770
  const DARK_MUL = '#A39698';              // the darkening: multiply → ID red #E70011 ≈ #94000A (burgundy), white → dim

  // ================= braking: accelerate, then brake hard to a near stop at the hit =================
  const G = (u, slow) => { const v = slow ? (u + u * u) / 2 : u; return 1 - (1 - v) ** 3; };

  // ================= colours =================
  const ID_R = '#E70011', WH = '#FFFFFF';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); k = cl(k); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
  const PL_R = '#DC143C', JP_R = '#BC002D', AT_R = '#C8102E', AT_BACK = '#7E0A1E', SG_R = '#EF3340', BH_R = '#CE1126', MC_R = '#CE1126';
  const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const starP = (c, cx, cy, Rr, rot = 0, n = 5, ri = .382) => { c.beginPath(); for (let k = 0; k < 2 * n; k++) { const a = -PI / 2 + rot + k * PI / n, r = k % 2 ? Rr * ri : Rr; c.lineTo(cx + cos(a) * r, cy + sin(a) * r); } c.closePath(); };

  // ======================================================================================================================
  // THE FLAGS ON THE BALL — unit coordinates (ball radius 1, centre 0), clipped to the ball by FUF.ball. s = time in the country.
  // ======================================================================================================================
  // 1) POLAND — the whole flag turns like a wheel 180° clockwise (moving from frame 0, braking to a near stop on the hit, beat 3) → red over white
  const PL_HIT = 3 * BEAT;
  const plAng = s => PI * G(seg(s + .3, 0, PL_HIT + .3), true);
  function flagPL(c, s) {
    const red = mix(PL_R, ID_R, G(seg(s, .3, PL_HIT), false));
    c.save(); c.rotate(plAng(s)); c.fillStyle = WH; c.fillRect(-1.6, -1.6, 3.2, 3.2); c.fillStyle = red; c.fillRect(-1.6, 0, 3.2, 1.6); c.restore();
  }

  // 2) JAPAN — the disc trembles, bursts and the paint runs UP: the column climbs to the top, spreads sideways along it and fills down to a straight line
  const JR = .6;
  function flagJP(c, s) {
    const red = mix(JP_R, ID_R, sm(s, 1.55, 2.3));
    c.fillStyle = WH; c.fillRect(-1.6, -1.6, 3.2, 3.2); c.fillStyle = red;
    const tr = seg(s, .95, 1.3), p = seg(s, 1.3, 2.3);
    if (p <= 0) {
      const j = .024 * tr, Rr = JR * (1 + .05 * tr * (.5 + .5 * sin(s * 47)));
      c.beginPath(); c.arc(j * sin(s * 97), j * cos(s * 83), Rr, 0, TAU); c.fill(); return;
    }
    const up = ease.io(seg(p, 0, .5)), N = 104, X = 1.35, pts = [];
    for (let i = 0; i <= N; i++) {
      const x = -X + 2 * X * i / N, d = abs(x), q = cl((d - JR) / (X - JR)), inD = d < JR, h = inD ? sqrt(JR * JR - d * d) : 0;
      const t0 = inD ? -h : -1.5, b0 = inD ? h : -1.5;
      const kb = inD ? ease.io(seg(p, .25, 1)) : ease.io(seg(p, .15 + .4 * q, .6 + .4 * q));
      pts.push([x, lerp(t0, -1.5, up), lerp(b0, 0, kb) + .07 * sin(x * 7.5 + s * 13) * sin(PI * kb)]);
    }
    c.beginPath(); pts.forEach(([x, ty], i) => i ? c.lineTo(x, ty) : c.moveTo(x, ty)); for (let i = N; i >= 0; i--) c.lineTo(pts[i][0], pts[i][2]); c.closePath(); c.fill();
    const bu = seg(s, 1.3, 1.62);   // the burst: a quick fan of drops (effect)
    if (bu > 0 && bu < 1) { c.save(); c.globalAlpha = 1 - bu; for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k - 4.5) * .32, rr = JR + .45 * ease.o(bu); c.beginPath(); c.arc(cos(a) * rr, sin(a) * rr * .9, .07 * (1 - .5 * bu), 0, TAU); c.fill(); } c.restore(); }
  }

  // 3) AUSTRIA — the bottom red stripe is a straight RIBBON: its right corner lifts off, then the whole ribbon drops (a light bend from the fall)
  //    down and away behind the ball; the top red grows to exactly half (fix1: no dark fold any more)
  const AW = sqrt(1 - 1 / 9) + .02;   // half-width of the ribbon = the chord of the ball at the stripe's top edge
  const atPeel = s => ease.io(seg(s, .95, 1.4)), atFall = s => seg(s, 1.4, 2.2);
  function atSticker(c, s) {
    const fall = atFall(s); if (fall >= 1) return;
    const a = atPeel(s), f2 = fall * fall, bend = .16 * sin(PI * cl(fall * 1.3)), N = 16, top = [], bot = [];
    c.save();
    c.translate(.08 * fall, 2.9 * f2);                                         // falls (accelerating)
    c.translate(-AW, 2 / 3); c.rotate(-.13 * a + .32 * f2); c.translate(AW, -2 / 3);   // the right corner lifts, then it tips as it drops
    for (let k = 0; k <= N; k++) { const x = -AW + 2 * AW * k / N, q = x / AW, up = bend * q * q; top.push([x, 1 / 3 - up]); bot.push([x, 1.02 - up]); }   // the ends trail up
    const P = top.concat(bot.reverse());
    if (a > .01 || fall > 0) { c.save(); c.shadowColor = 'rgba(40,0,15,.32)'; c.shadowBlur = 10; c.shadowOffsetY = 6; poly(c, P); c.fillStyle = AT_R; c.fill(); c.restore(); }
    else { poly(c, P); c.fillStyle = AT_R; c.fill(); }
    if (fall > 0) { poly(c, P); c.lineWidth = .012; c.strokeStyle = 'rgba(30,0,10,.55)'; c.stroke(); }
    c.restore();
  }
  function flagAT(c, s) {
    const red = mix(AT_R, ID_R, sm(s, 1.7, 2.35));
    c.fillStyle = WH; c.fillRect(-1.6, -1.6, 3.2, 3.2);
    c.fillStyle = red; c.fillRect(-1.6, -1.6, 3.2, 1.6 + lerp(-1 / 3, 0, sm(s, 1.75, 2.35)));
    atSticker(c, s);
  }

  // 4) SINGAPORE — a sneeze: the crescent and the 5 stars blast off the ball like a salute; they brake to a near stop in the air (sw = braked time)
  //    and burst into sparks on the HIT
  const SG_C = [-.46, -.5], SG_L = .95, SG_END = 2.3;
  const SG_P = [{ home: SG_C, a: -2.45, D: .95 }].concat([0, 1, 2, 3, 4].map(k => { const a = -PI / 2 + k * TAU / 5; return { home: [SG_C[0] + .12 + .1 * cos(a), SG_C[1] + .1 * sin(a)], a: [-2.05, -1.7, -1.3, -2.8, -1.0][k], D: [.95, .9, .95, .8, 1.0][k] }; }));
  const sgPos = (k, s) => { const P = SG_P[k], u = seg(s, SG_L + .02 * k, SG_END), e = u; return [P.home[0] + cos(P.a) * P.D * e, P.home[1] + sin(P.a) * P.D * e + .12 * u * u, u]; };
  function sgPiece(c, k, x, y, rot, sc) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.fillStyle = WH;
    if (k === 0) { c.beginPath(); c.arc(0, 0, .25, 0, TAU); c.arc(.085, 0, .215, 0, TAU, true); c.fill('evenodd'); }
    else { starP(c, 0, 0, .048); c.fill(); }
    c.restore();
  }
  function flagSG(c, s) {
    const red = mix(SG_R, ID_R, sm(s, 1.4, 2.3));
    c.fillStyle = WH; c.fillRect(-1.6, -1.6, 3.2, 3.2); c.fillStyle = red; c.fillRect(-1.6, -1.6, 3.2, 1.6);
    if (s < SG_L) for (let k = 0; k < 6; k++) sgPiece(c, k, SG_P[k].home[0], SG_P[k].home[1], 0, 1);
  }
  // the flying pieces, over the ball (unclipped)
  const sgSalute = (sw, s, H) => (c, r) => {
    if (s < SG_L || s > H + .4) return;
    c.save(); c.scale(r, r);
    const fl = seg(s, SG_L, SG_L + .25); if (fl < 1) { c.save(); c.globalAlpha = 1 - fl; c.strokeStyle = '#FFF6C8'; c.lineWidth = .03; c.beginPath(); c.arc(SG_C[0] + .05, SG_C[1], .25 + .35 * fl, 0, TAU); c.stroke(); c.restore(); }
    for (let k = 0; k < 6; k++) {
      const [x, y, u] = sgPos(k, Math.min(sw, SG_END)); if (u <= 0) continue;
      if (s < H) {
        const spd = 1 - u;   // the trail shrinks as they brake
        for (let g = 3; g >= 1; g--) { const [gx, gy] = sgPos(k, Math.min(sw, SG_END) - .06 * g * spd); c.save(); c.globalAlpha = .22 * (4 - g) / 3 * spd; c.fillStyle = '#FFE9A0'; c.beginPath(); c.arc(gx, gy, .05 * (1 - g * .15), 0, TAU); c.fill(); c.restore(); }
        c.save(); c.shadowColor = 'rgba(255,230,150,.95)'; c.shadowBlur = 22; sgPiece(c, k, x, y, 4 * u * (k % 2 ? 1 : -1), 1 + .2 * sin(PI * u)); c.restore();
        if (window.TL) TL.obj(c, k ? `sg_star${k}` : 'sg_crescent', x, y, k ? .06 : .26);
      } else {   // the burst on the hit: a ring of sparks
        const q = seg(s, H, H + .4); if (q >= 1) continue;
        c.save(); c.globalAlpha = 1 - q; for (let m = 0; m < 9; m++) { const a = m * TAU / 9 + k, rr = .05 + .34 * ease.o(q);
          c.fillStyle = m % 2 ? '#FFFFFF' : '#FFE27A'; c.beginPath(); c.arc(x + cos(a) * rr, y + sin(a) * rr, .03 * (1 - .6 * q), 0, TAU); c.fill(); } c.restore();
      }
    }
    c.restore();
  };

  // 5) BAHRAIN — the white teeth ZIP into a straight border (a zipper slider runs down), the border slides to the middle, then the flag turns
  //    90° counter-clockwise (white goes down, red up) while the whole ball spins one full turn with it
  const bhZip = s => ease.io(seg(s, .95, 1.6)), bhMid = s => ease.io(seg(s, 1.55, 1.85)), bhSpin = s => ease.io(seg(s, 1.75, 2.3));
  const serr = y => { const v = (y + 1) / .4, f = ((v % 1) + 1) % 1; return -.55 + .35 * (1 - abs(f * 2 - 1)); };
  function flagBH(c, s) {
    const red = mix(BH_R, ID_R, sm(s, 1.75, 2.3)), sp = bhSpin(s), zy = lerp(-.95, .95, bhZip(s)), xm = lerp(-.375, 0, bhMid(s));
    c.save(); c.rotate(-PI / 2 * sp + TAU * sp);   // the ball itself turns −360°: the flag nets −90°
    c.fillStyle = red; c.fillRect(-1.6, -1.6, 3.2, 3.2);
    const zEnd = sm(s, 1.55, 1.7), edge = y => lerp(serr(y), xm, Math.max(ease.io(cl((zy - y) / .16 + .5)), zEnd));   // the last teeth below the slider close as it stops
    const P = [[-1.6, -1.6]]; for (let i = 0; i <= 160; i++) { const y = -1.2 + 2.4 * i / 160; P.push([edge(y), y]); } P.push([-1.6, 1.6]);
    poly(c, P); c.fillStyle = WH; c.fill();
    const zv = seg(s, .55, .65) * (1 - seg(s, 1.62, 1.82));   // the slider: on screen from 0.55 s (waits at the top), gone after the zip
    if (zv > 0) {
      c.save(); c.globalAlpha = zv; c.translate(edge(zy), zy);
      c.strokeStyle = 'rgba(60,60,70,.55)'; c.lineWidth = .012; for (let k = 1; k < 9; k++) { const yy = -k * .09; if (zy + yy < -.95) break; c.beginPath(); c.moveTo(-.025, yy); c.lineTo(.025, yy); c.stroke(); }
      const g = c.createLinearGradient(-.05, -.08, .05, .1); g.addColorStop(0, '#F4F6FA'); g.addColorStop(.5, '#A9B0BE'); g.addColorStop(1, '#6E7584'); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = .016;
      c.beginPath(); c.roundRect(-.055, -.06, .11, .1, .025); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(-.03, .03, .06, .13, .03); c.fill(); c.stroke(); c.beginPath(); c.arc(0, .12, .016, 0, TAU); c.fillStyle = INK; c.fill();
      if (window.TL) TL.obj(c, 'bh_zip', 0, .03, .1);
      c.restore();
    }
    c.restore();
  }

  // 6) MONACO / INDONESIA — static
  const flagHalf = red => (c) => { c.fillStyle = WH; c.fillRect(-1.6, -1.6, 3.2, 3.2); c.fillStyle = red; c.fillRect(-1.6, -1.6, 3.2, 1.6); };
  const flagMC = flagHalf(MC_R), flagID = flagHalf(ID_R);

  // ======================================================================================================================
  // THE COUNTRIES
  // ======================================================================================================================
  const CS = [
    { code: 'PL', name: 'POLAND', k0: 0, k1: 5, hue: 208, flag: flagPL },
    { code: 'JP', name: 'JAPAN', k0: 5, k1: 10, hue: 270, flag: flagJP },
    { code: 'AT', name: 'AUSTRIA', k0: 10, k1: 15, hue: 172, flag: flagAT },
    { code: 'SG', name: 'SINGAPORE', k0: 15, k1: 20, hue: 226, flag: flagSG },
    { code: 'BH', name: 'BAHRAIN', k0: 20, k1: 25, hue: 296, flag: flagBH },
    { code: 'MC', name: 'MONACO', k0: 25, k1: 31, hue: 36, flag: flagMC },
  ];
  const start = i => i ? Bt(CS[i].k0) : 0, fin = i => Bt(CS[i].k1);
  // THE HIT «became INDONESIA» (local, on a beat): Poland beat 3 (light pop), Japan…Bahrain beat 4 (glitch + darkening), Monaco beat 1 (its caption)
  const HIT = i => i === 0 ? PL_HIT : i === 5 ? BEAT : 4 * BEAT;
  const POP = HIT;                                   // «= INDONESIA» pops on the hit
  const LIGHT = i => i === 0;                        // before the drop: no darkening
  // the transformation window (local) — for the timeline (stop-list p.4) and the storyboard
  const MORPH = [[0, PL_HIT], [.95, 4 * BEAT], [.95, 4 * BEAT], [.95, 4 * BEAT], [.95, 4 * BEAT], null];
  // the braked time: s (real, local) → the old 1-speed schedule of the flag functions. [new switch, old switch, slow start, old end]:
  // the anticipation (tremble / peel / zip) runs at its own pace until the switch, then the rest brakes to a near stop exactly on the hit
  const WARP = [null, [1.25, 1.3, 1, 2.3], [1.35, 1.4, 1, 2.35], [.95, .95, 0, SG_END], [1.45, 1.6, 1, 2.3], null];
  function warp(i, s) {
    const w = WARP[i]; if (!w) return s; const H = HIT(i);
    if (s < .95) return s;
    if (s < w[0]) return .95 + (w[1] - .95) * (s - .95) / (w[0] - .95);
    if (s < H) return w[1] + (w[3] - w[1]) * G(seg(s, w[0], H), w[2]);
    return w[3] + (s - H);
  }
  // the darkening of country i at local s (0 … 1): ramps in 0.1 s after the hit, held to the change; Monaco: the light returns as INDONESIA comes in
  const dkOf = (i, s) => LIGHT(i) ? 0 : seg(s, HIT(i), HIT(i) + .1) * (i === 5 ? 1 - seg(s, 2 * BEAT, 2 * BEAT + .3) : 1);
  const glitchOf = (i, s) => LIGHT(i) ? 0 : (s >= HIT(i) && s < HIT(i) + .12 ? 1 - (s - HIT(i)) / .12 : 0);
  const idxAt = T => { for (let i = CS.length - 1; i >= 0; i--) if (T >= start(i) - 1e-9) return i; return 0; };

  // ======================================================================================================================
  // BALL HELPERS (from zin_scenes.js)
  // ======================================================================================================================
  const GLV = FUF.glove;
  const hand = (sd, hx, hy, a, kind, o = {}) => (c, r) => GLV(c, sd * .84 * r, (o.ay ?? .2) * r, hx * r, hy * r, .3 * r * (o.k || 1), a, kind, o);
  const sweat = (x, y, a, T) => (c, r) => { if (a <= 0) return; const yy = y + .12 * ((T * .9) % 1); c.save(); c.globalAlpha *= a * (1 - .5 * ((T * .9) % 1)); c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .1 * r;
    c.beginPath(); c.moveTo(x * r, yy * r - s); c.quadraticCurveTo(x * r + s * .75, yy * r + s * .2, x * r, yy * r + s * .55); c.quadraticCurveTo(x * r - s * .75, yy * r + s * .2, x * r, yy * r - s); c.fill(); c.stroke(); c.restore(); };
  const shakeLines = (k, T) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd > 0 ? -.5 + i * .3 : PI + .5 - i * .3, j = .02 * r * sin(T * 40 + i), r0 = 1.1 * r + j; c.beginPath(); c.moveTo(cos(a) * r0, sin(a) * r0); c.lineTo(cos(a) * (r0 + .16 * r), sin(a) * (r0 + .16 * r)); c.stroke(); } c.restore(); };
  const angryTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.05 * r); g.addColorStop(0, `rgba(235,30,20,${.5 * k})`); g.addColorStop(1, 'rgba(235,30,20,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .95 * r); };
  const blushK = k => (c, r) => { if (k <= 0) return; c.fillStyle = `rgba(255,90,120,${.45 * k})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .5 * r, .14 * r, .13 * r, .075 * r, 0, 0, TAU); c.fill(); } };
  const ownMouth = (kind) => (c, r, b) => { if (kind !== 'oSmallP' && kind !== 'oWideP' && kind !== 'oTinyP') return; const x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .36 * r + .05 * r;
    c.save(); c.beginPath(); kind === 'oSmallP' ? c.ellipse(x0, y0, .06 * r, .08 * r, 0, 0, TAU) : kind === 'oTinyP' ? c.ellipse(x0, y0, .055 * r, .055 * r, 0, 0, TAU) : c.ellipse(x0, y0, .11 * r, .06 * r, 0, 0, TAU);
    c.fillStyle = '#4A0E1C'; c.fill(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  const blink = (T, s) => { const u = (T + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };
  const breathe = (T, s) => .016 * sin(T * 2.6 + s * 1.9);

  // ======================================================================================================================
  // FACES — every country its own mouths (stop-list p.10): PL hmP/gaspP/wavyP/flatP · JP smileT/pressP/flatP · AT tightT/oSmallP/ohP ·
  // SG puffP/yellT(sneeze 0.3 s)/sideTongueP · BH oWideP/oTinyP/dizzyP · MC smugP/flatP/puffP · ID smileT/hmP/pressP (never the same as MC at once)
  // ======================================================================================================================
  // s = real local time, w = braked time (the flag's schedule); after the hit (dark ones) the face turns STERN with the country's own closed mouth
  function facePL(b, s, T) {
    const a = plAng(s); Object.assign(b, { look: [-sin(a) * .75, cos(a) * .85], brow: 'up', wide: .35, mouth: 'hmP', lid: 0 });   // follows its red half round
    if (s >= Bt(3)) { const U = s - Bt(3), hop = sin(PI * seg(U, 0, .34));                                                   // the hit: «that's… INDONESIA?!»
      Object.assign(b, { wide: 1, dots: true, look: [0, -.25], mouth: U < .4 ? 'gaspP' : 'wavyP' }); b.air += 55 * hop; b.sy += .07 * hop; b.sx -= .04 * hop;
      b.x += 3 * sin(T * 95) * exp(-U * 2.5); b.over.push(shakeLines(pulse(U, .03, .3), T)); }
    if (s >= Bt(4)) { const U = s - Bt(4), up = ease.o(seg(U, 0, .25)), w = .08 * sin(T * 9);                              // hands up by the cheeks
      Object.assign(b, { brow: 'worried', wide: .55, dots: false, look: [.1, -1], mouth: 'wavyP' }); b.over.push(sweat(.62, -.5, 1, T));
      b.over.push(hand(-1, lerp(-1.25, -1.1, up), lerp(.5, -.05, up) + w, lerp(-.4, -.15, up), 'open'), hand(1, lerp(1.25, 1.1, up), lerp(.5, -.05, up) - w, lerp(.4, .15, up), 'open'));
      b.rot += .05 * sin(T * 4.2); }
  }
  const stern = (b, s, H, mouth) => { if (s < H) return; const U = s - H;
    Object.assign(b, { mouth, brow: 'angry', browK: 1.05, lid: .3, wide: 0, dots: false, happy: 0, squint: 0, look: [.06 * sin(T_ * 31) * exp(-U * 6), .05] }); };
  let T_ = 0;
  function faceJP(b, s, T, w) {
    Object.assign(b, { mouth: 'smileT', brow: 'flat', lid: .35 + .6 * blink(T, 4), look: [0, .55] });   // calm, looks down at its disc
    const tr = seg(s, .95, 1.25);
    if (s >= .95) { Object.assign(b, { mouth: 'pressP', brow: 'angry', browK: .8, lid: 0, squint: .45 + .5 * tr, look: [0, .35] }); if (s < 1.3) b.x += 3.5 * sin(T * 90) * tr; }   // winces
    if (s >= 1.25) { const U = s - 1.25; b.sy -= .07 * pulse(U, .03, .15); b.sx += .05 * pulse(U, .03, .15); }
    if (w >= 1.6) { Object.assign(b, { mouth: 'smileT', brow: 'worried', squint: .1, look: [.2 * sin(T * 3), -1] }); }   // looks up at the paint
    stern(b, s, HIT(1), 'flatP');
  }
  function faceAT(b, s, T, w) {
    Object.assign(b, { mouth: 'tightT', brow: 'sly', look: [-.3, 0], lid: .2 + .7 * blink(T, 7) });
    if (s >= .95) Object.assign(b, { mouth: 'oSmallP', brow: 'up', wide: .45, lid: 0, look: [.8, .5] });   // spots the corner
    if (w >= 1.4) { const U = s - 1.35, f = atFall(w), hop = sin(PI * seg(U, 0, .3));                     // gasps, follows the falling ribbon
      Object.assign(b, { mouth: U < .35 ? 'ohP' : 'oSmallP', wide: 1, dots: true, look: [.2, lerp(.6, 1, f)] }); b.air += 32 * hop; b.sy += .05 * hop; b.x += 2.5 * sin(T * 90) * exp(-U * 3); }
    if (w >= 1.95) Object.assign(b, { mouth: 'oSmallP', brow: 'up', wide: .3, dots: false, look: [.1, -.9] });   // watches its red top grow
    stern(b, s, HIT(2), 'tightT');
  }
  function faceSG(b, s, T) {
    const inh = seg(s, .35, SG_L);   // a-a-a…
    Object.assign(b, { mouth: 'puffP', brow: 'up', squint: .2 + .65 * inh, lid: 0, look: [0, -.35] }); b.rot -= .13 * ease.io(inh) * (s < SG_L ? 1 : 0); b.sy += .05 * inh * (s < SG_L ? 1 : 0);
    if (s >= SG_L) { const U = s - SG_L;                                                                            // …CHOO!
      Object.assign(b, { mouth: U < .3 ? 'yellT' : 'sideTongueP', happy: U < .5 ? 1 : 0, squint: .1 }); b.rot += .26 * pulse(U, .04, .18) - .13 * exp(-U * 9);
      b.sy -= .1 * pulse(U, .03, .12); b.sx += .07 * pulse(U, .03, .12); b.over.push(shakeLines(pulse(U, .03, .25), T));
      if (U >= .5) Object.assign(b, { look: [-.75, -1], brow: 'sly', wide: .25 }); }                               // watches its own salute
    stern(b, s, HIT(3), 'puffP');
  }
  function faceBH(b, s, T, w) {
    Object.assign(b, { mouth: 'oWideP', brow: 'up', wide: .3, look: [-.6, .1], lid: blink(T, 9) });
    if (s >= .95 && w < 1.75) b.look = [-.55, lerp(-.9, .9, bhZip(w))];               // follows the slider down
    const sp = bhSpin(w), th = -TAU * sp; b.rot += th;                                // spins with its flag — FUF turns about the ground point,
    b.x -= b.r * sin(th); b.air += b.r * (1 - cos(th));                               // so the pivot is moved to keep the centre in place
    if (w >= 1.75) Object.assign(b, { mouth: 'oTinyP', happy: 1, wide: 0 });
    stern(b, s, HIT(4), 'pressP');
  }
  const FACE = { PL: facePL, JP: faceJP, AT: faceAT, SG: faceSG, BH: faceBH };

  const ballDraw = (c, b) => { if (b.preTL) b.preTL(c); FUF.ball(c, b); };
  // the hero ball of country i at local time s
  // the darkening on the ball: multiply (red → burgundy, white → dim), inside the ball clip, under the face
  // fix2 (owner 15.12): after the hit the flag already IS Indonesia's, so the darkening paints a «dark Indonesia» over it: burgundy top, the white only dims to a
  // warm light pink (~80 % brightness) — the flag still reads in the dark
  const DARK_R = '#8B0F1A', DARK_W = '#FFEAE4';
  const darkLayer = dk => (c, rr) => { if (dk <= 0) return; c.save(); c.globalAlpha *= dk; c.fillStyle = DARK_W; c.fillRect(-1.6 * rr, -1.6 * rr, 3.2 * rr, 3.2 * rr); c.fillStyle = DARK_R; c.fillRect(-1.6 * rr, -1.6 * rr, 3.2 * rr, 1.6 * rr); c.restore(); };
  function heroBall(i, s, T, x, y, r) {
    const C_ = CS[i], br = breathe(T, i), w = warp(i, s), dk = dkOf(i, s); T_ = T;
    const b = { id: C_.code, x, y, r, t: T, sx: 1 - br, sy: 1 + br, rot: 0, air: 0, look: [0, 0], brow: 'sly', lid: 0, wide: 0, mouth: 'tightT', deep: .05, dark: .42,
      rim: `rgba(255,170,130,${.42 * (1 - .7 * dk)})`, inside: [], props: [], over: [], under: [] };
    b.flagDraw = (c, rr) => { c.save(); c.scale(rr, rr); C_.flag(c, w); c.restore(); darkLayer(dk)(c, rr); };
    // the ribbon is registered for the stop-list BEFORE the ball (it lies on the flag, under the face — d2/timeline.js draw order)
    if (C_.code === 'AT' && atFall(w) < 1) b.preTL = (c) => { if (!window.TL) return; const f = atFall(w); c.save(); c.translate(b.x, b.y - b.air - r); c.rotate(b.rot); c.scale(r, r); c.translate(.08 * f, 2.9 * f * f); TL.obj(c, 'at_stripe', 0, .68, .5); c.restore(); };
    if (C_.code === 'AT') b.under.push((c, rr) => { if (atFall(w) > 0) { c.save(); c.scale(rr, rr); atSticker(c, w); c.restore(); } });
    if (C_.code === 'SG') b.over.push(sgSalute(w, s, HIT(3)));
    if (FACE[C_.code]) FACE[C_.code](b, s, T, w);
    b.props.push(ownMouth(b.mouth));
    return b;
  }

  // ======================================================================================================================
  // THE FINALE (6 beats) — MONACO (its flag already is INDONESIA's; a small princely crown): caption + hit on beat 1 → INDONESIA (black peci) comes in on
  // beat 2 nose to nose, the light returns → one red-white cloth falls, both grab it on beat 3 and PULL (camera punches on beats 3, 4) → it RIPS on beat 5
  // with a flash, both fly out sideways while POLAND rises into the middle (= frame 0: the loop). Labels MONACO / INDONESIA under the pair.
  // ======================================================================================================================
  const MC_IN = 2 * BEAT, MC_LOOK = 2 * BEAT + TR, CL_DROP = 3 * BEAT - .38, CL_GRAB = 3 * BEAT, RIP = 5 * BEAT, MC_END = END - start(5);
  // a small princely crown (gold, red velvet), ball-local px (r = radius)
  const crown = (c, r) => {
    c.save(); c.translate(-.06 * r, -.93 * r); c.rotate(-.14); c.scale(r, r); c.lineJoin = 'round';
    const W = .27, Hb = .085, Hp = .19;
    // the red velvet cap
    c.beginPath(); c.moveTo(-W * .92, -Hb); c.bezierCurveTo(-W * .9, -Hb - .3, W * .9, -Hb - .3, W * .92, -Hb); c.closePath();
    const v = c.createLinearGradient(0, -Hb - .25, 0, -Hb); v.addColorStop(0, '#E0303C'); v.addColorStop(1, '#8E0E1C'); c.fillStyle = v; c.fill(); c.lineWidth = .025; c.strokeStyle = INK; c.stroke();
    // the points
    const gold = c.createLinearGradient(0, -Hb - Hp, 0, 0); gold.addColorStop(0, '#FFE58A'); gold.addColorStop(.55, '#F2C230'); gold.addColorStop(1, '#B9861A');
    c.beginPath(); c.moveTo(-W, -Hb + .005);
    for (let k = 0; k <= 4; k++) { const x = -W + 2 * W * k / 4, h = k % 2 ? Hp * .7 : Hp; c.lineTo(x - .035, -Hb); c.lineTo(x, -Hb - h); c.lineTo(x + .035, -Hb); }
    c.lineTo(W, -Hb + .005); c.closePath(); c.fillStyle = gold; c.fill(); c.lineWidth = .022; c.strokeStyle = INK; c.stroke();
    for (let k = 0; k <= 4; k++) { const x = -W + 2 * W * k / 4, h = k % 2 ? Hp * .7 : Hp; c.beginPath(); c.arc(x, -Hb - h - .02, .026, 0, TAU); c.fillStyle = '#FFFDF2'; c.fill(); c.lineWidth = .014; c.stroke(); }
    // the orb + cross on top
    c.beginPath(); c.arc(0, -Hb - .27, .035, 0, TAU); c.fillStyle = gold; c.fill(); c.lineWidth = .016; c.stroke();
    c.fillStyle = '#F2C230'; c.fillRect(-.008, -Hb - .37, .016, .07); c.fillRect(-.03, -Hb - .345, .06, .016);
    // the band with jewels
    c.beginPath(); c.roundRect(-W - .01, -Hb, 2 * W + .02, Hb, .02); c.fillStyle = gold; c.fill(); c.lineWidth = .022; c.stroke();
    [[-W * .6, '#1F4FD8'], [0, '#E0182B'], [W * .6, '#1F4FD8']].forEach(([x, col]) => { c.beginPath(); c.ellipse(x, -Hb / 2, .03, .024, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = .012; c.stroke(); });
    c.restore();
  };
  // the black peci (songkok): a flat-topped oval cap, black velvet, ball-local px
  const peci = (c, r) => {
    c.save(); c.translate(.05 * r, -.9 * r); c.rotate(.1); c.scale(r, r); c.lineJoin = 'round';
    const Wb = .5, Wt = .44, H = .26, e = .07;
    c.beginPath(); c.moveTo(-Wb, 0); c.lineTo(-Wt, -H); c.ellipse(0, -H, Wt, e, 0, PI, 0); c.lineTo(Wb, 0); c.ellipse(0, 0, Wb, e * 1.15, 0, 0, PI); c.closePath();
    const g = c.createLinearGradient(-Wb, 0, Wb, 0); g.addColorStop(0, '#060606'); g.addColorStop(.3, '#2B2B2E'); g.addColorStop(.55, '#151517'); g.addColorStop(1, '#050505');
    c.fillStyle = g; c.fill(); c.lineWidth = .025; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(0, -H, Wt, e, 0, 0, TAU); c.fillStyle = '#26262A'; c.fill(); c.lineWidth = .02; c.stroke();
    c.beginPath(); c.ellipse(-.12, -H - .005, .16, .025, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
    c.restore();
  };
  const hatLayer = f => (c, r) => f(c, r);
  function finale(c, s, T, xIn) {
    const e1 = ease.o(seg(s, MC_IN, MC_IN + TR)), out = ease.i(seg(s, RIP, MC_END));
    const pull = sm(s, CL_GRAB, CL_GRAB + .25) * (s < RIP ? 1 : 1 - out);
    const tug = s > CL_GRAB ? sin(PI * (s - CL_GRAB) / BEAT) * pull : 0;   // who is winning — swaps on every beat
    const squish = sm(s, MC_LOOK - .1, MC_LOOK + .12) * (1 - sm(s, CL_GRAB - .12, CL_GRAB + .05));
    const dk = dkOf(5, s);
    // POLAND rising (behind everything) — the loop into frame 0
    if (s > MC_END - TRL) { const k = ease.o(seg(s, MC_END - TRL, MC_END)); FUF.ball(c, heroBall(0, T - END, T, 540, GY + 1000 * (1 - k), R)); }
    // MONACO
    const back = sm(s, CL_GRAB - .12, CL_GRAB + .05);   // from nose to nose back to the tug stance
    const rM = lerp(R, RP, e1), xM = (xIn ?? lerp(540, PX + 15 - 5 * back, e1)) + 10 * squish - 10 * pull + 12 * tug - 1100 * out, br = breathe(T, 5);
    const m = { id: 'MC', x: xM, y: lerp(GY, PGY, e1), r: rM, t: T, sx: 1 - br, sy: 1 + br, rot: 0, air: 0, look: [-.2, -.15], brow: 'sly', lid: .35, wide: 0, mouth: 'smugP', deep: .05, dark: .42,
      rim: `rgba(255,170,130,${.42 * (1 - .7 * dk)})`, inside: [], props: [], over: [hatLayer(crown)], flagDraw: (cc, rr) => { cc.save(); cc.scale(rr, rr); flagMC(cc); cc.restore(); darkLayer(dk)(cc, rr); } };
    const proud = sm(s, HIT(5), HIT(5) + .25) * (1 - e1); m.sx += .05 * proud; m.sy += .05 * proud; m.rot -= .07 * proud;   // chin up on the caption
    if (s >= HIT(5) && s < MC_LOOK) Object.assign(m, { brow: 'angry', browK: .9, lid: .3, look: [0, .05] });               // the hit: stern
    if (s >= MC_LOOK) { Object.assign(m, { mouth: 'flatP', brow: 'angry', browK: .7, lid: .15, look: [1, .25] }); m.sx -= .06 * squish; m.sy += .04 * squish; }   // looks at INDONESIA's flag
    if (s >= CL_DROP) Object.assign(m, { look: [.55, -.8 + 1.2 * seg(s, CL_DROP, CL_GRAB)] });   // follows the falling cloth
    if (s >= CL_GRAB) { Object.assign(m, { mouth: 'puffP', brow: 'angry', browK: 1.2, lid: .1, look: [.8, .3] }); m.inside.push(angryTop(pull)); m.rot -= .1 * pull - .05 * tug; m.sy -= .04 * pull; m.sx += .03 * pull; }
    if (out > 0) { m.rot -= 2.2 * out; m.air += 90 * sin(PI * out); Object.assign(m, { wide: 1, dots: true }); }
    m.props.push(ownMouth(m.mouth));
    // INDONESIA
    let ib = null;
    if (s >= MC_IN) {
      const xI = lerp(1400, 1080 - PX - 15 + 5 * back, e1) - 10 * squish + 10 * pull + 12 * tug + 1100 * out, bi = breathe(T, 6);
      ib = { id: 'ID', x: xI, y: PGY, r: RP, t: T, sx: 1 - bi, sy: 1 + bi, rot: .25 * (1 - e1), air: 110 * sin(PI * e1), look: [-1, -.1], brow: 'sly', lid: .1, wide: 0, mouth: 'smileT', deep: .03, dark: .4,
        rim: 'rgba(255,170,130,.42)', inside: [blushK(.4)], props: [], over: [hatLayer(peci)], flagDraw: (cc, rr) => { cc.save(); cc.scale(rr, rr); flagID(cc); cc.restore(); } };
      if (s >= MC_LOOK) { Object.assign(ib, { mouth: 'hmP', brow: 'up', lid: 0, wide: .3, look: [-1, .25] }); ib.sx -= .06 * squish; ib.sy += .04 * squish; }
      if (s >= CL_DROP) Object.assign(ib, { look: [-.55, -.8 + 1.2 * seg(s, CL_DROP, CL_GRAB)] });
      if (s >= CL_GRAB) { Object.assign(ib, { mouth: 'pressP', brow: 'angry', browK: 1, wide: 0, look: [-.8, .3] }); ib.inside.push(angryTop(pull * .8)); ib.rot += .1 * pull + .05 * tug; ib.sy -= .04 * pull; ib.sx += .03 * pull; }
      if (out > 0) { ib.rot += 2.2 * out; ib.air += 90 * sin(PI * out); Object.assign(ib, { wide: 1, dots: true }); }
      ib.props.push(ownMouth(ib.mouth));
    }
    FUF.ball(c, m); if (ib) FUF.ball(c, ib);
    // the cloth and the hands (in front of both)
    if (s >= CL_DROP && ib) {
      const hy = PCY + .5 * RP;
      const hL = [m.x + .4 * RP, hy - m.air], hR = [ib.x - .4 * RP, hy - ib.air];
      const grab = seg(s, CL_GRAB - .1, CL_GRAB);
      cloth(c, s, T, hL, hR, out);
      if (grab > 0) {
        for (const [bb, hp, sd] of [[m, hL, 1], [ib, hR, -1]]) {
          const bc = [bb.x, bb.y - bb.air - RP], k = ease.o(grab), hx = lerp(bc[0] + sd * 1.05 * RP, hp[0], k), hyy = lerp(bc[1] + .1 * RP, hp[1], k);
          c.save(); c.translate(bc[0], bc[1]); GLV(c, sd * .84 * RP, .35 * RP, hx - bc[0], hyy - bc[1], .3 * RP, sd > 0 ? .3 : PI - .3, 'fist', { bend: sd * -18 }); c.restore();
        }
      }
    }
    // the labels under the pair
    const la = seg(s, MC_IN + TR - .1, MC_IN + TR + .15) * (1 - seg(s, RIP, RIP + .12));
    if (la > 0 && ib) { c.save(); c.globalAlpha *= la; ART.txt(c, 'MONACO', m.x, PGY + 60, { size: 40, stroke: 10, fill: '#FFFFFF' }); ART.txt(c, 'INDONESIA', Math.min(770, ib.x), PGY + 60, { size: 40, stroke: 10, fill: '#FFFFFF' }); c.restore(); }
  }
  // the red-white cloth: falls fluttering from above, then stretched between the two fists (top edge in the fists, hanging down); on the rip it tears in two
  const CL_H = 155;
  function cloth(c, s, T, hL, hR, out) {
    const fall = seg(s, CL_DROP, CL_GRAB), H = CL_H;
    c.save(); c.lineJoin = 'round';
    if (fall < 1) {   // falling: a fluttering sheet
      const e = ease.i(fall), cx = 540 + 30 * sin(fall * 7), cy = lerp(620, hL[1] + H / 2 - 18, e), w = lerp(260, 470, ease.i(seg(fall, .7, 1))) + 20 * sin(fall * 9), rot = .45 * sin(fall * 6) * (1 - fall);
      c.translate(cx, cy); c.rotate(rot); clothPiece(c, -w / 2, w / 2, 0, H, T, 0, 0, 0);
      if (window.TL) TL.obj(c, 'cloth', 0, 0, w / 2);
      c.restore(); return;
    }
    const pull = sm(s, CL_GRAB, CL_GRAB + .25), neck = 26 * pull + 6 * sin(T * 11) * pull, x0 = hL[0] - 100, x1 = hR[0] + 100, y = (hL[1] + hR[1]) / 2 + H / 2 - 18;
    if (out <= 0) { clothPiece(c, x0, x1, y, H, T, neck, 0, 0); if (window.TL) { TL.box(c, 'cloth_band', x0, y - H / 2, x1, y + H / 2); TL.obj(c, 'cloth', (x0 + x1) / 2, y, H / 2); } }
    else { const hw = 185 * (1 - .25 * out); clothPiece(c, x0, x0 + hw, y + 40 * out, H, T, 0, -1, out); clothPiece(c, x1 - hw, x1, y + 40 * out, H, T, 0, 1, out); }
    c.restore();
  }
  // a piece of cloth from x0 to x1 centred at y; neck = how much the middle thins; tear = which end is torn (-1 right end, 1 left end)
  function clothPiece(c, x0, x1, y, H, T, neck, tear, out) {
    const N = 24, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(x0, x1, u), w = 7 * sin(u * 9 + T * 12) * (1 - out), nk = neck * sin(PI * u) * (tear ? 0 : 1);
      top.push([x, y - H / 2 + nk + w]); bot.push([x, y + H / 2 - nk + w]); }
    const P = new Path2D(); top.forEach(([x, yy], i) => i ? P.lineTo(x, yy) : P.moveTo(x, yy));
    if (tear === -1) for (let k = 0; k <= 6; k++) P.lineTo(x1 + (k % 2 ? 14 : -6), lerp(top[N][1], bot[N][1], k / 6));
    for (let i = N; i >= 0; i--) P.lineTo(bot[i][0], bot[i][1]);
    if (tear === 1) for (let k = 0; k <= 6; k++) P.lineTo(x0 + (k % 2 ? -14 : 6), lerp(bot[0][1], top[0][1], k / 6));
    P.closePath();
    c.save(); c.shadowColor = 'rgba(10,0,25,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 10; c.fillStyle = WH; c.fill(P); c.restore();
    c.save(); c.clip(P);
    const mt = new Path2D(); top.forEach(([x, yy], i) => i ? mt.lineTo(x, yy) : mt.moveTo(x, yy)); for (let i = N; i >= 0; i--) mt.lineTo(top[i][0], (top[i][1] + bot[i][1]) / 2); mt.closePath();
    c.fillStyle = ID_R; c.fill(mt);
    const g = c.createLinearGradient(x0, 0, x1, 0); for (let k = 0; k <= 12; k++) { const v = sin(k * 1.4 + T * 6); g.addColorStop(k / 12, v > 0 ? `rgba(255,255,255,${.16 * v})` : `rgba(40,0,20,${.18 * -v})`); }
    c.fillStyle = g; c.fillRect(x0 - 30, y - H, x1 - x0 + 60, 2 * H);
    c.restore();
    c.lineWidth = 5; c.strokeStyle = INK; c.stroke(P);
  }

  // ======================================================================================================================
  // BACKGROUND — saturated, depth, a warm key light behind the ball (the red-white glow), slow rays, bokeh, a lit floor; own hue per country
  // ======================================================================================================================
  const BOKEH = Array.from({ length: 18 }, (_, i) => ({ x: hash(i * 3 + 1) * 1080, y: hash(i * 5 + 2) * 1920, r: 30 + 100 * hash(i * 7 + 3), dh: [-30, 25, 50, -15][i % 4], sp: 10 + 16 * hash(i * 11), a: .14 + .2 * hash(i * 13) }));
  function background(c, hue, T, al = 1, GY = GY0) {
    if (al <= 0) return; c.save(); c.globalAlpha = al;
    const g = c.createLinearGradient(0, 0, 160, 1920);
    g.addColorStop(0, `hsl(${hue},62%,48%)`); g.addColorStop(.5, `hsl(${hue + 16},68%,32%)`); g.addColorStop(1, `hsl(${hue + 30},72%,14%)`);
    c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320);
    let rg = c.createRadialGradient(540, CY - 80, 60, 540, CY - 80, 1000);
    rg.addColorStop(0, 'rgba(255,226,196,.6)'); rg.addColorStop(.3, 'rgba(255,140,110,.26)'); rg.addColorStop(.7, `hsla(${hue},90%,62%,.08)`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg; c.fillRect(-200, -200, 1480, 2320);
    c.globalCompositeOperation = 'lighter';
    c.save(); c.translate(540, CY - 80); c.rotate(T * .07);
    for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); const gr = c.createLinearGradient(0, 0, 1150, 0); gr.addColorStop(0, `rgba(255,222,190,${k % 2 ? .07 : .11})`); gr.addColorStop(1, 'rgba(255,222,190,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.lineTo(1200, -90); c.lineTo(1200, 90); c.closePath(); c.fill(); }
    c.restore();
    for (const b of BOKEH) { const y = ((b.y - b.sp * T) % 2100 + 2100) % 2100 - 90, x = b.x + 30 * sin(T * .35 + b.y), r = b.r * (1 + .06 * sin(T * 1.3 + b.x));
      const bg = c.createRadialGradient(x, y, r * .55, x, y, r); bg.addColorStop(0, `hsla(${hue + b.dh},95%,78%,${b.a * .55})`); bg.addColorStop(.8, `hsla(${hue + b.dh},95%,80%,${b.a * .7})`); bg.addColorStop(1, `hsla(${hue + b.dh},95%,80%,0)`);
      c.fillStyle = bg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    // the floor: a darker band below the horizon + a warm light pool under the ball
    const fg = c.createLinearGradient(0, GY - 60, 0, 1920); fg.addColorStop(0, 'rgba(10,0,30,0)'); fg.addColorStop(.25, 'rgba(10,0,30,.28)'); fg.addColorStop(1, 'rgba(10,0,30,.5)');
    c.fillStyle = fg; c.fillRect(-200, GY - 60, 1480, 600);
    rg = c.createRadialGradient(540, GY + 10, 30, 540, GY + 10, 640); rg.addColorStop(0, 'rgba(255,232,210,.3)'); rg.addColorStop(1, 'rgba(255,232,210,0)');
    c.save(); c.translate(540, GY + 10); c.scale(1, .24); c.translate(-540, -(GY + 10)); c.fillStyle = rg; c.fillRect(-200, GY - 700, 1480, 1400); c.restore();
    c.restore();
  }

  // ======================================================================================================================
  // HEADER — the title (frame 0 → end) and the row «<flag> NAME» / «= <ID flag> INDONESIA»
  // ======================================================================================================================
  const ASP = { PL: 8 / 5, JP: 1.5, AT: 1.5, SG: 1.5, BH: 5 / 3, MC: 1.25, ID: 1.5 };
  function mini(c, code, x, y, h) {
    const w = h * ASP[code]; c.save(); c.translate(x, y);
    c.save(); c.shadowColor = 'rgba(10,0,30,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    const half = (top, bot) => { c.fillStyle = bot; c.fillRect(0, 0, w, h); c.fillStyle = top; c.fillRect(0, 0, w, h / 2); };
    if (code === 'PL') half(WH, PL_R);
    else if (code === 'ID') half(ID_R, WH);
    else if (code === 'MC') half(MC_R, WH);
    else if (code === 'JP') { c.fillStyle = WH; c.fillRect(0, 0, w, h); c.fillStyle = JP_R; c.beginPath(); c.arc(w / 2, h / 2, .3 * h, 0, TAU); c.fill(); }
    else if (code === 'AT') { c.fillStyle = AT_R; c.fillRect(0, 0, w, h); c.fillStyle = WH; c.fillRect(0, h / 3, w, h / 3); }
    else if (code === 'SG') { half(SG_R, WH); c.fillStyle = WH; c.beginPath(); c.arc(.27 * h, .25 * h, .16 * h, 0, TAU); c.arc(.33 * h, .25 * h, .135 * h, 0, TAU, true); c.fill('evenodd');
      for (let k = 0; k < 5; k++) { const a = -PI / 2 + k * TAU / 5; starP(c, .37 * h + .07 * h * cos(a), .25 * h + .07 * h * sin(a), .03 * h); c.fill(); } }
    else if (code === 'BH') { c.fillStyle = BH_R; c.fillRect(0, 0, w, h); c.fillStyle = WH; c.beginPath(); c.moveTo(0, 0); for (let k = 0; k < 5; k++) { c.lineTo(.2 * w, k * h / 5); c.lineTo(.32 * w, (k + .5) * h / 5); } c.lineTo(.2 * w, h); c.lineTo(0, h); c.closePath(); c.fill(); }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.14)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.restore();
    c.lineWidth = Math.max(3, h * .08); c.strokeStyle = INK; c.strokeRect(0, 0, w, h);
    if (window.TL) TL.overlay(c, 'mini_' + code, 0, 0, w, h);
    c.restore(); return w;
  }
  const tw = (c, s, size) => { c.save(); c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; const w = c.measureText(s).width; c.restore(); return w; };
  // a line «[icon] TEXT» or «TEXT [icon]» centred at x = 540
  function iconLine(c, parts, y, size, fill, sc = 1) {
    const ih = size * .82, gap = size * .28; let W = 0; const ws = parts.map(p => p.icon ? ih * ASP[p.icon] : tw(c, p.text, size)); W = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
    c.save(); c.translate(540, y); c.scale(sc, sc); let x = -W / 2;
    parts.forEach((p, k) => { if (p.icon) mini(c, p.icon, x, -ih / 2, ih); else ART.txt(c, p.text, x + ws[k] / 2, 0, { size, stroke: size * .2, fill }); x += ws[k] + gap; });
    c.restore();
  }
  // the title: 2 lines across the width inside the safe zone (x 130…950, overlay_check) (fix1), the same size on both lines
  let TSZ = 0;
  const titleSize = c => { if (!TSZ) { const ih = .82, gap = .28, w1 = tw(c, 'SIMILAR FLAGS TO', 100) / 100, w2 = (tw(c, 'INDONESIA', 100) / 100) + gap + ih * ASP.ID; TSZ = Math.floor(780 / Math.max(w1, w2)); } return TSZ; };
  const TY1 = 142, TY2 = 244;
  function title(c, ks) {
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const z = titleSize(c);
    ART.txt(c, 'SIMILAR FLAGS TO', 540, TY1, { size: z, stroke: z * .2, fill: '#FFFFFF' });
    iconLine(c, [{ text: 'INDONESIA' }, { icon: 'ID' }], TY2, z, '#FFFFFF');
    c.restore();
  }
  const ROW1 = 376, ROW2 = 472;
  function captions(c, ks, i, s, dx, al = 1) {
    if (al <= 0) return; c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha *= al; c.translate(dx, 0);
    iconLine(c, [{ icon: CS[i].code }, { text: CS[i].name }], ROW1, 62, '#FFFFFF');
    const p = POP(i); if (s >= p) { const u = seg(s, p, p + .3); iconLine(c, [{ text: '=' }, { icon: 'ID' }, { text: 'INDONESIA' }], ROW2 + 60 * (1 - ease.o(u)), 60, '#FFE14D', Math.max(.01, ease.back(u))); }
    c.restore();
  }

  // ======================================================================================================================
  // CAMERA — a slow push +3.5 % during the transformation (easeInOut), a PUNCH on the hit (+8 %, Poland +5 %) and back; back to 1 on the change.
  // Finale: punch on Monaco's hit (beat 1), punches +6 % on beats 3 and 4 of the tug, +8 % on the rip (beat 5).
  // ======================================================================================================================
  const punch = (dh, a) => dh < 0 ? 0 : a * (dh < .04 ? dh / .04 : exp(-(dh - .04) * 9));
  function camZ(i, s) {
    let z = 1; const m = MORPH[i];
    if (m) z += .035 * ease.io(seg(s, m[0], m[1]));
    if (i < 5) return z + punch(s - HIT(i), LIGHT(i) ? .05 : .08);
    return z + punch(s - HIT(5), .08) * (1 - seg(s, MC_IN, MC_IN + .2)) + punch(s - CL_GRAB, .06) + punch(s - 4 * BEAT, .06) + punch(s - RIP, .08);
  }

  // ======================================================================================================================
  // THE HIT — RGB split (red / cyan copies ±6 px under the ball, screen) + a white flash on top; the dark vignette (centre ≈ 70 %, edges near black)
  // ======================================================================================================================
  const OFF = [];
  const off = (k, W, H) => { let o = OFF[k]; if (!o) o = OFF[k] = document.createElement('canvas'); if (o.width !== W || o.height !== H) { o.width = W; o.height = H; } return o; };
  function rgbSplit(c, ks, k, fn) {
    const W = c.canvas.width, H = c.canvas.height, O = off(0, W, H), o = O.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(ks, 0, 0, ks, 0, 0);
    const keep = window.TL; window.TL = null; try { fn(o); } finally { window.TL = keep; }   // the copies are not registered in the timeline
    for (const [n, col, dx] of [[1, '#FF0000', -6], [2, '#00FFFF', 6]]) {
      const Q = off(n, W, H), q = Q.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(O, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-in'; q.drawImage(O, 0, 0); q.globalCompositeOperation = 'source-over';
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .9 * k; c.globalCompositeOperation = 'screen'; c.drawImage(Q, dx * ks, 0); c.restore();
    }
  }
  function darkVignette(c, ks, k) {
    if (k <= 0) return; c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha = k;
    c.translate(540, CY - 60); c.scale(1, 1920 / 1080);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 700); g.addColorStop(0, 'rgba(0,0,0,.04)'); g.addColorStop(.38, 'rgba(0,0,0,.1)'); g.addColorStop(.55, 'rgba(0,0,0,.5)'); g.addColorStop(.8, 'rgba(0,0,0,.88)'); g.addColorStop(1, 'rgba(0,0,0,.97)');
    c.fillStyle = g; c.fillRect(-700, -700, 1400, 1400); c.restore();
  }

  // ======================================================================================================================
  // FRAME
  // ======================================================================================================================
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    const i = idxAt(T), s = T - start(i), chg = i > 0 && s < TR ? ease.io(s / TR) : -1, loop = i === 5 ? sm(T, END - TRL, END) : 0;
    let z = camZ(i, s); if (chg >= 0) z = lerp(camZ(i - 1, T - start(i - 1)), 1, chg);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(z);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    background(c, CS[i].hue, T, 1, i === 5 ? lerp(GY, PGY, ease.io(seg(s, MC_IN, MC_IN + TR))) : GY);
    if (chg >= 0) background(c, CS[i - 1].hue, T, 1 - chg);
    if (loop > 0) background(c, CS[0].hue, T, loop);
    const scene = cc => {
      cc.save(); cc.translate(540, CY); cc.scale(z, z); cc.translate(-540, -CY);
      if (chg >= 0) { const o = i - 1, so = T - start(o); ballDraw(cc, heroBall(o, so, T, 540 - 1100 * chg, GY, R)); }
      const xIn = chg >= 0 ? 1640 - 1100 * chg : null;
      if (i === 5) finale(cc, s, T, xIn);
      else { const b = heroBall(i, s, T, xIn ?? 540, GY, R); if (chg >= 0) { b.rot -= .22 * sin(PI * chg); b.sx += .05 * sin(PI * chg); b.sy -= .04 * sin(PI * chg); } ballDraw(cc, b); }
      cc.restore();
    };
    const gl = Math.max(glitchOf(i, s), i === 5 && s >= RIP && s < RIP + .12 ? 1 - (s - RIP) / .12 : 0);
    if (gl > 0) rgbSplit(c, ks, gl, scene);
    scene(c);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 1000, 640, 540, 1000, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,0,24,.45)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    darkVignette(c, ks, chg >= 0 ? dkOf(i - 1, T - start(i - 1)) * (1 - chg) : dkOf(i, s));
    if (chg >= 0) captions(c, ks, i - 1, T - start(i - 1), -1100 * chg);
    captions(c, ks, i, s, chg >= 0 ? 1100 * (1 - chg) : 0, 1 - loop);
    if (loop > 0) captions(c, ks, 0, T - END, 0, loop);
    title(c, ks);
    if (gl > 0) { c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(255,255,255,${.55 * gl})`; c.fillRect(0, 0, 1080, 1920);
      const w = c.createRadialGradient(540, CY, 100, 540, CY, 700); w.addColorStop(0, `rgba(255,250,240,${.35 * gl})`); w.addColorStop(1, 'rgba(255,250,240,0)'); c.fillStyle = w; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  }

  // ======================================================================================================================
  // TIMELINE META (stop-list / must_see)
  // ======================================================================================================================
  const f3 = v => +v.toFixed(3);
  const tlMeta = () => {
    const scenes = [1, 2, 3, 4, 5].map(i => f3(start(i))).concat([f3(start(5) + MC_IN)]),   // the finale by meaning: «MONACO = INDONESIA» | «INDONESIA comes in + the cloth»
      actions = [], effects = [], mustSee = [];
    CS.forEach((C_, i) => { const t0 = start(i), m = MORPH[i];
      if (m) actions.push({ start: f3(t0 + m[0]), end: f3(t0 + m[1]), name: `${C_.code}_flag_to_ID` });
      if (i) effects.push({ start: f3(t0), end: f3(t0 + TR), name: `change_${C_.code}` });
      effects.push({ start: f3(t0 + POP(i)), end: f3(t0 + POP(i) + .32), name: `pop_${C_.code}` });
      mustSee.push({ id: C_.code, from: f3(t0 + (i ? TR : 0)), to: f3(i === 5 ? t0 + MC_IN : fin(i)), name: `${C_.name} ball (flag)` }); });
    actions.push({ start: f3(Bt(3)), end: f3(Bt(5)), name: 'PL_reacts_shock_hands' });   // one reaction chain; its emotion clicks are effects (§6: ~0.1 s)
    effects.push({ start: f3(Bt(3)), end: f3(Bt(3) + .34), name: 'PL_shock_hop' }, { start: f3(Bt(4)), end: f3(Bt(4) + .25), name: 'PL_hands_click' });
    [1, 2, 3, 4, 5].forEach(i => effects.push({ start: f3(start(i) + HIT(i)), end: f3(start(i) + HIT(i) + .12), name: `hit_glitch_${CS[i].code}` }));
    const t5 = start(5);
    actions.push({ start: f3(t5 + MC_IN), end: f3(t5 + RIP), name: 'ID_enters_nose_to_nose_cloth_tug' });
    effects.push({ start: f3(t5 + CL_GRAB), end: f3(t5 + CL_GRAB + .25), name: 'grab_punch' }, { start: f3(t5 + 4 * BEAT), end: f3(t5 + 4 * BEAT + .25), name: 'tug_punch' });
    effects.push({ start: f3(t5 + RIP), end: f3(END), name: 'rip_flash_fly_out_loop' }, { start: f3(start(1) + 1.25), end: f3(start(1) + 1.5), name: 'JP_burst' }, { start: f3(start(3) + SG_L), end: f3(start(3) + SG_L + .3), name: 'SG_sneeze' });
    mustSee.push({ id: 'ID', from: f3(t5 + MC_IN + TR), to: f3(t5 + RIP), name: 'INDONESIA ball' }, { id: 'cloth', from: f3(t5 + CL_GRAB), to: f3(t5 + RIP), name: 'the cloth', key: true });
    return { end: f3(END), cuts: [], scenes, firstEvent: 0, title: { present: true, required: true }, speech: [], actions, effects, mustSee };
  };

  // the flag alone (no ball shading) — for the Indonesia check (d2/sim_check.mjs)
  // s = real local time (braked inside, as on the ball); the darkening is a separate layer on top, not part of the flag
  function flagOnly(c, code, s, size) { const i = CS.findIndex(q => q.code === code), f = code === 'ID' ? flagID : CS[i].flag, w = i >= 0 ? warp(i, s) : s;
    c.save(); c.translate(size / 2, size / 2); c.beginPath(); c.arc(0, 0, size / 2, 0, TAU); c.clip(); c.scale(size / 2, size / 2); f(c, w); c.restore(); }

  return { draw, END, tlMeta, BEAT, B0, Bt, CS, start, fin, POP, HIT, MORPH, TR, TRACK0, flagOnly, MC_IN, CL_DROP, CL_GRAB, RIP };
})();
