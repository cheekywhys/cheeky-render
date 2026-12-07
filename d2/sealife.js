// d2/sealife.js — map_test (06.12) «живое море», flag seaLife: on the CLOSE-UP plans only, at most one event per close-up —
// a dolphin jumps (an arc ~0.9 s, seen from above and a little from the side: back, flank and light belly, dorsal fin,
// near flipper, spread flukes; a splash and rings where it leaves the water, a bigger crown splash where it dives back) or
// a whale surfaces and blows (~1.2 s). Anchored to the map (ev.ll), size in screen px from the zoom; hidden under a ball,
// the arrow or the labels (the same avoid zones as the landmarks).
// ev = { kind: 'dolphin'|'whale', ll:[lon,lat], k: 0..1, dir: screen angle of the jump, L: body length px at z 4.5 }
window.SEALIFE = (() => {
  const INK = '#1C2140', cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function hidden(x, y, R, avoid) {
    for (const q of avoid) {
      let d;
      if (q.r !== undefined) d = Math.hypot(x - q.x, y - q.y) - q.r;
      else { const dx = q.x1 - q.x0, dy = q.y1 - q.y0, L = dx * dx + dy * dy || 1, k = cl(((x - q.x0) * dx + (y - q.y0) * dy) / L); d = Math.hypot(x - q.x0 - k * dx, y - q.y0 - k * dy) - q.hw; }
      if (q.a > .3 && d < R) return true;
    }
    return false;
  }
  function ripple(c, x, y, r, a, sq = .38) {
    if (a <= .01) return;
    c.beginPath(); c.ellipse(x, y, r, r * sq, 0, 0, 7); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.ellipse(x, y, r * .72, r * .72 * sq, 0, 0, 7); c.strokeStyle = `rgba(220,248,255,${a * .6})`; c.lineWidth = 1.4; c.stroke();
  }
  function droplets(c, x, y, e, L, n, seed, up = 1) {   // a crown of drops thrown out, then falling
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (hash(seed + i) - .5) * 2.4, sp = (.25 + .35 * hash(seed + i * 3.3)) * L;
      const px = x + Math.cos(a) * sp * e * 1.1, py = y + Math.sin(a) * sp * e * up + .9 * L * e * e;
      const r = (2.2 + 2.5 * hash(seed + i * 7)) * (1 - e * .6) * L / 140;
      if (r < .4) continue;
      c.beginPath(); c.arc(px, py, r, 0, 7); c.fillStyle = `rgba(255,255,255,${.95 * (1 - e)})`; c.fill();
    }
  }
  // the dolphin in local units (length 1 along +x, nose at +.52), 3/4 from above: back dark, flank, light belly below
  function dolphin(c, lw) {
    // a chunky body, a short distinct beak with a crease into the round melon (dolphin, not fish)
    const body = () => { c.beginPath(); c.moveTo(.56, .035);
      c.bezierCurveTo(.55, .005, .5, -.005, .45, -.02);   // beak (short, round tip)
      c.quadraticCurveTo(.43, -.025, .42, -.04);          // the crease
      c.bezierCurveTo(.41, -.13, .3, -.155, .1, -.15);    // round melon → back
      c.bezierCurveTo(-.12, -.145, -.3, -.09, -.43, -.03);  // back → tail stock
      c.lineTo(-.44, .025);
      c.bezierCurveTo(-.3, .08, -.1, .145, .12, .14);     // full belly
      c.bezierCurveTo(.3, .13, .4, .085, .47, .06);
      c.bezierCurveTo(.51, .052, .55, .05, .56, .035); c.closePath(); };
    // flukes: a broad horizontal crescent seen 3/4 from above (rounded lobes, a notch in the middle)
    c.beginPath(); c.moveTo(-.41, -.03);
    c.bezierCurveTo(-.47, -.09, -.56, -.16, -.66, -.16); c.bezierCurveTo(-.64, -.1, -.6, -.04, -.555, .0);
    c.bezierCurveTo(-.6, .05, -.64, .11, -.67, .17); c.bezierCurveTo(-.56, .17, -.47, .1, -.41, .03); c.closePath();
    const gt = c.createLinearGradient(0, -.16, 0, .17); gt.addColorStop(0, '#2F4E78'); gt.addColorStop(1, '#6E93C0');
    c.fillStyle = gt; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
    body();
    const g = c.createLinearGradient(0, -.155, 0, .14); g.addColorStop(0, '#355884'); g.addColorStop(.42, '#5F88B8'); g.addColorStop(.62, '#A9C4DF'); g.addColorStop(.78, '#EAF2F9'); g.addColorStop(1, '#F6FAFD');
    c.fillStyle = g; c.fill();
    // the cape (darker band along the back) and a light streak
    c.save(); body(); c.clip();
    c.beginPath(); c.moveTo(.42, -.06); c.bezierCurveTo(.25, -.03, .0, -.04, -.43, .0); c.lineTo(-.43, -.2); c.lineTo(.42, -.2); c.closePath(); c.fillStyle = 'rgba(30,55,95,.35)'; c.fill();
    c.beginPath(); c.moveTo(.34, -.12); c.bezierCurveTo(.15, -.14, -.1, -.125, -.3, -.08); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = lw * 1.6; c.lineCap = 'round'; c.stroke();
    c.restore();
    body(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
    // dorsal fin (curved back), near flipper
    c.beginPath(); c.moveTo(.07, -.148); c.bezierCurveTo(.0, -.2, -.07, -.27, -.16, -.3); c.bezierCurveTo(-.13, -.22, -.12, -.17, -.15, -.13); c.closePath();
    const gf = c.createLinearGradient(0, -.3, 0, -.13); gf.addColorStop(0, '#2C4A74'); gf.addColorStop(1, '#4E76A6'); c.fillStyle = gf; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(.25, .09); c.quadraticCurveTo(.21, .2, .09, .26); c.quadraticCurveTo(.12, .17, .12, .11); c.closePath();
    const gp = c.createLinearGradient(.2, .07, .1, .22); gp.addColorStop(0, '#5C84B4'); gp.addColorStop(1, '#2F4F7C'); c.fillStyle = gp; c.fill(); c.stroke();
    // face: eye with a glint, smiling mouth line, blowhole
    c.beginPath(); c.ellipse(.38, -.05, .022, .018, -.2, 0, 7); c.fillStyle = '#141A30'; c.fill();
    c.beginPath(); c.arc(.386, -.057, .008, 0, 7); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.moveTo(.54, .04); c.quadraticCurveTo(.48, .055, .41, .025); c.strokeStyle = INK; c.lineWidth = lw * .8; c.stroke();
    c.beginPath(); c.ellipse(.27, -.145, .018, .008, 0, 0, 7); c.fillStyle = 'rgba(20,35,60,.7)'; c.fill();
  }
  function drawDolphin(c, p, ev, L, T) {
    const k = ev.k, dir = ev.dir ?? -.3, D = 1.7 * L, H = .62 * L, ux = Math.cos(dir), uy = Math.sin(dir);
    const base = q => [p[0] + (q - .5) * D * ux, p[1] + (q - .5) * D * uy];
    const b = base(k), h = H * Math.sin(Math.PI * k), s = 1 + .22 * Math.sin(Math.PI * k);
    const s0 = base(0), s1 = base(1);
    // rings where it left / will enter, the shadow on the water
    ripple(c, s0[0], s0[1], L * (.15 + .5 * k), .8 * (1 - k));
    if (k > .82) { const e = (k - .82) / .18; ripple(c, s1[0], s1[1], L * (.12 + .35 * e), .9 * (1 - e * .5)); }
    c.beginPath(); c.ellipse(b[0] + .05 * L, b[1] + .02 * L, .42 * L * (1 - .25 * Math.sin(Math.PI * k)), .1 * L, dir, 0, 7); c.fillStyle = `rgba(4,30,70,${.28 - .12 * Math.sin(Math.PI * k)})`; c.fill();
    // the leap: the body follows the arc's tangent
    const tx = D * ux, ty = D * uy - H * Math.PI * Math.cos(Math.PI * k), ang = Math.atan2(ty, tx);
    const fade = cl(k / .07) * cl((1 - k) / .07);
    c.save(); c.globalAlpha = fade; c.translate(b[0], b[1] - h); c.rotate(ang); c.scale(L * s, L * s);
    if (ux < 0) c.scale(1, -1);
    dolphin(c, 2.4 / (L * s));
    c.restore();
    // water streaming off the tail while airborne
    for (let i = 0; i < 6; i++) { const q = k - .03 - i * .025; if (q <= 0) continue; const bb = base(q), hh = H * Math.sin(Math.PI * q) - (i * i) * 2;
      c.beginPath(); c.arc(bb[0] - Math.cos(ang) * .45 * L, bb[1] - hh - Math.sin(ang) * .45 * L + i * 3, (3 - i * .35) * L / 160, 0, 7); c.fillStyle = `rgba(255,255,255,${.7 - i * .1})`; c.fill(); }
    // splashes: out (small) and in (a crown + foam)
    if (k < .4) droplets(c, s0[0], s0[1], k / .4, L * .7, 12, 3);
    if (k > .8) { const e = (k - .8) / .2; c.beginPath(); c.ellipse(s1[0], s1[1], L * (.1 + .2 * e), L * (.04 + .07 * e), 0, 0, 7); c.fillStyle = `rgba(255,255,255,${.75 * (1 - e * .4)})`; c.fill(); droplets(c, s1[0], s1[1] - 4, e, L, 16, 11); }
    void T;
  }
  function drawWhale(c, p, ev, L) {
    const k = ev.k, up = cl(k / .15) * cl((1 - k) / .15);
    ripple(c, p[0], p[1], L * (.5 + .6 * k), .7 * (1 - k), .4);
    // the back, rising from the water
    c.save(); c.globalAlpha = up; c.translate(p[0], p[1]); c.scale(L, L);
    c.beginPath(); c.ellipse(0, 0, .75, .2, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill();
    c.beginPath(); c.moveTo(.6, 0); c.bezierCurveTo(.55, -.14, .2, -.2, -.2, -.17); c.bezierCurveTo(-.45, -.15, -.6, -.06, -.65, 0); c.bezierCurveTo(-.4, .07, .3, .07, .6, 0); c.closePath();
    const g = c.createLinearGradient(0, -.2, 0, .07); g.addColorStop(0, '#5A7FAE'); g.addColorStop(.6, '#34557F'); g.addColorStop(1, '#22395C'); c.fillStyle = g; c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.4 / L; c.stroke();
    c.beginPath(); c.moveTo(-.3, -.15); c.quadraticCurveTo(-.36, -.25, -.44, -.27); c.quadraticCurveTo(-.4, -.18, -.42, -.12); c.closePath(); c.fillStyle = '#2E4C76'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(.4, -.1); c.bezierCurveTo(.2, -.17, -.1, -.17, -.25, -.14); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3 / L; c.stroke();
    c.restore();
    // the spout from the blowhole: a fan of spray rising, then drops falling back
    const bh = [p[0] + .3 * L, p[1] - .15 * L], sp = cl((k - .18) / .3), fall = cl((k - .48) / .4);
    if (sp > 0 && fall < 1) {
      const Hs = 1.05 * L * Math.sin(Math.PI / 2 * sp), a = 1 - fall;
      for (let i = -3; i <= 3; i++) {
        c.beginPath(); c.moveTo(bh[0], bh[1]); c.quadraticCurveTo(bh[0] + i * .04 * L, bh[1] - Hs, bh[0] + i * .11 * L, bh[1] - Hs * .72 + Math.abs(i) * .03 * L + fall * .4 * L);
        c.strokeStyle = `rgba(240,250,255,${.85 * a})`; c.lineWidth = (5 - Math.abs(i) * .8) * L / 160; c.lineCap = 'round'; c.stroke();
      }
      const gm = c.createRadialGradient(bh[0], bh[1] - Hs * .85, 0, bh[0], bh[1] - Hs * .85, .3 * L); gm.addColorStop(0, `rgba(255,255,255,${.7 * a})`); gm.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gm; c.beginPath(); c.arc(bh[0], bh[1] - Hs * .85, .3 * L, 0, 7); c.fill();
      if (fall > 0) droplets(c, bh[0], bh[1] - Hs * .8, fall, L * .8, 14, 21, .3);
    }
  }
  function draw(c, v, ev, avoid) {
    const p = WORLD.P(ev.ll, v), za = cl((v.z - 3) / .4); if (za <= 0) return;
    const L = (ev.L || 150) * cl(2 ** (.5 * (v.z - 4.5)), .6, 1.25);
    if (p[0] < -L || p[0] > 1080 + L || p[1] < -L || p[1] > 1920 + L) return;
    if (hidden(p[0], p[1] - .3 * L, L * .95, avoid)) return;
    c.save(); c.globalAlpha = za; c.lineCap = 'round';
    if (ev.kind === 'whale') drawWhale(c, p, ev, L); else drawDolphin(c, p, ev, L, 0);
    c.restore();
  }
  return { draw };
})();
