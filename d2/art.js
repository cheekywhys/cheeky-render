// d2/art.js — everything painted over the map for distances_2: flags (the same definitions as the map, data/flagdefs.json),
// countryballs (eyes only, no mouth; squash & stretch around the contact point, tilt, blink, lids, brows, pupils that
// follow the action), their props, the header «flag · KM · flag», the white arrow, labels and light effects.
// All sizes are in px of the 1080×1920 frame. A ball is placed by its CONTACT POINT (x, y) on the ground and radius r.
window.ART = (() => {
  const INK = '#1A1428', WHITE = '#F6F3EC';
  let FD = null;
  const init = async () => { FD = await (await fetch('data/flagdefs.json')).json(); };
  const ease = {
    io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    o: x => 1 - Math.pow(1 - x, 3), i: x => x * x * x,
    back: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  };
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- flags ----------
  // draws flag `id` into the rect (x, y, w, h); elements in unit space, emblems with their true shape (size × h)
  function flag(c, id, x, y, w, h) {
    const f = FD[id];
    for (const [el, col] of f.els) {
      c.fillStyle = col; c.beginPath();
      if (el.t === 'poly') el.pts.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](x + u * w, y + v * h));
      else el.pts.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](x + el.u * h * f.a * (w / (h * f.a)) + px * el.r * h, y + el.v * h + py * el.r * h));
      c.closePath(); c.fill();
    }
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // a header flag: true aspect, rounded, with a soft shadow, gloss and a thin rim
  function badge(c, id, cx, cy, h) {
    const w = h * Math.min(FD[id].a, 1.6), x = cx - w / 2, y = cy - h / 2, rr = h * .12;
    c.save(); c.shadowColor = 'rgba(0,10,40,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = '#000'; rrect(c, x, y, w, h, rr); c.fill(); c.restore();
    c.save(); rrect(c, x, y, w, h, rr); c.clip(); flag(c, id, x, y, w, h);
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.18)');
    c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; rrect(c, x, y, w, h, rr); c.stroke();
  }

  // ---------- text ----------
  function txt(c, s, x, y, o = {}) {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.scale) c.scale(o.scale, o.scale);
    // alphabetic + fixed offset instead of 'middle' (Linux Chrome puts 'middle' 1–2 px higher); 0.2716 = Arial Black, measured on Windows
    const by = .2716 * (o.size || 64);
    c.font = `900 ${o.size || 64}px "Arial Black", Arial, sans-serif`; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    // o.decor (long_race_1 fix4): lettering painted on a world prop (the slot machine), not a caption — not given to the stop-list
    if (window.TL && !o.decor) { const mt = c.measureText(s), pd = (o.stroke || (o.size || 64) * .2) / 2;   // bbox for the stop-list (d2/timeline.js)
      TL.text(c, s, -mt.actualBoundingBoxLeft - pd, by - mt.actualBoundingBoxAscent - pd, mt.actualBoundingBoxRight + pd, by + mt.actualBoundingBoxDescent + pd); }
    if (o.shadow !== false) { c.save(); c.fillStyle = 'rgba(0,10,40,.45)'; c.filter = 'blur(6px)'; c.fillText(s, 4, 8 + by); c.restore(); }
    c.lineWidth = o.stroke || (o.size || 64) * .2; c.strokeStyle = o.ink || INK; c.strokeText(s, 0, by);
    c.fillStyle = o.fill || '#fff'; c.fillText(s, 0, by); c.restore();
  }

  // ---------- header: flag A · number · flag B, red double arrow under the number ----------
  // h = { A, B, num, red (0..1: white → red number), old (the big number falling away after the reveal), fall (0..1) }
  function header(c, h) {
    const Y = 128, X = 540;   // exactly centred (style_test_aruba 05.12: was 470, ~35 px left of the centre at 540)
    if (!h.onlyOld) { badge(c, h.A, X - 320, Y, 118); badge(c, h.B, X + 320, Y, 118); }
    const col = h.red ? '#FF3B3B' : '#FFFFFF';
    if (h.old && h.fall < 1) {   // the old number breaks into two halves that fly OUT to the sides first, then drop (05.12:
      // they never cross the place label under the header — the label is centred, the halves clear it sideways)
      const f = h.fall, side = ease.o(cl(f / .45)), drop = ease.i(f);
      c.font = '900 70px "Arial Black", Arial, sans-serif'; const os = Math.min(70, 70 * 400 / c.measureText(h.old).width);
      for (const dx of [-1, 1]) {
        c.save(); c.globalAlpha = 1 - cl((f - .6) / .4);
        c.translate(X + dx * 340 * side, Y - 12 + drop * 560); c.rotate(dx * (.15 * side + .6 * drop));
        c.beginPath(); if (dx < 0) c.rect(-400, -100, 400, 200); else c.rect(0, -100, 400, 200); c.clip();
        txt(c, h.old, 0, 0, { size: os });
        c.restore();
      }
    }
    if (h.onlyOld) return;   // (measurement: the falling halves alone)
    const s = h.pop ? 1 + .35 * Math.sin(Math.PI * cl(h.pop)) * (1 - cl(h.pop)) * 2 : 1;
    if (h.num) {   // the number fits between the two flags (≤ 400 px wide)
      let size = h.red ? 86 : 70; c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; const wv = c.measureText(h.num).width; if (wv > 400) size *= 400 / wv;
      txt(c, h.num, X, Y - 12, { size, fill: col, scale: s, stroke: size * .2, ink: h.red ? '#4A0A10' : INK });
    }
    // red double arrow
    c.save(); c.translate(X, Y + 56); c.fillStyle = '#E22A2A'; c.strokeStyle = '#5A0B12'; c.lineWidth = 4;
    c.beginPath(); const L = 92, T = 9, Hh = 22, Hl = 30;
    c.moveTo(-L, 0); c.lineTo(-L + Hl, -Hh); c.lineTo(-L + Hl, -T); c.lineTo(L - Hl, -T); c.lineTo(L - Hl, -Hh); c.lineTo(L, 0); c.lineTo(L - Hl, Hh); c.lineTo(L - Hl, T); c.lineTo(-L + Hl, T); c.lineTo(-L + Hl, Hh); c.closePath();
    c.stroke(); c.fill(); c.restore();
  }
  function place(c, s, x = 540, y = 268) { txt(c, s, x, y, { size: 46, stroke: 11 }); }

  // ---------- the white arrow A→B (double-headed), drawn on progressively (prog 0..1), with a drop shadow ----------
  function arrow(c, p, q, prog, o = {}) {
    if (prog <= 0) return;
    const w = o.w || 13, dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, hl = w * 2.6;
    const e = [p[0] + dx * prog, p[1] + dy * prog];
    const head = (t, s, k) => { const b = [t[0] - s * ux * hl * 1.3, t[1] - s * uy * hl * 1.3]; c.beginPath(); c.moveTo(t[0] + s * ux * k, t[1] + s * uy * k); c.lineTo(b[0] - uy * w * 1.7 - s * ux * k * .5, b[1] + ux * w * 1.7 - s * uy * k * .5); c.lineTo(b[0] + uy * w * 1.7 - s * ux * k * .5, b[1] - ux * w * 1.7 - s * uy * k * .5); c.closePath(); c.fill(); };
    const pass = (col, ww, k, off) => {
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = ww; c.lineCap = 'round';
      c.beginPath(); c.moveTo(p[0] + ux * hl + off, p[1] + uy * hl + off * 1.6); c.lineTo(e[0] - ux * hl * cl(prog * 4) + off, e[1] - uy * hl * cl(prog * 4) + off * 1.6); c.stroke();
      c.save(); c.translate(off, off * 1.6); head(p, -1, k); if (prog > .97) head(q, 1, k); c.restore();
    };
    c.save(); c.filter = 'blur(5px)'; pass('rgba(0,15,50,.45)', w + 8, 4, 6); c.restore();
    pass(INK, w + 7, 5, 0); pass('#FFFFFF', w, 0, 0);
    if (o.label && o.labelK > 0) {
      const la = o.labelAt ?? .5, m = [p[0] + (q[0] - p[0]) * la, p[1] + (q[1] - p[1]) * la], ang = Math.atan2(dy, dx), a2 = Math.abs(ang) > Math.PI / 2 ? ang + Math.PI : ang;
      const k = o.labelK, sc = k < 1 ? ease.back(k) : 1;
      const off = 52 * (o.labelSide || 1); txt(c, o.label, m[0] + Math.sin(a2) * off, m[1] - Math.cos(a2) * off, { size: o.labelSize || 58, rot: a2, scale: sc });
    }
  }

  // ---------- countryball ----------
  // b = { x, y, r, id, sx, sy, rot, air, look:[-1..1, -1..1], lid (0 open..1 shut), brow ('angry'|'worried'|'up'|null),
  //       browK, eye (scale), pupil (size), props:[...], under:[...] }
  function ball(c, b) {
    const r = b.r, sx = b.sx || 1, sy = b.sy || 1, air = b.air || 0, look = b.look || [0, 0];
    // shadow on the map (shrinks and fades while the ball is in the air)
    const sk = 1 / (1 + air / (2.5 * r));
    c.save(); c.filter = `blur(${Math.round(r * .07)}px)`; c.fillStyle = `rgba(5,15,45,${.42 * sk})`;
    c.beginPath(); c.ellipse(b.x + r * .1, b.y + r * .02, r * .88 * sx * sk, r * .2 * sk, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(b.x, b.y - air); c.rotate(b.rot || 0); c.scale(sx, sy); c.translate(0, -r);
    if (window.TL) TL.ball(c, { id: b.id, r, face: !b.noFace, key: [b.x, b.y, air, r, sx, sy, b.rot || 0, ...look, b.lid || 0].map(v => +(+v || 0).toFixed(4)).join(',') });
    for (const pr of b.under || []) pr(c, r, b);
    // body: flag clipped to the circle
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
    flag(c, b.id, -r * (b.fw || 1), -r, 2 * r * (b.fw || 1), 2 * r);
    const sh = c.createRadialGradient(-.38 * r, -.42 * r, .15 * r, -.1 * r, -.1 * r, 1.22 * r);
    sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(25,10,60,.45)');
    c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
    const rim = c.createRadialGradient(.35 * r, .55 * r, .1 * r, .35 * r, .55 * r, .9 * r); rim.addColorStop(0, 'rgba(255,240,200,0)'); rim.addColorStop(.85, 'rgba(255,240,200,0)'); rim.addColorStop(1, 'rgba(255,240,200,.25)');
    c.fillStyle = rim; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-.46 * r, -.6 * r, .17 * r, .075 * r, -.65, 0, 7); c.fill();
    c.restore();
    c.lineWidth = .055 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
    // eyes
    const es = b.eye || 1, lid = cl(b.lid || 0);
    for (const s of [-1, 1]) {
      const ex = s * .33 * r + look[0] * .2 * r, ey = -.12 * r + look[1] * .16 * r, rx = .16 * r * es * (b.eyeW || 1), ry = .22 * r * es;
      const top = ey - ry + lid * 2 * ry * (lid > .97 ? 1 : 1);
      c.save();
      if (lid > .96) { c.lineWidth = .05 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - rx, ey + ry * .1); c.quadraticCurveTo(ex, ey + ry * .45, ex + rx, ey + ry * .1); c.stroke(); c.restore(); continue; }
      c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.save(); c.clip();
      c.fillStyle = '#FDFBF6'; c.fillRect(ex - rx, top, 2 * rx, 2 * ry + 2);
      // pupil follows the look direction inside the eye
      const pr = (b.pupil ?? .42) * rx, px = ex + look[0] * (rx - pr) * .75, py = ey + look[1] * (ry - pr) * .65 + (lid > .3 ? lid * ry * .25 : 0);
      c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, pr, pr * 1.15, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px - pr * .35, py - pr * .4, pr * .32, 0, 7); c.fill();
      c.restore();
      c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke();
      if (lid > .02) { c.lineWidth = .055 * r; c.beginPath(); const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow((top - ey) / ry, 2))); c.moveTo(ex - hw, top); c.lineTo(ex + hw, top); c.stroke(); }
      c.restore();
    }
    for (const pr of b.props || []) pr(c, r, b);
    c.restore();
  }
  // simpler, cleaner brows (drawn by props so each character can choose)
  const brows = (kind, k = 1) => (c, r, b) => {
    const look = b.look || [0, 0];
    for (const s of [-1, 1]) {
      const ex = s * .33 * r + look[0] * .2 * r, ey = -.12 * r + look[1] * .16 * r - .22 * r * (b.eye || 1) - .1 * r;
      const inner = kind === 'angry' ? .09 * r : kind === 'worried' ? -.09 * r : 0, lift = kind === 'up' ? -.07 * r : 0;
      c.lineWidth = .06 * r; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath();
      c.moveTo(ex + s * .17 * r, ey + lift - inner * k * .3); c.lineTo(ex - s * .13 * r, ey + lift + inner * k); c.stroke();
    }
  };

  // ---------- props (ball-local: centre (0,0), radius r) ----------
  // sunglasses: on = 0 (pushed up on the forehead) … 1 (on the eyes); dark lenses still let the eye shapes show
  const shades = (on = 1) => (c, r, b) => {
    const y = lerp(-.62 * r, -.1 * r, ease.io(cl(on))), look = b.look || [0, 0];
    c.save(); c.translate(look[0] * .12 * r, y);
    c.lineWidth = .05 * r; c.strokeStyle = INK; c.beginPath(); c.moveTo(-.98 * r, -.06 * r); c.lineTo(-.55 * r, -.05 * r); c.moveTo(.98 * r, -.06 * r); c.lineTo(.55 * r, -.05 * r); c.stroke();
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * .07 * r, -.12 * r); c.lineTo(s * .58 * r, -.14 * r); c.quadraticCurveTo(s * .6 * r, .2 * r, s * .36 * r, .2 * r); c.quadraticCurveTo(s * .1 * r, .2 * r, s * .07 * r, -.12 * r); c.closePath();
      const g = c.createLinearGradient(0, -.14 * r, 0, .2 * r); g.addColorStop(0, 'rgba(20,20,35,.94)'); g.addColorStop(1, 'rgba(55,45,90,.9)');
      c.fillStyle = g; c.fill(); c.lineWidth = .045 * r; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(s * .2 * r - .02 * r, -.06 * r); c.lineTo(s * .3 * r - .08 * r, .08 * r); c.stroke(); c.strokeStyle = INK;
    }
    c.lineWidth = .05 * r; c.beginPath(); c.moveTo(-.08 * r, -.1 * r); c.quadraticCurveTo(0, -.16 * r, .08 * r, -.1 * r); c.stroke();
    c.restore();
  };
  // ushanka (fur hat with ear flaps tied up), sits on the top of the ball
  const ushanka = () => (c, r) => {
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = INK;
    // ear flaps
    for (const s of [-1, 1]) { c.fillStyle = '#6E4B33'; c.beginPath(); c.ellipse(s * .82 * r, -.52 * r, .2 * r, .3 * r, s * .5, 0, 7); c.fill(); c.stroke(); }
    // crown
    const g = c.createLinearGradient(0, -1.3 * r, 0, -.6 * r); g.addColorStop(0, '#9A7556'); g.addColorStop(1, '#6E4B33');
    c.fillStyle = g; c.beginPath(); c.moveTo(-.78 * r, -.68 * r); c.bezierCurveTo(-.8 * r, -1.42 * r, .8 * r, -1.42 * r, .78 * r, -.68 * r); c.closePath(); c.fill(); c.stroke();
    // fur band
    c.fillStyle = '#B89878'; c.beginPath(); c.moveTo(-.9 * r, -.62 * r); c.bezierCurveTo(-.9 * r, -1.02 * r, .9 * r, -1.02 * r, .9 * r, -.62 * r); c.bezierCurveTo(.6 * r, -.5 * r, -.6 * r, -.5 * r, -.9 * r, -.62 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(80,50,30,.5)'; c.lineWidth = .025 * r;
    for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .13 * r, -.62 * r - .05 * r); c.lineTo(i * .13 * r + .03 * r, -.86 * r + Math.abs(i) * .012 * r); c.stroke(); }
    c.restore();
  };
  // binoculars held in front of the face: up = 1 at the eyes (the lenses show the eyes, magnified) … 0 lowered to the chin
  const binoculars = (up = 1) => (c, r, b) => {
    const look = b.look || [0, 0], y = lerp(.45 * r, -.12 * r, ease.io(cl(up))), x0 = look[0] * .2 * r;
    c.save(); c.translate(x0, y); c.lineWidth = .045 * r; c.strokeStyle = INK;
    for (const s of [-1, 1]) {
      c.fillStyle = '#2B2B38'; rrect(c, s * .33 * r - .19 * r, -.24 * r, .38 * r, .44 * r, .08 * r); c.fill(); c.stroke();
      c.fillStyle = '#44445A'; c.fillRect(s * .33 * r - .19 * r, -.04 * r, .38 * r, .06 * r);
      // lens: faces the viewer; when up, a big magnified eye shows in it
      c.fillStyle = up > .5 ? '#FDFBF6' : '#6FA8D8'; c.beginPath(); c.ellipse(s * .33 * r, .2 * r, .17 * r, .1 * r, 0, 0, 7); c.fill(); c.stroke();
      if (up > .5) { c.fillStyle = INK; c.beginPath(); c.arc(s * .33 * r + look[0] * .08 * r, .2 * r, .065 * r, 0, 7); c.fill(); }
      else { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(s * .33 * r - .05 * r, .17 * r, .05 * r, .025 * r, -.4, 0, 7); c.fill(); }
    }
    c.fillStyle = '#2B2B38'; c.fillRect(-.14 * r, -.12 * r, .28 * r, .14 * r); c.strokeRect(-.14 * r, -.12 * r, .28 * r, .14 * r);
    c.restore();
  };
  // a Viking helmet with horns (Norway)
  const horned = () => Object.assign((c, r) => {
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = INK;
    for (const s of [-1, 1]) { c.fillStyle = '#F3E7C9'; c.beginPath(); c.moveTo(s * .6 * r, -.78 * r); c.quadraticCurveTo(s * 1.15 * r, -.95 * r, s * 1.12 * r, -1.45 * r); c.quadraticCurveTo(s * .95 * r, -1.05 * r, s * .5 * r, -.98 * r); c.closePath(); c.fill(); c.stroke(); }
    const g = c.createLinearGradient(0, -1.2 * r, 0, -.6 * r); g.addColorStop(0, '#C9CED8'); g.addColorStop(1, '#7E8596');
    c.fillStyle = g; c.beginPath(); c.moveTo(-.8 * r, -.62 * r); c.bezierCurveTo(-.82 * r, -1.32 * r, .82 * r, -1.32 * r, .8 * r, -.62 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#B08A3E'; c.beginPath(); c.moveTo(-.86 * r, -.6 * r); c.quadraticCurveTo(0, -.78 * r, .86 * r, -.6 * r); c.lineTo(.84 * r, -.5 * r); c.quadraticCurveTo(0, -.68 * r, -.84 * r, -.5 * r); c.closePath(); c.fill(); c.stroke();
    c.fillRect(-.05 * r, -1.2 * r, .1 * r, .6 * r); c.strokeRect(-.05 * r, -1.2 * r, .1 * r, .6 * r);
    c.restore();
  }, { tag: 'horned', args: [] });
  // shorts (Australia): a pair of shorts wrapped round the lower part of the ball
  const shorts = () => Object.assign((c, r) => {
    c.save(); c.beginPath(); c.arc(0, 0, r * 1.01, 0, 7); c.clip();
    c.fillStyle = '#F2A93B'; c.beginPath(); c.moveTo(-r, .42 * r); c.quadraticCurveTo(0, .3 * r, r, .42 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill();
    c.fillStyle = '#2F8F4E'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(i * .3 * r, .7 * r + (i % 2) * .12 * r, .07 * r, .04 * r, i, 0, 7); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.beginPath(); c.moveTo(-r, .42 * r); c.quadraticCurveTo(0, .3 * r, r, .42 * r); c.stroke();
    c.beginPath(); c.moveTo(0, .38 * r); c.lineTo(0, r); c.stroke();
    c.restore();
  }, { tag: 'shorts', args: [] });

  // ---------- signs and the date line (map-space things drawn in screen px) ----------
  function sign(c, x, y, text, o = {}) {   // a board on a stake, (x, y) = where the stake meets the ground
    const s = o.s || 1, w = (text.length * 27 + 44) * s, h = 66 * s, tilt = o.tilt || 0, P = (o.post || 150) * s;
    c.save(); c.translate(x, y); c.rotate(tilt);
    c.save(); c.filter = 'blur(4px)'; c.fillStyle = 'rgba(5,15,45,.4)'; c.beginPath(); c.ellipse(8 * s, 0, 26 * s, 7 * s, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#8A5A33'; c.strokeStyle = INK; c.lineWidth = 4 * s; c.fillRect(-6 * s, -P, 12 * s, P); c.strokeRect(-6 * s, -P, 12 * s, P);
    c.fillStyle = '#F4E2B8'; rrect(c, -w / 2, -P - h, w, h, 10 * s); c.fill(); c.lineWidth = 5 * s; c.stroke();
    c.fillStyle = 'rgba(140,90,40,.25)'; c.fillRect(-w / 2 + 6 * s, -P - h * .35, w - 12 * s, 4 * s);
    c.font = `900 ${40 * s}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = o.col || '#2A1A10';
    c.fillText(text, 0, -P - h / 2 + 2 * s + .2716 * 40 * s);
    c.restore();
  }
  function dashed(c, p, q, o = {}) {
    c.save(); c.setLineDash(o.dash || [26, 18]); c.lineDashOffset = -(o.offset || 0); c.lineCap = 'round';
    c.strokeStyle = 'rgba(10,20,60,.5)'; c.lineWidth = (o.w || 7) + 5; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke();
    c.strokeStyle = o.col || '#FFE36B'; c.lineWidth = o.w || 7; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.restore();
  }
  // motion lines behind a fast ball (direction = where it came from)
  function speedLines(c, x, y, r, dir, k) {
    if (k <= 0) return;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const off = (i - 2.5) * r * .32, L = r * (1.6 + (i % 3) * .5) * k, sx = x + -dir[1] * off + dir[0] * r * .9, sy = y + dir[0] * off + dir[1] * r * .9;
      c.strokeStyle = `rgba(255,255,255,${.75 * k})`; c.lineWidth = r * .07; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + dir[0] * L, sy + dir[1] * L); c.stroke();
    }
    c.restore();
  }
  function puffs(c, x, y, r, k) {   // dust ring at a landing, k = 0..1 life
    if (k <= 0 || k >= 1) return;
    c.save();
    for (let i = 0; i < 7; i++) {
      const e = ease.o(k), px = x + (i - 3) * r * .36 * (.7 + 1.2 * e), py = y - Math.abs(i - 3) * r * .03 - e * r * .28 * (1 - Math.abs(i - 3) / 4);
      const rr = r * (.2 + .08 * ((i * 7) % 3)) * (1 - k * .45);
      c.fillStyle = `rgba(255,255,255,${.8 * (1 - k)})`; c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill();
    }
    c.restore();
  }
  function flash(c, k) { if (k <= 0) return; c.fillStyle = `rgba(255,255,255,${k})`; c.fillRect(0, 0, 1080, 1920); }
  function vignette(c, k = 1) {
    const g = c.createRadialGradient(540, 860, 420, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(3,12,55,${.42 * k})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const l = c.createRadialGradient(300, 380, 50, 300, 380, 900); l.addColorStop(0, 'rgba(255,245,210,.14)'); l.addColorStop(1, 'rgba(255,245,210,0)');
    c.fillStyle = l; c.fillRect(0, 0, 1080, 1920);
  }
  return { init, ease, cl, seg, lerp, flag, badge, txt, header, place, arrow, ball, brows, shades, ushanka, binoculars, horned, shorts, sign, dashed, speedLines, puffs, flash, vignette, INK };
})();
