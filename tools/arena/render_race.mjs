// tools/arena/render_race.mjs — long_race_probe renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the race page; the race needs no positions (tools/arena/race_model.js), the json only carries the length.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/race_probe.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/race_probe_positions.json';
await import('./render_squid.mjs');
