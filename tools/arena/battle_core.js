// tools/arena/battle_core.js — BATTLE ENGINE core («Арена», long_arena_probe 15.12): module registry + a deterministic 60 Hz fight simulation + the fight log.
// MODULAR: a weapon (with its ult), an artifact, an arena are separate files that register here; a new one is added as a module, nothing else changes:
//   BCORE.weapon(key, def)   def: { name, kind: 'melee'|'ranged'|'pull', range, pref, cd, wind, dur, dmg, knock, proj?, ult: { name, charge, cd, cast(S, f, arg), … },
//                                   hold(c, r, st) (hand + weapon, ball-local), icon(c, s, t), fx?(c, S, I, t, V) }
//   BCORE.artifact(key, def) def: { name, use(S, f, arg), icon(c, s, t), onHit?, onDeath?, fx? }
//   BCORE.arena(key, def)    def: { R (fight radius), gates(n) → [{x, y, a}], drawBack(c, V, t), drawFront(c, V, t) }
// RULES ARE HONEST: a module's damage is a constant of the module (same event = same result); crit = ×2 (cloak strike); HP 0 ⇔ knocked out (egg: once back).
// Whatever the script asks (who uses an ult when, whom a fighter goes for) only STARTS an action; whether it lands is geometry at that moment.
// Node or browser: everything hangs on globalThis.BCORE.
(() => {
  const G = globalThis, TAU = Math.PI * 2, hyp = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const W = {}, A = {}, AR = {};
  const R = 24, DT = 1 / 60, SPEED = 150, CRIT = 2, HP = 1000, SEP = 2 * R * 1.3, YS = .7;
  const hash = (s, k = 0) => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };

  // ---------------- the simulation
  // cfg: { arena, fighters: [{ id, weapon, artifact, gate }], plan: { id: [[t0, target | {x,y} | 'enter' | 'hold'], …] }, script: [{ t, who, use: 'ult'|'artifact', at?: {x,y} | id, tgt?: id }], T0, T1 }
  function run(cfg) {
    const AN = AR[cfg.arena], gates = AN.gates(cfg.fighters.length), S = { t: cfg.T0 || 0, F: {}, ids: [], inst: [], log: [], frames: [], R, AN, errors: [] };
    const say = (type, o) => { const e = { t: +S.t.toFixed(4), type, ...o }; S.log.push(e); return e; };
    S.say = say;
    cfg.fighters.forEach((d, i) => { const g = gates[d.gate ?? i], w = W[d.weapon];
      S.F[d.id] = { id: d.id, i, wkey: d.weapon, w, akey: d.artifact || null, art: d.artifact ? A[d.artifact] : null, x: g.x, y: g.y, vx: 0, vy: 0, kx: 0, ky: 0, hp: HP, alive: true,
        gate: g, face: 1, act: null, cdAt: 0, stunAt: -1, stunDur: 0, stunK: 0, rootAt: -1, pull: null, air: 0, invis: null, ultReady: w.ult ? w.ult.charge : Infinity, ultUsed: [], artUsed: [], koT: null, lives: 0,
        flinchAt: -9, orbit: hash(d.id) > .5 ? 1 : -1, sheepUntil: -1, lastHitAt: -9, busy: 'enter' };
      S.ids.push(d.id); });
    const F = S.F, alive = id => F[id] && F[id].alive;
    const planAt = (id, t) => { const P = cfg.plan[id] || []; let cur = P[0] && P[0][1]; for (const [a, v] of P) if (t >= a) cur = v; return cur; };
    S.stunned = (f, t = S.t) => t < f.stunAt + f.stunDur;
    S.rooted = (f, t = S.t) => t < f.rootAt;
    S.dist = (a, b) => hyp(a.x - b.x, a.y - b.y);
    S.reach = (a, b) => hyp(a.x - b.x, (a.y - b.y) * YS);   // fix1: a melee reach in the same squeezed-depth terms as the spacing (one standing behind is reached as one beside)
    S.enemiesIn = (x, y, rad, except) => S.ids.map(id => F[id]).filter(f => f.alive && f !== except && hyp(f.x - x, f.y - y) <= rad + R * .5);
    // damage: the ONLY way health changes. src may be null (environment). opt: { mod, kind, crit }
    S.damage = (src, dst, amount, opt = {}) => { if (!dst.alive) return null;
      let dmg = amount, crit = false;
      if (src && src.invis && opt.kind === 'attack') { crit = true; dmg = amount * CRIT; src.invis = null; say('reveal', { who: src.id, mod: src.akey }); }
      dst.hp = Math.max(0, dst.hp - dmg); dst.flinchAt = S.t; dst.lastHitAt = S.t;
      if (src) { const d = hyp(dst.x - src.x, dst.y - src.y) || 1, k = opt.knock ?? (src.w.knock || 140); dst.kx += (dst.x - src.x) / d * k; dst.ky += (dst.y - src.y) / d * k; }
      const e = say(crit ? 'crit' : 'hit', { src: src ? src.id : null, dst: dst.id, mod: opt.mod, kind: opt.kind, sub: opt.sub, dmg, hp: dst.hp, dist: opt.dist != null ? +opt.dist.toFixed(1) : undefined });
      if (dst.hp <= 0) ko(dst, src, opt);
      return e; };
    S.stun = (src, dst, dur, opt = {}) => { if (!dst.alive) return; dst.stunAt = S.t; dst.stunDur = dur; dst.stunK = opt.stars || 3; dst.act = null; dst.pull = null;
      say('stun', { src: src ? src.id : null, dst: dst.id, mod: opt.mod, dur: +dur.toFixed(3), stars: dst.stunK, dist: opt.dist != null ? +opt.dist.toFixed(1) : undefined }); };
    S.root = (dst, until, opt = {}) => { dst.rootAt = Math.max(dst.rootAt, until); dst.act = null; say('root', { dst: dst.id, mod: opt.mod, until: +until.toFixed(3) }); };
    function ko(f, src, opt) { if (f.art && f.art.onDeath && f.art.onDeath(S, f)) return;
      f.alive = false; f.koT = S.t; f.act = null; f.invis = null; say('ko', { who: f.id, by: src ? src.id : null, mod: opt.mod }); }
    S.add = I => { I.t0 = S.t; S.inst.push(I); return I; };
    // attacks: the weapon's own strike rule (melee: the target within reach at the strike moment; ranged / pull: a projectile that hits whatever it meets)
    function startAttack(f, tg) { f.act = { kind: 'atk', t0: S.t, tgt: tg.id, done: false, tag: 0 }; f.cdAt = S.t + f.w.cd; if (f.w.onStart) f.w.onStart(f, f.act); }
    function strike(f) { const tg = F[f.act.tgt], w = f.w; if (!tg) return;
      if (w.strike) return w.strike(S, f, tg);
      if (w.kind === 'melee') { const d = S.reach(f, tg); if (tg.alive && !tg.invis && d <= w.range + 2) S.damage(f, tg, w.dmg, { mod: f.wkey, kind: 'attack' }); else say('miss', { src: f.id, dst: tg.id, mod: f.wkey }); } }
    S.fireProj = (f, tx, ty, o) => { const d = hyp(tx - f.x, ty - f.y) || 1; return S.add({ kind: 'proj', who: f.id, mod: o.mod, x: f.x, y: f.y, x0: f.x, y0: f.y, ux: (tx - f.x) / d, uy: (ty - f.y) / d,
      speed: o.speed, maxD: o.maxD, hitR: o.hitR || R + 6, on: o.on, travelled: 0, done: false,
      step(S, I) { const n = Math.ceil(I.speed * DT / 8); for (let k = 0; k < n && !I.done; k++) { I.x += I.ux * I.speed * DT / n; I.y += I.uy * I.speed * DT / n; I.travelled += I.speed * DT / n;
          const hit = S.ids.map(id => F[id]).find(g => g.alive && !g.invis && g.id !== I.who && hyp(g.x - I.x, g.y - I.y) <= I.hitR);
          if (hit) { I.done = true; I.hitT = S.t; I.hitId = hit.id; I.on(S, F[I.who], hit, I); }
          else if (I.travelled >= I.maxD || hyp(I.x, I.y) > AN.R + 40) { I.done = true; I.hitT = S.t; S.say('miss', { src: I.who, mod: I.mod }); } }
        return !I.done || S.t - I.hitT < .35; }, snap: I => I.done ? null : { proj: true, mod: I.mod, who: I.who, x: I.x, y: I.y, ux: I.ux, uy: I.uy, big: !!I.big } }); };
    // where a scripted use aims: a fighter (now, or LEADED by its velocity × the module's flight time if the module says so), the middle of two, an active black hole, a point
    function resolveAt(a, f, lead) { if (a == null) return null;
      if (typeof a === 'string') { const g = F[a]; if (!lead || !f.w.ult || !f.w.ult.leadV) return { x: g.x, y: g.y, id: a };
        const ft = hyp(g.x - f.x, g.y - f.y) / f.w.ult.leadV; return { x: g.x + g.vx * ft, y: g.y + g.vy * ft, id: a }; }
      if (a.mid) { const P = a.mid.map(id => F[id]); return { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }; }
      if (a.hole) { const h = S.inst.find(I => I.mod === 'staff' && I.who === a.hole); return h ? { x: h.x, y: h.y } : null; }
      return { x: a.x, y: a.y }; }
    // ---------------- the loop
    const scr = [...(cfg.script || [])].sort((a, b) => a.t - b.t); let si = 0;
    const T1 = cfg.T1;
    for (let step = 0; S.t <= T1 + 1e-9; step++, S.t = (cfg.T0 || 0) + step * DT) {
      const t = S.t;
      // 1. scripted uses (the module checks readiness itself; using an ult before it is charged is an ERROR, not a silent fix)
      while (si < scr.length && scr[si].t <= t + 1e-9) { const s = scr[si++], f = F[s.who];
        if (!f || !f.alive || S.stunned(f) || S.rooted(f)) { S.errors.push(`${t.toFixed(2)} ${s.who} cannot ${s.use} (out / stunned / rooted)`); continue; }
        if (s.use === 'ult') { if (!f.w.ult) { S.errors.push(`  has no ult`); continue; } if (t < f.ultReady - 1e-6) { S.errors.push(`${t.toFixed(2)} ${s.who} ult not ready (ready at ${f.ultReady.toFixed(2)})`); continue; }
          f.ultReady = t + f.w.ult.cd; f.ultUsed.push(t); f.act = null; const s2 = { ...s, at: resolveAt(s.at, f, s.lead) }; say('ult', { who: f.id, mod: f.wkey, name: f.w.ult.name, at: s2.at ? { x: +s2.at.x.toFixed(1), y: +s2.at.y.toFixed(1) } : undefined }); f.w.ult.cast(S, f, s2); }
        else if (s.use === 'artifact') { if (!f.art || f.artUsed.length >= (f.art.uses || 1)) { S.errors.push(`${t.toFixed(2)} ${s.who} has no artifact use left`); continue; }
          f.artUsed.push(t); say('artifact', { who: f.id, mod: f.akey, name: f.art.name }); f.art.use(S, f, s); } }
      // 2. fighters decide
      for (const id of S.ids) { const f = F[id]; if (!f.alive) continue;
        const busy = S.stunned(f) || S.rooted(f) || f.pull || f.ctl || t < f.sheepUntil; let dvx = 0, dvy = 0;
        const p = planAt(id, t);
        if (f.act && f.act.kind === 'atk') { const el = t - f.act.t0; if (!f.act.done && el >= f.w.wind) { f.act.done = true; if (!busy) strike(f); } if (el >= f.w.dur) f.act = null; }
        if (!busy) {
          if (p === 'enter' || p === 'hold' || (p && p.ring)) { const a = f.gate.a, rr = p && p.ring ? p.ring : 250, gx = Math.cos(a) * rr, gy = Math.sin(a) * rr, d = hyp(gx - f.x, gy - f.y);
            if (d > 14) { dvx = (gx - f.x) / d * SPEED * (p === 'enter' ? 1.15 : .8); dvy = (gy - f.y) / d * SPEED * (p === 'enter' ? 1.15 : .8); }
            else { const tx = -Math.sin(a) * f.orbit, ty = Math.cos(a) * f.orbit, w = Math.sin(t * 1.7 + f.i); dvx = tx * 40 * w; dvy = ty * 40 * w; }
            f.face = Math.cos(a) > 0 ? -1 : 1; f.busy = p === 'enter' ? 'enter' : 'taunt'; }
          else if (p && (typeof p === 'string' ? F[p] : p.x != null)) {
            const tg = typeof p === 'string' ? F[p] : null, tx = tg ? tg.x : p.x, ty = tg ? tg.y : p.y, d0 = hyp(tx - f.x, ty - f.y) || 1, ux = (tx - f.x) / d0, uy = (ty - f.y) / d0, d = tg && f.w.kind === 'melee' ? hyp(tx - f.x, (ty - f.y) * YS) : d0;
            const pref = tg ? (tg.alive ? f.w.pref : 0) : 0, dodge = tg && tg.alive && tg.act && tg.act.tgt === id && !tg.act.done && f.w.kind !== 'ranged';
            if (!tg || !tg.alive) { if (d > 20) { dvx = ux * SPEED; dvy = uy * SPEED; } f.busy = 'run'; }
            else if (d > pref + 12) { dvx = ux * SPEED; dvy = uy * SPEED; f.busy = 'chase'; }
            else if (d < pref - 12) { dvx = -ux * SPEED * .7; dvy = -uy * SPEED * .7; f.busy = 'back'; }
            else { if (Math.sin(t * .9 + f.i * 2.1) > .93) f.orbit = -f.orbit; dvx = -uy * f.orbit * SPEED * (dodge ? 1.05 : .42); dvy = ux * f.orbit * SPEED * (dodge ? 1.05 : .42); f.busy = dodge ? 'dodge' : 'circle'; }
            if (tg) f.face = tg.x >= f.x ? 1 : -1;
            if (tg && tg.alive && !tg.invis && !f.act && t >= f.cdAt && t >= f.sheepUntil && d <= f.w.range) startAttack(f, tg); } }
        f.dvx = dvx; f.dvy = dvy; }
      // 3. effects of modules (projectiles, ults, artifacts)
      S.inst = S.inst.filter(I => { const keep = I.step(S, I, t); if (!keep) I.t1 = t; return keep !== false; });
      // 4. motion (forced pulls first, then steering, knockback, separation, the arena wall)
      for (const id of S.ids) { const f = F[id]; if (!f.alive) { f.vx = f.vy = 0; continue; }
        let vx, vy;
        if (f.pull) { vx = f.pull.vx; vy = f.pull.vy; } else if (S.rooted(f) || S.stunned(f) || f.ctl) { vx = f.ctl ? f.ctl.vx : 0; vy = f.ctl ? f.ctl.vy : 0; } else { vx = f.dvx || 0; vy = f.dvy || 0; }
        if (t < f.sheepUntil && !f.pull) { vx *= .55; vy *= .55; }
        f.vx += (vx - f.vx) * (f.pull || f.ctl ? 1 : .2); f.vy += (vy - f.vy) * (f.pull || f.ctl ? 1 : .2);
        f.x += (f.vx + f.kx) * DT; f.y += (f.vy + f.ky) * DT; f.kx *= .88; f.ky *= .88; }
      for (let it = 0; it < 3; it++) {   // fix1: three passes (spacing + the wall), so a crowded moment settles within the frame
      for (let a = 0; a < S.ids.length; a++) for (let b = a + 1; b < S.ids.length; b++) { const f = F[S.ids[a]], g = F[S.ids[b]]; if (!f.alive || !g.alive || f.air > 20 || g.air > 20) continue;
        // fix1: centres keep ≥ SEP = 1.3 diameters (faces stay open in a scrum); a pull (hook / hole) may bring them closer — that is the grab itself
        // measured on screen-like terms (depth squeezed by YS): one ball standing behind another must stand far enough back that its face stays clear of the front ball
        const grab = (f.pull && f.pull.by && f.pull.by.mod !== 'staff') || (g.pull && g.pull.by && g.pull.by.mod !== 'staff');
        const ex = f.x - g.x, ey = (f.y - g.y) * YS, d = hyp(ex, ey), m = (grab ? 2 * R + 4 : SEP) * (it ? .975 : 1);   // later passes only fix what is still clearly short
        if (d < m && d > 1e-6) { const k = (m - d) / 2, ux = ex / d, uy = ey / d / YS; f.x += ux * k; f.y += uy * k; g.x -= ux * k; g.y -= uy * k; } }
      for (const id of S.ids) { const f = F[id]; if (!f.alive) continue; const d = hyp(f.x, f.y), lim = t < 2.5 ? AN.R + 120 : AN.R * (1 - (AN.south || 0) * Math.max(0, f.y / (d || 1))); if (d > lim) { f.x *= lim / d; f.y *= lim / d; } } }
      // 5. one frame of the record
      S.frames.push(S.ids.map(id => { const f = F[id]; return [ +f.x.toFixed(2), +f.y.toFixed(2), +f.vx.toFixed(1), +f.vy.toFixed(1), f.hp, f.alive ? 1 : 0, f.face, +f.air.toFixed(1),
        f.act ? +((t - f.act.t0) / f.w.dur).toFixed(3) : -1, f.invis ? +(t - f.invis.t0).toFixed(3) : -1, S.stunned(f) ? 1 : 0, S.rooted(f) ? 1 : 0, f.pull ? 1 : 0, f.busy || '', f.ultReady, f.act ? f.act.tag : 0, t < f.sheepUntil ? 1 : 0, f.ctl ? 1 : 0 ]; }));
      S.instFrames = S.instFrames || []; S.instFrames.push(S.inst.map(I => I.snap ? I.snap(I, t) : null).filter(Boolean));
    }
    S.T0 = cfg.T0 || 0; S.T1 = T1; S.cfg = cfg;
    return S; }

  // the record → what a scene reads (t in seconds; frames at 60 Hz)
  const COLS = ['x', 'y', 'vx', 'vy', 'hp', 'alive', 'face', 'air', 'atk', 'invis', 'stun', 'root', 'pulled', 'busy', 'ultReady', 'tag', 'sheep', 'ctl'];
  function view(S) { const N = S.frames.length, ix = t => cl(Math.round((t - S.T0) / DT), 0, N - 1);
    const at = (id, t) => { const k = S.ids.indexOf(id), row = S.frames[ix(t)][k], o = {}; COLS.forEach((c, j) => o[c] = row[j]); o.id = id; return o; };
    return { at, ix, N, insts: t => S.instFrames[ix(t)] || [], log: S.log, ids: S.ids, F: S.F }; }

  G.BCORE = { R, DT, SPEED, CRIT, HP, W, A, AR, hash, run, view, COLS,
    weapon: (k, d) => { d.key = k; W[k] = d; }, artifact: (k, d) => { d.key = k; A[k] = d; }, arena: (k, d) => { d.key = k; AR[k] = d; } };
})();
