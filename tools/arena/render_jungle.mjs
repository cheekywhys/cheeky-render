// tools/arena/render_jungle.mjs — long_jungle_probe renderer for the cloud (render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the jungle page; the scene is deterministic, the json (tools/arena/jungle_positions.mjs) is for jungle_gas_check.mjs.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/jungle.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/jungle_positions.json';
await import('./render_squid.mjs');
