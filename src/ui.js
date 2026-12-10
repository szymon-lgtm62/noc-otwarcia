import { PL } from './content/pl.js';
import { SLOTS, slotInfo, saveSettings } from './save.js';

// VCR-style screens: start menu with 3 cassettes, brightness calibration, settings, pause, ending.
const symbolSvg = `<svg class="symbol" viewBox="0 0 40 48"><ellipse cx="20" cy="26" rx="13" ry="16" fill="currentColor"/><path d="M13 22l2.5-5 2.5 5-2.5 5zM22 22l2.5-5 2.5 5-2.5 5z" fill="#000"/><path d="M13 33q7 5 14 0" stroke="#000" stroke-width="2" fill="none"/><path d="M10 12l10-12 10 12z" fill="currentColor"/></svg>`;

export function createMenu({ settings, onFirstTap, onSettings, onNew, onLoad }) {
  const M = PL.menu, S = PL.settings;
  const root = document.getElementById('menu');
  root.innerHTML = `
    <div class="osd top"><span>▶ PLAY</span><span class="counter">0:00:00</span></div>
    <div class="page" data-page="main">
      <h1>${M.title}</h1>
      <p class="blink">${M.insert}</p>
      <button data-go="slots-new">▶ ${M.newTape}</button>
      <button data-go="slots-load">⏏ ${M.load}</button>
      <button data-go="settings">${M.settings}</button>
    </div>
    <div class="page" data-page="slots" hidden><p class="title"></p><div class="slots"></div><button data-go="main">${M.back}</button></div>
    <div class="page" data-page="calib" hidden>
      <p class="note">${M.dark}</p>${symbolSvg}
      <p class="small">${M.calibrate}</p>
      <input type="range" min="0.6" max="1.8" step="0.05" data-set="brightness" aria-label="${M.brightness}">
      <button data-go="play">▶ ${M.play}</button>
    </div>
    <div class="page" data-page="settings" hidden>${settingsHtml(S)}<button data-go="main">${S.back}</button></div>`;
  const pages = root.querySelectorAll('.page');
  const show = (name) => pages.forEach((p) => (p.hidden = p.dataset.page !== name));
  bindSettings(root, settings, onSettings);
  let first = true, mode = 'new', slot = 1;

  function slots() {
    root.querySelector('[data-page="slots"] .title').textContent = mode === 'new' ? M.chooseNew : M.chooseLoad;
    root.querySelector('.slots').innerHTML = SLOTS.map((n) => {
      const info = slotInfo(n);
      return `<button data-slot="${n}" ${mode === 'load' && !info ? 'disabled' : ''}>${M.slot(n)}: ${info ? M.slotInfo(info.clock, info.shots) : M.empty}</button>`;
    }).join('');
    show('slots');
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (first) { first = false; onFirstTap(); } // unlocks audio (must be inside a tap)
    const go = b.dataset.go;
    if (b.dataset.slot) {
      slot = +b.dataset.slot;
      if (mode === 'new') show('calib');
      else { start(); onLoad(slot); }
    } else if (go === 'slots-new' || go === 'slots-load') { mode = go === 'slots-new' ? 'new' : 'load'; slots(); }
    else if (go === 'play') { start(); onNew(slot); }
    else if (go) show(go);
  });
  function start() {
    // Fullscreen first (Android needs it before locking orientation); iPhone supports neither, the game works anyway
    const lock = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch {} };
    try { const p = document.documentElement.requestFullscreen?.(); p ? p.then(lock, () => {}) : lock(); } catch { lock(); }
    root.hidden = true;
  }

  // VCR tape counter ticking on the start screen
  const counter = root.querySelector('.counter'), t0 = Date.now();
  const timer = setInterval(() => {
    if (root.hidden) return clearInterval(timer);
    counter.textContent = `0:00:${String(Math.floor((Date.now() - t0) / 1000) % 60).padStart(2, '0')}`;
  }, 1000);
}

