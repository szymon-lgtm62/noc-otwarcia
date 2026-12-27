// Event log for problems that only show on a real phone: the last MAX entries, kept in localStorage
// (works without it too). Read and copied from the debug panel ("Dziennik", "Kopiuj raport").
// Logged: start (browser, screen, why the page loaded), JS errors, lost/restored WebGL, reloads and why,
// saves, "back" pauses, page hidden (with the longest frame so far), each new longest frame over 300 ms.
export const VERSION = 'v0.20.4-momenty';
const KEY = 'noc-otwarcia.log', MAX = 50;
let entries = [];
try { entries = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch {} };

// The same message again right away (an error in every frame, a save every 30 s) only counts up
export function log(type, text = '') {
  text = String(text).slice(0, 400);
  const last = entries[entries.length - 1];
  if (last && last.type === type && last.text === text) {
    last.n = (last.n || 1) + 1;
    last.at = new Date().toISOString(); // the time of the latest one (e.g. the last save before a crash)
    if (last.n < 30 || last.n % 30 === 0) store(); // not a storage write every frame
    return false;
  }
  entries.push({ at: new Date().toISOString(), type, text });
  if (entries.length > MAX) entries = entries.slice(-MAX);
  store();
  return true;
}
export const logEntries = () => entries;
// An error caught so the game can go on: into the log, and to the console the first time
export function logError(where, e) {
  if (log('error', `${where}: ${e?.stack || e?.message || e}`)) console.error(where, e);
}

// Longest frame while playing (real ms between two drawn frames; t = 0 when not playing resets it)
export const perf = { longest: 0 };
let prevT = 0;
export function noteFrame(t) {
  const gap = prevT && t ? t - prevT : 0;
  if (gap < 2000 && gap > perf.longest) { // > 2 s = the page was away
    perf.longest = gap;
    if (gap > 300) log('slow', `najdłuższa klatka ${Math.round(gap)} ms`); // a new record only: a few entries per session
  }
  prevT = t;
}

// Once at start: who we are, and why the page loaded; plus every JS error from now on
export function startLog(playingSlot) {
  let how = 'navigate';
  try { how = performance.getEntriesByType('navigation')[0]?.type || how; } catch {}
  log('start', `${VERSION} · ${how}${playingSlot ? ` · strona przeładowana w trakcie gry (kaseta ${playingSlot})` : ''} · ${innerWidth}×${innerHeight} @${devicePixelRatio} · ${navigator.userAgent}`);
  addEventListener('error', (e) => logError('js', e.error || `${e.message} (${e.filename}:${e.lineno})`));
  addEventListener('unhandledrejection', (e) => logError('promise', e.reason));
}
