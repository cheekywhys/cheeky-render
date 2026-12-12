// tools/arena/lifts_worlds.js — «ЛИФТЫ НАД ПРОПАСТЬЮ» (long №3, ENGINE_glass_bridge.md): the 4 worlds. World = 1920×1080
// (the 2048×1152 backgrounds are drawn ×0.9375). Ledges MEASURED on each picture (zoomed crops with a 40×20 px grid, 12.12):
//   edge  = x of the ledge corner over the abyss (world px), stand = y where the balls' feet stand (world px; the top surface
//   near the corner), back/front = the top surface's back / front rim at the corner (for depth), x0/x1 = the ledge's extent.
// All 4 worlds measured (volcano for the probe, jungle / ice / space for long_lifts_1, 12.12).
(function (G) {
  const S = 1920 / 2048;
  const W = {
    volcano: {
      bg: 'notes/bg/bg_volcano.png', round: [32, 16],
      // picture px (2048×1152): left corner (372, 705…725), right corner (1670, 707…722); top surface 57–63 % of the height
      ledgeL: { x0: 0, edge: Math.round(372 * S), stand: 676, back: Math.round(705 * S), front: Math.round(725 * S) },
      ledgeR: { x1: 1920, edge: Math.round(1670 * S), stand: 676, back: Math.round(707 * S), front: Math.round(722 * S) },
      lava: 1012,                     // world y of the lava surface at the bottom of the frame (a fall ends here: «plop»)
      cols: 4, speed: 38, gap: 270,   // columns (4 in EVERY world, card 12.12), platform speed px/s, vertical spacing px
      dirs: [-1, 1, -1, 1],           // −1 = up, +1 = down (neighbours opposite)
      plat: { kind: 'glass', w: 190, h: 32 },   // a thick slab for 2 balls (r 44)
      special: 'cracked',             // platform special: cracked glass breaks 0.5 s after a landing
      threat: { kind: 'lava', warn: .7, hit: .8, top: 690, half: 110 },   // lava splash from below: bubbles .7 s, the jet fills y ≥ top for .8 s
      tint: [255, 120, 40], particles: 'embers' },
    // long_lifts_1 (12.12): ledges measured the same way (zoomed crops, 20 px grid); stand = the middle of the top surface at the corner + 6
    // (as on the volcano). bottom «lava» = where a fall ends (river water / ice river / the hole's centre for space, see hole).
    // Threats (card «МИРЫ»): parrots — a horizontal band (bands: ball-centre y ranges), leaves+feathers .8 s, the flock crosses the abyss in .9 s;
    // icicles — over a column: shakes + shadow .7 s, falls .3 s down to y1 (the TOP band), shatters; blackhole — a band, stardust swirl .8 s,
    // pulls .9 s everybody in the band over the abyss. One threat event = { t, band, dir } or { t, col } in the round's «threats».
    jungle: { bg: 'notes/bg/bg_jungle.png', round: [16, 8],
      ledgeL: { x0: 0, edge: Math.round(365 * S), stand: 687, back: Math.round(695 * S), front: Math.round(757 * S) },
      ledgeR: { x1: 1920, edge: Math.round(1685 * S), stand: 687, back: Math.round(695 * S), front: Math.round(757 * S) },
      lava: 1012, cols: 4, speed: 52, gap: 270, dirs: [-1, 1, -1, 1],
      plat: { kind: 'stone', w: 190, h: 32 }, special: null,
      // bands = ball-centre y; none of them at the ledge height (600–690): a flock / the pull never crosses the cliff tops with the queue
      threat: { kind: 'parrots', warn: .8, hit: .9, bands: { top: [170, 400], mid: [400, 590], low: [700, 900] } }, tint: [120, 220, 120], particles: 'leaves', splashKind: 'water' },
    ice: { bg: 'notes/bg/bg_ice.png', round: [8, 3],
      ledgeL: { x0: 0, edge: Math.round(358 * S), stand: 673, back: Math.round(692 * S), front: Math.round(730 * S) },
      ledgeR: { x1: 1920, edge: Math.round(1688 * S), stand: 674, back: Math.round(695 * S), front: Math.round(730 * S) },
      lava: 1012, cols: 4, speed: 64, gap: 270, dirs: [-1, 1, -1, 1],
      plat: { kind: 'ice', w: 190, h: 32 }, special: 'slippery', slip: 95,   // px/s the ball slides to the edge after a landing (≈ 1 s from the middle)
      threat: { kind: 'icicles', warn: .7, hit: .3, y0: -90, y1: 470, half: 62 }, tint: [150, 210, 255], particles: 'snow', splashKind: 'ice' },
    space: { bg: 'notes/bg/bg_space.png', round: [3, 1],
      ledgeL: { x0: 0, edge: Math.round(405 * S), stand: 647, back: Math.round(668 * S), front: Math.round(700 * S) },
      ledgeR: { x1: 1920, edge: Math.round(1637 * S), stand: 646, back: Math.round(670 * S), front: Math.round(695 * S) },
      lava: 1012, hole: [Math.round(1000 * S), Math.round(935 * S)], cols: 4, speed: [70, 44, 78, 52], gap: 270, dirs: [-1, 1, -1, 1],
      plat: { kind: 'glow', w: 190, h: 32 }, special: null,
      threat: { kind: 'blackhole', warn: .8, hit: .9, bands: { top: [170, 400], mid: [400, 600], low: [690, 900] } },   // the pull never reaches the ledges (x)
      tint: [170, 140, 255], particles: 'stardust', splashKind: 'hole' } };
  W.volcano.splashKind = 'lava';
  // the columns sit evenly over the abyss between the two ledge corners
  for (const w of Object.values(W)) if (w.ledgeL && w.ledgeR) { const a = w.ledgeL.edge, b = w.ledgeR.edge; w.colX = Array.from({ length: w.cols }, (_, k) => Math.round(a + (b - a) * (k + 1) / (w.cols + 1))); }
  G.LIFTS_WORLDS = W;
})(typeof window !== 'undefined' ? window : globalThis);
