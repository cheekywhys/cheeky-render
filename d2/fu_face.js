// d2/fu_face.js — fusion_1 fix1: the «grown-up» countryball (owner's reference tasks/fusion_1_ref/ussr_brutal_ref.jpg):
// almond eyes with a heavy upper lid and a folded brow, a crease under the eye; wide grins with separate teeth (no fangs) and
// cheek folds; volume (dark side 30–45 %, warm rim light from the fire, a top highlight), an outline of varying thickness,
// slightly deepened flag colours. Also cream gloves with real fingers. Replaces FUA.ball (same options + new ones).
// Measuring (window.FU_KEY): every ball with b.measure renders itself once more with the flag as pure magenta and logs the share
// of the flag left visible (props/outfit on top, the face not counted) → window.FU_SHARE[id] = { all, noHand }.
window.FUF = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos;
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };

  function ball(c, b) {
    const r = b.r, sx = b.sx || 1, sy = b.sy || 1, look = b.look || [0, 0];
    const rot = (b.rot || 0) + (b.t != null && !b.keyMode ? .014 * sin(b.t * 2.6 + b.x * .013) + .007 * sin(b.t * 4.3 + 1.7) : 0);
    if (window.FU_LOG && !b.keyMode) window.FU_LOG.push({ id: b.id, k: [b.x, b.y - (b.air || 0), r, sx, sy, rot, look[0], look[1], ...(b.jit || [0, 0]), b.lid || 0, b.lidL ?? -1, b.lidR ?? -1, b.mouth || '', b.mouthK ?? 1, b.mt ?? 0].map(v => typeof v === 'number' ? +v.toFixed(4) : v).join(',') });
    if (window.FU_KEY && b.measure && !b.keyMode) measure(b);
    if (b.shadow !== 0 && !b.keyMode) { c.save(); c.globalAlpha = (b.shadow ?? 1) * cl(1 - (b.air || 0) / (r * 3)); const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * .95); g.addColorStop(0, 'rgba(5,0,15,.5)'); g.addColorStop(1, 'rgba(5,0,15,0)'); c.fillStyle = g; c.translate(b.x, b.y); c.scale(1, .2); c.beginPath(); c.arc(0, 0, r * .95, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.translate(b.x, b.y - (b.air || 0)); c.rotate(rot); c.scale(sx, sy); c.translate(0, -r);
    if (window.TL && !b.keyMode) TL.ball(c, { id: b.id, r, face: !b.noFace || b.tlMouth != null, key: [b.x, b.y - (b.air || 0), r, sx, sy, rot, look[0], look[1], ...(b.jit || [0, 0]), b.lid || 0, b.lidL ?? -1, b.lidR ?? -1, b.mouthK ?? 1, b.mt ?? 0].map(v => +(+v || 0).toFixed(4)).join(',') + (b.mouth || '') + (b.tlMouth || '') + (b.tlEyes || ''),
      mouth: b.noFace ? (b.tlMouth ?? null) : b.mouth || '', eyes: b.noFace ? (b.tlEyes ?? null) : [b.brow || '', b.wide ? 'wide' : '', b.happy ? 'happy' : '', b.dizzy ? 'dizzy' : '', (b.squint || 0) > .3 ? 'squint' : ''].join('|') });
    // b.faceOff / FUA.FACEOFF[id] (arena library, 12.12): the whole face moved by [dx, dy]·r for flags whose emblem sits under the face (BR, PT); default none
    const fo = b.faceOff || (window.FUA && FUA.FACEOFF && FUA.FACEOFF[b.id]) || null, fdx = fo ? fo[0] : 0, fdy = fo ? fo[1] : 0;
    if (window.FU_GEO && !b.keyMode) { const m = c.getTransform(), P = (x, y) => [m.a * (x + fdx * r) + m.c * (y + fdy * r) + m.e, m.b * (x + fdx * r) + m.d * (y + fdy * r) + m.f];
      window.FU_GEO.push({ id: b.id, c: P(0, 0), r: r * Math.hypot(m.a, m.b), face: b.noFace ? [] : [P(-.3 * r, -.12 * r), P(.3 * r, -.12 * r), P(0, .45 * r)] }); }
    for (const pr of b.under || []) pr(c, r, b);
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    if (b.keyMode) { c.fillStyle = '#FF00FF'; c.fillRect(-r, -r, 2 * r, 2 * r); }
    else {
      if (b.flagDraw) b.flagDraw(c, r, b);
      else { const fw = 2 * r * (FUA.BALLW[b.id] || Math.max(1, FUA.ASP[b.id] * .82)); FUA.FLAG[b.id](c, -fw / 2 + (b.fx || 0) * r, -r, fw, 2 * r, Object.assign({ ball: true }, b.flagO || {})); }
      if (b.pattern) b.pattern(c, r, b);
      // deeper flag colours, then the volume: light from the upper left, the dark side lower right (≈40 %)
      c.fillStyle = `rgba(30,6,24,${b.deep ?? .12})`; c.fillRect(-r, -r, 2 * r, 2 * r);
      const sh = c.createRadialGradient(-.42 * r, -.48 * r, .1 * r, -.12 * r, -.12 * r, 1.25 * r);
      sh.addColorStop(0, 'rgba(255,250,240,.24)'); sh.addColorStop(.42, 'rgba(0,0,0,0)'); sh.addColorStop(.8, 'rgba(20,5,30,.28)'); sh.addColorStop(1, `rgba(15,0,25,${b.dark ?? .46})`);
      c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
      if (b.rim) {   // warm rim light from the fire below (lower edge, both sides)
        c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(0, -.3 * r, r * .85, 0, -.1 * r, r * 1.12); g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(1, b.rim);
        c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
      if (b.pale > 0) { c.fillStyle = `rgba(235,240,250,${.55 * b.pale})`; c.fillRect(-r, -r, 2 * r, 2 * r); }
      if (b.fear > 0) { const g = c.createLinearGradient(0, -r, 0, -r + 2 * r * (.3 + .35 * b.fear)); g.addColorStop(0, `rgba(70,60,110,${.85 * b.fear})`); g.addColorStop(1, 'rgba(70,60,110,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); }
      // top highlight: soft glow + a crisp streak
      c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(-.3 * r, -.66 * r, .42 * r, .18 * r, -.45, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.ellipse(-.6 * r, -.7 * r, .13 * r, .045 * r, -.8, 0, TAU); c.fill();
      for (const pr of b.inside || []) pr(c, r, b);
    }
    c.restore();
    // outline of varying thickness: thicker on the shadow side (lower right)
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r * 1.035, 0, TAU); c.arc(-.012 * r, -.014 * r, r * .992, 0, TAU, true); c.fill();
    for (const pr of b.mid || []) pr(c, r, b);
    // b.faceX (owner arena fix1): the face turned sideways (eyes + mouth shifted by faceX·r, a little narrower); b.halo: light underlay + thicker lines (dark flags)
    const fT = (f) => { if (!b.faceX && !fo) return f(); c.save(); if (fo) c.translate(fdx * r, fdy * r); if (b.faceX) { c.translate(b.faceX * r, 0); c.scale(1 - .25 * Math.abs(b.faceX), 1); } f(); c.restore(); };
    // b.ownFace (ball_emotions_sheet_1, 19.12): the face is drawn by b.over (d2/ball_rig.js E10), FUF skips its eyes and mouth but still logs b.mouth
    if (!b.noFace && !b.keyMode && !b.ownFace) fT(() => eyes(c, r, b, look));
    for (const pr of b.props || []) pr(c, r, b);
    if (b.mouth && !b.noFace && !b.keyMode && !b.ownFace) fT(() => { if (b.halo) { const x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .36 * r + (b.mouthY || 0) * r + .05 * r; c.fillStyle = 'rgba(255,252,235,.62)'; c.beginPath(); c.ellipse(x0, y0, .33 * r, .19 * r, 0, 0, TAU); c.fill(); } mouth(c, r, b.mouth, b, b.t || 0); });
    if (!b.keyNoOver) for (const pr of b.over || []) pr(c, r, b);
    c.restore();
  }
  // flag share: the same ball, frontal, unscaled, flag = magenta; count magenta inside the circle (with / without the hand layer)
  let MC = null;
  function measure(b) {
    const S = Math.ceil(b.r * 3.2); if (!MC || MC.width < S) { MC = document.createElement('canvas'); MC.width = MC.height = S; }
    const m = MC.getContext('2d', { willReadFrequently: true }), cx = S / 2, res = {};
    for (const mode of ['all', 'noHand']) {
      m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, MC.width, MC.height);
      const LOG = window.FU_LOG, GEO = window.FU_GEO; window.FU_LOG = null; window.FU_GEO = null;
      ball(m, Object.assign({}, b, { x: cx, y: cx + b.r, air: 0, sx: 1, sy: 1, rot: 0, shadow: 0, keyMode: true, measure: false, keyNoOver: mode === 'noHand' }));
      window.FU_LOG = LOG; window.FU_GEO = GEO;
      const d = m.getImageData(0, 0, S, S).data; let tot = 0, mag = 0; const rr = b.r * .985;
      for (let y = Math.floor(cx - rr); y < cx + rr; y++) for (let x = Math.floor(cx - rr); x < cx + rr; x++) { if ((x - cx) ** 2 + (y - cx) ** 2 > rr * rr) continue; tot++; const i = (y * S + x) * 4; if (d[i] > 200 && d[i + 1] < 70 && d[i + 2] > 200) mag++; }
      res[mode] = +(mag / tot * 100).toFixed(1);
    }
    (window.FU_SHARE = window.FU_SHARE || {})[b.id] = res;
  }

  // ---------- eyes (fix2, owner 23:34): classic countryball eyes for everyone — a white eye, a small black pupil, no iris, no liner,
  // no shadows. Character comes from the lid cut (b.squint, b.lid/lidL/lidR, slant by the brow kind), the brows and the mouth.
  // b.heavy (USSR): a thick heavy lid line. b.wide 0..1 (shock: rounder, smaller pupils), b.happy / winkL / winkR = closed arcs,
  // b.brow / b.browL / b.browR: 'sly' (default) | 'angry' | 'up' | 'worried' | 'flat' | 'none', b.browK
  function eyes(c, r, b, look) {
    const es = b.eye || 1, wide = b.wide || 0, sq = b.squint ?? .15;
    for (const s of [-1, 1]) {
      if ((s < 0 && b.hideL) || (s > 0 && b.hideR)) continue;
      const lid = cl(s < 0 ? (b.lidL ?? b.lid ?? 0) : (b.lidR ?? b.lid ?? 0)), kind = (s < 0 ? b.browL : b.browR) || b.brow || 'sly', bk = b.browK ?? 1;
      const ex = s * .3 * r + look[0] * .05 * r, ey = -.12 * r + look[1] * .03 * r + (b.faceY || 0) * r;   // b.faceY (seven_one_1): eyes moved down (default 0)
      const W = .15 * r * es * (1 + .18 * wide), H = .19 * r * es * (1 + .1 * wide);
      const wink = s < 0 ? b.winkL : b.winkR;
      if (b.halo) { c.fillStyle = 'rgba(255,252,235,.62)'; c.beginPath(); c.ellipse(ex, ey, W + .075 * r, H + .075 * r, 0, 0, TAU); c.fill(); }
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK;
      if (b.pain > .5) {   // 18.12 (long_jungle_1): pain — eyes squeezed shut as chevrons > <, apex toward the nose
        c.lineWidth = .07 * r; c.beginPath(); c.moveTo(ex + s * W * 1.0, ey - H * .75); c.lineTo(ex - s * W * .9, ey); c.lineTo(ex + s * W * 1.0, ey + H * .75); c.stroke();
      } else if (b.dizzy > .5) {   // fix4: dizzy — a white eye with a turning spiral instead of the pupil
        const E = new Path2D(); E.ellipse(ex, ey, W, H, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(E);
        c.save(); c.clip(E); c.lineWidth = .028 * r; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 3 * TAU + s * (b.t || 0) * 9, rr = i / 40 * W * .9; i ? c.lineTo(ex + cos(a) * rr, ey + sin(a) * rr * H / W) : c.moveTo(ex, ey); } c.stroke(); c.restore();
        c.lineWidth = .036 * r; c.stroke(E);
      } else if (b.happy > .5 || lid > .92) {
        c.lineWidth = .062 * r; c.beginPath();
        if (b.happy > .5 || wink) c.arc(ex, ey + .07 * r, W * 1.1, Math.PI * 1.15, Math.PI * 1.85);
        else { c.moveTo(ex - W * 1.05, ey + .03 * r); c.quadraticCurveTo(ex, ey + .08 * r, ex + W * 1.05, ey + .03 * r); }
        c.stroke();
      } else {
        // the lid line: height from the squint, slant from the brow (angry: inner end lower; worried: outer end lower; sly: a little)
        const cut = -H * 1.05 + 2 * H * (.06 + .5 * sq) * (1 - wide) + lid * 1.9 * H;
        const sl = (kind === 'angry' ? .38 * bk : kind === 'worried' ? -.3 * bk : kind === 'sly' ? .14 : kind === 'flat' ? .05 : 0) * H;
        const ix = ex - s * W * 1.5, ox = ex + s * W * 1.5, iy = ey + cut + sl, oy = ey + cut - sl;
        const cutP = new Path2D(); cutP.moveTo(ix, iy); cutP.lineTo(ox, oy); cutP.lineTo(ox, ey + H * 2); cutP.lineTo(ix, ey + H * 2); cutP.closePath();
        const E = new Path2D(); E.ellipse(ex, ey, W, H, 0, 0, TAU);
        c.save(); c.clip(cutP);
        c.fillStyle = '#FFFFFF'; c.fill(E);
        const jt = b.jit || [0, 0], pr = .052 * r * es * (1 - .4 * wide) * (b.dots ? .55 : 1), px = ex + look[0] * W * .45 + s * .01 * r + jt[0], py = ey + .03 * r + look[1] * H * .4 + jt[1];
        c.save(); c.clip(E); c.fillStyle = INK; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.restore();
        c.lineWidth = (b.halo ? .058 : .036) * r; c.stroke(E);
        c.restore();
        // the lid edge across the eye (only where the cut is inside the eye)
        if (Math.min(iy, oy) > ey - H * .98) { c.save(); c.beginPath(); c.ellipse(ex, ey, W * 1.12, H * 1.12, 0, 0, TAU); c.clip();
          c.lineWidth = (b.heavy ? .07 : .045) * r; c.beginPath(); c.moveTo(ix, iy); c.lineTo(ox, oy); c.stroke(); c.restore(); }
      }
      // brow: a heavy tapered stroke
      if (kind !== 'none') {
        const browY = ey - H - .1 * r, inDrop = kind === 'angry' ? .09 * bk : kind === 'worried' ? -.08 * bk : kind === 'up' ? -.05 * bk : kind === 'flat' ? 0 : .03;
        const lift = kind === 'up' ? -.07 * bk : 0;
        const ix = ex - s * .16 * r, iy = browY + inDrop * r + lift * r, ox = ex + s * .22 * r, oy = browY - .04 * r + lift * r + (kind === 'worried' ? .06 * r * bk : 0) + (kind === 'flat' ? .03 * r : 0);
        c.fillStyle = INK; c.beginPath(); c.moveTo(ix, iy - .035 * r); c.quadraticCurveTo((ix + ox) / 2, (iy + oy) / 2 - .06 * r, ox, oy); c.quadraticCurveTo((ix + ox) / 2, (iy + oy) / 2 - .005 * r, ix, iy + .03 * r); c.closePath(); c.fill();
      }
    }
  }

  // ---------- mouths ----------
  // grinT: a wide grin with separate teeth and cheek folds; smirkT: lopsided evil grin (teeth); yellT: open shout with teeth + tongue;
  // biteT: open mouth, top + bottom teeth; chewT: closed, chewing, cheek bulge; smileT: closed confident smile with folds
  // ---------- pair mouths (fix4, owner 07.12 00:29: no toothy grin by default; every pair ball shows the emotion of its action) ----------
  // filled cartoon shapes, no teeth (except clenchP and the gulp), no chin line. gulpGeom = Angola's open gulp mouth (ball-local).
  const gulpGeom = (r, b) => { const k = b.mouthK ?? 1; return { x: (b.look || [0, 0])[0] * .08 * r, y: .36 * r + (b.mouthY || 0) * r + .06 * r * k, w: .2 * r * k, h: .17 * r * k }; };
  function cheeks(c, r, k) { c.fillStyle = `rgba(255,120,130,${.45 * k})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .3 * r, -.06 * r, .11 * r * k, .08 * r * k, 0, 0, TAU); c.fill(); }
    c.lineWidth = .026 * r; c.strokeStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .3 * r, -.06 * r, .14 * r * k, s > 0 ? -.9 : Math.PI - .5, s > 0 ? .5 : Math.PI + .9); c.stroke(); } }
  function mouthP(c, r, kind, b, t) {
    const k = b.mouthK ?? 1, x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .36 * r + (b.mouthY || 0) * r, D = '#4A0E1C', TG = '#E2566B';
    c.save(); c.translate(x0, y0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = (b.halo ? .065 : .045) * r;
    const fillStroke = (P, tongue) => { c.fillStyle = D; c.fill(P); if (tongue) { c.save(); c.clip(P); c.fillStyle = TG; c.beginPath(); c.ellipse(tongue[0], tongue[1], tongue[2], tongue[3], 0, 0, TAU); c.fill(); c.restore(); } c.stroke(P); };
    const P = new Path2D();
    if (kind === 'smugP') {   // confident closed lopsided smile + dimple (Mexico leads the dance)
      P.moveTo(-.2 * r, .02 * r); P.quadraticCurveTo(0, .05 * r, .22 * r, -.09 * r * k); P.quadraticCurveTo(.06 * r, .13 * r, -.2 * r, .02 * r); fillStroke(P);
      c.lineWidth = .028 * r; c.beginPath(); c.arc(.26 * r, -.1 * r * k, .05 * r, -.6, 1.4); c.stroke();
    } else if (kind === 'laughP') {   // laughing: a big open D, tongue
      P.moveTo(-.26 * r, -.04 * r); P.quadraticCurveTo(0, .0, .26 * r, -.04 * r); P.quadraticCurveTo(.22 * r, .3 * r * k, 0, .3 * r * k); P.quadraticCurveTo(-.22 * r, .3 * r * k, -.26 * r, -.04 * r); fillStroke(P, [0, .27 * r * k, .14 * r, .08 * r]);
    } else if (kind === 'wheeP') {   // «wheee!»: tall open U, big tongue
      P.moveTo(-.16 * r, -.06 * r); P.quadraticCurveTo(0, -.09 * r, .16 * r, -.06 * r); P.quadraticCurveTo(.17 * r, .36 * r * k, 0, .36 * r * k); P.quadraticCurveTo(-.17 * r, .36 * r * k, -.16 * r, -.06 * r); fillStroke(P, [0, .32 * r * k, .12 * r, .1 * r]);
    } else if (kind === 'puffP' || kind === 'pressP') {   // cheeks puffed: a tiny pursed mouth (puff) or pressed lips (press)
      cheeks(c, r, k);
      if (kind === 'puffP') { P.ellipse(0, .02 * r, .05 * r, .045 * r, 0, 0, TAU); fillStroke(P); }
      else { P.moveTo(-.1 * r, .02 * r); P.quadraticCurveTo(0, -.01 * r, .1 * r, .02 * r); P.quadraticCurveTo(0, .05 * r, -.1 * r, .02 * r); fillStroke(P); }
    } else if (kind === 'hmP') {   // «hm?»: a small mouth pushed to one side, tilted
      P.moveTo(-.02 * r, .04 * r); P.quadraticCurveTo(.07 * r, .0, .15 * r, -.03 * r); P.quadraticCurveTo(.08 * r, .07 * r, -.02 * r, .04 * r); fillStroke(P);
    } else if (kind === 'gaspP') {   // shocked big «O!»
      P.ellipse(0, .06 * r, .16 * r * k, .2 * r * k, 0, 0, TAU); fillStroke(P, [0, .2 * r * k, .1 * r, .06 * r]);
    } else if (kind === 'wavyP') {   // nervous wavy mouth (filled band, trembling); mouthK < 1 = pressed while gulping
      const wv = i => .025 * r * sin(i * 1.6 + t * 22) * (.6 + .4 * k), hh = .05 * r * k;
      P.moveTo(-.2 * r, wv(0)); for (let i = 1; i <= 10; i++) P.lineTo((-.2 + .04 * i) * r, wv(i) + (i % 2 ? -.025 : .025) * r);
      for (let i = 10; i >= 0; i--) P.lineTo((-.2 + .04 * i) * r, wv(i) + (i % 2 ? -.025 : .025) * r + hh); P.closePath(); fillStroke(P);
    } else if (kind === 'clenchP') {   // 10.12: was clenched teeth → now pressed lips + puffed cheeks (effort), no teeth
      cheeks(c, r, k); P.moveTo(-.14 * r, .02 * r); P.quadraticCurveTo(0, -.03 * r, .14 * r, .02 * r); P.quadraticCurveTo(0, .06 * r, -.14 * r, .02 * r); fillStroke(P);
    } else if (kind === 'sideTongueP') {   // 10.12: closed sly smile, the tongue poking out of one corner
      P.moveTo(-.2 * r, .0); P.quadraticCurveTo(0, .09 * r, .2 * r, -.04 * r); P.quadraticCurveTo(0, .04 * r, -.2 * r, .0); fillStroke(P);
      const tg = new Path2D(); tg.ellipse(.17 * r, .03 * r + .01 * r * sin(t * 6), .07 * r, .055 * r * k, .7, 0, TAU); c.fillStyle = TG; c.fill(tg); c.lineWidth = .03 * r; c.stroke(tg);
    } else if (kind === 'clenchOLD') {
      const w = .23 * r, h = .08 * r; P.roundRect(-w, -h, 2 * w, 2 * h, .05 * r); c.fillStyle = '#FBF6EA'; c.fill(P);
      c.save(); c.clip(P); c.strokeStyle = 'rgba(90,70,80,.8)'; c.lineWidth = .016 * r; c.beginPath(); c.moveTo(-w, 0); c.lineTo(w, 0); for (let i = 1; i < 6; i++) { c.moveTo(-w + 2 * w * i / 6, -h); c.lineTo(-w + 2 * w * i / 6, h); } c.stroke(); c.restore();
      c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(P);
    } else if (kind === 'flatP') {   // displeased flat mouth, corners down
      P.moveTo(-.18 * r, .05 * r); P.quadraticCurveTo(0, -.03 * r, .18 * r, .05 * r); P.quadraticCurveTo(0, .02 * r, -.18 * r, .05 * r); fillStroke(P);
    } else if (kind === 'tongueP') {   // cheeky smile with the tongue sticking out
      P.moveTo(-.2 * r, -.03 * r); P.quadraticCurveTo(0, .02 * r, .2 * r, -.03 * r); P.quadraticCurveTo(.15 * r, .13 * r, 0, .13 * r); P.quadraticCurveTo(-.15 * r, .13 * r, -.2 * r, -.03 * r); fillStroke(P);
      const tg = new Path2D(), ty = .1 * r; tg.moveTo(-.02 * r, ty); tg.lineTo(-.02 * r, ty + .12 * r * k); tg.arc(.07 * r, ty + .12 * r * k, .09 * r, Math.PI, 0, true); tg.lineTo(.16 * r, ty); tg.closePath();
      c.fillStyle = TG; c.fill(tg); c.lineWidth = .035 * r; c.stroke(tg); c.lineWidth = .02 * r; c.beginPath(); c.moveTo(.07 * r, ty + .02 * r); c.lineTo(.07 * r, ty + .12 * r * k); c.stroke();
    } else if (kind === 'ohP') {   // frightened tall trembling «o»
      const tw = 1 + .12 * sin(t * 55); P.ellipse(0, .04 * r, .07 * r * tw, .15 * r * k, 0, 0, TAU); fillStroke(P, [0, .14 * r * k, .05 * r, .04 * r]);
    } else if (kind === 'lickP') {   // greedy smile licking its lips
      P.moveTo(-.22 * r, -.03 * r); P.quadraticCurveTo(0, .02 * r, .22 * r, -.03 * r); P.quadraticCurveTo(.16 * r, .15 * r, 0, .15 * r); P.quadraticCurveTo(-.16 * r, .15 * r, -.22 * r, -.03 * r); fillStroke(P);
      const tx = -.13 * r + .08 * r * sin(t * 9); c.fillStyle = TG; c.beginPath(); c.ellipse(tx, -.04 * r, .08 * r, .055 * r, -.3, 0, TAU); c.fill(); c.lineWidth = .032 * r; c.stroke();
    } else if (kind === 'dizzyP') {   // woozy lopsided open mouth, tongue hanging to the side
      P.moveTo(-.18 * r, .02 * r); P.quadraticCurveTo(-.05 * r, -.05 * r, .1 * r, .03 * r); P.quadraticCurveTo(.2 * r, .08 * r, .15 * r, .14 * r); P.quadraticCurveTo(0, .2 * r, -.18 * r, .02 * r); fillStroke(P);
      c.fillStyle = TG; c.beginPath(); c.ellipse(.15 * r, .16 * r + .02 * r * sin(t * 12), .06 * r, .08 * r, -.5, 0, TAU); c.fill(); c.lineWidth = .03 * r; c.stroke();
    } else if (kind === 'gulpT') {   // Angola's greedy wide-open gulp: teeth top and bottom, tongue (teeth allowed — that is the point)
      const g = gulpGeom(r, b); c.restore(); c.save(); c.lineJoin = 'round'; c.strokeStyle = INK;
      P.ellipse(g.x, g.y, g.w, g.h, 0, 0, TAU); c.fillStyle = '#2A0610'; c.fill(P);
      c.save(); c.clip(P); c.fillStyle = TG; c.beginPath(); c.ellipse(g.x, g.y + g.h * .9, g.w * .6, g.h * .4, 0, 0, TAU); c.fill(); c.restore();
      c.lineWidth = .05 * r; c.stroke(P);   // 10.12: no teeth
    }
    c.restore();
  }
  // the gulp mouth's teeth (drawn again over whatever falls into the mouth)
  function gulpTeeth(c, r, g) { return;   /* 10.12: no teeth */ if (g.h < .03 * r) return; const P = new Path2D(); P.ellipse(g.x, g.y, g.w, g.h, 0, 0, TAU); c.save(); c.clip(P); c.fillStyle = '#FBF6EA'; c.strokeStyle = 'rgba(90,70,80,.7)'; c.lineWidth = .012 * r;
    for (const [yy, dir] of [[g.y - g.h, 1], [g.y + g.h, -1]]) for (let i = 0; i < 6; i++) { const xx = g.x - g.w * .75 + g.w * 1.5 * i / 5, tw = g.w * .13, th = (dir > 0 ? .3 : .22) * g.h * (1 - Math.abs(i - 2.5) / 5);
      c.beginPath(); c.moveTo(xx - tw, yy - dir * .05 * r); c.lineTo(xx - tw, yy + dir * th); c.quadraticCurveTo(xx, yy + dir * th * 1.3, xx + tw, yy + dir * th); c.lineTo(xx + tw, yy - dir * .05 * r); c.closePath(); c.fill(); c.stroke(); }
    c.restore(); }
  function mouth(c, r, kind, b, t) {
    if (/P$/.test(kind) || kind === 'gulpT') return mouthP(c, r, kind, b, t);
    if (!/T$/.test(kind)) return FUA.mouth(c, r, kind, b, t);
    const k = b.mouthK ?? 1, x0 = (b.look || [0, 0])[0] * .08 * r, y0 = .36 * r + (b.mouthY || 0) * r;
    c.save(); c.translate(x0, y0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK;
    const folds = (L, Rr, ly, ry) => { c.lineWidth = .028 * r; c.beginPath(); c.arc(L - .02 * r, ly - .02 * r, .09 * r, 2.2, 3.5); c.stroke(); c.beginPath(); c.arc(Rr + .02 * r, ry - .02 * r, .09 * r, -.35, .95); c.stroke(); };
    if (kind === 'tightT') {   // pressed lips, one corner pulled up (a stern half-smirk): a small filled lens + the corner dimple
      const w = .17 * r, up = .06 * r * k;
      c.fillStyle = '#4A0E1C'; c.beginPath(); c.moveTo(-w, .01 * r); c.quadraticCurveTo(0, .045 * r, w, -up); c.quadraticCurveTo(0, .0 * r, -w, .01 * r); c.closePath(); c.fill();
      c.lineWidth = .042 * r; c.stroke();
      c.lineWidth = .026 * r; c.beginPath(); c.arc(w + .03 * r, -up - .01 * r, .06 * r, -.6, 1.0); c.stroke();
      c.restore(); return;
    }
    if (kind === 'chewT' || kind === 'smileT') {
      const ch = kind === 'chewT' ? sin(t * 17) : 0, w = .24 * r;
      const sm = kind === 'smileT' ? 1.35 * k : 1; c.fillStyle = '#4A0E1C'; c.beginPath(); c.moveTo(-w * sm, -.04 * r); c.quadraticCurveTo(0, (.12 + .03 * ch) * r * sm, w * sm, -.07 * r); c.quadraticCurveTo(0, (.04 + .02 * ch) * r, -w * sm, -.04 * r); c.fill();
      c.lineWidth = .045 * r; c.stroke(); folds(-w, w, -.02 * r, -.05 * r);
      if (kind === 'chewT') { c.lineWidth = .03 * r; c.beginPath(); c.arc(.3 * r, -.08 * r, (.14 + .02 * ch) * r, -1.2, 1.0); c.stroke(); c.fillStyle = 'rgba(255,140,140,.35)'; c.beginPath(); c.arc(.3 * r, -.1 * r, .1 * r, 0, TAU); c.fill(); }
      c.restore(); return;
    }
    let L, Rr, ly, ry, depth, up;
    if (kind === 'grinT') { L = -.38 * r; Rr = .38 * r; ly = -.03 * r; ry = -.06 * r; depth = .3 * r * k; up = .07 * r; }
    else if (kind === 'smirkT') { L = -.26 * r; Rr = .4 * r; ly = .05 * r; ry = -.14 * r; depth = .22 * r * k; up = .06 * r; }
    else if (kind === 'yellT') { L = -.3 * r; Rr = .3 * r; ly = -.04 * r; ry = -.04 * r; depth = .42 * r * k; up = .02 * r; }
    else if (kind === 'roarT') { L = -.25 * r; Rr = .25 * r; ly = .12 * r; ry = .12 * r; depth = .46 * r * k; up = -.12 * r; }   // outraged shout: lip arched UP, corners DOWN (never reads as a smile)
    else { L = -.24 * r; Rr = .24 * r; ly = -.02 * r; ry = -.02 * r; depth = .3 * r * k; up = 0; }   // biteT
    const P = new Path2D(); P.moveTo(L, ly); P.quadraticCurveTo(0, up, Rr, ry); P.quadraticCurveTo(Rr * .55, depth, (L + Rr) * .2, depth); P.quadraticCurveTo(L * .7, depth * .95, L, ly); P.closePath();
    c.fillStyle = '#3E0A16'; c.fill(P);
    c.save(); c.clip(P);
    { c.fillStyle = '#D9475E'; c.beginPath(); c.ellipse(0, depth * .95, (Rr - L) * .3, depth * .35, 0, 0, TAU); c.fill(); }
    // 10.12 owner: NO teeth anywhere — the open mouths are dark inside with a tongue (grinT = a wide dark «D»)
    c.restore();
    c.lineWidth = .048 * r; c.strokeStyle = INK; c.stroke(P);
    if (kind !== 'roarT') folds(L, Rr, ly, ry);   // roarT: no smile folds
    c.lineWidth = .022 * r; c.beginPath(); c.arc((L + Rr) * .2, depth + .1 * r, .1 * r, 1.25, 1.9); c.stroke();   // chin line
    c.restore();
  }

  // ---------- gloves: cream, strongly shaded, real fingers ----------
  const GL = '#F4EEE3', GS = 'rgba(120,105,95,.42)';
  function shadeClip(c, x, y, w, h) { c.save(); c.clip(); const g = c.createLinearGradient(x - w, y - h, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, GS); c.fillStyle = g; c.fillRect(x - w * 2, y - h * 2, w * 4, h * 4); c.restore(); }
  const finger = (c, x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a);
    c.beginPath(); c.moveTo(0, -w); c.lineTo(L - w, -w * .9); c.arc(L - w, 0, w * .9, -Math.PI / 2, Math.PI / 2); c.lineTo(0, w); c.closePath(); c.fillStyle = GL; c.fill(); shadeClip(c, L / 2, 0, L, w); c.stroke();
    c.lineWidth *= .5; c.beginPath(); c.moveTo(L * .55, -w * .7); c.quadraticCurveTo(L * .5, 0, L * .55, w * .7); c.stroke(); c.restore(); };
  // arm from (ax, ay) on the ball to the wrist (hx, hy); kind: fist | open | palmUp | pinch | thumb | grip ; a = wrist angle
  function glove(c, ax, ay, hx, hy, s, a, kind = 'fist', o = {}) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (!o.noArm) { c.strokeStyle = INK; c.lineWidth = s * .5; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + hx) / 2 + (o.bend || 0), (ay + hy) / 2 + s * .15, hx, hy); c.stroke();
      c.strokeStyle = o.sleeve || GL; c.lineWidth = s * .34; c.stroke(); if (o.sleeveShade !== false) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = s * .12; c.stroke(); } }
    c.translate(hx, hy); c.rotate(a); c.strokeStyle = INK; c.lineWidth = s * .08; c.fillStyle = GL;
    const palm = (w, h, y = 0) => { c.beginPath(); c.ellipse(0, y, w, h, 0, 0, TAU); c.fillStyle = GL; c.fill(); shadeClip(c, 0, y, w, h); c.stroke(); };
    if (kind === 'pinch') {   // «ma che vuoi»: palm below, four fingertips pressed together up top, the thumb along the front
      palm(s * .42, s * .36, s * .3);
      for (const [bx, w] of [[-.26, .12], [.26, .12], [-.09, .13], [.09, .13]]) finger(c, bx * s, s * .1, -bx * s * .1, -s * .95, w * s);
      finger(c, -s * .38, s * .32, -s * .06, -s * .78, .12 * s);   // thumb in front
      c.lineWidth = s * .04; c.beginPath(); c.moveTo(-s * .22, s * .5); c.quadraticCurveTo(0, s * .58, s * .22, s * .5); c.stroke();
    } else if (kind === 'palmUp') {   // flat hand holding something on top: palm + four fingers curling up over the rim
      palm(s * .72, s * .3);
      for (let i = 0; i < 4; i++) finger(c, s * (.15 + i * .02), -s * (.0 + i * .02), s * (.72 + i * .02), -s * (.25 + i * .07), .1 * s);
      finger(c, -s * .4, -s * .05, -s * .78, -s * .3, .11 * s);
    } else if (kind === 'thumb') {
      palm(s * .48, s * .42);
      for (let i = 0; i < 3; i++) { c.lineWidth = s * .05; c.beginPath(); c.moveTo(s * .12, -s * .2 + i * s * .2); c.lineTo(s * .44, -s * .2 + i * s * .2); c.stroke(); }
      c.lineWidth = s * .08; finger(c, -s * .1, -s * .25, -s * .14, -s * .95, .14 * s);
    } else if (kind === 'open') {
      palm(s * .45, s * .42, s * .1);
      for (let i = 0; i < 4; i++) { const ang = -2.2 + i * .35; finger(c, cos(ang) * s * .3, s * .1 + sin(ang) * s * .3, cos(ang) * s * .95, s * .1 + sin(ang) * s * .95, .1 * s); }
      finger(c, -s * .35, s * .2, -s * .8, s * .05, .11 * s);
    } else {   // fist / grip (holds a handle at the centre)
      palm(s * .5, s * .45);
      c.lineWidth = s * .05; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(s * .15, i * s * .2 - s * .05); c.quadraticCurveTo(s * .4, i * s * .2, s * .46, i * s * .2 + s * .02); c.stroke(); }
      c.lineWidth = s * .08; c.beginPath(); c.ellipse(-s * .35, -s * .15, s * .17, s * .26, -.5, 0, TAU); c.fillStyle = GL; c.fill(); c.stroke();
    }
    c.restore();
  }
  return { ball, eyes, mouth, glove, measure, grad, gulpGeom, gulpTeeth };
})();
// the new ball and glove replace the stage-1 ones everywhere
FUA.ball = FUF.ball; FUA.glove = FUF.glove;
