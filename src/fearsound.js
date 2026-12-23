import { T } from './tuning.js';

// Sounds of docs/AKT-1.md ch. 8–9, made in code. kit = the building blocks of audio.js, with puff and boom of hallsound.js
export function createFearSound({ now, rnd, noise, filter, gain, chain, play: route, spotAt, place, makeSpot, puff, boom }) {
  const A = T.audio.fear;
  let fire = null, pop = 0;
  return {
    // a big sheet of old paper in your hands
    paper() { for (const [t, k, f] of [[0, 1, 2600], [0.13, 0.7, 3800], [0.3, 0.9, 2100], [0.52, 0.4, 3300]]) puff(null, t, 'bandpass', f * rnd(0.9, 1.1), 0.7, 0.03, 0.34 * A.paper * k, 0.13, 0.05); for (let i = 0; i < 14; i++) puff(null, rnd(0, 0.75), 'highpass', rnd(2800, 5200), 0.8, 0.001, rnd(0.1, 0.35) * A.paper, rnd(0.008, 0.03), 0.05); },
    // somebody hangs on a board with all their weight: wood groans, a nail squeals, it holds
    pull(at) { const pos = spotAt(at), v = A.boards; puff(pos, 0, 'lowpass', 520, 0.8, 0.004, 0.9 * v, 0.12, 0.4); for (let i = 0; i < 9; i++) puff(pos, 0.08 + i * rnd(0.045, 0.065), 'bandpass', 420 + i * 46, 9, 0.004, (0.5 + i * 0.09) * v, 0.06, 0.4); puff(pos, 0.34, 'bandpass', rnd(2300, 2700), 16, 0.12, 0.8 * v, 0.16, 0.5); boom(pos, 0.62, 118, 74, 0.8 * v, 0.2, 0.5); },
    // glowing coal: a low breath and dry cracks. v = how loud, open 0 (through floors) … 1 (at the door); at = from where (left out: from somewhere below)
    embers(dt, v, open, at) {
      if (!v) { if (fire) { fire.stop(); fire = null; } return; }
      if (fire && !fire.at !== !at) { fire.stop(); fire = null; }
      if (!fire) {
        const n = noise(), low = filter('lowpass', 300), g = gain(0), spot = at ? place(makeSpot(), at) : undefined, unplug = route(chain(n, low, g), at, 0.25, spot); n.start(now(), rnd(0, 1.5));
        fire = { at: !!at, low, g, stop() { g.gain.cancelScheduledValues(now()); g.gain.setValueAtTime(0, now()); n.addEventListener('ended', () => { unplug(); if (spot) { spot.panner.disconnect(); spot.gain.disconnect(); spot.parent?.remove(spot); } }); n.stop(now() + 0.02); } };
      }
      if ((fire.tuned = (fire.tuned || 0) - dt) <= 0) { fire.tuned = 0.2; fire.g.gain.setTargetAtTime(v * 0.34 * A.embers, now(), 0.4); fire.low.frequency.setTargetAtTime(170 + 520 * open, now(), 0.4); }
      if ((pop -= dt) <= 0) { pop = Math.random() < 0.3 ? rnd(0.03, 0.09) : rnd(0.12, 0.75); puff(at, 0, 'bandpass', rnd(500, 1000) * (0.55 + open * 1.9), 2.4, 0.001, rnd(0.25, 1) * v * A.embers, rnd(0.012, 0.045), 0.35); }
    },
    get burning() { return !!fire; }, // tests
  };
}
