// tools/arena/render_squid_g3.mjs — long_squid_g3 renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the g3 page; the game needs no positions (tools/arena/glass_model.js), the json only carries the length.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/squid_g3.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/squid_g3_positions.json';
await import('./render_squid.mjs');
