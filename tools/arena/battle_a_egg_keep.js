// tools/arena/battle_a_egg_keep.js — add-on to the egg module (long_maze_1, 15.12). Loaded AFTER battle_a_egg.js; the core and the egg module stay as they are.
// Found: the core steps the effects with S.inst = S.inst.filter(I => I.step(…)). An effect ADDED while that filter runs (the egg starts when the last blow
// came from an arrow, a hook, a beam, a blade storm — those are effects themselves) is pushed into the old array and dropped: the ball stays at 0 hp, never
// revives (in the probe the last blow was a melee strike, so it worked). This add-on keeps such an effect: the next assignment of S.inst gets it appended.
(() => {
  const E = BCORE.A.egg, orig = E.onDeath;
  E.onDeath = (S, f) => {
    const before = new Set(S.inst), r = orig(S, f); if (!r) return r;
    const I = S.inst.find(q => !before.has(q) && q.mod === 'egg' && q.who === f.id); if (!I) return r;
    if (!S._keep) { S._keep = []; let arr = S.inst;
      Object.defineProperty(S, 'inst', { configurable: true, get: () => arr, set: v => { arr = v.concat(S._keep.filter(q => !v.includes(q) && !q._gone)); S._keep.length = 0; } }); }
    S._keep.push(I); return r; };
})();
