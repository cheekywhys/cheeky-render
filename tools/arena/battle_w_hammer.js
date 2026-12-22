// tools/arena/battle_w_hammer.js — WEAPON MODULE «Молот» (Ukraine in long_arena_probe). Attack: an overhead smash. ULT «Earth Slam»: a jump (1.3 s in the air),
// a smash into the ground, a shock wave: EVERY enemy within SLAM_R of the landing point takes SLAM_DMG and is stunned SLAM_STUN s (constants — same for anyone).
(() => {
  const { INK, TAU, lin, rad, ink, glow, STEEL, WOOD, GOLD, swing, trail, hexA } = BART, sin = Math.sin, cos = Math.cos;
  const SLAM_R = 170, SLAM_DMG = 140, SLAM_STUN = 1.8, JUMP_T = 1.3, JUMP_H = 120, JUMP_MAX = 520;
  function head(c, r, t) {   // the hammer's head at the end of the handle (x along the handle), a blue-and-yellow ribbon wrap on the handle's neck
    const L = 1.32 * r, hw = .3 * r, hl = .62 * r;
    const P = new Path2D(); P.roundRect(L - hw, -hl / 2, 2 * hw, hl, .07 * r);
    c.fillStyle = lin(c, L - hw, 0, L + hw, 0, STEEL); c.fill(P); ink(c, .05 * r, P);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(L - hw * .7, -hl / 2 + .05 * r, hw * .28, hl - .1 * r);
    for (const s of [-1, 1]) { const Q = new Path2D(); Q.roundRect(L - hw - .04 * r, s * hl / 2 - (s > 0 ? .1 : 0) * r, 2 * hw + .08 * r, .1 * r, .03 * r); c.fillStyle = lin(c, L - hw, 0, L + hw, 0, GOLD); c.fill(Q); ink(c, .035 * r, Q); }
    c.save(); c.translate(L, 0); c.fillStyle = '#FFD700'; c.beginPath(); c.arc(0, 0, .11 * r, 0, TAU); c.fill(); ink(c, .03 * r); c.fillStyle = '#0057B7'; c.beginPath(); c.arc(0, 0, .06 * r, 0, TAU); c.fill(); c.restore();
    // ribbons fluttering from the neck
    for (const [k, col] of [[0, '#0057B7'], [1, '#FFD700']]) { const w = sin(t * 8 + k * 1.6); c.beginPath(); c.moveTo(L - hw - .02 * r, k * .06 * r); c.quadraticCurveTo(L - hw - .35 * r, (.12 + .1 * w + k * .05) * r, L - hw - .62 * r, (.18 + .16 * w + k * .08) * r);
      c.lineWidth = .1 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = .065 * r; c.strokeStyle = col; c.stroke(); } }
  function handle(c, r) { const P = new Path2D(); P.roundRect(-.28 * r, -.07 * r, 1.36 * r, .14 * r, .07 * r); c.fillStyle = lin(c, 0, -.07 * r, 0, .07 * r, WOOD); c.fill(P); ink(c, .04 * r, P);
    c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = .02 * r; for (let x = 0; x < 1; x += .14) { c.beginPath(); c.moveTo(x * r, -.07 * r); c.lineTo(x * r + .06 * r, .07 * r); c.stroke(); } }
  BCORE.weapon('hammer', {
    name: 'Hammer', rar: 'blue', kind: 'melee', range: 76, pref: 66, cd: 1.25, wind: .38, dur: .78, dmg: 22, knock: 190,
    ult: { name: 'Earth Slam', charge: 8.5, cd: 40, R: SLAM_R, dmg: SLAM_DMG, stun: SLAM_STUN,
      cast(S, f, s) { const g = typeof s.at === 'string' ? S.F[s.at] : s.at, d = Math.hypot(g.x - f.x, g.y - f.y), k = Math.min(1, JUMP_MAX / Math.max(1, d));
        const I = { kind: 'ult', mod: 'hammer', who: f.id, sx: f.x, sy: f.y, px: f.x + (g.x - f.x) * k, py: f.y + (g.y - f.y) * k, landed: false, tl: 0 };
        I.step = (S, I, t) => { const u = (t - I.t0) / JUMP_T;
          if (u < 1) { f.ctl = { vx: (I.px - I.sx) / JUMP_T, vy: (I.py - I.sy) / JUMP_T }; f.air = 4 * JUMP_H * u * (1 - u); f.act = null; return true; }
          if (!I.landed) { I.landed = true; I.tl = t; f.ctl = null; f.air = 0; f.x = I.px; f.y = I.py;
            const hit = S.enemiesIn(I.px, I.py, SLAM_R, f); S.say('slam', { who: f.id, mod: 'hammer', x: +I.px.toFixed(1), y: +I.py.toFixed(1), hits: hit.map(g => g.id) });
            for (const g of hit) { S.damage(f, g, SLAM_DMG, { mod: 'hammer', kind: 'ult', knock: 230 }); S.stun(f, g, SLAM_STUN, { mod: 'hammer', stars: 3 }); } }
          return t - I.tl < 1.1; };
        I.snap = (I, t) => ({ mod: 'hammer', who: I.who, px: I.px, py: I.py, u: Math.min(1, (t - I.t0) / JUMP_T), land: I.landed ? t - I.tl : -1 });
        S.add(I); } },
    // ball-local, facing +x. st: { p (attack phase 0..1 or −1), w (strike moment as a phase), t, ult (own ult snap or null) }
    hold(c, r, st) { let a, fl = 0;
      if (st.ult && st.ult.land < 0) a = -2.5 + .15 * sin(st.t * 14);                                  // in the air: raised overhead
      else if (st.ult && st.ult.land < .45) { const q = Math.min(1, st.ult.land / .1); a = -2.5 + (0.75 + 2.5) * q; fl = 1 - st.ult.land / .45; }   // the smash
      else [a, fl] = swing(st.p, st.w, -1.15 + .06 * sin(st.t * 2), -2.55, .75);
      const hx = .98 * r, hy = .22 * r;
      c.save(); c.translate(hx, hy); c.rotate(a); handle(c, r); head(c, r, st.t);
      if (fl > 0) glow(c, 1.32 * r, 0, .9 * r, '#9FD3FF', .7 * fl);
      c.restore();
      if (fl > 0) { c.save(); c.translate(hx, hy); trail(c, 1.32 * r, -2.55, a, 'rgba(160,210,255,.65)', .28 * r, fl); c.restore(); }
      BART.hand(c, r, hx, hy, a + Math.PI / 2, 'grip', { sleeve: '#FFFFFF' }); },
    icon(c, s, t) { const r = s * .42; c.save(); c.rotate(-.7); c.translate(-.55 * r, 0); handle(c, r); head(c, r, t); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(190,230,255,.9)'; c.lineWidth = s * .03; for (let i = 0; i < 3; i++) { const a = .3 + i * .5; c.beginPath(); c.arc(s * .12, s * .2, s * (.3 + i * .06), a, a + .7); c.stroke(); } c.restore(); },
    // world fx of the ult: the landing marker during the jump, then the shock wave (V: the scene's projection helpers)
    fx(c, I, t, V) { if (I.land < 0) { const a = .35 + .4 * I.u; V.floorEllipse(c, I.px, I.py, SLAM_R * (.4 + .6 * I.u), 'rgba(255,215,0,' + (.25 * a) + ')', 'rgba(0,87,183,' + (.8 * a) + ')', 4); return; }
      const L = I.land; for (let k = 0; k < 3; k++) { const u = (L - k * .12) / .7; if (u <= 0 || u >= 1) continue; V.floorEllipse(c, I.px, I.py, SLAM_R * (.2 + 1.05 * u), null, `rgba(255,240,200,${(1 - u) * .95})`, 14 * (1 - u) + 3); }
      if (L < .9) { const a = 1 - L / .9; V.floorEllipse(c, I.px, I.py, SLAM_R * .55, `rgba(120,80,40,${.35 * a})`, null, 0); V.dust(c, I.px, I.py, L, 16, SLAM_R * .9, a);
        V.cracks(c, I.px, I.py, SLAM_R * .7, a, I.who); } } });
})();
