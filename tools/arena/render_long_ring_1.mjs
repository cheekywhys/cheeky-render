// tools/arena/render_long_ring_1.mjs — cloud entry of long_ring_1: the arena renderer with ROUND set (tools/cloud/render.yml passes no ROUND).
//   node tools/arena/render_long_ring_1.mjs <outDir> <width> <fps>   (env START_SECONDS / MAX_SECONDS as for render.mjs)
process.env.ROUND = process.env.ROUND || 'tools/arena/rounds/long_ring_1.json';
await import('./render.mjs');