// tools/arena/rounds/long_lifts_1_scheme.mjs — «ЛИФТЫ НАД ПРОПАСТЬЮ» (long_lifts_1): the approved scheme (notes/lifts/Lifty_skhema_rolika.md,
// owner 12.12: Mexico jumps first and passes the volcano honestly; Korea is shoved off column 3 by NIGERIA — «Move!» / «My spot!») as
// input for tools/arena/lifts_plan.mjs. Columns here are 0-based (col 0 = К1). Items are in LAUNCH order.
//   out: pass | crack | tip | sink | slip | threat (the world threat) | pushed (shoved off by the host) | lunge (lunges at the host, who
//   hops — and falls himself); fallAt = the wished game time of the fall (the planner takes the first honest route that comes near it);
//   at = earliest launch (passers); dwell {col: [min, max]} s on a column; offs {col: px} the landing spot; guestOf = lands on that
//   ball's platform (scuffle) guestWin s after it; empty = the threat once on EMPTY platforms at the start of the world.
export const SCHEME = {
  volcano: { seed: 11, dur: 170, phase: [33.7, -192.8, 446.6, 69.8], emptySplash: [{ col: 2, t: 3.6 }], chute: ['US'],
    items: [
      { id: 'MX', out: 'pass', at: .4, ledgeWait: [0, 0], first: { plat: '0:0', off: -80, T: .75 }, dwell: { 0: [2.0, 4.5] } },   // the hook: «чудом успевает»
      { id: 'SE', out: 'crack', col: 0, fallAt: 7, near: ['MX'] },
      { id: 'JP', out: 'pass', at: 6 },
      { id: 'PT', out: 'threat', col: 1, fallAt: 18 },
      { id: 'CH', out: 'pass', at: 12 },
      { id: 'KE', out: 'tip', col: 2, fallAt: 30, wait: [2.6, 10.0], reach: 110 },          // the coward: «No! No!»
      { id: 'CA', out: 'pass', at: 20 },
      { id: 'LK', out: 'pass', at: 25 },
      { id: 'DE', out: 'crack', col: 1, fallAt: 40 },
      { id: 'MA', out: 'pass', at: 34 },
      { id: 'EG', out: 'sink', col: 1, fallAt: 50, wait: [2.0, 6.0], down: 200 },
      { id: 'ZA', out: 'pass', at: 43 },
      { id: 'US', out: 'threat', col: 2, fallAt: 60 },                           // lava → the parachute in soot (joke ×1)
      { id: 'IN', out: 'tip', col: 0, fallAt: 64, wait: [8, 14] },   // frozen on К1 while the lift carries her up (shown in 2 short looks),
      { id: 'JM', out: 'pass', at: 54 },
      { id: 'NG', out: 'pass', at: 64, dwell: { 2: [3.0, 4.4] }, offs: { 2: 44 } },   // «My spot!» — waits on К3 for Korea
      { id: 'KR', out: 'pushed', col: 2, near: ['NG'], guestOf: 'NG', guestWin: [.7, 1.4], offs: { 2: -46 }, dwell: { 0: [.4, 3], 1: [.4, 3] } },   // scuffle №1 (К3): «Move!»
      { id: 'GB', out: 'pass', at: 66 },
      { id: 'FR', out: 'pass', at: 76 },
      { id: 'GR', out: 'crack', col: 2, fallAt: 89 },
      { id: 'AR', out: 'pass', at: 82 },
      { id: 'UA', out: 'pass', at: 88 },
      { id: 'TR', out: 'threat', col: 0, fallAt: 99 },
      { id: 'VN', out: 'sink', col: 1, fallAt: 109, wait: [2.0, 6.0], down: 200 },
      { id: 'BT', out: 'pass', at: 104 },
      { id: 'SA', out: 'crack', col: 0, fallAt: 118 },
      { id: 'CN', out: 'threat', col: 3, fallAt: 128 },                          // «So close!» — lava right at the shore
      { id: 'MN', out: 'tip', col: 2, fallAt: 125, wait: [2.5, 10.0], reach: 110 },
      { id: 'ES', out: 'crack', col: 1, fallAt: 144 },
      { id: 'PH', out: 'threat', col: 3, fallAt: 152 },
      { id: 'BR', out: 'pass', at: 146 },                                         // «Where's Brazil? Ah, there she is!» …
      { id: 'NP', out: 'pass', at: 148 } ] },                                     // … and Nepal passes quietly behind her
  jungle: { seed: 23, dur: 108, phase: [20, -150, 400, 60], empty: [{ t: 2.5, band: 'mid', dir: 1 }],
    queue: ['FR', 'GB', 'CH', 'AR', 'CA', 'JM', 'BT', 'MX', 'UA', 'LK', 'MA', 'NG', 'ZA', 'JP', 'NP', 'BR'],
    items: [
      { id: 'FR', out: 'threat', col: 0, fallAt: 14, dir: 1 },                   // the first flock
      { id: 'GB', out: 'pass', at: 46 },
      { id: 'CH', out: 'threat', col: 1, fallAt: 27, inFlight: true, dwell: { 1: [2.6, 4.2] } },   // the calculator: jumps «by the numbers» into the flock
      { id: 'AR', out: 'pass', at: 19 },
      { id: 'JM', out: 'pass', at: 30, H: 150 },                                  // CA lets them go first («After you…»): they jump over him
      { id: 'BT', out: 'pass', at: 33, H: 150 },
      { id: 'CA', out: 'tip', col: 0, fallAt: 44, wait: [5, 9], ledgeWait: [0, 4] },
      { id: 'MX', out: 'threat', col: 2, fallAt: 57 },                           // parrots → the crocodile snaps past (joke ×1)
      { id: 'UA', out: 'pass', at: 47 },
      { id: 'LK', out: 'sink', col: 1, fallAt: 70, wait: [3.2, 5.8], down: 220, offs: { 1: 40 } },   // scuffle №2 (К2): Morocco lunges, Sri Lanka hops …
      { id: 'MA', out: 'lunge', col: 1, near: ['LK'], guestOf: 'LK', guestWin: [.4, 1.2], offs: { 1: -46 } },   // … Morocco slides off himself; Sri Lanka then sinks
      { id: 'NG', out: 'tip', col: 2, fallAt: 80, wait: [2.0, 8.0], reach: 110 },
      { id: 'ZA', out: 'threat', col: 3, fallAt: 90 },                           // parrots right at the shore
      { id: 'JP', out: 'pass', at: 88 },                                          // «Japan, smooth as always.» …
      { id: 'NP', out: 'pass', at: 90 },                                          // … Nepal behind her
      { id: 'BR', out: 'pass', at: 93 } ] },
  ice: { seed: 5, dur: 88, phase: [-40, 100, 300, -120], empty: [{ t: 2.5, col: 1 }],
    items: [
      { id: 'JM', out: 'slip', col: 0, fallAt: 12, slips: { 0: 1 } },           // «Ice? Nobody told me about ice!»
      { id: 'GB', out: 'threat', col: 2, fallAt: 26, reach: 115 },                           // the icicle → pops up as an icicle (joke ×1)
      { id: 'JP', out: 'pass', at: 18 },
      { id: 'BR', out: 'pass', at: 33, dwell: { 0: [.3, .8], 1: [.3, .8], 2: [.3, .8] } },   // samba on ice: quick and in rhythm
      { id: 'AR', out: 'slip', col: 1, fallAt: 50 },                             // tries Brazil's dance — slides off
      { id: 'UA', out: 'threat', col: 1, fallAt: 63, reach: 115 },
      { id: 'NP', out: 'pass', at: 67, offs: { 0: 15, 1: 15, 2: 15 }, slips: { 0: 1, 1: 1, 2: 1 } },        // neighbours: Nepal and Bhutan on one floe …
      { id: 'BT', out: 'slip', col: 2, near: ['NP'], guestOf: 'NP', guestWin: [.15, .65], follow: true, offs: { 0: -75, 1: -75, 2: -75 }, slips: { 0: 1, 1: 1, 2: 1 }, gap: .35, H: 140 } ] },   // … Bhutan slides off: «Go on, friend.»
  space: { seed: 3, dur: 50, phase: [0, -100, 200, 50], empty: [{ t: 2.5, band: 'mid' }],
    items: [
      { id: 'JP', out: 'threat', col: 1, fallAt: 16 },                           // precise jumps — the pull catches her on К2
      { id: 'BR', out: 'threat', col: 3, at: 24, offs: { 0: 40, 1: 40, 2: 40, 3: 40 }, leads: [.9, 1.0, 1.1, 1.2, 1.3, 1.45] },   // the duel (scuffle №3, К4): Brazil lands first …
      { id: 'NP', out: 'pass', near: ['BR'], guestOf: 'BR', col: 3, guestWin: [.1, .45], follow: true, offs: { 0: -50, 1: -50, 2: -50, 3: -50 }, dwell: { 3: [.3, .4] }, gap: .35, H: 140 } ],   // … Nepal right behind; Brazil lunges, Nepal ducks and hops to the shore
    post: P => { const j = P.jumps.find(q => q.id === 'NP' && q.to === 'fin'); P.shoves.push({ id: 'BR', t: j.t, v: -300 }); } },
};
