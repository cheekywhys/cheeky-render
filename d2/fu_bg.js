// d2/fu_bg.js — fusion_1 fix1: backgrounds after the drop. One lighting for all four: night, a fire glow from below, drifting smoke,
// flying embers. Each country has its place as a dark, slightly blurred SILHOUETTE behind the ball (cached once per country on an
// offscreen canvas), plus live lights on top: US — night Manhattan (lit windows flicker, searchlight beams, the Statue of Liberty's
// torch); DE — a night autobahn (headlight/taillight speed streaks) with the floodlit Brandenburg Gate far away; SU — a burning city
// with factory chimneys (smoke plumes, burning windows, o.flash = the distant blast lighting it up); CN — the Great Wall on the
// mountains, red lanterns swaying, small fireworks in the sky. FUB.draw(c, t, id, o).
window.FUB = (() => {
  const { ease, cl, seg, lerp } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos;
  const HZ = 1480;   // the city's ground line (hidden behind the ball / the fire at the bottom)
  const cache = {};
  const SIL = '#12060E', SIL2 = '#1E0A12';

  // ---------- night base ----------
  function base(c, t) {
    const g = c.createLinearGradient(0, 0, 0, 1920);
    g.addColorStop(0, '#07040E'); g.addColorStop(.3, '#1A0818'); g.addColorStop(.58, '#4A1018'); g.addColorStop(.78, '#A8321A'); g.addColorStop(1, '#F07A22');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const gl = c.createRadialGradient(540, 1900, 80, 540, 1700, 1300); gl.addColorStop(0, 'rgba(255,150,50,.55)'); gl.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = gl; c.fillRect(0, 0, 1080, 1920);
    // faint stars high up
    c.fillStyle = 'rgba(255,240,220,.6)'; for (let i = 0; i < 40; i++) { const x = hash(i * 9.1) * 1080, y = 300 + hash(i * 4.3) * 420, a = .3 + .3 * sin(t * 3 + i); c.globalAlpha = a; c.fillRect(x, y, 2.5, 2.5); } c.globalAlpha = 1;
  }
  function smoke(c, t, n = 9, a0 = .28) {
    for (let i = 0; i < n; i++) { const y = 520 + hash(i * 3.7) * 900, x = ((hash(i * 1.9) * 1600 + t * (14 + 16 * hash(i))) % 1700) - 300, R = 180 + 160 * hash(i * 5.3);
      const g = c.createRadialGradient(x, y, 10, x, y, R); g.addColorStop(0, `rgba(40,22,30,${a0})`); g.addColorStop(1, 'rgba(40,22,30,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
  }
  function fireFront(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const f = c.createLinearGradient(0, 1920, 0, 1300); f.addColorStop(0, 'rgba(255,120,30,.7)'); f.addColorStop(.5, 'rgba(255,60,20,.25)'); f.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = f; c.fillRect(0, 1300, 1080, 620);
    for (let i = 0; i < 22; i++) { const x = i * 52 - 20 + sin(t * 2 + i) * 10, h = 120 + 120 * hash(i * 3.3) + 50 * sin(t * (5 + hash(i) * 4) + i), w = 46 + 20 * hash(i);
      for (const [col, sc] of [['rgba(232,48,14,.5)', 1], ['rgba(255,138,26,.5)', .7], ['rgba(255,225,90,.45)', .4]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * sc, 1930); c.quadraticCurveTo(x - w * sc * .8, 1930 - h * sc * .6, x + sin(t * 6 + i) * 18, 1930 - h * sc); c.quadraticCurveTo(x + w * sc * .8, 1930 - h * sc * .6, x + w * sc, 1930); c.closePath(); c.fill(); } }
    c.restore();
  }
  function finish(c, t) {
    FRA.embers(c, t, 80);
    const v = c.createRadialGradient(540, 1000, 520, 540, 1000, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,0,4,.5)'); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
  }
  // a silhouette layer: dark fill with a warm under-glow from the fire (lighter at the bottom), slightly blurred
  function layer(id, paint) {
    if (cache[id]) return cache[id];
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const m = cv.getContext('2d');
    const raw = document.createElement('canvas'); raw.width = 1080; raw.height = 1920; const r = raw.getContext('2d');
    const data = paint(r) || {};
    // tint: a warm rim from below
    r.globalCompositeOperation = 'source-atop'; const g = r.createLinearGradient(0, 600, 0, 1600); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(160,50,20,.55)'); r.fillStyle = g; r.fillRect(0, 0, 1080, 1920);
    m.filter = 'blur(3px)'; m.drawImage(raw, 0, 0); m.filter = 'none';
    return (cache[id] = { cv, ...data });
  }

  // ---------- USA: night Manhattan ----------
  function usLayer() {
    return layer('US', (r) => {
      const win = []; let x = -20, i = 0;
      while (x < 1100) { const w = 70 + 90 * hash(i * 2.3), h = 380 + 620 * Math.pow(hash(i * 5.1), 1.4) * (Math.abs(x - 540) > 330 ? 1.15 : .9), top = HZ - h;
        r.fillStyle = i % 3 ? SIL : SIL2; r.fillRect(x, top, w, h + 20);
        const sb = hash(i * 7.7); if (sb > .5) { r.fillRect(x + w * .2, top - 70, w * .6, 72); if (sb > .75) { r.fillRect(x + w * .4, top - 150, w * .2, 82); r.fillRect(x + w * .48, top - 240, w * .04, 92); } }
        for (let yy = top + 18; yy < HZ - 10; yy += 26) for (let xx = x + 10; xx < x + w - 12; xx += 18) if (hash(xx * .31 + yy * .77) > .45) win.push([xx, yy, hash(xx + yy * 3)]);
        x += w + 6 + 20 * hash(i * 3.9); i++; }
      // the Empire State-like tower (left) with setbacks and a spire
      r.fillStyle = SIL; r.fillRect(90, 760, 150, 760); r.fillRect(110, 640, 110, 130); r.fillRect(135, 540, 60, 110); r.fillRect(158, 380, 14, 170);
      for (let yy = 780; yy < HZ; yy += 26) for (let xx = 100; xx < 230; xx += 18) if (hash(xx * .13 + yy * .21) > .4) win.push([xx, yy, hash(xx * yy)]);
      return { win };
    });
  }
  // the Statue of Liberty (fix2: a readable silhouette, not just a hanging flame): star-fort base, pedestal, robe with folds, head
  // with the 7-ray crown, the right arm raised with the torch, the tablet in the left; green patina lit from the searchlights
  function statue(c, t) {
    c.save(); c.translate(968, 1490); c.scale(.92, .92); c.lineJoin = 'round'; c.lineCap = 'round';
    const pat = c.createLinearGradient(-70, 0, 70, 0); pat.addColorStop(0, '#6FA294'); pat.addColorStop(.45, '#3E6A60'); pat.addColorStop(1, '#1E3A34');
    const stone = c.createLinearGradient(-110, 0, 110, 0); stone.addColorStop(0, '#5A4A48'); stone.addColorStop(1, '#2A1E20');
    const ink = '#0C0608'; c.lineWidth = 4; c.strokeStyle = ink;
    c.fillStyle = stone; c.beginPath(); c.moveTo(-140, 0); c.lineTo(-120, -50); c.lineTo(120, -50); c.lineTo(140, 0); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.rect(-80, -270, 160, 222); c.fill(); c.stroke(); c.beginPath(); c.rect(-96, -290, 192, 24); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,220,160,.35)'; for (let i = 0; i < 3; i++) c.fillRect(-60 + i * 48, -230, 24, 60);
    // robe
    c.fillStyle = pat; c.beginPath(); c.moveTo(-66, -290); c.quadraticCurveTo(-58, -450, -40, -600); c.lineTo(40, -600); c.quadraticCurveTo(62, -450, 70, -290); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(10,30,26,.7)'; c.lineWidth = 3; for (const x of [-34, -10, 14, 38]) { c.beginPath(); c.moveTo(x * .6, -590); c.quadraticCurveTo(x + 6, -440, x, -296); c.stroke(); }
    c.strokeStyle = ink; c.lineWidth = 4;
    // tablet arm (left)
    c.save(); c.translate(48, -520); c.rotate(.25); c.fillStyle = pat; c.fillRect(-18, -46, 40, 80); c.strokeRect(-18, -46, 40, 80); c.restore();
    // raised arm with the torch
    c.lineWidth = 30; c.strokeStyle = ink; c.beginPath(); c.moveTo(-26, -585); c.lineTo(-52, -760); c.stroke(); c.lineWidth = 22; c.strokeStyle = '#4E7E72'; c.stroke();
    c.fillStyle = '#C9A040'; c.beginPath(); c.moveTo(-70, -790); c.lineTo(-38, -790); c.lineTo(-46, -760); c.lineTo(-62, -760); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke();
    // head + crown
    c.fillStyle = pat; c.beginPath(); c.arc(0, -628, 27, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    for (let k = -3; k <= 3; k++) { const a = -Math.PI / 2 + k * .32; c.beginPath(); c.moveTo(cos(a) * 22, -640 + sin(a) * 22); c.lineTo(cos(a) * 58, -640 + sin(a) * 58); c.lineWidth = 10; c.strokeStyle = ink; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#5A8E80'; c.stroke(); }
    // torch flame + glow
    c.globalCompositeOperation = 'lighter'; const fl = 1 + .15 * sin(t * 13), fx = -54, fy = -800;
    const g = c.createRadialGradient(fx, fy, 2, fx, fy, 110 * fl); g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(fx, fy, 110 * fl, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,200,80,.95)'; c.beginPath(); c.moveTo(fx - 16, fy + 10); c.quadraticCurveTo(fx - 14, fy - 26 * fl, fx + 3 * sin(t * 9), fy - 44 * fl); c.quadraticCurveTo(fx + 16, fy - 18, fx + 16, fy + 10); c.closePath(); c.fill();
    c.restore();
  }
  function US(c, t) {
    // searchlights from the ground
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const x0 = [150, 420, 700, 980][i], a = -Math.PI / 2 + .45 * sin(t * (.5 + .13 * i) + i * 1.7);
      const g = c.createLinearGradient(x0, HZ, x0 + cos(a) * 1500, HZ + sin(a) * 1500); g.addColorStop(0, 'rgba(255,240,200,.32)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, HZ); c.lineTo(x0 + cos(a - .05) * 1600, HZ + sin(a - .05) * 1600); c.lineTo(x0 + cos(a + .05) * 1600, HZ + sin(a + .05) * 1600); c.closePath(); c.fill(); }
    c.restore();
    smoke(c, t, 7, .22);
    const L = usLayer(); c.drawImage(L.cv, 0, 0, 1080, 1920);
    // windows (warm, some flicker), the torch flame
    for (const [x, y, h] of L.win) { const f = hash(Math.floor(t * 3 + h * 50) * 1.3 + x); if (f < .06) continue; c.fillStyle = h > .8 ? 'rgba(170,220,255,.85)' : `rgba(255,${200 + 40 * h | 0},120,${.55 + .35 * h})`; c.fillRect(x, y, 8, 11); }
    statue(c, t);
  }

  // ---------- GERMANY: night autobahn + the Brandenburg Gate far away ----------
  const VP = [300, 930];
  function deLayer() {
    return layer('DE', (r) => {
      // far hills and trees on the horizon
      r.fillStyle = SIL2; r.beginPath(); r.moveTo(0, 960); for (let x = 0; x <= 1080; x += 30) r.lineTo(x, 930 - 30 * sin(x * .008) - 20 * hash(x * .1)); r.lineTo(1080, 1100); r.lineTo(0, 1100); r.closePath(); r.fill();
      // the gate: 6 columns, entablature, attic, the quadriga on top
      r.save(); r.translate(VP[0], VP[1] + 4); r.fillStyle = SIL;
      r.fillRect(-150, -26, 300, 26); for (let k = 0; k < 6; k++) r.fillRect(-140 + k * 54, -150, 18, 126);
      r.fillRect(-160, -180, 320, 32); r.fillRect(-70, -215, 140, 36);
      r.beginPath(); r.moveTo(-45, -215); r.lineTo(-38, -250); r.lineTo(-10, -258); r.lineTo(0, -280); r.lineTo(10, -258); r.lineTo(40, -248); r.lineTo(45, -215); r.closePath(); r.fill();
      r.restore();
      // the road: dark asphalt from the vanishing point to the bottom, with the side barriers
      r.fillStyle = '#0B060A'; r.beginPath(); r.moveTo(VP[0] - 8, VP[1]); r.lineTo(VP[0] + 8, VP[1]); r.lineTo(1500, 1920); r.lineTo(-700, 1920); r.closePath(); r.fill();
      r.strokeStyle = '#2A1A1E'; r.lineWidth = 6; for (const xe of [-700, 1500]) { r.beginPath(); r.moveTo(VP[0], VP[1] - 10); r.lineTo(xe, 1800); r.stroke(); }
    });
  }
  function DE(c, t) {
    smoke(c, t, 6, .2);
    const L = deLayer(); c.drawImage(L.cv, 0, 0, 1080, 1920);
    // the gate floodlit: a warm glow + lit column edges
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(VP[0], VP[1] - 120, 10, VP[0], VP[1] - 120, 260); g.addColorStop(0, 'rgba(255,210,130,.55)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(VP[0] - 300, VP[1] - 400, 600, 500);
    c.fillStyle = 'rgba(255,215,140,.55)'; for (let k = 0; k < 6; k++) c.fillRect(VP[0] - 140 + k * 54, VP[1] - 146, 5, 118); c.fillRect(VP[0] - 160, VP[1] - 178, 320, 5);
    // speed streaks: lanes from the vanishing point; white headlights coming at us on the left, red taillights going away on the right
    c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const lane = (i % 6) - 2.5, side = lane < 0 ? 1 : -1, ph = (t * (side > 0 ? 1.1 : .7) + hash(i * 3.1)) % 1, e = side > 0 ? ph * ph : 1 - ph * ph;
      const xe = VP[0] + lane * 330, ye = 1920, p0 = Math.max(0, e - .45), p1 = e;
      const P = p => [lerp(VP[0], xe, p), lerp(VP[1], ye, p)], a = P(p0), b = P(p1);
      const lg = c.createLinearGradient(...a, ...b); lg.addColorStop(0, side > 0 ? 'rgba(255,250,225,0)' : 'rgba(255,70,50,0)'); lg.addColorStop(1, side > 0 ? 'rgba(255,250,225,.7)' : 'rgba(255,90,60,.55)'); c.strokeStyle = lg; c.lineWidth = 1.5 + 4 * p1; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
      c.strokeStyle = side > 0 ? 'rgba(200,220,255,.08)' : 'rgba(255,60,40,.07)'; c.lineWidth = 6 + 22 * p1; c.stroke(); }
    // lane dashes
    c.fillStyle = 'rgba(255,230,180,.45)'; for (const lane of [-1, 1]) for (let k = 0; k < 8; k++) { const p = ((k / 8 + t * 1.6) % 1), q = p * p, x = lerp(VP[0], VP[0] + lane * 600, q), y = lerp(VP[1], 1920, q), w = 2 + 12 * q, h = 6 + 60 * q; c.fillRect(x - w / 2, y, w, h); }
    c.restore();
  }

  // ---------- USSR: a burning city with factory chimneys ----------
  function suLayer() {
    return layer('SU', (r) => {
      const win = [], stacks = [], fires = []; let x = -20, i = 0;
      while (x < 1100) { const w = 90 + 110 * hash(i * 4.1), h = 260 + 380 * hash(i * 2.7), top = HZ - h; r.fillStyle = i % 2 ? SIL : SIL2;
        if (hash(i * 6.3) > .55) { r.beginPath(); r.moveTo(x, top + 40); for (let k = 0; k < 4; k++) { r.lineTo(x + w * (k + .5) / 4, top); r.lineTo(x + w * (k + 1) / 4, top + 40); } r.lineTo(x + w, HZ + 20); r.lineTo(x, HZ + 20); r.closePath(); r.fill(); }   // saw-tooth factory roof
        else r.fillRect(x, top, w, h + 20);
        for (let yy = top + 50; yy < HZ - 10; yy += 34) for (let xx = x + 12; xx < x + w - 14; xx += 24) if (hash(xx * .21 + yy * .53) > .55) win.push([xx, yy, hash(xx * 1.7 + yy)]);
        if (hash(i * 8.8) > .5) fires.push([x + w * .5, top]);
        x += w + 4; i++; }
      for (const [sx, sh, sw] of [[160, 820, 34], [250, 700, 28], [820, 860, 36], [930, 720, 30], [600, 640, 26]]) { r.fillStyle = SIL; r.beginPath(); r.moveTo(sx - sw / 2, HZ); r.lineTo(sx - sw * .35, HZ - sh); r.lineTo(sx + sw * .35, HZ - sh); r.lineTo(sx + sw / 2, HZ); r.closePath(); r.fill(); r.fillRect(sx - sw * .45, HZ - sh - 8, sw * .9, 14); stacks.push([sx, HZ - sh - 8, sw]); }
      return { win, stacks, fires };
    });
  }
  function SU(c, t, o = {}) {
    smoke(c, t, 10, .32);
    if (o.blast) o.blast(c);   // the distant blast behind the city
    const L = suLayer(); c.drawImage(L.cv, 0, 0, 1080, 1920);
    // chimney smoke plumes (dark, rising, drifting right) with a red glow at the mouth
    for (const [sx, sy, sw] of L.stacks) { for (let k = 0; k < 9; k++) { const ph = (t * .35 + k / 9 + hash(sx)) % 1, x = sx + ph * 160 + sin(ph * 6 + sx) * 20, y = sy - ph * 420, R = sw * (.6 + ph * 3.2);
        c.fillStyle = `rgba(30,18,22,${.55 * (1 - ph)})`; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); }
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,90,30,.5)'; c.beginPath(); c.ellipse(sx, sy, sw * .6, 8, 0, 0, TAU); c.fill(); c.restore(); }
    // burning windows + roof fires
    for (const [x, y, h] of L.win) { const f = .55 + .45 * sin(t * (4 + 6 * h) + h * 20); c.fillStyle = `rgba(255,${110 + 80 * h | 0},30,${.5 + .4 * f})`; c.fillRect(x, y, 12, 16); }
    for (const [fx, fy] of L.fires) FRA.fire(c, fx, fy + 30, 40, 1, t + fx, { n: 6, spread: 1 });
    // the blast's light washes over the city
    if (o.flash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,220,160,${.5 * o.flash})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  }

  // ---------- CHINA: the Great Wall on the mountains, red lanterns, fireworks ----------
  function cnLayer() {
    return layer('CN', (r) => {
      const ridge = (y0, amp, f, ph, col) => { const P = []; for (let x = -20; x <= 1100; x += 10) P.push([x, y0 - amp * (.6 * Math.abs(sin(x * f + ph)) + .4 * Math.abs(sin(x * f * 2.3 + ph * 1.7)))]); r.fillStyle = col; r.beginPath(); r.moveTo(-20, 1920); P.forEach(p => r.lineTo(...p)); r.lineTo(1100, 1920); r.closePath(); r.fill(); return P; };
      ridge(1000, 260, .004, 1.3, '#2A0E1A');
      const P = ridge(1260, 300, .0055, .2, SIL2);
      // the wall along the near ridge: a thick band with crenellations and watchtowers
      r.fillStyle = SIL; const towers = [];
      for (let i = 0; i < P.length - 1; i++) { const [x, y] = P[i], [x2, y2] = P[i + 1]; r.beginPath(); r.moveTo(x, y - 34); r.lineTo(x2, y2 - 34); r.lineTo(x2, y2 + 6); r.lineTo(x, y + 6); r.closePath(); r.fill(); if (i % 2 === 0) r.fillRect(x, y - 46, 6, 14); if (i % 26 === 13) towers.push([x, y]); }
      for (const [x, y] of towers) { r.fillRect(x - 30, y - 110, 60, 80); r.beginPath(); r.moveTo(x - 42, y - 110); r.lineTo(x, y - 145); r.lineTo(x + 42, y - 110); r.closePath(); r.fill(); }
      ridge(1560, 200, .007, 2.1, SIL);
      return { towers };
    });
  }
  function CN(c, t, o = {}) {
    // distant fireworks in the sky (small)
    for (let i = 0; i < 4; i++) { const per = 1.4, tb = Math.floor((t + i * .37) / per) * per + .4 - i * .37, x = 120 + hash(Math.floor(tb * 3) + i) * 840, y = 420 + hash(Math.floor(tb * 5) + i * 2) * 240;
      FUQ.firework(c, x, y, tb, t, [[45, 330], [130, 200], [0, 50], [280, 160]][i], 130); }
    smoke(c, t, 6, .2);
    const L = cnLayer(); c.drawImage(L.cv, 0, 0, 1080, 1920);
    c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y] of L.towers) { c.fillStyle = 'rgba(255,170,70,.65)'; c.fillRect(x - 10, y - 90, 8, 14); c.fillRect(x + 4, y - 90, 8, 14); } c.restore();
    // red lanterns on strings across the upper part (sway), with a warm glow
    for (const [y0, n, ph] of [[360, 6, 0], [470, 5, 1.7]]) {
      c.strokeStyle = 'rgba(30,10,10,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, y0 - 40); c.quadraticCurveTo(540, y0 + 40, 1100, y0 - 40); c.stroke();
      for (let k = 0; k < n; k++) { const u = (k + .5) / n, x = lerp(-20, 1100, u), y = lerp(y0 - 40, y0 - 40, u) + 80 * u * (1 - u) * 2 * .5 + 40 * 4 * u * (1 - u) * .5, sw = .12 * sin(t * 2.2 + k + ph);
        c.save(); c.translate(x, y); c.rotate(sw);
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 44, 4, 0, 44, 90); g.addColorStop(0, 'rgba(255,120,60,.55)'); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 44, 90, 0, TAU); c.fill(); c.restore();
        c.strokeStyle = '#2A0A0A'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 14); c.stroke();
        c.fillStyle = '#3A1A0A'; c.fillRect(-14, 12, 28, 7); c.fillRect(-14, 70, 28, 7);
        const lg = c.createRadialGradient(-6, 38, 4, 0, 44, 34); lg.addColorStop(0, '#FF8A50'); lg.addColorStop(.6, '#E0201A'); lg.addColorStop(1, '#8A0A0A'); c.fillStyle = lg; c.beginPath(); c.ellipse(0, 44, 30, 28, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(80,10,5,.6)'; c.lineWidth = 2; for (const kx of [-16, 0, 16]) { c.beginPath(); c.ellipse(0, 44, Math.abs(kx) + 2, 28, 0, Math.PI * .5, Math.PI * 1.5, kx > 0); c.stroke(); }
        c.strokeStyle = '#FFC830'; c.lineWidth = 2.5; for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(q * 3, 77); c.lineTo(q * 4, 100 + 4 * sin(t * 5 + q)); c.stroke(); }
        c.restore(); } }
  }

  function draw(c, t, id, o = {}) {
    base(c, t);
    if (id === 'US') US(c, t, o); else if (id === 'DE') DE(c, t, o); else if (id === 'SU') SU(c, t, o); else if (id === 'CN') CN(c, t, o);
    fireFront(c, t); finish(c, t);
  }
  return { draw, base, smoke };
})();
