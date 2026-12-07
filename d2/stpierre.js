// d2/stpierre.js вЂ” pair 3 reaction as a LIVE scene (new style 05.12): Saint-Pierre (France) off Newfoundland. North-Atlantic
// teal sea with waves and foam, the island in 3/4 view (rocky shore, grass, colourful houses, a red-white lighthouse with a
// turning beam), France (beret) at a cafГ© table; Canada in a wooden rowboat (maple flag) fishing with a rod (reel, line,
// float); a fish jumps, gulls. Canada pulls out вЂ¦ a baguette (drips), stone face; France fumes; Canada tosses a bottle of
// maple syrup over (label, в‰Ґ 1 s in the air) вЂ” it lands on the cafГ© table. rt = time from the reveal, в€’0.3 вЂ¦ 2.31.
window.STPIERRE = (() => {
  const { ease, cl, seg, lerp, INK } = ART, L = LIFE, K = KIT, rnd = L.rnd;
  const F = K.frame(-56.1636, 46.8273, 7400, [520, 1250]);
  let ISL = null, inLand = () => false, STATIC = null;
  const ST = { x0: -120, y0: -120, w: 1320, h: 2160 }, CLIFF = 34;
  const REEL = [.1, 1.2], SNAP = 1.2, SYR = [1.2, 2.25];   // reel the catch in (1.1 s); the snap; the syrup flight (1.05 s)
  const FRc = [250, 1500], BOAT = [800, 1000], TABLE = [470, 1625];

  function setup(ks) {
    ISL = F.rings('stpierre', { smooth: 3 }).filter(P => P.some(([x, y]) => x > -400 && x < 1500 && y > -400 && y < 2400));
    const hit = new OffscreenCanvas(4, 4).getContext('2d'); K.paths(hit, ISL); inLand = (x, y) => hit.isPointInPath(x, y);
    const q = ks * 1.12, cv = new OffscreenCanvas(Math.round(ST.w * q), Math.round(ST.h * q)), c = cv.getContext('2d');
    c.scale(q, q); c.translate(-ST.x0, -ST.y0);
    let g = c.createLinearGradient(0, 0, 500, 1920); g.addColorStop(0, '#1A5F8E'); g.addColorStop(1, '#227BA8'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    c.lineJoin = 'round';
    for (const [w, col, bl] of [[420, '#2A88AE', 50], [220, '#37A3BC', 30], [100, '#58C0C6', 14], [40, '#9FE0D6', 6]]) { c.filter = `blur(${bl}px)`; c.strokeStyle = col; c.lineWidth = w; K.paths(c, ISL, 0, CLIFF * .6); c.stroke(); }
    c.filter = 'none';
    for (const P of ISL) K.cliff(c, P, CLIFF, ['#8A7B6A', '#4A3F36']);
    c.save(); K.paths(c, ISL); c.clip();
    g = c.createLinearGradient(0, 700, 700, 1800); g.addColorStop(0, '#7CCB5A'); g.addColorStop(1, '#4E9E45'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    for (let i = 0; i < 30; i++) { const x = rnd(i * 3.1) * 1200 - 60, y = rnd(i * 7.7) * 2000, R = 40 + 80 * rnd(i * 2.3); const gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, i % 3 ? 'rgba(160,215,110,.55)' : 'rgba(60,120,60,.45)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
    // a light rocky rim inside the coast, grass tufts, little rocks
    c.strokeStyle = 'rgba(205,190,160,.85)'; c.lineWidth = 26; K.paths(c, ISL); c.stroke();
    for (let i = 0; i < 220; i++) { const x = rnd(i * 2.9 + 1) * 1200 - 60, y = rnd(i * 5.3) * 2000; if (!inLand(x, y)) continue; c.strokeStyle = i % 2 ? 'rgba(40,100,40,.6)' : 'rgba(200,240,150,.65)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x - 2, y - 9); c.moveTo(x, y); c.lineTo(x + 1, y - 12); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 8); c.stroke(); }
    // a footpath of pale gravel from the houses to the cafГ©
    c.strokeStyle = 'rgba(235,220,180,.9)'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(120, 1180); c.quadraticCurveTo(300, 1470, 470, 1440); c.stroke();
    c.restore();
    c.lineWidth = 5; c.strokeStyle = INK; K.paths(c, ISL); c.stroke();
    STATIC = cv;
  }
  function camera(rt) { return { z: 1 + .06 * ease.io(seg(rt, 0, 2.31)), sx: 0, sy: 0 }; }

  // ---------- props ----------
  function house(c, x, y, w, col, roof) {   // a little house from above at an angle: front wall, roof with two slopes, door, windows
    const h = w * .62, rh = w * .5;
    c.lineWidth = 3.5; c.strokeStyle = INK; c.lineJoin = 'round';
    c.fillStyle = col; c.fillRect(x - w / 2, y - h, w, h); c.strokeRect(x - w / 2, y - h, w, h);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + w * .2, y - h, w * .3, h);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 6, y - h); c.lineTo(x - w / 2 + 6, y - h - rh); c.lineTo(x + w / 2 - 6, y - h - rh); c.lineTo(x + w / 2 + 6, y - h); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(26,20,40,.35)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - w / 2 + k * w / 4 - 4, y - h - 2); c.lineTo(x - w / 2 + k * w / 4 + 2, y - h - rh + 2); c.stroke(); }
    c.fillStyle = '#FFF4C2'; c.strokeStyle = INK; c.lineWidth = 2.5; for (const dx of [-.3, .3]) { c.fillRect(x + dx * w - 7, y - h * .7, 14, 14); c.strokeRect(x + dx * w - 7, y - h * .7, 14, 14); }
    c.fillStyle = '#5A3A22'; c.fillRect(x - 8, y - 26, 16, 26); c.strokeRect(x - 8, y - 26, 16, 26);
  }
  function lighthouse(c, x, y, t) {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 40, y + 6, 60, 16, .2, 0, 7); c.fill();
    const H = 230, w0 = 46, w1 = 30;
    c.save(); c.beginPath(); c.moveTo(x - w0, y); c.lineTo(x - w1, y - H); c.lineTo(x + w1, y - H); c.lineTo(x + w0, y); c.closePath(); c.clip();
    for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#FFFFFF' : '#E2353B'; c.fillRect(x - 60, y - (k + 1) * H / 5, 120, H / 5 + 1); }
    const g = c.createLinearGradient(x - w0, 0, x + w0, 0); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,40,.3)'); c.fillStyle = g; c.fillRect(x - 60, y - H, 120, H);
    c.restore();
    c.lineWidth = 4.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - w0, y); c.lineTo(x - w1, y - H); c.lineTo(x + w1, y - H); c.lineTo(x + w0, y); c.closePath(); c.stroke();
    c.fillStyle = '#2A2B36'; c.fillRect(x - 40, y - H - 8, 80, 12); c.strokeRect(x - 40, y - H - 8, 80, 12);
    c.fillStyle = '#FFE97A'; c.fillRect(x - 24, y - H - 50, 48, 42); c.strokeRect(x - 24, y - H - 50, 48, 42);
    c.fillStyle = '#E2353B'; c.beginPath(); c.moveTo(x - 32, y - H - 50); c.lineTo(x, y - H - 82); c.lineTo(x + 32, y - H - 50); c.closePath(); c.fill(); c.stroke();
    // the turning beam
    const a = t * 2.2, cx = x, cy = y - H - 30;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const s of [0, Math.PI]) { const gg = c.createRadialGradient(cx, cy, 10, cx, cy, 420); gg.addColorStop(0, 'rgba(255,240,150,.3)'); gg.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = gg; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 420, a + s - .1, a + s + .1); c.closePath(); c.fill(); }
    c.restore();
  }
  function table(c, x, y, t, hit) {   // a round cafГ© table, red-white checked cloth, a cup of coffee with steam, a croissant
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 30, y + 10, 95, 28, 0, 0, 7); c.fill();
    c.lineWidth = 4; c.strokeStyle = INK; c.fillStyle = '#3A3A44'; c.fillRect(x - 6, y - 70, 12, 70); c.strokeRect(x - 6, y - 70, 12, 70);
    const ty = y - 70 + (hit > 0 ? 6 * Math.sin(Math.PI * hit) : 0);
    c.save(); c.beginPath(); c.ellipse(x, ty, 92, 40, 0, 0, 7); c.clip();
    c.fillStyle = '#FFFFFF'; c.fillRect(x - 100, ty - 50, 200, 100);
    c.fillStyle = '#E2353B'; for (let i = -6; i <= 6; i++) for (let j = -3; j <= 3; j++) if ((i + j) % 2 === 0) { c.save(); c.translate(x + i * 16, ty + j * 12); c.transform(1, 0, -.4, 1, 0, 0); c.fillRect(-8, -6, 16, 12); c.restore(); }
    c.restore();
    c.beginPath(); c.ellipse(x, ty, 92, 40, 0, 0, 7); c.stroke();
    c.fillStyle = '#E2353B'; c.beginPath(); c.moveTo(x - 92, ty); c.quadraticCurveTo(x, ty + 70, x + 92, ty); c.lineTo(x + 86, ty + 18); c.quadraticCurveTo(x, ty + 82, x - 86, ty + 18); c.closePath(); c.fill(); c.stroke();
    // cup + saucer + steam
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(x - 30, ty - 4, 26, 10, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 46, ty - 30); c.lineTo(x - 42, ty - 6); c.quadraticCurveTo(x - 30, ty, x - 18, ty - 6); c.lineTo(x - 14, ty - 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#6B3A1E'; c.beginPath(); c.ellipse(x - 30, ty - 30, 16, 6, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = INK; c.beginPath(); c.arc(x - 12, ty - 18, 7, -1.2, 1.2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round';
    for (let k = 0; k < 2; k++) { const ph = (t * 1.3 + k * .5) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(x - 34 + k * 8, ty - 40 - ph * 40); c.quadraticCurveTo(x - 44 + k * 8, ty - 55 - ph * 40, x - 32 + k * 8, ty - 70 - ph * 40); c.stroke(); }
    c.globalAlpha = 1;
    // croissant
    c.save(); c.translate(x + 38, ty - 6); c.rotate(-.2); c.lineWidth = 3; c.strokeStyle = INK;
    for (let k = -2; k <= 2; k++) { const g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#F7C46A'); g.addColorStop(1, '#C27A2C'); c.fillStyle = g; c.beginPath(); c.ellipse(k * 12, Math.abs(k) * 5, 12 - Math.abs(k) * 2, 15 - Math.abs(k) * 3, k * .35, 0, 7); c.fill(); c.stroke(); }
    c.restore();
    return ty;
  }
  function boat(c, x, y, t, part) {   // a wooden rowboat from above at an angle; part 'back' = hull + inside, 'front' = the near rim + oars
    const bob = Math.sin(t * 2.1) * 4, roll = Math.sin(t * 1.6) * .03;
    c.save(); c.translate(x, y + bob); c.rotate(-.12 + roll);
    const Lh = 250, W = 95;
    const hull = () => { c.beginPath(); c.moveTo(-Lh, 0); c.quadraticCurveTo(-Lh * .7, -W, 0, -W); c.quadraticCurveTo(Lh * .8, -W, Lh, -10); c.quadraticCurveTo(Lh * .8, W * .9, 0, W); c.quadraticCurveTo(-Lh * .7, W, -Lh, 0); c.closePath(); };
    if (part === 'back') {
      c.fillStyle = 'rgba(10,40,70,.35)'; c.save(); c.translate(14, 30); c.scale(1.05, 1.05); hull(); c.fill(); c.restore();   // shadow in the water
      // ripples
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; for (let k = 0; k < 2; k++) { const ph = (t * .7 + k * .5) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(0, 10, Lh * (1.05 + .3 * ph), W * (1.1 + .5 * ph), 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
      c.fillStyle = '#8A4E25'; c.save(); c.translate(0, 22); hull(); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.restore();   // outer side
      const g = c.createLinearGradient(0, -W, 0, W); g.addColorStop(0, '#E0A262'); g.addColorStop(1, '#B9733A');
      c.fillStyle = g; hull(); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
      c.save(); hull(); c.clip(); c.strokeStyle = 'rgba(110,60,25,.55)'; c.lineWidth = 3; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(-Lh, k * 26); c.quadraticCurveTo(0, k * 30 + 6, Lh, k * 20); c.stroke(); }
      c.fillStyle = '#7A4520'; c.fillRect(-60, -W, 34, 2 * W); c.fillRect(110, -W, 30, 2 * W); c.restore();   // benches
      c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-60, -W * .92, 34, W * 1.84); c.strokeRect(110, -W * .9, 30, W * 1.8);
      // a maple-leaf flag on the stern
      c.lineWidth = 4; c.beginPath(); c.moveTo(-Lh + 30, 0); c.lineTo(-Lh + 30, -120); c.stroke();
      const fl = Math.sin(t * 6) * 6; c.save(); c.translate(-Lh + 32, -120); c.transform(1, fl * .01, 0, 1, 0, 0); ART.flag(c, 'CA', 0, 0, 80, 40); c.lineWidth = 3; c.strokeRect(0, 0, 80, 40); c.restore();
    } else {
      c.lineCap = 'round';
      for (const s of [-1, 1]) { const a = s * (.5 + .1 * Math.sin(t * 1.2)); c.save(); c.translate(-40, s * W * .9); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * 150); c.stroke(); c.strokeStyle = '#D9A15E'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#D9A15E'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, s * 165, 14, 30, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
    }
    c.restore();
  }
  function syrup(c, x, y, s, a = 0) {   // a maple syrup bottle: glass handle jug, amber syrup with a highlight, red cap, label with a leaf
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = .045 * s; c.strokeStyle = INK; c.lineJoin = 'round';
    const g = c.createLinearGradient(-.3 * s, 0, .3 * s, 0); g.addColorStop(0, '#E39A3E'); g.addColorStop(.45, '#B8641E'); g.addColorStop(1, '#7A3A10');
    c.fillStyle = g; c.beginPath(); c.moveTo(-.3 * s, .5 * s); c.lineTo(-.3 * s, -.1 * s); c.quadraticCurveTo(-.3 * s, -.32 * s, -.11 * s, -.4 * s); c.lineTo(-.11 * s, -.56 * s); c.lineTo(.11 * s, -.56 * s); c.lineTo(.11 * s, -.4 * s); c.quadraticCurveTo(.3 * s, -.32 * s, .3 * s, -.1 * s); c.lineTo(.3 * s, .5 * s); c.quadraticCurveTo(0, .58 * s, -.3 * s, .5 * s); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(.3 * s, -.12 * s, .12 * s, -1.2, 1.3); c.stroke();   // the little glass handle
    c.fillStyle = '#C8102E'; L.rr(c, -.14 * s, -.7 * s, .28 * s, .16 * s, .03 * s); c.fill(); c.stroke();
    c.fillStyle = '#FFF6E0'; L.rr(c, -.25 * s, -.02 * s, .5 * s, .38 * s, .04 * s); c.fill(); c.stroke();
    c.fillStyle = '#D52B1E'; c.beginPath();
    const lf = [[0, -.13], [.04, -.06], [.1, -.08], [.08, 0], [.13, .03], [.04, .06], [.03, .12], [0, .09], [-.03, .12], [-.04, .06], [-.13, .03], [-.08, 0], [-.1, -.08], [-.04, -.06]];
    lf.forEach(([u, v], j) => c[j ? 'lineTo' : 'moveTo'](u * s * .9, .12 * s + v * s * .9)); c.closePath(); c.fill();
    c.fillStyle = '#5A2A0A'; c.font = `900 ${Math.round(.07 * s)}px Arial Black, Arial`; c.textAlign = 'center'; c.fillText('MAPLE', 0, .3 * s);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.18 * s, -.18 * s, .04 * s, .12 * s, .2, 0, 7); c.fill();
    c.restore();
  }
  function fish(c, rt) {   // a fish jumps out of the water and dives back (0.25 в†’ 1.05)
    const u = seg(rt, .25, 1.05); if (u <= 0 || u >= 1) { if (u >= 1 && rt < 1.6) splash(c, 1000, 1640, rt - 1.05); return; }
    if (u < .25) splash(c, 870, 1700, rt - .25);
    const x = lerp(870, 1000, u), y = lerp(1700, 1640, u) - 220 * 4 * u * (1 - u), a = Math.atan2(-220 * 4 * (1 - 2 * u), 130) ;
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = 3.5; c.strokeStyle = INK;
    const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#5B7FA8'); g.addColorStop(.5, '#B8D4E8'); g.addColorStop(1, '#EAF4FA');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 46, 18, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#5B7FA8'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-68, -18 + 6 * Math.sin(rt * 30)); c.lineTo(-68, 18 + 6 * Math.sin(rt * 30)); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(28, -5, 6, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(30, -5, 3, 0, 7); c.fill();
    c.restore();
  }
  function splash(c, x, y, d) { if (d < 0 || d > .5) return; const k = d / .5; c.save(); c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 30 + 60 * k, 10 + 20 * k, 0, 0, 7); c.stroke(); c.fillStyle = `rgba(220,245,255,${1 - k})`; for (let i = 0; i < 6; i++) { const a = -Math.PI * (.15 + .7 * i / 5); c.beginPath(); c.arc(x + Math.cos(a) * 50 * k, y + Math.sin(a) * 60 * k + 80 * k * k, 6, 0, 7); c.fill(); } c.restore(); }

  const balls = [];
  function paint(c, rt, ks, po = {}) {
    const cam = camera(rt); if (po.shake) { cam.sx += po.shake[0]; cam.sy += po.shake[1]; }
    c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = '#1A5F8E'; c.fillRect(0, 0, 1080, 1920);
    K.worldT(c, ks, cam, F.FOC); c.drawImage(STATIC, ST.x0, ST.y0, ST.w, ST.h);
    K.seaStrokes(c, rt + 3, (x, y) => inLand(x, y - CLIFF), { n: 70, a: .3, drift: [14, 2], glints: 22 });
    c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -rt * 30; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; K.paths(c, ISL, 0, CLIFF + 4); c.stroke(); c.restore();
    fish(c, rt);
    // houses at the back of the island, the lighthouse on the point
    for (const [x, y, w, col, roof] of [[440, 1262, 96, '#F2C14E', '#7A3B2E'], [530, 1330, 86, '#5DA9E9', '#3B3B4A'], [80, 1660, 100, '#E2626B', '#2F4F6F']]) house(c, x, y, w, col, roof);
    lighthouse(c, 600, 1215, rt + 3);
    // Canada in the boat: rod, line, float, the catch
    const t = rt;
    boat(c, BOAT[0], BOAT[1], t, 'back');
    const reel = ease.io(seg(rt, REEL[0], REEL[1]));
    const cb = { x: BOAT[0] + 10, y: BOAT[1] + 40, r: 190, id: 'CA', ...K.calm(rt, 13, { per: 1.3, a: .025 }) };
    cb.air = 0; cb.dy = Math.sin(t * 2.1) * 4;
    const W = [470, 1090];   // where the line goes in (between the island and the boat)
    cb.look = K.dirTo([cb.x, cb.y - cb.r], reel < 1 ? [W[0], W[1] - 300 * reel] : [FRc[0], FRc[1] - 200]); cb.brows = { kind: 'flat', k: .3 };
    cb.rot += -.08 * Math.sin(Math.PI * seg(rt, REEL[0], REEL[1]));
    if (rt >= SNAP) {   // stone face, one eye twitching
      cb.mouth = { kind: 'flat', k: 1, y: .5, w: K.snapAt(rt, SNAP, 1, 1.15, 1) };
      const tw = rt > SNAP + .15 ? Math.abs(Math.sin(rt * 2 * Math.PI * 6)) : 0;
      cb.lids = [.42, .42 + .3 * tw]; cb.lid = 0; cb.brows = { L: { kind: 'flat', k: .8 }, R: { kind: 'angry', k: .3 + .25 * tw } };
      cb.pj = [0, 0]; cb.eyeK = [1, 1 - .06 * tw];
    }
    K.flinch(cb, rt);
    L.ball(c, cb);
    boat(c, BOAT[0], BOAT[1], t, 'front');
    // the rod: from Canada's left side out over the water; the reel; the line to the float / the catch
    const base = [cb.x - .75 * cb.r, cb.y - .45 * cb.r], bend = 40 * Math.sin(Math.PI * seg(rt, REEL[0], REEL[1])), tip = [cb.x - 2.0 * cb.r + bend * .3, cb.y - 2.1 * cb.r + bend];
    c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(base[0], base[1]); c.quadraticCurveTo(base[0] - 20, tip[1] + 120 + bend, tip[0], tip[1]); c.stroke();
    c.strokeStyle = '#B06A2E'; c.lineWidth = 8; c.stroke(); c.strokeStyle = 'rgba(255,220,170,.6)'; c.lineWidth = 3; c.stroke();
    const rl = [base[0] - 14, base[1] - 46]; c.fillStyle = '#9AA3B0'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(rl[0], rl[1], 22, 0, 7); c.fill(); c.stroke();
    c.save(); c.translate(rl[0], rl[1]); c.rotate(rt * (reel > 0 && reel < 1 ? 18 : 1)); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(22, 0); c.stroke(); c.fillStyle = '#2A2B36'; c.beginPath(); c.arc(24, 0, 6, 0, 7); c.fill(); c.restore();
    c.restore();
    K.hand(c, base[0] + 6, base[1] + 6, 24, -.4); K.hand(c, rl[0] + 18 + 8 * Math.sin(rt * 18) * (reel > 0 && reel < 1 ? 1 : 0), rl[1] + 4, 20, .3);
    const catchP = [lerp(W[0], tip[0] - 10, reel), lerp(W[1], tip[1] + 220, reel)];
    catchP[0] += Math.sin(rt * 2 * Math.PI * .9) * 18 * reel;
    c.save(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(catchP[0], catchP[1] - 110 * reel - 10); c.stroke(); c.restore();
    if (reel < .03) {   // the float bobbing, ripples
      const fy = W[1] + 4 * Math.sin(rt * 7); c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; for (let j = 0; j < 2; j++) { const k = ((rt + 3) * 1.5 + j * .5) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(W[0], W[1] + 6, 20 + 50 * k, 7 + 17 * k, 0, 0, 7); c.stroke(); } c.restore();
      c.save(); c.lineWidth = 3.5; c.strokeStyle = INK; c.fillStyle = '#E2353B'; c.beginPath(); c.arc(W[0], fy - 8, 13, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(W[0], fy - 8, 13, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.restore();
    } else {
      if (reel < 1) splash(c, W[0], W[1], (rt - REEL[0]) * .6);
      L.baguette(c, catchP[0], catchP[1] - 50, 230, Math.PI / 2 - .3 + .15 * Math.sin(rt * 5), 1 - seg(rt, REEL[1], REEL[1] + 1.1));
      c.save(); c.fillStyle = '#8ED8FF'; c.strokeStyle = INK; c.lineWidth = 2;   // drips
      for (let j = 0; j < 4; j++) { const k = ((rt + 3) * 1.8 + j / 4) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.arc(catchP[0] + (j - 1.5) * 12, catchP[1] + 60 + k * 140, 7, 0, 7); c.fill(); c.stroke(); }
      c.restore();
    }
    // France at the cafГ© table: watches, then FUMES (red from the top, steam), leans and reaches towards the baguette
    const fly = seg(rt, SYR[0], SYR[1]);
    const tyHit = rt > SYR[1] ? seg(rt, SYR[1], SYR[1] + .25) : 0;
    const ty = table(c, TABLE[0], TABLE[1], rt + 3, tyHit);
    const fb = { x: FRc[0], y: FRc[1], r: 205, id: 'FR', ...K.calm(rt, 17, { per: 1.0 }) };
    const sp0 = [cb.x - .6 * cb.r, cb.y - .2 * cb.r], sp1 = [TABLE[0] + 20, ty - 40];
    const syrPos = u => [lerp(sp0[0], sp1[0], u), lerp(sp0[1], sp1[1], u) - 420 * 4 * u * (1 - u)];
    fb.look = K.dirTo([fb.x, fb.y - fb.r], reel < .3 ? W : rt < SYR[0] + .1 ? catchP : syrPos(ease.io(fly)));
    fb.brows = { kind: 'up', k: .5 * seg(rt, .5, 1.2) }; fb.mouth = { kind: 'smirk', k: .6, y: .52 };
    if (rt >= SNAP) {
      const sn = (a, pk, h) => K.snapAt(rt, SNAP, a, pk, h);
      fb.fear = ease.o(seg(rt, SNAP + .05, SNAP + .55)); fb.fearCol = '226,38,38'; fb.fearH = .55;
      fb.brows = { kind: 'angry', k: sn(0, 1.5, 1.25) }; fb.eye = sn(1, 1.25, 1.12); fb.pupil = .34;
      fb.mouth = { kind: 'grit', k: sn(0, 1.2, 1), y: .52, w: .85 + .05 * Math.sin(rt * 20) };
      const lean = ease.io(seg(rt, SNAP, SNAP + 1.1));
      fb.rot += .16 * lean; fb.sx *= 1 + .06 * lean; fb.sy *= 1 + .05 * lean;
      const tr = L.tremor(rt, 19, .45 * seg(rt, SNAP, SNAP + .1)); fb.dx = tr[0]; fb.dy = tr[1];
      fb.fx = { steam: seg(rt, SNAP + .15, SNAP + .4), shake: .6 * seg(rt, SNAP + .1, SNAP + .2) };
      if (rt > SYR[1]) { fb.brows = { kind: 'up', k: 1.1 }; fb.eye = 1.3; fb.mouth = { kind: 'O', k: .6, y: .55 }; }
    }
    fb.props = [L.beret()];
    K.flinch(fb, rt);
    L.ball(c, fb);
    // the syrup bottle: from Canada's side, a high arc over the water (1.05 s), lands on the table with a bounce
    if (rt >= SYR[0] - .15) {
      if (rt < SYR[0]) { const k = seg(rt, SYR[0] - .15, SYR[0]); syrup(c, sp0[0] + 30 * (1 - k), sp0[1] + 40 * (1 - k), 120 * ease.back(k), -.3); K.hand(c, sp0[0] + 40, sp0[1] + 40, 22, -.5); }
      else if (rt < SYR[1]) { const p = syrPos(ease.io(fly)); syrup(c, p[0], p[1], 120, -.3 + fly * Math.PI * 2.4);
        c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; for (let j = 1; j <= 3; j++) { const q = syrPos(ease.io(Math.max(0, fly - j * .04))); c.globalAlpha = .5 - j * .12; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke(); } c.restore(); }
      else { const d = rt - SYR[1], bo = d < .25 ? 30 * Math.sin(Math.PI * d / .25) : 0; syrup(c, sp1[0], sp1[1] - bo, 120, .05 * Math.sin(d * 20) * Math.exp(-d * 5));
        if (d < .4) { c.save(); c.strokeStyle = `rgba(255,236,120,${1 - d / .4})`; c.lineWidth = 6; c.lineCap = 'round'; for (let j = 0; j < 5; j++) { const a = -Math.PI * (.1 + .8 * j / 4), r0 = 80 + 60 * d / .4; c.beginPath(); c.moveTo(sp1[0] + Math.cos(a) * r0, sp1[1] + 40 + Math.sin(a) * r0 * .6); c.lineTo(sp1[0] + Math.cos(a) * (r0 + 40), sp1[1] + 40 + Math.sin(a) * (r0 + 40) * .6); c.stroke(); } c.restore(); }
      }
    }
    gulls(c, rt);
    balls.length = 0; balls.push(cb, fb);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, 'rgba(255,220,170,.45)'); g.addColorStop(1, 'rgba(60,110,170,.25)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.setTransform(ks, 0, 0, ks, 0, 0); ART.vignette(c, .85);
  }
  function gulls(c, rt) {
    for (const [i, [t0, from, to]] of [[-.4, [-150, 700], [1250, 520]], [.8, [1200, 1880], [-150, 1500]]].entries()) {
      const u = seg(rt, t0, t0 + 2.4); if (u <= 0 || u >= 1) continue;
      const x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u) + Math.sin(u * 6 + i) * 16, dir = Math.atan2(to[1] - from[1], to[0] - from[0]);
      c.save(); c.globalAlpha = .25; K.gull(c, x + 70, y + 130, dir, rt + i * .3, 1.15, true, '#0A2840'); c.restore();
      K.gull(c, x, y, dir, rt + i * .3, 1.15);
    }
  }
  const view = rt => F.view(camera(rt));
  return { setup, paint, balls, view, REEL, SNAP, SYR, camera };
})();
