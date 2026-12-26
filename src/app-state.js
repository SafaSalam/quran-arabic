// The one place that holds the loaded word list and the person's progress.
import { loadQuran } from './quran.js';
import { load, save } from './store.js';

export const quran = await loadQuran().catch(() => null);
export const app = { state: quran && load(quran), canSave: true };

export function update(changes) {
  app.state = { ...app.state, ...changes };
  app.canSave = save(app.state);
}
export const cardOf = (key) => app.state.progress.cards[key];
export const isLearned = (key) => Boolean(cardOf(key)?.learned);
