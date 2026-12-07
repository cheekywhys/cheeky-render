// d2/diomede.js — pair 1 reaction as a LIVE scene (new style 05.12): the Diomede Islands in the Bering Strait. Cold grey sea,
// drifting ice floes, fog creeping over the water, rocky islands with snow and cliffs (3/4 view), gulls, light snow.
// Russia (ushanka) on Big Diomede, the USA (sunglasses) on Little Diomede, binoculars, signs TOMORROW / TODAY, the date
// line between. Search → lower the binoculars → SHOCK (scream / O), tremor, fear, sweat (timings from distances_2b).
// rt = time from the reveal (s), −0.3 … 2.03. World = px of 1080×1920 at camera z = 1.
window.DIOMEDE = (() => {
  const { ease, cl, seg, lerp, INK } = ART, L = LIFE, K = KIT, rnd = L.rnd;
  const F = K.frame(-168.985, 65.79, 4600, [560, 1280]);
  let ISL = null, inLand = () => false, STATIC = null, FOG = null;
  const ST = { x0: -100, y0: -100, w: 1280, h: 2120 }, CLIFF = 46;
  const SH1 = .78, GLASS = [.8, 2.02];
  const RUc = [300, 1120], USc = [818, 1452];   // contact points (world px)

  function setup(ks) {
    ISL = F.rings('diomede', { ex: { 1: 1.35 }, smooth: 3 });   // [0] Big Diomede (Russia), [1] Little Diomede (USA, ×1.35)
    const hit = new OffscreenCanvas(4, 4).getContext('2d'); K.paths(hit, ISL); inLand = (x, y) => hit.isPointInPath(x, y);
    const q = ks * 1.12, cv = new OffscreenCanvas(Math.round(ST.w * q), Math.round(ST.h * q)), c = cv.getContext('2d');
    c.scale(q, q); c.translate(-ST.x0, -ST.y0);
    // cold sea: steel blue, darker far from the islands, lighter in the shallows
    let g = c.createLinearGradient(0, 0, 400, 1920); g.addColorStop(0, '#2B6488'); g.addColorStop(1, '#3F80A2'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    c.lineJoin = 'round';
    for (const [w, col, bl] of [[300, '#46798F', 40], [170, '#5B8FA0', 24], [80, '#79A9B4', 12], [36, '#A3C8CC', 6]]) { c.filter = `blur(${bl}px)`; c.strokeStyle = col; c.lineWidth = w; K.paths(c, ISL, 0, CLIFF * .6); c.stroke(); }
    c.filter = 'none';
    // islands: cliff skirt, then the tundra top with snow, rocks, moss
    for (const P of ISL) K.cliff(c, P, CLIFF, ['#7A6C62', '#3A312C']);
    c.save(); K.paths(c, ISL, 0, 0); c.clip();
    for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(30,22,18,.35)'; c.lineWidth = 3; const x = rnd(i * 5.3) * 1080, y = rnd(i * 2.2) * 1920; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + CLIFF); c.stroke(); }
    c.restore();
    c.save(); K.paths(c, ISL); c.clip();
    g = c.createLinearGradient(0, 400, 800, 1600); g.addColorStop(0, '#9DAE7A'); g.addColorStop(1, '#6C8456'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    // snow fields (soft white blobs) and a snowy rim on the north (top) edges
    for (let i = 0; i < 40; i++) { const x = rnd(i * 3.7) * 1080, y = 400 + rnd(i * 6.1) * 1300, R = 30 + 70 * rnd(i * 1.9); if (!inLand(x, y)) continue; const gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, 'rgba(250,252,255,.95)'); gg.addColorStop(.7, 'rgba(240,246,252,.8)'); gg.addColorStop(1, 'rgba(240,246,252,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(x, y, R * 1.3, R * .8, rnd(i) * 2, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 22; K.paths(c, ISL, 0, 12); c.stroke();
    // grass tufts + rocks (outlined, shaded, a highlight)
    for (let i = 0; i < 160; i++) { const x = rnd(i * 2.3 + 1) * 1080, y = 400 + rnd(i * 4.9) * 1300; if (!inLand(x, y)) continue; c.strokeStyle = i % 2 ? 'rgba(70,95,50,.7)' : 'rgba(190,200,140,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x - 2, y - 9); c.moveTo(x, y); c.lineTo(x + 1, y - 12); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 8); c.stroke(); }
    for (let i = 0; i < 34; i++) { const x = rnd(i * 9.1 + 4) * 1080, y = 400 + rnd(i * 3.3 + 2) * 1300, s = 8 + 16 * rnd(i * 7.7); if (!inLand(x, y)) continue;
      c.fillStyle = 'rgba(40,30,30,.3)'; c.beginPath(); c.ellipse(x + 4, y + 5, s * 1.1, s * .55, 0, 0, 7); c.fill();
      c.fillStyle = ['#8C8780', '#77726C', '#A29C94'][i % 3]; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, s, s * .65, rnd(i) * 3, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - s * .25, y - s * .3, s * .45, s * .15, -.2, 0, 7); c.fill(); }
    c.restore();
    c.lineWidth = 5; c.strokeStyle = INK; K.paths(c, ISL); c.stroke();
    STATIC = cv;
    // fog texture: soft white blobs on a small canvas (drawn once, drifts each frame)
    FOG = new OffscreenCanvas(320, 560); const f = FOG.getContext('2d'); f.filter = 'blur(14px)';
    for (let i = 0; i < 26; i++) { const x = rnd(i * 5.5) * 320, y = 170 + rnd(i * 8.1) * 220, R = 26 + 40 * rnd(i * 2.7); f.fillStyle = `rgba(235,242,248,${.35 + .35 * rnd(i * 4.4)})`; f.beginPath(); f.ellipse(x, y, R * 2.2, R * .7, 0, 0, 7); f.fill(); f.beginPath(); f.ellipse(x + 320 * (x < 160 ? 1 : -1), y, R * 2.2, R * .7, 0, 0, 7); f.fill(); }
  }
  function camera(rt) {
    const z = 1 + .07 * ease.io(seg(rt, 0, 2.03)); let sx = 0, sy = 0;
    const e = rt - SH1; if (e >= 0 && e < .25) { const a = 20 * (1 - e / .25); sx = a * Math.sin(e * 113); sy = a * Math.cos(e * 89); }
    return { z, sx, sy };
  }
  const FLOES = [[150, 560, 70, .2], [940, 700, 55, -.4], [80, 1560, 85, .5], [430, 1780, 60, -.1], [1000, 1180, 46, .9], [660, 380, 50, 1.4], [980, 1900, 70, .3], [620, 980, 34, .1]];
  const balls = [];
  function paint(c, rt, ks, po = {}) {
    const cam = camera(rt); if (po.shake) { cam.sx += po.shake[0]; cam.sy += po.shake[1]; }
    c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = '#2C5876'; c.fillRect(0, 0, 1080, 1920);
    K.worldT(c, ks, cam, F.FOC); c.drawImage(STATIC, ST.x0, ST.y0, ST.w, ST.h);
    // whitecaps + floes drifting with the current (to the north-east), foam at the cliff feet
    K.seaStrokes(c, rt + 3, (x, y) => inLand(x, y - CLIFF), { n: 60, a: .22, drift: [16, -5], glints: 10 });
    const SL = K.shadowLayer(c, ks, cam, F.FOC);
    for (const [i, f] of FLOES.entries()) { const x = f[0] + (rt + 3) * (9 + 4 * (i % 3)), y = f[1] - (rt + 3) * 3; SL.L.fillStyle = '#000'; SL.L.beginPath(); SL.L.ellipse(x + 16, y + 22, f[2] * 1.1, f[2] * .6, f[3], 0, 7); SL.L.fill(); }
    gulls(SL.L, rt, true);
    SL.put(.22);
    for (const [i, f] of FLOES.entries()) K.floe(c, f[0] + (rt + 3) * (9 + 4 * (i % 3)), f[1] - (rt + 3) * 3, f[2], f[3] + .05 * Math.sin(rt * .7 + i), i + 3, rt);
    c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -rt * 30; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; K.paths(c, ISL, 0, CLIFF + 4); c.stroke(); c.restore();
    // the date line + its label
    ART.dashed(c, [563, 300], [563, 1900], { offset: rt * 60 });
    ART.txt(c, 'DATE LINE', 600, 560, { size: 30, rot: -Math.PI / 2, fill: '#FFE36B', stroke: 8 });
    // fog drifting low over the water and the islands (two layers, different speeds), under the balls
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    for (const [sp, y0, a, sc] of [[38, 120, .5, 3.4], [-26, 1150, .38, 3.0]]) { const w = 320 * sc, off = ((rt + 3) * sp % w + w) % w; c.globalAlpha = a; for (let k = -1; k <= 1; k++) c.drawImage(FOG, off + k * w - 40, y0, w, 560 * sc * .6); }
    c.restore(); K.worldT(c, ks, cam, F.FOC);
    // balls, binoculars, signs
    balls.length = 0;
    const top = [540, 116];
    const one = who => {
      const RUs = who === 'RU', s = RUs ? 1 : -1, pos = RUs ? RUc : USc, seed = RUs ? 11 : 29, ph = RUs ? 0 : .37, R = RUs ? 225 : 212;
      const b = { x: pos[0], y: pos[1], r: R, id: who, ...K.calm(rt, seed, { per: .8, a: .03, sway: .035 }) };
      let up = 1, drop = 0;
      b.look = [s * (.8 + .2 * Math.sin(rt * 2.3 + ph * 5)), .15 * Math.sin(rt * 1.6 + ph * 3)]; b.brows = { kind: 'angry', k: .6 };
      if (rt < .46) { /* searching with the binoculars */ }
      else if (rt < SH1) {   // lowering the binoculars: stretch up 1.1, then settle, a suspicious squint
        const k = seg(rt, .46, .76); up = 1 - ease.io(k);
        const st = .1 * Math.sin(Math.PI * seg(rt, .46, .62)) - .05 * Math.sin(Math.PI * seg(rt, .62, .76));
        b.sy *= 1 + st; b.sx *= 1 - st * .6; b.look = [s * (.85 + .15 * k), .05];
        b.lid = .35 * Math.sin(Math.PI * seg(rt, .62, .76)); b.brows = { kind: 'angry', k: .6 * (1 - k) + .3 };
      } else {   // SHOCK
        up = 0; drop = seg(rt, SH1, SH1 + .22); b.lid = 0;
        const d = rt - SH1, sn = seg(rt, SH1, SH1 + .1), snap = (a, pk, h) => K.snapAt(rt, SH1, a, pk, h);
        const wob = Math.sin(rt * 2 * Math.PI * 9 + ph * 7);
        b.eye = snap(1, 2.25, 2.0) + (sn >= 1 ? .035 * wob : 0);
        b.pupil = snap(.42, .09, .12) + (sn >= 1 ? .015 * Math.sin(rt * 2 * Math.PI * 11) : 0);
        const jolt = ease.o(seg(rt, SH1, SH1 + .035)) * Math.exp(-Math.max(0, d - .035) * 8) * Math.cos(Math.max(0, d - .035) * 24);
        b.sy *= 1 + .15 * jolt; b.sx *= 1 - .1 * jolt;
        b.sy *= 1 + .02 * Math.sin(rt * 2 * Math.PI / .4) * seg(rt, SH1 + .1, SH1 + .4);
        b.rot += -s * (.17 * ease.o(seg(rt, SH1, SH1 + .1)) - .05 * ease.io(seg(rt, SH1 + .1, SH1 + .5)));
        const k = seg(rt, SH1 + .05, SH1 + .1), tr = L.tremor(rt, seed, k);
        b.dx = tr[0]; b.dy = tr[1]; b.rot += .012 * k * (L.rnd(tr[2] * 5.3 + seed) - .5) * 2;
        const pj = L.tremor(rt + .033, seed + 5, k * .5); b.pj = [pj[0], pj[1]];
        b.look = [s * .55, 0];
        b.veins = seg(rt, SH1 + .05, SH1 + .25);
        b.fear = ease.io(seg(rt, SH1 + .1, SH1 + .7)); b.fearCol = RUs ? '88,40,140' : '80,96,130'; b.fearH = RUs ? .5 : .4;
        const mo = snap(0, 1.18, 1) * (1 + .08 * Math.sin(rt * 2 * Math.PI * 7 + ph * 9));
        b.mouth = RUs ? { kind: 'O', k: mo, y: .52, h: 1 + .1 * Math.sin(rt * 2 * Math.PI * 5) } : { kind: 'scream', k: mo, y: .5, w: 1 + .05 * Math.sin(rt * 2 * Math.PI * 6), h: 1 + .08 * Math.sin(rt * 2 * Math.PI * 7.5) };
        b.brows = { kind: 'up', k: snap(0, 1.3, 1) };
        const sweat = (RUs ? [[.9, 1], [1.25, -1]] : [[.95, -1], [1.3, 1]]).map(([t0, side], j) => ({ k: (rt - t0) / .9, side, a0: -1.0 + .15 * (j % 2), a1: .25, size: 1 + .2 * (j % 2) }));
        b.fx = { shake: seg(rt, SH1 + .1, SH1 + .2), sweat, bubbles: seg(rt, SH1 + .2, SH1 + .45), bubY: RUs ? -1.62 : -1.3, bubX: RUs ? .35 : -.35, bubDir: RUs ? 1 : -1 };
      }
      K.flinch(b, rt, top);
      if (RUs) {
        const flap = .3 + 2.45 * ease.io(seg(rt, SH1 + .05, 2.0)) + .06 * Math.sin(rt * 2 * Math.PI * 1.3) + (rt > SH1 + .1 ? .1 * Math.sin(rt * 2 * Math.PI * 13) : 0);
        b.props = [L.ushanka(flap), L.binoculars(up, drop, -1)];
      } else {   // the sunglasses on the forehead; pop at the snap, then slide down onto the eyes (gag 0.8 → 2.02)
        const on = ease.io(seg(rt, GLASS[0], GLASS[1])) - .2 * Math.sin(Math.PI * seg(rt, SH1, SH1 + .25));
        b.props = [L.glasses(on), L.binoculars(up, drop, 1)];
      }
      return b;
    };
    const ru = one('RU'), us = one('US'); balls.push(ru, us);
    const sh = rt > SH1 + .05 ? L.tremor(rt, 77, .35) : [0, 0];
    ART.sign(c, RUc[0] - 30 + sh[0], RUc[1] + 170 + sh[1], 'TOMORROW', { s: .95, tilt: -.05 + .03 * Math.sin(rt * 2.4), post: 50 });
    L.ball(c, ru); L.ball(c, us);
    ART.sign(c, USc[0] + 10 - sh[0], USc[1] + 175 + sh[1], 'TODAY', { s: 1, tilt: .05 + .03 * Math.sin(rt * 2.1 + 1), post: 50 });
    gulls(c, rt, false);
    // light snow, cold light
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    K.snow(c, rt + 3, 70, { wind: 70, fall: 120, r: 3.2, col: 'rgba(255,255,255,.85)' });
    c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, 'rgba(200,230,255,.45)'); g.addColorStop(1, 'rgba(60,110,170,.25)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    c.setTransform(ks, 0, 0, ks, 0, 0); ART.vignette(c, .9);
  }
  // two gulls crossing the strait (with shadows on the water)
  function gulls(c, rt, sh) {
    for (const [i, [t0, from, to]] of [[-.3, [1200, 420], [-200, 760]], [.5, [-150, 1700], [1250, 1300]]].entries()) {
      const u = seg(rt, t0, t0 + 2.6); if (u <= 0 || u >= 1) continue;
      const x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u) + Math.sin(u * 6 + i) * 16, dir = Math.atan2(to[1] - from[1], to[0] - from[0]);
      if (sh) K.gull(c, x + 80, y + 150, dir, rt + i * .3, 1.2, true, '#000'); else K.gull(c, x, y, dir, rt + i * .3, 1.2);
    }
  }
  const view = rt => F.view(camera(rt));
  return { setup, paint, balls, view, SH1, GLASS, camera };
})();
