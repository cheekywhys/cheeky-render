// d2/fr_art.js — flags_russia («What's on country flags» + envious Russia): flags with removable symbols, the symbols as
// detailed props (crescent, stars, maple leaf, cedar, sword, AK-47, dragon), countryballs with mouths, hands, horns, wings,
// fire, electric outlines, skies and the dark-red backdrop. Frame = 1080×1920 px. Uses ART (d2/art.js) for txt/ease/INK.
window.FRA = (() => {
  const { ease, cl, seg, lerp, INK } = ART;
  const TAU = Math.PI * 2;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ---------------- symbols (local: centred at 0,0; size = height) ----------------
  function star(c, x, y, R, rot = -Math.PI / 2, inner = .4) {
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? R * inner : R; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath();
  }
  function crescent(c, x, y, R, col = '#fff', o = {}) {   // opening to the right (Turkish flag)
    c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.arc(x + R * .25, y, R * .8, 0, TAU, true); c.fillStyle = col; c.fill('evenodd');
    if (o.ink) { c.lineWidth = o.ink; c.strokeStyle = INK; c.stroke(); } c.restore();
  }
  const MAPLE = [[0, -1], [.13, -.72], [.3, -.8], [.24, -.38], [.55, -.62], [.5, -.48], [.82, -.5], [.68, -.28], [.86, -.18], [.5, .1], [.56, .3], [.08, .22], [.08, .62], [-.08, .62], [-.08, .22], [-.56, .3], [-.5, .1], [-.86, -.18], [-.68, -.28], [-.82, -.5], [-.5, -.48], [-.55, -.62], [-.24, -.38], [-.3, -.8], [-.13, -.72]];
  function maple(c, x, y, s, col = '#D52B1E', o = {}) {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    c.beginPath(); MAPLE.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u * s, v * s)); c.closePath();
    if (o.detail) { const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#F0473A'); g.addColorStop(1, '#A8150E'); c.fillStyle = g; } else c.fillStyle = col;
    c.fill(); if (o.detail) {
      c.lineWidth = s * .05; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
      c.strokeStyle = 'rgba(255,220,200,.75)'; c.lineWidth = s * .03; c.lineCap = 'round';
      for (const [u, v] of [[0, -.75], [.62, -.4], [-.62, -.4], [.4, .18], [-.4, .18]]) { c.beginPath(); c.moveTo(0, .3 * s); c.quadraticCurveTo(u * .3 * s, (v * .6 + .1) * s, u * s * .85, v * s * .85); c.stroke(); }
      c.strokeStyle = '#7A120B'; c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, .25 * s); c.lineTo(0, .85 * s); c.stroke();
    }
    c.restore();
  }
  // Lebanese cedar: layered tiers + trunk. o.detail = 3D, shaded, outlined (as a tree in the scene)
  function cedar(c, x, y, s, o = {}) {   // (x, y) = bottom of the trunk, s = total height
    if (o.detail) return cedarTree(c, x, y, s, o);
    c.save(); c.translate(x, y);
    const tiers = 5, col = o.col || '#00A651';
    c.fillStyle = col; c.fillRect(-s * .04, -s * .2, s * .08, s * .2);
    for (let i = 0; i < tiers; i++) {
      const k = i / (tiers - 1), w = s * lerp(.5, .14, k), yy = -s * lerp(.18, .86, k), th = s * .17;
      c.beginPath(); c.moveTo(-w, yy); c.quadraticCurveTo(-w * .4, yy - th * .55, 0, yy - th); c.quadraticCurveTo(w * .4, yy - th * .55, w, yy);
      c.quadraticCurveTo(w * .5, yy + th * .22, 0, yy + th * .05); c.quadraticCurveTo(-w * .5, yy + th * .22, -w, yy); c.closePath();
      c.fillStyle = col; c.fill();
    }
    c.restore();
  }
  // a real Lebanon cedar: thick flared trunk with bark, branches reaching out to wide FLAT tiers of foliage (lumpy tops,
  // dark undersides, sunlit edges from the upper left, needle tufts), each tier casting a shadow on the trunk. Width ≈ 1.0 s.
  const CEDAR_TIERS = [   // [y (from the base, × s), half width, thickness, x shift]
    [.34, .66, .11, -.03], [.5, .6, .105, .06], [.65, .5, .1, -.05], [.78, .38, .09, .04], [.89, .25, .08, -.02]];   // wide flat tables, broad flat top
  function cedarTree(c, x, y, s, o = {}) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    const lw = Math.max(1.5, s * .008), sw = o.sway || 0;
    // trunk
    const tw = s * .07;
    c.beginPath(); c.moveTo(-tw * 1.7, 0); c.quadraticCurveTo(-tw * 1.0, -s * .05, -tw * .95, -s * .2); c.quadraticCurveTo(-tw * .8, -s * .5, -tw * .35 + sw * s * .02, -s * .9);
    c.lineTo(tw * .35 + sw * s * .02, -s * .9); c.quadraticCurveTo(tw * .8, -s * .5, tw * .95, -s * .2); c.quadraticCurveTo(tw * 1.0, -s * .05, tw * 1.7, 0); c.closePath();
    const tg = c.createLinearGradient(-tw, 0, tw, 0); tg.addColorStop(0, '#A06A3C'); tg.addColorStop(.45, '#6E4322'); tg.addColorStop(1, '#3A2010');
    c.fillStyle = tg; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(40,20,5,.55)'; c.lineWidth = lw * .7;   // bark furrows
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * tw * .3, 0); for (let k = 1; k <= 8; k++) c.lineTo(i * tw * .3 * (1 - k * .07) + Math.sin(k * 2.1 + i) * tw * .08, -k * s * .1); c.stroke(); }
    c.strokeStyle = 'rgba(255,210,160,.35)'; c.lineWidth = lw * .9; c.beginPath(); c.moveTo(-tw * .6, -s * .02); c.quadraticCurveTo(-tw * .55, -s * .4, -tw * .25, -s * .85); c.stroke(); c.restore();
    // branches: thick limbs from the trunk out to each tier
    CEDAR_TIERS.slice(0, 5).forEach(([ty, hw, th, dx], i) => {
      for (const sd of [-1, 1]) {
        const y0 = -s * (ty - .1), x1 = (dx + sd * hw * .62) * s + sw * s * .03, y1 = -s * (ty - .015);
        for (const [cc, ww] of [[INK, s * .028 * (1 - i * .13) + lw * 2], ['#5E3A1C', s * .028 * (1 - i * .13)]]) {
          c.strokeStyle = cc; c.lineWidth = ww; c.beginPath(); c.moveTo(sd * tw * .3, y0); c.quadraticCurveTo(x1 * .45, y0 - s * .01, x1, y1); c.stroke(); }
      }
    });
    // foliage tiers, bottom to top
    CEDAR_TIERS.forEach(([ty, hw, th, dx], i) => {
      const cy = -s * ty, cx = dx * s + sw * s * .04 * (i + 1) / 6, w = hw * s, h = th * s, n = 4 + (i < 3 ? 3 : 1);
      // the flat layer: lumpy top (n bumps), soft scalloped underside
      const path = new Path2D(); path.moveTo(cx - w, cy + h * .2);
      for (let j = 0; j < n; j++) {
        const u0 = -1 + 2 * j / n, u1 = -1 + 2 * (j + 1) / n, bump = h * (.75 + .45 * hash(i * 7 + j)) * (1 - .55 * Math.abs((u0 + u1) / 2));
        path.bezierCurveTo(cx + w * (u0 + .1 * (u1 - u0)), cy - bump * 1.25, cx + w * (u1 - .1 * (u1 - u0)), cy - bump * 1.25, cx + w * u1, cy - (j === n - 1 ? -h * .2 : h * .1 * hash(j + i)));   // round cloud-like humps
      }
      for (let j = n; j > 0; j--) { const u0 = -1 + 2 * j / n, u1 = -1 + 2 * (j - 1) / n; path.quadraticCurveTo(cx + w * (u0 + u1) / 2, cy + h * (.55 + .2 * hash(j * 3 + i)), cx + w * u1, cy + h * .25); }
      path.closePath();
      // shadow of this tier on what is below (trunk, the lower tier)
      c.save(); c.fillStyle = 'rgba(5,30,15,.28)'; c.translate(s * .015, h * .9); c.fill(path); c.restore();
      const g = c.createLinearGradient(cx - w * .5, cy - h * 1.4, cx + w * .3, cy + h * .7);
      g.addColorStop(0, '#7FD66A'); g.addColorStop(.35, '#3FA34A'); g.addColorStop(.7, '#1F6E33'); g.addColorStop(1, '#0E4220');
      c.fillStyle = g; c.fill(path); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(path);
      c.save(); c.clip(path);
      // dark underside band, sunlit bump tops, needle tufts
      const ug = c.createLinearGradient(0, cy, 0, cy + h * .7); ug.addColorStop(0, 'rgba(5,35,15,0)'); ug.addColorStop(1, 'rgba(5,35,15,.6)'); c.fillStyle = ug; c.fillRect(cx - w, cy, 2 * w, h);
      for (let j = 0; j < n; j++) { const u = -1 + 2 * (j + .5) / n, bump = h * (.75 + .45 * hash(i * 7 + j)) * (1 - .55 * Math.abs(u));
        c.fillStyle = 'rgba(190,255,150,.35)'; c.beginPath(); c.ellipse(cx + w * u - w / n * .25, cy - bump * .55, w / n * .45, bump * .3, -.2, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(10,50,20,.55)'; c.lineWidth = lw * .55;
      for (let j = 0; j < 22; j++) { const u = hash(i * 31 + j) * 2 - 1, v = hash(i * 17 + j * 3); const px = cx + u * w * .92, py = cy - h * .2 + v * h * .7; c.beginPath(); c.moveTo(px, py); c.lineTo(px + s * .012, py - s * .006); c.moveTo(px, py); c.lineTo(px - s * .012, py - s * .006); c.stroke(); }
      c.restore();
    });
    c.restore();
  }
  // a 4-point sparkle (glint) with a soft core
  function glint(c, x, y, s, a = 1, col = '255,250,220') {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
    const g = c.createRadialGradient(x, y, 0, x, y, s * .45); g.addColorStop(0, `rgba(${col},.9)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - s * .45, y - s * .45, s * .9, s * .9);
    c.fillStyle = `rgba(${col},1)`;
    for (const [ux, uy, l] of [[1, 0, 1], [0, 1, 1], [.7, .7, .45], [.7, -.7, .45]]) { c.beginPath(); c.moveTo(x - ux * s * l, y - uy * s * l); c.lineTo(x + uy * s * .06, y - ux * s * .06); c.lineTo(x + ux * s * l, y + uy * s * l); c.lineTo(x - uy * s * .06, y + ux * s * .06); c.closePath(); c.fill(); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, s * .08, 0, TAU); c.fill();
    c.restore();
  }
  // a scimitar along +x, length L (hilt at 0)
  function sword(c, L, o = {}) {
    c.save(); c.lineJoin = 'round';
    const w = L * .055;
    c.beginPath(); c.moveTo(L * .16, -w * .5); c.quadraticCurveTo(L * .7, -w * 1.2, L, -w * 3.2); c.quadraticCurveTo(L * .78, w * .6, L * .16, w * .6); c.closePath();
    c.fillStyle = o.flat || '#fff'; c.fill(); c.restore();
  }
  // a big scimitar (shamshir) along +x: guard at 0, the curved blade to L (curving up, edge on the lower convex side),
  // grip and a gold bird-head pommel behind. Steel with a white spine highlight, fuller, bright edge bevel, warm reflected
  // light from the fire on the edge; gold guard with curled quillons. o.glint (0..1) = a sparkle running along the blade.
  function saber(c, L, o = {}) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const bw = L * .065, N = 28, lw = Math.max(2, L * .011);
    const yc = u => -L * .17 * u * u, wid = u => bw * (.8 + .55 * u) * (u > .86 ? Math.sqrt(Math.max(0, (1 - u) / .14)) : 1);
    const sp = [], ed = [], mid = [];
    for (let i = 0; i <= N; i++) { const u = i / N * .985, x = u * L, d = -L * .34 * u, n = Math.hypot(1, d / L) , nx = (d / L) / n, ny = -1 / n;
      // normal pointing to the spine (up): (dy/dx, -1) normalised
      const w = wid(u); sp.push([x + nx * w * .45, yc(u) + ny * w * .45]); ed.push([x - nx * w * .55, yc(u) - ny * w * .55]); mid.push([x, yc(u)]); }
    const tip = [L, yc(1) - bw * .25];
    const blade = new Path2D(); blade.moveTo(...sp[0]); sp.forEach(p => blade.lineTo(...p)); blade.quadraticCurveTo(L * .995, yc(.99) - bw * .2, ...tip);
    for (let i = N; i >= 0; i--) blade.lineTo(...ed[i]); blade.closePath();
    c.fillStyle = '#B9C6D6'; c.fill(blade);
    c.save(); c.clip(blade);
    const line = (pts, off, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y + off)); c.stroke(); };
    line(ed, -bw * .12, 'rgba(70,85,105,.55)', bw * .5);           // the shaded lower half
    line(ed, -bw * .02, '#F4F8FF', bw * .2);                        // bright edge bevel
    line(ed, bw * .06, 'rgba(255,150,60,.85)', bw * .14);           // fire reflected on the edge
    line(sp, bw * .14, 'rgba(255,255,255,.95)', bw * .22);          // spine highlight
    line(mid.map(([x, y]) => [x, y - bw * .05]).slice(1, N - 3), 0, 'rgba(60,75,95,.7)', bw * .09);   // fuller groove
    c.restore();
    c.lineWidth = lw; c.strokeStyle = INK; c.stroke(blade);
    // grip (dark leather + gold wire), pommel (gold bird head), guard (gold, curled quillons)
    const gl = L * .2;
    c.beginPath(); c.moveTo(0, -bw * .42); c.quadraticCurveTo(-gl * .5, -bw * .3, -gl, bw * .05); c.lineTo(-gl, bw * .75); c.quadraticCurveTo(-gl * .5, bw * .55, 0, bw * .5); c.closePath();
    const gg = c.createLinearGradient(0, -bw * .5, 0, bw * .7); gg.addColorStop(0, '#6A3A1E'); gg.addColorStop(1, '#2A1208'); c.fillStyle = gg; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    c.save(); c.clip(); c.strokeStyle = '#F2C04A'; c.lineWidth = lw * .7; for (let i = 0; i < 7; i++) { const x = -gl * (i + .5) / 7; c.beginPath(); c.moveTo(x + bw * .15, -bw * .6); c.lineTo(x - bw * .15, bw * .9); c.stroke(); } c.restore();
    const gold = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#FFF0A8'); g.addColorStop(.45, '#F2B630'); g.addColorStop(1, '#9A5A0C'); return g; };
    c.beginPath(); c.moveTo(-gl, bw * .05); c.quadraticCurveTo(-gl - bw * 1.1, -bw * .2, -gl - bw * .9, bw * .9); c.quadraticCurveTo(-gl - bw * .55, bw * 1.5, -gl - bw * .15, bw * 1.2); c.quadraticCurveTo(-gl - bw * .5, bw * 1.0, -gl - bw * .3, bw * .75); c.lineTo(-gl, bw * .75); c.closePath();
    c.fillStyle = gold(-gl - bw, -bw * .2, -gl, bw * 1.3); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-bw * .25, -bw * 1.9); c.quadraticCurveTo(bw * .3, -bw * 1.9, bw * .25, -bw * .4); c.lineTo(bw * .25, bw * .5); c.quadraticCurveTo(bw * .3, bw * 1.9, -bw * .25, bw * 1.9); c.quadraticCurveTo(-bw * .05, bw * .8, -bw * .2, 0); c.quadraticCurveTo(-bw * .05, -bw * .8, -bw * .25, -bw * 1.9); c.closePath();
    c.fillStyle = gold(-bw * .3, -bw * 2, bw * .3, bw * 2); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(-bw * .32, s * bw * 2.0, bw * .32, 0, TAU); c.fillStyle = gold(-bw * .6, s * bw * 2 - bw * .3, 0, s * bw * 2 + bw * .3); c.fill(); c.stroke(); }
    c.fillStyle = '#E8202A'; c.beginPath(); c.ellipse(0, 0, bw * .2, bw * .28, 0, 0, TAU); c.fill(); c.lineWidth = lw * .6; c.stroke();
    if (o.glint > 0) { const u = .25 + .65 * o.glint, x = u * L; glint(c, x, yc(u) - bw * .1, bw * 3.2, Math.sin(Math.PI * o.glint)); }
    c.restore();
  }
  // AK-47 along +x (muzzle to the right), length L, origin at the pistol grip
  function ak(c, L, o = {}) {
    c.save(); c.lineJoin = 'round'; const k = L / 100, lw = 1.3 * k;
    const wood = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#B5652A'); g.addColorStop(.5, '#8A4518'); g.addColorStop(1, '#5E2C0C'); return g; };
    if (o.flat) { c.fillStyle = o.flat; c.strokeStyle = o.flat; }
    const metal = (y0, y1) => { const g = c.createLinearGradient(0, y0 * k, 0, y1 * k); g.addColorStop(0, '#8C93A0'); g.addColorStop(.3, '#4C515C'); g.addColorStop(1, '#1E2026'); return g; };
    const P = (pts, fill, grain) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * k, y * k)); c.closePath(); c.fillStyle = o.flat || fill; c.fill();
      if (!o.flat) { if (grain) { c.save(); c.clip(); c.strokeStyle = 'rgba(60,25,5,.55)'; c.lineWidth = .45 * k;
          const [x0, y0, x1, y1] = grain; for (let i = 0; i < 6; i++) { const yy = y0 + (y1 - y0) * (i + .5) / 6; c.beginPath(); c.moveTo(x0 * k, yy * k); c.bezierCurveTo((x0 * .6 + x1 * .4) * k, (yy - 1.2) * k, (x0 * .3 + x1 * .7) * k, (yy + 1.4) * k, x1 * k, (yy + .4 * Math.sin(i)) * k); c.stroke(); }
          c.strokeStyle = 'rgba(255,220,170,.45)'; c.lineWidth = .9 * k; c.beginPath(); c.moveTo(x0 * k, (y0 + .9) * k); c.lineTo(x1 * k, (y0 + .9) * k); c.stroke(); c.restore(); }
        c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    P([[-44, -5], [-9, -4], [-7, 3], [-15, 5], [-44, 12.5], [-46, 4]], wood(-46, -6, -46, 13), [-46, -5, -8, 12]);      // stock
    P([[-47, -5.5], [-43.5, -5.5], [-43.5, 13], [-47, 13]], metal(-6, 13));                                            // butt plate
    P([[1, 3], [8, 3], [5, 17], [-2.5, 16]], wood(0, 3, 0, 17), [-3, 3, 8, 17]);                                       // pistol grip
    if (!o.flat) { c.lineWidth = 1.6 * k; c.strokeStyle = INK; c.beginPath(); c.moveTo(8 * k, 4 * k); c.quadraticCurveTo(10 * k, 10 * k, 15.5 * k, 4 * k); c.stroke();   // trigger guard + trigger
      c.lineWidth = 1.1 * k; c.strokeStyle = '#2A2C31'; c.stroke(); c.fillStyle = '#2A2C31'; c.fillRect(10.5 * k, 3.5 * k, 1.3 * k, 3.5 * k); }
    P([[15, 3.5], [23, 3.5], [27.5, 13], [31, 23], [22.5, 26.5], [18.5, 15]], o.flat || (() => { const g = c.createLinearGradient(15 * k, 0, 31 * k, 0); g.addColorStop(0, '#D4612A'); g.addColorStop(1, '#7A2A0C'); return g; })());   // magazine (bakelite)
    if (!o.flat) { c.strokeStyle = 'rgba(40,10,0,.6)'; c.lineWidth = .8 * k; for (let i = 1; i < 4; i++) { const u = i / 4; c.beginPath(); c.moveTo(lerp(15, 18.5, u) * k + u * 1.2 * k, lerp(3.5, 15, u) * k + u * 6 * k); c.lineTo(lerp(23, 27.5, u) * k + u * 2.6 * k, lerp(3.5, 13, u) * k + u * 6 * k); c.stroke(); } }
    P([[-9, -6.5], [27, -6.5], [30, -4.5], [30, 4], [-9, 4]], metal(-7, 4));                                          // receiver
    P([[30, -3.5], [50, -3.5], [50, 4], [30, 4]], wood(30, -4, 30, 4), [30, -3.5, 50, 4]);                             // lower handguard
    P([[32, -9.5], [47, -9.5], [47, -4.2], [32, -4.2]], wood(30, -10, 30, -4), [32, -9.5, 47, -4.2]);                  // upper handguard / gas tube cover
    P([[47, -9.5], [52, -9.5], [52, -1], [47, -1]], metal(-10, -1));                                                    // gas block
    P([[50, -3], [79, -3], [79, .3], [50, .3]], metal(-3, .5));                                                         // barrel
    P([[65, -10], [68.5, -10], [69.5, -3], [64, -3]], metal(-10, -3));                                                  // front sight
    P([[78, -4], [85, -4], [86, .2], [85, 1], [78, 1]], metal(-4, 1));                                                  // muzzle brake
    P([[23, -8.5], [28, -8.5], [28, -6.5], [23, -6.5]], metal(-9, -6));                                                 // rear sight
    if (!o.flat) {
      c.fillStyle = '#16171B'; for (const x of [35, 39, 43]) { c.beginPath(); c.ellipse(x * k, .3 * k, 1.3 * k, .8 * k, 0, 0, TAU); c.fill(); }   // vents
      c.fillStyle = '#C9CED6'; for (const [x, y] of [[-4, 1.8], [3, 1.8], [24, 1.8], [-4, -3.5]]) { c.beginPath(); c.arc(x * k, y * k, .7 * k, 0, TAU); c.fill(); }   // rivets
      c.strokeStyle = '#1E2026'; c.lineWidth = 1.2 * k; c.beginPath(); c.moveTo(-1 * k, -1.5 * k); c.lineTo(15 * k, .2 * k); c.stroke();          // selector lever
      c.fillStyle = '#3A3D44'; c.fillRect(24 * k, -2.5 * k, 3.5 * k, 2 * k);                                                                         // charging handle
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .8 * k; c.beginPath(); c.moveTo(-8 * k, -5.6 * k); c.lineTo(28 * k, -5.6 * k); c.moveTo(51 * k, -2.3 * k); c.lineTo(78 * k, -2.3 * k); c.moveTo(48 * k, -8.6 * k); c.lineTo(51.5 * k, -8.6 * k); c.stroke();
      c.strokeStyle = 'rgba(255,150,70,.5)'; c.lineWidth = .7 * k; c.beginPath(); c.moveTo(-8 * k, 3.4 * k); c.lineTo(29 * k, 3.4 * k); c.moveTo(51 * k, -.2 * k); c.lineTo(78 * k, -.2 * k); c.stroke();   // warm rim light
    }
    c.restore();
  }
  // the dragon Druk (Bhutan): a long white serpentine body (S-curve) with volume (blue-grey belly shade, cream belly plates,
  // scales), a turquoise flame mane along the back, four legs with elbow tufts and gold claws (a front claw holds a glowing
  // jewel), a big head facing LEFT: open jaws with teeth and a forked tongue, gold antler horns, a bushy mane, a beard, long
  // whiskers, a fierce eye. len = length. o: { col, shade, ink, accent, mane, maneLight, t, wave, flat, glow, jewel, eye }
  function dragon(c, len, o = {}) {
    // fix5: o.pts = a ready body polyline (57 points, head first) — the dragon follows any path (a snake flight, a coil);
    // o.unit = the size the widths / head / legs are drawn at (default len). Legs and the head turn with the body.
    const U = o.unit || len, t = o.t || 0, N = 56, flat = !!o.flat, col = o.col || '#FFFFFF', ink = o.ink ?? INK, W = U * .1, wave = o.wave ?? 1;
    const acc = o.accent || '#F2B630', maneC = o.mane || '#3FC6E0', maneL = o.maneLight || '#B8F4FF', shade = o.shade || '#9FB6D8';
    const lw = flat ? 0 : Math.max(1.2, U * .009);
    const pts = o.pts ? o.pts.slice() : [];
    if (!o.pts) for (let i = 0; i <= N; i++) { const s = i / N, x = -len * .38 + s * len * .86;
      pts.push([x, len * .12 * Math.sin(TAU * 1.1 * s + 1.3 + t * 3.2 * wave) * (.35 + .65 * s) + len * .025 * Math.sin(t * 2 * wave)]); }
    const wid = s => W * (s < .07 ? lerp(.8, 1, s / .07) : lerp(1, .13, Math.pow((s - .07) / .93, 1.15)));
    // unit normal pointing to the belly (down for a body running to +x); tangent = (ny, -nx)
    const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return o.flipBelly ? [dy / d, -dx / d] : [-dy / d, dx / d]; };
    const BL = [], BK = [];
    for (let i = 0; i <= N; i++) { const [nx, ny] = nrm(i), w = wid(i / N); BL.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); BK.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
    const body = new Path2D(); BK.forEach(([x, y], i) => i ? body.lineTo(x, y) : body.moveTo(x, y)); for (let i = N; i >= 0; i--) body.lineTo(BL[i][0], BL[i][1]); body.closePath();
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const stroke2 = (w) => { if (!flat) { const s = c.strokeStyle; c.strokeStyle = ink; c.lineWidth = w + lw * 2; c.stroke(); c.strokeStyle = s; } c.lineWidth = w; c.stroke(); };
    // legs: hip on the belly, knee, foot reaching forward (to the head, -x); far legs darker, drawn first
    const leg = (s, far) => {
      const i = Math.round(s * N), [nx, ny] = nrm(i), w = wid(s), hip = [pts[i][0] + nx * w * .35, pts[i][1] + ny * w * .35];
      const sg = o.flipBelly ? -1 : 1, tx = ny * sg, ty = -nx * sg, Lv = (a, b) => [a * tx + b * nx, a * ty + b * ny];   // body frame: +a to the tail, +b to the belly
      const ph = Math.sin(t * 5 * wave + s * 9) * .3, lc = far && !flat ? shade : col;
      const kv = Lv(-U * .04 + (far ? U * .025 : 0), U * .065 + ph * U * .012), knee = [hip[0] + kv[0], hip[1] + kv[1]], fv = Lv(-U * .055 + ph * U * .02, U * .02), foot = [knee[0] + fv[0], knee[1] + fv[1]];
      c.strokeStyle = lc; c.beginPath(); c.moveTo(hip[0], hip[1]); const kc = Lv(U * .025, -U * .015); c.quadraticCurveTo(knee[0] + kc[0], knee[1] + kc[1], knee[0], knee[1]); stroke2(W * .66);
      c.strokeStyle = lc; c.beginPath(); c.moveTo(knee[0], knee[1]); c.lineTo(foot[0], foot[1]); stroke2(W * .46);
      if (!flat) { c.fillStyle = maneC; c.beginPath(); c.moveTo(knee[0] + W * .1, knee[1] - W * .25); c.quadraticCurveTo(knee[0] + W * .9, knee[1] - W * .2, knee[0] + W * 1.15, knee[1] + W * .45 + ph * W * .3); c.quadraticCurveTo(knee[0] + W * .45, knee[1] + W * .15, knee[0] + W * .05, knee[1] + W * .25); c.closePath(); c.fill(); c.lineWidth = lw * .6; c.strokeStyle = ink; c.stroke(); }
      for (let k = 0; k < 4; k++) { const a = 1.75 + k * .42, cv = Lv(Math.cos(a) * W * .7 - W * .2, Math.sin(a) * W * .55), tx = foot[0] + cv[0], ty = foot[1] + cv[1];
        c.strokeStyle = flat ? col : acc; c.beginPath(); c.moveTo(foot[0], foot[1]); c.quadraticCurveTo(tx + W * .05, ty - W * .3, tx - W * .08, ty + W * .02); stroke2(W * .19); }
      return foot;
    };
    leg(.25, true); leg(.63, true);
    // flame mane along the back, leaning towards the tail
    for (let i = 2; i < N * .8; i += 2) {
      const s = i / N, [nx, ny] = nrm(i), tx = ny, ty = -nx, [bx, by] = BK[i], h = W * (1.25 - .9 * s) * (.85 + .3 * hash(i)), sw = .5 + Math.sin(t * 6 * wave + i * .7) * .22;
      const px = bx - nx * h + tx * h * sw, py = by - ny * h + ty * h * sw;
      c.beginPath(); c.moveTo(bx - tx * W * .22, by - ty * W * .22); c.quadraticCurveTo(bx - nx * h * .75 - tx * W * .1, by - ny * h * .75 - ty * W * .1, px, py);
      c.quadraticCurveTo(bx - nx * h * .3 + tx * W * .3, by - ny * h * .3 + ty * W * .3, bx + tx * W * .32, by + ty * W * .32); c.closePath();
      c.fillStyle = flat ? col : (i % 4 ? maneC : '#2BA8C8'); c.fill();
      if (!flat) { c.lineWidth = lw * .7; c.strokeStyle = ink; c.stroke(); c.strokeStyle = maneL; c.lineWidth = lw * .9; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - nx * h * .5, by - ny * h * .5, px - (px - bx) * .3, py - (py - by) * .3); c.stroke(); }
    }
    // body: glow, fill, volume, scales, belly plates, outline
    if (o.glow && !flat) { c.save(); c.shadowColor = o.glow; c.shadowBlur = U * .07; c.fillStyle = col; c.fill(body); c.restore(); }
    c.fillStyle = col; c.fill(body);
    if (!flat) {
      c.save(); c.clip(body);
      const seg2 = (off, w, colr) => { c.strokeStyle = colr; for (let i = 0; i < N; i++) { const ww = wid(i / N), [nx, ny] = nrm(i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; c.lineWidth = ww * w; c.beginPath(); c.moveTo(x0 + nx * ww * off, y0 + ny * ww * off); c.lineTo(x1 + nx * ww * off, y1 + ny * ww * off); c.stroke(); } };
      seg2(.45, 1.1, shade);                       // shaded lower half
      seg2(-.55, .45, '#FFFFFF');                  // lit back
      c.strokeStyle = 'rgba(80,110,160,.45)'; c.lineWidth = lw * .6;   // scales
      for (let i = 3; i < N - 4; i += 2) for (const r of [-.45, .05]) { const ww = wid(i / N), [nx, ny] = nrm(i), a = Math.atan2(-nx, ny), x = pts[i][0] + nx * ww * (r + (i % 4 ? .22 : 0)), y = pts[i][1] + ny * ww * (r + (i % 4 ? .22 : 0)); c.beginPath(); c.arc(x, y, ww * .26, a + .4, a + Math.PI - .4); c.stroke(); }
      seg2(.8, .42, '#FFEBB5');                    // belly plates
      c.strokeStyle = 'rgba(150,100,30,.6)'; c.lineWidth = lw * .55;
      for (let i = 2; i < N - 3; i += 2) { const ww = wid(i / N), [nx, ny] = nrm(i), x = pts[i][0], y = pts[i][1]; c.beginPath(); c.moveTo(x + nx * ww * .58, y + ny * ww * .58); c.lineTo(x + nx * ww * 1.02, y + ny * ww * 1.02); c.stroke(); }
      c.restore();
      c.lineWidth = lw; c.strokeStyle = ink; c.stroke(body);
    }
    // tail flame
    { const [x, y] = pts[N], [nx, ny] = nrm(N);
      for (let k = -1; k <= 1; k++) { const a = Math.atan2(-nx, ny) + k * .55 + Math.sin(t * 7 + k) * .15, l = W * (1.5 - Math.abs(k) * .4);
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a - .3) * l * .6, y + Math.sin(a - .3) * l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); c.quadraticCurveTo(x + Math.cos(a + .35) * l * .5, y + Math.sin(a + .35) * l * .5, x, y);
        c.fillStyle = flat ? col : (k ? maneC : maneL); c.fill(); if (!flat) { c.lineWidth = lw * .7; c.strokeStyle = ink; c.stroke(); } } }
    leg(.18, false); const foot = leg(.56, false);
    if (!flat && o.jewel !== false) {   // the glowing jewel (norbu) in the front claw
      const jx = foot[0] - W * .35, jy = foot[1] + W * .15, jr = W * .55;
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(jx, jy, 0, jx, jy, jr * 2.4); g.addColorStop(0, 'rgba(255,200,80,.8)'); g.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = g; c.fillRect(jx - jr * 2.4, jy - jr * 2.4, jr * 4.8, jr * 4.8); c.restore();
      const jg = c.createRadialGradient(jx - jr * .3, jy - jr * .3, 0, jx, jy, jr); jg.addColorStop(0, '#FFFFFF'); jg.addColorStop(.35, '#FFE27A'); jg.addColorStop(1, '#FF7A1A');
      c.fillStyle = jg; c.beginPath(); c.arc(jx, jy, jr, 0, TAU); c.fill(); c.lineWidth = lw * .8; c.strokeStyle = ink; c.stroke();
    }
    // head (faces left)
    { const [hx, hy] = pts[0], hl = U * .2, hh = U * .105, open = flat ? .22 : .32 + .12 * Math.sin(t * 5);
      c.save(); c.translate(hx, hy);
      if (o.pts) { const hd = Math.atan2(pts[0][1] - pts[3][1], pts[0][0] - pts[3][0]); c.rotate(hd + Math.PI); if (Math.cos(hd) > 0) c.scale(1, -1); }   // the head looks where the body goes
      c.rotate(-.1 + .06 * Math.sin(t * 4));
      // bushy mane behind the head
      for (let k = 0; k < 9; k++) { const a = -2.4 + k * .48 + Math.sin(t * 5 + k) * .08, r1 = hh * (1.55 + .55 * hash(k + 3)), bx = hl * .05;
        const tx = bx + Math.cos(a) * r1 + hl * .45, ty = Math.sin(a) * r1 * .9;
        c.beginPath(); c.moveTo(bx - hh * .25, 0); c.quadraticCurveTo(bx + Math.cos(a - .4) * r1 * .6, Math.sin(a - .4) * r1 * .6, tx, ty); c.quadraticCurveTo(bx + Math.cos(a + .3) * r1 * .5 + hl * .2, Math.sin(a + .3) * r1 * .5, bx + hh * .35, hh * .1); c.closePath();
        c.fillStyle = flat ? col : (k % 2 ? maneC : maneL); c.fill(); if (!flat) { c.lineWidth = lw * .7; c.strokeStyle = ink; c.stroke(); } }
      // antler horns
      for (const s of [0, 1]) { const ox = -hl * .2 + s * hl * .14, oy = -hh * .62;
        c.strokeStyle = flat ? col : (s ? acc : '#C98A20'); c.beginPath(); c.moveTo(ox, oy); c.quadraticCurveTo(ox + hl * .25, oy - hh * 1.0, ox + hl * .8, oy - hh * 1.3 - s * hh * .12);
        c.moveTo(ox + hl * .3, oy - hh * .78); c.quadraticCurveTo(ox + hl * .28, oy - hh * 1.3, ox + hl * .42, oy - hh * 1.6); stroke2(hh * .22); }
      // mouth interior + tongue
      if (!flat) { c.fillStyle = '#5A0A14'; c.beginPath(); c.moveTo(-hl * .02, hh * .1); c.lineTo(-hl * .88, hh * .05); c.lineTo(-hl * .8, hh * (.15 + open * 1.6)); c.lineTo(-hl * .02, hh * .3); c.closePath(); c.fill();
        c.strokeStyle = '#E8384A'; c.lineWidth = hh * .14; c.beginPath(); c.moveTo(-hl * .2, hh * .25); c.quadraticCurveTo(-hl * .7, hh * (.2 + open), -hl * 1.05, hh * (.1 + open * 1.2) + Math.sin(t * 9) * hh * .1); c.stroke(); }
      // lower jaw (opens), teeth, beard
      c.save(); c.translate(-hl * .02, hh * .18); c.rotate(-open * .75);
      if (!flat) { c.fillStyle = maneC; c.beginPath(); c.moveTo(-hl * .3, hh * .25); c.quadraticCurveTo(-hl * .4, hh * 1.0, -hl * .12, hh * 1.3 + Math.sin(t * 6) * hh * .1); c.quadraticCurveTo(-hl * .08, hh * .75, hl * .05, hh * .2); c.closePath(); c.fill(); c.lineWidth = lw * .7; c.strokeStyle = ink; c.stroke(); }
      c.beginPath(); c.moveTo(hl * .02, -hh * .08); c.lineTo(-hl * .82, -hh * .06); c.quadraticCurveTo(-hl * .95, hh * .15, -hl * .78, hh * .28); c.quadraticCurveTo(-hl * .3, hh * .42, hl * .08, hh * .22); c.closePath();
      c.fillStyle = col; c.fill();
      if (!flat) { c.lineWidth = lw; c.strokeStyle = ink; c.stroke(); c.fillStyle = '#FFFFFF';
        for (let k = 0; k < 4; k++) { const x = -hl * (.22 + k * .15); c.beginPath(); c.moveTo(x, -hh * .07); c.lineTo(x - hl * .035, -hh * .28); c.lineTo(x - hl * .07, -hh * .06); c.closePath(); c.fill(); c.lineWidth = lw * .5; c.stroke(); } }
      c.restore();
      // skull and snout
      c.beginPath(); c.moveTo(hl * .15, -hh * .75); c.quadraticCurveTo(-hl * .3, -hh * 1.0, -hl * .68, -hh * .55); c.quadraticCurveTo(-hl * .95, -hh * .6, -hl * 1.06, -hh * .2);
      c.quadraticCurveTo(-hl * 1.1, hh * .08, -hl * .9, hh * .12); c.lineTo(-hl * .05, hh * .18); c.quadraticCurveTo(hl * .25, hh * .1, hl * .2, -hh * .3); c.closePath();
      if (!flat) { const g = c.createLinearGradient(0, -hh, 0, hh * .2); g.addColorStop(0, col); g.addColorStop(1, shade); c.fillStyle = g; } else c.fillStyle = col;
      c.fill();
      if (!flat) {
        c.lineWidth = lw; c.strokeStyle = ink; c.stroke();
        c.fillStyle = '#FFFFFF'; for (let k = 0; k < 4; k++) { const x = -hl * (.22 + k * .16); c.beginPath(); c.moveTo(x, hh * .13); c.lineTo(x - hl * .04, hh * .36); c.lineTo(x - hl * .08, hh * .12); c.closePath(); c.fill(); c.lineWidth = lw * .5; c.stroke(); }
        // cheek fin
        c.fillStyle = maneC; c.beginPath(); c.moveTo(hl * .05, -hh * .1); c.lineTo(hl * .32, -hh * .35); c.lineTo(hl * .2, hh * .02); c.lineTo(hl * .34, hh * .18); c.lineTo(hl * .02, hh * .15); c.closePath(); c.fill(); c.lineWidth = lw * .6; c.stroke();
        // fierce eye with a slit pupil and a heavy brow ridge
        c.fillStyle = o.eye || '#FFC21A'; c.beginPath(); c.ellipse(-hl * .42, -hh * .42, hl * .12, hh * .16, -.25, 0, TAU); c.fill(); c.lineWidth = lw * .8; c.strokeStyle = ink; c.stroke();
        c.fillStyle = '#E8301A'; c.beginPath(); c.ellipse(-hl * .44, -hh * .42, hl * .07, hh * .12, -.25, 0, TAU); c.fill();
        c.fillStyle = INK; c.beginPath(); c.ellipse(-hl * .45, -hh * .42, hl * .022, hh * .11, -.25, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(-hl * .48, -hh * .5, hl * .025, 0, TAU); c.fill();
        c.strokeStyle = ink; c.lineWidth = hh * .14; c.beginPath(); c.moveTo(-hl * .62, -hh * .52); c.quadraticCurveTo(-hl * .4, -hh * .75, -hl * .18, -hh * .7); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.ellipse(-hl * .95, -hh * .3, hl * .04, hh * .05, .5, 0, TAU); c.fill();
        // long whiskers
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-hl * .92, -hh * .12); c.bezierCurveTo(-hl * 1.35, -hh * (.3 + .7 * s), -hl * 1.6, hh * (.5 + .5 * Math.sin(t * 3 + s)), -hl * 2.1, hh * (.1 + .7 * s) + Math.sin(t * 4 + s) * hh * .3);
          c.strokeStyle = ink; c.lineWidth = U * .009; c.stroke(); c.strokeStyle = acc; c.lineWidth = U * .005; c.stroke(); }
      }
      c.restore(); }
    c.restore();
  }

  // ---------------- flags: draw(c, x, y, w, h, hide) — hide = 0..1 removes the symbol (the place stays empty) ----------------
  const ASP = { RU: 1.5, US: 1.9, TR: 1.5, CA: 2, LB: 1.5, SA: 1.5, MZ: 1.5, BT: 1.5 };
  const FLAG = {
    RU(c, x, y, w, h, o = {}) {
      c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h / 3 + 1); c.fillStyle = '#0039A6'; c.fillRect(x, y + h / 3, w, h / 3 + 1); c.fillStyle = '#D52B1E'; c.fillRect(x, y + 2 * h / 3, w, h / 3);
      if (o.dragon > 0) { c.save(); c.globalAlpha = o.dragon; c.translate(x + w / 2, y + h * .52); dragon(c, w * .82, { flat: false, col: '#FFFFFF', shade: '#FFD27A', accent: '#FFB020', mane: '#FF8A3D', maneLight: '#FFD27A', ink: '#3A0D0D', t: o.t || 0, wave: .5, jewel: false }); c.restore(); }
    },
    US(c, x, y, w, h, o = {}) {
      for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#B22234'; c.fillRect(x, y + i * h / 13, w, h / 13 + 1); }
      const cw = w * .4, ch = h * 7 / 13; c.fillStyle = '#3C3B6E'; c.fillRect(x, y, cw, ch);
      const keep = 1 - (o.hide || 0);
      c.fillStyle = '#FFFFFF';
      for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) {
        const n = r * 11 + k; if (hash(n * 3.3) > keep) continue;
        star(c, x + cw * ((r % 2 ? 2 : 1) + 2 * k) / 12, y + ch * (r + 1) / 10, h * .03); c.fill();
      }
    },
    TR(c, x, y, w, h, o = {}) {
      c.fillStyle = '#E30A17'; c.fillRect(x, y, w, h);
      if ((o.hide || 0) < 1) { c.save(); c.globalAlpha = 1 - (o.hide || 0); crescent(c, x + w * .36, y + h / 2, h * .25); star(c, x + w * .53, y + h / 2, h * .125, Math.PI); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    },
    CA(c, x, y, w, h, o = {}) {
      c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.fillStyle = '#D52B1E'; c.fillRect(x, y, w / 4, h); c.fillRect(x + w * .75, y, w / 4, h);
      if ((o.hide || 0) < 1) { c.save(); c.globalAlpha = 1 - (o.hide || 0); maple(c, x + w / 2, y + h * .5, h * .4); c.restore(); }
    },
    LB(c, x, y, w, h, o = {}) {
      c.fillStyle = '#ED1C24'; c.fillRect(x, y, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + h / 4, w, h / 2);
      if ((o.hide || 0) < 1) { c.save(); c.globalAlpha = 1 - (o.hide || 0); cedar(c, x + w / 2, y + h * .72, h * .46); c.restore(); }
    },
    SA(c, x, y, w, h, o = {}) {
      c.fillStyle = '#006C35'; c.fillRect(x, y, w, h);
      shahada(c, x + w / 2, y + h * .4, w * .62, h);

      if ((o.hide || 0) < 1) { c.save(); c.globalAlpha = 1 - (o.hide || 0); c.translate(x + w * .78, y + h * .7); c.scale(-1, 1); sword(c, w * .58, { flat: '#FFFFFF' }); c.restore(); }
    },
    MZ(c, x, y, w, h, o = {}) {
      const s = h / 15;
      c.fillStyle = '#007168'; c.fillRect(x, y, w, 5 * s); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + 5 * s, w, 5 * s); c.fillStyle = '#000000'; c.fillRect(x, y + 5.5 * s, w, 4 * s);
      c.fillStyle = '#FCE100'; c.fillRect(x, y + 10 * s, w, 5 * s); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + 10 * s, w, .5 * s);
      c.fillStyle = '#D21034'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .46, y + h / 2); c.lineTo(x, y + h); c.closePath(); c.fill();
      c.fillStyle = '#FCE100'; star(c, x + w * .16, y + h / 2, h * .2); c.fill();
      c.fillStyle = '#FFFFFF'; c.fillRect(x + w * .1, y + h * .47, w * .12, h * .09);   // book
      if ((o.hide || 0) < 1) { c.save(); c.globalAlpha = 1 - (o.hide || 0); c.translate(x + w * .16, y + h * .52); c.rotate(-.75); ak(c, h * .42, { flat: '#000000' }); c.rotate(1.5); c.fillStyle = '#000'; c.fillRect(-h * .02, -h * .18, h * .04, h * .36); c.restore(); }
    },
    BT(c, x, y, w, h, o = {}) {
      c.fillStyle = '#FFD520'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x, y + h); c.closePath(); c.fill();
      c.fillStyle = '#FF4E12'; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
      if ((o.hide || 0) < 1) { c.save(); c.globalAlpha = 1 - (o.hide || 0); c.translate(x + w * .5, y + h * .52); c.rotate(Math.atan2(h, w) * .9); dragon(c, w * .78, { flat: true, col: '#FFFFFF', t: o.t || 0, wave: .3 }); c.restore(); }
    },
  };
  // the Saudi inscription as flowing calligraphy (a stylisation, not real text): a cursive baseline of loops and swells,
  // tall gently curved upstrokes with hooked tops, diamond dots, and a long sweeping underline that ends in a curl.
  function shahada(c, cx, cy, ww, h) {
    c.save(); c.strokeStyle = '#FFFFFF'; c.fillStyle = '#FFFFFF'; c.lineCap = 'round'; c.lineJoin = 'round';
    const x0 = cx - ww / 2, u = ww / 100, v = h / 100;
    // cursive baseline: joined letters with small loops (drawn right to left like the script)
    c.lineWidth = v * 2.6; c.beginPath(); c.moveTo(x0 + 100 * u, cy);
    const loops = [[92, 0, 1], [84, -1, 0], [76, 0, 1], [66, 1, 0], [58, 0, 1], [48, 0, 0], [40, -1, 1], [30, 0, 0], [22, 1, 1], [12, 0, 0], [3, 0, 1]];
    let px = 100;
    for (const [x, dy, loop] of loops) {
      if (loop) { c.bezierCurveTo(x0 + (px - 3) * u, cy + 5 * v, x0 + (x + 4) * u, cy - 7 * v, x0 + (x + 1) * u, cy - 4 * v); c.bezierCurveTo(x0 + (x - 1) * u, cy - 1 * v, x0 + (x + 2) * u, cy + 3 * v, x0 + x * u, cy + dy * v); }
      else c.bezierCurveTo(x0 + (px - 3) * u, cy + 6 * v, x0 + (x + 3) * u, cy + 6 * v, x0 + x * u, cy + dy * v);
      px = x;
    }
    c.stroke();
    // tall upstrokes (alif / lam), slightly curved, thicker in the middle, hooked at the top
    for (const [x, hgt, hook] of [[95, 17, 1], [87, 21, 0], [80, 15, 1], [70, 23, 0], [62, 18, 1], [52, 24, 0], [44, 16, 0], [34, 22, 1], [25, 19, 0], [16, 23, 1], [7, 17, 0]]) {
      c.lineWidth = v * 2.8; c.beginPath(); c.moveTo(x0 + x * u, cy - 1 * v); c.quadraticCurveTo(x0 + (x + 1.6) * u, cy - hgt * .55 * v, x0 + (x + .4) * u, cy - hgt * v);
      if (hook) c.quadraticCurveTo(x0 + (x - 1.2) * u, cy - (hgt + 2.5) * v, x0 + (x - 2.6) * u, cy - (hgt - 1) * v);
      c.stroke();
    }
    // diamond dots and small accents above / below
    for (const [x, y, s] of [[90, -9, 1], [74, -12, 1], [65, 9, 1], [56, -8, .9], [38, 9, 1], [29, -10, 1], [20, -7, .8], [10, 10, 1], [48, -13, .8]]) {
      const X = x0 + x * u, Y = cy + y * v, r = v * 2.1 * s; c.beginPath(); c.moveTo(X, Y - r); c.lineTo(X + r * .8, Y); c.lineTo(X, Y + r); c.lineTo(X - r * .8, Y); c.closePath(); c.fill(); }
    // the long sweeping underline (kashida) ending in a curl
    c.lineWidth = v * 2.2; c.beginPath(); c.moveTo(x0 + 96 * u, cy + 10 * v); c.bezierCurveTo(x0 + 70 * u, cy + 17 * v, x0 + 30 * u, cy + 16 * v, x0 + 6 * u, cy + 11 * v);
    c.bezierCurveTo(x0 - 2 * u, cy + 9 * v, x0 - 1 * u, cy + 3 * v, x0 + 4 * u, cy + 5 * v); c.stroke();
    c.restore();
  }
  // a header flag: true aspect, rounded, soft shadow, gloss, thin rim
  function badge(c, id, cx, cy, h, o = {}) {
    const w = h * ASP[id], x = cx - w / 2, y = cy - h / 2, rr = h * .08;
    c.save(); c.shadowColor = 'rgba(0,10,40,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 10; c.fillStyle = '#000'; rrect(c, x, y, w, h, rr); c.fill(); c.restore();
    c.save(); rrect(c, x, y, w, h, rr); c.clip(); FLAG[id](c, x, y, w, h, o);
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.16)');
    c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)'; rrect(c, x, y, w, h, rr); c.stroke();
    return { x, y, w, h };
  }
  // where the symbol sits on a header flag (centre + size), for the outline and the launch point
  const SYMBOL = { RU: [.5, .5, .5], US: [.2, .27, .5], TR: [.42, .5, .55], CA: [.5, .5, .45], LB: [.5, .5, .5], SA: [.5, .7, .3], MZ: [.16, .5, .45], BT: [.5, .52, .7] };

  // ---------------- electric outline around a box (k = strength 0..1), col = 'blue' | 'red' ----------------
  function electric(c, cx, cy, rw, rh, k, t, col = 'blue') {
    if (k <= 0) return;
    const C = col === 'blue' ? ['120,220,255', '#E9FBFF'] : ['255,60,40', '#FFE2D6'], f = Math.floor(t * 30);
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rw, rh) * 1.5); g.addColorStop(0, `rgba(${C[0]},${.55 * k})`); g.addColorStop(1, `rgba(${C[0]},0)`);
    c.fillStyle = g; c.fillRect(cx - rw * 2, cy - rh * 2, rw * 4, rh * 4);
    c.lineJoin = 'miter'; c.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
      c.strokeStyle = pass === 2 ? C[1] : `rgba(${C[0]},${.9 * k})`; c.lineWidth = pass === 0 ? 9 : pass === 1 ? 4.5 : 1.8; c.globalAlpha = k;
      for (let arc = 0; arc < 3; arc++) {
        c.beginPath(); const a0 = hash(f * 7 + arc * 13) * TAU, n = 18;
        for (let i = 0; i <= n; i++) {
          const a = a0 + i / n * TAU * .55, j = (hash(f * 31 + i * 5 + arc * 17 + pass * 0) - .5) * .35;
          const x = cx + Math.cos(a) * rw * (1.05 + j), y = cy + Math.sin(a) * rh * (1.05 + j);
          c[i ? 'lineTo' : 'moveTo'](x, y);
        }
        c.stroke();
      }
    }
    c.restore();
  }

  // ---------------- countryball ----------------
  // b = { x, y (contact point), r, id, flagO (options for the flag), sx, sy, rot, look, lid, brow, browK, eye, pupil, mouth, mouthK,
  //       props:[], under:[], fear (0..1 grey gradient from the top), redEye (0..1), glow, shadow (0..1) }
  function ball(c, b) {
    const r = b.r, sx = b.sx || 1, sy = b.sy || 1, look = b.look || [0, 0];
    // idle sway at another rate than the breathing, so a ball is never still at the breathing's turning points
    const rot = (b.rot || 0) + (b.t != null ? .014 * Math.sin(b.t * 2.6 + b.x * .013) + .007 * Math.sin(b.t * 4.3 + 1.7) : 0);
    if (window.FR_LOG) {   // for the "no frozen ball" check: everything that moves the ball on screen (+ t for the animated mouths)
      window.FR_LOG.push({ id: b.id, k: [b.x, b.y - (b.air || 0), r, sx, sy, rot, look[0], look[1], ...(b.jit || [0, 0]), b.lid || 0, b.eye || 1, b.pupil || 0, b.mouth || '', b.mouthK ?? 1,
        /lick|chew|wobble|bite/.test(b.mouth || '') ? b.t : 0, b.tear || 0, b.tearDrop || 0, b.fear || 0, b.pale || 0, b.happy || 0].map(v => typeof v === 'number' ? +v.toFixed(4) : v).join(',') });
    }
    if (b.shadow !== 0) { c.save(); c.globalAlpha = b.shadow ?? 1; const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * .95); g.addColorStop(0, 'rgba(10,10,40,.45)'); g.addColorStop(1, 'rgba(10,10,40,0)'); c.fillStyle = g; c.save(); c.translate(b.x, b.y); c.scale(1, .2); c.translate(-b.x, -b.y); c.beginPath(); c.arc(b.x, b.y, r * .95, 0, TAU); c.fill(); c.restore(); c.restore(); }
    c.save(); c.translate(b.x, b.y - (b.air || 0)); c.rotate(rot); c.scale(sx, sy); c.translate(0, -r);
    if (window.TL) TL.ball(c, { id: b.id, r, face: true, key: [b.x, b.y - (b.air || 0), r, sx, sy, rot, look[0], look[1], ...(b.jit || [0, 0]), b.lid || 0, b.eye || 1, b.mouthK ?? 1,
      /lick|chew|wobble|bite/.test(b.mouth || '') ? b.t : 0, b.tear || 0, b.fear || 0, b.pale || 0].map(v => +(+v || 0).toFixed(4)).join(',') + (b.mouth || ''), mouth: b.mouth || '', eyes: [b.brow || '', (b.eye || 1) > 1.05 ? 'wide' : '', b.fear ? 'fear' : '', b.tear ? 'tear' : ''].join('|') });
    if (window.FR_GEO) {   // safe-zone check: the ball's screen bbox + face points (canvas px; the check divides by the draw scale)
      const m = c.getTransform(), P = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
      const ring = Array.from({ length: 16 }, (_, i) => P(Math.cos(i / 16 * TAU) * r, Math.sin(i / 16 * TAU) * r)), xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
      window.FR_GEO.push({ id: b.id, r: r * Math.hypot(m.a, m.b), c: P(0, 0), bb: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
        face: [P(-.33 * r + look[0] * .16 * r, -.14 * r + look[1] * .12 * r), P(.33 * r + look[0] * .16 * r, -.14 * r + look[1] * .12 * r), P(look[0] * .12 * r, (.52 + (b.mouthY || 0)) * r)] });   // eyes L/R, the mouth's lower edge
    }
    for (const pr of b.under || []) pr(c, r, b);
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const ar = ASP[b.id] || 1.5, fw = 2 * r * Math.max(1, ar * .82);
    FLAG[b.id](c, -fw / 2 + (b.fx || 0) * r, -r, fw, 2 * r, b.flagO || {});
    if (b.pattern) b.pattern(c, r, b);
    const sh = c.createRadialGradient(-.38 * r, -.42 * r, .15 * r, -.1 * r, -.1 * r, 1.22 * r);
    sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(25,10,60,.42)');
    c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
    if (b.fear > 0) {   // fear: a grey-violet gradient pours down from the top (+ vertical streaks)
      const k = b.fear, g = c.createLinearGradient(0, -r, 0, -r + 2 * r * (.25 + .4 * k)); g.addColorStop(0, `rgba(70,60,110,${.9 * k})`); g.addColorStop(1, 'rgba(70,60,110,0)');
      c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
      c.strokeStyle = `rgba(30,20,60,${.5 * k})`; c.lineWidth = .025 * r; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * .18 * r, -r); c.lineTo(i * .18 * r, -r + r * (.35 + .25 * hash(i)) * k); c.stroke(); }
    }
    if (b.pale > 0) { c.fillStyle = `rgba(235,240,250,${.55 * b.pale})`; c.fillRect(-r, -r, 2 * r, 2 * r); }
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-.46 * r, -.6 * r, .17 * r, .075 * r, -.65, 0, TAU); c.fill();
    c.restore();
    c.lineWidth = .05 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    for (const pr of b.mid || []) pr(c, r, b);
    eyes(c, r, b, look);
    for (const pr of b.props || []) pr(c, r, b);
    if (b.mouth) mouth(c, r, b.mouth, b, b.t || 0);
    for (const pr of b.over || []) pr(c, r, b);
    c.restore();
  }
  function eyes(c, r, b, look) {
    const es = b.eye || 1, lid = cl(b.lid || 0), happy = b.happy || 0;
    for (const s of [-1, 1]) {
      const ex = s * .33 * r + look[0] * .16 * r, ey = -.14 * r + look[1] * .12 * r, rx = .17 * r * es * (b.eyeW || 1), ry = .23 * r * es;
      if (happy > .5) { c.lineWidth = .06 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - rx, ey + ry * .2); c.quadraticCurveTo(ex, ey - ry * .8, ex + rx, ey + ry * .2); c.stroke(); continue; }
      if (lid > .96) { c.lineWidth = .05 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - rx, ey + ry * .1); c.quadraticCurveTo(ex, ey + ry * .45, ex + rx, ey + ry * .1); c.stroke(); continue; }
      const top = ey - ry + lid * 2 * ry;
      c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.save(); c.clip();
      c.fillStyle = b.redEye > .5 ? '#FFF1C9' : '#FDFBF6'; c.fillRect(ex - rx, top, 2 * rx, 2 * ry + 2);
      if (b.veins) { c.strokeStyle = 'rgba(220,30,30,.8)'; c.lineWidth = .012 * r; for (let i = 0; i < 5; i++) { const a = i * 1.3 + s; c.beginPath(); c.moveTo(ex + Math.cos(a) * rx, ey + Math.sin(a) * ry); c.lineTo(ex + Math.cos(a) * rx * .55, ey + Math.sin(a) * ry * .55); c.stroke(); } }
      const pr = (b.pupil ?? .42) * rx, px = ex + look[0] * (rx - pr) * .75 + (b.jit || [0, 0])[0], py = ey + look[1] * (ry - pr) * .65 + (lid > .3 ? lid * ry * .25 : 0) + (b.jit || [0, 0])[1];
      c.fillStyle = b.redEye > .5 ? '#E01212' : INK; c.beginPath(); c.ellipse(px, py, pr, pr * 1.15, 0, 0, TAU); c.fill();
      if (b.redEye > .5) { c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, pr * .3, pr * 1.0, 0, 0, TAU); c.fill(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px - pr * .35, py - pr * .4, pr * .32, 0, TAU); c.fill();
      if (b.tear > 0) { c.fillStyle = `rgba(140,210,255,${.7 * b.tear})`; c.fillRect(ex - rx, ey + ry * (1 - .6 * b.tear), 2 * rx, ry); }
      c.restore();
      c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke();
      if (lid > .02) { c.lineWidth = .055 * r; c.beginPath(); const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((top - ey) / ry, 2))); c.moveTo(ex - hw, top); c.lineTo(ex + hw, top); c.stroke(); }
      c.restore();
      if (b.brow) {
        const by = ey - ry - .09 * r, kind = b.brow, k = b.browK ?? 1, inner = kind === 'angry' ? .1 * r : kind === 'worried' ? -.1 * r : 0, lift = kind === 'up' ? -.08 * r : 0;
        c.lineWidth = .065 * r; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath(); c.moveTo(ex + s * .18 * r, by + lift - inner * k * .3); c.lineTo(ex - s * .14 * r, by + lift + inner * k); c.stroke();
      }
    }
    if (b.tearDrop > 0) { const k = b.tearDrop, x = .33 * r + .1 * r, y = -.14 * r + .2 * r + k * .45 * r; c.fillStyle = 'rgba(120,200,255,.95)'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(x, y - .1 * r); c.quadraticCurveTo(x + .07 * r, y + .02 * r, x, y + .05 * r); c.quadraticCurveTo(x - .07 * r, y + .02 * r, x, y - .1 * r); c.fill(); c.stroke(); }
  }
  // mouths: kinds o | smile | grin | laugh | frown | wobble | smirk | chew | roar | lick | bite
  function mouth(c, r, kind, b, t) {
    const k = b.mouthK ?? 1, y = .38 * r + (b.mouthY || 0) * r, x = (b.look || [0, 0])[0] * .12 * r;
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    const dark = () => { c.fillStyle = '#4A0E1C'; c.fill(); c.stroke(); };
    if (kind === 'o') { c.beginPath(); c.ellipse(0, 0, .11 * r * (.6 + .4 * k), .15 * r * (.5 + .5 * k), 0, 0, TAU); dark(); c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(0, .08 * r * k, .07 * r, .04 * r, 0, 0, TAU); c.fill(); }
    else if (kind === 'smile') { c.beginPath(); c.moveTo(-.2 * r, -.03 * r); c.quadraticCurveTo(0, .14 * r * k, .2 * r, -.03 * r); c.stroke(); }
    else if (kind === 'frown') { c.beginPath(); c.moveTo(-.16 * r, .06 * r); c.quadraticCurveTo(0, -.08 * r * k, .16 * r, .06 * r); c.stroke(); }
    else if (kind === 'wobble') {   // trembling lower lip (offended)
      c.beginPath(); c.moveTo(-.17 * r, .06 * r); for (let i = 1; i <= 8; i++) { const u = -.17 + .34 * i / 8; c.lineTo(u * r, (.02 - .07 * Math.sin(Math.PI * i / 8)) * r * k + Math.sin(t * 60 + i * 2) * .012 * r); } c.stroke();
      c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.09 * r, .1 * r); c.quadraticCurveTo(0, .14 * r + Math.sin(t * 50) * .015 * r, .09 * r, .1 * r); c.stroke();
    }
    else if (kind === 'grin' || kind === 'laugh' || kind === 'roar') {
      const w = (kind === 'roar' ? .34 : .28) * r, h = (kind === 'grin' ? .14 : kind === 'laugh' ? .2 : .3) * r * k;
      c.beginPath(); c.moveTo(-w, -.02 * r); c.quadraticCurveTo(0, .03 * r, w, -.02 * r); c.quadraticCurveTo(w * .8, h, 0, h); c.quadraticCurveTo(-w * .8, h, -w, -.02 * r); c.closePath(); dark();
      c.save(); c.clip();
      if (kind === 'grin') { c.fillStyle = '#FFFFFF'; c.fillRect(-w, -.05 * r, 2 * w, .07 * r); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .012 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * w / 4, -.05 * r); c.lineTo(i * w / 4, .02 * r); c.stroke(); } }
      else { c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(0, h, w * .55, h * .45, 0, 0, TAU); c.fill(); }
      if (kind === 'roar') { c.fillStyle = '#FFFFFF'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * .7, -.01 * r); c.lineTo(s * w * .55, .1 * r); c.lineTo(s * w * .45, -.01 * r); c.fill(); } }
      c.restore(); c.stroke();
    }
    else if (kind === 'smirk') { c.beginPath(); c.moveTo(-.18 * r, .02 * r); c.quadraticCurveTo(.02 * r, .06 * r * k, .2 * r, -.07 * r * k); c.stroke(); }
    else if (kind === 'chew') { const o = .5 + .5 * Math.sin(t * 16); c.beginPath(); c.ellipse(0, 0, .1 * r, .03 * r + .05 * r * o, 0, 0, TAU); dark(); }
    else if (kind === 'lick') { c.beginPath(); c.moveTo(-.2 * r, -.02 * r); c.quadraticCurveTo(0, .12 * r, .2 * r, -.02 * r); c.stroke(); const tx = .12 * r + .04 * r * Math.sin(t * 10); c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(tx, .07 * r, .07 * r, .05 * r, .4, 0, TAU); c.fill(); c.lineWidth = .035 * r; c.stroke(); }
    else if (kind === 'bite') { c.beginPath(); c.ellipse(0, 0, .15 * r, .1 * r * k, 0, 0, TAU); dark(); c.fillStyle = '#fff'; c.fillRect(-.13 * r, -.07 * r * k, .26 * r, .05 * r); c.fillRect(-.13 * r, .03 * r * k, .26 * r, .04 * r); }
    c.restore();
  }
  // a cartoon mitt (hands appear only to hold something); a = rotation, col = glove colour
  function hand(c, x, y, s, a = 0, col = '#FFFFFF', o = {}) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = s * .12; c.strokeStyle = INK; c.fillStyle = col;
    if (o.flag === 'RU') {   // Russia's palms in its flag colours (white / blue / red bands), thick dark outline — never read as eyes
      c.save(); c.rotate(-a); const bands = () => { c.fillStyle = '#FFFFFF'; c.fillRect(-s, -s, 2 * s, s * .72); c.fillStyle = '#0039A6'; c.fillRect(-s, -s * .28, 2 * s, s * .5); c.fillStyle = '#D52B1E'; c.fillRect(-s, s * .22, 2 * s, s); }; c.rotate(a);
      c.beginPath(); c.ellipse(-s * .42, -s * .22, s * .2, s * .14, -.6, 0, TAU); c.save(); c.clip(); c.rotate(-a); bands(); c.restore(); c.lineWidth = s * .14; c.stroke();
      c.beginPath(); c.ellipse(0, 0, s * .55, s * .48, 0, 0, TAU); c.save(); c.clip(); c.rotate(-a); bands(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-s * .2, -s * .5, s * .25, s * .1, -.4, 0, TAU); c.fill(); c.restore(); c.lineWidth = s * .14; c.stroke();
      c.restore(); c.restore(); return;
    }
    c.beginPath(); c.ellipse(0, 0, s * .55, s * .48, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-s * .42, -s * .22, s * .2, s * .14, -.6, 0, TAU); c.fill(); c.stroke();
    if (o.fist !== false) { c.lineWidth = s * .07; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(s * .2 + i * .02 * s, -s * .2 + i * s * .2); c.lineTo(s * .45, -s * .2 + i * s * .2); c.stroke(); } }
    c.restore();
  }
  // a stretchy rubber arm (tube in the body colour with an ink outline) from p to q, bent by 'bend'
  function arm(c, p, q, w, col = '#FFFFFF', bend = 0) {
    const mx = (p[0] + q[0]) / 2 + bend, my = (p[1] + q[1]) / 2;
    c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 8; c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(mx, my, ...q); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore();
  }
  // horns (devil/dragon) on top of a ball; k = 0..1 growth
  const horns = (k, col = '#FFB020', dark = '#8A3A00') => (c, r) => {
    if (k <= 0) return;
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = INK;
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * .5 * r, -.78 * r); c.scale(s * k, k);
      const g = c.createLinearGradient(0, 0, .3 * r, -.8 * r); g.addColorStop(0, dark); g.addColorStop(1, col);
      c.fillStyle = g; c.beginPath(); c.moveTo(-.2 * r, .1 * r); c.bezierCurveTo(-.05 * r, -.5 * r, .25 * r, -.55 * r, .42 * r, -.95 * r); c.bezierCurveTo(.3 * r, -.45 * r, .2 * r, -.15 * r, .2 * r, .12 * r); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.05 * r, -.1 * r); c.quadraticCurveTo(.08 * r, -.45 * r, .3 * r, -.75 * r); c.stroke();
      c.restore();
    }
    c.restore();
  };
  // bat wings behind the ball; k = 0..1 unfold, flap = angle
  // raised dragon wings (both rise up and out, so the pair stays within ~±1.6 r of the centre): an arm bone to the wrist,
  // four finger bones to the tips, a scalloped membrane between them with a radial gradient, veins, a thick ink outline and
  // (o.glow) an outer glow. k = 0..1 unfold, flap = angle.
  const wings = (k, col = '#FF7A1A', dark = '#A33A00', flap = 0, o = {}) => (c, r) => {
    if (k <= 0) return;
    const span = (o.span || 1.0) * r, bone = o.bone || '#5A1E00';
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * .62 * r, -.2 * r); c.rotate(s * flap); c.scale(s * k, k);
      const Wr = [span * .42, -span * .78], T = [[span * .2, -span * 1.22], [span * .62, -span * 1.12], [span * .95, -span * .78], [span * 1.02, -span * .32]], root = [span * .18, span * .2];
      const mem = new Path2D(); mem.moveTo(0, 0); mem.lineTo(Wr[0] * .6, Wr[1] * .6); mem.lineTo(...T[0]);
      for (let i = 1; i < 4; i++) { const a = T[i - 1], b = T[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ix = mx + (Wr[0] - mx) * .3, iy = my + (Wr[1] - my) * .3; mem.quadraticCurveTo(ix, iy, b[0], b[1]); }
      mem.quadraticCurveTo(span * .62, span * .02, root[0], root[1]); mem.closePath();
      if (o.glow) { c.save(); c.shadowColor = o.glow; c.shadowBlur = r * .35; c.fillStyle = col; c.fill(mem); c.restore(); }
      const g = c.createRadialGradient(Wr[0] * .4, Wr[1] * .4, span * .05, Wr[0] * .4, Wr[1] * .4, span * 1.15); g.addColorStop(0, col); g.addColorStop(.6, mix(col, dark, .45)); g.addColorStop(1, dark);
      c.fillStyle = g; c.fill(mem);
      c.save(); c.clip(mem); c.strokeStyle = 'rgba(255,255,220,.45)'; c.lineWidth = .018 * r;   // membrane veins
      for (let i = 0; i < 4; i++) { const tp = T[i]; for (const f of [.35, .7]) { const ax = Wr[0] + (tp[0] - Wr[0]) * f, ay = Wr[1] + (tp[1] - Wr[1]) * f; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax * .8 + root[0] * .2, ay * .5 + root[1] * .5, ax * .6 + root[0] * .4, ay * .2 + root[1] * .8); c.stroke(); } }
      c.restore();
      c.lineWidth = .055 * r; c.strokeStyle = INK; c.stroke(mem);
      // bones: arm + fingers (ink under, bone colour over), a claw at the wrist
      const bonePath = () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Wr[0] * .3, Wr[1] * .7, Wr[0], Wr[1]); for (const tp of T) { c.moveTo(Wr[0], Wr[1]); c.lineTo(tp[0], tp[1]); } };
      bonePath(); c.strokeStyle = INK; c.lineWidth = .085 * r; c.stroke(); bonePath(); c.strokeStyle = bone; c.lineWidth = .045 * r; c.stroke();
      c.fillStyle = '#FFF2C0'; c.beginPath(); c.moveTo(Wr[0] - .04 * r, Wr[1]); c.quadraticCurveTo(Wr[0] - .02 * r, Wr[1] - .2 * r, Wr[0] - .14 * r, Wr[1] - .24 * r); c.quadraticCurveTo(Wr[0] + .02 * r, Wr[1] - .14 * r, Wr[0] + .05 * r, Wr[1]); c.closePath(); c.fill(); c.lineWidth = .025 * r; c.strokeStyle = INK; c.stroke();
      c.restore();
    }
    c.restore();
  };
  // flames rising around a ball (draw under and over); k = 0..1, t time
  function fire(c, x, y, r, k, t, o = {}) {
    if (k <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y - r, r * .4, x, y - r, r * 2.2); g.addColorStop(0, `rgba(255,140,30,${.45 * k})`); g.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = g; c.fillRect(x - r * 2.5, y - r * 3.4, r * 5, r * 4);
    c.restore();
    c.save();
    const n = o.n || 14;
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, side = u < .5 ? -1 : 1, ang = lerp(-1.25, 1.25, u), bx = x + Math.sin(ang) * r * (o.spread || 1.15), by = y - r + Math.cos(ang) * r * .9 + r * .1;
      const ph = t * (3 + hash(i) * 2) + i, h = r * k * (.55 + .5 * hash(i * 3.1)) * (.75 + .25 * Math.sin(ph * 2.1)), w = r * .2 * (.8 + .4 * hash(i * 5.3));
      const lean = Math.sin(ph) * .25 + side * .15;
      for (const [col, sc] of [['#E8300E', 1], ['#FF8A1A', .72], ['#FFE15A', .42]]) {
        c.fillStyle = col; c.beginPath(); const hh = h * sc, ww = w * sc;
        c.moveTo(bx - ww, by); c.quadraticCurveTo(bx - ww * 1.2, by - hh * .5, bx + lean * hh * .6, by - hh); c.quadraticCurveTo(bx + ww * 1.2, by - hh * .5, bx + ww, by); c.closePath(); c.fill();
      }
    }
    c.restore();
  }
  // floating ember sparks over the dark backdrop
  function embers(c, t, n = 70, o = {}) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const sp = 120 + 260 * hash(i * 1.7), x = (hash(i * 3.1) * 1180 - 50) + Math.sin(t * 1.3 + i) * 30, y = 1980 - ((t * sp + hash(i * 5.9) * 2100) % 2100);
      const s = 2.5 + 5 * hash(i * 7.3), a = .55 + .45 * Math.sin(t * 9 + i * 3);
      c.fillStyle = `rgba(255,${120 + 100 * hash(i)},40,${.35 * a})`; c.beginPath(); c.arc(x, y, s * 2.6, 0, TAU); c.fill();
      c.fillStyle = `rgba(255,230,140,${.9 * a})`; c.beginPath(); c.arc(x, y, s * .8, 0, TAU); c.fill();
    }
    c.restore();
  }
  // backdrops (screen space): sky (day → night by n) and the dark red after the drop
  function sky(c, t, n = 0) {
    const g = c.createLinearGradient(0, 0, 0, 1920);
    const top = mix('#3FA2F2', '#0A1240', n), midc = mix('#8FD3FF', '#1C2470', n), bot = mix('#E6F7FF', '#3A3D8E', n);
    g.addColorStop(0, top); g.addColorStop(.55, midc); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    // sun glow (day) / moon haze (night)
    const sg = c.createRadialGradient(860, 260, 30, 860, 260, 700); sg.addColorStop(0, `rgba(255,250,215,${.55 * (1 - n)})`); sg.addColorStop(1, 'rgba(255,250,215,0)'); c.fillStyle = sg; c.fillRect(0, 0, 1080, 1920);
    // clouds
    for (let i = 0; i < 7; i++) {
      const y = 180 + i * 260 + 60 * hash(i), x = ((hash(i * 2.2) * 1500 + t * (14 + 10 * hash(i))) % 1500) - 210, s = 70 + 60 * hash(i * 4.4);
      if (n >= 1) continue;   // at night the clouds are gone (no milky blobs around the moon and the stars)
      c.fillStyle = `rgba(255,255,255,${.75 * (1 - n) * (i % 2 ? .7 : 1)})`;
      for (const [dx, dy, rr] of [[0, 0, 1], [.9, .15, .8], [-.85, .2, .75], [.35, -.45, .8], [-.4, -.35, .6]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); c.fill(); }
    }
    if (n > 0) for (let i = 0; i < 110; i++) {   // night stars twinkle in
      const x = hash(i * 9.1) * 1080, y = hash(i * 4.7) * 1300, a = n * (.5 + .5 * Math.sin(t * 4 + i * 2.3)), s = 1.5 + 3 * hash(i * 2.9);
      c.fillStyle = `rgba(255,255,230,${a})`; star(c, x, y, s * 1.6, -Math.PI / 2, .45); c.fill();
    }
    // soft floor glow for the balls
    const fg = c.createRadialGradient(540, 1720, 50, 540, 1720, 700); fg.addColorStop(0, `rgba(255,255,255,${.45 * (1 - n)})`); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(0, 1000, 1080, 920);
  }
  function darkRed(c, t) {
    const g = c.createRadialGradient(540, 1250, 80, 540, 1100, 1500); g.addColorStop(0, '#B0122A'); g.addColorStop(.45, '#6E0A1C'); g.addColorStop(1, '#22030A');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const f = c.createRadialGradient(540, 1700, 40, 540, 1700, 650); f.addColorStop(0, 'rgba(255,70,60,.55)'); f.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = f; c.fillRect(0, 1000, 1080, 920);
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`; }
  // the caption under the flag: "(WORD) emoji"
  function caption(c, s, emo, x, y, k, o = {}) {
    if (k <= 0) return;
    const sc = k < 1 ? ease.back(k) : 1;
    c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha = cl(k * 3);
    ART.txt(c, s, -28, 0, { size: o.size || 54, stroke: 12 });
    c.font = `${(o.size || 54) * .95}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';   // alphabetic + offset: Linux 'middle' differs
    c.font = `900 ${o.size || 54}px "Arial Black", Arial, sans-serif`; const w = c.measureText(s).width;
    c.font = `${(o.size || 54) * .95}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`; c.fillText(emo, -28 + w / 2 + 14, 4 + .2758 * (o.size || 54) * .95);
    c.restore();
  }
  return { hash, rrect, star, crescent, maple, cedar, cedarTree, glint, sword, saber, shahada, ak, dragon, FLAG, ASP, SYMBOL, badge, electric, ball, mouth, hand, arm, horns, wings, fire, embers, sky, darkRed, mix, caption, TAU };
})();
