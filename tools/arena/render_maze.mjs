// tools/arena/render_maze.mjs — long_maze_probe renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the maze page; the physics is frozen in tools/arena/data/maze_sim.js, the json only carries the length.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/maze_probe.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/maze_probe_positions.json';
await import('./render_squid.mjs');
