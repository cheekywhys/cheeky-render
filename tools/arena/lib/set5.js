// tools/arena/lib/set5.js — the 10 countries added for long_squid_probe (13.12): TH CO CL BE HR CZ KZ PK GH AT.
// BASE only (exact flag by the official proportions and colours, name, code, idle face); no outfits — in the Squid video everybody wears the
// tracksuit (lib/squid_wear.js). o.ball = the flag drawn on a ball: an emblem that would sit under the face is moved / scaled so it stays readable.
(() => {
  const { INK } = ART, { TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { starN, H3, V3 } = CLIB.U;
  const bands = (cols, parts) => (c, x, y, w, h) => { const tot = parts.reduce((a, b) => a + b, 0); let a = 0; cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + a / tot * h, w, parts[i] / tot * h + 1); a += parts[i]; }); };
  // Thailand 2:3 — red / white / blue (double) / white / red, 1:1:2:1:1
  const TH = bands(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1]);
  // Colombia 2:3 — yellow 1/2, blue 1/4, red 1/4
  const CO = bands(['#FCD116', '#003893', '#CE1126'], [2, 1, 1]);
  // Chile 2:3 — white over red, the blue square canton (h/2) with a white five-pointed star (diameter = half the canton)
  const CL = (c, x, y, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h / 2 + 1); c.fillStyle = '#D52B1E'; c.fillRect(x, y + h / 2, w, h / 2);
    c.fillStyle = '#0039A6'; c.fillRect(x, y, h / 2, h / 2 + .5); c.fillStyle = '#FFFFFF'; starN(c, x + h / 4, y + h / 4, h / 8, 5, .382); c.fill(); };
  // Belgium 13:15 — black / yellow / red vertical
  const BE = V3(['#000000', '#FDDA24', '#EF3340']);
  // Croatia 1:2 — red / white / blue; the chequy shield (5×5, red first) with the crown of five small shields, centred, over the bands
  function hrArms(c, cx, top, s) {   // s = shield width; the shield 5 wide × 5 tall + the point; the crown above it (height ≈ .34 s)
    const q = s / 5, H = q * 5, P2 = new Path2D();
    P2.moveTo(cx - s / 2, top); P2.lineTo(cx + s / 2, top); P2.lineTo(cx + s / 2, top + H * .62); P2.quadraticCurveTo(cx + s / 2, top + H * 1.02, cx, top + H * 1.12); P2.quadraticCurveTo(cx - s / 2, top + H * 1.02, cx - s / 2, top + H * .62); P2.closePath();
    c.save(); c.clip(P2); c.fillStyle = '#FFFFFF'; c.fillRect(cx - s / 2, top, s, H * 1.2); c.fillStyle = '#FF0000';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) c.fillRect(cx - s / 2 + i * q, top + j * q, q + .3, q + .3);
    c.restore(); c.strokeStyle = '#FF0000'; c.lineWidth = s * .03; c.stroke(P2);
    // crown: five small arched shields (Croatia old, Dubrovnik, Dalmatia, Istria, Slavonia) — blue / dark blue with a golden detail
    const cols = ['#0093DD', '#171796', '#0093DD', '#171796', '#0093DD'];
    for (let k = 0; k < 5; k++) { const u = (k - 2) / 2, bx = cx + u * s * .42, bw = s * .19, bh = s * .3 - Math.abs(u) * s * .05, by = top - bh - s * .01 + Math.abs(u) * s * .05;
      c.fillStyle = cols[k]; c.beginPath(); c.moveTo(bx - bw / 2, by + bh); c.lineTo(bx - bw / 2, by + bh * .3); c.quadraticCurveTo(bx, by - bh * .15, bx + bw / 2, by + bh * .3); c.lineTo(bx + bw / 2, by + bh); c.closePath(); c.fill();
      c.strokeStyle = '#FF0000'; c.lineWidth = s * .015; c.stroke();
      c.fillStyle = '#F7D917'; if (k === 2) { c.beginPath(); c.arc(bx, by + bh * .55, bw * .16, 0, TAU); c.fill(); } else { starN(c, bx, by + bh * .55, bw * .2, k % 2 ? 6 : 5, .45); c.fill(); } }
  }
  const HR = (c, x, y, w, h, o = {}) => { H3(['#FF0000', '#FFFFFF', '#171796'])(c, x, y, w, h);
    if (o.ball) hrArms(c, x + w / 2, y + h * .34, h * .16); else hrArms(c, x + w / 2, y + h * .3, h * .26); };
  // Czech Republic 2:3 — white over red, the blue triangle from the hoist to half the length
  const CZ = (c, x, y, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h / 2 + 1); c.fillStyle = '#D7141A'; c.fillRect(x, y + h / 2, w, h / 2);
    c.fillStyle = '#11457E'; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x - 1, y + h); c.closePath(); c.fill(); };
  // Kazakhstan 1:2 — sky blue, the golden sun with 32 rays, the steppe eagle under it, the national ornament along the hoist
  function kzSun(c, cx, cy, R, col) { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, a1 = a - PI / 40, a2 = a + PI / 40; c.beginPath(); c.moveTo(cx + cos(a1) * R * 1.16, cy + sin(a1) * R * 1.16); c.lineTo(cx + cos(a) * R * 1.72, cy + sin(a) * R * 1.72); c.lineTo(cx + cos(a2) * R * 1.16, cy + sin(a2) * R * 1.16); c.closePath(); c.fill(); } }
  function kzEagle(c, cx, cy, s, col) {   // s = wingspan; wings spread in a shallow arch, the body and the head turned to the hoist
    c.fillStyle = col; c.save(); c.translate(cx, cy);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * s * .18, -s * .12, k * s * .5, -s * .06);
      for (let i = 0; i < 5; i++) { const u = .5 - i * .08; c.lineTo(k * s * (u - .02), s * (.0 + i * .018)); c.lineTo(k * s * (u - .06), -s * (.02 - i * .016)); }
      c.quadraticCurveTo(k * s * .12, s * .06, 0, s * .05); c.closePath(); c.fill(); }
    c.beginPath(); c.ellipse(0, s * .02, s * .05, s * .09, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-s * .03, s * .1); c.lineTo(0, s * .18); c.lineTo(s * .03, s * .1); c.closePath(); c.fill();   // tail
    c.beginPath(); c.arc(-s * .03, -s * .07, s * .035, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-s * .06, -s * .08); c.lineTo(-s * .09, -s * .06); c.lineTo(-s * .055, -s * .055); c.fill();   // head + beak to the hoist
    c.restore(); }
  function kzOrnament(c, x, y, w, h, col) {   // a vertical band of mirrored ram's-horn scrolls
    c.strokeStyle = col; c.lineWidth = w * .16; c.lineCap = 'round'; const n = 4, sh = h / n;
    for (let i = 0; i < n; i++) { const cy = y + sh * (i + .5);
      for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + w / 2, cy + k * sh * .38); c.quadraticCurveTo(x + w * .05, cy + k * sh * .3, x + w * .2, cy + k * sh * .08); c.quadraticCurveTo(x + w * .45, cy - k * sh * .02, x + w * .38, cy + k * sh * .14); c.stroke();
        c.beginPath(); c.moveTo(x + w / 2, cy + k * sh * .38); c.quadraticCurveTo(x + w * .95, cy + k * sh * .3, x + w * .8, cy + k * sh * .08); c.quadraticCurveTo(x + w * .55, cy - k * sh * .02, x + w * .62, cy + k * sh * .14); c.stroke(); } } }
  const KZ = (c, x, y, w, h, o = {}) => { const G = '#FEC50C'; c.fillStyle = '#00AFCA'; c.fillRect(x, y, w, h);
    kzOrnament(c, x + w * .025, y + h * .02, w * .07, h * .96, G);
    if (o.ball) { kzSun(c, x + w * .52, y + h * .24, h * .1, G); kzEagle(c, x + w * .52, y + h * .52, h * .62, G); }
    else { kzSun(c, x + w * .52, y + h * .38, h * .13, G); kzEagle(c, x + w * .52, y + h * .68, h * .66, G); } };
  // Pakistan 2:3 — the white vertical band (1/4) at the hoist, dark green with the white crescent and five-pointed star
  const PK = (c, x, y, w, h, o = {}) => { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w / 4 + 1, h); c.fillStyle = '#01411C'; c.fillRect(x + w / 4, y, w * .75, h);
    const gx = x + w * .625, gy = y + h / 2, R = h * .3, cx = o.ball ? x + w * .7 : gx, cy = o.ball ? y + h * .3 : gy, k = o.ball ? .6 : 1, a = -PI / 4;
    c.save(); c.translate(cx, cy); c.scale(k, k); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    c.fillStyle = '#01411C'; c.beginPath(); c.arc(cos(a) * R * .27, sin(a) * R * .27, R * .91, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; starN(c, cos(a) * R * .74, sin(a) * R * .74, R * .3, 5, .382, a); c.fill(); c.restore(); };
  // Ghana 2:3 — red / gold / green, the black five-pointed star in the centre (on a ball: a little smaller, between the eyes)
  const GH = (c, x, y, w, h, o = {}) => { H3(['#CE1126', '#FCD116', '#006B3F'])(c, x, y, w, h); c.fillStyle = '#000000'; starN(c, x + w / 2, y + h / 2, h * (o.ball ? .13 : .17), 5, .382); c.fill(); };
  // Austria 2:3 — red / white / red
  const AT = H3(['#C8102E', '#FFFFFF', '#C8102E']);
  const NEW = { TH, CO, CL, BE, HR, CZ, KZ, PK, GH, AT };
  // id: [aspect, flag width on the ball (× 2r), NAME, code, idle mouth, brows]
  const B = {
    TH: [1.5, 1.1, 'THAILAND', 'THA', 'smileT', 'up'], CO: [1.5, 1.1, 'COLOMBIA', 'COL', 'laughP', 'up'], CL: [1.5, 1.25, 'CHILE', 'CHI', 'smugP', 'sly'],
    BE: [15 / 13, 1.1, 'BELGIUM', 'BEL', 'hmP', 'flat'], HR: [2, 1.3, 'CROATIA', 'CRO', 'grinT', 'up'], CZ: [1.5, 1.15, 'CZECHIA', 'CZE', 'pressP', 'flat'],
    KZ: [2, 1.35, 'KAZAKHSTAN', 'KAZ', 'smileT', 'flat'], PK: [1.5, 1.1, 'PAKISTAN', 'PAK', 'tightT', 'sly'], GH: [1.5, 1.1, 'GHANA', 'GHA', 'laughP', 'up'],
    AT: [1.5, 1.1, 'AUSTRIA', 'AUT', 'puffP', 'flat'] };
  for (const [id, [asp, ballw, name, code, mouth, brow]] of Object.entries(B)) CLIB.add(id, { name, code, mouth, brow, set: 5, flag: NEW[id], asp, ballw });
  Object.assign(CLIB.U, { hrArms, kzSun, kzEagle });
})();
