import { PL } from './content/pl.js';
import { SLOTS, slotInfo, saveSettings, prologueSeen } from './save.js';
import { later, cancel } from './clock.js';
import { icon, pix } from './icons.js';

document.addEventListener('touchstart', () => {}, { passive: true }); // iPhone: without it a touched button does not change its colours (:active)

// Fullscreen first (Android needs it before locking orientation); iPhone supports neither, the game works anyway.
// Only from a tap handler.
export function goFullscreen() {
  const lock = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch {} };
  try { const p = document.documentElement.requestFullscreen?.(); p ? p.then(lock, () => {}) : lock(); } catch { lock(); }
}

// The cassette that winds while something is being made ready (main.js, game.js): 0 = nothing yet, 1 = all of it. The reels turn by themselves (CSS), also when the game has its hands full
export function createTape() {
  const el = document.getElementById('tape');
  el.innerHTML = `<div class="osd"><span>${pix('▶▶')} ${PL.tape.title}</span><span class="pct"></span></div><div class="shell"><i></i><i></i><b><u></u></b></div><p>${PL.tape.note}</p>`;
  const pct = el.querySelector('.pct'), band = el.querySelector('u');
  const set = (k) => { const n = Math.floor(Math.min(1, Math.max(0, k)) * 100); pct.textContent = n + '%'; band.style.width = n + '%'; el.style.setProperty('--k', n / 100); };
  return { show(k) { set(k); el.hidden = false; }, set, hide() { el.hidden = true; } };
}

// VCR-style screens: start menu with 3 cassettes, brightness calibration, settings, pause, ending.
const symbolSvg = `<svg class="symbol" viewBox="0 0 40 48"><ellipse cx="20" cy="26" rx="13" ry="16" fill="currentColor"/><path d="M13 22l2.5-5 2.5 5-2.5 5zM22 22l2.5-5 2.5 5-2.5 5z" fill="#000"/><path d="M13 33q7 5 14 0" stroke="#000" stroke-width="2" fill="none"/><path d="M10 12l10-12 10 12z" fill="currentColor"/></svg>`;

export function createMenu({ settings, onFirstTap, onSettings, onNew, onLoad, resumeSlot }) {
  const M = PL.menu, S = PL.settings;
  const root = document.getElementById('menu');
  root.innerHTML = `
    <div class="osd top"><span>${pix('▶')} PLAY</span><span class="counter">0:00:00</span></div>
    <div class="page" data-page="main">
      <h1>${M.title}</h1>
      <p class="blink">${M.insert}</p>
      <div class="vcr">${resumeSlot ? `<button data-cont="${resumeSlot}">${pix(`▶ ${M.cont(resumeSlot, slotInfo(resumeSlot).clock)}`)}</button>` : ''}
      <button data-go="slots-new">${pix(`▶ ${M.newTape}`)}</button>
      <button data-go="slots-load">${pix(`⏏ ${M.load}`)}</button>
      <button data-go="settings">${icon('set')} ${M.settings}</button></div>
    </div>
    <div class="page" data-page="slots" hidden><p class="title"></p><div class="vcr slots"></div><div class="vcr end"><button data-go="main">${icon('left')} ${M.back}</button></div></div>
    <div class="page" data-page="calib" hidden>
      <p class="note">${M.dark}</p>${symbolSvg}
      <p class="small">${M.calibrate}</p>
      <input type="range" min="0.6" max="1.8" step="0.05" data-set="brightness" aria-label="${M.brightness}">
      <div class="vcr"><button data-go="play">${pix(`▶ ${M.play}`)}</button>${prologueSeen() ? `<button data-go="skip">${pix(`▶▶ ${M.skip}`)}</button>` : ''}</div>
    </div>
    <div class="page" data-page="settings" hidden>${settingsHtml(S, symbolSvg)}<div class="vcr end"><button data-go="main">${icon('left')} ${S.back}</button><button data-go="credits">${PL.credits.title}</button></div></div>${creditsHtml()}`;
  const pages = root.querySelectorAll('.page');
  const show = (name) => pages.forEach((p) => (p.hidden = p.dataset.page !== name));
  bindSettings(root, settings, onSettings);
  let first = true, mode = 'new', slot = 1;

  function slots() {
    root.querySelector('[data-page="slots"] .title').textContent = mode === 'new' ? M.chooseNew : M.chooseLoad;
    root.querySelector('.slots').innerHTML = SLOTS.map((n) => {
      const info = slotInfo(n);
      return `<button data-slot="${n}" ${mode === 'load' && !info ? 'disabled' : ''}>${icon('tape')} ${M.slot(n)}: ${!info ? M.empty : info.ended ? M.ended : info.clock}</button>`;
    }).join('');
    show('slots');
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (first) { first = false; onFirstTap(); } // unlocks audio (must be inside a tap)
    const go = b.dataset.go;
    if (b.dataset.cont) { start(); onLoad(+b.dataset.cont); }
    else if (b.dataset.slot) {
      slot = +b.dataset.slot;
      if (mode === 'new' && slotInfo(slot) && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = M.overwrite(slot); return; } // a saved night is not wiped by one tap
      if (mode === 'new') show('calib');
      else { start(); onLoad(slot); }
    } else if (go === 'slots-new' || go === 'slots-load') { mode = go === 'slots-new' ? 'new' : 'load'; slots(); }
    else if (go === 'play' || go === 'skip') { start(); onNew(slot, go === 'skip'); }
    else if (go) show(go);
  });
  function start() {
    goFullscreen();
    root.hidden = true;
  }

  // VCR tape counter ticking on the start screen
  const counter = root.querySelector('.counter'), t0 = Date.now();
  const timer = setInterval(() => {
    if (root.hidden) return clearInterval(timer);
    counter.textContent = `0:00:${String(Math.floor((Date.now() - t0) / 1000) % 60).padStart(2, '0')}`;
  }, 1000);
}

