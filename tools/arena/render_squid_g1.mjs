// tools/arena/render_squid_g1.mjs — long_squid_g1 renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the probe renderer with the g1 page and positions (tools/arena/data/squid_g1_positions.json, copied there by tools/cloud/squid_g1_draft_chain.mjs).
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/squid_g1.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/squid_g1_positions.json';
await import('./render_squid.mjs');