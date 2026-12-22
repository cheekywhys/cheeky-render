// tools/arena/render_jungle1.mjs — long_jungle_1 renderer for the cloud (render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS in video seconds):
// the squid renderer with the jungle1 page. The scene is a pure function of time, so a chunk needs no pre-roll; setData() ignores its argument,
// so the page gets a tiny stub (the 29 MB out/long_jungle_1/positions.json stays local for the gas + hazard checks).
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/jungle1.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/jungle1_render.json';
await import('./render_squid.mjs');
