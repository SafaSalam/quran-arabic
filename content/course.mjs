// Hand-written teaching content. Verse text is NOT here: it comes from the
// published source in scripts/build-course.mjs.
//
// words:   one [pronunciation, meaning] pair per word of the verse, in order
// meaning: the verse's meaning, in pieces the learner puts in order
// note:    one pattern worth noticing
// parts:   splits a long verse into two lessons. `upTo` is the number of words
//          covered by the first lesson.

export const surahs = [
  {
    number: 1, name: 'Al-Fatiha', verses: [
      { words: [['bismi', 'in the name of'], ['llāhi', 'Allah'], ['r-raḥmāni', 'the Most Compassionate'], ['r-raḥīm', 'the Most Merciful']],
        meaning: ['In the name of Allah,', 'the Most Compassionate,', 'the Most Merciful'],
        note: 'Raḥmān and raḥīm share the root r-ḥ-m, which is about mercy. Most Arabic words grow from a root of three letters.' },
      { words: [['al-ḥamdu', 'all praise'], ['lillāhi', 'is for Allah'], ['rabbi', 'Lord of'], ['l-ʿālamīn', 'the worlds']],
        meaning: ['All praise', 'is for Allah,', 'Lord of', 'the worlds'],
        note: 'Li- at the front of a word means "for" or "belonging to". Li + Allah becomes lillāh.' },
      { words: [['ar-raḥmāni', 'the Most Compassionate'], ['r-raḥīm', 'the Most Merciful']],
        meaning: ['The Most Compassionate,', 'the Most Merciful'],
        note: 'You already know this whole verse. Al- means "the", and its l blends into some letters: al-raḥmān is said ar-raḥmān.' },
      { words: [['māliki', 'Master of'], ['yawmi', 'the Day of'], ['d-dīn', 'Judgement']],
        meaning: ['Master of', 'the Day of', 'Judgement'],
        note: 'Nouns placed side by side often mean "X of Y". Arabic needs no separate word for "of".' },
      { words: [['iyyāka', 'You alone'], ['naʿbudu', 'we worship'], ['wa-iyyāka', 'and You alone'], ['nastaʿīn', 'we ask for help']],
        meaning: ['You alone', 'we worship,', 'and You alone', 'we ask for help'],
        note: 'Na- at the start of these two verbs means "we". Putting iyyāka first gives the sense of "You alone".' },
      { words: [['ihdinā', 'guide us'], ['ṣ-ṣirāṭa', 'the path'], ['l-mustaqīm', 'the straight']],
        meaning: ['Guide us', 'to the straight', 'path'],
        note: 'The describing word comes after the noun: "the path, the straight". The -nā at the end of ihdinā means "us".' },
      { words: [['ṣirāṭa', 'the path of'], ['lladhīna', 'those who'], ['anʿamta', 'You have blessed'], ['ʿalayhim', 'upon them'], ['ghayri', 'not, other than'], ['l-maghḍūbi', 'those who earned anger'], ['ʿalayhim', 'upon them'], ['wa-lā', 'and not'], ['ḍ-ḍāllīn', 'those who go astray']],
        parts: [
          { upTo: 4, meaning: ['The path of', 'those whom', 'You have blessed'],
            note: 'The -ta at the end of anʿamta means "You" did it. The -him at the end of ʿalayhim means "them".' },
          { meaning: ['not of those', 'who earned anger,', 'and not of those', 'who go astray'],
            note: 'Wa- means "and" and is written joined to the next word. Lā means "no" or "not".' },
        ] },
    ],
  },
  {
    number: 112, name: 'Al-Ikhlas', verses: [
      { words: [['qul', 'say'], ['huwa', 'He'], ['llāhu', 'Allah'], ['aḥad', 'One']],
        meaning: ['Say:', 'He is Allah,', 'One'],
        note: 'Arabic needs no word for "is" here. Huwa llāhu is simply "He, Allah".' },
      { words: [['allāhu', 'Allah'], ['ṣ-ṣamad', 'the One all depend on']],
        meaning: ['Allah,', 'the One', 'all depend on'],
        note: 'Aṣ-ṣamad appears only once in the Quran. It is often explained as the One everyone turns to in need.' },
      { words: [['lam', 'did not'], ['yalid', 'He has children'], ['wa-lam', 'and did not'], ['yūlad', 'He was born']],
        meaning: ['He has no children,', 'and He', 'was not born'],
        note: 'Lam before a verb means "did not". Yalid is "gives birth" and yūlad is "is born": the same root, with changed vowels.' },
      { words: [['wa-lam', 'and did not'], ['yakun', 'there is'], ['lahu', 'to Him'], ['kufuwan', 'equal'], ['aḥad', 'anyone']],
        meaning: ['And there is', 'no one', 'equal to Him'],
        note: 'La-hu is li- ("to", "for") plus -hu ("him"). Aḥad means "One" in verse 1, and "anyone" here.' },
    ],
  },
  {
    number: 113, name: 'Al-Falaq', verses: [
      { words: [['qul', 'say'], ['aʿūdhu', 'I seek refuge'], ['bi-rabbi', 'in the Lord of'], ['l-falaq', 'the daybreak']],
        meaning: ['Say:', 'I seek refuge', 'in the Lord of', 'the daybreak'],
        note: 'A- at the start of aʿūdhu means "I". Bi- joined to a word means "in", "with" or "by".' },
      { words: [['min', 'from'], ['sharri', 'the evil of'], ['mā', 'what'], ['khalaq', 'He created']],
        meaning: ['From', 'the evil of', 'what He created'],
        note: 'Khalaqa is the simplest shape of a past verb: three root letters, meaning "he did it".' },
      { words: [['wa-min', 'and from'], ['sharri', 'the evil of'], ['ghāsiqin', 'darkness'], ['idhā', 'when'], ['waqab', 'it settles']],
        meaning: ['And from', 'the evil of darkness', 'when it settles'],
        note: 'The -in at the end of ghāsiqin works like "a" in English. There is no al-, so it is not "the".' },
      { words: [['wa-min', 'and from'], ['sharri', 'the evil of'], ['n-naffāthāti', 'those who blow'], ['fī', 'in'], ['l-ʿuqad', 'the knots']],
        meaning: ['And from', 'the evil of', 'those who blow', 'on knots'],
        note: 'The ending -āt marks many feminine plurals. Fī usually means "in", and here English says "on".' },
      { words: [['wa-min', 'and from'], ['sharri', 'the evil of'], ['ḥāsidin', 'an envier'], ['idhā', 'when'], ['ḥasad', 'he envies']],
        meaning: ['And from', 'the evil of an envier', 'when he envies'],
        note: 'Ḥāsid is the person who does ḥasad. A long ā after the first root letter often means "the one who does it".' },
    ],
  },
  {
    number: 114, name: 'An-Nas', verses: [
      { words: [['qul', 'say'], ['aʿūdhu', 'I seek refuge'], ['bi-rabbi', 'in the Lord of'], ['n-nās', 'mankind']],
        meaning: ['Say:', 'I seek refuge', 'in the Lord of', 'mankind'],
        note: 'Only one word is new here. The rest is from the first verse of Al-Falaq.' },
      { words: [['maliki', 'King of'], ['n-nās', 'mankind']],
        meaning: ['The King of', 'mankind'],
        note: 'Malik (king) and mālik (master, from Al-Fatiha) share the root m-l-k, about owning and ruling.' },
      { words: [['ilāhi', 'God of'], ['n-nās', 'mankind']],
        meaning: ['The God of', 'mankind'],
        note: 'Ilāh means "a god", something worshipped. It is the word in "lā ilāha illā llāh".' },
      { words: [['min', 'from'], ['sharri', 'the evil of'], ['l-waswāsi', 'the whisperer'], ['l-khannās', 'who slips away']],
        meaning: ['From', 'the evil of', 'the whisperer', 'who slips away'],
        note: 'Waswās repeats its sounds, w-s-w-s, a little like whispering itself.' },
      { words: [['alladhī', 'who'], ['yuwaswisu', 'whispers'], ['fī', 'in'], ['ṣudūri', 'the hearts of'], ['n-nās', 'mankind']],
        meaning: ['Who whispers', 'in the hearts of', 'mankind'],
        note: 'Alladhī is "who" for one person, and alladhīna is "those who". Ṣudūr is literally "chests".' },
      { words: [['mina', 'from'], ['l-jinnati', 'the jinn'], ['wa-n-nās', 'and mankind']],
        meaning: ['From among', 'the jinn', 'and mankind'],
        note: 'Min becomes mina before al-, which makes the two easier to say together.' },
    ],
  },
  {
    number: 103, name: 'Al-Asr', verses: [
      { words: [['wa-l-ʿaṣr', 'by time']],
        meaning: ['By', 'time'],
        note: 'Wa- usually means "and". At the start of an oath like this one, it means "by".' },
      { words: [['inna', 'indeed'], ['l-insāna', 'the human being'], ['la-fī', 'is surely in'], ['khusr', 'loss']],
        meaning: ['Indeed,', 'the human being', 'is surely in', 'loss'],
        note: 'Inna adds certainty to a sentence, and la- strengthens it again. Together they are very emphatic.' },
      { words: [['illā', 'except'], ['lladhīna', 'those who'], ['āmanū', 'they believed'], ['wa-ʿamilū', 'and they did'], ['ṣ-ṣāliḥāti', 'good deeds'], ['wa-tawāṣaw', 'and they urged one another'], ['bi-l-ḥaqqi', 'to the truth'], ['wa-tawāṣaw', 'and they urged one another'], ['bi-ṣ-ṣabr', 'to patience']],
        parts: [
          { upTo: 5, meaning: ['Except', 'those who believed', 'and did', 'good deeds'],
            note: 'The -ū at the end of āmanū and ʿamilū means "they" did it. This pair of verbs appears together often in the Quran.' },
          { meaning: ['and urged one another', 'to the truth,', 'and urged each other', 'to patience'],
            note: 'The shape of tawāṣaw carries the sense of doing something to one another.' },
        ] },
    ],
  },
  {
    number: 108, name: 'Al-Kawthar', verses: [
      { words: [['innā', 'indeed We'], ['aʿṭaynāka', 'We have given you'], ['l-kawthar', 'abundance, al-Kawthar']],
        meaning: ['Indeed,', 'We have given you', 'al-Kawthar'],
        note: 'Aʿṭay-nā-ka is a full sentence in one word: gave, We, you. Kawthar comes from the root for "many".' },
      { words: [['fa-ṣalli', 'so pray'], ['li-rabbika', 'to your Lord'], ['wa-nḥar', 'and sacrifice']],
        meaning: ['So pray', 'to your Lord', 'and sacrifice'],
        note: 'Fa- means "so" or "then". The -ka at the end of rabbika means "your".' },
      { words: [['inna', 'indeed'], ['shāniʾaka', 'the one who hates you'], ['huwa', 'he is'], ['l-abtar', 'the one cut off']],
        meaning: ['Indeed,', 'the one who hates you', 'is the one', 'cut off'],
        note: 'Shāniʾ has the same shape as ḥāsid: a long ā after the first letter, for "the one who does it".' },
    ],
  },
];
