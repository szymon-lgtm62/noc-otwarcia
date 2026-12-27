import { PL } from './content/pl.js';
import { createMenu, createTape } from './ui.js';
import { loadSettings, playingSlot } from './save.js';
import { log, startLog } from './log.js';
import { pix } from './icons.js';

// The first thing on the screen: the menu, before anything heavy is even loaded. The game itself (game.js, with three.js) comes right after
// the first picture and grows behind the menu; whoever is faster sees a cassette winding.
startLog(playingSlot());
document.getElementById('rotate').innerHTML = `<p>${pix('↻')}<br>${PL.rotate}</p>`;
document.querySelectorAll('#top button').forEach((b) => { b.innerHTML = pix(b.textContent); });

export const settings = loadSettings();
export const tape = createTape();
let ctx = null;
export const sound = () => (ctx ??= new (window.AudioContext || window.webkitAudioContext)()); // made here: a phone only lets it play when a tap has asked for it, and that tap may come before the game

let game = null;
const waiting = [], withGame = (fn) => (game ? fn(game) : waiting.push(fn));
const play = (fn) => { if (!game) tape.show(0); withGame(fn); };
createMenu({
  settings, onSettings: (st) => withGame((g) => g.applySettings(st)),
  onFirstTap: () => { try { sound().resume().catch(() => {}); } catch {} withGame((g) => g.firstTap()); },
  onNew: (slot, skip) => play((g) => g.onNew(slot, skip)),
  onLoad: (slot) => play((g) => g.onLoad(slot)),
  resumeSlot: playingSlot(),
});

function load() {
  import('./game.js').then((m) => { game = m.menu; for (const fn of waiting.splice(0)) fn(game); }, (e) => { // no network just now, or the site has changed meanwhile
    log('error', `gra się nie wczytała: ${e?.message || e}`);
    const lost = document.getElementById('lost');
    if (!lost) return; // an old phone: render.js has said so already, on the whole page
    tape.hide(); lost.textContent = PL.noGame; lost.hidden = false;
    lost.addEventListener('click', () => location.reload());
  });
}
requestAnimationFrame(() => setTimeout(load)); // after the first picture
