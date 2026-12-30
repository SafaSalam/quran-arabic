# Ayah by Ayah

[![Open the app](https://img.shields.io/badge/Open%20the%20app-2EA44F)](https://safasalam.github.io/quran-arabic/)
[![CI](https://github.com/SafaSalam/quran-arabic/actions/workflows/test.yml/badge.svg)](https://github.com/SafaSalam/quran-arabic/actions/workflows/test.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white)

Learn the meaning of every word in the Quran, in the order the Quran uses them, starting from Al-Fatihah.

The Quran has 77,429 written words, but only about 4,800 different ones. Because they repeat so much, the new words thin out quickly: by Ya-Sin, only 20 of the surah's 725 words are new.

**[Open it here](https://safasalam.github.io/quran-arabic/)**

| Choosing when to practise | Al-Fatihah, word by word |
| --- | --- |
| ![Choosing when to practise](docs/screenshots/start.jpg) | ![Al-Fatihah, word by word](docs/screenshots/word-by-word.jpg) |

## What it does

- **Words:** all 114 surahs, word by word. New words are white. Words you've met are gold, with the meaning hidden until you tap.
- **Roots:** each word shows its root, what the root means, and other words that grow from it.
- **Listening:** hear any word, whole verses word by word, and the grammar examples. This needs a connection.
- **Grammar:** 20 short lessons, with examples and questions from the Quran.
- **Daily practice:** 5, 10 or 15 new words a day, plus spaced reviews. When you know every word of a verse, you read it.

It's built for people who stop and start. There are no streaks, reviews are capped at 10 a session, a two-minute session counts, and after 3 days or more away you start with a few familiar words.

There are no accounts. Progress stays on your device, with a backup file to move it.

## Run it

You need Python 3 to serve the files and Node 22 for the tests. There is nothing to install.

```bash
npm start
```

Then open http://localhost:8000.

```bash
npm test
```

## Put it online

In the repository's settings, open Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

## Change the content

- `content/grammar.mjs`: the grammar lessons
- `content/short-meanings.mjs`: hand-written meanings for words where the automatic choice was unclear

After editing either one, rebuild the data. This downloads the sources the first time.

```bash
npm run build:quran
```

`npm run build:sounds` finds each word's recording again. Run it only when moving to a newer version of the recordings, and change `REVISION` in both `scripts/build-sounds.mjs` and `src/audio.js` first.

## How words are counted

Different forms of a word count as one: `قَالَ` (he said) and `يَقُولُ` (he says) are both "to say". A word is new where any of its forms first appears. Knowing a word doesn't always mean knowing every sense of it, so treat the percentages as a guide.

## Sources and checking

`data/NOTICE.md` lists where the text, meanings and roots come from, and their licences. Read it before reusing the data, especially for anything commercial.

The Quran text is Tanzil's, unchanged. The grammar lessons, the short meanings and the pronunciations **have not yet been checked by a scholar or teacher**, and the root meanings come from a dictionary written with AI from classical sources. For interpretation, use a trusted translation and tafsir.
