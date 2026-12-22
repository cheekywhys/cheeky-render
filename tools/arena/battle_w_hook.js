// tools/arena/battle_w_hook.js — WEAPON MODULE «Крюк» (France). Attack: throw the hook on a chain (CHAIN_V u/s, up to CHAIN_MAX): the FIRST ball it meets takes HOOK_DMG
// and is dragged to the thrower at CHAIN_V; a miss reels back empty. Aim: where the target will be when the hook gets there (its velocity × flight time) — the same for anyone. The thrower stands while the chain is out. No ult (the owner's card: hook + sheep).
(() => {
  const { INK, TAU, lin, rad, ink, glow, STEEL, GOLD } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const CHAIN_V = 380, CHAIN_MAX = 420, HOOK_DMG = 15, R = BCORE.R;
  function hookHead(c, s, rot = 0) { c.save(); c.rotate(rot);
    const P = new Path2D(); P.moveTo(-.1 * s, -.08 * s); P.lineTo(.35 * s, -.08 * s); P.quadraticCurveTo(.75 * s, -.05 * s, .72 * s, .35 * s); P.quadraticCurveTo(.68 * s, .62 * s, .4 * s, .6 * s); P.lineTo(.5 * s, .44 * s);
    P.quadraticCurveTo(.56 * s, .2 * s, .38 * s, .1 * s); P.lineTo(-.1 * s, .08 * s); P.closePath(); c.fillStyle = lin(c, 0, -.1 * s, .7 * s, .6 * s, STEEL); c.fill(P); ink(c, .06 * s, P);
    c.beginPath(); c.arc(-.15 * s, 0, .1 * s, 0, TAU); c.lineWidth = .06 * s; c.strokeStyle = INK; c.stroke(); c.restore(); }
  function chain(c, x0, y0, x1, y1, s) { const d = hyp(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.floor(d / (s * 1.1))), ux = (x1 - x0) / d, uy = (y1 - y0) / d, an = Math.atan2(uy, ux);
    for (let i = 0; i < n; i++) { const x = x0 + ux * d * (i + .5) / n, y = y0 + uy * d * (i + .5) / n; c.save(); c.translate(x, y); c.rotate(an);
      c.beginPath(); c.ellipse(0, 0, s * .62, i % 2 ? s * .14 : s * .32, 0, 0, TAU); c.lineWidth = s * .3; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * .16; c.strokeStyle = '#C7CFDB'; c.stroke(); c.restore(); } }
  BCORE.weapon('hook', {
    name: 'Hook', rar: 'teal', kind: 'pull', range: 380, pref: 150, cd: 4.2, wind: .3, dur: .5, dmg: HOOK_DMG, knock: 0, chainV: CHAIN_V,
    strike(S, f, tg) { const d0 = hyp(tg.x - f.x, tg.y - f.y) || 1, ft = d0 / CHAIN_V, ax = tg.x + tg.vx * ft, ay = tg.y + tg.vy * ft, d = hyp(ax - f.x, ay - f.y) || 1;
      const I = { kind: 'hook', mod: 'hook', who: f.id, x: f.x, y: f.y, ux: (ax - f.x) / d, uy: (ay - f.y) / d, st: 'out', went: 0, tgt: null };
      S.say('throw', { who: f.id, mod: 'hook', at: tg.id, dist: +d.toFixed(1) });
      I.step = (S, I, t) => { const dt = BCORE.DT; if (I.st === 'coil') { const d = hyp(f.x - I.x, f.y - I.y); if (d < 12 || t - I.tEnd >= .3) { I.st = 'done'; return false; } I.x += (f.x - I.x) * .25; I.y += (f.y - I.y) * .25; return true; }
        f.ctl = I.st !== 'done' ? { vx: 0, vy: 0 } : null;
        if (!f.alive) { I.st = 'done'; f.ctl = null; }
        if (I.st === 'out') { for (let k = 0; k < 4 && I.st === 'out'; k++) { I.x += I.ux * CHAIN_V * dt / 4; I.y += I.uy * CHAIN_V * dt / 4; I.went += CHAIN_V * dt / 4;
            const g = S.ids.map(id => S.F[id]).find(g => g.alive && g !== f && !g.invis && hyp(g.x - I.x, g.y - I.y) <= R + 8);
            if (g) { I.st = 'reel'; I.tgt = g.id; I.tLatch = t; S.damage(f, g, HOOK_DMG, { mod: 'hook', kind: 'attack', knock: 0 }); S.say('latch', { who: f.id, dst: g.id, mod: 'hook', dist: +hyp(g.x - f.x, g.y - f.y).toFixed(1) }); }
            else if (I.went >= CHAIN_MAX) { I.st = 'back'; S.say('miss', { src: f.id, mod: 'hook' }); } } }
        else if (I.st === 'reel') { const g = S.F[I.tgt], d = hyp(f.x - g.x, f.y - g.y); I.x = g.x; I.y = g.y;
          if (!g.alive || d <= 2 * R + 10) { g.pull = null; I.st = 'coil'; I.tEnd = t; f.ctl = null; I.x = (I.x + f.x) / 2; I.y = (I.y + f.y) / 2; S.say('reeled', { who: f.id, dst: g.id, mod: 'hook' }); }
          else { g.pull = { by: I, vx: (f.x - g.x) / d * CHAIN_V, vy: (f.y - g.y) / d * CHAIN_V }; g.act = null; } }
        else if (I.st === 'back') { const d = hyp(f.x - I.x, f.y - I.y); if (d < 20) { I.st = 'done'; I.tEnd = t; f.ctl = null; } else { I.x += (f.x - I.x) / d * CHAIN_V * dt; I.y += (f.y - I.y) / d * CHAIN_V * dt; } }
        return I.st !== 'done'; };
      I.snap = (I, t) => ({ mod: 'hook', who: I.who, x: I.x, y: I.y, st: I.st, tgt: I.tgt, ux: I.ux, uy: I.uy });
      S.add(I); },
    ult: null,
    hold(c, r, st) { const out = st.own && st.own.st !== 'done', p = st.p; const a = out ? -.2 : p >= 0 && p < st.w ? -.4 - 1.6 * (p / st.w) : -.4 + .06 * sin(st.t * 2);
      const hx = 1.0 * r, hy = .22 * r;
      if (!out) { c.save(); c.translate(hx, hy); c.rotate(a); chain(c, 0, 0, .55 * r, 0, .16 * r); c.translate(.62 * r, 0); hookHead(c, .55 * r, -.2); c.restore();
        c.save(); c.translate(hx - .1 * r, hy + .3 * r); for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, k * .05 * r, .22 * r, .1 * r, 0, 0, TAU); c.lineWidth = .07 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .035 * r; c.strokeStyle = '#C7CFDB'; c.stroke(); } c.restore(); }
      BART.hand(c, r, hx, hy, a + Math.PI / 2, 'grip', { sleeve: '#0055A4' }); },
    icon(c, s, t) { c.save(); chain(c, -s * .4, s * .34, -s * .02, -s * .02, s * .07); c.translate(-s * .02, -s * .1); hookHead(c, s * .55, -.5); c.restore(); },
    // the chain from the thrower's hand to the hook (V.handOf gives the world-screen point of a fighter's hand)
    fx(c, I, t, V) { if (I.st === 'done') return; const h = V.handOf(I.who, t), q = V.p(I.x, I.y, 26);
      c.save(); chain(c, h.x, h.y, q.x, q.y, 9); c.translate(q.x, q.y); hookHead(c, 30, Math.atan2(I.uy * .62, I.ux) + (I.st === 'back' ? Math.PI : 0) - .4); c.restore(); } });
})();
