// tools/arena/jungle1_lines.js — long_jungle_1 «LAST BALL STANDING»: ALL the lines, word for word from STORYBOARD_long_jungle_1.md (16.12).
// [id, who, t (video s, approximate — the scene places them), text (said), mood]. Voices (one per hero for the whole video, owner yes 17.12 step 1):
// Earth Puck; KR Zephyr, RU Charon, GB Schedar, ES Pulcherrima, ID Gacrux, KE Laomedeia (probe); the 18 new ones below.
// Reused takes from the probe (same text, same voice): J1_E_welcome ← J_E_welcome, J1_ES_mine ← J_ES_box, J1_GB_was ← J_GB_was.
(typeof window !== 'undefined' ? window : globalThis).J1 = (() => {
  const VOICE = { E: 'Puck', KR: 'Zephyr', RU: 'Charon', GB: 'Schedar', ES: 'Pulcherrima', ID: 'Gacrux', KE: 'Laomedeia',
    DE: 'Orus', PL: 'Fenrir', GR: 'Iapetus', NL: 'Umbriel', PT: 'Algenib', CH: 'Kore', IE: 'Sadachbia', CN: 'Rasalgethi', PH: 'Leda', VN: 'Achernar',
    TR: 'Alnilam', MN: 'Enceladus', SA: 'Algieba', MA: 'Achird', ZA: 'Zubenelgenubi', CO: 'Aoede', PE: 'Callirrhoe', CU: 'Sulafat' };
  const CHAR = { E: 'an excited, warm game-show host commentating a cartoon survival tournament, clear and lively',
    KR: 'a cocky former champion, cool and smug', RU: 'a gruff, deep, slow, confident bear-like strongman', GB: 'a prim, dry, very polite British lord',
    ES: 'a fiery, passionate, dramatic matador', ID: 'a calm, confident, quietly cheeky martial artist', KE: 'a perky, cheerful, fast-talking runner',
    DE: 'a precise, proud, slightly nerdy engineer', PL: 'a bold, loud, heroic cavalry rider', GR: 'a proud, theatrical ancient warrior', NL: 'a relaxed, cheerful cyclist',
    PT: 'a jolly, adventurous sailor', CH: 'a calm, fussy mountaineer mumbling while concentrating', IE: 'a jolly, giggly, lucky trickster', CN: 'a cool, dry, confident kung fu master',
    PH: 'a playful, bouncy, cheeky kid', VN: 'a sly, quiet, sneaky jungle hunter', TR: 'a big, booming wrestler with a grin', MN: 'a proud, steady nomad archer',
    SA: 'a rich, smooth, slightly pompous sheikh', MA: 'a calm, slow, serene desert traveller', ZA: 'an energetic, gruff rugby player', CO: 'an alert, warm, slightly nervous tracker',
    PE: 'a breathless mountain climber', CU: 'an excited, swaggering baseball slugger' };
  const L = [
    // 0:00–0:25 intro
    ['J1_E_welcome', 'E', .6, 'Welcome to Last Ball Standing!', 'a big opening announcement'],
    ['J1_E_24', 'E', 3.8, 'Twenty-four heroes. One island. Only one gets out.', 'dramatic, punchy, three short beats'],
    ['J1_E_pick', 'E', 7.4, 'Pick your hero in the comments!', 'inviting, pointing at the viewer'],
    ['J1_GB_weather', 'GB', 9.8, 'Lovely weather.', 'relaxed small talk'], ['J1_RU_bears', 'RU', 11.0, 'Weather for bears.', 'amused, proud'],
    ['J1_KR_back', 'KR', 12.3, 'Champion is back.', 'smug, showing off a medal'], ['J1_CN_notlong', 'CN', 13.6, 'Not for long.', 'dry, unimpressed'],
    ['J1_E_huge', 'E', 15.2, 'The island is huge…', 'awed, slow'], ['J1_E_coming', 'E', 18.0, 'And the gas is coming.', 'mock suspense, low'],
    ['J1_E_go', 'E', 23.6, 'Go!', 'a loud starting shout'],
    // 0:25–1:30 the temple brawl
    ['J1_KE_tooslow', 'KE', 25.6, 'Too slow!', 'laughing, sprinting past'],
    ['J1_CH_blade', 'CH', 29.6, 'Wrong blade… wrong blade…', 'mumbling, flustered, flipping through knife blades'],
    ['J1_E_swiss', 'E', 34.4, 'Switzerland is out! Too many blades.', 'laughing announcement'],
    ['J1_CU_homerun', 'CU', 39.6, 'Home run!', 'a big swaggering yell, swinging a bat'], ['J1_TR_strike', 'TR', 43.4, 'Strike three.', 'smug, booming'],
    ['J1_PL_charge', 'PL', 49.4, 'Charge!', 'a heroic battle cry'], ['J1_GR_shield', 'GR', 51.4, 'Shield up!', 'a firm command'],
    ['J1_MA_walk', 'MA', 58.6, 'I can walk all day.', 'calm and serene'], ['J1_RU_faster', 'RU', 62.4, 'Walk faster.', 'deadpan'],
    ['J1_E_three', 'E', 65.4, 'Three down already!', 'excited'],
    ['J1_ID_mine', 'ID', 70.4, 'Mine. Bye!', 'cheeky, grabbing and running'],
    ['J1_IE_lucky', 'IE', 79.4, 'Lucky me!', 'delighted giggle'], ['J1_SA_buy', 'SA', 81.2, "I'll buy it.", 'smooth, confident'], ['J1_IE_sale', 'IE', 82.8, 'Not for sale!', 'cheeky refusal'],
    // 1:30–2:30 zones
    ['J1_CN_boom', 'CN', 90.6, 'Boomerang? Cool.', 'pleased, dry'], ['J1_VN_closer', 'VN', 92.4, 'Come closer…', 'a sneaky whisper'],
    ['J1_MN_easy', 'MN', 100.4, 'Easy shot.', 'confident, aiming a bow'], ['J1_MN_noteasy', 'MN', 106.6, 'Not easy!', 'upside down, dizzy and annoyed'],
    ['J1_E_bites', 'E', 109.6, 'The jungle bites back.', 'playful'],
    ['J1_CO_watch', 'CO', 119.4, "Something's watching.", 'nervous whisper'], ['J1_CO_kitty', 'CO', 134.6, 'Thank you, kitty.', 'relieved, cheeky'],
    ['J1_PH_jump', 'PH', 139.4, 'Jump time!', 'excited, bouncy'],
    // 2:30–3:30 crate 1
    ['J1_E_drop', 'E', 149.6, 'Supply drop! Who wants it?', 'excited, teasing'],
    ['J1_PT_sea', 'PT', 156.2, 'Sea is faster!', 'jolly, swimming'],
    ['J1_ZA_tackle', 'ZA', 164.6, 'Tackle!', 'a gruff rugby shout; one word, tackle, TAK-ul — not taco'], ['J1_PT_ugh', 'PT', 166.0, 'Ugh!', 'a short pained grunt'],
    ['J1_ES_ole1', 'ES', 174.4, 'Olé!', 'proud, dramatic, dodging'],
    ['J1_GB_tea', 'GB', 184.6, 'Tea time is over.', 'calm, polite, quietly menacing'],
    ['J1_ES_mybox', 'ES', 189.4, 'That was my box!', 'outraged'], ['J1_GB_was', 'GB', 191.2, 'Was.', 'one dry word'],
    ['J1_ID_coco', 'ID', 199.4, 'Coconuts. Perfect.', 'calm, pleased'],
    // 3:36 the gas
    ['J1_E_gas', 'E', 216.4, 'The gas is moving... and your ULTIMATES are ready!', 'urgent alarm, then thrilled on ULTIMATES'],
    ['J1_E_circle', 'E', 220.2, 'Stay inside the circle!', 'urgent, clear'],
    ['J1_RU_worse', 'RU', 224.6, "Gas? I've seen worse.", 'unimpressed'], ['J1_KE_run', 'KE', 226.6, 'Run, run, run!', 'panicked but cheerful'],
    ['J1_NL_second', 'NL', 229.4, "I'll be there in a second!", 'cheerful, pedalling'],
    // 3:50–5:00 river and swamp
    ['J1_NL_easy', 'NL', 235.4, 'Easy!', 'relaxed, confident'], ['J1_NL_bike', 'NL', 243.6, 'My bike!', 'shocked, splashing'],
    ['J1_E_croc', 'E', 246.6, 'Never bike near a crocodile.', 'mock serious advice'],
    ['J1_SA_help', 'SA', 255.4, "Help me! I'll pay!", 'panicked, sinking'], ['J1_TR_gold', 'TR', 261.4, 'Real gold.', 'pleased, biting a coin'], ['J1_SA_hey', 'SA', 263.6, 'Hey!', 'offended'],
    ['J1_KE_cough', 'KE', 274.6, 'Cough… still fast!', 'coughing once, then perky again'],
    ['J1_IE_again', 'IE', 284.6, 'Lucky again!', 'delighted'],
    // 5:00 the boss
    ['J1_E_awake', 'E', 300.4, 'Oh no. The Guardian is awake!', 'scared, dramatic'],
    ['J1_IE_yours', 'IE', 305.4, 'Was this yours?', 'small, nervous, innocent'], ['J1_E_luck', 'E', 310.4, 'Luck ran out.', 'wincing'],
    ['J1_GR_sparta', 'GR', 314.6, 'This is Sparta! Wait… wrong country.', 'a heroic shout, then embarrassed'],
    ['J1_CN_rock', 'CN', 325.4, 'Big rock, bad mood.', 'dry, running'],
    // 5:30–6:30 jetpack and fights
    ['J1_DE_two', 'DE', 329.6, 'Two seconds… done!', 'focused, then proud'], ['J1_DE_eng', 'DE', 338.4, 'German engineering!', 'proud, flying'],
    ['J1_PH_surprise', 'PH', 350.2, 'Surprise!', 'cheeky, dropping from above'], ['J1_KE_toofast', 'KE', 352.2, 'Too fast for you!', 'teasing'],
    ['J1_CN_comes', 'CN', 364.6, 'It always comes back.', 'cool, catching a boomerang'],
    ['J1_KE_better', 'KE', 375.4, 'Much better.', 'relieved'],
    // 6:30–7:30 alliance and betrayal
    ['J1_TR_truce', 'TR', 389.6, 'Truce?', 'cautious; one word, truce, rhymes with juice — not truth'], ['J1_RU_truce', 'RU', 390.8, 'Truce.', 'gruff agreement'], ['J1_KR_team', 'KR', 392.2, "Team fight. Let's go.", 'pumped up'],
    ['J1_KR_bees', 'KR', 409.6, 'Bees! Go!', 'a shout, throwing'],
    ['J1_TR_share', 'TR', 422.4, 'We share?', 'hopeful'], ['J1_RU_no', 'RU', 423.8, 'No.', 'flat, cold'],
    ['J1_KR_traitor', 'KR', 427.4, 'Traitor!', 'angry, running away; one word, traitor, TRAY-tor — not trader'], ['J1_E_betray', 'E', 429.4, 'Betrayal at the waterfall!', 'shocked, dramatic'],
    ['J1_RU_share', 'RU', 432.4, "Bears don't share.", 'deadpan, menacing'],
    // 7:30–8:30 the gas closes
    ['J1_PE_wrong', 'PE', 450.4, 'Wrong way… wrong way!', 'breathless panic'], ['J1_E_peru', 'E', 457.4, 'The gas got Peru.', 'sad but light'],
    ['J1_DE_notnow', 'DE', 474.6, 'No, no, no… not now!', 'panicked'], ['J1_E_fuel', 'E', 482.4, 'Even German engineering needs fuel.', 'playful'],
    ['J1_CN_nine', 'CN', 489.6, 'Nine left.', 'calm counting'], ['J1_ES_nobox', 'ES', 491.0, 'And I have no box.', 'sulking'], ['J1_GB_pity', 'GB', 492.6, 'Pity.', 'dry, polite'],
    // 8:20 crate 2
    ['J1_E_last', 'E', 499.6, 'Last drop! Right on the edge!', 'excited, warning'],
    ['J1_ES_mine', 'ES', 507.6, 'This box is mine!', 'claiming a prize'],
    ['J1_ES_ole2', 'ES', 515.4, 'Olé!', 'triumphant'],
    // 9:00–10:30 eight → three
    ['J1_KR_def', 'KR', 539.6, 'Defending champion… defending.', 'nervous whisper, hiding'],
    ['J1_E_fallen', 'E', 548.4, 'The champion has fallen!', 'shocked'],
    ['J1_GB_nice', 'GB', 559.4, 'Nice try.', 'calm, polite'],
    ['J1_ID_thanks', 'ID', 574.6, 'Thank you.', 'calm, polite'], ['J1_E_charge', 'E', 576.4, 'Indonesia turned his charge against him!', 'excited'],
    ['J1_CN_kungfu', 'CN', 594.6, 'Kung fu!', 'a sharp battle cry; only the two words kung fu, nothing before'],
    ['J1_KE_way', 'KE', 609.6, 'Out of my way!', 'fast, pushy'], ['J1_GB_after', 'GB', 611.2, 'After you.', 'very polite'],
    ['J1_E_threeleft', 'E', 614.4, 'Three left! Britain, Russia, Indonesia!', 'excited, building'],
    ['J1_ID_light', 'ID', 621.4, 'Your lightning. Not mine.', 'calm, cool'], ['J1_RU_fair', 'RU', 623.8, 'Not fair!', 'a protesting yell, flying away'],
    // 10:30–11:40 the final
    ['J1_GB_chap', 'GB', 629.6, 'Just you and me, old chap.', 'calm, polite, confident'], ['J1_ID_fight', 'ID', 632.4, 'Then fight.', 'short, calm'],
    ['J1_E_lure', 'E', 654.4, 'Indonesia is luring him to the gas!', 'excited'],
    ['J1_GB_cup', 'GB', 664.6, 'Cough… not my cup of tea!', 'coughing once, then polite and offended'],
    ['J1_GB_jolly', 'GB', 676.0, 'Jolly good…', 'a fading, good-sport sigh'],
    // 11:20–12:00 the helicopter
    ['J1_ID_finally', 'ID', 685.4, 'Finally!', 'relieved, happy'],
    ['J1_E_champ', 'E', 694.6, 'Your champion: Indonesia! Who did you pick?', 'triumphant, then inviting'] ];
  const REUSE = { J1_E_welcome: 'J_E_welcome', J1_ES_mine: 'J_ES_box', J1_GB_was: 'J_GB_was' };
  const LINES = L.map(([id, who, t, text, mood]) => ({ id, who, t, text, mood, voice: VOICE[who], style: `${CHAR[who]}; ${mood}` }));
  return { VOICE, CHAR, LINES, REUSE };
})();
