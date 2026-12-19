// tools/arena/lib/squid_mouths.js — long_squid_final (13.12): no mouth shared by more than ~30 % of the faces in one frame (long stop-list p.7 «ЛИЦА»).
// Loaded AFTER d2/fu_face.js by the squid pages that need it (g2 tug, g3 glass, the scenes). It wraps FUF.ball: within ONE frame, a mouth kind already
// used by another ball is swapped for the next unused kind of the SAME family (calm-worried / happy / surprised-open / shouting-open), so neighbours never
// pull the same face. A ball that is speaking (window.SQUID_SPEECH, its own id, video time) keeps its mouth. Per frame: window.frame / window.shot reset the count.
(() => {
  const FAM = {
    calm: ['pressP', 'wavyP', 'flatP', 'hmP', 'tightT', 'puffP'],
    happy: ['smugP', 'smileT', 'chewT', 'puffP', 'tightT', 'pressP'],
    surprise: ['ohP', 'gaspP', 'wavyP', 'pressP', 'flatP', 'hmP'],
    shout: ['yellT', 'biteT', 'clenchP', 'gaspP', 'ohP', 'tightT'],
    joy: ['wheeP', 'laughP', 'gaspP', 'ohP', 'yellT', 'smileT'] };
  const famOf = { pressP: 'calm', wavyP: 'calm', flatP: 'calm', hmP: 'calm', tightT: 'calm', puffP: 'calm', smugP: 'happy', smileT: 'happy', chewT: 'happy',
    ohP: 'surprise', gaspP: 'surprise', yellT: 'shout', biteT: 'shout', clenchP: 'shout', wheeP: 'joy', laughP: 'joy' };
  const OPENK = new Set(['ohP', 'gaspP', 'yellT', 'biteT', 'clenchP', 'wheeP', 'laughP']);
  let used = {};
  const reset = () => { used = {}; };
  const speaking = o => { const S = window.SQUID_SPEECH; if (!S || o.t == null) return false; return S.some(l => (l.who === o.id || l.who === 'CROWD') && o.t >= l.start - .05 && o.t < l.end + .1); };
  const orig = FUF.ball;
  // only balls ON SCREEN count (36 balls drawn, 6 in frame: the off-screen ones must not use up the alternatives)
  const onScreen = (c, o) => { const m = c.getTransform(), x = o.x || 0, y = (o.y || 0) - (o.r || 0), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f, R = (o.r || 0) * Math.hypot(m.a, m.b);
    const M = 1.4 * R;   // wider than the stop-list's «centre inside ± r»: a ball at the edge must count (cloud g3 51.1 s: SE at x −68 was missed)
    return X > -M && Y > -M && X < c.canvas.width + M && Y < c.canvas.height + M; };
  FUF.ball = (c, o) => {
    // o.pool (race final 14.12): the scene gives the allowed kinds (a timed change, a crowd cycle) — take the least-used of them (ties: the pool's order), count it
    if (o && o.pool && o.pool.length && !o.noFace && !o.keyMode) { if (onScreen(c, o)) { let best = o.pool[0]; for (const k of o.pool) if ((used[k] || 0) < (used[best] || 0)) best = k;
      // race final2 14.12 (240.33 s: IN + JP both chewT, 40 %): every kind of the pool already taken → an unused closed kind of the same family
      // arena draft 15.12 (4.10 s: 7 balls, the happy family's 6 closed kinds all taken → FR + US both chewT): then any unused closed kind of any family
      if (used[best] && famOf[o.pool[0]]) { const k = FAM[famOf[o.pool[0]]].find(x => !OPENK.has(x) && !used[x]) || Object.keys(famOf).find(x => !OPENK.has(x) && !used[x]); if (k) best = k; }
      used[best] = (used[best] || 0) + 1; o = { ...o, mouth: best }; if (window.SQ_MOUTHS_DEBUG) window.SQ_MOUTHS_DEBUG.push(`${o.id}:${best}`); } return orig(c, o); }
    if (o && o.mouth && !o.noFace && !o.keyMode && onScreen(c, o)) {
      let m = o.mouth;
      // a speaker may only swap to another OPEN mouth (lip-sync stays open); a silent ball to any kind of its family
      // (in a crowd bigger than the family: the least-used kind, so no kind runs past ~1/6 of the faces)
      if (famOf[m] && used[m]) { const sp = speaking(o), pool = [...FAM[famOf[m]], ...(sp ? OPENK : [])].filter(k => !sp || OPENK.has(k));
        let best = m; for (const k of pool) if ((used[k] || 0) < (used[best] || 0)) best = k; if (best !== m) { m = best; o = { ...o, mouth: m }; } }
      used[m] = (used[m] || 0) + 1; if (window.SQ_MOUTHS_DEBUG) window.SQ_MOUTHS_DEBUG.push(`${o.id}:${m}`); }
    return orig(c, o); };
  // reset per frame: wrap window.frame / window.shot whenever the page assigns them
  for (const k of ['frame', 'shot']) { let f = window[k]; Object.defineProperty(window, k, { configurable: true, get: () => f, set: v => { f = typeof v === 'function' ? (...a) => { reset(); return v(...a); } : v; } }); }
  window.SQ_MOUTHS = { reset, FAM };
})();
