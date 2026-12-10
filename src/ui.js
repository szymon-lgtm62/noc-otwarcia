import { T } from './tuning.js';
import { PL } from './content/pl.js';

// Start screen styled like a VCR menu: "Włóż kasetę" → Nowa taśma / Ustawienia,
// then "play in the dark, with headphones" + brightness calibration (saved in localStorage).
const KEY = 'noc-otwarcia.brightness';
const load = () => { try { return parseFloat(localStorage.getItem(KEY)) || T.vhs.brightness; } catch { return T.vhs.brightness; } };
const save = (v) => { try { localStorage.setItem(KEY, String(v)); } catch {} };

export function createMenu({ onFirstTap, onBrightness, onPlay }) {
  const M = PL.menu;
  const root = document.getElementById('menu');
  root.innerHTML = `
    <div class="osd top"><span>▶ PLAY</span><span class="counter">0:00:00</span></div>
    <div class="page" data-page="main">
      <h1>${M.title}</h1>
      <p class="blink">${M.insert}</p>
      <button data-go="calib">▶ ${M.newTape}</button>
      <button data-go="settings">${M.settings}</button>
    </div>
    <div class="page" data-page="calib" hidden>
      <p class="note">${M.dark}</p>
      <svg class="symbol" viewBox="0 0 40 48"><ellipse cx="20" cy="26" rx="13" ry="16" fill="currentColor"/><path d="M13 22l2.5-5 2.5 5-2.5 5zM22 22l2.5-5 2.5 5-2.5 5z" fill="#000"/><path d="M13 33q7 5 14 0" stroke="#000" stroke-width="2" fill="none"/><path d="M10 12l10-12 10 12z" fill="currentColor"/></svg>
      <p class="small">${M.calibrate}</p>
      <input type="range" min="0.6" max="1.8" step="0.05" aria-label="${M.brightness}">
      <button data-go="play" class="play">▶ ${M.play}</button>
      <button data-go="main" class="back">${M.back}</button>
    </div>`;
  const pages = root.querySelectorAll('.page'), slider = root.querySelector('input'), symbol = root.querySelector('.symbol');
  const playBtn = root.querySelector('.play'), backBtn = root.querySelector('.back');
  let first = true, value = load();

  // The symbol is a very dark grey; shown with the same curve the game shader applies
  const preview = () => {
    const g = Math.round(255 * Math.pow(0.045, 1 / value));
    symbol.style.color = `rgb(${g},${g},${g})`;
    onBrightness(value);
  };
  slider.value = value;
  slider.addEventListener('input', () => { value = parseFloat(slider.value); save(value); preview(); });
  preview();

  const show = (name, settings) => {
    pages.forEach((p) => (p.hidden = p.dataset.page !== name));
    playBtn.hidden = !!settings;
    backBtn.hidden = !settings;
  };
  root.addEventListener('click', (e) => {
    const go = e.target.closest('button')?.dataset.go;
    if (!go) return;
    if (first) { first = false; onFirstTap(); } // unlocks audio (must be inside a tap)
    if (go === 'play') {
      // Fullscreen first (Android needs it before locking orientation); iPhone supports neither, game works anyway
      const lock = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch {} };
      try { const p = document.documentElement.requestFullscreen?.(); p ? p.then(lock, () => {}) : lock(); } catch { lock(); }
      root.hidden = true;
      onPlay();
    } else show(go === 'settings' ? 'calib' : go, go === 'settings');
  });

  // VCR tape counter ticking on the start screen
  const counter = root.querySelector('.counter'), t0 = Date.now();
  const timer = setInterval(() => {
    if (root.hidden) return clearInterval(timer);
    counter.textContent = `0:00:${String(Math.floor((Date.now() - t0) / 1000) % 60).padStart(2, '0')}`;
  }, 1000);
}

// Subtitles and the "KONIEC TAŚMY" (end of tape) screen
export function createHud({ onRewind }) {
  const subs = document.getElementById('subs'), end = document.getElementById('end');
  end.innerHTML = `<div class="osd top"><span>${PL.end.stop}</span><span>0:00:00</span></div><h1>${PL.end.title}</h1><button>${PL.end.rewind}</button>`;
  end.querySelector('button').addEventListener('click', () => { end.hidden = true; onRewind(); });
  let timer = 0;
  return {
    subtitle(text, seconds = 3) {
      subs.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => (subs.textContent = ''), seconds * 1000);
    },
    showEnd() { end.hidden = false; },
  };
}
