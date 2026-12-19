// d2/rig_probe_render.mjs — ball_rig_probe_1: the map-C renderer d2/cg_render.mjs on the page d2/rig_probe.html (cloud: node d2/rig_probe_render.mjs <outDir> <w> <fps>)
process.env.CG_PAGE = 'd2/rig_probe.html';
await import('./cg_render.mjs');
