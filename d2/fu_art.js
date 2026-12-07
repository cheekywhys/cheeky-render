// d2/fu_art.js — fusion_1 («Country Fusion», A + B = C): the 21 flags of the video, a countryball with per-eye lids (wink /
// eye patch), outfits and props drawn in the ball's own coordinates (centre 0,0, radius r, y down) and world props (eagle,
// pizza, tanks, missiles, banner, yuan, fireworks…). Builds on FRA (d2/fr_art.js: mouth, hand, arm, dragon, star, embers…)
// and ART (d2/art.js: txt, ease, INK). Frame = 1080×1920 px.
window.FUA = (() => {
  const { ease, cl, seg, lerp, INK } = ART;
  const { hash, rrect, star, crescent, TAU } = FRA;
  const sin = Math.sin, cos = Math.cos;

  // ---------------- flags ----------------
  const V3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + i * w / 3, y, w / 3 + 1, h); });
  const H3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 1); });
  const H2 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 2, w, h / 2 + 1); });
  const hideA = (o, fn, c) => { const k = 1 - (o.hide || 0); if (k <= 0) return; c.save(); c.globalAlpha *= k; fn(); c.restore(); };

  // the Mexican coat of arms, small (flag size): a golden eagle on a nopal cactus devouring a snake, an oak/laurel wreath
  function mxArms(c, cx, cy, s) {
    c.save(); c.translate(cx, cy); c.lineJoin = 'round'; c.lineCap = 'round';
    // wreath
    c.strokeStyle = '#2E7D32'; c.lineWidth = s * .05;
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(0, s * .05, s * .42, Math.PI / 2 + sd * .2, Math.PI / 2 + sd * 1.35, sd < 0); c.stroke();
      c.fillStyle = sd < 0 ? '#3C8D3A' : '#5B9E3A'; for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + sd * (.3 + i * .19); c.beginPath(); c.ellipse(cos(a) * s * .42, s * .05 + sin(a) * s * .42, s * .07, s * .035, a + sd * .9, 0, TAU); c.fill(); } }
    c.fillStyle = '#C62828'; c.fillRect(-s * .12, s * .43, s * .08, s * .05); c.fillStyle = '#2E7D32'; c.fillRect(-s * .04, s * .43, s * .08, s * .05);
    // cactus
    c.fillStyle = '#4E8F2F'; for (const [x, y, w, h, a] of [[0, .28, .11, .16, 0], [-.13, .18, .09, .13, -.4], [.13, .17, .09, .13, .4], [-.02, .1, .08, .1, .1]]) { c.beginPath(); c.ellipse(x * s, y * s, w * s, h * s, a, 0, TAU); c.fill(); }
    c.fillStyle = '#C62828'; for (const [x, y] of [[-.18, .07], [.17, .06], [.02, .02]]) { c.beginPath(); c.arc(x * s, y * s, s * .025, 0, TAU); c.fill(); }
    // eagle (profile to the left), raised wing
    c.fillStyle = '#6D3B12'; c.beginPath(); c.moveTo(-s * .05, s * .05); c.quadraticCurveTo(-s * .22, -s * .02, -s * .17, -s * .2); c.quadraticCurveTo(-s * .05, -s * .28, s * .08, -s * .18); c.quadraticCurveTo(s * .16, -s * .02, s * .08, s * .07); c.closePath(); c.fill();
    c.fillStyle = '#8A4B16'; c.beginPath(); c.moveTo(0, -s * .12); c.quadraticCurveTo(s * .25, -s * .48, s * .32, -s * .3); c.quadraticCurveTo(s * .3, -s * .12, s * .1, -s * .02); c.closePath(); c.fill();
    c.strokeStyle = '#5A2E0C'; c.lineWidth = s * .02; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(s * (.08 + i * .05), -s * (.1 + i * .05)); c.lineTo(s * (.2 + i * .035), -s * (.03 + i * .06)); c.stroke(); }
    c.fillStyle = '#7A4416'; c.beginPath(); c.arc(-s * .17, -s * .24, s * .07, 0, TAU); c.fill();
    c.fillStyle = '#F2B630'; c.beginPath(); c.moveTo(-s * .23, -s * .26); c.lineTo(-s * .3, -s * .21); c.lineTo(-s * .22, -s * .2); c.closePath(); c.fill();
    c.strokeStyle = '#3E8E3E'; c.lineWidth = s * .035; c.beginPath(); c.moveTo(-s * .28, -s * .2); c.bezierCurveTo(-s * .36, -s * .1, -s * .2, -s * .06, -s * .32, s * .02); c.stroke();
    c.restore();
  }
  // Angola: half cog-wheel, machete, star (yellow)
  function aoArms(c, cx, cy, s) {
    c.save(); c.translate(cx, cy); c.fillStyle = '#FFCB00'; c.strokeStyle = '#FFCB00';
    c.lineWidth = s * .09; c.beginPath(); c.arc(0, 0, s * .36, Math.PI * .85, Math.PI * 2.15, false); c.stroke();
    for (let i = 0; i < 9; i++) { const a = Math.PI * .9 + i * Math.PI * 1.2 / 8; c.save(); c.translate(cos(a) * s * .44, sin(a) * s * .44); c.rotate(a); c.fillRect(-s * .05, -s * .05, s * .1, s * .1); c.restore(); }
    c.save(); c.rotate(-.6); c.beginPath(); c.moveTo(-s * .45, s * .04); c.quadraticCurveTo(0, -s * .12, s * .4, -s * .06); c.quadraticCurveTo(s * .1, s * .06, -s * .45, s * .1); c.closePath(); c.fill();
    c.fillRect(s * .38, -s * .1, s * .16, s * .09); c.restore();
    star(c, -s * .05, -s * .05, s * .17); c.fill();
    c.restore();
  }
  // Soviet hammer and sickle (gold) + the star outline above it
  function hammerSickle(c, cx, cy, s, col = '#FFD200') {
    c.save(); c.translate(cx, cy); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
    c.lineWidth = s * .13; c.beginPath(); c.arc(s * .04, -s * .04, s * .4, Math.PI * .75, Math.PI * 2.05); c.stroke();   // sickle blade
    c.lineWidth = s * .1; c.beginPath(); c.moveTo(-s * .26, s * .26); c.lineTo(-s * .42, s * .42); c.stroke();   // sickle handle
    c.save(); c.rotate(-Math.PI / 4); c.fillRect(-s * .05, -s * .4, s * .1, s * .78); c.fillRect(-s * .2, -s * .46, s * .36, s * .14); c.restore();   // hammer
    c.restore();
  }
  function cnStars(c, bx, by, u, o = {}) {   // the Chinese stars: big at (bx, by) radius 3u, small ones at their real offsets, each pointing at the big star
    const fly = o.fly || null;
    c.fillStyle = '#FFDE00';
    if (!(fly && fly[0])) { star(c, bx, by, 3 * u); c.fill(); }
    [[5, -3], [7, -1], [7, 2], [5, 4]].forEach(([dx, dy], i) => { if (fly && fly[i + 1]) return; star(c, bx + dx * u, by + dy * u, u, Math.atan2(-dy, -dx)); c.fill(); });
  }
  const NEW = {
    IE: V3(['#169B62', '#FFFFFF', '#FF883E']),
    IT: V3(['#009246', '#FFFFFF', '#CE2B37']),
    PE: V3(['#D91023', '#FFFFFF', '#D91023']),
    BE: V3(['#1A1A1A', '#FDDA24', '#EF3340']),
    MX(c, x, y, w, h, o = {}) { V3(['#006847', '#FFFFFF', '#CE1126'])(c, x, y, w, h); hideA(o, () => mxArms(c, x + w / 2, y + h * (o.ball ? .4 : .5), h * (o.armsK || (o.ball ? .4 : .62))), c); },
    ID: H2(['#E70011', '#FFFFFF']),
    MC: H2(['#CE1126', '#FFFFFF']),
    PL(c, x, y, w, h, o = {}) { if (o.flip) H2(['#DC143C', '#FFFFFF'])(c, x, y, w, h); else H2(['#FFFFFF', '#DC143C'])(c, x, y, w, h); },
    AT: H3(['#C8102E', '#FFFFFF', '#C8102E']),
    DE: H3(['#141414', '#DD0000', '#FFCE00']),
    LR(c, x, y, w, h) { for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#BF0A30'; c.fillRect(x, y + i * h / 11, w, h / 11 + 1); }
      const s = h * 5 / 11; c.fillStyle = '#002868'; c.fillRect(x, y, s, s); c.fillStyle = '#FFFFFF'; star(c, x + s / 2, y + s / 2, s * .32); c.fill(); },
    GR(c, x, y, w, h) { for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#0D5EAF'; c.fillRect(x, y + i * h / 9, w, h / 9 + 1); }
      const s = h * 5 / 9; c.fillStyle = '#0D5EAF'; c.fillRect(x, y, s, s); c.fillStyle = '#FFFFFF'; c.fillRect(x + s * .4, y, s * .2, s); c.fillRect(x, y + s * .4, s, s * .2); },
    AO(c, x, y, w, h, o = {}) { H2(['#CC092F', '#000000'])(c, x, y, w, h); hideA(o, () => aoArms(c, x + w / 2, y + h / 2, h * .55), c); },
    SU(c, x, y, w, h, o = {}) { c.fillStyle = '#CC0000'; c.fillRect(x, y, w, h);
      const ex = x + (o.ball ? .17 : .17) * w, ey = y + (o.ball ? .29 : .3) * h, s = h * (o.ball ? .19 : .2);
      hammerSickle(c, ex, ey, s); c.strokeStyle = '#FFD200'; c.lineWidth = s * .06; star(c, ex, ey - s * .75, s * .22); c.stroke(); },
    VN(c, x, y, w, h) { c.fillStyle = '#DA251D'; c.fillRect(x, y, w, h); c.fillStyle = '#FFFF00'; star(c, x + w / 2, y + h / 2, h * .3); c.fill(); },
    KG(c, x, y, w, h) { c.fillStyle = '#E8112D'; c.fillRect(x, y, w, h); const cx = x + w / 2, cy = y + h / 2, R = h * .3;
      c.fillStyle = '#FFEF00'; c.beginPath(); for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, rr = i % 2 ? R * .72 : R; c[i ? 'lineTo' : 'moveTo'](cx + cos(a) * rr, cy + sin(a) * rr); } c.closePath(); c.fill();
      c.beginPath(); c.arc(cx, cy, R * .6, 0, TAU); c.fill(); c.strokeStyle = '#E8112D'; c.lineWidth = R * .07;
      c.beginPath(); c.arc(cx, cy, R * .45, 0, TAU); c.stroke();
      c.save(); c.beginPath(); c.arc(cx, cy, R * .45, 0, TAU); c.clip();   // the tunduk: three crossing arcs each way
      for (const sd of [-1, 1]) for (const dx of [-.22, 0, .22]) { c.beginPath(); c.arc(cx + sd * R * 1.1 + dx * R, cy, R * 1.1, 0, TAU); c.stroke(); } c.restore(); },
    CN(c, x, y, w, h, o = {}) { c.fillStyle = '#EE1C25'; c.fillRect(x, y, w, h);
      if (o.ball) cnStars(c, x + w * .19, y + h * .24, h * .03, o); else cnStars(c, x + w / 6, y + h / 4, h / 20, o); },
  };
  const FLAG = Object.assign({}, FRA.FLAG, NEW);
  const ASP = Object.assign({}, FRA.ASP, { IE: 2, IT: 1.5, PE: 1.5, BE: 1.15, MX: 1.75, ID: 1.5, MC: 1.25, PL: 1.6, AT: 1.5, DE: 5 / 3, LR: 1.9, GR: 1.5, AO: 1.5, SU: 2, VN: 1.5, KG: 5 / 3, CN: 1.5 });
  // flag width on a ball (× 2r): vertical tricolours show their three equal bands; emblem flags are framed so the emblem is on the ball
  const BALLW = { IE: 1, IT: 1, PE: 1, BE: 1, MX: 1, SU: 1, CN: 1, AO: 1, VN: 1, KG: 1 };
  const NAME = { IE: 'IRELAND', MX: 'MEXICO', IT: 'ITALY', PE: 'PERU', LB: 'LEBANON', CA: 'CANADA', ID: 'INDONESIA', MC: 'MONACO', PL: 'POLAND',
    LR: 'LIBERIA', GR: 'GREECE', US: 'USA', BE: 'BELGIUM', AT: 'AUSTRIA', DE: 'GERMANY', TR: 'TURKEY', AO: 'ANGOLA', SU: 'USSR', VN: 'VIETNAM', KG: 'KYRGYZSTAN', CN: 'CHINA' };

  // a header flag: true aspect, rounded, soft shadow, gloss, white rim
  function badge(c, id, cx, cy, h, o = {}) {
    const w = h * ASP[id], x = cx - w / 2, y = cy - h / 2, rr = h * .08;
    c.save(); c.shadowColor = 'rgba(0,10,40,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 10; c.fillStyle = '#000'; rrect(c, x, y, w, h, rr); c.fill(); c.restore();
    c.save(); rrect(c, x, y, w, h, rr); c.clip(); FLAG[id](c, x, y, w, h, o);
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.16)');
    c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.92)'; rrect(c, x, y, w, h, rr); c.stroke();
    return { x, y, w, h };
  }

  // ---------------- countryball (FRA.ball + per-eye lids, hidden eye, own flag table) ----------------
  // b = { x, y (contact point), r, id, flagO, sx, sy, rot, air, look, lid, lidL, lidR, hideL, hideR, brow, browK, eye, pupil, mouth, mouthK,
  //       under:[], mid:[], props:[], over:[], fear, pale, glow, shadow, t, happy, jit }
  function ball(c, b) {
    const r = b.r, sx = b.sx || 1, sy = b.sy || 1, look = b.look || [0, 0];
    const rot = (b.rot || 0) + (b.t != null ? .014 * sin(b.t * 2.6 + b.x * .013) + .007 * sin(b.t * 4.3 + 1.7) : 0);
    if (window.FU_LOG) window.FU_LOG.push({ id: b.id, k: [b.x, b.y - (b.air || 0), r, sx, sy, rot, look[0], look[1], ...(b.jit || [0, 0]), b.lid || 0, b.lidL || 0, b.lidR || 0, b.eye || 1, b.mouth || '', b.mouthK ?? 1].map(v => typeof v === 'number' ? +v.toFixed(4) : v).join(',') });
    if (b.shadow !== 0) { c.save(); c.globalAlpha = (b.shadow ?? 1) * cl(1 - (b.air || 0) / (r * 3)); const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * .95); g.addColorStop(0, 'rgba(10,10,40,.45)'); g.addColorStop(1, 'rgba(10,10,40,0)'); c.fillStyle = g; c.translate(b.x, b.y); c.scale(1, .2); c.beginPath(); c.arc(0, 0, r * .95, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.translate(b.x, b.y - (b.air || 0)); c.rotate(rot); c.scale(sx, sy); c.translate(0, -r);
    if (window.FU_GEO) { const m = c.getTransform(), P = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; window.FU_GEO.push({ id: b.id, c: P(0, 0), r: r * Math.hypot(m.a, m.b) }); }
    if (b.glow) { c.save(); c.shadowColor = b.glow; c.shadowBlur = r * .5; c.fillStyle = b.glow; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); }
    for (const pr of b.under || []) pr(c, r, b);
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const fw = 2 * r * (BALLW[b.id] || Math.max(1, ASP[b.id] * .82));
    FLAG[b.id](c, -fw / 2 + (b.fx || 0) * r, -r, fw, 2 * r, Object.assign({ ball: true }, b.flagO || {}));
    if (b.flagRot) { /* handled by caller via pattern */ }
    if (b.pattern) b.pattern(c, r, b);
    const sh = c.createRadialGradient(-.38 * r, -.42 * r, .15 * r, -.1 * r, -.1 * r, 1.22 * r);
    sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(25,10,60,.42)');
    c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
    if (b.rim) { const g = c.createRadialGradient(0, 0, r * .7, 0, 0, r); g.addColorStop(0, 'rgba(255,80,40,0)'); g.addColorStop(1, b.rim); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); }
    if (b.pale > 0) { c.fillStyle = `rgba(235,240,250,${.55 * b.pale})`; c.fillRect(-r, -r, 2 * r, 2 * r); }
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-.46 * r, -.6 * r, .17 * r, .075 * r, -.65, 0, TAU); c.fill();
    for (const pr of b.inside || []) pr(c, r, b);
    c.restore();
    c.lineWidth = .05 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    for (const pr of b.mid || []) pr(c, r, b);
    if (!b.noFace) eyes(c, r, b, look);
    for (const pr of b.props || []) pr(c, r, b);
    if (b.mouth && !b.noFace) mouth(c, r, b.mouth, b, b.t || 0);
    for (const pr of b.over || []) pr(c, r, b);
    c.restore();
  }
  function eyes(c, r, b, look) {
    const es = b.eye || 1, happy = b.happy || 0;
    for (const s of [-1, 1]) {
      if ((s < 0 && b.hideL) || (s > 0 && b.hideR)) continue;
      const lid = cl(s < 0 ? (b.lidL ?? b.lid ?? 0) : (b.lidR ?? b.lid ?? 0));
      const ex = s * .33 * r + look[0] * .16 * r, ey = -.14 * r + look[1] * .12 * r, rx = .17 * r * es * (b.eyeW || 1), ry = .23 * r * es;
      if (happy > .5) { c.lineWidth = .06 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - rx, ey + ry * .2); c.quadraticCurveTo(ex, ey - ry * .8, ex + rx, ey + ry * .2); c.stroke(); continue; }
      if (lid > .96) {   // closed: a thick curved lash line (wink = upward smile curve)
        c.lineWidth = .065 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - rx * 1.1, ey + ry * .05); c.quadraticCurveTo(ex, ey + ry * .55, ex + rx * 1.1, ey + ry * .05); c.stroke();
        c.lineWidth = .04 * r; c.beginPath(); c.moveTo(ex + s * rx * 1.05, ey + ry * .08); c.lineTo(ex + s * rx * 1.35, ey - ry * .12); c.stroke(); continue; }
      const top = ey - ry + lid * 2 * ry;
      c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.save(); c.clip();
      c.fillStyle = '#FDFBF6'; c.fillRect(ex - rx, top, 2 * rx, 2 * ry + 2);
      if (b.veins) { c.strokeStyle = 'rgba(220,30,30,.8)'; c.lineWidth = .012 * r; for (let i = 0; i < 5; i++) { const a = i * 1.3 + s; c.beginPath(); c.moveTo(ex + cos(a) * rx, ey + sin(a) * ry); c.lineTo(ex + cos(a) * rx * .55, ey + sin(a) * ry * .55); c.stroke(); } }
      const pr = (b.pupil ?? .42) * rx, px = ex + look[0] * (rx - pr) * .75 + (b.jit || [0, 0])[0], py = ey + look[1] * (ry - pr) * .65 + (lid > .3 ? lid * ry * .25 : 0) + (b.jit || [0, 0])[1];
      c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, pr, pr * 1.15, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px - pr * .35, py - pr * .4, pr * .32, 0, TAU); c.fill();
      c.restore();
      c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke();
      if (lid > .02) { c.lineWidth = .055 * r; c.beginPath(); const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((top - ey) / ry, 2))); c.moveTo(ex - hw, top); c.lineTo(ex + hw, top); c.stroke(); }
      c.restore();
      if (b.brow) {
        const by = ey - ry - .09 * r, kind = b.brow, k = b.browK ?? 1, inner = kind === 'angry' ? .1 * r : kind === 'worried' ? -.1 * r : 0, lift = kind === 'up' ? -.08 * r : 0;
        c.lineWidth = .065 * r; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath(); c.moveTo(ex + s * .18 * r, by + lift - inner * k * .3); c.lineTo(ex - s * .14 * r, by + lift + inner * k); c.stroke();
      }
    }
  }

  // mouths: FRA kinds + filled cartoon ones (channel rule 06.12: no thin hand-drawn lines): smileF (filled crescent, tongue),
  // smirkF (lopsided, teeth, a dimple on the high side)
  function mouth(c, r, kind, b, t) {
    if (kind !== 'smileF' && kind !== 'smirkF') return FRA.mouth(c, r, kind, b, t);
    const k = b.mouthK ?? 1, x = (b.look || [0, 0])[0] * .12 * r, y = .38 * r + (b.mouthY || 0) * r;
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    const P = new Path2D();
    if (kind === 'smileF') { const w = .2 * r; P.moveTo(-w, -.03 * r); P.quadraticCurveTo(0, .02 * r, w, -.03 * r); P.quadraticCurveTo(w * .75, .17 * r * k, 0, .17 * r * k); P.quadraticCurveTo(-w * .75, .17 * r * k, -w, -.03 * r); }
    else { P.moveTo(-.2 * r, .03 * r); P.quadraticCurveTo(0, .05 * r, .23 * r, -.09 * r * k); P.quadraticCurveTo(.2 * r, .1 * r * k, .02 * r, .13 * r * k); P.quadraticCurveTo(-.14 * r, .12 * r, -.2 * r, .03 * r); }
    P.closePath(); c.fillStyle = '#4A0E1C'; c.fill(P);
    c.save(); c.clip(P); c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(kind === 'smirkF' ? .04 * r : 0, .17 * r * k, .13 * r, .08 * r, 0, 0, TAU); c.fill();
    if (kind === 'smirkF') { c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-.2 * r, .0); c.quadraticCurveTo(0, .06 * r, .24 * r, -.12 * r * k); c.lineTo(.24 * r, -.05 * r * k); c.quadraticCurveTo(0, .1 * r, -.2 * r, .05 * r); c.closePath(); c.fill(); }
    c.restore(); c.stroke(P);
    if (kind === 'smirkF') { c.lineWidth = .035 * r; c.beginPath(); c.arc(.27 * r, -.1 * r * k, .05 * r, -.6, 1.4); c.stroke(); }
    c.restore();
  }
  // a shockwave ring + radial speed lines (the drop), age u
  function shock(c, x, y, u, col = '255,220,150') {
    if (u < 0 || u > .5) return; const k = 1 - u / .5, R = 200 + 1300 * ease.o(u / .5);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},${.8 * k})`; c.lineWidth = 40 * k + 4; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
    c.lineCap = 'round'; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + hash(i) * .2, r0 = 380 + 500 * ease.o(u / .5) + 200 * hash(i * 3), L = 260 * k; c.strokeStyle = `rgba(255,255,255,${.7 * k})`; c.lineWidth = 7 * k + 1; c.beginPath(); c.moveTo(x + cos(a) * r0, y + sin(a) * r0); c.lineTo(x + cos(a) * (r0 + L), y + sin(a) * (r0 + L)); c.stroke(); }
    c.restore();
  }

  // ---------------- small helpers ----------------
  const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const outline = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
  // a white cartoon glove with a short arm stub from (ax, ay) (on the ball's rim) to the hand (hx, hy); kind: 'open' | 'pinch' | 'thumb' | 'palmUp' | 'fist'
  function glove(c, ax, ay, hx, hy, s, a, kind = 'fist', o = {}) {
    c.save(); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = s * .55; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + hx) / 2 + (o.bend || 0), (ay + hy) / 2 + s * .2, hx, hy); c.stroke();
    c.strokeStyle = o.sleeve || '#FFFFFF'; c.lineWidth = s * .38; c.stroke();
    c.translate(hx, hy); c.rotate(a); c.lineWidth = s * .1; c.strokeStyle = INK; c.fillStyle = '#FFFFFF'; c.lineJoin = 'round';
    const shade = () => { c.save(); c.clip(); c.fillStyle = 'rgba(120,130,170,.28)'; c.beginPath(); c.ellipse(s * .2, s * .25, s * .6, s * .45, 0, 0, TAU); c.fill(); c.restore(); };
    if (kind === 'pinch') {   // «ma che vuoi»: a palm bulb, four fingers converging into one tip pointing up, the thumb pressed in front
      c.beginPath(); c.ellipse(0, s * .28, s * .46, s * .4, 0, 0, TAU); c.fill(); shade(); c.stroke();
      for (const [bx, w] of [[-.3, .17], [.3, .17], [-.1, .19], [.1, .19]]) {   // back fingers first, front ones last
        c.beginPath(); c.moveTo(bx * s - w * s, s * .1); c.quadraticCurveTo(bx * s - w * s * .9, -s * .5, -bx * s * .15, -s * 1.02); c.quadraticCurveTo(bx * s + w * s * .9, -s * .5, bx * s + w * s, s * .1); c.closePath(); c.fill(); shade(); c.stroke(); }
      c.beginPath(); c.moveTo(-s * .42, s * .3); c.quadraticCurveTo(-s * .5, -s * .3, -s * .04, -s * .9); c.quadraticCurveTo(-s * .12, -s * .3, -s * .08, s * .25); c.closePath(); c.fill(); shade(); c.stroke();   // thumb
      c.lineWidth = s * .05; c.beginPath(); c.moveTo(-s * .25, s * .45); c.quadraticCurveTo(0, s * .55, s * .25, s * .45); c.stroke();    } else if (kind === 'thumb') {
      c.beginPath(); c.ellipse(0, 0, s * .52, s * .46, 0, 0, TAU); c.fill(); shade(); c.stroke();
      c.beginPath(); c.ellipse(-s * .12, -s * .62, s * .17, s * .34, -.15, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = s * .06; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(s * .1, i * s * .2); c.lineTo(s * .45, i * s * .2); c.stroke(); }
    } else if (kind === 'palmUp') {   // flat palm facing up, holding something on top (a pizza)
      c.beginPath(); c.ellipse(0, 0, s * .7, s * .32, 0, 0, TAU); c.fill(); shade(); c.stroke();
      c.beginPath(); c.ellipse(-s * .55, -s * .12, s * .14, s * .22, -.6, 0, TAU); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.ellipse(0, 0, s * .55, s * .48, 0, 0, TAU); c.fill(); shade(); c.stroke();
      c.beginPath(); c.ellipse(-s * .42, -s * .22, s * .2, s * .14, -.6, 0, TAU); c.fill(); c.stroke();
      if (kind === 'fist') { c.lineWidth = s * .07; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(s * .2, -s * .2 + i * s * .2); c.lineTo(s * .45, -s * .2 + i * s * .2); c.stroke(); } }
    }
    c.restore();
  }

  // ---------------- ITALY ----------------
  // chef's toque: a tall pleated band and a puffy crown of five lobes (wobbles with t)
  const chefHat = (t, k = 1) => (c, r) => {
    if (k <= 0) return;
    c.save(); c.translate(.04 * r, -.8 * r); c.rotate(.07 + .02 * sin(t * 3.1)); c.scale(k, k);
    const L = [[-.46, -.5, .3], [-.2, -.72, .34], [.16, -.74, .34], [.46, -.52, .3], [-.02, -.42, .38], [.0, -.85, .26]];
    const wob = i => 1 + .03 * sin(t * 5 + i * 1.7);
    c.fillStyle = INK; for (const [i, [x, y, rr]] of L.entries()) { c.beginPath(); c.arc(x * r, y * r, (rr * wob(i) + .035) * r, 0, TAU); c.fill(); }
    for (const [i, [x, y, rr]] of L.entries()) { const g = c.createRadialGradient((x - .12) * r, (y - .14) * r, .02 * r, x * r, y * r, rr * r * 1.1); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.7, '#F1F2F8'); g.addColorStop(1, '#C9CCDC'); c.fillStyle = g; c.beginPath(); c.arc(x * r, y * r, rr * wob(i) * r, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(120,125,160,.55)'; c.lineWidth = .025 * r; c.lineCap = 'round';
    for (const [x, y, a] of [[-.3, -.58, -.6], [.0, -.6, .1], [.3, -.6, .7], [-.1, -.85, 0]]) { c.beginPath(); c.arc(x * r, y * r, .16 * r, a - .6, a + .6); c.stroke(); }
    // band (in front of the puff)
    c.beginPath(); c.moveTo(-.56 * r, -.22 * r); c.quadraticCurveTo(0, -.3 * r, .56 * r, -.22 * r); c.lineTo(.6 * r, .1 * r); c.quadraticCurveTo(0, .2 * r, -.6 * r, .1 * r); c.closePath();
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#E9EBF4'], [.35, '#FFFFFF'], [1, '#B9BDD2']]); c.fill(); outline(c, .045 * r);
    c.save(); c.clip(); c.strokeStyle = 'rgba(110,115,150,.5)'; c.lineWidth = .02 * r; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.3 * r); c.lineTo(i * .108 * r, .2 * r); c.stroke(); } c.restore();
    c.restore();
  };
  // a curled handlebar moustache (dark brown, glossy), tips bobbing
  const handlebar = (t, col = '#3B2314') => (c, r) => {
    c.save(); c.translate(0, .25 * r); c.scale(.82, .82); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const bob = .02 * r * sin(t * 6 + s), pts = [[.02, 0], [.18, .04], [.34, .02], [.46, -.05 + bob / r], [.5, -.13 + bob / r], [.45, -.19 + bob / r], [.39, -.15 + bob / r]];
      const P = new Path2D(); pts.forEach(([x, y], i) => i ? P.lineTo(s * x * r, y * r) : P.moveTo(s * x * r, y * r));
      for (const [w, col2] of [[.17, INK], [.11, col]]) { for (let i = 0; i < pts.length - 1; i++) { const k = i / (pts.length - 1), ww = w * r * (1 - k * .75); c.lineWidth = ww; c.strokeStyle = col2; c.beginPath(); c.moveTo(s * pts[i][0] * r, pts[i][1] * r); c.lineTo(s * pts[i + 1][0] * r, pts[i + 1][1] * r); c.stroke(); } }
      c.strokeStyle = 'rgba(255,220,180,.45)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(s * .08 * r, -.02 * r); c.quadraticCurveTo(s * .25 * r, -.03 * r, s * .38 * r, -.07 * r); c.stroke();
    }
    c.restore();
  };
  // pizza Margherita seen from above at an angle: (x, y) = centre, R = radius, flip = 0..1 turn (y squash), o.drip = cheese strands down
  function pizza(c, x, y, R, o = {}) {
    const fy = .5 * (o.squash ?? 1), t = o.t || 0;
    c.save(); c.translate(x, y); c.rotate(o.rot || 0);
    // cheese strands hanging below (behind)
    if (o.drip > 0) { for (let i = 0; i < 5; i++) { const u = -.7 + i * .35, L = R * o.drip * (.4 + .6 * hash(i * 3.7)) * (1 + .15 * sin(t * 7 + i)), sx2 = u * R, sy2 = R * fy * Math.sqrt(1 - u * u) + R * .04;
      c.strokeStyle = INK; c.lineWidth = R * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx2, sy2); c.quadraticCurveTo(sx2 + sin(t * 5 + i) * R * .05, sy2 + L * .6, sx2 + sin(t * 4 + i) * R * .04, sy2 + L); c.stroke();
      c.strokeStyle = '#FFE9A8'; c.lineWidth = R * .045; c.stroke(); c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(sx2 + sin(t * 4 + i) * R * .04, sy2 + L, R * .04, 0, TAU); c.fill(); } }
    // crust side (thickness)
    c.beginPath(); c.ellipse(0, R * .08, R, R * fy, 0, 0, TAU); c.fillStyle = '#B5651D'; c.fill(); outline(c, R * .04);
    c.beginPath(); c.ellipse(0, 0, R, R * fy, 0, 0, TAU); c.fillStyle = grad(c, -R, -R * fy, R, R * fy, [[0, '#F7C46C'], [.5, '#E59A3A'], [1, '#B8661E']]); c.fill(); outline(c, R * .04);
    // sauce
    c.beginPath(); c.ellipse(0, 0, R * .84, R * fy * .82, 0, 0, TAU); c.fillStyle = grad(c, -R, -R, R, R, [[0, '#F04A2A'], [1, '#B81F12']]); c.fill();
    // charred spots on the crust
    c.fillStyle = 'rgba(90,40,10,.6)'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .3; c.beginPath(); c.ellipse(cos(a) * R * .92, sin(a) * R * fy * .92, R * .035, R * .02, a, 0, TAU); c.fill(); }
    // mozzarella blobs
    for (const [u, v, s] of [[-.4, -.25, .2], [.25, -.4, .17], [.45, .15, .2], [-.1, .35, .19], [-.5, .3, .14], [.05, -.05, .16]]) {
      c.beginPath(); for (let k = 0; k <= 10; k++) { const a = k / 10 * TAU, rr = s * R * (1 + .18 * sin(a * 3 + u * 9)); c[k ? 'lineTo' : 'moveTo'](u * R + cos(a) * rr, v * R * fy * 1.6 + sin(a) * rr * fy * 1.6 * .62); } c.closePath();
      c.fillStyle = '#FFF6DC'; c.fill(); c.strokeStyle = 'rgba(200,160,90,.7)'; c.lineWidth = R * .015; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(u * R - s * R * .3, v * R * fy * 1.6 - s * R * .2, s * R * .3, s * R * .12, -.3, 0, TAU); c.fill(); }
    // basil leaves
    for (const [u, v, a] of [[-.15, -.2, .5], [.2, .15, -.7], [-.35, .1, 2.1], [.35, -.15, 1.3]]) {
      c.save(); c.translate(u * R, v * R * fy * 1.6); c.rotate(a); c.beginPath(); c.moveTo(-R * .12, 0); c.quadraticCurveTo(0, -R * .08, R * .12, 0); c.quadraticCurveTo(0, R * .08, -R * .12, 0); c.closePath();
      c.fillStyle = '#2F9A3A'; c.fill(); c.lineWidth = R * .015; c.strokeStyle = '#145C1E'; c.stroke(); c.beginPath(); c.moveTo(-R * .1, 0); c.lineTo(R * .1, 0); c.stroke(); c.restore(); }
    c.restore();
  }
  // the Mexican golden eagle in flight (heading by `dir` = +1 right / -1 left), wings flapping (phase), snake in the beak
  function eagle(c, x, y, s, ph, o = {}) {
    const dir = o.dir || 1, flap = sin(ph);
    c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(o.tilt || -.25); c.lineJoin = 'round'; c.lineCap = 'round';
    const brown = o.col || '#6B3A12', dark = '#3E1F08', gold = '#C8892E', lw = s * .025;
    const wing = (far) => { c.save(); c.translate(-s * .05, -s * .05); c.rotate((far ? -.25 : 0) + flap * .75 - .2); c.scale(1, far ? .8 : 1);
      const P = new Path2D(); P.moveTo(0, 0); P.quadraticCurveTo(-s * .25, -s * .45, -s * .55, -s * .62);
      for (let i = 0; i < 6; i++) { const a = -2.2 + i * .22, L = s * (.82 - i * .04); P.lineTo(cos(a) * L * .95 - s * .1, sin(a) * L * .7 - s * .1); P.lineTo(cos(a + .1) * L * .8 - s * .05, sin(a + .1) * L * .6 - s * .05); }
      P.quadraticCurveTo(-s * .2, s * .05, 0, s * .08); P.closePath();
      c.fillStyle = far ? dark : grad(c, 0, 0, -s * .6, -s * .6, [[0, gold], [.35, brown], [1, dark]]); c.fill(P); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(P);
      if (!far) { c.save(); c.clip(P); c.strokeStyle = 'rgba(30,12,2,.6)'; c.lineWidth = lw * .8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-s * (.15 + i * .08), -s * (.1 + i * .08)); c.lineTo(-s * (.35 + i * .07), -s * (.25 + i * .1)); c.stroke(); } c.restore(); }
      c.restore(); };
    wing(true);
    // tail fan
    c.beginPath(); c.moveTo(-s * .3, s * .05); c.lineTo(-s * .62, -s * .02); c.quadraticCurveTo(-s * .68, s * .12, -s * .62, s * .24); c.lineTo(-s * .3, s * .14); c.closePath(); c.fillStyle = dark; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
    // body
    c.beginPath(); c.ellipse(-s * .05, s * .06, s * .32, s * .15, -.12, 0, TAU); c.fillStyle = grad(c, 0, -s * .1, 0, s * .2, [[0, brown], [1, dark]]); c.fill(); c.stroke();
    // talons
    c.strokeStyle = '#F2B630'; c.lineWidth = s * .035; for (const k of [-.12, .02]) { c.beginPath(); c.moveTo(k * s, s * .17); c.lineTo(k * s - s * .05, s * .28); c.stroke(); }
    // head + golden nape
    c.beginPath(); c.arc(s * .28, -s * .04, s * .12, 0, TAU); c.fillStyle = grad(c, s * .2, -s * .15, s * .35, s * .05, [[0, '#E0A850'], [1, brown]]); c.fill(); c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(s * .38, -s * .08); c.quadraticCurveTo(s * .52, -s * .07, s * .5, s * .03); c.quadraticCurveTo(s * .45, -s * .01, s * .38, s * .02); c.closePath(); c.fillStyle = '#F6C431'; c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(s * .32, -s * .07, s * .035, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(s * .33, -s * .07, s * .02, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.beginPath(); c.moveTo(s * .27, -s * .12); c.lineTo(s * .37, -s * .1); c.stroke();
    // snake dangling from the beak
    if (o.snake !== false) { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([s * (.47 - u * .1) + sin(u * 9 + ph * 1.3) * s * .05, s * (.03 + u * .42)]); }
      for (const [w, col] of [[s * .07, INK], [s * .045, '#4FA33A']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](px, py)); c.stroke(); }
      c.fillStyle = '#E8D55A'; for (let i = 2; i < 12; i += 2) { c.beginPath(); c.arc(P[i][0], P[i][1], s * .012, 0, TAU); c.fill(); } }
    wing(false);
    c.restore();
  }

  // ---------------- USA ----------------
  // aviator sunglasses: gold frame, teardrop lenses with a sunset reflection; drop = 0..1 still falling (offset above the eyes)
  const aviators = (drop = 0, spin = 0) => (c, r) => {
    c.save(); c.translate(0, -drop * 1.3 * r); c.rotate(spin);
    const lens = s => { const P = new Path2D(), ex = s * .33 * r, ey = -.12 * r; P.moveTo(ex - s * .22 * r, ey - .14 * r); P.quadraticCurveTo(ex, ey - .2 * r, ex + s * .24 * r, ey - .14 * r);
      P.quadraticCurveTo(ex + s * .27 * r, ey + .12 * r, ex + s * .05 * r, ey + .2 * r); P.quadraticCurveTo(ex - s * .2 * r, ey + .18 * r, ex - s * .22 * r, ey - .14 * r); P.closePath(); return P; };
    for (const s of [-1, 1]) {
      const P = lens(s); c.fillStyle = grad(c, 0, -.32 * r, 0, .1 * r, [[0, '#1B1F45'], [.45, '#3C2F6E'], [.7, '#D9633A'], [1, '#FFC25A']]); c.fill(P);
      c.save(); c.clip(P); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(s * .2 * r, -.3 * r); c.lineTo(s * .3 * r, -.3 * r); c.lineTo(s * .18 * r, .1 * r); c.lineTo(s * .1 * r, .1 * r); c.closePath(); c.fill(); c.restore();
      c.lineWidth = .06 * r; c.strokeStyle = INK; c.stroke(P); c.lineWidth = .03 * r; c.strokeStyle = '#E8C35A'; c.stroke(P);
      c.strokeStyle = INK; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(s * .55 * r, -.24 * r); c.lineTo(s * .9 * r, -.3 * r); c.stroke(); c.strokeStyle = '#E8C35A'; c.lineWidth = .025 * r; c.stroke();
    }
    for (const [y, w] of [[-.3, .05], [-.24, .04]]) { c.strokeStyle = INK; c.lineWidth = w * r; c.beginPath(); c.moveTo(-.11 * r, y * r); c.quadraticCurveTo(0, (y - .04) * r, .11 * r, y * r); c.stroke(); c.strokeStyle = '#E8C35A'; c.lineWidth = w * .5 * r; c.stroke(); }
    c.restore();
  };
  // a cowboy hat: wide brim curled up at the sides, pinched crown, leather band with a silver star concho
  const cowboyHat = (t, k = 1, lift = 0) => (c, r) => {
    if (k <= 0) return;
    c.save(); c.translate(-.05 * r, -.86 * r - lift * r); c.rotate(-.12 + .03 * sin(t * 2.7)); c.scale(k, k);
    const felt = '#A0612B', dark = '#5E3412', lw = .045 * r;
    // brim (back part)
    c.beginPath(); c.moveTo(-1.02 * r, -.2 * r); c.quadraticCurveTo(-.95 * r, .1 * r, -.5 * r, .1 * r); c.quadraticCurveTo(0, .2 * r, .5 * r, .1 * r); c.quadraticCurveTo(.95 * r, .1 * r, 1.02 * r, -.2 * r);
    c.quadraticCurveTo(.85 * r, -.05 * r, .5 * r, -.08 * r); c.quadraticCurveTo(0, -.12 * r, -.5 * r, -.08 * r); c.quadraticCurveTo(-.85 * r, -.05 * r, -1.02 * r, -.2 * r); c.closePath();
    c.fillStyle = grad(c, 0, -.2 * r, 0, .2 * r, [[0, '#7A4519'], [1, dark]]); c.fill(); outline(c, lw);
    // crown
    c.beginPath(); c.moveTo(-.48 * r, -.05 * r); c.quadraticCurveTo(-.55 * r, -.55 * r, -.32 * r, -.68 * r); c.quadraticCurveTo(-.12 * r, -.58 * r, 0, -.62 * r); c.quadraticCurveTo(.12 * r, -.58 * r, .32 * r, -.68 * r);
    c.quadraticCurveTo(.55 * r, -.55 * r, .48 * r, -.05 * r); c.quadraticCurveTo(0, .02 * r, -.48 * r, -.05 * r); c.closePath();
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#C98446'], [.45, felt], [1, dark]]); c.fill(); outline(c, lw);
    c.strokeStyle = 'rgba(60,30,8,.6)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(0, -.6 * r); c.quadraticCurveTo(.03 * r, -.35 * r, 0, -.2 * r); c.stroke();
    // band + concho
    c.beginPath(); c.moveTo(-.49 * r, -.2 * r); c.quadraticCurveTo(0, -.12 * r, .49 * r, -.2 * r); c.lineTo(.48 * r, -.06 * r); c.quadraticCurveTo(0, .01 * r, -.48 * r, -.06 * r); c.closePath(); c.fillStyle = '#2B1608'; c.fill();
    c.fillStyle = '#E6E9F0'; star(c, -.15 * r, -.11 * r, .085 * r); c.fill(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-.25 * r, -.45 * r, .07 * r, .16 * r, .2, 0, TAU); c.fill();
    c.restore();
  };

  // ---------------- USSR ----------------
  // a fur mass along a path of bumps (cartoon puffs): pts = outline points, bumps scalloped outward
  function furBlob(c, pts, bump, base = '#7A5A3C', light = '#B08A62', o = {}) {
    const P = new Path2D(); const n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      if (!i) P.moveTo(a[0], a[1]); P.quadraticCurveTo(mx + dy / d * bump, my - dx / d * bump, b[0], b[1]); }
    P.closePath();
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    c.fillStyle = grad(c, 0, y0, 0, y1, [[0, light], [1, base]]); c.fill(P); c.lineWidth = o.lw || bump * .35; c.strokeStyle = INK; c.stroke(P);
    return P;
  }
  // ushanka: fur crown + front flap turned up with a red star badge, ear flaps tied up
  const ushanka = (t, star_ = true) => (c, r) => {
    c.save(); c.translate(0, -.78 * r); c.rotate(.05 * sin(t * 2.2) * .5);
    const sway = .03 * r * sin(t * 4);
    for (const s of [-1, 1]) furBlob(c, [[s * .62 * r, -.05 * r], [s * .95 * r, -.1 * r + sway], [s * 1.0 * r, .18 * r + sway], [s * .75 * r, .25 * r]], .07 * r, '#6A4A2E', '#A07A52');   // ear flaps tied up
    // crown (cloth top, grey-green)
    c.beginPath(); c.moveTo(-.62 * r, -.1 * r); c.quadraticCurveTo(-.6 * r, -.62 * r, 0, -.66 * r); c.quadraticCurveTo(.6 * r, -.62 * r, .62 * r, -.1 * r); c.closePath();
    c.fillStyle = grad(c, -.6 * r, -.6 * r, .6 * r, 0, [[0, '#8C8A70'], [1, '#4A4A38']]); c.fill(); outline(c, .045 * r);
    c.strokeStyle = 'rgba(30,30,20,.5)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(0, -.65 * r); c.lineTo(0, -.15 * r); c.stroke();
    // front fur flap
    const pts = []; for (let i = 0; i <= 10; i++) { const u = -1 + 2 * i / 10; pts.push([u * .8 * r, (-.42 + .12 * u * u) * r]); } for (let i = 10; i >= 0; i--) { const u = -1 + 2 * i / 10; pts.push([u * .82 * r, (.1 + .05 * u * u) * r]); }
    furBlob(c, pts, .06 * r, '#6E4E30', '#B8936A');
    c.strokeStyle = 'rgba(60,35,15,.45)'; c.lineWidth = .02 * r; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .12 * r, -.3 * r); c.quadraticCurveTo(i * .12 * r + .03 * r, -.1 * r, i * .125 * r, .02 * r); c.stroke(); }
    if (star_) { c.fillStyle = '#E21B1B'; star(c, 0, -.17 * r, .17 * r); c.fill(); c.lineWidth = .028 * r; c.strokeStyle = '#FFD200'; c.stroke(); c.fillStyle = '#FFD200'; hammerSickle(c, 0, -.17 * r, .07 * r); }
    c.restore();
  };
  // eye patch over the ball's left eye (screen left), strap across the forehead; a scar on the other side of the patch
  const eyePatch = (side = 1) => (c, r) => {
    c.save(); c.lineCap = 'round'; c.scale(-side, 1);   // drawn for the screen-left eye; side = +1 mirrors it onto the screen-right eye
    c.strokeStyle = INK; c.lineWidth = .07 * r; c.beginPath(); c.moveTo(-.98 * r, -.3 * r); c.quadraticCurveTo(-.6 * r, -.34 * r, -.34 * r, -.3 * r); c.moveTo(-.2 * r, -.3 * r); c.quadraticCurveTo(0, -.5 * r, .15 * r, -.7 * r); c.stroke();
    c.strokeStyle = '#2A2A2A'; c.lineWidth = .04 * r; c.stroke();
    c.beginPath(); c.ellipse(-.34 * r, -.12 * r, .23 * r, .2 * r, -.15, 0, TAU); c.fillStyle = grad(c, -.5 * r, -.3 * r, -.2 * r, .1 * r, [[0, '#3A3A3A'], [1, '#0E0E0E']]); c.fill(); outline(c, .045 * r);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-.42 * r, -.2 * r, .07 * r, .035 * r, -.5, 0, TAU); c.fill();
    // scar: from the brow over the patch to the cheek, with stitches
    c.strokeStyle = '#8E2A2A'; c.lineWidth = .045 * r; c.beginPath(); c.moveTo(-.18 * r, -.48 * r); c.quadraticCurveTo(-.08 * r, -.1 * r, -.16 * r, .2 * r); c.stroke();
    c.strokeStyle = '#F09A8A'; c.lineWidth = .022 * r; c.stroke();
    c.strokeStyle = '#6A1A1A'; c.lineWidth = .018 * r; for (const k of [.15, .5, .85]) { const y = lerp(-.48, .2, k) * r, x = (-.18 + .1 * sin(k * 3)) * r + (k > .4 ? .02 : 0) * r; c.beginPath(); c.moveTo(x - .06 * r, y - .02 * r); c.lineTo(x + .06 * r, y + .02 * r); c.stroke(); }
    c.restore();
  };
  // greatcoat: a narrow strip at the bottom of the ball (lapels, gold buttons, a row of medals) — the flag stays ≥70 % visible
  const greatcoat = (t) => (c, r) => {
    c.save(); c.beginPath(); c.arc(0, 0, r * 1.002, 0, TAU); c.clip();
    const top = .58 * r;
    c.beginPath(); c.moveTo(-r, top + .1 * r); c.quadraticCurveTo(-.4 * r, top - .02 * r, 0, top + .16 * r); c.quadraticCurveTo(.4 * r, top - .02 * r, r, top + .1 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath();
    c.fillStyle = grad(c, 0, top, 0, r, [[0, '#7D7A5A'], [1, '#3F3D2A']]); c.fill(); outline(c, .045 * r);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, top + .16 * r); c.lineTo(s * .32 * r, top + .02 * r); c.lineTo(s * .24 * r, top + .3 * r); c.closePath(); c.fillStyle = '#5A5840'; c.fill(); outline(c, .03 * r);
      c.fillStyle = '#C21818'; c.fillRect(s * .3 * r - .05 * r, top + .04 * r, .1 * r, .07 * r); }
    c.fillStyle = '#E8B830'; for (const y of [.3, .42]) { c.beginPath(); c.arc(0, top + y * r, .03 * r, 0, TAU); c.fill(); c.lineWidth = .012 * r; c.strokeStyle = INK; c.stroke(); }
    // medals on the left chest (screen right)
    for (let i = 0; i < 4; i++) { const mx = (.42 + i * .1) * r, my = top + (.08 + .03 * i) * r, sw = sin(t * 5 + i) * .03;
      c.save(); c.translate(mx, my); c.rotate(sw); c.fillStyle = ['#C21818', '#2A62C9', '#F2B630', '#C21818'][i]; c.fillRect(-.035 * r, 0, .07 * r, .06 * r); c.lineWidth = .01 * r; c.strokeStyle = INK; c.strokeRect(-.035 * r, 0, .07 * r, .06 * r);
      c.fillStyle = i % 2 ? '#E6E6E6' : '#F2C230'; star(c, 0, .11 * r, .045 * r); c.fill(); c.stroke(); c.restore(); }
    c.restore();
  };
  // papirosa in the corner of the mouth, glowing tip, smoke curling up (t)
  const papirosa = (t) => (c, r) => {
    c.save(); c.translate(.2 * r, .42 * r); c.rotate(-.35);
    c.fillStyle = '#E9E2CF'; c.fillRect(0, -.035 * r, .22 * r, .07 * r); c.fillStyle = '#FFFFFF'; c.fillRect(.22 * r, -.04 * r, .2 * r, .08 * r);
    c.lineWidth = .02 * r; c.strokeStyle = INK; c.strokeRect(0, -.035 * r, .42 * r, .07 * r);
    const glow = .6 + .4 * sin(t * 7); c.fillStyle = `rgb(255,${Math.round(80 + 90 * glow)},40)`; c.beginPath(); c.arc(.43 * r, 0, .045 * r, 0, TAU); c.fill();
    c.restore();
    c.save(); const tx = .2 * r + cos(-.35) * .45 * r, ty = .42 * r + sin(-.35) * .45 * r;
    for (let i = 0; i < 6; i++) { const ph = ((t * .6 + i / 6) % 1), x = tx + sin(ph * 6 + i) * .1 * r * ph, y = ty - ph * .9 * r, rr = (.04 + ph * .11) * r;
      c.fillStyle = `rgba(225,225,230,${.55 * (1 - ph)})`; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
    c.restore();
  };
  // a T-34-style tank in a 3/4 view (front towards the camera, barrel at us): (x, y) = ground centre, s = size, side = -1 left / +1 right, roll = track phase
  function tank(c, x, y, s, side, roll, o = {}) {
    c.save(); c.translate(x, y); c.scale(side, 1); c.lineJoin = 'round';
    const lw = s * .02, olive = '#5E6B34', dk = '#3C4520', lt = '#8A9A52';
    // shadow
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, s * .02, s * .62, s * .1, 0, 0, TAU); c.fill();
    // far track (top edge visible)
    c.beginPath(); c.moveTo(-s * .55, -s * .18); c.lineTo(s * .25, -s * .3); c.lineTo(s * .35, -s * .22); c.lineTo(-s * .45, -s * .1); c.closePath(); c.fillStyle = '#2A2A22'; c.fill();
    // near track (side towards us-left): a long rounded box, wheels, moving treads
    const T = new Path2D(); T.moveTo(-s * .6, -s * .12); T.lineTo(s * .3, -s * .2); T.quadraticCurveTo(s * .42, -s * .19, s * .42, -s * .08); T.lineTo(s * .42, -s * .02); T.quadraticCurveTo(s * .4, s * .05, s * .3, s * .05); T.lineTo(-s * .6, s * .06); T.quadraticCurveTo(-s * .7, s * .02, -s * .68, -s * .05); T.closePath();
    c.fillStyle = '#2E2E26'; c.fill(T); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(T);
    c.save(); c.clip(T); c.strokeStyle = '#55554A'; c.lineWidth = s * .018; for (let i = -12; i <= 12; i++) { const u = ((i * .08 + roll * .08) % 1.04); const xx = -s * .65 + ((i * .075 * s + roll * s * .3) % (s * 1.1) + s * 1.1) % (s * 1.1); c.beginPath(); c.moveTo(xx, -s * .22); c.lineTo(xx - s * .02, s * .08); c.stroke(); } c.restore();
    for (let i = 0; i < 5; i++) { const wx = -s * .5 + i * s * .19, wy = -s * .04 - i * s * .016; c.beginPath(); c.ellipse(wx, wy, s * .075, s * .07, 0, 0, TAU); c.fillStyle = '#4A5228'; c.fill(); c.stroke();
      c.save(); c.translate(wx, wy); c.rotate(roll * 3); c.strokeStyle = '#2A2A20'; c.lineWidth = s * .012; for (let k = 0; k < 3; k++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * .05, 0); c.stroke(); } c.restore();
      c.fillStyle = '#9AA36A'; c.beginPath(); c.arc(wx, wy, s * .02, 0, TAU); c.fill(); }
    // hull: top face + sloped front face (towards the camera, right side of the picture)
    const top = new Path2D(); top.moveTo(-s * .55, -s * .22); top.lineTo(s * .15, -s * .36); top.lineTo(s * .4, -s * .26); top.lineTo(-s * .3, -s * .12); top.closePath();
    c.fillStyle = grad(c, -s * .5, -s * .3, s * .4, -s * .2, [[0, lt], [1, olive]]); c.fill(top); c.stroke(top);
    const fr = new Path2D(); fr.moveTo(-s * .3, -s * .12); fr.lineTo(s * .4, -s * .26); fr.lineTo(s * .45, -s * .14); fr.lineTo(-s * .25, -s * .03); fr.closePath();
    c.fillStyle = dk; c.fill(fr); c.stroke(fr);
    // turret (dome) with a red star
    c.beginPath(); c.ellipse(-s * .07, -s * .32, s * .2, s * .1, -.2, Math.PI, 0); c.lineTo(s * .12, -s * .3); c.quadraticCurveTo(-s * .07, -s * .2, -s * .26, -s * .26); c.closePath();
    c.fillStyle = grad(c, -s * .25, -s * .45, s * .1, -s * .25, [[0, lt], [1, olive]]); c.fill(); c.stroke();
    c.fillStyle = '#D21E1E'; star(c, -s * .14, -s * .32, s * .045); c.fill(); c.lineWidth = lw * .6; c.stroke(); c.lineWidth = lw;
    // barrel towards the camera: foreshortened, ending in a big round muzzle (lower right)
    const mx = s * .34 + (o.recoil || 0) * -s * .05, my = -s * .2;
    c.beginPath(); c.moveTo(-s * .02, -s * .36); c.lineTo(mx, my - s * .045); c.lineTo(mx, my + s * .045); c.lineTo(-s * .02, -s * .3); c.closePath(); c.fillStyle = olive; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(mx, my, s * .045, s * .06, 0, 0, TAU); c.fillStyle = '#3A4220'; c.fill(); c.stroke(); c.fillStyle = '#0B0B08'; c.beginPath(); c.ellipse(mx + s * .005, my, s * .026, s * .036, 0, 0, TAU); c.fill();
    // hatch + antenna
    c.fillStyle = dk; c.beginPath(); c.ellipse(-s * .14, -s * .4, s * .05, s * .022, -.2, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineWidth = s * .008; c.beginPath(); c.moveTo(-s * .2, -s * .38); c.quadraticCurveTo(-s * .25 + sin(roll * 4) * s * .02, -s * .6, -s * .3 + sin(roll * 4) * s * .05, -s * .78); c.stroke();
    // exhaust dust behind
    if (o.dust > 0) for (let i = 0; i < 6; i++) { const ph = (roll * .7 + i / 6) % 1; c.fillStyle = `rgba(190,170,140,${.45 * (1 - ph) * o.dust})`; c.beginPath(); c.arc(-s * (.65 + ph * .35), -s * (.05 + ph * .25), s * (.06 + ph * .12), 0, TAU); c.fill(); }
    c.restore();
  }
  // a missile rising (nose up): white body, red nose, radiation trefoil on yellow, fins, flame and a smoke trail below
  function missile(c, x, y, s, t, o = {}) {
    c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.lineJoin = 'round';
    // smoke trail
    for (let i = 0; i < 14; i++) { const k = i / 14, yy = s * (.55 + k * 2.4); c.fillStyle = `rgba(230,225,220,${.55 * (1 - k)})`; c.beginPath(); c.arc(sin(i * 1.7 + t * 6) * s * .06 * k * 3, yy, s * (.1 + k * .22), 0, TAU); c.fill(); }
    // flame
    const fl = 1 + .25 * sin(t * 40);
    for (const [col, k] of [['#FF4A12', 1], ['#FF9A1A', .7], ['#FFF2A0', .4]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-s * .09 * k, s * .48); c.quadraticCurveTo(0, s * (.48 + .55 * k * fl), s * .09 * k, s * .48); c.closePath(); c.fill(); }
    // fins
    c.fillStyle = '#B81C1C'; c.strokeStyle = INK; c.lineWidth = s * .02;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * s * .1, s * .2); c.lineTo(sd * s * .24, s * .48); c.lineTo(sd * s * .1, s * .44); c.closePath(); c.fill(); c.stroke(); }
    // body
    c.beginPath(); c.moveTo(-s * .1, s * .46); c.lineTo(-s * .1, -s * .25); c.quadraticCurveTo(-s * .09, -s * .52, 0, -s * .62); c.quadraticCurveTo(s * .09, -s * .52, s * .1, -s * .25); c.lineTo(s * .1, s * .46); c.closePath();
    c.fillStyle = grad(c, -s * .1, 0, s * .1, 0, [[0, '#FFFFFF'], [.6, '#D8DCE4'], [1, '#8C93A3']]); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = grad(c, -s * .1, 0, s * .1, 0, [[0, '#E83030'], [1, '#8E1010']]); c.fillRect(-s * .12, -s * .65, s * .24, s * .3); c.restore(); c.stroke();
    // radiation trefoil
    c.fillStyle = '#FFD21A'; c.beginPath(); c.arc(0, 0, s * .075, 0, TAU); c.fill(); c.lineWidth = s * .012; c.stroke(); c.fillStyle = INK;
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; c.beginPath(); c.moveTo(cos(a - .5) * s * .018, sin(a - .5) * s * .018); c.arc(0, 0, s * .062, a - .5, a + .5); c.lineTo(cos(a + .5) * s * .018, sin(a + .5) * s * .018); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, 0, s * .013, 0, TAU); c.fill();
    c.restore();
  }
  // a waving banner on a pole: unfurl 0..1, the cloth in a travelling wave; draw = function(c, w, h) paints the cloth
  function banner(c, px, py, W, H, unfurl, t, paint) {
    c.save(); c.translate(px, py); c.lineJoin = 'round';
    // pole
    c.fillStyle = grad(c, -10, 0, 10, 0, [[0, '#D9A83A'], [.5, '#FFE7A0'], [1, '#8A5A12']]); c.fillRect(-9, -H * .2, 18, H * 2.6); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-9, -H * .2, 18, H * 2.6);
    c.fillStyle = '#F2C230'; c.beginPath(); c.arc(0, -H * .2 - 12, 18, 0, TAU); c.fill(); c.stroke();
    const w = W * ease.o(cl(unfurl)), N = 24; if (w < 4) { c.restore(); return; }
    const wav = (u) => sin(u * 7 - t * 9) * H * .07 * u + (1 - cl(unfurl)) * u * H * .3;
    const P = new Path2D(); for (let i = 0; i <= N; i++) { const u = i / N; P[i ? 'lineTo' : 'moveTo'](u * w, wav(u)); } for (let i = N; i >= 0; i--) { const u = i / N; P.lineTo(u * w, H + wav(u) * 1.1); } P.closePath();
    c.save(); c.clip(P); paint(c, w, H, wav);
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, d = cos(u * 7 - t * 9); c.fillStyle = d > 0 ? `rgba(255,255,255,${.12 * d})` : `rgba(40,0,0,${-.25 * d})`; c.fillRect(i / N * w, -H, w / N + 1, H * 3); }
    c.restore(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(P);
    c.restore();
  }

  // ---------------- CHINA ----------------
  // a conical straw hat (dǒulì): woven rings and spokes, a dark rim, chin cords
  const douli = (t, k = 1) => (c, r) => {
    if (k <= 0) return;
    c.save(); c.translate(0, -.86 * r); c.rotate(.04 * sin(t * 2.3)); c.scale(k, k);
    const W = 1.2 * r, Hh = .62 * r;
    c.beginPath(); c.moveTo(-W, .08 * r); c.quadraticCurveTo(-W * .5, -Hh * .45, 0, -Hh); c.quadraticCurveTo(W * .5, -Hh * .45, W, .08 * r); c.quadraticCurveTo(0, .22 * r, -W, .08 * r); c.closePath();
    c.fillStyle = grad(c, -W, -Hh, W, .1 * r, [[0, '#F6DC8E'], [.5, '#DDB25A'], [1, '#9C6E26']]); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(120,80,20,.55)'; c.lineWidth = .018 * r;
    for (let i = 1; i < 7; i++) { const k2 = i / 7; c.beginPath(); c.moveTo(-W * k2, .08 * r * k2 - Hh * (1 - k2) + .02 * r); c.quadraticCurveTo(0, -Hh * (1 - k2) + .2 * r * k2, W * k2, .08 * r * k2 - Hh * (1 - k2) + .02 * r); c.stroke(); }
    for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(0, -Hh); c.lineTo(i * W / 8, .14 * r - Math.abs(i) * .008 * r); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(-.05 * r, -Hh); c.quadraticCurveTo(-W * .4, -Hh * .4, -W * .7, 0); c.lineTo(-W * .5, 0); c.quadraticCurveTo(-W * .3, -Hh * .4, -.05 * r, -Hh); c.fill();
    c.restore();
    c.beginPath(); c.moveTo(-W, .08 * r); c.quadraticCurveTo(-W * .5, -Hh * .45, 0, -Hh); c.quadraticCurveTo(W * .5, -Hh * .45, W, .08 * r); c.quadraticCurveTo(0, .22 * r, -W, .08 * r); c.closePath();
    outline(c, .045 * r);
    c.beginPath(); c.moveTo(-W, .08 * r); c.quadraticCurveTo(0, .22 * r, W, .08 * r); c.lineWidth = .05 * r; c.strokeStyle = '#6A4512'; c.stroke();
    c.fillStyle = '#C8102E'; c.beginPath(); c.arc(0, -Hh, .05 * r, 0, TAU); c.fill(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.stroke();
    c.restore();
  };
  // long thin drooping moustache (two strands), swaying
  const longMoustache = (t) => (c, r) => {
    c.save(); c.translate(0, .22 * r); c.lineCap = 'round';
    for (const s of [-1, 1]) { const sw = sin(t * 3 + s) * .05 * r, sw2 = sin(t * 3.4 + s + 1) * .07 * r;
      const path = () => { c.beginPath(); c.moveTo(s * .03 * r, 0); c.quadraticCurveTo(s * .25 * r, -.03 * r, s * .33 * r + sw * .3, .12 * r); c.quadraticCurveTo(s * .38 * r + sw, .4 * r, s * .3 * r + sw2, .62 * r); };
      path(); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(); path(); c.strokeStyle = '#3A2414'; c.lineWidth = .02 * r; c.stroke(); }
    c.restore();
  };
  // a wide silk sleeve (red with gold trim) ending at (hx, hy) with the opening pointing along angle a
  function sleeve(c, ax, ay, hx, hy, w, a) {
    c.save(); c.lineJoin = 'round';
    const nx = -sin(a), ny = cos(a), P = new Path2D();
    P.moveTo(ax - nx * w * .35, ay - ny * w * .35); P.quadraticCurveTo((ax + hx) / 2 - nx * w * .6, (ay + hy) / 2 - ny * w * .6, hx - nx * w, hy - ny * w);
    P.lineTo(hx + nx * w, hy + ny * w); P.quadraticCurveTo((ax + hx) / 2 + nx * w * .5, (ay + hy) / 2 + ny * w * .5, ax + nx * w * .35, ay + ny * w * .35); P.closePath();
    c.fillStyle = grad(c, ax, ay, hx, hy, [[0, '#B5121B'], [1, '#E2263A']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = w * .1; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(255,200,90,.55)'; c.lineWidth = w * .05; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc((ax + hx) / 2, (ay + hy) / 2, w * i * .3, 0, TAU); c.stroke(); } c.restore();
    c.beginPath(); c.ellipse(hx, hy, w * .35, w * 1.02, a, 0, TAU); c.fillStyle = '#4A0A0E'; c.fill(); c.lineWidth = w * .16; c.strokeStyle = '#F2C230'; c.stroke(); c.lineWidth = w * .06; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  // a bundle of 100-yuan notes (3/4 view: top face + thickness), white paper band
  function yuanBundle(c, x, y, s, rot, flipK = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, flipK); c.lineJoin = 'round';
    const w = s, h = s * .48, th = s * .14;
    c.fillStyle = '#E9D9D2'; c.fillRect(-w / 2, h / 2 - 2, w, th); c.strokeStyle = 'rgba(150,60,70,.6)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-w / 2, h / 2 + i * th / 6); c.lineTo(w / 2, h / 2 + i * th / 6); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = s * .03; c.strokeRect(-w / 2, h / 2 - 2, w, th);
    c.fillStyle = grad(c, -w / 2, -h / 2, w / 2, h / 2, [[0, '#F06A74'], [.6, '#D63A4C'], [1, '#A81E30']]); c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = 'rgba(255,230,230,.7)'; c.lineWidth = s * .015; c.strokeRect(-w / 2 + s * .04, -h / 2 + s * .04, w - s * .08, h - s * .08);
    c.fillStyle = 'rgba(120,10,25,.55)'; c.beginPath(); c.ellipse(w * .18, 0, h * .3, h * .36, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFF4E8'; c.font = `900 ${s * .17}px "Arial Black", Arial`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('100', -w * .45, -h * .12);
    c.fillStyle = '#FFFFFF'; c.fillRect(-w * .12, -h / 2 - 1, w * .16, h + th + 1); c.lineWidth = s * .02; c.strokeRect(-w * .12, -h / 2 - 1, w * .16, h + th + 1);
    c.fillStyle = '#C8102E'; c.font = `900 ${s * .14}px "Arial Black", Arial`; c.textAlign = 'center'; c.fillText('¥', -w * .04, h * .07);
    c.restore();
  }
  // a firework: shell launched from (x0, 1960) bursting at (x, y) at time tb; t = now. Colour set by hue.
  function firework(c, x, y, tb, t, hue = 45, n = 26) {
    c.save(); c.globalCompositeOperation = 'lighter';
    if (t < tb) { const k = 1 - (tb - t) / .35; if (k > 0) { const yy = lerp(1960, y, ease.o(k)); c.fillStyle = `hsla(${hue},100%,75%,.9)`; c.beginPath(); c.arc(x, yy, 6, 0, TAU); c.fill(); c.fillStyle = `hsla(${hue},100%,60%,.35)`; c.fillRect(x - 3, yy, 6, 90); } c.restore(); return; }
    const u = t - tb; if (u > 1.1) { c.restore(); return; }
    const R = 260 * ease.o(cl(u / .6)), a = cl(1 - u / 1.1);
    c.fillStyle = `hsla(${hue},100%,70%,${.35 * a * cl(1 - u * 4)})`; c.beginPath(); c.arc(x, y, R * .6, 0, TAU); c.fill();
    for (let i = 0; i < n; i++) { const ang = i / n * TAU + hash(i + hue) * .2, px = x + cos(ang) * R, py = y + sin(ang) * R + u * u * 120;
      c.strokeStyle = `hsla(${hue + (i % 3) * 12},100%,${65 + 20 * (i % 2)}%,${a})`; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px - cos(ang) * 40 * a, py - sin(ang) * 40 * a - 10); c.stroke();
      c.fillStyle = `rgba(255,255,230,${a})`; c.beginPath(); c.arc(px, py, 4.5, 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------------- effects ----------------
  // short blue/gold lightning bolts around a box (k = strength), flickering every 2 frames
  function bolts(c, cx, cy, rw, rh, k, t) {
    if (k <= 0) return;
    const f = Math.floor(t * 30);
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'miter';
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rw, rh) * 1.4); g.addColorStop(0, `rgba(120,200,255,${.35 * k})`); g.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = g; c.fillRect(cx - rw * 2, cy - rh * 2, rw * 4, rh * 4);
    for (let i = 0; i < 9; i++) {
      const a = hash(f * 3.1 + i * 7.7) * TAU, gold = i % 3 === 0, x0 = cx + cos(a) * rw * 1.02, y0 = cy + sin(a) * rh * 1.02, L = (40 + 60 * hash(f + i * 13)) * k;
      const pts = [[x0, y0]]; let px = x0, py = y0; for (let j = 0; j < 4; j++) { px += cos(a) * L / 4 + (hash(f * 7 + i * 5 + j) - .5) * 30; py += sin(a) * L / 4 + (hash(f * 11 + i * 3 + j) - .5) * 30; pts.push([px, py]); }
      for (const [w, col] of [[10, gold ? 'rgba(255,190,40,.55)' : 'rgba(60,150,255,.55)'], [4, gold ? '#FFE27A' : '#9BE3FF'], [1.6, '#FFFFFF']]) { c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = k; c.beginPath(); pts.forEach(([x, y], j) => c[j ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); }
    }
    c.restore();
  }
  // the merge flash: white core + rays + a swirl (k = 0..1 → 1 at the peak), in world coords around (x, y)
  function mergeFlash(c, x, y, k, t, R = 600, warm = false) {
    if (k <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, R * 1.4); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(.35, warm ? `rgba(255,210,140,${.8 * k})` : `rgba(200,235,255,${.8 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x - R * 1.5, y - R * 1.5, R * 3, R * 3);
    c.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 4, L = R * (.6 + .5 * hash(i)); c.strokeStyle = `rgba(255,255,255,${.7 * k})`; c.lineWidth = 14 * k; c.beginPath(); c.moveTo(x + cos(a) * R * .2, y + sin(a) * R * .2); c.lineTo(x + cos(a) * L, y + sin(a) * L); c.stroke(); }
    for (let i = 0; i < 3; i++) { c.strokeStyle = warm ? `rgba(255,200,90,${.8 * k})` : `rgba(140,220,255,${.8 * k})`; c.lineWidth = 12; c.beginPath(); c.arc(x, y, R * (.3 + i * .18), t * 9 + i * 2, t * 9 + i * 2 + 2.2); c.stroke(); }
    c.restore();
  }
  // sparks bursting out of a point (age u in s)
  function sparks(c, x, y, u, n = 40, R = 520, warm = true) {
    if (u < 0 || u > .7) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = hash(i * 1.3) * TAU, sp = R * (.5 + .5 * hash(i * 2.7)), d = sp * ease.o(cl(u / .7)), px = x + cos(a) * d, py = y + sin(a) * d + u * u * 300, L = 30 * (1 - u / .7);
      c.strokeStyle = warm ? `rgba(255,${180 + 60 * hash(i)},80,${1 - u / .7})` : `rgba(200,240,255,${1 - u / .7})`; c.lineWidth = 5; c.beginPath(); c.moveTo(px, py); c.lineTo(px - cos(a) * L, py - sin(a) * L); c.stroke(); }
    c.restore();
  }
  // the light sky: deep blue gradient, sun glow, drifting cloud banks, floating bokeh glints; dark = 0..1 (pre-drop dimming to red)
  function skyBG(c, t, dark = 0) {
    const mix = FRA.mix;
    const g = c.createLinearGradient(0, 0, 0, 1920);
    g.addColorStop(0, mix('#2C8EF0', '#3A0A12', dark * .8)); g.addColorStop(.5, mix('#74C4FF', '#7A1A22', dark)); g.addColorStop(1, mix('#D7F1FF', '#B0303A', dark));
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const sg = c.createRadialGradient(820, 420, 20, 820, 420, 900); sg.addColorStop(0, `rgba(255,248,210,${.6 * (1 - dark)})`); sg.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = sg; c.fillRect(0, 0, 1080, 1920);
    // sun rays (slowly turning)
    c.save(); c.globalAlpha = .12 * (1 - dark); c.translate(820, 420); c.rotate(t * .08); c.fillStyle = '#FFFFFF';
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -90); c.lineTo(1500, 90); c.closePath(); c.fill(); } c.restore();
    // clouds: soft, layered, with a shaded underside; far ones slower and paler
    for (let i = 0; i < 8; i++) {
      const far = i % 2, y = 420 + i * 190 + 50 * hash(i), sp = far ? 10 : 22, x = ((hash(i * 2.2) * 1600 + t * sp) % 1600) - 260, s = (far ? 60 : 85) + 40 * hash(i * 4.4);
      const a = (far ? .45 : .8) * (1 - dark * .85);
      for (const [dx, dy, rr] of [[0, 0, 1], [.95, .15, .8], [-.9, .2, .75], [.4, -.45, .82], [-.42, -.35, .66], [1.6, .3, .55]]) {
        const cg = c.createRadialGradient(x + dx * s, y + dy * s - rr * s * .3, rr * s * .1, x + dx * s, y + dy * s, rr * s);
        cg.addColorStop(0, `rgba(255,255,255,${a})`); cg.addColorStop(.75, `rgba(240,248,255,${a * .9})`); cg.addColorStop(1, `rgba(200,220,245,${a * .0})`);
        c.fillStyle = cg; c.beginPath(); c.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); c.fill(); }
    }
    // bokeh glints
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) { const x = (hash(i * 5.1) * 1180 + t * 15 * (hash(i) - .5)) % 1180 - 50, y = (hash(i * 3.3) * 2000 - t * 30 * (.5 + hash(i * 1.9))) % 2000, yy = y < -40 ? y + 2000 : y, s = 6 + 18 * hash(i * 7.7), a = (.12 + .1 * sin(t * 2 + i)) * (1 - dark);
      c.fillStyle = `rgba(255,255,240,${a})`; c.beginPath(); c.arc(x, yy, s, 0, TAU); c.fill(); }
    c.restore();
    // soft floor glow under the balls
    const fg = c.createRadialGradient(540, 1460, 40, 540, 1460, 640); fg.addColorStop(0, `rgba(255,255,255,${.5 * (1 - dark)})`); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(0, 900, 1080, 1020);
  }
  // the red world after the drop: dark-red gradient, fire glow and flame tongues along the bottom, embers rising
  function fireBG(c, t, k = 1) {
    const g = c.createRadialGradient(540, 1250, 60, 540, 1050, 1500); g.addColorStop(0, '#C0182C'); g.addColorStop(.45, '#720A1C'); g.addColorStop(1, '#1E0208');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    // heat haze bands
    c.save(); c.globalCompositeOperation = 'lighter';
    const f = c.createLinearGradient(0, 1920, 0, 1150); f.addColorStop(0, 'rgba(255,120,30,.75)'); f.addColorStop(.4, 'rgba(255,60,20,.3)'); f.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = f; c.fillRect(0, 1150, 1080, 770);
    // flame tongues
    for (let i = 0; i < 22; i++) { const x = i * 52 - 20 + sin(t * 2 + i) * 10, h = 160 + 140 * hash(i * 3.3) + 60 * sin(t * (5 + hash(i) * 4) + i), w = 46 + 20 * hash(i);
      for (const [col, sc] of [['rgba(232,48,14,.55)', 1], ['rgba(255,138,26,.55)', .7], ['rgba(255,225,90,.5)', .4]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * sc, 1930); c.quadraticCurveTo(x - w * sc * .8, 1930 - h * sc * .6, x + sin(t * 6 + i) * 18, 1930 - h * sc); c.quadraticCurveTo(x + w * sc * .8, 1930 - h * sc * .6, x + w * sc, 1930); c.closePath(); c.fill(); } }
    c.restore();
    FRA.embers(c, t, 90);
    // vignette
    const v = c.createRadialGradient(540, 1000, 500, 540, 1000, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,2,.55)'); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
  }

  return { FLAG, ASP, NAME, BALLW, badge, ball, mouth, shock, glove, chefHat, handlebar, pizza, eagle, aviators, cowboyHat, furBlob, ushanka, eyePatch, greatcoat, papirosa, tank, missile, banner,
    hammerSickle, douli, longMoustache, sleeve, yuanBundle, firework, bolts, mergeFlash, sparks, skyBG, fireBG, cnStars, mxArms, grad };
})();
