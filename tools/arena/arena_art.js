// tools/arena/arena_art.js — the arena engine's drawing (reusable for every round): the night-show background, the neon ring with its gap(s),
// the abyss, the scoreboard, captions. Countries (flags, outfits) come from the library tools/arena/lib (CLIB).
// Needs d2/art.js, d2/timeline.js, d2/fr_art.js, d2/fu_art.js, d2/fu_face.js loaded before. World = 1920×1080.
window.ARA = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU, star, maple } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st, x1 = x, y1 = y) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const mixHex = (h1, h2, u) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), m = s => Math.round(lerp(a >> s & 255, b >> s & 255, u));
    return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`; };
  const V3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + i * w / 3, y, w / 3 + 1, h); });
  const H3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 1); });
  const starN = (c, x, y, R, n, inner = .45, rot = -PI / 2) => { c.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = rot + i * PI / n, rr = i % 2 ? R * inner : R; c[i ? 'lineTo' : 'moveTo'](x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); };

  // ======================= COUNTRIES: flags, names, outfits live in the library tools/arena/lib (CLIB, LONG_RULES §3) =======================
  const NAME = CLIB.NAME, outfit = (id, t, th) => CLIB.outfit(id, t, th), { sombrero, unionJack } = CLIB.U, NEWF = {};

  // ======================= BACKGROUND: night arena show =======================
  // screen-space with a little parallax (px, py = camera offset in px)
  function background(c, t, W, H, px = 0, py = 0) {
    c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#060A2A'], [.45, '#0E1650'], [.8, '#1A0F48'], [1, '#14062E']]); c.fillRect(-W, -H, 3 * W, 3 * H);
    // far glow blobs (stage haze)
    for (const [x, y, R, col] of [[300, 220, 520, 'rgba(60,90,255,.22)'], [1500, 260, 560, 'rgba(160,60,255,.2)'], [900, 980, 700, 'rgba(120,30,200,.28)']]) {
      c.fillStyle = rgrad(c, x - px * .3, y - py * .3, 0, R, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(-W, -H, 3 * W, 3 * H); }
    // the audience: dark heads silhouettes along the bottom-left / right edges + phone lights
    c.save(); c.translate(-px * .5, -py * .5);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 34; i++) { const x = -80 + i * 62 + (row ? 31 : 0), y = 1040 + row * 50 + 10 * hash(i + row * 50), s = 34 + 10 * hash(i * 3 + row);
      if (x > 330 && x < 1260 && row === 0) continue;
      c.fillStyle = row ? '#05030F' : '#0A0620'; c.beginPath(); c.arc(x, y - s * .9 + 4 * sin(t * 3 + i), s * .5, 0, TAU); c.fill(); c.fillRect(x - s * .7, y - s * .5 + 4 * sin(t * 3 + i), s * 1.4, s * 1.5);
      if (hash(i * 7 + row) > .7) { const a = .5 + .5 * sin(t * 2 + i); c.fillStyle = `rgba(255,255,230,${.5 + .4 * a})`; c.fillRect(x + s * .3, y - s * 1.6 + 6 * sin(t * 2.5 + i), 7, 11); } }
    c.restore();
    // top truss with lamps
    c.save(); c.translate(-px * .4, -py * .4);
    c.strokeStyle = '#2A2F55'; c.lineWidth = 6; c.beginPath(); c.moveTo(-200, 40); c.lineTo(2200, 40); c.moveTo(-200, 70); c.lineTo(2200, 70); c.stroke();
    c.lineWidth = 3; for (let x = -200; x < 2200; x += 40) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 20, 70); c.lineTo(x + 40, 40); c.stroke(); }
    for (let i = 0; i < 9; i++) { const x = 80 + i * 225, on = .6 + .4 * sin(t * 4 + i * 1.7); c.fillStyle = '#14172E'; c.fillRect(x - 16, 66, 32, 26);
      c.fillStyle = rgrad(c, x, 96, 0, 60, [[0, `rgba(255,240,200,${.9 * on})`], [1, 'rgba(255,240,200,0)']]); c.fillRect(x - 60, 40, 120, 110); }
    c.restore();
    // crossing spotlight beams (additive), sweeping slowly
    c.save(); c.globalCompositeOperation = 'lighter';
    const beams = [[-60, 1100, '80,160,255', 0], [2000, 1100, '255,80,200', 1.3], [260, -40, '120,255,230', 2.1], [1700, -40, '255,210,90', 3.2]];
    for (const [bx, by, col, ph] of beams) { const a = (by > 0 ? -PI / 2 : PI / 2) + (bx < 960 ? 1 : -1) * (.45 + .28 * sin(t * .55 + ph)), L = 2100, wd = .075;
      const x0 = bx - px * .2, y0 = by - py * .2;
      c.fillStyle = grad(c, x0, y0, x0 + cos(a) * L, y0 + sin(a) * L, [[0, `rgba(${col},.30)`], [.6, `rgba(${col},.08)`], [1, `rgba(${col},0)`]]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + cos(a - wd) * L, y0 + sin(a - wd) * L); c.lineTo(x0 + cos(a + wd) * L, y0 + sin(a + wd) * L); c.closePath(); c.fill(); }
    c.restore();
    // floating sparks + confetti (screen space, slow parallax)
    c.save(); c.translate(-px * .7, -py * .7);
    for (let i = 0; i < 70; i++) { const sp = 25 + 40 * hash(i * 1.3), x = ((hash(i) * 2300 + sin(t * .7 + i) * 30) % 2300) - 180, y = ((hash(i * 2.7) * 1300 + t * sp) % 1300) - 110;
      if (i % 2) { const s = 5 + 4 * hash(i * 9), a = t * (2 + 3 * hash(i)) + i; c.save(); c.translate(x, y); c.rotate(a); c.scale(1, Math.abs(sin(a * 1.3)) + .15);
        c.fillStyle = ['#FF4FA0', '#2EF2E0', '#FFD21A', '#7A7CFF', '#FF8A1E'][i % 5]; c.globalAlpha = .75; c.fillRect(-s, -s * .5, 2 * s, s); c.restore(); }
      else { const tw = .5 + .5 * sin(t * 5 + i * 2); c.fillStyle = `rgba(255,240,200,${.35 + .5 * tw})`; c.beginPath(); c.arc(x, y, 1.5 + 2.2 * tw, 0, TAU); c.fill(); } }
    c.restore();
  }

  // ======================= THE ABYSS (world space) =======================
  function abyss(c, t, cx, y, flash = 0) {
    c.save(); c.translate(cx, y);
    c.fillStyle = rgrad(c, 0, 40, 10, 760, [[0, 'rgba(10,0,25,.95)'], [.22, 'rgba(40,6,80,.85)'], [.5, 'rgba(110,30,190,.35)'], [1, 'rgba(110,30,190,0)']]);
    c.save(); c.scale(1, .42); c.beginPath(); c.arc(0, 90, 760, 0, TAU); c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const a = t * (.4 + i * .15) + i * 2; c.strokeStyle = `rgba(170,80,255,${.22 - i * .05})`; c.lineWidth = 16 - i * 4;
      c.beginPath(); c.ellipse(0, 30, 330 + i * 120, (330 + i * 120) * .3, 0, a, a + 2.2); c.stroke(); }
    c.fillStyle = rgrad(c, 0, 20, 0, 420, [[0, `rgba(200,120,255,${.35 + .5 * flash})`], [1, 'rgba(200,120,255,0)']]); c.save(); c.scale(1, .4); c.beginPath(); c.arc(0, 50, 420, 0, TAU); c.fill(); c.restore();
    c.restore(); c.restore();
  }

  // ======================= RING (world space) =======================
  // rs = ARENA_CORE.ringAt(); warn = 0..1 extra red pulse at the gaps
  function ring(c, rs, t, o = {}) {
    const { cx, cy, R, wall } = rs, col = rs.color, gaps = rs.gaps.filter(g => g.half > .002);
    // the floor of the arena: a dark glass disc + rotating floor marks (show the spin)
    c.save(); c.fillStyle = rgrad(c, cx, cy - R * .3, R * .1, R * 1.05, [[0, 'rgba(40,60,140,.32)'], [.8, 'rgba(15,20,70,.38)'], [1, hexA(col, .16)]]);
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    c.strokeStyle = hexA(col, .1); c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = rs.a + i * TAU / 12; c.beginPath(); c.moveTo(cx + cos(a) * R * .2, cy + sin(a) * R * .2); c.lineTo(cx + cos(a) * R * .95, cy + sin(a) * R * .95); c.stroke(); }
    c.beginPath(); c.arc(cx, cy, R * .55, 0, TAU); c.stroke(); c.restore();
    // wall segments between gaps
    const segs = []; if (!gaps.length) segs.push([0, TAU]);
    else { const gs = gaps.map(g => ({ a0: g.a - g.half, a1: g.a + g.half })).sort((p, q) => (p.a0 % TAU + TAU) % TAU - (q.a0 % TAU + TAU) % TAU);
      for (let i = 0; i < gs.length; i++) { const a = gs[i].a1, b0 = gs[(i + 1) % gs.length].a0; let b = b0; while (b <= a) b += TAU; while (b - a > TAU) b -= TAU; segs.push([a, b]); } }
    const rr = R + wall / 2;
    const arcs = (w, style, comp) => { c.save(); if (comp) c.globalCompositeOperation = comp; c.strokeStyle = style; c.lineWidth = w; c.lineCap = 'round'; for (const [a, b] of segs) { c.beginPath(); c.arc(cx, cy, rr, a, b); c.stroke(); } c.restore(); };
    arcs(90, hexA(col, .06), 'lighter'); arcs(56, hexA(col, .12), 'lighter'); arcs(34, hexA(col, .2), 'lighter');
    arcs(wall + 8, '#06081A'); arcs(wall, '#1C2448');
    arcs(9, col); arcs(3.5, 'rgba(255,255,255,.85)');
    // lamps riding on the rim (they show the rotation)
    for (let i = 0; i < 40; i++) { const a = rs.a + PI + i * TAU / 40; if (gaps.some(g => Math.abs(ARENA_CORE.angDiff(a, g.a)) < g.half + .05)) continue;
      const on = .55 + .45 * sin(t * 6 - i * .9); c.fillStyle = `rgba(255,255,255,${.5 + .5 * on})`; c.beginPath(); c.arc(cx + cos(a) * (R + wall + 9), cy + sin(a) * (R + wall + 9), 3.2, 0, TAU); c.fill(); }
    // the gaps: red warning light, posts with red/white stripes and a red lamp
    for (const g of gaps) {
      if (o.noGapFx) continue;   // long_ring_1 semi-final: the lower half is tiles, not a gap
      const pulse = .6 + .4 * sin(t * 8), [gx, gy] = [cx + cos(g.a) * R, cy + sin(g.a) * R];
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgrad(c, gx, gy, 0, 150 + 40 * pulse, [[0, `rgba(255,40,40,${.45 * pulse * Math.min(1, g.half / .1)})`], [1, 'rgba(255,0,0,0)']]); c.beginPath(); c.arc(gx, gy, 200, 0, TAU); c.fill();
      c.fillStyle = grad(c, gx, gy, gx + cos(g.a) * 260, gy + sin(g.a) * 260, [[0, `rgba(255,50,50,${.32 * pulse})`], [1, 'rgba(255,50,50,0)']]);
      c.beginPath(); c.moveTo(cx + cos(g.a - g.half) * R, cy + sin(g.a - g.half) * R); c.lineTo(cx + cos(g.a - g.half * 1.8) * (R + 260), cy + sin(g.a - g.half * 1.8) * (R + 260)); c.lineTo(cx + cos(g.a + g.half * 1.8) * (R + 260), cy + sin(g.a + g.half * 1.8) * (R + 260)); c.lineTo(cx + cos(g.a + g.half) * R, cy + sin(g.a + g.half) * R); c.closePath(); c.fill();
      c.restore();
      for (const s of [-1, 1]) post(c, rs, g.a + s * g.half, t);
    }
  }
  // the red/white post at a gap end (angle a) — also drawn again on top of a ball that grips it
  function post(c, rs, a, t) {
    const { cx, cy, R, wall } = rs, rr = R + wall / 2, pulse = .6 + .4 * sin(t * 8);
    c.save(); c.translate(cx + cos(a) * rr, cy + sin(a) * rr); c.rotate(a);
    c.fillStyle = '#F2F2F2'; c.fillRect(-wall * .9, -9, wall * 1.8, 18); c.fillStyle = '#E0202A'; for (let k = 0; k < 3; k++) c.fillRect(-wall * .9 + k * wall * .6, -9, wall * .3, 18);
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-wall * .9, -9, wall * 1.8, 18);
    c.fillStyle = `rgba(255,${60 + 80 * pulse},${60 + 40 * pulse},1)`; c.beginPath(); c.arc(wall * 1.15, 0, 7, 0, TAU); c.fill(); c.restore();
  }

  // ======================= CAPTIONS & SCOREBOARD (screen space, 1920×1080 units) =======================
  function label(c, s, x, y, size, o = {}) {
    c.save(); c.font = `900 ${size}px "Arial Black"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(s).width, x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x0 + w / 2, y, 0, w * .6, [[0, o.glow], [1, 'rgba(0,0,0,0)']]); c.fillRect(x0 - 60, y - size * 1.5, w + 120, size * 3); c.restore(); }
    c.lineWidth = size * .2; c.strokeStyle = o.stroke || '#120A30'; c.strokeText(s, x, y + size * .04);
    c.fillStyle = o.fill || '#FFFFFF'; c.fillText(s, x, y + size * .04);
    if (window.TL) TL.text(c, s, x0, y - size * .55, x0 + w, y + size * .55);
    c.restore(); return w;
  }
  // scoreboard: order = ids, out[id] = time eliminated (or undefined), t = now, left = number shown, pop = 0..1 bump
  function scoreboard(c, ids, out, t, o = {}) {
    // целиком внутри 5 % от краёв (LONG_RULES, checks_fix_1 08.12): x ≤ 1824, y 54..1026 (было X 1548, Wd 356, top 28, H 1024)
    const X = 1534, Wd = 290, top = 56, HB = 968;
    c.save(); c.globalAlpha = o.alpha ?? 1;
    c.fillStyle = 'rgba(8,8,32,.72)'; FRA.rrect(c, X, top, Wd, HB, 26); c.fill(); c.strokeStyle = 'rgba(46,242,224,.55)'; c.lineWidth = 3; FRA.rrect(c, X, top, Wd, HB, 26); c.stroke();
    const left = ids.filter(id => !(out[id] != null && t >= out[id])).length, lastOut = Math.max(-1, ...ids.map(id => out[id] != null && t >= out[id] ? out[id] : -1));
    const pop = lastOut > 0 ? Math.max(0, 1 - (t - lastOut) / .5) : 0;
    c.save(); c.translate(X + Wd / 2, top + 66); c.scale(1 + .22 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1), 1 + .22 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1));
    label(c, `LEFT: ${left}`, 0, 0, 48, { fill: pop > .3 ? '#FFD21A' : '#FFFFFF', glow: 'rgba(46,242,224,.35)' }); c.restore();
    const y0 = top + 120, dy = (HB - 134) / ids.length;
    ids.forEach((id, i) => {
      const y = y0 + i * dy + dy / 2, te = out[id], u = te != null ? cl((t - te) / .8) : 0, fh = dy * .62, fw = fh * 1.5, fx = X + 18;
      c.save(); if (u > 0) c.globalAlpha *= 1 - .45 * u;
      c.save(); FRA.rrect(c, fx, y - fh / 2, fw, fh, 5); c.clip(); const aw = fh * FUA.ASP[id];
      FUA.FLAG[id](c, fx + fw / 2 - Math.max(aw, fw) / 2, y - fh / 2, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(fx, y - fh / 2, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,30,${.35 * u})`; c.fillRect(fx, y - fh / 2, fw, fh); }
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; FRA.rrect(c, fx, y - fh / 2, fw, fh, 5); c.stroke();
      c.font = `900 ${Math.round(dy * .42)}px "Arial Black"`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = u > 0 ? `rgb(${lerp(255, 150, u)},${lerp(255, 150, u)},${lerp(255, 160, u)})` : '#FFFFFF';
      c.fillText(NAME[id], fx + fw + 12, y + 2); if (window.TL) TL.text(c, NAME[id], fx + fw + 12, y - dy * .25, fx + fw + 12 + c.measureText(NAME[id]).width, y + dy * .25);
      c.restore();
      if (u > 0) {   // the red X draws itself: first stroke .0–.4, second .4–.8 (of 0.8 s), over flag + name
        const x0 = fx - 6, x1 = X + Wd - 26, h = dy * .42, s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5));
        c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 7; c.shadowColor = 'rgba(255,0,0,.6)'; c.shadowBlur = 8;
        c.beginPath(); c.moveTo(x0, y - h); c.lineTo(lerp(x0, x1, s1), lerp(y - h, y + h, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(x0, y + h); c.lineTo(lerp(x0, x1, s2), lerp(y + h, y - h, s2)); c.stroke(); } c.restore();
      }
    });
    c.restore();
  }

  return { NEWF, NAME, outfit, sombrero, background, abyss, ring, post, label, scoreboard, grad, rgrad, hexA, mixHex, starN, unionJack };
})();
