// Save "cassettes" (3 slots) and player settings, in localStorage. Everything works without it
// (private mode, blocked storage): the game then keeps the last save in memory only.
// Bump VERSION whenever the shape of a save changes: older cassettes then show as empty instead of breaking the game.
const SLOT = (n) => `noc-otwarcia.tape.${n}`, SETTINGS = 'noc-otwarcia.settings', VERSION = 1;
const memory = {};
const copy = (v) => (v == null ? null : JSON.parse(JSON.stringify(v)));
const read = (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : copy(memory[k]); } catch { return copy(memory[k]); } };
const write = (k, v) => { memory[k] = JSON.parse(JSON.stringify(v)); try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const SLOTS = [1, 2, 3];

export function slotInfo(n) {
  const s = read(SLOT(n));
  return s && s.version === VERSION ? s.info : null;
}
export const readSlot = (n) => { const s = read(SLOT(n)); return s && s.version === VERSION ? s.data : null; };
export const writeSlot = (n, data, info) => write(SLOT(n), { version: VERSION, savedAt: Date.now(), info, data });

const DEFAULTS = { sensitivity: 1, brightness: 1, volume: 1, subs: 1 };
export function loadSettings() {
  const old = read('noc-otwarcia.brightness'); // v0.2 kept only brightness
  const s = { ...DEFAULTS, ...(old ? { brightness: old } : {}), ...(read(SETTINGS) || {}) };
  const clamp = (k, a, b) => { s[k] = Number.isFinite(+s[k]) ? Math.min(b, Math.max(a, +s[k])) : DEFAULTS[k]; };
  clamp('sensitivity', 0.4, 2.2); clamp('brightness', 0.6, 1.8); clamp('volume', 0, 1); clamp('subs', 0, 2);
  s.subs = Math.round(s.subs);
  return s;
}
export const saveSettings = (s) => write(SETTINGS, s);
