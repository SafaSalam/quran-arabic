# Ayah by Ayah

Learn to understand the Quran in Arabic, one verse at a time, in about five minutes a day.

The first course has 30 short lessons covering Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas, Al-Asr and Al-Kawthar. Its 71 words, in their various forms, make up about 32% of all the words in the Quran.

## Built for people who stop and start

- **One verse a day**, or a two-minute version when you're busy.
- **Answering one question counts** as practising that day.
- **No streaks.** You see the days you practised this month, never the ones you missed.
- **No backlog.** Reviews are spaced out and capped at 8 a session.
- **An easy way back.** After 3 days or more away, you start with 5 words you knew well.
- **Tied to a habit.** You choose when to practise and can add a daily calendar reminder.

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

## Change the lessons

Meanings and notes are in `content/course.mjs`. After editing, rebuild the course data:

```bash
npm run build:course
```

The build adds the verse text and word counts from the sources below, and stops if a verse's words and meanings don't line up.

## Sources

- **Verse text:** [Noble Quran Encyclopedia](https://quranenc.com), through [quran-json](https://github.com/risan/quran-json) (CC BY 4.0)
- **Dictionary words, roots and counts:** [Quranic Arabic Corpus](https://corpus.quran.com) (GNU GPL), through [quran-morphology](https://github.com/mustafa0x/quran-morphology)
- **Fonts:** Amiri Quran and Readex Pro (SIL Open Font License, in `fonts/`)

Word meanings, verse meanings, pronunciation and notes were drafted with AI and **have not yet been checked by a scholar or teacher**. For interpretation, use a trusted translation and tafsir.
