// tools/arena/render_squid_scenes.mjs — long_squid_scenes renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the scenes page (one 45 s clip: egg 0–10, bed 10–20, tea 20–30, award 30–45); the json only carries the length.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/squid_scenes.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/squid_scenes_positions.json';
await import('./render_squid.mjs');
