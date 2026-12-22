// tools/arena/maze1_cuts.js — long_maze_fix1 (owner 15.12): two empty stretches of the maze are CUT from the video.
// The simulation runs in full (data/maze1_sim.js is not touched, nobody teleports); only the SHOWING is cut: at the join the camera jumps to another hero.
//   maze time m (simulation, = the old draft's video time) ↔ video time v.   C: maze seconds removed, [a, b).
//   cut 1: after MX's exit (2:02.5) straight to AU with the pink key (2:25.6);  cut 2: after SE's raft (3:24.0) straight to UA with the blue key (3:46.8).
// Works in the page (window) and in node (globalThis.window = globalThis; eval).
window.MAZE_CUTS = (() => {
  const C = [[124.6, 142.0], [208.8, 226.0]];   // cut on the camera: 1 — before the director's wide shot (124.6), back when AU's shot has settled (142.0); 2 — back when the camera has left the raft for UA (226.0)
  const D = C.reduce((s, [a, b]) => s + b - a, 0);
  const v2m = v => { let m = v; for (const [a, b] of C) if (m >= a) m += b - a; return m; };
  const m2v = m => { let v = m; for (const [a, b] of C) { if (m >= b) v -= b - a; else if (m >= a) return null; } return v; };   // null = inside a cut (not shown)
  const joins = C.map(([a]) => m2v(a - 1e-9) + 1e-9);   // video times of the joins
  // the maze part 0–270 (maze 0–240 + flood 240–270) → video 0–SPLIT; the arena page t = video − SPLIT
  // TAIL: the award's static end (no event for 18 s) is shortened by 8.4 s → the video ends 9.6 s after «Your champion: Korea!» starts
  const TAIL = 8.4;
  return { C, D, v2m, m2v, joins, TAIL, SPLIT: 270 - D, END: 650 - D - TAIL };
})();
