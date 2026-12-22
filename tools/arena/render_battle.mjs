// tools/arena/render_battle.mjs — long_arena_probe renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS):
// the squid renderer with the battle page; the fight is deterministic (battle_core.js), the json only carries the length.
process.env.SQUID_PAGE = process.env.SQUID_PAGE || 'tools/arena/battle_probe.html';
process.env.SQUID_POS = process.env.SQUID_POS || 'tools/arena/data/battle_probe_positions.json';
await import('./render_squid.mjs');
