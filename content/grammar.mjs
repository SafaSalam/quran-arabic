// Grammar lessons, in the order they build on each other: kinds of word and
// pronouns, then nouns and particles, then verbs, then verb families.
//
// examples:  ['surah:verse:first-last word', 'what it means', 'what to notice']
//            The Arabic is filled in from the Quran text by scripts/build-grammar.mjs.
// table:     rows of [Arabic, pronunciation, meaning]
// questions: ['question', 'right answer', 'wrong answers'..., optional { word: 'surah:verse:word' }]

export const parts = [
  { name: 'The building blocks', lessons: [
    {
      title: 'Three kinds of word',
      text: ['Every Arabic word is one of three kinds. A noun (ism) names a person, thing, idea or quality. A verb (fiʿl) is an action with a time. A particle (ḥarf) is a small word, like “from” or “not”, that needs other words to make sense.',
        'A quick test: if a word starts with al- (“the”), or ends in the -un, -an or -in sound, it is a noun.'],
      examples: [['2:2:2-2', 'the book', 'Noun: it starts with al-'], ['113:2:4-4', 'He created', 'Verb: an action in the past'], ['2:5:2-2', 'on', 'Particle']],
      questions: [['What kind of word is this?', 'Noun', 'Verb', 'Particle', { word: '1:2:1' }], ['What kind of word is this?', 'Verb', 'Noun', 'Particle', { word: '1:5:2' }], ['What kind of word is this?', 'Particle', 'Noun', 'Verb', { word: '113:2:1' }], ['Which ending tells you a word is a noun?', '-un, -an or -in', '-ū', '-ta']],
    },
    {
      title: 'Roots: one idea, many words',
      text: ['Most Arabic words grow from a root, usually three letters carrying one core idea. Vowels and extra letters are added around the root to make different words.',
        'This is the biggest shortcut in Quranic Arabic. When you meet a new word, look for three letters you already know.'],
      table: [['كَتَبَ', 'kataba', 'he wrote'], ['كِتَاب', 'kitāb', 'book, something written'], ['كَاتِب', 'kātib', 'writer'], ['مَكْتُوب', 'maktūb', 'written']],
      examples: [['2:2:2-2', 'the book', 'Root k-t-b'], ['6:12:9-9', 'He has decreed (written)', 'The same root, as a verb'], ['2:183:4-4', 'is prescribed (written)', 'The same root again']],
      questions: [['How many letters do most roots have?', 'Three', 'Two', 'Five'], ['ʿabada means “he worshipped”. What is an ʿābid?', 'A worshipper', 'A writer', 'A messenger'], ['Which word shares its root with raḥmah, “mercy”?', 'raḥīm', 'rasūl', 'rabb']],
    },
    {
      title: '“The” and “a”',
      text: ['Al- at the front means “the”. Without it, the word usually ends in an extra n sound, called tanwīn (-un, -an, -in), which works like “a” or “some”. A word never has both.',
        'Before some letters, the l of al- blends in: al + raḥmān is said ar-raḥmān. The spelling keeps the l.'],
      examples: [['24:35:9-9', 'a lamp', 'Ends in -un: “a”'], ['24:35:10-10', 'the lamp', 'Starts with al-: “the”'], ['55:1:1-1', 'the Most Compassionate', 'Said ar-, written al-']],
      questions: [['What does al- mean?', 'the', 'and', 'from'], ['Is this “a lamp” or “the lamp”?', 'a lamp', 'the lamp', { word: '24:35:9' }], ['Is this “a glass” or “the glass”?', 'the glass', 'a glass', { word: '24:35:13' }]],
    },
    {
      title: 'He, she, they, you, I, we',
      text: ['These words stand alone. Arabic has separate words for “you” to one person and “you” to a group. It also has forms for exactly two people, which are less common.',
        'Arabic needs no word for “is” or “are” in the present: huwa llāhu is “He is Allah”.'],
      table: [['هُوَ', 'huwa', 'he, it'], ['هِيَ', 'hiya', 'she, it'], ['هُمْ', 'hum', 'they'], ['أَنتَ', 'anta', 'you (one)'], ['أَنتُمْ', 'antum', 'you all'], ['أَنَا', 'anā', 'I'], ['نَحْنُ', 'naḥnu', 'we']],
      examples: [['112:1:2-3', 'He is Allah', 'No word for “is”'], ['2:11:10-11', 'we are reformers', 'naḥnu: we'], ['88:21:3-4', 'you are a reminder', 'anta: you, one person']],
      questions: [['What does this mean?', 'they', 'he', 'we', 'you all', { word: '2:8:10' }], ['What does this mean?', 'we', 'I', 'they', 'you all', { word: '2:11:10' }], ['What does this mean?', 'He', 'She', 'They', 'I', { word: '112:1:2' }]],
    },
    {
      title: 'Endings that mean his, your, our',
      text: ['The same people appear as short endings. On a noun the ending means “his”, “your” or “our”. On a verb or particle it means “him”, “you” or “us”.',
        'These endings are everywhere, so learning seven of them unlocks part of nearly every verse.'],
      table: [['ـهُ', '-hu, -hi', 'his, him'], ['ـهَا', '-hā', 'her, its'], ['ـهُمْ', '-hum, -him', 'their, them'], ['ـكَ', '-ka', 'your, you (one)'], ['ـكُمْ', '-kum', 'your, you all'], ['ـِي', '-ī', 'my, me'], ['ـنَا', '-nā', 'our, us']],
      examples: [['94:1:4-4', 'your chest', '-ka: your'], ['98:8:3-3', 'their Lord', '-him: their'], ['1:6:1-1', 'guide us', '-nā: us'], ['109:6:1-2', 'for you is your religion', '-kum, twice']],
      questions: [['Whose Lord is this?', 'your Lord', 'their Lord', 'our Lord', 'his Lord', { word: '96:1:3' }], ['Whose Lord is this?', 'their Lord', 'your Lord', 'our Lord', 'my Lord', { word: '98:8:3' }], ['What does -nā mean?', 'us, our', 'you, your', 'them, their', 'me, my']],
    },
    {
      title: 'Small words that lead a noun',
      text: ['These particles come before a noun, or take one of the endings you just learned. Bi- and li- are written joined to the next word.',
        'The noun after them usually ends in an i sound: fī l-arḍi, “in the earth”.'],
      table: [['مِن', 'min', 'from'], ['إِلَىٰ', 'ilā', 'to'], ['فِي', 'fī', 'in'], ['عَلَىٰ', 'ʿalā', 'on'], ['عَن', 'ʿan', 'about, away from'], ['بِـ', 'bi-', 'with, by, in'], ['لِـ', 'li-', 'for, belonging to']],
      examples: [['2:11:6-7', 'in the earth', 'fī'], ['1:2:1-2', 'praise is for Allah', 'li- joined to Allah'], ['96:4:2-3', 'taught by the pen', 'bi- joined to “the pen”'], ['1:7:4-4', 'upon them', 'ʿalā + -him']],
      questions: [['What does this mean?', 'upon them', 'from them', 'in them', 'to them', { word: '1:7:4' }], ['What does this mean?', 'in it', 'from it', 'upon it', 'to it', { word: '2:2:5' }], ['Which one means “from”?', 'min', 'ilā', 'fī', 'ʿalā']],
    },
  ] },
  { name: 'Putting nouns together', lessons: [
    {
      title: 'X of Y',
      text: ['Put two nouns side by side and you get “X of Y”. There is no separate word for “of”. This pair is called iḍāfah.',
        'Two signs help you spot it. The first noun has neither al- nor a final n sound, and the second ends in an i sound.'],
      examples: [['1:2:3-4', 'Lord of the worlds', 'Two nouns, no “of”'], ['97:3:1-2', 'the Night of Power', ''], ['110:1:3-4', 'the help of Allah', ''], ['105:1:6-7', 'with the companions of the elephant', '']],
      questions: [['yawmi d-dīni is…', 'the Day of Judgement', 'the Day and the Judgement', 'a judged day'], ['rasūl means “messenger”. What is rasūlu llāhi?', 'the Messenger of Allah', 'Allah is a messenger', 'a messenger to Allah'], ['Which noun in the pair can take al-?', 'The second', 'The first', 'Neither']],
    },
    {
      title: 'Describing words come second',
      text: ['English says “the straight path”. Arabic says “the path, the straight”. The describing word follows the noun and copies it: both have al- or neither does, and the endings match.',
        'If only the first noun has al-, you usually have a full sentence instead: “the X is Y”.'],
      examples: [['1:6:2-3', 'the straight path', 'Both have al-'], ['2:8:7-8', 'in the Last Day', 'Both have al-'], ['48:1:4-5', 'a clear victory', 'Neither has al-'], ['24:35:15-16', 'a brilliant star', 'Neither has al-']],
      questions: [['Where does the describing word go?', 'After the noun', 'Before the noun', 'At the end of the sentence'], ['ʿadhābun is “a punishment” and alīmun is “painful”. What is ʿadhābun alīmun?', 'a painful punishment', 'the punishment is pain', 'the pain of punishment'], ['If the noun has al-, the describing word…', 'has al- too', 'loses al-', 'comes first']],
    },
    {
      title: 'Masculine and feminine',
      text: ['Every noun is masculine or feminine, even things. The usual sign of a feminine noun is the ending ة, said -ah when you stop and -at- when you continue.',
        'Some words are feminine without the sign, such as arḍ (earth), shams (sun) and nafs (soul). Verbs and pronouns change to match, so “she” may simply mean “it”.'],
      examples: [['97:3:1-1', 'night', 'Ends in ة'], ['99:1:1-3', 'when the earth is shaken', 'arḍ is feminine, so the verb ends in -t'], ['91:9:4-4', 'purifies it', '-hā, “her”, means the soul']],
      questions: [['What is the usual sign of a feminine noun?', 'ة', 'ال', 'و'], ['nafs, “soul”, is…', 'feminine', 'masculine', 'neither'], ['muʾmin is a believing man. A believing woman is…', 'muʾminah', 'muʾminūn', 'al-muʾmin']],
    },
    {
      title: 'More than one',
      text: ['Many words for people add -ūn or -īn for the plural. Many feminine words add -āt. Exactly two of something adds -ān or -ayn.',
        'Lots of common words change shape inside instead, a bit like “man, men”. Learn those as you meet them.'],
      table: [['مُؤْمِن ← مُؤْمِنُونَ', 'muʾmin, muʾminūn', 'believer, believers'], ['جَنَّة ← جَنَّات', 'jannah, jannāt', 'garden, gardens'], ['كِتَاب ← كُتُب', 'kitāb, kutub', 'book, books'], ['رَسُول ← رُسُل', 'rasūl, rusul', 'messenger, messengers']],
      examples: [['23:1:3-3', 'the believers', '-ūn'], ['2:25:8-8', 'gardens', '-āt'], ['2:285:13-14', 'and His books and His messengers', 'Changed inside: kutub, rusul'], ['9:40:11-11', 'the two', 'Two of something']],
      questions: [['muslim is one Muslim. What does muslimūn mean?', 'Muslims', 'two Muslims', 'a Muslim woman'], ['āyah is “sign”. What does āyāt mean?', 'signs', 'two signs', 'my sign'], ['kutub is the plural of…', 'kitāb', 'kātib', 'kataba']],
    },
    {
      title: 'Endings that show who did it',
      text: ['The last vowel of a noun tells you its job. -u marks the one doing the action, or the subject. -a marks the one it is done to. -i comes after particles like min and fī, and in the second half of “X of Y”.',
        'So Arabic can move words around for emphasis and stay clear. Watch the ending, not the order.'],
      table: [['ٱللَّهُ', 'allāhu', '-u: Allah does it'], ['ٱللَّهَ', 'allāha', '-a: done towards Allah'], ['ٱللَّهِ', 'allāhi', '-i: of Allah, after a particle']],
      examples: [['55:3:1-2', 'He created the human being', '-a: the one created'], ['49:10:7-8', 'and be mindful of Allah', '-a'], ['110:1:3-4', 'the help of Allah', '-i: second of a pair'], ['9:40:4-5', 'Allah helped him', '-u: the one who helped']],
      questions: [['Which ending marks the doer?', '-u', '-a', '-i'], ['After fī, “in”, a noun usually ends in…', '-i', '-u', '-a'], ['In khalaqa llāhu s-samāwāti, who creates?', 'Allah', 'the heavens', 'It isn’t clear']],
    },
    {
      title: 'This, that and those who',
      text: ['Pointing words come before the noun. “That” is sometimes used for something near but great, as in “That is the Book”.',
        'Alladhī means “the one who”, and alladhīna “those who”. They open many descriptions of people in the Quran.'],
      table: [['هَٰذَا', 'hādhā', 'this'], ['هَٰذِهِ', 'hādhihi', 'this (feminine)'], ['ذَٰلِكَ', 'dhālika', 'that'], ['تِلْكَ', 'tilka', 'that (feminine)'], ['أُولَٰئِكَ', 'ulāʾika', 'those'], ['ٱلَّذِي', 'alladhī', 'the one who'], ['ٱلَّذِينَ', 'alladhīna', 'those who']],
      examples: [['2:2:1-2', 'that is the Book', 'dhālika'], ['2:25:2-3', 'those who believe', 'alladhīna'], ['96:1:4-5', 'the One who created', 'alladhī'], ['2:5:6-8', 'and those are the successful ones', 'ulāʾika']],
      questions: [['What does this mean?', 'those who', 'that', 'the one who', 'this', { word: '2:25:2' }], ['What does this mean?', 'that', 'this', 'those', 'who', { word: '2:2:1' }], ['alladhīna āmanū means…', 'those who believed', 'the one who believed', 'that is belief']],
    },
  ] },
  { name: 'Verbs', lessons: [
    {
      title: 'The past: he did',
      text: ['The simplest verb is “he did”: three root letters with short vowels, like khalaqa. Dictionaries list verbs this way.',
        'Endings show who did it. They come at the end, and always in the same pattern.'],
      table: [['خَلَقَ', 'khalaqa', 'he created'], ['خَلَقَتْ', 'khalaqat', 'she created'], ['خَلَقُوا', 'khalaqū', 'they created'], ['خَلَقْتَ', 'khalaqta', 'you created'], ['خَلَقْتُمْ', 'khalaqtum', 'you all created'], ['خَلَقْتُ', 'khalaqtu', 'I created'], ['خَلَقْنَا', 'khalaqnā', 'we created']],
      examples: [['55:3:1-1', 'He created', 'No ending'], ['95:4:2-2', 'We created', '-nā'], ['2:25:4-4', 'and they did', '-ū'], ['12:4:7-7', 'I saw', '-tu']],
      questions: [['Who did it?', 'we', 'they', 'you', 'he', { word: '48:1:2' }], ['Who did it?', 'they', 'we', 'I', 'he', { word: '2:25:4' }], ['Who did it?', 'I', 'you', 'we', 'she', { word: '12:4:7' }], ['kafara is “he disbelieved”. “They disbelieved” is…', 'kafarū', 'kafartu', 'kafarnā']],
    },
    {
      title: 'Now and later: he does',
      text: ['For the present and future, the person moves to the front of the verb: ya- he, ta- you or she, a- I, na- we. For “they” and “you all”, -ūna is added at the end too.',
        'Sa- or sawfa in front makes it clearly future: “will”.'],
      table: [['يَعْبُدُ', 'yaʿbudu', 'he worships'], ['تَعْبُدُ', 'taʿbudu', 'you worship, she worships'], ['أَعْبُدُ', 'aʿbudu', 'I worship'], ['نَعْبُدُ', 'naʿbudu', 'we worship'], ['يَعْبُدُونَ', 'yaʿbudūna', 'they worship'], ['تَعْبُدُونَ', 'taʿbudūna', 'you all worship']],
      examples: [['1:5:2-2', 'we worship', 'na-'], ['109:2:2-2', 'I worship', 'a-'], ['109:2:4-4', 'you all worship', 'ta- and -ūna'], ['26:80:4-4', 'He heals me', 'ya-']],
      questions: [['Who does it?', 'we', 'I', 'he', 'they', { word: '1:5:4' }], ['Who does it?', 'I', 'we', 'he', 'you all', { word: '109:2:2' }], ['Who does it?', 'you all', 'they', 'we', 'I', { word: '109:2:4' }], ['yaʿlamu is “he knows”. “They know” is…', 'yaʿlamūna', 'naʿlamu', 'taʿlamu']],
    },
    {
      title: 'Commands and “do not”',
      text: ['A command is made from the present: drop the front letter and cut the ending. If that leaves two consonants together, an opening i- or u- helps you say it. To a group, add -ū.',
        '“Do not” is lā with a shortened present verb. When people speak to Allah with this same form, it is a prayer.'],
      examples: [['96:1:1-1', 'Read!', 'To one person'], ['2:43:1-2', 'and establish the prayer', 'To a group: -ū'], ['17:32:1-3', 'and do not go near adultery', 'lā + present'], ['1:6:1-1', 'guide us', 'A prayer']],
      questions: [['qul is a command. What does it mean?', 'Say!', 'He said', 'I say'], ['lā taqrabū means…', 'do not go near', 'they did not go near', 'go near'], ['uʿbud is “worship!” to one person. To a group it is…', 'uʿbudū', 'yaʿbudūna', 'ʿabadū']],
    },
    {
      title: 'Saying no',
      text: ['Arabic has several words for “not”, and each tells you the time.',
        'Lam is the surprising one: the verb after it looks present, but the meaning is past.'],
      table: [['لَا', 'lā', 'not, no; do not'], ['مَا', 'mā', 'not, often about the past'], ['لَمْ', 'lam', 'did not'], ['لَن', 'lan', 'will never'], ['لَيْسَ', 'laysa', 'is not']],
      examples: [['112:3:1-2', 'He did not beget', 'lam'], ['109:2:1-2', 'I do not worship', 'lā'], ['2:8:9-11', 'and they are not believers', 'mā'], ['2:255:2-5', 'there is no god but Him', 'lā … illā']],
      questions: [['Which one means “did not”?', 'lam', 'lan', 'laysa'], ['Which one means “will never”?', 'lan', 'lam', 'mā'], ['lā … illā together means…', 'no … except', 'yes and no', 'not yet']],
    },
    {
      title: 'The doer and the done-to',
      text: ['From a simple verb you can predict two nouns. A long ā after the first root letter gives the doer: kātib, “writer”. The ma--ū- shape gives the one it is done to: maktūb, “written”.',
        'For longer verbs, both start with mu-. An i before the last letter is the doer, and an a is the done-to.'],
      table: [['خَالِق', 'khāliq', 'creator'], ['مَخْلُوق', 'makhlūq', 'created thing'], ['ظَالِم', 'ẓālim', 'wrongdoer'], ['مَظْلُوم', 'maẓlūm', 'wronged person'], ['مُؤْمِن', 'muʾmin', 'believer'], ['مُسْلِم', 'muslim', 'one who submits']],
      examples: [['39:62:1-4', 'Allah is the Creator of all things', 'khāliq'], ['1:7:6-6', 'those who earned anger', 'ma--ū-'], ['109:4:3-3', 'a worshipper', 'ʿābid'], ['2:11:11-11', 'reformers', 'mu- … -i-']],
      questions: [['kafara is “he disbelieved”. What is a kāfir?', 'a disbeliever', 'disbelief', 'they disbelieved'], ['ʿalima is “he knew”. What does maʿlūm mean?', 'known', 'knower', 'knowledge'], ['Is this the doer or the one it is done to?', 'the doer', 'the one it is done to', { word: '2:30:6' }]],
    },
    {
      title: 'It was done',
      text: ['When the doer isn’t named, the vowels inside the verb change. In the past: u then i, as in kutiba, “it was written”. In the present: u at the front and a before the end, as in yukhraju, “he is brought out”.',
        'Only the vowels change, so watch for a u on the first letter.'],
      table: [['خَلَقَ', 'khalaqa', 'he created'], ['خُلِقَ', 'khuliqa', 'he was created'], ['يَخْلُقُ', 'yakhluqu', 'he creates'], ['يُخْلَقُ', 'yukhlaqu', 'he is created']],
      examples: [['2:183:4-6', 'fasting is prescribed for you', 'kutiba'], ['112:3:4-4', 'He was not born', 'yūlad, after lam'], ['29:57:6-7', 'to Us you will be returned', 'turjaʿūna'], ['2:285:4-5', 'what was sent down to him', 'unzila']],
      questions: [['qatala is “he killed”. What does qutila mean?', 'he was killed', 'he is killing', 'kill!'], ['Which one means “it was written”?', 'kutiba', 'kataba', 'kātib'], ['What does the first letter usually carry in these verbs?', 'u', 'a', 'no vowel']],
    },
  ] },
  { name: 'Going further', lessons: [
    {
      title: 'Verb families',
      text: ['Add letters to a root and you get a new verb with a related meaning. Scholars number these families I to X. You already know family I, the simple verb.',
        'You don’t need to memorise them all. Family IV (a- at the front, “to make it happen”) and family II (doubled middle letter) are the ones you will meet most.'],
      table: [['عَلِمَ', 'I: ʿalima', 'he knew'], ['عَلَّمَ', 'II: ʿallama', 'he taught (made know)'], ['قَاتَلَ', 'III: qātala', 'he fought with someone'], ['أَنزَلَ', 'IV: anzala', 'he sent down'], ['تَذَكَّرَ', 'V: tadhakkara', 'he took a reminder'], ['تَعَارَفَ', 'VI: taʿārafa', 'they knew one another'], ['ٱنشَقَّ', 'VII: inshaqqa', 'it split'], ['ٱتَّبَعَ', 'VIII: ittabaʿa', 'he followed'], ['ٱسْتَغْفَرَ', 'X: istaghfara', 'he asked for forgiveness']],
      examples: [['55:2:1-2', 'He taught the Quran', 'Family II, from “to know”'], ['97:1:1-2', 'We sent it down', 'Family IV, from “to come down”'], ['49:13:11-11', 'so that you may know one another', 'Family VI'], ['1:5:4-4', 'we ask for help', 'Family X: asking for something']],
      questions: [['Family X often means…', 'asking for something', 'doing it twice', 'not doing it'], ['nazala is “it came down”. What does anzala mean?', 'he sent down', 'it was heavy', 'they came down'], ['ghafara is “he forgave”. What does istaghfara mean?', 'he asked for forgiveness', 'he was forgiven', 'he never forgave']],
    },
    {
      title: 'Indeed, and was',
      text: ['Inna opens a sentence with certainty: “indeed”. The noun after it takes -a. You will often see it with an ending: innā, “indeed We”; innahu, “indeed he”.',
        'Kāna means “was”. About Allah, it describes what has always been so, and English says “is”.'],
      examples: [['103:2:1-4', 'indeed, the human being is in loss', 'al-insāna, with -a'], ['94:5:1-4', 'so indeed, with hardship comes ease', ''], ['110:3:5-7', 'indeed, He is ever accepting of repentance', 'kāna, about Allah'], ['97:1:1-1', 'indeed We', 'inna + -nā']],
      questions: [['What does inna add?', 'certainty', 'a question', 'a command'], ['After inna, the noun ends in…', '-a', '-u', '-i'], ['wa-kāna llāhu ghafūran raḥīman means Allah…', 'is ever Forgiving, Merciful', 'was once forgiving', 'will forgive later']],
    },
  ] },
];
