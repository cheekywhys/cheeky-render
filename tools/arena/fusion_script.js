// tools/arena/fusion_script.js — long_fusion_1 «COUNTRY FUSION SHOW», the WHOLE video as data: segments → phases → lines.
// Shared by the page (window.FSCRIPT, scene_fusion_full.js) and Node (tools/cloud/fusion_voices_chain.mjs evaluates it with a fake window).
// A line = [who, EN (subtitles / on-screen, CAPS allowed), RU (for the owner), voice text (optional: numbers spelled out)].
// The voice text gets CAPS words lower-cased by the voice pipeline (rule 09.12: «Pick ME!» is voiced «Pick me!», shown with CAPS).
// Phase timing is NOT here: tools/arena/fusion_layout.mjs lays the phases out from the real length of every voiced take
// (phase = max(min length of its kind, lead + lines + gaps)) → tools/arena/data/fusion_timing.json, which the scene reads.
// Numbers: STORYBOARD_fusion_show_1.md §0c (UN WPP 2024 / CIA World Factbook), checked by the owner 09.12.
// Phase kinds — full round: search pickA searchB pickB jump stage caps glass lever count flash birth fact back;
//   twists: error (ERROR sign + Earth kicks the machine, R11 only), refuse (R4 CH sits ON a capsule); lever { by: 'A' } = the pair's A hops out
//   and pulls (R12 USA), { after: s } = the phase lasts s after its last line; (swap / jam: code kept, no longer used — order 09.12);
//   fast round: both jumpcaps glass lever flash birth fact back; show: hook, bow, award, end.
// After EVERY fusion the `flash` phase has no words (1–2 s: the stands react, the machine sounds) — owner 09.12.
window.FSCRIPT = (() => {
  const R = (n, a, b, N, name, fast, phases, o = {}) => ({ n, a, b, N, name, fast, phases, ...o });
  const SEG = [
    { kind: 'hook', phases: [
      ['hook', [['CROWD', 'Woooo!', 'У-у-у!'], ['EARTH', 'Welcome to the Country Fusion Show!', 'Добро пожаловать на шоу слияния стран!'],
        ['EARTH', 'Thirty-two countries. Sixteen fusions.', '32 страны. 16 слияний.'], ['US', 'Pick ME!', 'Выбери МЕНЯ!'], ['BR', 'No, me!', 'Нет, меня!'],
        ['EARTH', "Let's see what we create!", 'Посмотрим, что получится!']]]] },

    // ===== long_fusion_1_order (owner 09.12): NEW ROUND ORDER, N1…N16 = the new numbers (fusion_art.js FUSED follows the same order).
    // A joke / trick at most ONCE per video and not at the start: «same flags» + ERROR only ID+MC (11), «our kid» only GB+FR (16), no jams, no swap.
    R(1, 'IN', 'NP', 'N1', 'NEPINDIA', false, [
      ['search', [['EARTH', 'Spotlight, find our first couple!', 'Прожектор, найди первую пару!']]],
      ['pickA', [['IN', 'Namaste, everyone!', 'Намасте всем!'], ['EARTH', 'India!', 'Индия!']]],
      ['searchB', []],
      ['pickB', [['NP', 'Up here!', 'Я тут, наверху!'], ['EARTH', 'Nepal!', 'Непал!']]],
      ['jump', []],
      ['caps', [['EARTH', 'Into the capsules!', 'В капсулы!']]],   // the NP «sits on the capsule» refusal cut (a 2nd refusal = a repeat; round 1 = clean): ready takes instead
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N1', 'Nepindia! A flag with corners AND a wheel!', 'Непиндия! Флаг с углами И колесом!']]],
      ['fact', [['EARTH', 'Almost one and a half BILLION people!', 'Почти полтора МИЛЛИАРДА жителей!'], ['CROWD', 'WHAT?!', 'ЧТО?!']]],
      ['back', [['IN', 'Welcome to the family!', 'Добро пожаловать в семью!'], ['NP', "I'm the tall part!", 'А я — высокая часть!']]]]),

    R(2, 'SI', 'SK', 'N2', 'SLOVAKENIA', false, [
      ['search', [['EARTH', 'Spotlight!', 'Прожектор!']]],
      ['pickA', [['EARTH', 'Slovenia!', 'Словения!']]],
      ['searchB', []],
      ['pickB', [['EARTH', 'Slovakia!', 'Словакия!']]],
      ['jump', []],
      ['stage', [['SI', 'I have mountains!', 'У меня горы!'], ['SK', 'I have MORE mountains!', 'А у меня гор больше!']]],
      ['caps', []],
      ['glass', []],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N2', 'Slovakenia! Mountains AND more mountains!', 'Словакения! Горы И ещё горы!']]],
      ['fact', [['EARTH', 'Slovakenia. Easy! 7.6 million!', 'Словакения. Легко! 7,6 миллиона!', 'Slovakenia. Easy! Seven point six million!']]],   // CROWD «Nine!» cut: rating = a trick, kept once (R13 cards)
      ['back', [['SK', 'Great hiking!', 'Отличные походы!'], ['SI', 'Greater hiking!', 'Ещё лучше!']]]]),

    R(3, 'MX', 'IT', 'N3', 'MEXITALY', false, [
      ['search', [['EARTH', "Who's hungry?", 'Кто голодный?']]],
      ['pickA', [['MX', '¡Ándale!', 'Вперёд!', 'Andale!'], ['EARTH', 'Mexico!', 'Мексика!']]],
      ['searchB', []],
      ['pickB', [['IT', "Mamma mia, it's me!", 'Мамма миа, это я!'], ['EARTH', 'Italy!', 'Италия!']]],
      ['jump', []],
      ['caps', []],
      ['glass', [['MX', 'Tacos!', 'Тако!'], ['IT', 'Pizza!', 'Пицца!'], ['MX', 'TACOS!', 'ТАКО!'], ['IT', 'PIZZA!', 'ПИЦЦА!'], ['MX', '…Pizza tacos?', '…Пицца-тако?'], ['CROWD', 'Yummy!', 'Вкусно!']]],
      ['lever', []],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N3', 'Mexitaly! Who wants a slice?', 'Мекситалия! Кому кусочек?']]],
      ['fact', [['EARTH', '190 million — and very hungry!', '190 миллионов — и все голодные!', 'One hundred ninety million, and very hungry!']]],
      ['back', [['TR', 'Me! Me!', 'Мне! Мне!']]]]),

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

    R(5, 'AU', 'NZ', 'N5', 'AUSZEALAND', false, [
      ['search', [['EARTH', 'Next!', 'Дальше!']]],
      ['pickA', [['AU', "G'day!", 'Здорово!'], ['EARTH', 'Australia!', 'Австралия!']]],
      ['searchB', []],
      ['pickB', [['NZ', 'Kia ora!', 'Привет!'], ['EARTH', 'New Zealand!', 'Новая Зеландия!']]],
      ['jump', []],
      ['stage', [['NZ', 'Kiwi power, mate!', 'Сила киви!'], ['AU', 'Kangaroo power, cousin!', 'Сила кенгуру!']]],
      ['caps', []],
      ['glass', [['AU', "It's hot in here!", 'Жарко тут!'], ['NZ', "You're always hot!", 'Тебе всегда жарко!']]],
      ['lever', [['CROWD', 'Jump! Jump!', 'Прыгай! Прыгай!']]],   // no jam: the lever works at once
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N5', 'Auszealand! Upside-down and proud!', 'Ауззеландия! Вверх ногами и гордимся!']]],
      ['fact', [['EARTH', '8 million square kilometres!', '8 миллионов квадратных километров!', 'Eight million square kilometres!']]],
      ['back', [['NZ', 'The kiwi gets a medal!', 'Киви — медаль!']]]]),

    R(6, 'DE', 'NL', 'N6', 'NETHERMANY', true, [
      ['both', [['NL', 'Ring ring!', 'Дзынь-дзынь!'], ['DE', 'Left, right, left!', 'Левой, правой, левой!'], ['EARTH', 'Germany and the Netherlands!', 'Германия и Нидерланды!']]],
      ['jumpcaps', [['DE', 'Punctual fusion, please.', 'Слияние — строго по графику.'], ['NL', 'Bike lane, please!', 'Дорожку для велика, пожалуйста!']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['flash', []],
      ['birth', [['N6', 'Nethermany! On time AND on a bike!', 'Незермания! Вовремя И на велике!']]],
      ['fact', [['EARTH', '103 million!', '103 миллиона!', 'One hundred and three million!']]],
      ['back', []]]),

    R(7, 'IE', 'CI', 'N7', 'IVORLAND', false, [
      ['search', [['EARTH', "Who's next?", 'Кто следующий?']]],
      ['pickA', [['IE', 'Top of the morning!', 'Доброе утречко!'], ['EARTH', 'Ireland!', 'Ирландия!']]],
      ['searchB', []],
      ['pickB', [['CI', "It's my turn, yes!", 'Мой черёд, да!'], ['EARTH', "Côte d'Ivoire!", 'Кот-д\'Ивуар!', 'Coat de Vwar!']]],
      ['jump', []],
      ['stage', [['CI', "Let's make something fresh!", 'Давай сделаем что-то новое!'], ['IE', "Lucky clover, let's go!", 'Счастливый клевер, поехали!'], ['CROWD', 'Ooooh!', 'У-у-у!']]],
      ['caps', []],
      ['lever', [['EARTH', 'Pulling!', 'Тяну!']]],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N7', 'Ivorland! Shamrocks and elephants!', 'Айворленд! Клевер и слоны!']]],
      ['fact', [['EARTH', 'Ivorland! 37 million people!', 'Айворленд! 37 миллионов жителей!', 'Ivorland! Thirty-seven million people!']]],
      ['back', []]]),   // IE «Lucky kid!» cut: «kid» only in the final (GB+FR)

    R(8, 'JP', 'FI', 'N8', 'JAPLAND', false, [   // the cover pair, mid-video; the joke: they are silent — crickets; quiet ≤ 2 s at a time
      ['search', [['EARTH', 'Spotlight!', 'Прожектор!']]],
      ['pickA', [['EARTH', 'Japan!', 'Япония!']]],
      ['searchB', []],
      ['pickB', [['EARTH', 'Finland!', 'Финляндия!']]],
      ['jump', [['EARTH', 'Say hello!', 'Поздоровайтесь!']]],
      ['stage', [['CROWD', 'Say something!', 'Скажите что-нибудь!']], { quiet: true }],
      ['caps', [['EARTH', 'Any last words?', 'Последние слова?']]],
      ['glass', [['EARTH', '…Okay!', '…Ладно!'], ['JP', '…Hai.', '…Да.'], ['FI', 'Yes! Yes!', 'Да! Да!'], ['IT', 'Finally, a word!', 'Наконец-то слово!']], { quiet: true }],
      ['lever', [['EARTH', 'Pulling!', 'Тяну!']]],
      ['count', []],
      ['flash', []],
      ['birth', [['N8', 'Japland. Pleased to meet you.', 'Джапландия. Очень приятно.']]],
      ['fact', [['EARTH', 'Japland! The quietest country ever! 129 million people!', 'Джапландия! Самая тихая страна! 129 миллионов!', 'Japland! The quietest country ever! One hundred twenty-nine million people!']]],
      ['back', [['CROWD', 'Ten…', 'Десять…']]]], { silent: true }),

    R(9, 'MY', 'LR', 'N9', 'MALIBERIA', true, [
      ['both', [['EARTH', 'Malaysia and Liberia… stripes everywhere!', 'Малайзия и Либерия… одни полоски!']]],
      ['jumpcaps', [['MY', 'We have fourteen stripes!', 'У нас четырнадцать полос!'], ['LR', 'Eleven! And a star!', 'Одиннадцать! И звезда!']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['flash', []],
      ['birth', [['N9', 'Stripes AND a moon!', 'Полоски И луна!']]],
      ['fact', [['EARTH', 'Maliberia! 41 million!', 'Малиберия! 41 миллион!', 'Maliberia! Forty-one million!']]],
      ['back', []]]),   // US «Hey, nice stripes!» cut

    R(10, 'TR', 'GR', 'N10', 'GREEKEY', true, [
      ['both', [['EARTH', 'Turkey and Greece!', 'Турция и Греция!'], ['TR', 'Baklava!', 'Пахлава!'], ['GR', 'MY baklava!', 'МОЯ пахлава!']]],
      ['jumpcaps', [['TR', "…It's good.", '…А вкусно.'], ['GR', '…Yours too.', '…И твоя.']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],
      ['flash', []],
      ['birth', [['N10', 'Greekey! Sweet and sunny!', 'Грикия! Сладкая и солнечная!']]],
      ['fact', [['EARTH', '98 million!', '98 миллионов!', 'Ninety-eight million!']]],
      ['back', []]]),

    R(11, 'ID', 'MC', 'N11', 'MONADONESIA', false, [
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
      ['birth', [['N11', 'Ta-da! Same flag, now with a crown!', 'Та-да! Тот же флаг, теперь с короной!']]],
      ['fact', [['EARTH', 'Monadonesia! 283 million people!', 'Монадонезия! 283 миллиона жителей!', 'Monadonesia! Two hundred eighty-three million people!']]],
      ['back', [['MC', "Now I'm big!", 'Теперь я большая!'], ['ID', "Now I'm rich!", 'А я богатая!']]]], { error: true }),

    R(12, 'US', 'CA', 'N12', 'CANAMERICA', false, [
      ['search', [['EARTH', 'Spotlight!', 'Прожектор!']]],
      ['pickA', [['US', 'Finally! USA!', 'Наконец-то! США!', 'Finally! U.S.A.!'], ['EARTH', 'USA!', 'США!', 'U.S.A.!']]],
      ['searchB', []],
      ['pickB', [['CA', 'Oh! Sorry, is it me?', 'Ой! Извините, это я?'], ['EARTH', 'Canada!', 'Канада!']]],
      ['jump', [['US', "Let's go BIG!", 'Давай по-крупному!'], ['CA', 'Sorry, is this okay?', 'Извините, так можно?']]],
      ['caps', []],
      ['glass', [['US', "I'm number one!", 'Я номер один!'], ['CA', "I'm bigger, eh.", 'Я вообще-то больше.']]],
      ['lever', [['US', "Let me pull it, I'm the strongest!", 'Дай я, я самый сильный!'], ['CA', 'Sorry, go ahead!', 'Простите, пожалуйста!']], { by: 'A', after: 2.4 }],   // USA hops out, pulls — works at once
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N12', 'Canamerica! Big, and sorry about it!', 'Канамерика! Большая — и извиняюсь за это!']]],
      ['fact', [['EARTH', 'Twenty million square kilometres — bigger than Russia!', '20 млн км² — больше России!'], ['CROWD', 'Whoa!', 'Ого!']]],
      ['back', [['US', 'Told you. BIG.', 'Говорил же. ПО-КРУПНОМУ.']]]]),

    R(13, 'NO', 'SE', 'N13', 'NORWEDEN', false, [   // = the probe's round (scene_fusion_r8.js)
      ['search', [['EARTH', "Who's next? Spotlight… go!", 'Кто следующий? Прожектор… давай!']]],   // US «Pick me!» cut: the USA is already fused (R12)
      ['pickA', [['NO', 'Who, me?! Ja!', 'Кто, я?! Да!'], ['EARTH', 'Norway!', 'Норвегия!'], ['IT', 'Not me…', 'Не я…']]],
      ['searchB', []],
      ['pickB', [['SE', 'Finally!', 'Наконец-то!'], ['EARTH', 'And… Sweden!', 'И… Швеция!']]],
      ['jump', [['NO', 'Wheee!', 'Уи-и-и!']]],
      ['stage', [['NO', 'Hey neighbour, I have oil!', 'Эй, сосед, у меня нефть!'], ['SE', 'I have IKEA!', 'А у меня ИКЕА!'], ['CROWD', 'Ooooh!', 'У-у-у!']]],
      ['caps', [['EARTH', 'Into the capsules!', 'В капсулы!']]],
      ['glass', [['NO', 'Knock knock! Let me out!', 'Тук-тук! Выпустите!'], ['SE', "It's warm in here!", 'Тут тепло!']]],
      ['lever', []],
      ['count', [['CROWD', 'Three! Two! One!', 'Три! Два! Один!']]],
      ['flash', []],
      ['birth', [['N13', "I'm NORWEDEN! Look at my flag!", 'Я НОРВЕЦИЯ! Смотрите, какой флаг!']]],
      ['fact', [['EARTH', 'Norweden! Sixteen million people!', 'Норвеция! 16 миллионов!'], ['GR', 'Ten!', 'Десять!'], ['NP', 'Two?!', 'Два?!'], ['GR', 'TEN!', 'ДЕСЯТЬ!']], { rate: { MX: 10, US: 10, TR: 7, CA: 9, NP: 2, GR: 10 } }],
      ['back', [['NO', 'Skål!', 'Будем!', 'Skoal!'], ['SE', 'Skål!', 'Будем!', 'Skoal!']]]]),

    R(14, 'BR', 'AR', 'N14', 'BRAZENTINA', false, [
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
      ['birth', [['N14', 'Brazentina! Champion of everything!', 'Бразентина! Чемпион всего!']]],
      ['fact', [['EARTH', '258 million people!', '258 миллионов!', 'Two hundred fifty-eight million people!']]],
      ['back', [['AR', 'Tango time!', 'Время танго!'], ['BR', 'Samba time!', 'Время самбы!']]]]),

    R(15, 'TD', 'RO', 'N15', 'CHADMANIA', true, [
      ['both', [['EARTH', 'Chad and Romania!', 'Чад и Румыния!']]],
      ['jumpcaps', [['TD', 'Desert power!', 'Сила пустыни!'], ['RO', 'Dracula says hi!', 'Дракула передаёт привет!']]],
      ['lever', [['EARTH', "Let's fuse!", 'Сливаем!']]],   // ready take: without the cut error phase this was 6.5 s without a voice
      ['flash', []],
      ['birth', [['N15', 'Chadmania! Hot days, spooky nights!', 'Чадмания! Жаркие дни, жуткие ночи!']]],
      ['fact', [['EARTH', '39 million!', '39 миллионов!', 'Thirty-nine million!']]],
      ['back', [['TD', 'Not bad!', 'Неплохо!'], ['RO', 'Not bad at all!', 'Совсем неплохо!']]]]),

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

    { kind: 'bow', phases: [
      ['bow', [['EARTH', 'Give them a hand!', 'Аплодисменты!'], ['CROWD', 'Bravo! Bravo!', 'Браво! Браво!'], ['N11', 'Hello!', 'Привет!'], ['N5', "G'day!", 'Здорово!'],
        ['N1', 'Namaste!', 'Намасте!'], ['N16', 'Bonjour… and hello!', 'Бонжур… и хэллоу!'], ['EARTH', 'What a show!', 'Вот это шоу!'], ['EARTH', 'But who is the best?', 'Но кто же лучший?']], { quiet: true }]] },
    { kind: 'award', phases: [
      ['award0', [['EARTH', 'Our hall voted!', 'Зал проголосовал!'], ['CROWD', 'Ooooh…', 'У-у-у…']]],
      ['award3', [['EARTH', 'Third place: Japland!', 'Третье место: Джапландия!'], ['N8', '…Thank you.', '…Спасибо.']]],
      ['award2', [['EARTH', 'Second: Norweden!', 'Второе: Норвеция!'], ['N13', 'Silver is still shiny!', 'Серебро тоже блестит!']]],
      ['award1', [['EARTH', 'And the winner… Mexitaly!', 'И победитель… Мекситалия!'], ['N3', 'Pizza tacos for everyone!', 'Всем пицца-тако!'], ['CROWD', 'Yaaay!', 'Ура-а-а!']]]] },
    { kind: 'end', phases: [
      ['end', [['EARTH', 'Which new country is the best? Comment!', 'Какая новая страна лучшая? Пишите!'], ['EARTH', 'Which two should we fuse next?', 'Кого слить следующими?'], ['N3', 'Me again!', 'Снова меня!']]]] },
  ];
  // min length (s) of each phase kind; lead = silence before its first line; gap = between lines (not a wall of speech)
  const KIND = {
    hook: { min: 8, lead: .2 }, search: { min: 3.0, lead: .3 }, pickA: { min: 1.8, lead: .15 }, searchB: { min: 1.6, lead: 0 }, pickB: { min: 1.8, lead: .15 },
    jump: { min: 2.0, lead: .3 }, stage: { min: 2.6, lead: .3 }, caps: { min: 2.2, lead: .2 }, glass: { min: 2.6, lead: .4 }, swap: { min: 4.0, lead: .2 },
    refuse: { min: 4.5, lead: .5 }, lever: { min: 2.8, lead: .2 }, count: { min: 2.6, lead: .1 }, error: { min: 3.4, lead: .3 }, flash: { min: 2.4, lead: 0 },
    birth: { min: 2.6, lead: 1.0 }, fact: { min: 3.2, lead: .2 }, back: { min: 3.4, lead: .6 }, both: { min: 2.4, lead: .3 }, jumpcaps: { min: 2.6, lead: .4 },
    bow: { min: 22, lead: .5 }, award0: { min: 5, lead: .3 }, award3: { min: 5, lead: .5 }, award2: { min: 5, lead: .5 }, award1: { min: 6.5, lead: .5 }, end: { min: 12, lead: .8 } };
  const GAP = .3, TAIL = .35, QUIET_GAP = 1.4;   // R11: the silences between lines are the joke (≤ 2 s)
  // every voiced line with a stable id (segment / phase / index) — the voice takes and the layout use it
  const lines = []; SEG.forEach((s, si) => s.phases.forEach(([k, L], pi) => L.forEach((l, li) => lines.push({ id: `s${String(si).padStart(2, '0')}_p${String(pi).padStart(2, '0')}_${li}_${l[0]}`, seg: si, ph: pi, k, who: l[0], text: l[1], ru: l[2], say: l[3] || l[1] }))));
  return { SEG, KIND, GAP, TAIL, QUIET_GAP, lines };
})();
