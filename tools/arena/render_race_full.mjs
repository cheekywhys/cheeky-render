// tools/arena/render_race_full.mjs — long_race_1 (the whole video) renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with tools/arena/race_full.html; the json only carries the length (the race is race_model.js + race_stages_model.js).
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/race_full.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/race_full_positions.json';
await import('./render_squid.mjs');
