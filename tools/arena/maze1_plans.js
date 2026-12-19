// tools/arena/maze1_plans.js — long_maze_1: who WANTS what and when (STORYBOARD_long_maze_1.md, the minute-by-minute breakdown). Plans only:
// the outcome comes from the rules of maze1_model.js (touch = pick, a hit drops the keys, traps work on anyone). Times are «arrive by» knobs, not teleports.
// Step kinds: go · wait · waitUntil · hit (range → bolas) · stab · snatch · grab · art · junk · build · toss · door (yield → «after you») · pass · follow · wander.
window.MAZE1_PLANS = (H, info) => {
  const C = (i, j, dx = 0, dy = 0) => ({ x: H.cx(i) + dx, y: H.cy(j) + dy });
  const cellIs = (b, i, j) => { const c = H.cellOf(b.x, b.y); return c[0] === i && c[1] === j; };
  const loose = (K, col) => !K[col].holder && !K[col].used;
  const PIS = H.trapOf('pistons'), VOL = H.trapOf('volley'), ROCK = H.trapOf('rock'), SPK = H.trapOf('spikes');
  const downStart = t => { const u = ((t - PIS.ph) % PIS.per + PIS.per) % PIS.per; return u > PIS.up + .05 && u < PIS.up + .3; };
  const P = {
    // ---- RUSSIA: grabs the first key (0:03), knocked by USA; wants ALL keys: red, green, purple; «Three keys! All mine!» (1:42) → stab + hit → zero
    RU: [['go', C(4, 3), 0, 'run', { arrive: 2.7 }], ['go', C(2, 3), 105, 'carry'],
      ['wait', .7, 'angry'], ['wander', 36, 130, { area: [1, 0, 6, 4] }],
      ['grab', 'red', 140, { act: 'grab' }], ['wait', 1.2, 'celebrate'], ['wander', 58, 140, { area: [5, 0, 10, 2] }],
      ['grab', 'green', 140, { act: 'grab' }], ['wait', 1.2, 'celebrate'], ['wander', 89, 140, { area: [1, 0, 9, 4] }],
      ['grab', 'purple', 140, { act: 'grab' }], ['wait', .6, 'celebrate'], ['go', C(6, 3, -26, -8), 0, 'celebrate', { arrive: 101.5 }],
      ['waitUntil', B => B.RU.keys.length === 0, 'celebrate'], ['wait', 4, 'angry'], ['wander', 150, 120, { area: [3, 2, 11, 5] }],
      ['wander', 190, 120, { area: [6, 2, 12, 5] }], ['go', C(11, 6, 0, -8), 0, 'sad', { arrive: 197, wet: true, noPanic: true }], ['wait', 99, 'sad', { until: 219, noPanic: true }],
      ['go', C(12, 6, -30, 0), 0, 'angry', { arrive: 223, wet: true, noPanic: true }], ['waitUntil', B => B.UA.keys.includes('blue') && B.UA.x < H.cx(13) - 20, 'ambush', { noPanic: true }],
      ['hit', 'UA', 230, { wet: true }], ['wait', 99, 'angry', { noPanic: true }]],
    // ---- USA: trails Russia and shoves him (0:04, the strong push); later takes the yellow key while BR and AR fight (1:14) → out by the yellow door
    US: [['go', C(5, 3, 40, 0), 0, 'run', { arrive: 2.9 }], ['waitUntil', B => B.RU.keys.length > 0, 'ambush'], ['hit', 'RU', 235], ['wait', .9, 'smug'],
      ['wander', 64, 150, { area: [5, 0, 10, 4] }], ['go', C(7, 1, 0, 12), 0, 'ambush', { arrive: 72 }],
      ['waitUntil', (B, t, K) => loose(K, 'yellow') && K.yellow.z < 4 && B.BR.mode !== 'run' && t > 74, 'ambush'], ['grab', 'yellow', 220, { act: 'grab' }], ['wait', .6, 'smug'],
      ['door', 'yellow', 170]],
    // ---- BRAZIL: round by row 4, catches the rolling yellow key («A gift!»); bolas'd by AR (0:18); chases AR; hits him at the yellow door (1:10) → loses to USA
    BR: [['go', C(2, 3, 6, 26), 0, 'run', { arrive: 3.1, max: 240 }], ['waitUntil', (B, t, K) => !K.yellow.holder && t > 3, 'ambush'], ['grab', 'yellow', 210, { act: 'grab', until: 9 }],
      ['wait', 2, 'celebrate'], ['wait', 99, 'smug', { until: 17.5 }],
      ['wait', .8, 'angry'], ['follow', 'AR', 0, 150, 67, { gap: 70 }], ['go', C(6, 1, 0, 20), 0, 'chase', { arrive: 73.5 }],
      ['hit', 'AR', 215], ['grab', 'yellow', 190, { act: 'grab', until: 80 }], ['wait', 1.5, 'angry'],
      ['wander', 150, 130, { area: [8, 1, 13, 5] }], ['wander', 190, 130, { area: [6, 2, 12, 5] }], ['go', C(11, 6, 36, 6), 0, 'sad', { arrive: 197, wet: true, noPanic: true }], ['wait', 99, 'sad', { until: 210, noPanic: true }],
      ['go', C(10, 6, 30, 0), 120, 'run', { wet: true }], ['wait', 99, 'raft', { noPanic: true }]],
    // ---- EGYPT: calm, the glowing footprints show the way: orange key → orange door, out first (0:40)
    EG: [['wait', 8, 'calm'], ['grab', 'orange', 72, { act: 'calm' }], ['wait', 1, 'smug'], ['door', 'orange', 0, 'calm', { arrive: 37.2, min: 62 }]],
    // ---- NIGERIA: the fastest (trail); «Fastest in Africa!» → straight into the spikes (0:50)
    NG: [['wander', 44.5, 235, 'sprint', { area: [7, 2, 13, 6] }], ['go', { x: SPK.end[0], y: SPK.end[1] }, 0, 'sprint', { arrive: 49.6, pocket: true, min: 200, max: 330 }]],
    // ---- ARGENTINA: bolas from afar on Brazil (0:18), takes the key and runs; at the yellow door Brazil hits him (1:10) → bolas again → «Hey!»
    AR: [['wander', 12, 150, { area: [3, 3, 6, 5] }], ['go', C(3, 4, 0, 18), 0, 'run', { arrive: 16.2 }], ['hit', 'BR', 170, { range: 150 }], ['waitUntil', (B, t, K) => loose(K, 'yellow') || t > 22, 'grab'], ['grab', 'yellow', 190, { act: 'grab', until: 26 }], ['wait', 1, 'celebrate'],
      ['wander', 63, 165, { from: 'BR', act: 'carry' }], ['go', C(6, 0, -10, 0), 0, 'carry', { arrive: 72.5 }], ['waitUntil', B => B.AR.hitBy === 'BR', 'smug'],
      ['hit', 'BR', 200, { range: 170, until: 85 }], ['wait', 1.5, 'angry'],
      ['wander', 150, 130, { area: [8, 1, 13, 5] }], ['wander', 200, 130, { area: [6, 2, 12, 5] }], ['go', C(10, 6, -30, 0), 140, 'run', { wet: true }], ['wait', 99, 'raft', { noPanic: true }]],
    // ---- KOREA: counts the keys, «Shortest path: left, left, right.» (1:00), cyan key → cyan door (1:35)
    KR: [['wander', 52, 140, { area: [8, 2, 13, 6] }], ['go', C(10, 3), 0, 'calm', { arrive: 57 }], ['wait', 4, 'smug'], ['grab', 'cyan', 150, { act: 'grab' }], ['wait', 99, 'smug', { until: 82 }],
      ['door', 'cyan', 0, 'calm', { arrive: 91.5, min: 70 }]],
    // ---- MEXICO: the ambush pair with Italy (1:06); hits Russia (1:44); at the red door jump-grabs the key from Italy (2:02) → out
    MX: [['wander', 60, 145, { area: [0, 3, 6, 6] }], ['go', C(2, 4, 20, 0), 0, 'run', { arrive: 64 }], ['wait', 99, 'smug', { until: 72, face: 'IT' }],
      ['wander', 96, 140, { area: [1, 2, 6, 5] }], ['go', C(6, 2, 0, 0), 0, 'ambush', { arrive: 101 }], ['waitUntil', (B, t) => B.RU.keys.length <= 2 && t > 103.4, 'ambush'], ['hit', 'RU', 210],
      ['wait', .6, 'smug'], ['go', C(1, 1, -22, 22), 0, 'ambush', { arrive: 111 }], ['waitUntil', B => B.IT.keys.includes('red'), 'ambush'], ['snatch', 'IT', 240, { wet: true, noPanic: true }], ['wait', .5, 'smug', { noPanic: true }],
      ['door', 'red', 160, { wet: true }]],
    // ---- FRANCE: the musketeer: stab knocks ONE key out of Russia (1:43); takes the sheep from the yogi's dead end over the rock (2:40); through the door Canada opened (2:50)
    FR: [['wander', 96, 145, { area: [7, 2, 13, 5] }], ['go', C(7, 3, 10, 0), 0, 'ambush', { arrive: 100 }], ['waitUntil', (B, t) => t > 102.6, 'ambush'], ['stab', 'RU', 170],
      ['wait', 1, 'smug'], ['wander', 150, 140, { area: [5, 2, 11, 5] }], ['go', C(5, 3, 0, 0), 0, 'run', { arrive: 156.5 }], ['waitUntil', B => B.IN.mode === 'dead', 'wait'],
      ['wait', 1.2, 'wait'], ['art', 'sheep', 170], ['wait', .8, 'celebrate'], ['go', C(12, 1, -36, 16), 0, 'run', { arrive: 168.5, wet: true }],
      ['waitUntil', (B, t, K) => K.green.used && B.CA.mode === 'run', 'wait', { noPanic: true }], ['pass', 'green', 200, { wet: true }]],
    // ---- JAPAN: sneaks (half-seen in the hedge shade), times the pistons, takes the invisibility cloak (1:22); invisible, takes the purple key (1:44); appears at the purple door (3:05)
    JP: [['wander', 70, 130, { area: [8, 1, 13, 4] }], ['go', C(10, 2, -14, 0), 0, 'sneak', { arrive: 79, pocket: [[10, 2]] }], ['waitUntil', (B, t) => downStart(t), 'sneak'],
      ['art', 'cloak', 175, { act: 'sneak' }], ['wait', .6, 'celebrate'], ['waitUntil', (B, t) => downStart(t), 'sneak'], ['go', C(9, 2), 175, 'sneak', { pocket: [[10, 2], [11, 2], [12, 2]] }],
      ['go', C(5, 3, 10, 20), 0, 'sneak', { arrive: 101.5 }], ['waitUntil', (B, t, K) => loose(K, 'purple') && t > 102, 'sneak'], ['grab', 'purple', 200, { act: 'sneak' }],
      ['wander', 175, 120, { area: [3, 2, 11, 5], act: 'sneak' }], ['door', 'purple', 0, 'sneak', { arrive: 183.5, wet: true }]],
    // ---- ITALY: the ambush pair; hits Ukraine at the red door (1:59) and grabs the key — Mexico jump-grabs it; Ukraine's revenge hit bounces off the shield (2:12)
    IT: [['wander', 60, 130, { area: [0, 3, 6, 6] }], ['go', C(2, 4, -26, 0), 0, 'run', { arrive: 64 }], ['wait', 99, 'smug', { until: 72, face: 'MX' }],
      ['wander', 96, 130, { area: [1, 2, 6, 5] }], ['go', C(6, 1, 0, 0), 0, 'ambush', { arrive: 101 }], ['wait', 99, 'ambush', { until: 105.5 }],
      ['go', C(1, 1, -16, -22), 0, 'ambush', { arrive: 111.5 }], ['waitUntil', B => B.UA.keys.includes('red') && Math.hypot(B.UA.x - B.IT.x, B.UA.y - B.IT.y) < 120, 'ambush'], ['hit', 'UA', 230],
      ['grab', 'red', 200, { act: 'grab', until: 126, wet: true, noPanic: true }], ['wait', 2.5, 'angry', { noPanic: true }], ['wait', 99, 'proud', { until: 137 }], ['wander', 168, 120, { area: [1, 2, 7, 5] }],
      ['go', C(8, 5, -20, 0), 0, 'sad', { arrive: 174 }], ['wait', 99, 'sad', { until: 182 }], ['wander', 240, 120, { area: [5, 2, 11, 5] }]],
    // ---- CANADA: polite («After you!» 0:30, «Please be careful!» 1:28); takes the green key (1:44); opens the green door and lets France through (2:50); slides on the water, hands Ukraine the blue key (3:50)
    CA: [['wander', 25, 140, { area: [8, 2, 13, 5] }], ['go', C(10, 3, 0, 18), 0, 'run', { arrive: 29.4 }], ['wait', 2.4, 'polite', { face: 'SE' }], ['follow', 'SE', 0, 120, 36, { gap: 40, act: 'run' }],
      ['wander', 82, 140, { area: [5, 3, 11, 6] }], ['go', C(6, 6, 0, 0), 0, 'run', { arrive: 86 }], ['wait', 99, 'polite', { until: 92, face: 'AU' }],
      ['go', C(6, 4, -4, 18), 0, 'run', { arrive: 101 }], ['waitUntil', (B, t, K) => loose(K, 'green') && t > 103.6, 'wait'], ['grab', 'green', 200, { act: 'grab' }], ['wait', 1, 'celebrate'],
      ['wander', 160, 130, { area: [8, 1, 13, 4] }], ['door', 'green', 0, 'polite', { arrive: 166.6, yield: true, wet: true }], ['wait', 4, 'polite', { noPanic: true }], ['wait', 3, 'sad'],
      ['wander', 214, 130, { area: [8, 1, 13, 5] }], ['go', C(10, 6, 20, -6), 0, 'skate', { arrive: 220, wet: true }], ['waitUntil', (B, t, K) => loose(K, 'blue') && K.blue.z < 4 && B.UA.hitBy === 'RU', 'skate'],
      ['grab', 'blue', 210, { act: 'skate', wet: true }], ['go', B => ({ x: B.UA.x, y: B.UA.y }), 190, 'skate', { near: 84, wet: true }], ['toss', 'UA'], ['wait', 99, 'polite']],
    // ---- SWEDEN: «Which way?» (0:30); collects junk (1:55); with Italy (2:55); builds the flat-pack raft (3:30)
    SE: [['wander', 25, 140, { area: [8, 2, 13, 5] }], ['go', C(10, 3, -18, -4), 0, 'run', { arrive: 29 }], ['wait', 2.6, 'idle', { face: 'CA' }], ['go', C(11, 4), 120, 'run'],
      ['wander', 108, 135, { area: [5, 3, 12, 6] }], ['go', C(9, 6, 0, -30), 0, 'run', { arrive: 112.5 }], ['junk', 0, 110], ['junk', 1, 100], ['junk', 2, 100], ['wait', 99, 'proud', { until: 120 }],
      ['wander', 170, 130, { area: [5, 2, 11, 5] }], ['go', C(8, 5, 20, 0), 0, 'run', { arrive: 174 }], ['wait', 99, 'talk', { until: 182, face: 'IT' }],
      ['wander', 200, 120, { area: [6, 2, 11, 5] }], ['go', C(10, 6, 0, 0), 0, 'run', { arrive: 207, wet: true }], ['build', 1.6, { noPanic: true }], ['wait', 99, 'raft', { noPanic: true }]],
    // ---- INDIA: «Breathe.» (0:55); «That's trash.» (1:55); floats over the spikes to the sheep — the rock (2:35)
    IN: [['wander', 50, 120, { area: [5, 3, 11, 6] }], ['go', C(8, 5, 0, 0), 0, 'calm', { arrive: 54 }], ['wait', 99, 'calm', { until: 60 }],
      ['wander', 108, 120, { area: [5, 3, 11, 6] }], ['go', C(8, 6, 0, -10), 0, 'calm', { arrive: 113 }], ['wait', 99, 'calm', { until: 120, face: 'SE' }],
      ['wander', 140, 115, { area: [3, 2, 8, 5] }], ['go', C(4, 2, 10, 0), 0, 'float', { arrive: 151.5, pocket: [[4, 2]] }], ['wait', 99, 'float', { until: 153.6 }],
      ['go', C(2, 2), 52, 'float', { pocket: [[4, 2], [3, 2], [2, 2]] }]],
    // ---- AUSTRALIA: «Danger that way? Good.» (1:28); steps on the plate, senses it, jumps back, the volley fires on nothing; egg + pink key (2:22); out (3:12)
    AU: [['wander', 80, 140, { area: [5, 3, 11, 6] }], ['go', C(5, 6, 0, 0), 0, 'run', { arrive: 86 }], ['wait', 99, 'smug', { until: 92, face: 'CA' }],
      ['wander', 136, 140, { area: [5, 3, 12, 6] }], ['go', C(4, 5, -6, 0), 0, 'run', { arrive: 140.5, pocket: [[4, 5]] }],
      ['go', { x: VOL.zone.x1 + 12, y: H.cy(5) }, 70, 'run', { pocket: [[4, 5], [3, 5]] }], ['go', C(4, 5, 16, 0), 260, 'sense', { pocket: [[4, 5], [3, 5]] }], ['wait', 1.6, 'sense'],
      ['art', 'egg', 120], ['wait', 1.2, 'celebrate'], ['go', C(5, 6, 0, 0), 120, 'carry', { pocket: [[2, 5], [3, 5], [4, 5]] }],
      ['wander', 182, 120, { area: [3, 2, 9, 5], act: 'carry' }], ['door', 'pink', 0, 'carry', { arrive: 188.5, wet: true }]],
    // ---- UKRAINE: catches the red key (1:44); knocked at the red door (1:59) — up twice as fast («Again?!»); hits Italy (shield); takes the last key (3:40),
    //      knocked by Russia, Canada brings it back over the water → out in the last seconds (3:58)
    UA: [['wander', 96, 145, { area: [1, 3, 6, 6] }], ['go', C(7, 4, 10, 10), 0, 'run', { arrive: 101 }], ['waitUntil', (B, t, K) => loose(K, 'red') && t > 103.6, 'wait'], ['grab', 'red', 200, { act: 'grab' }],
      ['wait', 1.5, 'celebrate'], ['go', C(1, 3, 0, 0), 0, 'carry', { arrive: 114 }], ['door', 'red', 0, 'carry', { arrive: 121 }],
      ['wait', 3.2, 'angry'], ['hit', 'IT', 200, { until: 140 }], ['wait', 1.5, 'angry'],
      ['wander', 219.5, 130, { area: [3, 2, 11, 5] }], ['grab', 'blue', 150, { act: 'run', wet: true, noPanic: true }], ['go', C(12, 6, 0, 0), 120, 'carry', { wet: true, noPanic: true }], ['door', 'blue', 120, 'carry', { wet: true }],
      ['wait', .3, 'angry', { noPanic: true }], ['waitUntil', (B, t, K) => K.blue.tossBy === 'CA', 'wait', { noPanic: true }], ['grab', 'blue', 160, { act: 'grab', wet: true, noPanic: true }], ['wait', 99, 'celebrate', { until: 232.5, noPanic: true }], ['door', 'blue', 0, 'carry', { arrive: 235.5, wet: true, min: 40 }]] };
  return P; };
