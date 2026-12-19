// d2/antarctica.js — pair 4 reaction as a LIVE scene (new style 05.12): the coast of Antarctica at the 44°38′E line between
// Queen Maud Land (Norway) and the Australian Antarctic Territory. A blizzard (streaks + big flakes), drifting snow along the
// ground, a dark cold sea at the top with ice floes and icebergs, sastrugi on the snow, a dashed sector line with the two
// flags on poles, a group of penguins and one sliding on its belly. Norway (horned helmet, skis, poles) glides in, proud,
// throws a scarf that KNITS itself in the air (≥ 1 s) and wraps round Australia (shorts, flip-flops) who shivers, turns
// blue from the bottom, teeth knocking, icicles, snow piling on the head. From 1.74 the camera whips right after the
// penguin (→ the loop cut). rt = time from the reveal, −0.3 … 2.16.
window.ANTARCTICA = (() => {
  const { ease, cl, seg, lerp, INK } = ART, L = LIFE, K = KIT, rnd = L.rnd;
  const F = K.frame(44.6333, -68.27, 560, [540, 1300]);
  let COAST = null, onIce = () => false, STATIC = null;
  const ST = { x0: -140, y0: -100, w: 3200, h: 2120 };
  const WHIP = 1.74, GLIDE = [0, 1.2], SCARF = [.3, 1.35], WRAP = [1.35, 1.6], PENG = [.6, 1.95];
  const NOc = [300, 1330], AUc = [790, 1380], LINE = 540;

  function setup(ks) {
    COAST = F.rings('antarctica', { smooth: 2 });
    const hit = new OffscreenCanvas(4, 4).getContext('2d'); K.paths(hit, COAST); onIce = (x, y) => hit.isPointInPath(x, y);
    const q = ks * 1.1, cv = new OffscreenCanvas(Math.round(ST.w * q), Math.round(ST.h * q)), c = cv.getContext('2d');
    c.scale(q, q); c.translate(-ST.x0, -ST.y0);
    // the cold sea (top), lighter where it meets the ice
    let g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#0F3F6E'); g.addColorStop(1, '#1D6A98'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    c.lineJoin = 'round';
    for (const [w, col, bl] of [[160, '#2C86B0', 24], [70, '#5FB6D2', 10], [26, '#BDE8F2', 4]]) { c.filter = `blur(${bl}px)`; c.strokeStyle = col; c.lineWidth = w; K.paths(c, COAST); c.stroke(); }
    c.filter = 'none';
    // the ice sheet: white → pale blue towards the camera, a blue ice edge along the sea
    c.save(); K.paths(c, COAST); c.clip();
    g = c.createLinearGradient(0, 500, 0, 1950); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#EEF6FC'); g.addColorStop(1, '#D3E7F6'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    c.strokeStyle = '#8CC8EA'; c.lineWidth = 34; K.paths(c, COAST, 0, -4); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 14; K.paths(c, COAST, 0, 8); c.stroke();
    // sastrugi: wind ridges (a shadow line under a light line), snow mounds with soft blue shadows, a few cracks
    c.lineCap = 'round';
    for (let i = 0; i < 260; i++) { const x = rnd(i * 2.7) * ST.w + ST.x0, y = 600 + rnd(i * 5.9) * 1400, Lr = 30 + 70 * rnd(i * 1.3), a = .18 + .12 * rnd(i * 3.3); if (!onIce(x, y - 30)) continue;
      for (const [dy, col] of [[3, 'rgba(120,165,210,.45)'], [0, 'rgba(255,255,255,.95)']]) { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(x - Lr, y + dy + Lr * a); c.quadraticCurveTo(x, y + dy - 10, x + Lr, y + dy - Lr * a); c.stroke(); } }
    for (let i = 0; i < 46; i++) { const x = rnd(i * 7.1 + 3) * ST.w + ST.x0, y = 650 + rnd(i * 3.7 + 1) * 1350, R = 40 + 60 * rnd(i * 9.3); if (!onIce(x, y - R)) continue;
      const gg = c.createRadialGradient(x + R * .4, y + R * .2, 0, x + R * .4, y + R * .2, R * 1.3); gg.addColorStop(0, 'rgba(130,175,220,.45)'); gg.addColorStop(1, 'rgba(130,175,220,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(x + R * .4, y + R * .2, R * 1.3, R * .5, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(x, y, R, R * .35, 0, Math.PI, 0); c.fill(); }
    c.strokeStyle = 'rgba(90,150,205,.55)'; c.lineWidth = 3;
    for (let i = 0; i < 14; i++) { let x = rnd(i * 4.4 + 7) * ST.w + ST.x0, y = 700 + rnd(i * 6.6) * 1200; if (!onIce(x, y)) continue; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += 20 + 20 * rnd(i * 9 + k); y += (rnd(i * 3 + k) - .5) * 30; c.lineTo(x, y); } c.stroke(); }
    c.restore();
    c.lineWidth = 5; c.strokeStyle = 'rgba(16,30,60,.85)'; K.paths(c, COAST); c.stroke();
    STATIC = cv;
  }
  function camera(rt) {
    const z = 1 + .05 * ease.io(seg(rt, 0, WHIP)), k = seg(rt, WHIP, 2.16), e = ease.i(k);
    return { z: z + .08 * e, sx: -1250 * e, sy: 0, whip: k };
  }

  // ---------- props ----------
  function iceberg(c, x, y, s, seed, t) {   // a tabular iceberg in 3/4 view: white top, blue south face, waterline, reflection
    const bob = Math.sin(t * 1.3 + seed) * 2, H = s * .5;
    c.save(); c.translate(x, y + bob);
    c.fillStyle = 'rgba(160,220,240,.4)'; c.beginPath(); c.ellipse(0, H + 10, s * 1.15, s * .3, 0, 0, 7); c.fill();
    const top = [[-s, -s * .2], [-s * .6, -s * .45], [s * .3, -s * .5], [s, -s * .25], [s * .8, s * .1], [-s * .7, s * .12]];
    c.beginPath(); c.moveTo(-s, -s * .2); c.lineTo(-s * .7, s * .12); c.lineTo(s * .8, s * .1); c.lineTo(s, -s * .25); c.lineTo(s, -s * .25 + H); c.lineTo(s * .8, s * .1 + H); c.lineTo(-s * .7, s * .12 + H); c.lineTo(-s, -s * .2 + H); c.closePath();
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9FD6F0'); g.addColorStop(1, '#3E8FC4'); c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { const xx = -s * .6 + k * s * .4; c.beginPath(); c.moveTo(xx, s * .15); c.lineTo(xx + 6, s * .15 + H * .7); c.stroke(); }
    c.beginPath(); top.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u, v)); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    c.fillStyle = 'rgba(190,225,245,.8)'; c.beginPath(); c.ellipse(s * .2, -s * .2, s * .35, s * .08, -.1, 0, 7); c.fill();
    c.restore();
  }
  function flagPole(c, x, y, id, t, ph) {   // a flag on a pole planted in the snow, flapping in the blizzard
    c.fillStyle = 'rgba(80,120,170,.35)'; c.beginPath(); c.ellipse(x + 30, y + 6, 40, 10, 0, 0, 7); c.fill();
    c.lineWidth = 5; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 260); c.stroke(); c.strokeStyle = '#C9CED8'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#D9A520'; c.beginPath(); c.arc(x, y - 264, 7, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    const W = 130, H = W / (id === 'AU' ? 2 : 1.375), N = 12;   // the flag as vertical strips with a travelling wave
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N, w0 = Math.sin(t * 9 - u0 * 5 + ph) * 12 * u0, w1 = Math.sin(t * 9 - u1 * 5 + ph) * 12 * u1;
      c.save(); c.beginPath(); c.moveTo(x + u0 * W, y - 255 + w0); c.lineTo(x + u1 * W + .6, y - 255 + w1); c.lineTo(x + u1 * W + .6, y - 255 + H + w1); c.lineTo(x + u0 * W, y - 255 + H + w0); c.closePath(); c.clip();
      c.translate(0, (w0 + w1) / 2); ART.flag(c, id, x, y - 255, W, H);
      c.fillStyle = `rgba(0,0,30,${.12 + .12 * Math.sin(t * 9 - u0 * 5 + ph + 1)})`; c.fillRect(x, y - 260, W + 2, H + 10); c.restore();
    }
    c.lineWidth = 3; c.strokeStyle = INK; c.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N, w = Math.sin(t * 9 - u * 5 + ph) * 12 * u; c.lineTo(x + u * W, y - 255 + w); }
    for (let i = N; i >= 0; i--) { const u = i / N, w = Math.sin(t * 9 - u * 5 + ph) * 12 * u; c.lineTo(x + u * W, y - 255 + H + w); }
    c.closePath(); c.stroke();
  }
  function penguin(c, x, y, s, T, slide) {   // seen from above at an angle; slide = on the belly (sliding), else standing + waddling
    c.save(); c.translate(x, y); c.lineWidth = .05 * s; c.strokeStyle = INK;
    if (slide) {
      c.rotate(-.06 + .03 * Math.sin(T * 12));
      c.fillStyle = 'rgba(70,110,160,.35)'; c.beginPath(); c.ellipse(0, .3 * s, .8 * s, .13 * s, 0, 0, 7); c.fill();
      c.fillStyle = '#F29A1D'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(-.8 * s, .06 * s + k * .1 * s, .14 * s, .06 * s, 0, 0, 7); c.fill(); c.stroke(); }
      const g = c.createLinearGradient(0, -.3 * s, 0, .3 * s); g.addColorStop(0, '#3A3E4E'); g.addColorStop(1, '#15171F');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, .72 * s, .3 * s, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(.05 * s, .1 * s, .56 * s, .17 * s, 0, 0, 7); c.fill();
      c.fillStyle = '#20232E'; for (const k of [-1, 1]) { c.save(); c.translate(-.05 * s, k * .26 * s); c.rotate(k * (-.5 + .35 * Math.sin(T * 10))); c.beginPath(); c.ellipse(-.15 * s, 0, .26 * s, .08 * s, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = '#20232E'; c.beginPath(); c.arc(.64 * s, -.1 * s, .27 * s, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#FFD23F'; c.beginPath(); c.ellipse(.6 * s, .04 * s, .14 * s, .06 * s, 0, 0, 7); c.fill();
      c.fillStyle = '#F29A1D'; c.beginPath(); c.moveTo(.86 * s, -.14 * s); c.lineTo(1.1 * s, -.07 * s); c.lineTo(.86 * s, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(.72 * s, -.18 * s, .085 * s, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(.75 * s, -.18 * s, .045 * s, 0, 7); c.fill();
      c.fillStyle = '#C8102E'; c.beginPath(); c.moveTo(.42 * s, -.02 * s); c.lineTo(.5 * s, .1 * s); c.lineTo(.58 * s, -.02 * s); c.lineTo(.5 * s, .04 * s); c.closePath(); c.fill(); c.stroke();   // a bow tie: business-like
      c.restore();
      c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineCap = 'round'; c.lineWidth = .05 * s;
      for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x - (1 + .25 * j) * s, y - .15 * s + j * .15 * s); c.lineTo(x - (1.7 + .35 * j) * s, y - .15 * s + j * .15 * s); c.stroke(); }
      c.restore();
      return;
    }
    const wd = Math.sin(T * 8 + x) * .12;
    c.rotate(wd);
    c.fillStyle = 'rgba(70,110,160,.35)'; c.beginPath(); c.ellipse(.1 * s, 0, .45 * s, .12 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#F29A1D'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * .17 * s, -.02 * s, .12 * s, .06 * s, 0, 0, 7); c.fill(); c.stroke(); }
    const g = c.createLinearGradient(-.4 * s, 0, .4 * s, 0); g.addColorStop(0, '#3A3E4E'); g.addColorStop(1, '#15171F');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, -.5 * s, .36 * s, .5 * s, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, -.42 * s, .25 * s, .38 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#FFD23F'; c.beginPath(); c.ellipse(0, -.78 * s, .2 * s, .07 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#20232E'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * .36 * s, -.48 * s, .08 * s, .26 * s, k * (.25 + .15 * Math.sin(T * 9 + k)), 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * .11 * s, -.86 * s, .07 * s, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(k * .11 * s, -.85 * s, .035 * s, 0, 7); c.fill(); c.fillStyle = '#fff'; }
    c.fillStyle = '#F29A1D'; c.beginPath(); c.moveTo(-.07 * s, -.78 * s); c.lineTo(0, -.66 * s); c.lineTo(.07 * s, -.78 * s); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function skis(c, x, y, r, T, glide) {   // two skis lying on the snow in 3/4 (long rounded strips with bent tips), bindings, tracks
    c.save(); c.lineWidth = .035 * r; c.strokeStyle = INK;
    for (const k of [-1, 1]) {
      const yy = y + k * .1 * r, L0 = x - 1.05 * r, L1 = x + 1.05 * r;
      c.fillStyle = 'rgba(70,110,160,.3)'; c.beginPath(); c.ellipse(x + .1 * r, yy + .05 * r, 1.1 * r, .05 * r, 0, 0, 7); c.fill();
      const g = c.createLinearGradient(0, yy - .05 * r, 0, yy + .05 * r); g.addColorStop(0, '#5AA2FF'); g.addColorStop(1, '#1F5FBF');
      c.fillStyle = g; c.beginPath(); c.moveTo(L0, yy - .04 * r); c.lineTo(L1 - .1 * r, yy - .04 * r); c.quadraticCurveTo(L1 + .1 * r, yy - .05 * r, L1 + .06 * r, yy - .2 * r); c.quadraticCurveTo(L1 + .02 * r, yy - .08 * r, L1 - .12 * r, yy + .04 * r); c.lineTo(L0, yy + .04 * r); c.quadraticCurveTo(L0 - .04 * r, yy, L0, yy - .04 * r); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#FFE14D'; c.fillRect(x - .5 * r, yy - .03 * r, .25 * r, .02 * r);
      c.fillStyle = '#2A2B36'; c.fillRect(x - .12 * r, yy - .06 * r, .24 * r, .1 * r); c.strokeRect(x - .12 * r, yy - .06 * r, .24 * r, .1 * r);
    }
    c.restore();
  }
  function snowCap(k) {   // snow piling up on the head (ball-local), growing with k; a few flakes stuck on the face side
    return Object.assign((c, r) => {
      if (k <= 0) return;
      c.save(); c.lineWidth = .03 * r; c.strokeStyle = 'rgba(26,20,40,.8)';
      const h = .28 * r * ease.o(k), w = .62 * r;
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-w, -.8 * r); c.quadraticCurveTo(-w * .9, -.98 * r - h, -w * .2, -1.0 * r - h * 1.05); c.quadraticCurveTo(w * .4, -1.03 * r - h, w * .9, -.86 * r - h * .5); c.quadraticCurveTo(w * 1.05, -.75 * r, w * .6, -.84 * r); c.quadraticCurveTo(0, -.78 * r, -w, -.8 * r); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(170,205,235,.7)'; c.beginPath(); c.ellipse(.1 * r, -.86 * r, w * .7, .05 * r, 0, 0, 7); c.fill();
      c.restore();
    }, { tag: 'snowCap', args: [k] });
  }
  // the scarf flying from Norway to Australia, KNITTING itself on the way: the knitted part grows from the needles
  function knitScarf(c, a, b, k, T) {
    const n = 18, len = ease.o(k), pts = [];
    const head = [lerp(a[0], b[0], ease.io(k)), lerp(a[1], b[1], ease.io(k)) - Math.sin(Math.PI * k) * 300];
    for (let i = 0; i <= n; i++) { const u = i / n * len, back = (1 - i / n) * 260 * len; pts.push([head[0] - back * .9 + Math.sin(T * 9 + i * .7) * 16, head[1] + Math.sin(T * 7 + i * .9) * 22 + back * .25]); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = 44; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke();
    c.strokeStyle = '#E2353B'; c.lineWidth = 36; c.stroke();
    // white stripes + knit «v» rows
    for (let i = 1; i < n; i++) { const p = pts[i], q = pts[i + 1], ang = Math.atan2(q[1] - p[1], q[0] - p[0]); c.save(); c.translate(p[0], p[1]); c.rotate(ang);
      if (i % 4 < 2) { c.fillStyle = '#FFFFFF'; c.fillRect(-4, -17, 10, 34); }
      c.strokeStyle = 'rgba(120,10,20,.45)'; c.lineWidth = 2; for (const yy of [-10, 0, 10]) { c.beginPath(); c.moveTo(-4, yy - 4); c.lineTo(0, yy); c.lineTo(4, yy - 4); c.stroke(); }
      c.restore(); }
    // fringe at the tail
    const t0 = pts[0]; c.strokeStyle = '#E2353B'; c.lineWidth = 5; for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(t0[0], t0[1] + j * 7); c.lineTo(t0[0] - 22, t0[1] + j * 9 + Math.sin(T * 12 + j) * 5); c.stroke(); }
    // the knitting needles at the growing end, clicking
    const h = pts[n], cl2 = Math.sin(T * 30) * .25;
    for (const s of [-1, 1]) { c.save(); c.translate(h[0], h[1]); c.rotate(-.6 + s * (.35 + cl2)); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.stroke(); c.strokeStyle = '#D9A520'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#E2353B'; c.beginPath(); c.arc(-52, 0, 8, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore(); }
    // the ball of yarn trailing behind Norway's side
    c.restore();
    return h;
  }

  const balls = [];
  function paint(c, rt, ks, po = {}) {
    const cam = camera(rt); if (po.shake) { cam.sx += po.shake[0]; cam.sy += po.shake[1]; }
    c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = '#0F3F6E'; c.fillRect(0, 0, 1080, 1920);
    K.worldT(c, ks, cam, F.FOC); c.drawImage(STATIC, ST.x0, ST.y0, ST.w, ST.h);
    const T = rt + 3;
    // the sea: floes and icebergs drifting west; wave strokes
    K.seaStrokes(c, T, (x, y) => onIce(x, y + 30) || y > 700, { n: 50, a: .25, drift: [-10, 0], glints: 8 });
    for (const [i, f] of [[200, 380, 46, .3], [700, 300, 38, -.4], [1000, 430, 52, .9], [1450, 360, 44, .1], [1900, 420, 50, -.2], [2300, 330, 40, .5]].entries()) K.floe(c, f[0] - T * 8, f[1], f[2], f[3], i + 11, T);
    iceberg(c, 380 - T * 4, 330, 120, 1, T); iceberg(c, 1300 - T * 4, 380, 150, 2, T); iceberg(c, 2050 - T * 4, 300, 110, 3, T);
    // the sector line + the two flags
    ART.dashed(c, [LINE, 600], [LINE, 1960], { offset: T * 60, col: '#FFFFFF', w: 7 });
    // (outfits_fix 06.12: the «44°38'E» caption on the sector line is gone — the scarf covered it)
    flagPole(c, LINE - 175, 860, 'NO', T, 0); flagPole(c, LINE + 40, 880, 'AU', T, 1.3);
    // penguins: a little group by the water, waddling
    for (const [i, [x, y]] of [[90, 760], [170, 800], [255, 740], [1700, 780], [1780, 820]].entries()) penguin(c, x + Math.sin(T * 1.3 + i) * 6, y, 70, T + i, false);
    // drifting snow along the ground (soft wisps moving right)
    c.save(); for (let i = 0; i < 16; i++) { const x = ((rnd(i * 3.1) * 3400 + T * 240) % 3400) - 300, y = 700 + rnd(i * 7.3) * 1250, w = 160 + 160 * rnd(i * 2.2); const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w, 10 + 8 * rnd(i), 0, 0, 7); c.fill(); } c.restore();
    // --- Norway: glides in on skis from the left (1.2 s), calm and proud, throws the scarf at 0.3
    const glide = ease.io(seg(rt, GLIDE[0], GLIDE[1])), nx = NOc[0] - 260 * (1 - glide);
    // ski tracks behind
    c.save(); c.strokeStyle = 'rgba(120,165,215,.6)'; c.lineWidth = 9; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(nx - 200, NOc[1] + k * 20); c.lineTo(-200, NOc[1] + k * 20 - 30); c.stroke(); } c.restore();
    const nb = { x: nx, y: NOc[1], r: 200, id: 'NO', ...K.calm(rt, 9, { per: 1.4, a: .02 }) };
    nb.lid = Math.max(nb.lid, .35); nb.mouth = { kind: 'smile', k: .75, y: .52 }; nb.brows = { kind: 'flat', k: .5 };
    nb.look = K.dirTo([nx, NOc[1] - 200], [AUc[0], AUc[1] - 205]); nb.rot += -.06 * Math.sin(Math.PI * seg(rt, .15, .6));
    nb.sy *= 1 + .03 * Math.sin(Math.PI * 2 * rt * 1.6) * (1 - glide);
    nb.ground = [(c2, r) => skis(c2, nx, NOc[1], r, T, glide)];
    nb.props = [ART.horned(), L.scarf(rt < SCARF[0] ? 1 : 0, T * 6)];
    K.flinch(nb, rt);
    // ski poles (hands hold them)
    for (const s of [-1, 1]) { const hx = nx + s * .9 * 200, hy = NOc[1] - .55 * 200, gx = nx + s * 1.05 * 200 - 60 * (1 - glide) * Math.sin(rt * 8), gy = NOc[1] + 20;
      c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(hx, hy); c.lineTo(gx, gy); c.stroke(); c.strokeStyle = '#C9CED8'; c.lineWidth = 4.5; c.stroke();
      c.fillStyle = '#2A2B36'; c.beginPath(); c.ellipse(gx, gy - 8, 16, 6, 0, 0, 7); c.fill(); c.restore(); }
    L.ball(c, nb);
    for (const s of [-1, 1]) K.hand(c, nx + s * .9 * 200, NOc[1] - .55 * 200, 22, s * .3, '#FFFFFF');
    // --- Australia: shivering, blue rising from the bottom, teeth knocking, icicles, snow on the head
    const ab = { x: AUc[0], y: AUc[1], r: 205, id: 'AU', ...K.calm(rt, 21, { per: .5, a: .02 }) };
    const tr = L.tremor(rt, 21, .55); ab.dx = tr[0]; ab.dy = tr[1];
    ab.fear = .35 + .65 * ease.io(seg(rt, 0, 1.0)); ab.fearCol = '150,178,222'; ab.fearH = .4; ab.fearUp = false;   // outfits_fix: blue-grey from the TOP, ~40 % (flag + shirt below stay visible)
    ab.mouth = { kind: 'chatter', k: 1, y: .3, w: .8 }; ab.brows = { kind: 'up', k: 1 }; ab.eye = 1.15; ab.pupil = .3; ab.lid = 0;
    const fly = seg(rt, SCARF[0], SCARF[1]), sa = [nx + .3 * 200, NOc[1] - 1.1 * 200], sb = [AUc[0] - 40, AUc[1] - .8 * 205];
    ab.look = rt > SCARF[0] && rt < WRAP[1] ? K.dirTo([AUc[0], AUc[1] - 205], [lerp(sa[0], sb[0], fly), lerp(sa[1], sb[1], fly) - Math.sin(Math.PI * fly) * 300]) : [-.3, .1];
    ab.fx = { shake: .7 };
    ab.ground = [(c2, r) => { c2.save(); c2.lineWidth = .03 * r; c2.strokeStyle = INK; for (const k of [-1, 1]) { c2.fillStyle = '#2FB36B'; c2.beginPath(); c2.ellipse(AUc[0] + k * .35 * r, AUc[1] + .03 * r, .2 * r, .07 * r, 0, 0, 7); c2.fill(); c2.stroke(); c2.fillStyle = '#FFE14D'; c2.beginPath(); c2.ellipse(AUc[0] + k * .35 * r, AUc[1] + .03 * r, .06 * r, .025 * r, 0, 0, 7); c2.fill(); } c2.restore(); }];
    ab.props = [ART.shorts(), L.icicles(seg(rt, 0, 1.2) * .7 + .3), snowCap(.35 + .65 * seg(rt, 0, 1.9)), L.scarf(ease.o(seg(rt, WRAP[0], WRAP[1])), T * 6)];
    if (rt > WRAP[1]) { ab.mouth = { kind: 'smile', k: .4, y: .3, w: .6 }; ab.brows = { kind: 'up', k: .6 }; ab.happy = 0; }
    K.flinch(ab, rt);
    L.ball(c, ab);
    // the scarf knitting itself in the air
    if (fly > 0 && rt < WRAP[0]) knitScarf(c, sa, sb, fly, T);
    balls.length = 0; balls.push(nb, ab);
    // the penguin on its belly: left → right in front of them, then the camera whips after it
    const pk = seg(rt, PENG[0], PENG[1]);
    if (pk > 0) penguin(c, penX(rt), 1720, 110, T, true);
    // blizzard: big slow flakes + fast streaks (screen space), a cold light
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    K.snow(c, T, 90, { wind: 260, fall: 160, r: 3.2, streak: .05, col: 'rgba(255,255,255,.8)' });
    K.snow(c, T + 7, 45, { wind: 120, fall: 90, r: 6, col: 'rgba(255,255,255,.95)' });
    c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, 'rgba(200,230,255,.5)'); g.addColorStop(1, 'rgba(80,130,200,.3)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    c.setTransform(ks, 0, 0, ks, 0, 0); ART.vignette(c, .7);
  }
  // the belly-sliding penguin: an even glide across (visible ≥ 1 s), then faster than the whip so it leaves the frame right
  const penX = rt => lerp(-160, 1050, seg(rt, PENG[0], PENG[0] + 1.3)) + (rt > WHIP ? 2400 * (rt - WHIP) ** 1.3 : 0);
  const view = rt => F.view(camera(rt));
  return { setup, paint, balls, view, WHIP, SCARF, WRAP, PENG, GLIDE, camera, skis };
})();