function settingsHtml(S) {
  return `<p class="title">${S.title}</p>
    <label>${S.sensitivity}<input type="range" min="0.4" max="2.2" step="0.1" data-set="sensitivity"></label>
    <label>${S.brightness}<input type="range" min="0.6" max="1.8" step="0.05" data-set="brightness"></label>${symbolSvg}
    <label>${S.volume}<input type="range" min="0" max="1" step="0.05" data-set="volume"></label>
    <label>${S.subs}<input type="range" min="0" max="2" step="1" data-set="subs"><span class="subs-size"></span></label>`;
}
// Wire every slider with data-set="<setting>" inside root; the calibration symbol follows the brightness curve
function bindSettings(root, settings, onSettings) {
  const apply = () => {
    root.querySelectorAll('[data-set]').forEach((i) => { if (document.activeElement !== i) i.value = settings[i.dataset.set]; });
    const g = Math.round(255 * Math.pow(0.045, 1 / settings.brightness));
    root.querySelectorAll('.symbol').forEach((s) => (s.style.color = `rgb(${g},${g},${g})`));
    root.querySelectorAll('.subs-size').forEach((s) => (s.textContent = PL.settings.subsSizes[settings.subs]));
    onSettings(settings);
  };
  root.addEventListener('input', (e) => {
    const k = e.target.dataset?.set;
    if (!k) return;
    settings[k] = parseFloat(e.target.value);
    saveSettings(settings);
    apply();
  });
  apply();
  return apply;
}

// In-game overlays: subtitles, short messages, pause menu, end of tape, ending
export function createHud({ settings, onSettings, onResume, onQuit, onRewind, onEndingMenu }) {
  const subs = document.getElementById('subs'), msg = document.getElementById('cam-msg');
  const end = document.getElementById('end'), pause = document.getElementById('pause'), ending = document.getElementById('ending');
  end.innerHTML = `<div class="osd top"><span>${PL.end.stop}</span><span>0:00:00</span></div><h1>${PL.end.title}</h1><button>${PL.end.rewind}</button>`;
  end.querySelector('button').addEventListener('click', () => { end.hidden = true; onRewind(); });
  pause.innerHTML = `<div class="osd top"><span>${PL.pause.title}</span><span></span></div>
    <div class="page" data-page="main"><button data-go="resume">${PL.pause.resume}</button><button data-go="settings">${PL.pause.settings}</button><button data-go="quit">${PL.pause.quit}</button></div>
    <div class="page" data-page="settings" hidden>${settingsHtml(PL.settings)}<button data-go="main">${PL.settings.back}</button></div>`;
  const refresh = bindSettings(pause, settings, onSettings);
  const show = (name) => pause.querySelectorAll('.page').forEach((p) => (p.hidden = p.dataset.page !== name));
  pause.addEventListener('click', (e) => {
    const go = e.target.closest('button')?.dataset.go;
    if (go === 'resume') { pause.hidden = true; onResume(); }
    else if (go === 'quit') onQuit();
    else if (go) show(go);
  });
  ending.innerHTML = `<h1>${PL.ending.title}</h1><p class="stats"></p><button>${PL.ending.menu}</button>`;
  ending.querySelector('button').addEventListener('click', onEndingMenu);
  let subT = 0, msgT = 0;
  return {
    subtitle(text, seconds = 3) {
      subs.textContent = text;
      clearTimeout(subT);
      if (text) subT = setTimeout(() => (subs.textContent = ''), seconds * 1000);
    },
    message(text, seconds = 3) {
      msg.textContent = text;
      clearTimeout(msgT);
      msgT = setTimeout(() => (msg.textContent = ''), seconds * 1000);
    },
    showEnd() { end.hidden = false; },
    showPause() { show('main'); refresh(); pause.hidden = false; },
    get paused() { return !pause.hidden; },
    showEnding(stats) { ending.querySelector('.stats').textContent = stats; ending.hidden = false; },
  };
}
