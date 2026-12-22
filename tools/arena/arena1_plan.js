// tools/arena/arena1_plan.js — long_maze_1, the arena 4:30–10:50 (video) = local 0…380 s (V0 = 270): the cast (the 8 who got out of the maze, their door's weapon,
// the artifact from their dead end), WHO GOES FOR WHOM WHEN (plan) and WHEN an ult / artifact is used (script). Only that: every blow, KO, revive is the engine's
// (battle_core.js, honest rules). Tuned with node tools/arena/arena1_sim.mjs until the KOs fall on the task's times.
window.ARENA1 = (() => {
  const CAST = [{ id: 'EG', weapon: 'staff', gate: 0 }, { id: 'US', weapon: 'blaster', gate: 1 }, { id: 'JP', weapon: 'katana', artifact: 'cloak', gate: 2 }, { id: 'MX', weapon: 'gloves', gate: 3 },
    { id: 'FR', weapon: 'hook', artifact: 'sheep', gate: 4 }, { id: 'AU', weapon: 'axe', artifact: 'egg', gate: 5 }, { id: 'KR', weapon: 'bow', gate: 6 }, { id: 'UA', weapon: 'hammer', gate: 7 }];
  const V0 = 270, T0 = -.5, TEND = 381;
  // segments: [from, to, what] — what = an enemy id | {x, y} | {ring: r} | 'hold'; outside every segment the fighter holds at its own gate (ring 250), taunting
  const SEG = {
    EG: [[0, 12, 'enter'], [16, 28, 'UA'], [44, 52, 'UA'], [84, 92, 'MX'], [96, 101, 'JP'], [101, 110, { x: -40, y: -170 }]],
    UA: [[0, 12, 'enter'], [16, 28, 'EG'], [44, 52, 'EG'], [62, 72, 'JP'], [112, 118, 'JP'], [126, 150, { ring: 150 }], [192, 202, 'MX'], [244, 262, 'AU']],
    US: [[0, 12, 'enter'], [16, 32, 'MX'], [40, 50, { ring: 300 }], [60, 92, 'FR'], [96, 110, { ring: 330 }], [110, 126, 'KR'], [126, 138, 'FR'], [138, 150, { x: -380, y: 140 }]],
    MX: [[0, 12, 'enter'], [16, 32, 'US'], [44, 58, 'EG'], [84, 92, 'EG'], [96, 103, 'AU'], [103, 110, { x: 330, y: 260 }], [118, 126, 'AU'], [126, 138, { x: -380, y: 140 }], [138, 150, 'US'], [150, 160, 'KR'], [190, 202, 'UA']],
    FR: [[0, 12, 'enter'], [16, 32, 'AU'], [60, 70, 'KR'], [92, 110, { ring: 430 }], [126, 138, 'US'], [138, 150, { x: -330, y: 260 }], [170, 184, 'KR'], [244, 262, 'JP'], [264, 292, 'AU']],
    AU: [[0, 12, 'enter'], [16, 32, 'FR'], [70, 92, 'US'], [96, 103, 'JP'], [103, 110, { x: -360, y: 220 }], [118, 126, 'MX'], [126, 150, { ring: 150 }], [150, 170, 'UA'], [210, 240, 'JP'], [252, 262, 'UA'], [264, 292, 'FR'], [318, 360, 'KR']],
    JP: [[0, 12, 'enter'], [16, 32, 'KR'], [62, 72, 'UA'], [74, 92, 'US'], [96, 103, 'AU'], [103, 110, { x: 380, y: -120 }], [112, 126, 'UA'], [126, 150, { ring: 150 }], [196, 240, 'AU'], [244, 262, 'FR'], [300, 316, 'KR']],
    KR: [[0, 12, 'enter'], [16, 32, 'JP'], [60, 92, 'US'], [110, 124, 'US'], [126, 150, { ring: 150 }], [150, 160, 'MX'], [186, 202, 'MX'], [314, 317, 'JP'], [318, 330, 'AU'], [330, 345, { ring: 380 }], [350, 355.4, 'AU'], [355.4, 381, { x: -171, y: -345 }]] };
  const PLAN = {};
  for (const [id, L] of Object.entries(SEG)) { const P = [[T0, 'enter']]; let last = 12;
    for (const [a, b, w] of L) { if (a > last + .01) P.push([last, 'hold']); P.push([a, w]); last = b; } P.push([last, 'hold']); PLAN[id] = P; }
  const SCRIPT = [
    { t: 50, who: 'UA', use: 'ult', at: { mid: ['EG', 'MX'] } },           // 5:20 Hammer time: stun MX + EG
    { t: 66, who: 'JP', use: 'artifact' },                                     // 5:36 invisible → the crit on UA
    { t: 72, who: 'KR', use: 'ult', at: 'US', lead: true },                    // 5:42 the long shot
    { t: 100, who: 'EG', use: 'ult', at: { mid: ['JP', 'AU'] } },             // 6:10 black hole: pulls JP, AU, MX
    { t: 105, who: 'US', use: 'ult', at: 'EG' },                               // 6:15 sky beam (fires +0.45) → EG out
    { t: 138.6, who: 'MX', use: 'ult' },                                       // 6:48 come to papa
    { t: 180, who: 'FR', use: 'artifact', tgt: 'KR' },                         // 7:30 sheep
    { t: 236.6, who: 'JP', use: 'ult' },                                       // 8:26 silent blade → AU down, egg
    { t: 289, who: 'AU', use: 'ult', tgt: 'FR' },                              // 9:19 chop chop
    { t: 314, who: 'KR', use: 'ult', at: 'JP', lead: true },                   // 9:44 headshot
    { t: 330.5, who: 'AU', use: 'ult', tgt: 'KR' },                            // 10:00.5 the chop at Korea — Korea out of reach = the dodge (the trait)
    { t: 354.2, who: 'KR', use: 'ult', at: 'AU', lead: true }];                // 10:24 the last arrow
  return { CAST, PLAN, SCRIPT, SEG, V0, T0, TEND };
})();
