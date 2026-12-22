// tools/arena/battle_w_gloves.js — WEAPON MODULE «Перчатки» (Mexico). Attack: jab, jab, UPPERCUT (every 3rd blow; jab JAB_DMG, uppercut UPPER_DMG — constants).
// ULT «Big Pull»: EVERY enemy within PULL_R is dragged to the boxer over PULL_T s and stunned PULL_STUN s.
(() => {
  const { INK, TAU, lin, rad, ink, glow, swing } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const JAB_DMG = 17, UPPER_DMG = 26, PULL_R = 260, PULL_T = .5, PULL_STUN = 1.5;
  function glove(c, r, rot = 0, big = 1) { c.save(); c.rotate(rot); c.scale(big, big);
    const P = new Path2D(); P.ellipse(.05 * r, 0, .36 * r, .3 * r, 0, 0, TAU); c.fillStyle = rad(c, -.05 * r, -.12 * r, .03 * r, .42 * r, [[0, '#FF8A80'], [.45, '#E8322B'], [1, '#8E0E12']]); c.fill(P); ink(c, .045 * r, P);
    c.beginPath(); c.ellipse(-.08 * r, .16 * r, .16 * r, .11 * r, -.5, 0, TAU); c.fillStyle = '#E8322B'; c.fill(); ink(c, .035 * r);
    c.beginPath(); c.roundRect(-.42 * r, -.2 * r, .2 * r, .4 * r, .06 * r); c.fillStyle = '#FFFFFF'; c.fill(); ink(c, .035 * r); c.fillStyle = '#006847'; c.fillRect(-.4 * r, -.06 * r, .16 * r, .12 * r);
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(.05 * r, -.15 * r, .16 * r, .06 * r, -.2, 0, TAU); c.fill(); c.restore(); }
  BCORE.weapon('gloves', {
    name: 'Gloves', rar: 'green', kind: 'melee', range: 72, pref: 64, cd: .9, wind: .2, dur: .46, dmg: JAB_DMG, knock: 120,
    onStart(f, act) { act.tag = ((f.combo || 0) + 1) % 3 === 0 ? 1 : 0; },
    strike(S, f, tg) { f.combo = (f.combo || 0) + 1; const up = f.combo % 3 === 0, d = S.reach(f, tg);
      if (tg.alive && !tg.invis && d <= 74) S.damage(f, tg, up ? UPPER_DMG : JAB_DMG, { mod: 'gloves', kind: 'attack', sub: up ? 'uppercut' : 'jab', knock: up ? 240 : 120 });
      else S.say('miss', { src: f.id, dst: tg.id, mod: 'gloves' }); },
    ult: { name: 'Big Pull', charge: 11, cd: 45, R: PULL_R,
      cast(S, f, s) { const hit = S.enemiesIn(f.x, f.y, PULL_R, f), I = { kind: 'ult', mod: 'gloves', who: f.id, x: f.x, y: f.y, hit: hit.map(g => g.id), done: false };
        S.say('bigpull', { who: f.id, mod: 'gloves', hits: I.hit });
        I.step = (S, I, t) => { const u = t - I.t0; for (const id of I.hit) { const g = S.F[id]; if (!g.alive) continue; const d = hyp(f.x - g.x, f.y - g.y);
            if (u < PULL_T && d > 56) g.pull = { by: I, vx: (f.x - g.x) / d * 520, vy: (f.y - g.y) / d * 520 }; else if (g.pull && g.pull.by === I) g.pull = null; }
          f.ctl = u < PULL_T ? { vx: 0, vy: 0 } : null;
          if (!I.done && u >= PULL_T) { I.done = true; for (const id of I.hit) { const g = S.F[id]; if (g.alive) { if (g.pull && g.pull.by === I) g.pull = null; S.stun(f, g, PULL_STUN, { mod: 'gloves', stars: 3 }); } } }
          return u < PULL_T + .8; };
        I.snap = (I, t) => ({ mod: 'gloves', who: I.who, x: I.x, y: I.y, u: t - I.t0 });
        S.add(I); } },
    // both gloves: the front one punches (jab straight, uppercut from below), the back one guards
    hold(c, r, st) { const p = st.p, w = st.w; let ext = 0, up = 0;
      if (p >= 0) { if (p < w) ext = -.25 * (p / w); else { const q = (p - w) / (1 - w); ext = q < .25 ? -.25 + 1.25 * (q / .25) : 1 - (q - .25) / .75; } up = st.up ? 1 : 0; }
      if (st.cast > 0) { ext = .3; up = 0; }
      const fx = 1.02 * r + ext * .55 * r, fy = .24 * r - up * Math.max(0, ext) * .55 * r;
      BART.hand(c, r, -1.0 * r, .3 * r, 0, 'fist', { sleeve: '#006847', ax: -.78 * r }); c.save(); c.translate(-1.02 * r, .26 * r); glove(c, r * .95, Math.PI + .3); c.restore();
      BART.hand(c, r, fx, fy, 0, 'fist', { sleeve: '#006847' }); c.save(); c.translate(fx + .04 * r, fy); glove(c, r, -up * .9 * Math.max(0, ext), 1 + .12 * Math.max(0, ext)); c.restore();
      if (ext > .6) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .05 * r; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(fx - .6 * r, fy + k * .14 * r); c.lineTo(fx - .25 * r, fy + k * .14 * r); c.stroke(); } c.restore(); } },
    icon(c, s, t) { c.save(); c.translate(-s * .12, s * .06); glove(c, s * .55, -.4); c.restore(); c.save(); c.translate(s * .14, -s * .1); glove(c, s * .45, .5 + Math.PI); c.restore(); },
    fx(c, I, t, V) { const u = I.u; if (u > PULL_T + .8) return; const a = u < PULL_T ? 1 : 1 - (u - PULL_T) / .8;
      for (let k = 0; k < 3; k++) { const q = ((u * 2.2 + k / 3) % 1); V.floorEllipse(c, I.x, I.y, PULL_R * (1 - q), null, `rgba(120,255,160,${.7 * a * q})`, 5); }
      V.floorEllipse(c, I.x, I.y, PULL_R, `rgba(0,104,71,${.12 * a})`, `rgba(206,17,38,${.6 * a})`, 3); } });
})();
