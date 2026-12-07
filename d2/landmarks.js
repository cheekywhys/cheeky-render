// d2/landmarks.js — the living world on the map (map_v2, 05.12): 11 world landmarks painted by code in a 3/4 top view
// (volume, light from the upper left, a soft shadow on the ground) and the life around them (whale, polar bear, camel,
// kangaroo, ships with a foam wake, a plane with a contrail, penguins).
// Static parts are painted ONCE per size bucket into an offscreen sprite (CPU canvas, slightly desaturated so they never
// compete with the balls); every frame only moves/rotates the sprites and paints the small animated parts (flame, flags,
// spout, legs, wake, clouds) as vectors. Units: the anchor (ground point) is (0,0), up is −y, ~100 units = the item's height.
// LMK.draw(c, view, o): o.T time, o.pair (hide inside the pair countries), o.avoid = [{x,y,r,a}] circles and
// [{x0,y0,x1,y1,hw,a}] segments in frame px (balls, the arrow, its label) — an item there fades out smoothly.
window.LMK = (() => {
  const INK = '#1C2140', cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const rad = (c, x, y, r0, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const poly = (c, p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  const fs = (c, fill, lw = 1.5) => { c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } };
  const line = (c, p, col, lw) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); };
  // a box in cabinet 3/4 view: front face, the right side going back-up, the top; returns the top centre
  function box(c, cx, by, w, h, d, [fr, sd, tp], lw = 1.3) {
    const dx = d * .6, dy = -d * .45, x0 = cx - w / 2, x1 = cx + w / 2, y0 = by - h;
    poly(c, [x1, by, x1 + dx, by + dy, x1 + dx, y0 + dy, x1, y0]); fs(c, sd, lw);
    poly(c, [x0, y0, x1, y0, x1 + dx, y0 + dy, x0 + dx, y0 + dy]); fs(c, tp, lw);
    poly(c, [x0, by, x1, by, x1, y0, x0, y0]); fs(c, fr, lw);
    return [cx + dx / 2, y0 + dy / 2];
  }
  // soft ground shadows (painted with a blur at sprite-build time only); s = device px per unit
  function shade(c, s, f) { c.save(); c.filter = `blur(${Math.max(1, 2.2 * s)}px)`; c.fillStyle = 'rgba(8,24,60,.34)'; f(); c.fill(); c.restore(); }
  const ell = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); };
  function flag(c, x, y, t, cols, w = 9, h = 6, vert = true) {   // a small waving flag on a pole at (x,y) (pole top)
    line(c, [x, y + 10, x, y - 1], '#5A4A3A', .9);
    const n = cols.length;
    for (let i = 0; i < n; i++) {
      c.beginPath();
      for (let j = 0; j <= 6; j++) { const u = j / 6, wx = x + u * w, wy = y + (vert ? 0 : h * i / n) + Math.sin(t * 5 - u * 4) * 1.1 * u; j ? c.lineTo(wx, wy) : c.moveTo(wx, wy); }
      for (let j = 6; j >= 0; j--) { const u = j / 6, wx = x + u * w, wy = y + (vert ? h : h * (i + 1) / n) + Math.sin(t * 5 - u * 4) * 1.1 * u; c.lineTo(wx, wy); }
      c.closePath();
      if (vert) { c.save(); c.clip(); c.fillStyle = cols[i]; c.fillRect(x + w * i / n - .2, y - 4, w / n + .4, h + 8); c.restore(); } else { c.fillStyle = cols[i]; c.fill(); }
    }
    c.beginPath(); for (let j = 0; j <= 6; j++) { const u = j / 6; c.lineTo(x + u * w, y + Math.sin(t * 5 - u * 4) * 1.1 * u); } for (let j = 6; j >= 0; j--) { const u = j / 6; c.lineTo(x + u * w, y + h + Math.sin(t * 5 - u * 4) * 1.1 * u); }
    c.closePath(); c.strokeStyle = INK; c.lineWidth = .6; c.stroke();
  }
  function birds(c, cx, cy, R, t, n = 2) {   // a couple of birds gliding in slow circles
    for (let i = 0; i < n; i++) {
      const a = t * .55 + i * 2.6, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .35, f = Math.sin(t * 7 + i * 2) * 1.6;
      c.beginPath(); c.moveTo(x - 3.2, y - f); c.quadraticCurveTo(x - 1.4, y - 1.6, x, y); c.quadraticCurveTo(x + 1.4, y - 1.6, x + 3.2, y - f);
      c.strokeStyle = 'rgba(40,40,60,.85)'; c.lineWidth = .8; c.lineCap = 'round'; c.stroke();
    }
  }
  function cloud(c, x, y, k, a) {   // a small soft cartoon cloud
    c.save(); c.globalAlpha *= a;
    c.beginPath(); c.ellipse(x, y, 9 * k, 3.6 * k, 0, 0, 7); c.ellipse(x - 4 * k, y - 2.4 * k, 4.6 * k, 3.6 * k, 0, 0, 7); c.ellipse(x + 3.6 * k, y - 3 * k, 5 * k, 4 * k, 0, 0, 7);
    c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.restore();
  }
  const copper = c => lin(c, -4, 0, 14, 0, '#93DCC6', '#62B6A2', '#3B8574');

  // ---------- the landmarks ----------
  const ITEMS = [
    { id: 'liberty', ll: [-74.0, 40.7], size: 42, box: [-34, -112, 52, 14],
      art(c, s) {
        shade(c, s, () => { poly(c, [-24, 2, 26, 6, 52, 13, 4, 10]); ell(c, 2, 2, 30, 7); });
        poly(c, [-30, 2, 26, 6, 34, -5, -22, -9]); fs(c, lin(c, -30, 0, 34, 0, '#CDB991', '#A89167'));
        line(c, [-26, 0, 28, 4], 'rgba(255,255,255,.35)', .8);
        box(c, 3, -2, 20, 28, 10, ['#E6D7B7', '#B39E77', '#F2E8D2']);
        for (const y of [-8, -16, -24]) line(c, [-6, y, 12, y], 'rgba(120,100,70,.35)', .6);
        poly(c, [-1, -4, 7, -4, 7, -12, -1, -12]); fs(c, 'rgba(150,130,96,.55)', 0);
        // the robe, folds, the raised arm with the torch, the tablet, the head and the crown
        poly(c, [-1, -36, 15, -36, 13, -54, 12, -70, 3, -70, 1, -54]); fs(c, copper(c));
        for (const [a, b, d] of [[3, -38, -67], [7, -37, -69], [11, -38, -66]]) line(c, [a, b, a + .6, d], 'rgba(28,80,68,.45)', .7);
        c.lineCap = 'round'; line(c, [4, -66, -1, -92], INK, 6.6); line(c, [4, -66, -1, -92], '#62B6A2', 4.2); line(c, [3.6, -67, -.6, -90], 'rgba(255,255,255,.35)', 1);
        poly(c, [-4.5, -94, 2.5, -94, 1, -98.5, -3, -98.5]); fs(c, lin(c, -4, 0, 3, 0, '#FFE08A', '#D8A53A'), 1);
        poly(c, [13, -63, 19, -61, 17, -49, 11, -51]); fs(c, '#7CCBB6', 1.1);
        ell(c, 8, -74.5, 5, 5.4); fs(c, lin(c, 3, 0, 13, 0, '#96DCC8', '#4E9E8B'), 1.2);
        for (let i = 0; i < 7; i++) { const a = -Math.PI * (.12 + .76 * i / 6), x0 = 8 + Math.cos(a) * 4.5, y0 = -76 + Math.sin(a) * 4.5, x1 = 8 + Math.cos(a) * 10, y1 = -76 + Math.sin(a) * 10;
          line(c, [x0, y0, x1, y1], INK, 2.4); line(c, [x0, y0, x1, y1], '#6CC0AC', 1.3); }
      },
      anim(c, t) {   // the torch flame flickers softly (no flashing) with a warm glow
        const sw = Math.sin(t * 5.2) * 1.3 + Math.sin(t * 8.1) * .6, fx = -1, fy = -98.5;
        c.fillStyle = rad(c, fx, fy - 4, 0, 11, 'rgba(255,200,80,.45)', 'rgba(255,200,80,0)'); c.beginPath(); c.arc(fx, fy - 4, 11, 0, 7); c.fill();
        c.beginPath(); c.moveTo(fx - 3.4, fy); c.quadraticCurveTo(fx - 4, fy - 5, fx + sw, fy - 10.5); c.quadraticCurveTo(fx + 4, fy - 5, fx + 3.4, fy); c.closePath();
        c.fillStyle = lin(c, 0, fy, 0, fy - 10, '#FF7A1A', '#FFC93A', '#FFF2B0'); c.fill(); c.strokeStyle = 'rgba(160,60,10,.8)'; c.lineWidth = .7; c.stroke();
      } },
    { id: 'eiffel', ll: [2.6, 47.2], size: 42, box: [-30, -118, 66, 18],
      art(c, s) {
        shade(c, s, () => poly(c, [-24, 0, 24, 0, 66, 15, 50, 18]));
        const sil = dx => { c.beginPath(); c.moveTo(-24 + dx, 0); c.quadraticCurveTo(-12 + dx, -22, -6 + dx, -56); c.lineTo(-2.6 + dx, -88); c.lineTo(dx, -102); c.lineTo(2.6 + dx, -88); c.lineTo(6 + dx, -56); c.quadraticCurveTo(12 + dx, -22, 24 + dx, 0); c.lineTo(13 + dx, 0); c.quadraticCurveTo(dx, -30, -13 + dx, 0); c.closePath(); };
        c.save(); c.translate(5, -4); sil(0); fs(c, '#5E4329', 1.2); c.restore();
        sil(0); fs(c, lin(c, -24, 0, 24, 0, '#D2A673', '#A0744B', '#6E4D30'), 1.4);
        c.save(); sil(0); c.clip(); c.lineWidth = .55; c.strokeStyle = 'rgba(70,42,22,.5)';
        for (let k = -130; k < 60; k += 4.2) { c.beginPath(); c.moveTo(-30, k); c.lineTo(30, k + 60); c.moveTo(30, k); c.lineTo(-30, k + 60); c.stroke(); }
        c.restore();
        for (const [y, w] of [[-24, 17], [-56, 9], [-86, 4]]) { poly(c, [-w, y, w, y, w + 2.4, y - 2.6, -w + 2.4, y - 2.6]); fs(c, '#E2BD88', .9); poly(c, [-w, y, w, y, w, y + 3, -w, y + 3]); fs(c, '#7E5734', .9); }
        line(c, [0, -101, 0, -108], INK, 1.6); line(c, [0, -101, 0, -108], '#9E7A52', .8);
      },
      anim(c, t) { flag(c, 0, -116, t, ['#2A4FB8', '#F4F1EA', '#E23B3B'], 9, 5.4); } },
    { id: 'bigben', ll: [-1.8, 53.2], size: 42, box: [-38, -114, 32, 12],
      art(c, s) {
        shade(c, s, () => poly(c, [-36, 2, 22, 2, 58, 12, -10, 12]));
        box(c, -20, 0, 30, 14, 9, ['#E2C48C', '#B5925A', '#F1DCAE']);
        for (let x = -33; x < -6; x += 4) { poly(c, [x, -14, x + 1.6, -14, x + .8, -19]); fs(c, '#D7B67C', .7); }
        for (let x = -32; x < -7; x += 3) line(c, [x, -2, x, -12], 'rgba(120,88,48,.4)', .5);
        box(c, 5, 0, 15, 66, 8, ['#E8CB92', '#B8955D', '#F3DDAF']);
        for (let x = -1; x <= 11; x += 2.4) line(c, [x, -3, x, -63], 'rgba(120,88,48,.42)', .5);
        box(c, 5, -66, 19, 14, 9, ['#EFD49E', '#BE9A60', '#F7E3B8']);
        ell(c, 5, -73, 6, 6); fs(c, '#FFF6DC', 1.1); c.strokeStyle = '#C99A2E'; c.lineWidth = 1; c.stroke();
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, [5 + Math.cos(a) * 4.6, -73 + Math.sin(a) * 4.6, 5 + Math.cos(a) * 5.4, -73 + Math.sin(a) * 5.4], '#3A3A4A', .5); }
        box(c, 5, -80, 14, 6, 8, ['#E8CB92', '#B8955D', '#F3DDAF']);
        poly(c, [12, -86, 16.8, -89.6, 7.4, -106]); fs(c, '#3E4E5E', 1.2);
        poly(c, [-2, -86, 12, -86, 7.4, -106]); fs(c, lin(c, -2, 0, 12, 0, '#7D93A6', '#566A7C'), 1.2);
        line(c, [7.4, -106, 7.4, -112], '#D9A93A', 1.3);
      },
      anim(c, t) { const a = t * .9, b = t * .08; line(c, [5, -73, 5 + Math.sin(a) * 4.4, -73 - Math.cos(a) * 4.4], '#22222E', .7); line(c, [5, -73, 5 + Math.sin(b) * 3, -73 - Math.cos(b) * 3], '#22222E', 1); } },
    { id: 'colosseum', ll: [12.6, 42.4], size: 50, box: [-44, -42, 50, 12],
      art(c, s) {
        shade(c, s, () => ell(c, 8, 4, 42, 13));
        const cy = -18, rx = 38, ry = 19, H = 16;
        // inner: the back wall face, the seating rings, the arena with the hypogeum
        ell(c, 0, cy, rx, ry); fs(c, '#D7B884', 1.4);
        ell(c, 0, cy + 2, rx - 7, ry - 4.5); fs(c, lin(c, 0, cy - 14, 0, cy + 14, '#B48E58', '#D9BC86'), .8);
        for (let k = 0; k < 4; k++) { ell(c, 0, cy + 3 + k * .6, rx - 9 - k * 3, ry - 6 - k * 1.6); c.strokeStyle = 'rgba(110,80,44,.45)'; c.lineWidth = .6; c.stroke(); }
        ell(c, 0, cy + 5, 15, 6.5); fs(c, '#EBCB8E', .9);
        c.save(); ell(c, 0, cy + 5, 15, 6.5); c.clip(); for (let x = -14; x < 15; x += 3) line(c, [x, cy - 2, x, cy + 12], 'rgba(140,100,60,.5)', .5); line(c, [-15, cy + 5, 15, cy + 5], 'rgba(140,100,60,.5)', .5); c.restore();
        // the front outer wall (band below the rim), three tiers of arches; the right part is ruined (lower, jagged)
        c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, Math.PI); c.ellipse(0, cy + H, rx, ry, 0, Math.PI, 0, true); c.closePath();
        fs(c, lin(c, 0, cy, 0, cy + ry + H, '#F2DCAE', '#D4B47C', '#B8945C'), 1.4);
        for (let tier = 0; tier < 3; tier++) for (let a = .12; a < Math.PI - .1; a += .2) {
          const x = Math.cos(a) * rx * .985, y = cy + Math.sin(a) * ry + 2.2 + tier * 4.9, w = 1.25 * Math.sin(a) + .3;
          c.beginPath(); c.moveTo(x - w, y + 3.2); c.lineTo(x - w, y + 1); c.arc(x, y + 1, w, Math.PI, 0); c.lineTo(x + w, y + 3.2); c.closePath(); c.fillStyle = 'rgba(96,70,40,.75)'; c.fill();
        }
        for (let tier = 1; tier < 4; tier++) { c.beginPath(); c.ellipse(0, cy + tier * 4.9 + .4, rx, ry, 0, .05, Math.PI - .05); c.strokeStyle = 'rgba(120,90,50,.55)'; c.lineWidth = .6; c.stroke(); }
        poly(c, [rx - .2, cy, rx - 2, cy + 6, rx - 5, cy + 5, rx - 8, cy + 11, rx - 12, cy + 10, rx - 14, cy + 15, rx - 13, cy + 6, rx - 8, cy - 2, rx - 4, cy - 5]);
        fs(c, '#C9A670', .9);
      },
      anim(c, t) { birds(c, 0, -46, 22, t); } },
    { id: 'pyramids', ll: [31.1, 29.6], size: 52, box: [-38, -54, 56, 12],
      art(c, s) {
        const pyr = (x, y, k) => {
          const A = [x - 28 * k, y], B = [x + 14 * k, y + 5 * k], C = [x + 30 * k, y - 9 * k], D = [x - 12 * k, y - 14 * k], E = [x + 1 * k, y - 46 * k];
          shade(c, s, () => poly(c, [...B, ...C, x + 64 * k, y + 4 * k, x + 40 * k, y + 14 * k]));
          poly(c, [...D, ...A, ...E]); fs(c, '#F8DFA2', 1.2);
          poly(c, [...A, ...B, ...E]); fs(c, lin(c, A[0], 0, B[0], 0, '#EBC47A', '#D8AE62'), 1.2);
          poly(c, [...B, ...C, ...E]); fs(c, '#B4844A', 1.2);
          for (let f = .12; f < .95; f += .11) { line(c, [A[0] + (E[0] - A[0]) * f, A[1] + (E[1] - A[1]) * f, B[0] + (E[0] - B[0]) * f, B[1] + (E[1] - B[1]) * f], 'rgba(130,86,40,.35)', .45);
            line(c, [B[0] + (E[0] - B[0]) * f, B[1] + (E[1] - B[1]) * f, C[0] + (E[0] - C[0]) * f, C[1] + (E[1] - C[1]) * f], 'rgba(80,50,20,.3)', .45); }
          poly(c, [E[0], E[1], E[0] - 3 * k, E[1] + 6 * k, E[0] + 2.4 * k, E[1] + 6.6 * k]); fs(c, '#FFF0C8', 0);
        };
        pyr(34, -20, .46); pyr(17, -12, .7); pyr(-6, 0, 1);
      },
      anim(c, t) { birds(c, 6, -52, 20, t + 3); } },
    { id: 'basil', ll: [37.6, 55.8], size: 44, box: [-32, -108, 40, 12],
      art(c, s) {
        shade(c, s, () => poly(c, [-22, 2, 24, 2, 56, 14, 0, 14]));
        box(c, 0, 0, 42, 16, 12, ['#C94A3C', '#982E25', '#DB7563']);
        for (const y of [-5, -11]) line(c, [-21, y, 21, y], 'rgba(255,245,230,.8)', .7);
        for (let x = -17; x < 20; x += 5) { c.beginPath(); c.moveTo(x - 1.2, -1); c.lineTo(x - 1.2, -3.4); c.arc(x, -3.4, 1.2, Math.PI, 0); c.lineTo(x + 1.2, -1); c.fillStyle = 'rgba(255,240,220,.85)'; c.fill(); }
        const dome = (x, yb, rw, h, dh, A, B) => {
          poly(c, [x - rw * .62, yb, x + rw * .62, yb, x + rw * .62, yb - dh, x - rw * .62, yb - dh]); fs(c, lin(c, x - rw, 0, x + rw, 0, '#F3E6C6', '#C8B48A'), 1);
          for (let j = 0; j < 2; j++) { const wx = x - rw * .3 + j * rw * .6; poly(c, [wx - .7, yb - 2, wx + .7, yb - 2, wx + .7, yb - dh + 2, wx - .7, yb - dh + 2]); fs(c, 'rgba(90,70,50,.6)', 0); }
          const y0 = yb - dh, on = () => { c.beginPath(); c.moveTo(x - rw * .62, y0); c.bezierCurveTo(x - rw * 1.25, y0 - h * .3, x - rw * .5, y0 - h * .72, x, y0 - h); c.bezierCurveTo(x + rw * .5, y0 - h * .72, x + rw * 1.25, y0 - h * .3, x + rw * .62, y0); c.closePath(); };
          on(); c.fillStyle = A; c.fill();
          c.save(); on(); c.clip(); c.translate(x, y0 - h / 2); c.rotate(-.7); c.fillStyle = B; for (let k = -30; k < 30; k += 4.4) c.fillRect(k, -30, 2.2, 60); c.restore();
          c.save(); on(); c.clip(); c.fillStyle = rad(c, x - rw * .45, y0 - h * .45, 0, rw * 1.6, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)', 'rgba(0,0,30,.32)'); c.fillRect(x - rw * 2, y0 - h * 1.2, rw * 4, h * 1.4); c.restore();
          on(); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke();
          line(c, [x, y0 - h, x, y0 - h - 4.5], '#D9A93A', 1); line(c, [x - 1.6, y0 - h - 3, x + 1.6, y0 - h - 3], '#D9A93A', .8);
        };
        dome(-15, -18, 6.5, 16, 7, '#D63A32', '#3E9E52');
        dome(15, -19, 6.5, 16, 8, '#F0C23A', '#3E9E52');
        // the central tent spire with green tiles
        poly(c, [-3, -16, 9, -16, 9, -34, -3, -34]); fs(c, lin(c, -3, 0, 9, 0, '#F3E6C6', '#C8B48A'), 1);
        poly(c, [-3.6, -34, 9.6, -34, 3, -76]); fs(c, lin(c, -3, 0, 9, 0, '#F2CF8A', '#C99B52'), 1.1);
        c.save(); poly(c, [-3.6, -34, 9.6, -34, 3, -76]); c.clip(); c.fillStyle = 'rgba(46,140,80,.75)';
        for (let y = -36; y > -74; y -= 4) for (let x = -4; x < 10; x += 3) { c.beginPath(); c.moveTo(x + ((y / 4) % 2 ? 1.5 : 0), y); c.lineTo(x + 1 + ((y / 4) % 2 ? 1.5 : 0), y - 1.6); c.lineTo(x + 2 + ((y / 4) % 2 ? 1.5 : 0), y); c.lineTo(x + 1 + ((y / 4) % 2 ? 1.5 : 0), y + 1.6); c.fill(); }
        c.restore();
        dome(3, -76, 2.8, 7, 2, '#F0C23A', '#E8A830');
        dome(-6, -24, 5.6, 14, 8, '#2E5FC8', '#F4F1EA');
        dome(9, -26, 5.4, 14, 7, '#F07A2E', '#2EA69A');
      },
      anim(c, t) { birds(c, 0, -96, 18, t + 1.2); } },
    { id: 'taj', ll: [78.0, 27.2], size: 54, box: [-42, -92, 50, 24],
      art(c, s) {
        shade(c, s, () => poly(c, [-31, 2, 31, 2, 52, 16, -14, 16]));
        poly(c, [-6, 4, 12, 4, 17, 22, -10, 22]); fs(c, lin(c, 0, 4, 0, 22, '#5FB7E8', '#2E7CC4'), 1.1);
        for (const x of [-12, -15.5, -19]) { ell(c, x - (x + 12) * .1, 8 - (x + 12) * -1.1, 1.6, 3.2); fs(c, '#2E7A3E', .6); }
        for (const x of [20, 23.5, 27]) { ell(c, x, 8 + (x - 20) * 1.1, 1.6, 3.2); fs(c, '#2E7A3E', .6); }
        const M = ['#F7F4EE', '#CFC8BC', '#FFFFFF'];
        const min = (x, y) => { poly(c, [x - 1.7, y, x + 1.7, y, x + 1.4, y - 32, x - 1.4, y - 32]); fs(c, lin(c, x - 2, 0, x + 2, 0, '#FFFFFF', '#C9C2B6'), .8);
          for (const k of [-10, -20, -30]) line(c, [x - 2.4, y + k, x + 2.4, y + k], 'rgba(120,110,100,.8)', .7);
          c.beginPath(); c.moveTo(x - 2.4, y - 32); c.quadraticCurveTo(x, y - 38, x + 2.4, y - 32); c.closePath(); fs(c, '#FFFFFF', .7); };
        min(-17.8, -15.9); min(44.2, -15.9);
        box(c, 0, 0, 62, 6, 22, M);
        box(c, 6, -6, 30, 22, 14, M);
        poly(c, [-1.5, -6, 13.5, -6, 13.5, -20, 6, -27, -1.5, -20]); fs(c, '#E9E4DA', 1);
        c.beginPath(); c.moveTo(1.5, -6); c.lineTo(1.5, -17); c.quadraticCurveTo(1.5, -21, 6, -24); c.quadraticCurveTo(10.5, -21, 10.5, -17); c.lineTo(10.5, -6); c.closePath(); fs(c, lin(c, 0, -24, 0, -6, '#7C93B4', '#B6C4D6'), .9);
        for (const x of [-5.5, 17.5]) for (const y of [-9, -17]) { c.beginPath(); c.moveTo(x - 2, y + 3); c.lineTo(x - 2, y); c.quadraticCurveTo(x, y - 3, x + 2, y); c.lineTo(x + 2, y + 3); c.closePath(); fs(c, 'rgba(140,150,170,.8)', .5); }
        // the great onion dome on its drum, small chhatris on the roof corners
        const cd = (x, y, rw, h, k) => { poly(c, [x - rw * .7, y, x + rw * .7, y, x + rw * .7, y - 3 * k, x - rw * .7, y - 3 * k]); fs(c, '#EEE9DF', .8 * k);
          const y0 = y - 3 * k; c.beginPath(); c.moveTo(x - rw * .7, y0); c.bezierCurveTo(x - rw * 1.3, y0 - h * .4, x - rw * .5, y0 - h * .8, x, y0 - h); c.bezierCurveTo(x + rw * .5, y0 - h * .8, x + rw * 1.3, y0 - h * .4, x + rw * .7, y0); c.closePath();
          fs(c, lin(c, x - rw, 0, x + rw, 0, '#FFFFFF', '#F1EEE8', '#BDB6AC'), 1); line(c, [x, y0 - h, x, y0 - h - 3 * k], '#D9A93A', .9 * k); };
        cd(-1, -28, 3.2, 6, .7); cd(14, -28, 3.2, 6, .7);
        cd(10.2, -31, 11, 26, 1.2);
        min(-31, -6); min(31, -6);
      },
      anim(c, t) {   // ripples on the long pool
        for (let i = 0; i < 3; i++) { const y = 8 + ((t * 2.2 + i * 4.5) % 13), w = 5 + (y - 4) * .35, x = 3 + (y - 4) * .1; line(c, [x - w, y, x - w / 3, y - .6, x + w / 3, y + .6, x + w, y], 'rgba(255,255,255,.55)', .6); }
      } },
    { id: 'wall', ll: [114, 41], size: 52, box: [-48, -48, 50, 12],
      art(c, s) {
        shade(c, s, () => poly(c, [-40, 6, 46, 6, 50, 12, -30, 12]));
        poly(c, [-48, 6, -34, -4, -18, -14, -2, -24, 10, -26, 24, -18, 38, -10, 50, 6]); fs(c, lin(c, -10, -26, 20, 6, '#86CC5E', '#5AA84A', '#3E8A3E'), 1.3);
        for (const [x, y] of [[-30, -2], [-12, -10], [22, -8], [34, -2], [6, -12]]) { ell(c, x, y, 2.6, 1.8); fs(c, '#3F8A3C', .5); }
        const P = [-44, 3, -30, -5, -16, -13, -2, -21, 12, -19, 26, -12, 42, -4];
        // side face, walkway top, crenellations
        c.beginPath(); for (let i = 0; i < P.length; i += 2) i ? c.lineTo(P[i], P[i + 1]) : c.moveTo(P[i], P[i + 1]); for (let i = P.length - 2; i >= 0; i -= 2) c.lineTo(P[i], P[i + 1] + 5); c.closePath(); fs(c, '#A88E68', 1.1);
        for (let i = 0; i < P.length - 2; i += 2) for (let f = 0; f < 1; f += .25) { const x = P[i] + (P[i + 2] - P[i]) * f, y = P[i + 1] + (P[i + 3] - P[i + 1]) * f; line(c, [x, y + .8, x, y + 4.4], 'rgba(90,70,45,.35)', .4); }
        c.beginPath(); for (let i = 0; i < P.length; i += 2) i ? c.lineTo(P[i], P[i + 1] - 2.2) : c.moveTo(P[i], P[i + 1] - 2.2); c.strokeStyle = INK; c.lineWidth = 5.2; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = '#E0CCA2'; c.lineWidth = 3.4; c.stroke();
        for (let i = 0; i < P.length - 2; i += 2) for (let f = 0; f < 1; f += .2) { const x = P[i] + (P[i + 2] - P[i]) * f, y = P[i + 1] + (P[i + 3] - P[i + 1]) * f - 4.4; poly(c, [x - .9, y, x + .9, y, x + .9, y - 1.8, x - .9, y - 1.8]); fs(c, '#C9AF84', .4); }
        const tp = box(c, -2, -18, 10, 13, 7, ['#CDB386', '#A08860', '#E4D0A8']);
        poly(c, [-2, -26, 2, -29, 3, -33]); c.beginPath(); c.moveTo(-8, -31); c.lineTo(4, -31); c.lineTo(8.2, -34.2); c.lineTo(-.4, -40); c.closePath(); fs(c, '#7A4E3A', 1);
        void tp;
        poly(c, [-5, -22, -1, -22, -1, -27, -5, -27]); fs(c, '#5A4230', 0);
      },
      anim(c, t) { flag(c, -.4, -46, t, ['#D8262C'], 8, 5, false); } },
    { id: 'fuji', ll: [138.7, 35.4], size: 50, box: [-48, -58, 52, 12],
      art(c, s) {
        shade(c, s, () => poly(c, [-10, 4, 46, 4, 52, 12, 0, 12]));
        poly(c, [-46, 4, -10, -44, 10, -44, 46, 4]); fs(c, lin(c, -46, 0, 46, 0, '#98B0E4', '#6D84C6', '#4A5A9C'), 1.5);
        for (const [x0, x1] of [[-4, -22], [2, -6], [6, 14], [8, 30]]) line(c, [x0, -40, x1, 0], 'rgba(40,50,100,.3)', .7);
        poly(c, [-10, -44, 10, -44, 18, -33, 14, -31, 10, -35, 6, -28, 2, -34, -3, -27, -7, -33, -11, -29, -17, -33]); fs(c, lin(c, -14, 0, 16, 0, '#FFFFFF', '#F1F5FF', '#C8D4EE'), 1.1);
        for (const [x, y] of [[-36, 2], [-29, 4], [-40, 5], [32, 3], [39, 5], [27, 5]]) {
          line(c, [x, y + 2, x, y - 1], '#6B4A3A', .9); c.beginPath(); c.arc(x - 1.4, y - 2.2, 2.4, 0, 7); c.arc(x + 1.4, y - 2.6, 2.2, 0, 7); c.arc(x, y - 4, 2.2, 0, 7); fs(c, '#F6A9C8', .6);
          ell(c, x - .8, y - 3.6, 1, .7); fs(c, 'rgba(255,255,255,.7)', 0);
        }
      },
      anim(c, t) { for (let i = 0; i < 3; i++) { const x = ((t * 3.2 + i * 31) % 93) - 46, a = Math.sin(Math.PI * (x + 46) / 93); cloud(c, x, -22 - (i % 2) * 6, 1, a * .9); } } },
    { id: 'opera', ll: [151.2, -33.9], size: 54, box: [-40, -46, 46, 22],
      art(c, s) {
        shade(c, s, () => poly(c, [-30, 2, 34, 2, 46, 12, -18, 12]));
        poly(c, [-38, 4, 40, 4, 44, 20, -42, 20]); fs(c, lin(c, 0, 4, 0, 20, '#4FA9E0', '#2C76BE'), 0);
        box(c, 0, 0, 64, 5, 20, ['#D9B98A', '#B08E60', '#EBD2A8']);
        const shell = (x, y, h, w, lean) => {
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .1, y - h * .7, x + w * .25 + lean, y - h); c.quadraticCurveTo(x + w * .75, y - h * .55, x + w, y); c.closePath();
          fs(c, lin(c, x, 0, x + w, 0, '#FFFFFF', '#F2F4F6', '#C9D2DC'), 1.1);
          for (let k = .3; k < 1; k += .23) line(c, [x + w * k, y, x + w * .25 + lean + (w * k - w * .25) * .15, y - h * .92], 'rgba(150,160,175,.6)', .4);
        };
        shell(-28, -9, 22, 16, 1); shell(-18, -9, 17, 13, 1); shell(-10, -9, 12, 10, 1);
        shell(0, -12, 24, 17, 1.5); shell(10, -12, 18, 13, 1.5);
        shell(20, -7, 13, 10, 1); shell(27, -7, 9, 8, 1);
      },
      anim(c, t) { for (let i = 0; i < 4; i++) { const x = -34 + ((t * 5 + i * 19) % 76), y = 8 + (i % 2) * 6; line(c, [x - 3, y, x - 1, y - .7, x + 1, y + .7, x + 3, y], 'rgba(255,255,255,.6)', .6); } } },
    { id: 'christ', ll: [-43.2, -22.9], size: 52, box: [-38, -70, 46, 10],
      art(c, s) {
        shade(c, s, () => poly(c, [0, 4, 36, 4, 46, 10, 10, 10]));
        poly(c, [-36, 4, -20, -14, -8, -32, 0, -36, 8, -31, 18, -16, 36, 4]); fs(c, lin(c, -30, -30, 30, 4, '#7CBB5E', '#4E9A48', '#2F6E3E'), 1.4);
        poly(c, [0, -36, 8, -31, 14, -20, 6, -22, 3, -30]); fs(c, '#8E8270', .8);
        for (const [x, y] of [[-22, -6], [-14, -16], [16, -6], [-28, 0], [24, -2]]) { ell(c, x, y, 2.4, 1.7); fs(c, '#3E8A3C', .5); }
        box(c, 0, -35, 6, 5, 4, ['#E8E6DE', '#B8B6AE', '#F6F4EE'], 1);
        poly(c, [-2.6, -40, 3.4, -40, 2.4, -61, -1.6, -61]); fs(c, lin(c, -3, 0, 4, 0, '#FAFAF6', '#C6C9C1'), 1);
        poly(c, [-17, -60, 18, -60, 18, -57.4, 2.4, -56.6, -1.6, -56.6, -17, -57.4]); fs(c, lin(c, -17, 0, 18, 0, '#FAFAF6', '#C6C9C1'), .9);
        ell(c, .4, -63.6, 2.3, 2.5); fs(c, '#F3F3EE', .9);
      },
      anim(c, t) { for (let i = 0; i < 2; i++) { const x = ((t * 2.6 + i * 40) % 80) - 40, a = Math.sin(Math.PI * (x + 40) / 80); cloud(c, x, -30 + i * 8, .9, a * .85); } } },
  ];

  // ---------- the life (moving ones have pos(T)) ----------
  const LIFE = [
    { id: 'whale', ll: [-33, 22], size: 60, box: [-34, -20, 34, 14], water: 1,
      art(c) {
        ell(c, 0, 1, 31, 10); c.fillStyle = 'rgba(225,245,255,.45)'; c.fill(); ell(c, 0, 1, 28, 8); c.fillStyle = 'rgba(20,60,120,.3)'; c.fill();
        c.beginPath(); c.moveTo(25, -1); c.bezierCurveTo(25, -8, 10, -10, -4, -8); c.bezierCurveTo(-14, -6, -20, -3, -24, -1); c.bezierCurveTo(-20, 1, -14, 3, -4, 4); c.bezierCurveTo(10, 6, 25, 6, 25, -1); c.closePath();
        fs(c, lin(c, 0, -9, 0, 6, '#9CC0E6', '#6890C2', '#3E5E92'), 1.3);
        c.beginPath(); c.moveTo(-24, -1); c.quadraticCurveTo(-30, -9, -32, -8); c.quadraticCurveTo(-28, -2, -25, -.5); c.quadraticCurveTo(-28, 3, -32, 6); c.quadraticCurveTo(-29, 6, -24, -1); fs(c, '#3C5E8E', 1.1);
        poly(c, [6, 3, 0, 9, -3, 8, 2, 3]); fs(c, '#3C5E8E', .9);
        c.beginPath(); c.moveTo(22, 1); c.quadraticCurveTo(8, 5, -8, 3); c.strokeStyle = 'rgba(210,225,240,.7)'; c.lineWidth = 1.2; c.stroke();
        ell(c, 17, -.5, 1.1, 1.1); fs(c, '#111428', 0);
        for (const [x, y] of [[8, -6], [4, -5], [-2, -6], [12, -4]]) { ell(c, x, y, .9, .6); fs(c, 'rgba(230,240,255,.6)', 0); }
      },
      under(c, t) { const k = (t * .5) % 1; ell(c, 0, 0, 26 + 12 * k, 8 + 4 * k); c.strokeStyle = `rgba(255,255,255,${.5 * (1 - k)})`; c.lineWidth = 1.1; c.stroke(); },
      mot: t => ({ dy: Math.sin(t * 1.6) * .8, rot: Math.sin(t * 1.1) * .02 }),
      anim(c, t) {   // the spout every ~2.2 s
        const p = (t % 2.2) / 2.2; if (p > .5) return;
        const k = p / .5, h = 18 * Math.sin(Math.PI * Math.min(1, k * 1.4)) + 2, a = 1 - k;
        for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(14, -8); c.quadraticCurveTo(14 + i * 2.5, -8 - h, 14 + i * 5.5, -8 - h * .65 + Math.abs(i) * 2); c.strokeStyle = `rgba(235,248,255,${.85 * a})`; c.lineWidth = 1.6 - Math.abs(i) * .25; c.lineCap = 'round'; c.stroke(); }
        for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 3, y = -8 - h * .6 + k * 6; ell(c, 14 + dx * 1.4, y + (i % 2) * 2, .9, .9); c.fillStyle = `rgba(235,248,255,${.8 * a})`; c.fill(); }
      } },
    { id: 'bear', ll: [-40, 75], size: 75, box: [-24, -28, 30, 10],
      art(c, s) {
        shade(c, s, () => ell(c, 4, 1, 22, 4.5));
        for (const [x, d] of [[-10, 1], [8, 1]]) { poly(c, [x - 2.4, -8, x + 2.4, -8, x + 2.2, -1, x - 2.2, -1]); fs(c, d ? '#C7D2DE' : '#fff', 1); }
        c.beginPath(); c.ellipse(-1, -12, 16, 8.5, -.05, 0, 7); fs(c, lin(c, 0, -21, 0, -3, '#FFFFFF', '#E8EEF4', '#BFCBDA'), 1.3);
        for (const [x, d] of [[-13, 0], [5, 0]]) { poly(c, [x - 2.6, -8, x + 2.6, -8, x + 2.4, 0, x - 2.4, 0]); fs(c, '#F4F7FA', 1); ell(c, x, 0, 2.8, 1); fs(c, '#DDE5EE', .6); }
        c.beginPath(); c.ellipse(16, -15, 6.5, 5, .15, 0, 7); fs(c, lin(c, 10, -20, 20, -10, '#FFFFFF', '#D4DEE8'), 1.2);
        c.beginPath(); c.ellipse(21.5, -13.5, 3.4, 2.4, .2, 0, 7); fs(c, '#F4F7FA', 1);
        ell(c, 24.2, -13.6, 1.1, .9); fs(c, '#151A2A', 0); ell(c, 17.5, -16.5, .8, .8); fs(c, '#151A2A', 0);
        ell(c, 12.5, -19.5, 1.8, 1.6); fs(c, '#E6ECF2', .9);
        for (const [x, y] of [[-8, -15], [-3, -17], [2, -14]]) line(c, [x, y, x + 2, y + 2], 'rgba(150,170,195,.6)', .5);
      },
      mot: t => ({ rot: Math.sin(t * 1.7) * .045, dy: -Math.abs(Math.sin(t * 1.7)) * .6 }) },
    { id: 'camel', pos: T => [2 + .12 * T, 23], size: 75, box: [-24, -38, 28, 8],
      art(c, s) {
        shade(c, s, () => ell(c, 3, 1, 18, 3.6));
        c.beginPath(); c.moveTo(-13, -16); c.quadraticCurveTo(-12, -24, -6, -26); c.quadraticCurveTo(-1, -33, 4, -25); c.quadraticCurveTo(9, -24, 11, -20); c.quadraticCurveTo(15, -24, 16, -30);
        c.quadraticCurveTo(18, -34, 22, -32); c.lineTo(23.5, -29.5); c.quadraticCurveTo(21, -29, 19, -28); c.quadraticCurveTo(17, -19, 12, -14); c.quadraticCurveTo(0, -11, -12, -13); c.closePath();
        fs(c, lin(c, 0, -33, 0, -11, '#E4B676', '#C99556', '#9E6B36'), 1.2);
        poly(c, [-6, -26, 5, -25, 6, -19, -7, -19]); fs(c, '#D9393A', .8); line(c, [-6.5, -21.5, 5.5, -21.5], '#F6C83A', .9);
        for (const x of [-6, -2, 2, 6]) line(c, [x, -19, x, -17.5], '#F6C83A', .7);
        ell(c, 21.5, -31.4, .7, .7); fs(c, '#1A1A28', 0); line(c, [-12.5, -15, -15, -9], '#7A5028', .9);
      },
      under(c, t) {   // the legs walking (under the body)
        for (const [x, ph] of [[-9, 0], [-6, Math.PI], [7, Math.PI * .5], [10, Math.PI * 1.5]]) {
          const a = Math.sin(t * 4 + ph) * .32, x1 = x + Math.sin(a) * 13, y1 = -14 + Math.cos(a) * 13;
          line(c, [x, -14, (x + x1) / 2 + .6, -7.5, x1, y1], INK, 3.2); line(c, [x, -14, (x + x1) / 2 + .6, -7.5, x1, y1], ph > 3 ? '#A9773F' : '#C99556', 1.9);
        }
      },
      mot: t => ({ dy: -Math.abs(Math.sin(t * 4)) * .8 }) },
    { id: 'kangaroo', ll: [132, -27], size: 90, box: [-16, -36, 16, 8], hop: 1,
      art(c) {
        c.beginPath(); c.moveTo(-3, -4); c.quadraticCurveTo(-12, -2, -16, 0); c.quadraticCurveTo(-11, -5, -4, -8); c.closePath(); fs(c, '#B0602E', 1);
        c.beginPath(); c.moveTo(-5, -3); c.bezierCurveTo(-9, -12, -6, -22, 2, -24); c.bezierCurveTo(6, -18, 7, -8, 4, -2); c.closePath(); fs(c, lin(c, -6, 0, 8, 0, '#E09254', '#C8743C', '#9A5228'), 1.2);
        c.beginPath(); c.ellipse(1, -12, 2.6, 6, .1, 0, 7); fs(c, '#F2C090', 0);
        poly(c, [-4, -1, 6, -1, 8, 1, -5, 1]); fs(c, '#9A5228', .9);
        c.beginPath(); c.ellipse(4, -26, 4, 3, .3, 0, 7); fs(c, '#D88448', 1.1);
        poly(c, [1.5, -28, 0, -34, 3, -29]); fs(c, '#C8743C', .8); poly(c, [4, -28.5, 4.5, -34.5, 6, -29]); fs(c, '#C8743C', .8);
        ell(c, 7.6, -25, .7, .6); fs(c, '#1A1A28', 0); ell(c, 5, -26.6, .6, .6); fs(c, '#1A1A28', 0);
        line(c, [3, -17, 6, -14.5], '#9A5228', 1.3);
      } },
    { id: 'ship1', pos: T => [-73.6 + .3 * T, 13.7 - .02 * T], /* the Caribbean, passes Aruba during its dive */ size: 70, box: [-28, -18, 30, 6], water: 1,
      art(c) {
        poly(c, [-22, 0, 18, 0, 27, -5, -25, -5]); fs(c, lin(c, 0, -5, 0, 0, '#E0473F', '#A82A2A'), 1.1);
        line(c, [-22.5, -1.4, 19.5, -1.4], 'rgba(30,30,50,.7)', .9);
        poly(c, [-25, -5, 27, -5, 22, -9, -20, -9]); fs(c, '#EDE6D6', 1);
        const cols = ['#2E7DD1', '#F2B33A', '#3EA35A', '#E2523A', '#7A5BC8'];
        for (let i = 0; i < 6; i++) { const x = -10 + i * 4.6; box(c, x, -6.5, 4, 3, 3, [cols[i % 5], 'rgba(0,0,0,.35)', 'rgba(255,255,255,.55)'], .5); }
        box(c, -18, -6, 6, 6, 4, ['#FFFFFF', '#C8CCD4', '#F2F4F7'], .8);
        line(c, [-20.5, -9.5, -15.5, -9.5], '#2C3E62', .8);
        poly(c, [-14.6, -12, -12.6, -12, -12.6, -15.5, -14.6, -15.5]); fs(c, '#F07A2E', .6);
      },
      under(c, t) {   // the foam wake behind and the bow wave
        for (let i = 0; i < 6; i++) { const k = ((t * .9 + i / 6) % 1), x = -24 - k * 34, sp = 2 + k * 9, a = .7 * (1 - k);
          line(c, [x + 4, -3, x, -3 - sp], `rgba(255,255,255,${a})`, 1.2); line(c, [x + 4, -2, x, -2 + sp * .6], `rgba(255,255,255,${a})`, 1.2); }
        c.beginPath(); c.moveTo(-24, -2.5); c.lineTo(-58, -6); c.lineTo(-58, 2); c.closePath(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill();
        line(c, [26, -6, 29, -3, 26, 0], 'rgba(255,255,255,.8)', 1.1);
      },
      mot: t => ({ rot: Math.sin(t * 1.4) * .025, dy: Math.sin(t * 1.9) * .4 }) },
    { id: 'ship2', pos: T => [64 + .3 * T, -14 - .1 * T], size: 70, box: [-28, -18, 30, 6], water: 1, like: 'ship1' },
    { id: 'plane', pos: T => [-62 + 7.3 * T, -14 + 1.9 * T], size: 78, box: [-22, -24, 24, 24], air: 1,
      art(c) {
        const wing = sg => { c.beginPath(); c.moveTo(4, 1.8 * sg); c.lineTo(-6, 20 * sg); c.lineTo(-10, 20 * sg); c.lineTo(-4, 1.8 * sg); c.closePath(); fs(c, lin(c, 0, 0, 0, 20 * sg, '#FFFFFF', '#D6DCE6'), 1); };
        wing(-1); wing(1);
        for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(-1, 8.5 * sg, 3.2, 1.5, 0, 0, 7); fs(c, '#9AA6B8', .8); }
        for (const sg of [-1, 1]) { poly(c, [-14, 1 * sg, -19, 8 * sg, -21, 8 * sg, -18, 1 * sg]); fs(c, '#F2F4F8', .8); }
        c.beginPath(); c.moveTo(21, 0); c.quadraticCurveTo(20, -2.6, 15, -2.6); c.lineTo(-18, -2); c.quadraticCurveTo(-22, 0, -18, 2); c.lineTo(15, 2.6); c.quadraticCurveTo(20, 2.6, 21, 0); c.closePath();
        fs(c, lin(c, 0, -3, 0, 3, '#FFFFFF', '#E6EAF0', '#B9C2D0'), 1.1);
        line(c, [-17, 0, 14, 0], '#2E6AD8', 1.1);
        line(c, [18.5, -1.2, 19.8, 0], '#2C3E62', .9);
        poly(c, [-15, -.6, -21, -1.2, -21, 1.2, -15, .6]); fs(c, '#2E6AD8', .6);
      } },
    { id: 'penguins', ll: [22, -70.5], size: 85, box: [-22, -22, 22, 8], vec: 1,
      anim(c, t) {
        for (const [x, y, k, ph] of [[-12, 2, .9, 0], [0, -2, 1, 1.7], [11, 3, .85, 3.1]]) {
          c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(t * 4.2 + ph) * .13);
          ell(c, 2, .6, 6, 1.6); c.fillStyle = 'rgba(40,70,120,.3)'; c.fill();
          poly(c, [-2.6, 0, -.6, -1, .6, -1, 2.6, 0]); fs(c, '#F29A2E', .4);
          c.beginPath(); c.ellipse(0, -7, 4.2, 7, 0, 0, 7); fs(c, lin(c, -4, 0, 4, 0, '#2E3B55', '#1A2236'), .9);
          c.beginPath(); c.ellipse(.7, -6, 2.8, 5.4, 0, 0, 7); fs(c, '#FAFBFD', 0);
          c.beginPath(); c.arc(0, -14, 3, 0, 7); fs(c, '#1F2940', .9);
          ell(c, 1.2, -14.6, .7, .7); fs(c, '#fff', 0); poly(c, [2.4, -14, 5, -13.4, 2.4, -12.8]); fs(c, '#F29A2E', .3);
          c.restore();
        }
      } },
  ];
  for (const L of LIFE) if (L.like) { const s = LIFE.find(x => x.id === L.like); for (const k of ['art', 'under', 'mot']) L[k] = s[k]; }
  // distances_2_finish (06.12, owner): the tiny life icons are gone from the map (camel, plane, bear, kangaroo, whale,
  // penguins, little ships). The life on the wide plans is the water itself (world.js) + 3 BIG ships with a long foam wake,
  // in open sea, each ≥ 7 % of the frame width even on the world plan.
  const ship = LIFE.find(x => x.id === 'ship1');
  const bigWake = (c, t) => {   // a long V of foam behind the stern + churned water + the bow wave
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(-24, -2.5); c.quadraticCurveTo(-60, -2.5 + sg * 6, -95, -2.5 + sg * 15); c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = 2.2; c.stroke(); }
    c.beginPath(); c.moveTo(-24, -4.5); c.lineTo(-95, -16); c.lineTo(-95, 11); c.lineTo(-24, -.5); c.closePath();
    const g = c.createLinearGradient(-24, 0, -95, 0); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill();
    for (let i = 0; i < 9; i++) { const k = ((t * .7 + i / 9) % 1), x = -26 - k * 66, sp = 1.5 + k * 11, a = .85 * (1 - k);
      ell(c, x, -2.5 - sp * .55, 1.6 + k * 2.2, .9 + k); c.fillStyle = `rgba(255,255,255,${a})`; c.fill();
      ell(c, x - 3, -2.5 + sp * .5, 1.4 + k * 2, .8 + k); c.fillStyle = `rgba(255,255,255,${a * .8})`; c.fill(); }
    const b = .6 + .4 * Math.sin(t * 5); line(c, [25, -7, 30, -2.5, 25, 1.5], `rgba(255,255,255,${.9 * b})`, 1.6);
  };
  const BIG = [   // open sea only, slow, away from every hero zone (avoid() still hides them under a ball or the arrow)
    { id: 'bigship1', pos: T => [-13 + .35 * T, -16 + .12 * T] },   // South Atlantic (east: its wake must not cross Brazil), heading north-east
    { id: 'bigship2', pos: T => [72 - .3 * T, -12 - .05 * T] },     // Indian Ocean, heading west
    { id: 'bigship3', pos: T => [-42 + .3 * T, 30 - .1 * T] },      // mid North Atlantic (hidden under the arrows by avoid())
  ].map(s => ({ ...s, size: 130, box: [-28, -18, 30, 6], water: 1, art: ship.art, mot: ship.mot, under: bigWake }));
  const ALL = [...ITEMS.map(x => ({ ...x, lm: 1 })), ...BIG];
  const MINW = 75;   // px (on the 1080 frame): smaller items are not drawn at all (7 % of the width)

  // ---------- sprites: painted once per size bucket (device px per unit, power of 2 steps) ----------
  const SPR = new Map();
  function sprite(it, dpu) {
    const b = Math.min(12, Math.max(.25, 2 ** Math.ceil(Math.log2(dpu * 1.25)))), key = it.id + '@' + b;
    let sp = SPR.get(key); if (sp) return sp;
    const [x0, y0, x1, y1] = it.box, W = Math.ceil((x1 - x0) * b), H = Math.ceil((y1 - y0) * b);
    const cv = new OffscreenCanvas(W, H), c = cv.getContext('2d', { willReadFrequently: true });
    c.setTransform(b, 0, 0, b, -x0 * b, -y0 * b); c.lineCap = 'round'; c.lineJoin = 'round';
    it.art(c, b);
    // a touch less saturated than the heroes (−15 %)
    const im = c.getImageData(0, 0, W, H), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const y = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; d[i] += (y - d[i]) * .15; d[i + 1] += (y - d[i + 1]) * .15; d[i + 2] += (y - d[i + 2]) * .15; }
    c.putImageData(im, 0, 0);
    sp = { cv, b }; SPR.set(key, sp); return sp;
  }

  const SZ = 1.5;   // global size: the bulk of each item ≈ 5 % of the frame width on the world plan
  const grow = z => SZ * cl(2 ** (.62 * (z - 2.05)), .9, 3);   // close-ups: ×3 at most (owner 06.12, was ×5.5)
  const STATIC = new Map();   // (item, pair) → distance to the pair countries (static items)
  function countryA(it, pair, u, v, W, R) {
    if (!pair) return 1;
    const key = it.id + ':' + pair; let r = it.pos ? null : STATIC.get(key);
    if (!r) { r = WORLD.PAIRS[pair].map(id => WORLD.nearCountry(id, u, v)); if (!it.pos) STATIC.set(key, r); }
    let a = 1; for (const n of r) a = Math.min(a, n.inside ? 0 : cl((n.d * W - R * .55) / 10));
    return a;
  }
  function avoidA(o, x, y, R) {
    let a = 1;
    for (const q of o.avoid || []) {
      let d;
      if (q.r !== undefined) d = Math.hypot(x - q.x, y - q.y) - q.r;
      else { const dx = q.x1 - q.x0, dy = q.y1 - q.y0, L = dx * dx + dy * dy || 1, k = cl(((x - q.x0) * dx + (y - q.y0) * dy) / L); d = Math.hypot(x - q.x0 - k * dx, y - q.y0 - k * dy) - q.hw; }
      a *= 1 - q.a * (1 - cl((d - R) / 10));   // a narrow ramp: no half-transparent ghosts on a held plan
    }
    return a;
  }
  const lastDraw = [];   // what was drawn in the last frame (for the overlap check): {id, x0,y0,x1,y1, a}
  function draw(c, v, o) {
    const T = o.T || 0, g = grow(v.z), ks = c.getTransform().a;
    lastDraw.length = 0;
    // the contrail first (under everything else of the plane)
    for (const it of ALL) {
      const ll = it.pos ? it.pos(T) : it.ll, [x, y] = WORLD.P(ll, v), S = it.size * g / 100;
      const [bx0, by0, bx1, by1] = it.box, X0 = x + bx0 * S, Y0 = y + by0 * S, X1 = x + bx1 * S, Y1 = y + by1 * S;
      if (X1 < -40 || X0 > 1120 || Y1 < -40 || Y0 > 1960) continue;
      const R = Math.hypot(X1 - X0, Y1 - Y0) * .36, cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
      const [u, w] = WORLD.U(ll[0], ll[1]);
      let a = countryA(it, o.pair, u, w, v.W, R) * avoidA(o, cx, cy, R) * cl((Y0 - 236) / 50) * (o.lmkA ?? 1) * cl((X1 - X0 - MINW) / 12);
      if (a < .01) continue;
      c.save(); c.globalAlpha = a;
      if (it.air) {   // the plane: heading from its path, a white contrail behind, its shadow far below
        const p2 = WORLD.P(it.pos(T + .1), v), ang = Math.atan2(p2[1] - y, p2[0] - x);
        c.lineCap = 'round';
        for (const sg of [-1, 1]) {
          c.beginPath(); let first = 1;
          for (let k = 0; k <= 16; k++) { const q = WORLD.P(it.pos(T - .03 - k * .14), v), a2 = ang + Math.PI / 2; const px = q[0] + Math.cos(a2) * sg * 5 * S, py = q[1] + Math.sin(a2) * sg * 5 * S; first ? c.moveTo(px, py) : c.lineTo(px, py); first = 0; }
          const tail = WORLD.P(it.pos(T - 2.3), v), gr = c.createLinearGradient(x, y, tail[0], tail[1]); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          c.strokeStyle = gr; c.lineWidth = 2.4 * S; c.stroke();
        }
        c.save(); c.translate(x + 14 * S, y + 26 * S); c.rotate(ang); c.scale(S, S); c.fillStyle = 'rgba(8,24,60,.2)';
        poly(c, [21, 0, -20, -2.4, -20, 2.4]); c.fill(); poly(c, [4, 0, -7, -19, -10, -19, -4, 0, -10, 19, -7, 19]); c.fill(); c.restore();
        c.translate(x, y); c.rotate(ang); c.scale(S, S);
        const sp = sprite(it, S * ks); c.drawImage(sp.cv, bx0, by0, bx1 - bx0, by1 - by0);
      } else {
        c.translate(x, y); c.scale(S, S);
        if (it.hop) {   // the kangaroo hops: shadow stays, the body jumps with squash and stretch
          const p = (T % 1.15) / 1.15, h = p < .55 ? Math.sin(Math.PI * p / .55) : 0, sq = p >= .55 && p < .7 ? Math.sin(Math.PI * (p - .55) / .15) : 0;
          ell(c, 2, 1, 12 * (1 - .3 * h), 2.6 * (1 - .3 * h)); c.fillStyle = `rgba(8,24,60,${.3 * (1 - .4 * h)})`; c.fill();
          c.translate(0, -h * 9); c.scale(1 + .1 * sq - .05 * h, 1 - .12 * sq + .08 * h);
        }
        const m = it.mot ? it.mot(T) : {};
        if (it.under && !it.vec) it.under(c, T);
        c.translate(0, m.dy || 0); c.rotate(m.rot || 0);
        if (!it.vec) { const sp = sprite(it, S * ks); c.drawImage(sp.cv, bx0, by0, bx1 - bx0, by1 - by0); }
        if (it.anim) it.anim(c, T);
      }
      c.restore();
      lastDraw.push({ id: it.id, x0: X0, y0: Y0, x1: X1, y1: Y1, a });
    }
  }
  return { draw, ITEMS, LIFE, ALL, lastDraw, grow };
})();
