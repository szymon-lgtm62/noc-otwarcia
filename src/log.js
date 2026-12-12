// Event log for problems that only show on a real phone: the last MAX entries, kept in localStorage
// (works without it too). Read it in the debug panel.
const KEY = 'noc-otwarcia.log', MAX = 50;
let entries = [];
try { entries = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch {} };

// The same message again right away (an error in every frame) only counts up, it does not fill the log
export function log(type, text = '') {
  text = String(text).slice(0, 400);
  const last = entries[entries.length - 1];
  if (last && last.type === type && last.text === text) {
    last.n = (last.n || 1) + 1;
    if (last.n % 30 === 0) store(); // not a storage write every frame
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
  if (log('error', `${where}: ${e?.stack || e}`)) console.error(where, e);
}
