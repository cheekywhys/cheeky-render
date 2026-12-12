// tools/arena/lifts_worlds.js — «ЛИФТЫ НАД ПРОПАСТЬЮ» (long №3, ENGINE_glass_bridge.md): the 4 worlds. World = 1920×1080
// (the 2048×1152 backgrounds are drawn ×0.9375). Ledges MEASURED on each picture (zoomed crops with a 40×20 px grid, 12.12):
//   edge  = x of the ledge corner over the abyss (world px), stand = y where the balls' feet stand (world px; the top surface
//   near the corner), back/front = the top surface's back / front rim at the corner (for depth), x0/x1 = the ledge's extent.
// Only VOLCANO is measured and used now (probe long_lifts_probe); jungle / ice / space: the picture and the plan from the card,
// ledges null = «not measured yet» (the engine refuses to run a world whose ledges are null).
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
    jungle: { bg: 'notes/bg/bg_jungle.png', round: [16, 8], ledgeL: null, ledgeR: null, cols: 4, speed: 52, gap: 270, dirs: [-1, 1, -1, 1],
      plat: { kind: 'stone', w: 190, h: 32 }, special: null, threat: { kind: 'parrots', warn: .8, band: 'any' }, tint: [120, 220, 120], particles: 'leaves' },
    ice: { bg: 'notes/bg/bg_ice.png', round: [8, 3], ledgeL: null, ledgeR: null, cols: 4, speed: 64, gap: 270, dirs: [-1, 1, -1, 1],
      plat: { kind: 'ice', w: 190, h: 32 }, special: 'slippery', threat: { kind: 'icicles', warn: .7, band: 'top' }, tint: [150, 210, 255], particles: 'snow' },
    space: { bg: 'notes/bg/bg_space.png', round: [3, 1], ledgeL: null, ledgeR: null, cols: 4, speed: [44, 70, 52, 78], gap: 270, dirs: [-1, 1, -1, 1],
      plat: { kind: 'glow', w: 190, h: 32 }, special: null, threat: { kind: 'blackhole', warn: .8, band: 'any' }, tint: [170, 140, 255], particles: 'stardust' } };
  // the columns sit evenly over the abyss between the two ledge corners
  for (const w of Object.values(W)) if (w.ledgeL && w.ledgeR) { const a = w.ledgeL.edge, b = w.ledgeR.edge; w.colX = Array.from({ length: w.cols }, (_, k) => Math.round(a + (b - a) * (k + 1) / (w.cols + 1))); }
  G.LIFTS_WORLDS = W;
})(typeof window !== 'undefined' ? window : globalThis);
