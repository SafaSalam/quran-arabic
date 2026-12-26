import { quran } from './app-state.js';
import { toDay } from './days.js';
import { grammarListScreen, grammarScreen } from './screens/grammar.js';
import { progressScreen, todayScreen } from './screens/home.js';
import { surahListScreen, surahScreen } from './screens/quran.js';
import { endSession, inSession } from './screens/session.js';
import { settingsScreen } from './screens/settings.js';

function route() {
  document.querySelector('dialog[open]')?.close();
  const [name, number, view] = location.hash.slice(1).split('/');
  if (name === 'session' && inSession()) return undefined;
  endSession();
  if (name === 'quran') return number ? surahScreen(Number(number), view) : surahListScreen();
  if (name === 'grammar') return number ? grammarScreen(Number(number)) : grammarListScreen();
  if (name === 'progress') return progressScreen();
  if (name === 'settings') return settingsScreen();
  return todayScreen();
}

if (quran) {
  let shownDay = toDay();
  addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => {
    // A phone can keep the page open overnight.
    if (document.visibilityState === 'visible' && toDay() !== shownDay && !inSession()) route();
    shownDay = toDay();
  });
  route();
} else {
  document.getElementById('app').textContent = 'The word list could not be loaded. Check your connection, then reload the page.';
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
