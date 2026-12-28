import { T } from './tuning.js';

// Sounds of docs/AKT-1.md ch. 8–9, made in code. kit = the building blocks of audio.js, with puff and boom of hallsound.js
export function createFearSound({ file, now, rnd, noise, filter, gain, chain, play: route, spotAt, place, makeSpot, puff, boom }) {
  const A = T.audio.fear;
  let fire = null, pop = 0;
  return {
    // a big sheet of old paper in your hands
    paper() { for (const [t, k, f] of [[0, 1, 2600], [0.13, 0.7, 3800], [0.3, 0.9, 2100], [0.52, 0.4, 3300]]) puff(null, t, 'bandpass', f * rnd(0.9, 1.1), 0.7, 0.03, 0.34 * A.paper * k, 0.13, 0.05); for (let i = 0; i < 14; i++) puff(null, rnd(0, 0.75), 'highpass', rnd(2800, 5200), 0.8, 0.001, rnd(0.1, 0.35) * A.paper, rnd(0.008, 0.03), 0.05); },
    // somebody hangs on a board with all their weight: wood groans, a nail squeals, it holds
    pull(at, k = 1, squeal = true) { const pos = spotAt(at), v = A.boards * k; puff(pos, 0, 'lowpass', 520, 0.8, 0.004, 0.9 * v, 0.12, 0.4); for (let i = 0; i < 9; i++) puff(pos, 0.08 + i * rnd(0.045, 0.065), 'bandpass', 420 + i * 46, 9, 0.004, (0.5 + i * 0.09) * v, 0.06, 0.4); if (squeal) puff(pos, 0.34, 'bandpass', rnd(2300, 2700), 16, 0.12, 0.8 * v, 0.16, 0.5); boom(pos, 0.62, 118, 74, 0.8 * v, 0.2, 0.5); },
    // a palm on something wet, laid down very slowly
    touch(at) { const pos = spotAt(at); puff(pos, 0, 'lowpass', 520, 0.8, 0.03, A.touch, 0.09, 0.1); puff(pos, 0.05, 'bandpass', 1500, 1.4, 0.02, A.touch * 0.3, 0.07, 0.1); },
    // a heavy curtain: the cloth in two fists; then the rings, all the way along the rod
    cloth(at) { const pos = spotAt(at); for (const [t, k] of [[0, 1], [0.16, 0.6]]) puff(pos, t, 'lowpass', rnd(900, 1300), 0.7, 0.04, 0.5 * A.curtain * k, 0.14, 0.2); },
    rings(at, len) { if (file('zaslony', at, { rate: 0.8, wet: 0.6 })) return; const pos = spotAt(at), v = A.curtain; puff(pos, 0, 'lowpass', 1500, 0.7, len * 0.3, 0.8 * v, len * 0.6, 0.3); for (let i = 0; i < 26; i++) { const t = (i / 26) ** 0.8 * len + rnd(0, 0.012); puff(pos, t, 'bandpass', rnd(2600, 3300), 11, 0.002, rnd(0.35, 0.9) * v, rnd(0.03, 0.07), 0.5); } puff(pos, len, 'bandpass', 1900, 5, 0.001, v, 0.07, 0.5); },
    // people who do not speak: one sharp breath in, then short ones that shake
    gasps(where, seconds, plan) { const v = A.gasp; plan(rnd(0, 0.12), () => puff(spotAt(where()), 0, 'bandpass', rnd(1600, 2000), 1.1, 0.2, 1.3 * v, 0.1, 0.2)); for (let t = 0.7 + rnd(0, 0.3); t < seconds; t += rnd(0.62, 0.95)) plan(t, () => { const pos = spotAt(where()); puff(pos, 0, 'bandpass', rnd(650, 850), 0.9, 0.05, 0.8 * v, 0.24, 0.2); puff(pos, 0.34, 'bandpass', rnd(1350, 1650), 1, 0.14, 0.5 * v, 0.07, 0.2); }); },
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
