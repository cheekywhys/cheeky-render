// tools/arena/render_squid_g4.mjs — long_squid_g4 renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the g4 page; the game needs no positions (tools/arena/final_model.js), the json only carries the length.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/squid_g4.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/squid_g4_positions.json';
await import('./render_squid.mjs');