const creditsHtml = () => `<div class="page" data-page="credits" hidden><p class="title">${PL.credits.title}</p><div class="credits">${PL.credits.list.map(([id, name, by, how]) => `<p>${name}, ${by}<br>freesound.org/s/${id}/ · ${how}</p>`).join('')}<p>${PL.credits.note}</p></div><div class="vcr end"><button data-go="settings">${icon('left')} ${PL.settings.back}</button></div></div>`;
function settingsHtml(S, symbol = '') { // symbol: where no game shows behind it
  return `<p class="title">${S.title}</p>
    <label>${S.sensitivity}<input type="range" min="0.4" max="2.2" step="0.1" data-set="sensitivity"></label>
    <label>${S.brightness}<input type="range" min="0.6" max="1.8" step="0.05" data-set="brightness"></label>${symbol}
    <label>${S.volume}<input type="range" min="0" max="1" step="0.05" data-set="volume"></label>
    <label>${S.subs}<input type="range" min="0" max="2" step="1" data-set="subs"><span class="subs-size"></span></label>
    <label>${S.faces}<input type="range" min="0" max="1" step="1" data-set="faces"><span class="faces-on"></span></label>
    <label>${S.tester}<input type="range" min="0" max="1" step="1" data-set="tester"><span class="tester-on"></span></label>`;
}
// Wire every slider with data-set="<setting>" inside root; the calibration symbol follows the brightness curve
function bindSettings(root, settings, onSettings) {
  const apply = () => {
    root.querySelectorAll('[data-set]').forEach((i) => { if (document.activeElement !== i) i.value = settings[i.dataset.set]; });
    const g = Math.round(255 * Math.pow(0.045, 1 / settings.brightness));
    root.querySelectorAll('.symbol').forEach((s) => (s.style.color = `rgb(${g},${g},${g})`));
    root.querySelectorAll('.subs-size').forEach((s) => (s.textContent = PL.settings.subsSizes[settings.subs]));
    root.querySelectorAll('.faces-on').forEach((s) => (s.textContent = PL.settings.facesOn[settings.faces]));
    root.querySelectorAll('.tester-on').forEach((s) => (s.textContent = PL.settings.facesOn[settings.tester]));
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

// In-game overlays: subtitles, short messages, pause menu, ending
export function createHud({ settings, onSettings, onResume, onQuit, onEndingMenu, onStay, onChoose, onHand, testing = () => false, onTester }) {
  const subs = document.getElementById('subs'), msg = document.getElementById('msg');
  const pause = document.getElementById('pause'), ending = document.getElementById('ending');
  pause.innerHTML = `<div class="osd top"><span>${pix(PL.pause.title)}</span><span></span></div>
    <div class="page vcr" data-page="main"><button data-go="resume">${pix(PL.pause.resume)}</button><div class="pair" hidden><button data-go="moments">${PL.tester.moments}</button><button data-go="note">${PL.tester.note}</button></div><button data-go="settings">${icon('set')} ${PL.pause.settings}</button><button data-go="quit">${pix(PL.pause.quit)}</button></div>
    <div class="page" data-page="settings" hidden>${settingsHtml(PL.settings)}<div class="vcr end"><button data-go="main">${icon('left')} ${PL.settings.back}</button><button data-go="credits">${PL.credits.title}</button></div></div>${creditsHtml()}`;
  const refresh = bindSettings(pause, settings, onSettings);
  const show = (name) => { pause.classList.toggle('see', name === 'settings' || name === 'credits'); pause.querySelectorAll('.page').forEach((p) => (p.hidden = p.dataset.page !== name)); };
  const quitBtn = pause.querySelector('[data-go="quit"]');
  const unsure = () => { delete quitBtn.dataset.sure; quitBtn.innerHTML = pix(PL.pause.quit); };
  // Like the choices: on lifting the finger on the same button, because the pause often opens mid-walk and
  // phones send no click while the other thumb is still on the joystick. click only for the keyboard (detail 0).
  const tapped = (e) => {
    const b = e.target.closest('button');
    return b && (e.type === 'click' || document.elementFromPoint(e.clientX, e.clientY)?.closest('button') === b) ? b : null;
  };
  const onPause = (e) => {
    if (e.type === 'click' && e.detail) return;
    const go = tapped(e)?.dataset.go;
    if (!go) return;
    if (go !== 'quit') unsure();
    if (go === 'resume') { pause.hidden = true; onResume(); }
    else if (go === 'quit' && !quitBtn.dataset.sure) { quitBtn.dataset.sure = '1'; quitBtn.innerHTML = pix(PL.pause.quitSure); } // a stray tap does not end the night
    else if (go === 'quit') onQuit();
    else if (go === 'moments' || go === 'note') onTester(go);
    else { show(go); pair(); }
  };
  const pair = () => { pause.querySelector('.pair').hidden = !testing(); }; // only for the tester
  pause.addEventListener('pointerup', onPause);
  pause.addEventListener('click', onPause);
  ending.innerHTML = `<h1>${PL.ending.title}</h1><div class="vcr"><button data-stay="1">${pix(PL.ending.stay)}</button><button>${pix(PL.ending.menu)}</button></div>`;
  const onEnd = (e) => { if (e.type === 'click' && e.detail) return; const b = tapped(e); if (b?.dataset.stay) { ending.hidden = true; onStay(); } else if (b) onEndingMenu(); };
  ending.addEventListener('pointerup', onEnd); ending.addEventListener('click', onEnd);
  let subT = null, msgT = null;
  let drawn; // the label of ✋ on the screen now
  const choices = document.getElementById('choices'), walkie = document.getElementById('walkie'), radioBtn = document.getElementById('btn-radio');
  // a choice counts when the finger is lifted on the same button (not on click: phones send no click
  // while the other thumb holds the joystick); sliding off the button cancels it
  let last = -1e9; // the second tap of a double one must not hit the button that comes next in the same place
  choices.addEventListener('pointerup', (e) => {
    const b = e.target.closest('button');
    if (e.timeStamp - last < 300 || !b || document.elementFromPoint(e.clientX, e.clientY)?.closest('button') !== b) return;
    last = e.timeStamp;
    b.dataset.hand ? onHand() : onChoose(+b.dataset.i);
  });
  const room = () => { if (choices.classList.contains('asks') && choices.offsetWidth) document.documentElement.style.setProperty('--picks', choices.offsetWidth + 'px'); }; // the subtitles keep off the answers, also when their letters grow or you stand up from the monitor
  new ResizeObserver(room).observe(choices);
  let ghost = null; // the answers for a moment after the tap: yours stays, the others go out. Only a picture: the game has gone on
  return {
    // who = speaker's name, shown in front in a warmer colour ("Name: text"); size follows the subtitle setting
    subtitle(text, seconds = 3, who) {
      subs.innerHTML = text ? `<span>${who ? `<b>${pix(who)}: </b>` : ''}${pix(text)}</span>` : '';
      cancel(subT);
      if (text) subT = later(seconds, () => (subs.textContent = ''));
    },
    message(text, seconds = 3) {
      msg.innerHTML = text ? `<span>${pix(text)}</span>` : '';
      cancel(msgT);
      msgT = later(seconds, () => (msg.textContent = ''));
    },
    // Scene choices: big buttons with the number key for the keyboard; null hides them. The sign in front: a talk, the walkie-talkie or (deeds: which of them) something you do; an answer may bring its own (▶ Posłuchaj)
    choices(list, radio, deeds = []) {
      if (list) { ghost?.remove(); ghost = null; }
      drawn = undefined; // whatever was in this place is gone: hand() draws it again
      choices.hidden = !list; choices.classList.toggle('asks', !!list);
      choices.innerHTML = (list || []).map((t, i) => { const [, own, words] = t.match(/^(?:([▶🎙]) )?(.*)$/u); return `<button data-i="${i}"><span>${own ? pix(own) : radio ? pix('📻') : icon(deeds[i] ? 'hand' : 'talk')}<b>${i + 1}</b><em>${pix(words)}</em></span></button>`; }).join('');
      room();
    },
    picked(i) {
      ghost?.remove(); ghost = null;
      if (choices.hidden || !choices.children[i]?.dataset.i) return;
      const g = ghost = choices.cloneNode(true); g.id = ''; g.classList.add('done'); g.children[i].className = 'on';
      choices.after(g); setTimeout(() => g.remove(), 250);
    },
    // Walkie-talkie: in hand (drawn at the bottom), a message waiting (📻 blinks), someone talking (red light)
    walkie(held, calling, talking) {
      walkie.hidden = !held;
      walkie.classList.toggle('talk', talking);
      document.body.classList.toggle('held', held);
      radioBtn.classList.toggle('call', calling);
    },
    // The ✋ button (same place as the choices: they never show at once); null hides it
    hand(label) {
      if (label === drawn) return;
      drawn = label;
      if (label) { ghost?.remove(); ghost = null; }
      choices.hidden = !label; choices.classList.remove('asks');
      choices.innerHTML = label ? `<button data-hand="1"><span>${pix('✋')}<em>${pix(label)}<kbd> [E]</kbd></em></span></button>` : '';
    },
    hidePause() { pause.hidden = true; },
    showPause() { show('main'); pair(); unsure(); refresh(); pause.hidden = false; },
    get paused() { return !pause.hidden; },
    showEnding() { ending.hidden = false; },
  };
}
