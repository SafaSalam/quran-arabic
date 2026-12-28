# Where this data comes from

Everything in this folder is built by `npm run build:quran`.

- **Quran text:** Tanzil Quran Text (Uthmani, version 1.0.2), Copyright (C) 2008-2009 Tanzil.info, licensed under Creative Commons BY-ND 3.0. The text is unchanged. Check for updates at http://tanzil.info/updates/
- **Word-by-word meanings, verb meanings and grammar:** Quranic Arabic Corpus, https://corpus.quran.com, Copyright (C) 2011 Kais Dukes, GNU General Public License. Grammar uses the corrected edition at https://github.com/mustafa0x/quran-morphology. The corpus's FAQ describes its use as non-commercial, so ask its authors before using this data commercially.
- **Root meanings and fuller definitions:** Quran Roots Dictionary, https://github.com/kwanite/quran-roots-dictionary, GPL-3.0-only. Its text was written by an AI model from Lane's Lexicon, Maqayis al-Lugha and al-Raghib's Mufradat.
- **Word recordings:** QuranHive Word-by-Word Quran Audio, https://huggingface.co/datasets/quranhive/quran_word_by_word_audio, CC BY 4.0. The recordings are unchanged and are played from QuranHive's own dataset. `sounds/` holds only their positions in it.
- **Surah names in Latin letters:** https://github.com/risan/quran-json, CC BY 4.0

Meanings in `content/short-meanings.mjs` and pronunciations from `scripts/pronounce.mjs` belong to this project and have not been checked by a scholar.
