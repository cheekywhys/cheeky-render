// tools/arena/fusion_script.js — long_fusion_1 «COUNTRY FUSION SHOW», the WHOLE video as data: segments → phases → lines.
// Shared by the page (window.FSCRIPT, scene_fusion_full.js) and Node (the voice chains evaluate it with a fake window).
// A line = [who, EN (subtitles / on-screen, CAPS allowed), RU (for the owner), voice text (optional: numbers spelled out)].
// The voice text gets CAPS words lower-cased by the voice pipeline (rule 09.12: «Pick ME!» is voiced «Pick me!», shown with CAPS).
// Phase timing is NOT here: tools/arena/fusion_layout.mjs lays the phases out from the real length of every voiced take
// (phase = max(min length of its kind, lead + lines + gaps)) → tools/arena/data/fusion_timing.json, which the scene reads.
// Numbers: kept rounds — STORYBOARD_fusion_show_1.md §0c (checked by the owner 09.12); the 6 new — UN WPP 2024 / CIA Factbook (v2, see CODE_LOG 10.12).
// Phase kinds — full round: search pickA searchB pickB jump stage caps glass lever count flash birth fact back;
//   twists: error (ERROR sign + Earth kicks the machine, ID+MC only), refuse (CH sits ON a capsule); lever { by: 'A' } = the pair's A hops out
//   and pulls (US), { after: s } = the phase lasts s after its last line; fast round: both jumpcaps lever flash birth fact back; show: hook, bow, award, end.
// After EVERY fusion the `flash` phase has no words (1–2 s: the stands react, the machine sounds) — owner 09.12.
// v2 (owner 10.12, tasks/long_fusion_1_v2.txt): 6 look-alike pairs OUT (SI+SK, MX+IT, AU+NZ, IE+CI, MY+LR, TD+RO) with every line of theirs
//   (also in other rounds: IT in JP+FI and NO+SE, N5 «G'day!» in the bow, the winner's lines of Mexitaly) — nothing invented in their place;
//   6 new pairs IN (BT+KE, PT+LK, EG+MN, KR+JM, LB+ZA, CY+PE); new order S/M/W mixed. New scene props: KE sprint gust, PT wave, LK elephant
//   stays out, EG camel vs MN horse race + photo flash, KR dance + JM, LB cedar bent in the capsule, ZA vuvuzela, PE llama spit.
window.FSCRIPT = (() => {
  const R = (n, a, b, N, name, fast, phases, o = {}) => ({ n, a, b, N, name, fast, phases, ...o });
  const SEG = [
    { kind: 'hook', phases: [
      ['hook', [['CROWD', 'Woooo!', 'У-у-у!'], ['EARTH', 'Welcome to the Country Fusion Show!', 'Добро пожаловать на шоу слияния стран!'],
        ['EARTH', 'Thirty-two countries. Sixteen fusions.', '32 страны. 16 слияний.'], ['US', 'Pick ME!', 'Выбери МЕНЯ!'], ['BR', 'No, me!', 'Нет, меня!'],
        ['EARTH', "Let's see what we create!", 'Посмотрим, что получится!']]]] },

    // 1 (S) IN+NP — as it was
    R(1, 'IN', 'NP', 'N1', 'NEPINDIA', false, [
      ['search', [['EARTH', 'Spotlight, find our first couple!', 'Прожектор, найди первую пару!']]],
      ['pickA', [['IN', 'Namaste, everyone!', 'Намасте всем!'], ['EARTH', 'India!', 'Индия!']]],
      ['searchB', []],
      ['pickB', [['NP', 'Up here!', 'Я тут, наверху!'], ['EARTH', 'Nepal!', 'Непал!']]],
      ['jump', []],
      ['caps', [['EARTH', 'Into the capsules!', 'В капсулы!']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N1', 'Nepindia! A flag with corners AND a wheel!', 'Непиндия! Флаг с углами И колесом!']]],
      ['fact', [['EARTH', 'Almost one and a half BILLION people!', 'Почти полтора МИЛЛИАРДА жителей!'], ['CROWD', 'WHAT?!', 'ЧТО?!']]],
      ['back', [['IN', 'Welcome to the family!', 'Добро пожаловать в семью!'], ['NP', "I'm the tall part!", 'А я — высокая часть!']]]]),

    // 2 (M) BT+KE — fix1 10.12: Bhutan holds the «happiness meter»; at Bhutenya's birth the needle goes off the scale and the meter bursts into confetti
    R(2, 'BT', 'KE', 'N2', 'BHUTENYA', false, [
      ['search', [['EARTH', 'Spotlight, keep going!', 'Прожектор, ищем дальше!']]],
      ['pickA', [['BT', 'Land of happiness!', 'Страна счастья!'], ['EARTH', 'Bhutan!', 'Бутан!']]],
      ['searchB', []],
      ['pickB', [['KE', 'Land of champions!', 'Страна чемпионов!'], ['EARTH', 'Kenya!', 'Кения!']]],
      ['jump', []],
      ['caps', []],
      ['lever', []],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N2', 'Bhutenya! A dragon with a spear!', 'Бутения! Дракон с копьём!']]],
      ['fact', [['EARTH', 'Bhutenya! 57 million people!', 'Бутения! 57 миллионов жителей!', 'Bhutenya! Fifty-seven million people!']]],
      ['back', [['KE', 'Gold medal!', 'Золото!']]]], { meter: true }),

    // 3 (W) DE+NL — as it was (fast)
    R(3, 'DE', 'NL', 'N3', 'NETHERMANY', true, [
      ['both', [['NL', 'Ring ring!', 'Дзынь-дзынь!'], ['DE', 'Left, right, left!', 'Левой, правой, левой!'], ['EARTH', 'Germany and the Netherlands!', 'Германия и Нидерланды!']]],
      ['jumpcaps', [['DE', 'Punctual fusion, please.', 'Слияние — строго по графику.'], ['NL', 'Bike lane, please!', 'Дорожку для велика, пожалуйста!']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['flash', []],
      ['birth', [['N3', 'Nethermany! On time AND on a bike!', 'Незермания! Вовремя И на велике!']]],
      ['fact', [['EARTH', '103 million!', '103 миллиона!', 'One hundred and three million!']]],
      ['back', []]]),

    // 4 (S) CH+DK — as it was (the chocolate)
    R(4, 'CH', 'DK', 'N4', 'SWISSMARK', false, [
      ['search', [['EARTH', 'Spotlight, go!', 'Прожектор, вперёд!']]],
      ['pickA', [['CH', 'Oh no. Not me.', 'О нет. Только не я.'], ['EARTH', 'Switzerland!', 'Швейцария!']]],
      ['searchB', []],
      ['pickB', [['DK', "Yes! Let's go!", 'Да! Поехали!'], ['EARTH', 'Denmark!', 'Дания!']]],
      ['jump', [['DK', 'Faster!', 'Быстрее!'], ['CH', 'I am on time.', 'Я вовремя.']]],
      ['caps', []],
      ['refuse', [['CH', "I'm neutral. I don't fuse.", 'Я нейтральна. Я не сливаюсь.'], ['CROWD', 'Push! Push!', 'Толкай! Толкай!'], ['EARTH', "There's chocolate inside!", 'Внутри шоколадка!'], ['CH', '…Okay.', '…Ладно.']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N4', 'Swissmark! Neutral… but Viking!', 'Свиссмарк! Нейтральный… но викинг!']]],
      ['fact', [['EARTH', 'Swissmark! 15 million people!', 'Свиссмарк! 15 миллионов!', 'Swissmark! Fifteen million people!']]],
      ['back', [['CH', 'Where is my chocolate?', 'А где моя шоколадка?']]]], { refuse: 'A' }),

    // 5 (M) PT+LK — fix1 10.12: Portugal surfs into the studio on its board, the wave splashes the front row («Hey!» from the stands); no elephant
    R(5, 'PT', 'LK', 'N5', 'PORTULANKA', false, [
      ['search', [['EARTH', 'Next couple!', 'Следующая пара!']]],
      ['pickA', [['EARTH', 'Portugal!', 'Португалия!']]],
      ['searchB', []],
      ['pickB', [['LK', 'Welcome to my island!', 'Добро пожаловать на мой остров!'], ['EARTH', 'Sri Lanka!', 'Шри-Ланка!']]],
      ['jump', [['PT', "Surf's up!", 'Волна!'], ['CH', 'Hey!', 'Эй!']]],   // PT surfs from its seat to the stage on a wave; the wave splashes the front row (CH)
      ['caps', []],
      ['lever', []],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N5', 'Portulanka! A lion riding the waves!', 'Португаланка! Лев на волнах!']]],
      ['fact', [['EARTH', '33 and a half million people!', '33,5 миллиона жителей!', 'Thirty-three and a half million people!']]],
      ['back', []]], { surf: true }),

    // 6 (W) EG+MN — fix1 10.12: the race to the machine, Egypt on a camel vs Mongolia on a horse, photo finish; the animals only in this round
    R(6, 'EG', 'MN', 'N6', 'EGYGOLIA', false, [
      ['search', [['EARTH', 'Spotlight, pick two!', 'Прожектор, выбери двоих!']]],
      ['pickA', [['EG', 'My camel is faster!', 'Мой верблюд быстрее!'], ['EARTH', 'Egypt!', 'Египет!']]],
      ['searchB', []],
      ['pickB', [['MN', 'My horse is faster!', 'Моя лошадь быстрее!'], ['EARTH', 'Mongolia!', 'Монголия!']]],
      ['jump', [['EARTH', 'Photo finish!', 'Фотофиниш!'], ['CROWD', 'Ooooh!', 'У-у-у!']], { lead: 2.5 }],   // the race (2.2 s) → the photo-finish flash → Earth
      ['caps', []],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N6', 'Egygolia! Pyramids on horseback!', 'Египголия! Пирамиды верхом!']]],
      ['fact', [['EARTH', 'Egygolia! 2.6 million square kilometres!', 'Египголия! 2,6 миллиона квадратных километров!', 'Egygolia! Two point six million square kilometres!']]],
      ['back', [['EG', 'Rematch!', 'Реванш!']]]], { race: true }),

    // 7 (S) KR+JM — fix1 10.12: Korea dances K-pop, Jamaica repeats it lazily — and better; the only dance of the video
    R(7, 'KR', 'JM', 'N7', 'JAMAIKOREA', false, [
      ['search', [['EARTH', 'Music, please!', 'Музыку!']]],
      ['pickA', [['KR', "Annyeong! Let's dance!", 'Привет! Танцуем!', "Ahn-nyong! Let's dance!"], ['EARTH', 'South Korea!', 'Южная Корея!']]],
      ['searchB', []],
      ['pickB', [['EARTH', 'Jamaica!', 'Ямайка!']]],
      ['jump', []],
      ['stage', [['JM', 'No problem, mon…', 'Без проблем…'], ['CROWD', 'Woooo!', 'У-у-у!']], { lead: 2.2 }],   // KR dances first (2 s), JM repeats it lazily — better
      ['caps', []],
      ['lever', [['EARTH', 'Pulling!', 'Тяну!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N7', 'Jamaikorea! Dance fast, relax faster!', 'Ямайкорея! Танцуй быстро, отдыхай ещё быстрее!']]],
      ['fact', [['EARTH', 'Jamaikorea! 55 million people!', 'Ямайкорея! 55 миллионов жителей!', 'Jamaikorea! Fifty-five million people!']]],
      ['back', [['JM', 'Respect!', 'Уважуха!']]]], { dance: true }),

    // 8 (S) JP+FI — the cover pair, mid-video; the joke: they are silent — crickets; quiet ≤ 2 s at a time
    R(8, 'JP', 'FI', 'N8', 'JAPLAND', false, [
      ['search', [['EARTH', 'Spotlight!', 'Прожектор!']]],
      ['pickA', [['EARTH', 'Japan!', 'Япония!']]],
      ['searchB', []],
      ['pickB', [['EARTH', 'Finland!', 'Финляндия!']]],
      ['jump', [['EARTH', 'Say hello!', 'Поздоровайтесь!']]],
      ['stage', [['CROWD', 'Say something!', 'Скажите что-нибудь!']], { quiet: true }],
      ['caps', [['EARTH', 'Any last words?', 'Последние слова?']]],
      ['glass', [['EARTH', '…Okay!', '…Ладно!'], ['JP', '…Hai.', '…Да.'], ['FI', 'Yes! Yes!', 'Да! Да!']], { quiet: true }],   // v2: IT «Two whole words!» cut (Italy is out)
      ['lever', [['EARTH', 'Pulling!', 'Тяну!']]],
      ['count', []],
      ['flash', []],
      ['birth', [['N8', 'Japland. Pleased to meet you.', 'Джапландия. Очень приятно.']]],
      ['fact', [['EARTH', 'Japland! The quietest country ever! 129 million people!', 'Джапландия! Самая тихая страна! 129 миллионов!', 'Japland! The quietest country ever! One hundred twenty-nine million people!']]],
      ['back', [['CROWD', 'Ten…', 'Десять…']]]], { silent: true }),

    // 9 (W) LB+ZA — fix1 10.12: Lebanon holds its cedar in a pot (it goes nowhere, never bends); South Africa blows the vuvuzela, Earth covers its ears
    R(9, 'LB', 'ZA', 'N9', 'LEBAFRICA', false, [
      ['search', [['EARTH', 'Spotlight, find them!', 'Прожектор, ищи!']]],
      ['pickA', [['LB', 'Careful, my cedar!', 'Осторожно, мой кедр!'], ['EARTH', 'Lebanon!', 'Ливан!']]],
      ['searchB', []],
      ['pickB', [['EARTH', 'South Africa!', 'ЮАР!']]],
      ['jump', []],
      ['stage', [['EARTH', 'Not in the studio!', 'Только не в студии!'], ['ZA', 'Sorry, sorry!', 'Простите-простите!']], { vuvu: true, lead: 1.5 }],   // ZA blows the vuvuzela first (SFX), Earth covers its ears
      ['caps', []],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N9', 'Lebafrica! A cedar on six colours!', 'Ливафрика! Кедр на шести цветах!']]],
      ['fact', [['EARTH', 'Almost 70 million people!', 'Почти 70 миллионов жителей!', 'Almost seventy million people!']]],
      ['back', []]]),

    // 10 (M) NO+SE — as it was (the last version of the lines)
    R(10, 'NO', 'SE', 'N10', 'NORWEDEN', false, [
      ['search', [['EARTH', "Who's next? Spotlight… go!", 'Кто следующий? Прожектор… давай!']]],
      ['pickA', [['NO', 'Who, me?! Ja!', 'Кто, я?! Да!', 'Who, me?! Yah! Yah!'], ['EARTH', 'Norway!', 'Норвегия!']]],   // v2: IT «Not me…» cut (Italy is out)
      ['searchB', []],
      ['pickB', [['SE', 'Hej hej!', 'Хей-хей!', 'Hey hey!'], ['EARTH', 'And… Sweden!', 'И… Швеция!']]],
      ['jump', [['NO', 'Wheee!', 'Уи-и-и!']]],
      ['stage', [['NO', 'Hey neighbour, I have oil!', 'Эй, сосед, у меня нефть!'], ['SE', 'I have IKEA!', 'А у меня ИКЕА!'], ['CROWD', 'Ooooh!', 'У-у-у!']]],
      ['caps', [['EARTH', 'Into the capsules!', 'В капсулы!']]],
      ['glass', [['NO', 'Knock knock! Let me out!', 'Тук-тук! Выпустите!'], ['SE', "It's warm in here!", 'Тут тепло!']]],
      ['lever', []],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N10', "I'm NORWEDEN! Look at my flag!", 'Я НОРВЕЦИЯ! Смотрите, какой флаг!']]],
      ['fact', [['EARTH', 'Norweden! Sixteen million people!', 'Норвеция! 16 миллионов!']]],
      ['back', [['NO', 'Skål!', 'Будем!', 'Skoal!'], ['SE', 'Skål!', 'Будем!', 'Skoal!']]]]),

    // 11 (M) TR+GR — as it was (fast)
    R(11, 'TR', 'GR', 'N11', 'GREEKEY', true, [
      ['both', [['EARTH', 'Turkey and Greece!', 'Турция и Греция!'], ['TR', 'Baklava!', 'Пахлава!'], ['GR', 'MY baklava!', 'МОЯ пахлава!']]],
      ['jumpcaps', [['TR', "…It's good.", '…А вкусно.'], ['GR', '…Yours too.', '…И твоя.']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['flash', []],
      ['birth', [['N11', 'Greekey! Sweet and sunny!', 'Грикия! Сладкая и солнечная!']]],
      ['fact', [['EARTH', '98 million!', '98 миллионов!', 'Ninety-eight million!']]],
      ['back', []]]),

    // 12 (S) US+CA — as it was
    R(12, 'US', 'CA', 'N12', 'CANAMERICA', false, [
      ['search', [['EARTH', 'Spotlight!', 'Прожектор!']]],
      ['pickA', [['US', 'Me? Awesome!', 'Я? Круто!'], ['EARTH', 'USA!', 'США!', 'U.S.A.!']]],
      ['searchB', []],
      ['pickB', [['CA', 'Oh! Sorry, is it me?', 'Ой! Извините, это я?'], ['EARTH', 'Canada!', 'Канада!']]],
      ['jump', [['US', "Let's go BIG!", 'Давай по-крупному!'], ['CA', 'Sorry, is this okay?', 'Извините, так можно?']]],
      ['caps', []],
      ['glass', [['US', "I'm number one!", 'Я номер один!'], ['CA', "I'm bigger, eh.", 'Я вообще-то больше.']]],
      ['lever', [['US', "Let me pull it, I'm the strongest!", 'Дай я, я самый сильный!'], ['CA', 'Sorry, go ahead!', 'Простите, пожалуйста!']], { by: 'A', after: 2.4 }],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N12', 'Canamerica! Big, and sorry about it!', 'Канамерика! Большая — и извиняюсь за это!']]],
      ['fact', [['EARTH', 'Twenty million square kilometres — bigger than Russia!', '20 млн км² — больше России!'], ['CROWD', 'Whoa!', 'Ого!']]],
      ['back', [['US', 'Told you. BIG.', 'Говорил же. ПО-КРУПНОМУ.']]]]),

    // 13 (W) CY+PE — fix1 10.12: Cyprus says hello, Earth's pun; no llama, no spit; «Not again!» cut
    R(13, 'CY', 'PE', 'N13', 'CYPERU', false, [
      ['search', [['EARTH', 'Next!', 'Дальше!']]],
      ['pickA', [['CY', 'Hello from the island!', 'Привет с острова!']]],
      ['searchB', []],
      ['pickB', [['EARTH', 'Cyprus… and Peru! Cy-PERU!', 'Кипр… и Перу! Ки-ПЕРУ!'], ['PE', 'Cy-pe-ru!', 'Ки-пе-ру!', 'Sigh... peh... roo!'], ['CROWD', 'Ha-ha!', 'Ха-ха!']]],
      ['jump', []],
      ['caps', []],
      ['lever', [['EARTH', 'Pulling!', 'Тяну!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N13', 'Cyperu! An island in the Andes!', 'Киперу! Остров в Андах!']]],
      ['fact', [['EARTH', 'Cyperu! 1.3 million square kilometres!', 'Киперу! 1,3 миллиона квадратных километров!', 'Cyperu! One point three million square kilometres!']]],
      ['back', []]]),

    // 14 (S) ID+MC — as it was (the only ERROR)
    R(14, 'ID', 'MC', 'N14', 'MONADONESIA', false, [
      ['search', [['EARTH', "Who's next?", 'Кто следующий?']]],
      ['pickA', [['ID', 'Me? Me! Selamat!', 'Я? Я! Ура!'], ['EARTH', 'Indonesia!', 'Индонезия!']]],
      ['searchB', []],
      ['pickB', [['MC', 'Finally. Someone noticed me.', 'Наконец-то меня заметили.'], ['EARTH', 'And… Monaco!', 'И… Монако!']]],
      ['jump', [['CROWD', 'Yeaaah!', 'Е-е-е!']]],
      ['stage', [['ID', "Hi! I'm huge!", 'Привет! Я огромная!'], ['MC', "I'm tiny. But rich.", 'А я крошка. Зато богатая.']]],
      ['caps', [['EARTH', 'Into the capsules!', 'В капсулы!']]],
      ['glass', [['MC', 'Nice flag. Mine is older.', 'Милый флаг. Мой старше.'], ['ID', "Wait… that's MY flag!", 'Стоп… это же МОЙ флаг!']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['error', [['EARTH', 'Same flag?! Come on!', 'Один и тот же флаг?! Ну давай!'], ['CROWD', 'Ha-ha-ha!', 'Ха-ха-ха!'], ['EARTH', 'Work, you silly machine!', 'Работай, глупая машина!']]],
      ['flash', []],
      ['birth', [['N14', 'Ta-da! Same flag, now with a crown!', 'Та-да! Тот же флаг, теперь с короной!']]],
      ['fact', [['EARTH', 'Monadonesia! 283 million people!', 'Монадонезия! 283 миллиона жителей!', 'Monadonesia! Two hundred eighty-three million people!']]],
      ['back', [['MC', "Now I'm big!", 'Теперь я большая!'], ['ID', "Now I'm rich!", 'А я богатая!']]]], { error: true }),

    // 15 (M) BR+AR — as it was
    R(15, 'BR', 'AR', 'N15', 'BRAZENTINA', false, [
      ['search', [['EARTH', 'Spotlight!', 'Прожектор!']]],
      ['pickA', [['BR', 'Olé olé!', 'Оле-оле!', 'Oh-lay, oh-lay!'], ['EARTH', 'Brazil!', 'Бразилия!']]],
      ['searchB', []],
      ['pickB', [['AR', 'Vamos!', 'Вамос!'], ['EARTH', 'Argentina!', 'Аргентина!']]],
      ['jump', [['CROWD', 'What a GOAL!', 'Вот это ГОЛ!']]],
      ['stage', [['BR', 'My ball!', 'Мой мяч!'], ['AR', 'My goal!', 'Мой гол!']]],
      ['caps', []],
      ['glass', [['EARTH', 'No football inside!', 'В машине без футбола!'], ['BR', 'Just one kick!', 'Один удар!']]],
      ['lever', []],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N15', 'Brazentina! Champion of everything!', 'Бразентина! Чемпион всего!']]],
      ['fact', [['EARTH', '258 million people!', '258 миллионов!', 'Two hundred fifty-eight million people!']]],
      ['back', [['AR', 'Tango time!', 'Время танго!'], ['BR', 'Samba time!', 'Время самбы!']]]]),

    // 16 (S) GB+FR — the final, as it was
    R(16, 'GB', 'FR', 'N16', 'FRANGLAND', false, [
      ['search', [['EARTH', 'The final fusion!', 'Финальное слияние!'], ['CROWD', 'Final! Final!', 'Финал! Финал!']]],
      ['pickA', [['GB', 'Jolly good!', 'Отлично!'], ['EARTH', 'United Kingdom!', 'Великобритания!']]],
      ['searchB', []],
      ['pickB', [['FR', 'Oh là là!', 'О-ля-ля!', 'Oh la la!'], ['EARTH', 'France!', 'Франция!']]],
      ['jump', []],
      ['stage', [['GB', 'Tea, anyone?', 'Кому чаю?'], ['FR', 'Non! Croissant!', 'Нон! Круассан!'], ['GB', 'Your food is too fancy.', 'У тебя еда слишком модная.'], ['FR', 'Your food is… beige.', 'А у тебя… бежевая.'], ['CROWD', 'Ooooh!', 'У-у-у!']]],
      ['caps', []],
      ['glass', [['GB', '…Not bad.', '…Неплохо.'], ['FR', '…Pas mal.', '…Неплохо.', 'Pah mal.']]],
      ['lever', [['EARTH', 'Maximum power!', 'Максимальная мощность!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']], { big: true }],
      ['flash', [], { big: true }],
      ['birth', [['N16', 'Frangland! Tea AND croissants!', 'Франгландия! Чай И круассаны!']]],
      ['fact', [['EARTH', 'Frangland! 136 million people!', 'Франгландия! 136 миллионов!', 'Frangland! One hundred thirty-six million people!']]],
      ['back', [['EARTH', 'Sixteen new countries!', 'Шестнадцать новых стран!'], ['GB', "That's our kid!", 'Это наш ребёнок!'], ['FR', 'Notre enfant!', 'Наш ребёнок!', 'Notre enfant!']]]]),

    { kind: 'bow', phases: [   // v2: Auszealand's «G'day!» cut; «Hello!» = Monadonesia (now N14)
      ['bow', [['EARTH', 'Give them a hand!', 'Аплодисменты!'], ['CROWD', 'Bravo! Bravo!', 'Браво! Браво!'], ['N14', 'Hello!', 'Привет!'],
        ['N1', 'Namaste!', 'Намасте!'], ['N16', 'Bonjour… and hello!', 'Бонжур… и хэллоу!'], ['EARTH', 'What a show!', 'Вот это шоу!'], ['EARTH', 'But who is the best?', 'Но кто же лучший?']], { quiet: true }]] },
    { kind: 'award', phases: [   // v2 (task): 1 JAMAIKOREA, 2 JAPLAND, 3 NORWEDEN
      ['award0', [['EARTH', 'Our hall voted!', 'Зал проголосовал!'], ['CROWD', 'Ooooh…', 'У-у-у…']]],
      ['award3', [['EARTH', 'Third place: Norweden!', 'Третье место: Норвеция!'], ['N10', 'Bronze is still shiny!', 'Бронза тоже блестит!']]],
      ['award2', [['EARTH', 'Second: Japland!', 'Второе: Джапландия!'], ['N8', '…Thank you.', '…Спасибо.']]],
      ['award1', [['EARTH', 'And the winner… Jamaikorea!', 'И победитель… Ямайкорея!'], ['N7', 'Everybody, dance!', 'Все танцуют!'], ['CROWD', 'Yaaay!', 'Ура-а-а!']]]] },
    { kind: 'end', phases: [   // v2: Mexitaly's «Me again!» cut
      ['end', [['EARTH', 'Which new country is the best? Comment!', 'Какая новая страна лучшая? Пишите!'], ['EARTH', 'Which two should we fuse next?', 'Кого слить следующими?']]]] },
  ];
  // min length (s) of each phase kind; lead = silence before its first line; gap = between lines (not a wall of speech)
  const KIND = {
    hook: { min: 8, lead: .2 }, search: { min: 3.0, lead: .3 }, pickA: { min: 1.8, lead: .15 }, searchB: { min: 1.6, lead: 0 }, pickB: { min: 1.8, lead: .15 },
    jump: { min: 2.0, lead: .3 }, stage: { min: 2.6, lead: .3 }, caps: { min: 2.2, lead: .2 }, glass: { min: 2.6, lead: .4 }, swap: { min: 4.0, lead: .2 },
    refuse: { min: 4.5, lead: .5 }, lever: { min: 2.8, lead: .2 }, count: { min: 2.6, lead: .1 }, error: { min: 3.4, lead: .3 }, flash: { min: 2.4, lead: 0 },
    birth: { min: 2.6, lead: 1.0 }, fact: { min: 3.2, lead: .2 }, back: { min: 3.4, lead: .6 }, both: { min: 2.4, lead: .3 }, jumpcaps: { min: 2.6, lead: .4 },
    bow: { min: 22, lead: .5 }, award0: { min: 5, lead: .3 }, award3: { min: 5, lead: .5 }, award2: { min: 5, lead: .5 }, award1: { min: 6.5, lead: .5 }, end: { min: 12, lead: .8 } };
  const GAP = .3, TAIL = .35, QUIET_GAP = 1.4;   // JP+FI: the silences between lines are the joke (≤ 2 s)
  // every voiced line with a stable id (segment / phase / index) — the voice takes and the layout use it
  const lines = []; SEG.forEach((s, si) => s.phases.forEach(([k, L], pi) => L.forEach((l, li) => lines.push({ id: `s${String(si).padStart(2, '0')}_p${String(pi).padStart(2, '0')}_${li}_${l[0]}`, seg: si, ph: pi, k, who: l[0], text: l[1], ru: l[2], say: l[3] || l[1] }))));
  return { SEG, KIND, GAP, TAIL, QUIET_GAP, lines };
})();
