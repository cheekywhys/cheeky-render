// tools/arena/lib/lifts_wear.js — WARDROBE theme 'lifts' («ЛИФТЫ НАД ПРОПАСТЬЮ», long №3): the outfits «на максимум» WITHOUT anything
// held in the hands (task long_lifts_probe: no props in hands — a ball jumps with free arms) and without animals.
// Countries not listed here fall back to their 'national' outfit (CLIB.outfit). Load after lib/set4.js.
(() => {
  const U = CLIB.U, nat = (id, t) => (CLIB.ward[id] && CLIB.ward[id].national ? CLIB.ward[id].national(t) : {});
  const W = {
    KE: t => ({ props: [U.beadCollar(t)], over: [U.beadBand(t)] }),                    // Maasai bead collar + headband (no shield / spear)
    KR: t => ({ props: [U.kpopJacket(t)], over: [U.headset(t)] }),                     // K-pop jacket + headset mic (no lightstick)
    PT: t => ({ props: [U.ptScarf(t)], over: [...(nat('PT', t).over || [])] }),        // barrete + knit scarf (no surfboard)
    BT: t => ({ props: [U.gho(t)] }),                                                  // gho (no happiness meter)
    LK: t => ({ props: [U.garland(t)] }),
    MN: t => ({ props: [U.deel(t)], over: [U.loovuuz(t)] }),                           // deel + fur hat (no horse)
    ZA: t => ({ props: [U.zaScarf(t)], over: [U.makarapa(t)] }),                       // makarapa + scarf (no vuvuzela)
    GB: t => ({ over: [...(nat('GB', t).over || [])] }),                               // bowler (no umbrella)
    EG: t => { const n = nat('EG', t); return { under: [...(n.under || [])], over: [...(n.over || [])] }; } };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'lifts', fn);
})();
