// tools/arena/lib/national_set3.js — WARDROBE, theme 'national', for the 15 countries added in long_fusion_1 (09.12). No hat repeats an
// existing one: Monaco — yacht captain's cap; Chad — embroidered kufi; Romania — tall lambswool căciulă; Ireland — green bowler + shamrock;
// Côte d'Ivoire — wax-print gele; Slovenia — climbing helmet with a headlamp (Triglav); Slovakia — shepherd's felt hat with ribbons;
// Malaysia — songkok; Liberia — raffia hat with a lone-star band; Denmark — viking helmet; New Zealand — a kiwi bird sitting on the head;
// Norway — knitted star-pattern beanie; Sweden — Lucia candle crown; Nepal — dhaka topi; Finland — felt sauna hat with a birch whisk.
// Ball-local: r = radius, origin = ball centre, top of the ball at y = −r.
(() => {
  const { INK } = ART, { TAU, hash } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { grad, rgrad, stroke, starN } = CLIB.U;
  const P2 = () => new Path2D();
  // ---------- Monaco: yacht captain's cap ----------
  const captainCap = t => (c, r) => { c.save(); c.translate(.02 * r, -.8 * r); c.rotate(-.08);
    const crown = P2(); crown.moveTo(-.62 * r, .05 * r); crown.bezierCurveTo(-.78 * r, -.3 * r, -.5 * r, -.46 * r, 0, -.46 * r); crown.bezierCurveTo(.5 * r, -.46 * r, .78 * r, -.3 * r, .62 * r, .05 * r); crown.closePath();
    c.fillStyle = grad(c, 0, -.46 * r, 0, .05 * r, [[0, '#FFFFFF'], [1, '#DCDCE4']]); c.fill(crown); stroke(c, .04 * r);
    c.fillStyle = '#10204A'; c.fillRect(-.6 * r, -.1 * r, 1.2 * r, .16 * r); c.strokeRect(-.6 * r, -.1 * r, 1.2 * r, .16 * r);
    c.strokeStyle = '#E8B90F'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.6 * r, .09 * r); c.quadraticCurveTo(0, .14 * r, .6 * r, .09 * r); c.stroke();
    c.fillStyle = '#10204A'; c.beginPath(); c.moveTo(-.56 * r, .08 * r); c.quadraticCurveTo(0, .4 * r, .62 * r, .08 * r); c.quadraticCurveTo(0, .2 * r, -.56 * r, .08 * r); c.fill(); stroke(c, .035 * r);
    // gold anchor badge in a laurel
    c.save(); c.translate(0, -.2 * r); c.strokeStyle = '#E8B90F'; c.lineWidth = .04 * r; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -.12 * r); c.lineTo(0, .1 * r); c.moveTo(-.07 * r, -.06 * r); c.lineTo(.07 * r, -.06 * r); c.moveTo(-.1 * r, .03 * r); c.quadraticCurveTo(0, .16 * r, .1 * r, .03 * r); c.stroke();
    c.beginPath(); c.arc(0, -.15 * r, .03 * r, 0, TAU); c.stroke();
    c.fillStyle = '#C9A227'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(s * (.16 + i * .015) * r, (.06 - i * .06) * r, .045 * r, .02 * r, s * (.9 - i * .25), 0, TAU); c.fill(); }
    c.restore(); c.restore(); };
  // ---------- Chad: embroidered kufi ----------
  const kufi = t => (c, r) => { c.save(); c.translate(0, -.74 * r);
    const P = P2(); P.moveTo(-.74 * r, .06 * r); P.bezierCurveTo(-.76 * r, -.42 * r, -.38 * r, -.48 * r, 0, -.48 * r); P.bezierCurveTo(.38 * r, -.48 * r, .76 * r, -.42 * r, .74 * r, .06 * r); P.quadraticCurveTo(0, .16 * r, -.74 * r, .06 * r);
    c.fillStyle = grad(c, -.7 * r, 0, .7 * r, 0, [[0, '#FFFFFF'], [.6, '#F0EBDD'], [1, '#CFC6B0']]); c.fill(P);
    c.save(); c.clip(P);
    const cols = ['#002664', '#FECB00', '#C60C30'];
    cols.forEach((col, k) => { c.strokeStyle = col; c.lineWidth = .045 * r; c.beginPath(); for (let i = 0; i <= 16; i++) { const xx = -.8 * r + i * .1 * r, yy = (-.08 - k * .11) * r + (i % 2 ? -.05 : .05) * r; c[i ? 'lineTo' : 'moveTo'](xx, yy); } c.stroke(); });
    c.fillStyle = '#C60C30'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc((-.45 + i * .15) * r, -.42 * r, .025 * r, 0, TAU); c.fill(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(P); c.restore(); };
  // ---------- Romania: tall lambswool căciulă ----------
  const caciula = t => (c, r) => { c.save(); c.translate(.03 * r, -.8 * r); c.rotate(-.06 + .02 * sin(t * 1.3));
    const P = P2(); P.moveTo(-.66 * r, .12 * r); P.lineTo(-.6 * r, -.62 * r); P.quadraticCurveTo(0, -.8 * r, .62 * r, -.66 * r); P.lineTo(.66 * r, .12 * r); P.quadraticCurveTo(0, .24 * r, -.66 * r, .12 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#4A4038'], [.4, '#221C18'], [1, '#0E0B09']]); c.fill(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(255,240,220,.16)'; c.lineWidth = .025 * r;
    for (let i = 0; i < 60; i++) { const px = (hash(i * 3.1) - .5) * 1.3 * r, py = (hash(i * 7.7) - .85) * .95 * r; c.beginPath(); c.arc(px, py, .045 * r, hash(i) * 6, hash(i) * 6 + 3.4); c.stroke(); }
    c.restore(); stroke(c, .045 * r); c.restore(); };
  // ---------- Ireland: green bowler hat with a shamrock ----------
  const shamrock = (c, x, y, s, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#3BB04A';
    for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * .2, -s * .42, s * .26, 0, TAU); c.fill(); } c.restore(); }
    c.strokeStyle = INK; c.lineWidth = s * .07; for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.moveTo(0, -s * .1); c.lineTo(0, -s * .5); c.stroke(); c.restore(); }
    c.strokeStyle = '#2A7A30'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .2, s * .4, s * .1, s * .7); c.stroke(); c.restore(); };
  const bowler = t => (c, r) => { c.save(); c.translate(-.04 * r, -.84 * r); c.rotate(.12);
    c.fillStyle = '#1E7A34'; c.beginPath(); c.ellipse(0, .08 * r, .82 * r, .17 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.52 * r, .08 * r); P.bezierCurveTo(-.56 * r, -.6 * r, .56 * r, -.6 * r, .52 * r, .08 * r); P.quadraticCurveTo(0, .16 * r, -.52 * r, .08 * r);
    c.fillStyle = grad(c, -.5 * r, -.4 * r, .5 * r, .1 * r, [[0, '#46B060'], [.5, '#1F8A3A'], [1, '#0F5A22']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#0D4A1C'; c.fillRect(-.52 * r, -.06 * r, 1.04 * r, .12 * r); c.strokeRect(-.52 * r, -.06 * r, 1.04 * r, .12 * r);
    c.fillStyle = '#E8B90F'; c.fillRect(-.12 * r, -.07 * r, .2 * r, .14 * r); c.strokeRect(-.12 * r, -.07 * r, .2 * r, .14 * r);
    shamrock(c, .3 * r, -.1 * r, .32 * r, .3 + .1 * sin(t * 2.5)); c.restore(); };
  // ---------- Côte d'Ivoire: wax-print gele (headwrap) ----------
  const gele = t => (c, r) => { c.save(); c.translate(0, -.78 * r);
    const P = P2(); P.moveTo(-.84 * r, .14 * r); P.bezierCurveTo(-.92 * r, -.4 * r, -.5 * r, -.62 * r, -.1 * r, -.6 * r); P.bezierCurveTo(.3 * r, -.9 * r, .9 * r, -.7 * r, .86 * r, -.2 * r); P.lineTo(.84 * r, .14 * r); P.quadraticCurveTo(0, .3 * r, -.84 * r, .14 * r);
    c.fillStyle = '#F77F00'; c.fill(P); c.save(); c.clip(P);
    for (let i = 0; i < 26; i++) { const px = (hash(i * 1.9) - .5) * 1.8 * r, py = (hash(i * 4.3) - .8) * .9 * r, s = .09 * r;
      c.fillStyle = i % 3 ? '#009E60' : '#FFFFFF'; c.beginPath(); c.arc(px, py, s, 0, TAU); c.fill(); c.fillStyle = i % 2 ? '#FFD21A' : '#7A2E0A'; c.beginPath(); c.arc(px, py, s * .45, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(90,30,0,.45)'; c.lineWidth = .025 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-.9 * r, (.05 - i * .13) * r); c.quadraticCurveTo(0, (-.2 - i * .13) * r, .9 * r, (-.1 - i * .12) * r); c.stroke(); }
    c.restore(); stroke(c, .04 * r);
    // the big fan-shaped knot on top, slightly swaying
    c.save(); c.translate(.25 * r, -.62 * r); c.rotate(.15 * sin(t * 2)); for (const k of [-1, 1]) { const Q = P2(); Q.moveTo(0, 0); Q.bezierCurveTo(k * .5 * r, -.1 * r, k * .55 * r, -.5 * r, k * .2 * r, -.42 * r); Q.quadraticCurveTo(k * .05 * r, -.2 * r, 0, 0);
      c.fillStyle = k < 0 ? '#F77F00' : '#009E60'; c.fill(Q); c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(Q); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -.03 * r, .07 * r, 0, TAU); c.fill(); stroke(c, .03 * r); c.restore(); c.restore(); };
  // ---------- Slovenia: climbing helmet with a headlamp ----------
  const climbHelmet = t => (c, r) => { c.save(); c.translate(0, -.62 * r);
    const P = P2(); P.moveTo(-.86 * r, .06 * r); P.bezierCurveTo(-.9 * r, -.62 * r, .9 * r, -.62 * r, .86 * r, .06 * r); P.quadraticCurveTo(0, -.02 * r, -.86 * r, .06 * r);
    c.fillStyle = grad(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#FF6A5A'], [.5, '#E0202A'], [1, '#8A0A14']]); c.fill(P); stroke(c, .045 * r);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-.3 * r, -.32 * r, .22 * r, .07 * r, -.4, 0, TAU); c.fill();
    c.fillStyle = '#1A1A1A'; for (const k of [-.45, 0, .45]) { c.beginPath(); c.ellipse(k * r, -.26 * r - (k ? 0 : .08 * r), .07 * r, .035 * r, 0, 0, TAU); c.fill(); }
    // strap + headlamp
    c.fillStyle = '#222'; c.fillRect(-.82 * r, .0, 1.64 * r, .09 * r); c.fillStyle = '#E8E8E8'; c.fillRect(-.16 * r, -.07 * r, .32 * r, .2 * r); c.strokeStyle = INK; c.lineWidth = .03 * r; c.strokeRect(-.16 * r, -.07 * r, .32 * r, .2 * r);
    const on = .7 + .3 * sin(t * 7); c.fillStyle = `rgba(255,246,180,${on})`; c.beginPath(); c.arc(0, .03 * r, .07 * r, 0, TAU); c.fill(); stroke(c, .02 * r);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 0, .03 * r, 0, .35 * r, [[0, `rgba(255,246,200,${.45 * on})`], [1, 'rgba(255,246,200,0)']]); c.beginPath(); c.arc(0, .03 * r, .35 * r, 0, TAU); c.fill(); c.restore();
    c.restore(); };
  // ---------- Slovakia: shepherd's black felt hat with red ribbons ----------
  const shepherdHat = t => (c, r) => { c.save(); c.translate(-.03 * r, -.84 * r); c.rotate(-.1);
    c.fillStyle = '#16120F'; c.beginPath(); c.ellipse(0, .06 * r, .98 * r, .19 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.5 * r, .06 * r); P.lineTo(-.44 * r, -.36 * r); P.quadraticCurveTo(0, -.44 * r, .44 * r, -.36 * r); P.lineTo(.5 * r, .06 * r); P.quadraticCurveTo(0, .14 * r, -.5 * r, .06 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#3A322C'], [1, '#100C0A']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#D8202A'; c.fillRect(-.48 * r, -.1 * r, .96 * r, .1 * r); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc((-.42 + i * .12) * r, -.05 * r, .022 * r, 0, TAU); c.fill(); }
    for (let i = 0; i < 3; i++) { const f = sin(t * 5 + i); c.save(); c.translate(.48 * r, -.04 * r); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.25 * r, (.1 + i * .08) * r, .3 * r, (.4 + i * .1) * r + f * .05 * r, (.45 + i * .05) * r, (.7 + i * .08) * r + f * .08 * r); c.lineWidth = .07 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .045 * r; c.strokeStyle = ['#D8202A', '#0B4EA2', '#F2F2F2'][i]; c.stroke(); c.restore(); }
    c.restore(); };
  // ---------- Malaysia: songkok ----------
  const songkok = t => (c, r) => { c.save(); c.translate(0, -.8 * r); c.rotate(-.04);
    const P = P2(); P.moveTo(-.6 * r, .1 * r); P.lineTo(-.56 * r, -.34 * r); P.quadraticCurveTo(0, -.42 * r, .56 * r, -.34 * r); P.lineTo(.6 * r, .1 * r); P.quadraticCurveTo(0, .2 * r, -.6 * r, .1 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#3A3440'], [.35, '#16131A'], [1, '#050407']]); c.fill(P); stroke(c, .045 * r);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-.22 * r, -.2 * r, .2 * r, .06 * r, -.1, 0, TAU); c.fill();
    c.strokeStyle = '#E8B90F'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.58 * r, .02 * r); c.quadraticCurveTo(0, .1 * r, .58 * r, .02 * r); c.stroke(); c.restore(); };
  // ---------- Liberia: raffia hat with a lone-star band ----------
  const raffia = t => (c, r) => { c.save(); c.translate(.03 * r, -.86 * r); c.rotate(.07);
    c.fillStyle = '#E2C27A'; c.beginPath(); c.ellipse(0, .08 * r, 1.0 * r, .2 * r, 0, 0, TAU); c.fill(); stroke(c, .035 * r);
    c.strokeStyle = 'rgba(120,80,20,.5)'; c.lineWidth = .02 * r; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; c.beginPath(); c.moveTo(cos(a) * .5 * r, .08 * r + sin(a) * .1 * r); c.lineTo(cos(a) * 1.0 * r, .08 * r + sin(a) * .2 * r); c.stroke(); }
    c.strokeStyle = '#C9A050'; c.lineWidth = .03 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(cos(i * 1.1) * 1.0 * r, .08 * r + sin(i * 1.1) * .2 * r); c.lineTo(cos(i * 1.1) * 1.08 * r, .12 * r + sin(i * 1.1) * .24 * r); c.stroke(); }
    const P = P2(); P.moveTo(-.5 * r, .08 * r); P.bezierCurveTo(-.52 * r, -.46 * r, .52 * r, -.46 * r, .5 * r, .08 * r); P.quadraticCurveTo(0, .16 * r, -.5 * r, .08 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#F2D690'], [1, '#B8904A']]); c.fill(P); stroke(c, .035 * r);
    c.fillStyle = '#002868'; c.fillRect(-.5 * r, -.08 * r, r, .14 * r); c.strokeRect(-.5 * r, -.08 * r, r, .14 * r);
    c.fillStyle = '#FFFFFF'; starN(c, 0, -.01 * r, .085 * r, 5, .4); c.fill(); c.restore(); };
  // ---------- Denmark: viking helmet ----------
  const viking = t => (c, r) => { c.save(); c.translate(0, -.66 * r);
    for (const k of [-1, 1]) { c.save(); c.translate(k * .62 * r, -.2 * r); c.rotate(k * (.2 + .03 * sin(t * 2)));
      const H = P2(); H.moveTo(0, .1 * r); H.bezierCurveTo(k * .35 * r, 0, k * .5 * r, -.3 * r, k * .42 * r, -.62 * r); H.bezierCurveTo(k * .3 * r, -.35 * r, k * .12 * r, -.15 * r, -k * .05 * r, -.08 * r); H.closePath();
      c.fillStyle = grad(c, 0, 0, k * .4 * r, -.6 * r, [[0, '#FFF6DE'], [1, '#D8C49A']]); c.fill(H); stroke(c, .035 * r); c.restore(); }
    const P = P2(); P.moveTo(-.8 * r, .08 * r); P.bezierCurveTo(-.84 * r, -.62 * r, .84 * r, -.62 * r, .8 * r, .08 * r); P.quadraticCurveTo(0, 0, -.8 * r, .08 * r);
    c.fillStyle = grad(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#E4E8EE'], [.5, '#9AA2AE'], [1, '#5A6270']]); c.fill(P); stroke(c, .045 * r);
    c.fillStyle = '#B07A3A'; c.fillRect(-.8 * r, -.04 * r, 1.6 * r, .12 * r); c.fillRect(-.06 * r, -.48 * r, .12 * r, .46 * r); c.strokeStyle = INK; c.lineWidth = .025 * r; c.strokeRect(-.8 * r, -.04 * r, 1.6 * r, .12 * r); c.strokeRect(-.06 * r, -.48 * r, .12 * r, .46 * r);
    c.fillStyle = '#E8D8A0'; for (let i = -6; i <= 6; i++) { c.beginPath(); c.arc(i * .12 * r, .02 * r, .022 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // ---------- New Zealand: a kiwi bird sitting on the head (blinks, pecks) ----------
  const kiwi = t => (c, r) => { c.save(); c.translate(.06 * r, -1.12 * r); c.scale(1.55, 1.55); const peck = Math.max(0, sin(t * 1.7)) ** 6;
    c.fillStyle = '#7A5A36'; c.beginPath(); c.ellipse(0, 0, .42 * r, .3 * r, -.05, 0, TAU); c.fill(); stroke(c, .035 * r);
    c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = .02 * r; for (let i = 0; i < 14; i++) { const a = hash(i * 2.2) * TAU, d = hash(i * 5.3) * .25 * r; c.beginPath(); c.moveTo(cos(a) * d, sin(a) * d * .7); c.lineTo(cos(a) * d - .06 * r, sin(a) * d * .7 + .04 * r); c.stroke(); }
    c.strokeStyle = '#E8C070'; c.lineWidth = .04 * r; for (const k of [-.12, .12]) { c.beginPath(); c.moveTo(k * r, .26 * r); c.lineTo(k * r, .36 * r); c.stroke(); }
    c.save(); c.translate(.32 * r, -.1 * r); c.rotate(.5 + peck * .6); c.fillStyle = '#7A5A36'; c.beginPath(); c.arc(0, 0, .16 * r, 0, TAU); c.fill(); stroke(c, .03 * r);
    c.strokeStyle = INK; c.lineWidth = .07 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(.12 * r, .02 * r); c.quadraticCurveTo(.35 * r, .08 * r, .5 * r, .2 * r); c.stroke(); c.strokeStyle = '#E8C9A0'; c.lineWidth = .04 * r; c.stroke();
    const bl = (t * .7) % 1 < .06; c.fillStyle = INK; if (bl) c.fillRect(-.02 * r, -.05 * r, .08 * r, .015 * r); else { c.beginPath(); c.arc(.03 * r, -.05 * r, .035 * r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(.04 * r, -.06 * r, .012 * r, 0, TAU); c.fill(); }
    c.restore(); c.restore(); };
  // ---------- Norway: knitted star-pattern beanie with a pompom ----------
  const nordBeanie = t => (c, r) => { c.save(); c.translate(0, -.72 * r);
    const P = P2(); P.moveTo(-.82 * r, .12 * r); P.bezierCurveTo(-.86 * r, -.52 * r, -.36 * r, -.68 * r, 0, -.68 * r); P.bezierCurveTo(.36 * r, -.68 * r, .86 * r, -.52 * r, .82 * r, .12 * r); P.closePath();
    c.fillStyle = '#BA0C2F'; c.fill(P); c.save(); c.clip(P);
    c.fillStyle = '#FFFFFF'; for (let i = -4; i <= 4; i++) { starN(c, i * .2 * r, -.3 * r, .07 * r, 8, .45); c.fill(); }
    c.fillStyle = '#00205B'; c.fillRect(-r, -.12 * r, 2 * r, .05 * r); c.fillRect(-r, -.48 * r, 2 * r, .05 * r);
    c.fillStyle = '#FFFFFF'; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.57 * r); c.lineTo(i * .1 * r + .05 * r, -.52 * r); c.lineTo(i * .1 * r, -.47 * r); c.lineTo(i * .1 * r - .05 * r, -.52 * r); c.fill(); }
    c.restore(); stroke(c, .04 * r);
    c.fillStyle = '#F2F2F2'; c.beginPath(); c.roundRect(-.86 * r, -.02 * r, 1.72 * r, .2 * r, .08 * r); c.fill(); stroke(c, .035 * r);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .02 * r; for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(i * .1 * r, 0); c.lineTo(i * .1 * r, .16 * r); c.stroke(); }
    c.save(); c.translate(.05 * r * sin(t * 2.4), -.72 * r); c.fillStyle = '#FFFFFF'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr = (i % 2 ? .17 : .21) * r; c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); stroke(c, .03 * r); c.restore();
    c.restore(); };
  // ---------- Sweden: Lucia crown (lingonberry wreath + candles, flickering flames) ----------
  const lucia = t => (c, r) => { c.save(); c.translate(0, -.72 * r); c.scale(1.25, 1.25);
    for (let i = 0; i < 5; i++) { const x = (-.5 + i * .25) * r, h = (.36 + (i === 2 ? .08 : 0)) * r;
      c.fillStyle = grad(c, x - .05 * r, 0, x + .05 * r, 0, [[0, '#FFFFFF'], [1, '#D8D4C8']]); c.fillRect(x - .05 * r, -h, .1 * r, h); c.strokeStyle = INK; c.lineWidth = .025 * r; c.strokeRect(x - .05 * r, -h, .1 * r, h);
      const f = 1 + .15 * sin(t * 13 + i * 2.1), sw = .02 * r * sin(t * 9 + i); c.save(); c.translate(x + sw, -h - .02 * r);
      c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 0, -.08 * r, 0, .22 * r, [[0, 'rgba(255,210,90,.55)'], [1, 'rgba(255,160,40,0)']]); c.beginPath(); c.arc(0, -.08 * r, .22 * r, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#FFB020'; c.beginPath(); c.moveTo(0, -.16 * r * f); c.quadraticCurveTo(.06 * r, -.04 * r, 0, .01 * r); c.quadraticCurveTo(-.06 * r, -.04 * r, 0, -.16 * r * f); c.fill();
      c.fillStyle = '#FFF4C0'; c.beginPath(); c.ellipse(0, -.04 * r, .02 * r, .045 * r, 0, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = '#2A6A2E'; c.lineWidth = .14 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.84 * r, .1 * r); c.quadraticCurveTo(0, -.12 * r, .84 * r, .1 * r); c.stroke();
    c.fillStyle = '#3A8A3E'; for (let i = 0; i < 18; i++) { const u = i / 17, x = (-.84 + 1.68 * u) * r, y = (.1 - .22 * (1 - (2 * u - 1) ** 2)) * r; c.save(); c.translate(x, y); c.rotate(i * 1.3); c.beginPath(); c.ellipse(0, -.06 * r, .035 * r, .09 * r, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#D8202A'; for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = (-.84 + 1.68 * u) * r, y = (.1 - .22 * (1 - (2 * u - 1) ** 2)) * r + .03 * r; c.beginPath(); c.arc(x, y, .035 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // ---------- Nepal: dhaka topi ----------
  const topi = t => (c, r) => { c.save(); c.translate(-.02 * r, -.8 * r); c.rotate(-.12);
    const P = P2(); P.moveTo(-.6 * r, .1 * r); P.lineTo(-.48 * r, -.36 * r); P.quadraticCurveTo(0, -.5 * r, .5 * r, -.3 * r); P.lineTo(.6 * r, .1 * r); P.quadraticCurveTo(0, .18 * r, -.6 * r, .1 * r);
    c.fillStyle = '#F4EEE0'; c.fill(P); c.save(); c.clip(P);
    const cols = ['#C8202A', '#1A3A8A', '#2A8A3A', '#E8A020', '#6A2A8A', '#1A1A1A'];
    for (let i = 0; i < 70; i++) { const px = (hash(i * 2.7) - .5) * 1.3 * r, py = (hash(i * 6.1) - .8) * .62 * r; c.fillStyle = cols[i % cols.length]; c.save(); c.translate(px, py); c.rotate(PI / 4); c.fillRect(-.04 * r, -.04 * r, .08 * r, .08 * r); c.restore(); }
    c.strokeStyle = '#1A1A1A'; c.lineWidth = .02 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-.6 * r, (.02 - i * .12) * r); c.lineTo(.6 * r, (-.02 - i * .12) * r); c.stroke(); }
    c.restore(); stroke(c, .04 * r); c.restore(); };
  // ---------- Finland: felt sauna hat with a birch whisk (vihta) tucked in ----------
  const saunaHat = t => (c, r) => { c.save(); c.translate(.02 * r, -.84 * r); c.rotate(.06);
    const P = P2(); P.moveTo(-.84 * r, .14 * r); P.quadraticCurveTo(-.7 * r, -.06 * r, -.52 * r, -.06 * r); P.bezierCurveTo(-.56 * r, -.56 * r, .56 * r, -.56 * r, .52 * r, -.06 * r); P.quadraticCurveTo(.7 * r, -.06 * r, .84 * r, .14 * r); P.quadraticCurveTo(0, .26 * r, -.84 * r, .14 * r);
    c.fillStyle = grad(c, -.6 * r, -.5 * r, .6 * r, .2 * r, [[0, '#F2E6CC'], [.6, '#D8C49C'], [1, '#A89068']]); c.fill(P); stroke(c, .04 * r);
    c.strokeStyle = 'rgba(120,90,50,.35)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.52 * r, -.06 * r); c.quadraticCurveTo(0, .04 * r, .52 * r, -.06 * r); c.stroke();
    c.fillStyle = '#002F6C'; c.font = `900 ${.16 * r}px "Arial Black"`; c.textAlign = 'center'; c.fillText('SAUNA', 0, -.16 * r);
    c.save(); c.translate(.42 * r, -.12 * r); c.rotate(-.7 + .06 * sin(t * 3)); c.strokeStyle = '#8A6A40'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.5 * r); c.stroke();
    for (let i = 0; i < 9; i++) { c.save(); c.translate((hash(i) - .5) * .1 * r, -(.22 + i * .04) * r); c.rotate((i % 2 ? 1 : -1) * .9); c.fillStyle = i % 2 ? '#4AA040' : '#2E7A2A'; c.beginPath(); c.ellipse(.07 * r, 0, .08 * r, .04 * r, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .012 * r; c.stroke(); c.restore(); }
    c.restore(); c.restore(); };
  const W = {
    MC: t => ({ over: [captainCap(t)] }), TD: t => ({ over: [kufi(t)] }), RO: t => ({ over: [caciula(t)] }), IE: t => ({ over: [bowler(t)] }),
    CI: t => ({ over: [gele(t)] }), SI: t => ({ over: [climbHelmet(t)] }), SK: t => ({ over: [shepherdHat(t)] }), MY: t => ({ over: [songkok(t)] }),
    LR: t => ({ over: [raffia(t)] }), DK: t => ({ over: [viking(t)] }), NZ: t => ({ over: [kiwi(t)] }), NO: t => ({ over: [nordBeanie(t)] }),
    SE: t => ({ over: [lucia(t)] }), NP: t => ({ over: [topi(t)] }), FI: t => ({ over: [saunaHat(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'national', fn);
  Object.assign(CLIB.U, { shamrock, viking, lucia, nordBeanie, saunaHat, topi });   // the fused newcomers (fusion_art.js) borrow their parents' pieces
})();
