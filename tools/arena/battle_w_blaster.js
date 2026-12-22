// tools/arena/battle_w_blaster.js — WEAPON MODULE «Бластер» (USA). Attack: a laser bolt (flies, hits the first ball on its path). ULT «Sky Beam» at a point:
// a marker for BEAM_WARN s, then a beam from the sky — EVERY ball within BEAM_R (except the shooter) takes BEAM_DMG.
(() => {
  const { INK, TAU, lin, rad, ink, glow, STEEL, swing } = BART, sin = Math.sin, cos = Math.cos;
  const BEAM_R = 105, BEAM_DMG = 600, BEAM_WARN = .45, BOLT_V = 900, BOLT_MAX = 470;
  function gun(c, r, t) {   // along +x: a retro ray gun, chrome body, red fins, a glowing muzzle ring
    const P = new Path2D(); P.moveTo(-.15 * r, -.2 * r); P.lineTo(.75 * r, -.18 * r); P.quadraticCurveTo(.92 * r, -.12 * r, .92 * r, 0); P.quadraticCurveTo(.92 * r, .12 * r, .75 * r, .14 * r); P.lineTo(.1 * r, .14 * r); P.lineTo(0, .5 * r); P.lineTo(-.24 * r, .48 * r); P.lineTo(-.18 * r, .1 * r); P.closePath();
    c.fillStyle = lin(c, 0, -.2 * r, 0, .5 * r, STEEL); c.fill(P); ink(c, .045 * r, P);
    for (const x of [.22, .4, .58]) { c.beginPath(); c.ellipse(x * r, -.03 * r, .05 * r, .19 * r, 0, 0, TAU); c.fillStyle = '#D8322A'; c.fill(); ink(c, .025 * r); }
    c.beginPath(); c.moveTo(.1 * r, -.18 * r); c.lineTo(.28 * r, -.38 * r); c.lineTo(.42 * r, -.18 * r); c.closePath(); c.fillStyle = '#D8322A'; c.fill(); ink(c, .03 * r);
    c.beginPath(); c.ellipse(.95 * r, -.02 * r, .07 * r, .13 * r, 0, 0, TAU); c.fillStyle = '#7FF0FF'; c.fill(); ink(c, .03 * r); glow(c, .98 * r, -.02 * r, .3 * r, '#7FF0FF', .5 + .3 * sin(t * 6));
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-.05 * r, -.15 * r, .7 * r, .045 * r); }
  BCORE.weapon('blaster', {
    name: 'Blaster', rar: 'red', kind: 'ranged', range: 390, pref: 250, cd: 1.15, wind: .26, dur: .55, dmg: 16, knock: 110,
    strike(S, f, tg) { S.fireProj(f, tg.x, tg.y, { mod: 'blaster', speed: BOLT_V, maxD: BOLT_MAX, on: (S, f, g, I) => S.damage(f, g, 16, { mod: 'blaster', kind: 'attack' }) }); S.say('shot', { who: f.id, mod: 'blaster' }); },
    ult: { name: 'Sky Beam', charge: 12, cd: 45, R: BEAM_R, dmg: BEAM_DMG,
      cast(S, f, s) { const p = s.at;
        const I = { kind: 'ult', mod: 'blaster', who: f.id, x: p.x, y: p.y, fired: false, tf: 0 };
        I.step = (S, I, t) => { if (!I.fired && t - I.t0 >= BEAM_WARN) { I.fired = true; I.tf = t; const hit = S.enemiesIn(I.x, I.y, BEAM_R, f);
            S.say('beam', { who: I.who, mod: 'blaster', x: +I.x.toFixed(1), y: +I.y.toFixed(1), hits: hit.map(g => g.id) }); for (const g of hit) S.damage(f, g, BEAM_DMG, { mod: 'blaster', kind: 'ult', knock: 60 }); }
          return !I.fired || t - I.tf < 1.2; };
        I.snap = (I, t) => ({ mod: 'blaster', who: I.who, x: I.x, y: I.y, warn: t - I.t0, fire: I.fired ? t - I.tf : -1 });
        S.add(I); } },
    hold(c, r, st) { const rec = st.p >= 0 && st.p > st.w && st.p < st.w + .25 ? 1 - (st.p - st.w) / .25 : 0, aim = st.cast > 0 ? -1.2 : -.12 + .05 * sin(st.t * 2) - .25 * rec;
      const hx = 1.04 * r - .12 * r * rec, hy = .2 * r; c.save(); c.translate(hx, hy); c.rotate(aim); gun(c, r, st.t);
      if (rec > .5) { glow(c, 1.05 * r, -.02 * r, .8 * r, '#7FF0FF', rec); BART.sparkle(c, 1.1 * r, -.02 * r, .35 * r * rec, 1); } c.restore();
      BART.hand(c, r, hx, hy, aim + Math.PI / 2, 'grip', { sleeve: '#C9A46A' }); },
    icon(c, s, t) { c.save(); c.translate(-s * .12, s * .02); c.rotate(-.25); gun(c, s * .5, t); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#7FF0FF'; c.lineWidth = s * .06; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * .3, -s * .14); c.lineTo(s * .44, -s * .2); c.stroke(); c.restore(); },
    // the bolt in flight (I from the core projectile snap) and the beam
    proj(c, P, V, t) { const a = V.p(P.x, P.y, 22), b = V.p(P.x - P.ux * 46, P.y - P.uy * 46, 22); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      c.strokeStyle = 'rgba(127,240,255,.55)'; c.lineWidth = 14; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(a.x, a.y); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.stroke(); c.restore(); },
    fx(c, I, t, V) { if (I.fire < 0) { const u = I.warn / BEAM_WARN; V.floorEllipse(c, I.x, I.y, BEAM_R * (1.4 - .4 * u), `rgba(255,230,120,${.15 + .2 * u})`, `rgba(255,200,40,${.6 + .4 * sin(t * 30)})`, 4);
        c.save(); V.floorTf(c, I.x, I.y); c.strokeStyle = 'rgba(255,240,180,.9)'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + t * 4; c.beginPath(); c.moveTo(cos(an) * BEAM_R * .3, sin(an) * BEAM_R * .3); c.lineTo(cos(an) * BEAM_R * .75, sin(an) * BEAM_R * .75); c.stroke(); } c.restore(); return; }
      const L = I.fire, a = L < .5 ? 1 : Math.max(0, 1 - (L - .5) / .7), w = BEAM_R * (L < .08 ? .4 + 7 * L : 1) * (L > .5 ? 1 - (L - .5) * .9 : 1);
      V.floorEllipse(c, I.x, I.y, BEAM_R * 1.05, `rgba(255,250,220,${.55 * a})`, `rgba(255,170,40,${.9 * a})`, 6);
      V.floorEllipse(c, I.x, I.y, BEAM_R * .8, `rgba(60,30,10,${.25 * Math.min(1, L * 2)})`, null, 0);
      const P = V.p(I.x, I.y, 0), top = P.y - 1400; c.save(); c.globalCompositeOperation = 'lighter';
      const g = lin(c, P.x - w * .7, 0, P.x + w * .7, 0, [[0, 'rgba(255,170,40,0)'], [.25, `rgba(255,200,80,${.6 * a})`], [.5, `rgba(255,255,240,${a})`], [.75, `rgba(255,200,80,${.6 * a})`], [1, 'rgba(255,170,40,0)']]);
      c.fillStyle = g; c.fillRect(P.x - w * .7, top, w * 1.4, P.y - top); glow(c, P.x, P.y, BEAM_R * 1.8, '#FFE9A0', .9 * a);
      for (let i = 0; i < 14; i++) { const an = i * 2.4, d = (L * 380 + i * 7) % 160; BART.sparkle(c, P.x + cos(an) * d, P.y + sin(an) * d * .62 - d * .3, 9 * a, a); } c.restore(); } });
})();
