import { T } from './tuning.js';

// Sounds of the cellar (docs/AKT-1.md ch. 6), made in code. kit = the building blocks of audio.js, with puff and boom of hallsound.js.
// Nothing here is loud but the wardrobe, and that one the player opens with their own hand.
export function createCellarSound({ now, rnd, noise, filter, gain, osc, chain, play: route, spotAt, place, makeSpot, file, puff, boom }) {
  const A = T.audio.cellar;
  const tone = (pos, at, from, to, peak, decay, wet = 0.5, type = 'sine') => { const t = now() + at, o = osc(type, from), g = gain(0); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + decay * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + decay); route(chain(o, g), pos, wet, pos?.getOutput ? pos : undefined); o.start(t); o.stop(t + decay + 0.05); };
  let round = null; // the place of the long scratch: it moves
  return {
    // ---------- what the cellar is like all the time ----------
    drip(at) { const pos = spotAt(at), v = A.life * rnd(0.6, 1); tone(pos, 0, rnd(700, 950), rnd(1500, 2100), 0.35 * v, 0.09, 1.1); puff(pos, 0, 'bandpass', 3200, 2, 0.001, 0.1 * v, 0.03, 0.8); },
    pipe(at) { const pos = spotAt(at), v = A.life, n = 1 + ((rnd(0, 3)) | 0); for (let i = 0; i < n; i++) { const t = i * rnd(0.3, 0.55); boom(pos, t, 210, 160, 0.4 * v, 0.35, 0.9); puff(pos, t, 'bandpass', 640, 9, 0.002, 0.5 * v, 0.25, 0.9); } }, // something knocks in the pipes
    rat(at) { const pos = spotAt(at); for (let i = 0, t = 0; i < 9; i++, t += rnd(0.05, 0.11)) puff(pos, t, 'bandpass', rnd(2800, 4200), 3, 0.001, rnd(0.1, 0.3) * A.life, 0.025, 0.2); },
    bulbOut(at) { const pos = spotAt(at); puff(pos, 0, 'bandpass', 5200, 6, 0.001, 0.45, 0.03, 0.2); tone(pos, 0.02, 2900, 2500, 0.09, 0.4, 0.3); }, // the filament: a tick
    // ---------- the cable ----------
    plug(at) { const pos = spotAt(at), v = A.cable; for (const t of [0.1, 0.5, 0.62, 1.05]) puff(pos, t, 'bandpass', rnd(1400, 2600), 3, 0.001, 0.5 * v, 0.04, 0.1); for (let i = 0; i < 9; i++) puff(pos, 0.45 + rnd(0, 0.75), 'highpass', 3000, 0.7, 0.001, rnd(0.1, 0.4) * v, rnd(0.01, 0.05), 0.1); puff(pos, 1.3, 'lowpass', 900, 1, 0.001, 0.9 * v, 0.06, 0.2); puff(pos, 1.31, 'bandpass', 2300, 5, 0.001, 0.5 * v, 0.03, 0.1); },
    // bare wet feet on concrete, small and quick, somewhere behind you: at = [place, place, …]. So quiet that you are not sure
    pats(places) { places.forEach((at, i) => { const pos = spotAt(at), t = 0.5 + i * 0.36 + rnd(0, 0.04); puff(pos, t, 'lowpass', 900, 0.9, 0.002, A.pats, 0.055, 0.5); puff(pos, t + 0.004, 'bandpass', 2300, 1.6, 0.003, A.pats * 0.6, 0.035, 0.35); puff(pos, t + 0.05, 'bandpass', 1500, 5, 0.02, A.pats * 0.35, 0.05, 0.3); }); }, // flat on the floor, water squeezed out, the sole comes off again
    // …and one step on its own, from where its print is: four recordings in turn, a small foot (faster than the big one it was)
    pat(at, i = 0, volume = 1) { if (!file(`mokry-krok-${(i % 4) + 1}`, at, { volume, wet: 0.35, rate: 1.12 + 0.05 * ((i * 3) % 4) })) { const pos = spotAt(at), v = A.pats * 3 * volume; puff(pos, 0, 'lowpass', 900, 0.9, 0.002, v, 0.055, 0.5); puff(pos, 0.004, 'bandpass', 2300, 1.6, 0.003, v * 0.6, 0.035, 0.35); puff(pos, 0.05, 'bandpass', 1500, 5, 0.02, v * 0.35, 0.05, 0.3); } },
    // ---------- your own breath ----------
    breath(k = 1) { const v = A.breath * k; puff(null, 0, 'bandpass', 1350, 1.1, 0.75, 0.5 * v, 0.35, 0.05); puff(null, 1.25, 'bandpass', 620, 0.9, 0.3, 0.9 * v, 1, 0.05); }, // in, out: 2.7 s
    pant(k, len) { const v = A.breath * k * 1.5; puff(null, 0, 'bandpass', 1500, 1.1, len * 0.28, 0.6 * v, len * 0.12, 0.05); puff(null, len * 0.46, 'bandpass', 720, 0.9, len * 0.1, v, len * 0.36, 0.05); }, // frightened: in, out, within len seconds
    heart(k) { const v = A.heart * k; boom(null, 0, 66, 44, v, 0.11, 0); boom(null, 0.17, 58, 40, 0.7 * v, 0.13, 0); },
    gasp() { puff(null, 0, 'bandpass', 1700, 1.2, 0.22, 0.9 * A.breath, 0.16, 0.05); },
    // ---------- the wardrobe ----------
    touch(at) { const pos = spotAt(at); puff(pos, 0, 'bandpass', 1500, 4, 0.002, 0.25, 0.05, 0.3); puff(pos, 0.02, 'lowpass', 500, 1, 0.004, 0.4, 0.07, 0.3); }, // your fingers on the knob
    jerk(at) {
      const pos = spotAt(at), v = A.wardrobe;
      puff(pos, 0, 'bandpass', 1100, 1, 0.001, 1.6 * v, 0.05, 0.5); puff(pos, 0, 'lowpass', 1500, 0.7, 0.002, 1.5 * v, 0.13, 0.7); boom(pos, 0.01, 150, 66, 1.1 * v, 0.22, 0.6); // stuck wood lets go
      const side = [-1, 1].map((s) => spotAt({ x: at.x + s * 1.1, y: at.y, z: at.z + 0.9 }));
      side.forEach((s, i) => { puff(s, 0.15 + i * 0.02, 'lowpass', 760, 0.8, 0.002, 1.5 * v, 0.14, 0.8); boom(s, 0.15 + i * 0.02, 128, 74, 0.7 * v, 0.2, 0.7); }); // the leaves hit their stops
      for (let i = 0; i < 15; i++) { const t = 0.05 + (i / 15) ** 1.6 * 1.5; tone(pos, t + rnd(0, 0.03), rnd(2300, 5200), rnd(2200, 4800), 0.16 * v * (1 - t / 1.9), 0.09, 0.4, 'triangle'); } // empty hangers knock against each other
    },
    ajar(at) { if (!file('drzwi-skrzyp', at, { volume: 0.8, wet: 0.5, rate: 1.4 })) puff(spotAt(at), 0, 'bandpass', 520, 9, 0.3, 0.3, 0.6, 0.5); }, // one leaf, by itself, 3 cm
    hanger(at, k) { const pos = spotAt(at); tone(pos, 0, rnd(1500, 1750), rnd(1250, 1400), 0.05 * k, 0.22, 0.5, 'triangle'); puff(pos, 0, 'bandpass', 2600, 8, 0.03, 0.09 * k, 0.12, 0.3); }, // one of them still swings
    // ---------- nails on the wall: n = 0, 1 (short ones, in the dark), or a long one that goes round you: returns move(place) ----------
    nail(n, at) { if (!file(`pazur-${n + 1}`, at, { wet: 0.3 })) this.scratch(0.5 + 0.6 * n, at); },
    grit(at) { const pos = spotAt(at); for (let i = 0; i < 14; i++) puff(pos, 0.15 + (i / 14) ** 0.7 * 1.3 + rnd(0, 0.06), 'bandpass', rnd(2200, 5200), 3, 0.001, rnd(0.04, 0.16), rnd(0.01, 0.03), 0.2); }, // crumbs of plaster on the concrete
    long(at, rate, seconds) { round ??= makeSpot(); place(round, at); if (!file('pazury', at, { wet: 0.12, rate, spot: round })) this.scratch(seconds, at, round); return (to) => round.position.set(to.x, to.y, to.z); },
    // …made in code, when the recording is not there
    scratch(seconds, at, spot) {
      const t = now() + 0.05, n = noise(), a = filter('bandpass', 1900, 2.6), b = filter('peaking', 3600, 1.5), g = gain(0), rough = osc('sawtooth', 34), depth = gain(0);
      b.gain.value = 9; a.frequency.setValueAtTime(1500, t); g.gain.setValueAtTime(0.0001, t); depth.gain.setValueAtTime(0, t); rough.frequency.setValueAtTime(30, t);
      for (let k = 0.18; k < seconds; k += 0.18) { // the nail catches and lets go, a little harder all the time
        const p = k / seconds, v = A.scratch * (0.25 + 0.75 * p) * rnd(0.6, 1);
        a.frequency.linearRampToValueAtTime(1500 + 1300 * p + rnd(-240, 240), t + k); g.gain.linearRampToValueAtTime(v, t + k); depth.gain.linearRampToValueAtTime(v * 0.55, t + k); rough.frequency.linearRampToValueAtTime(rnd(24, 34) + 22 * p, t + k);
      }
      g.gain.setValueAtTime(A.scratch, t + seconds); g.gain.linearRampToValueAtTime(0, t + seconds + 0.012); depth.gain.setValueAtTime(0, t + seconds + 0.006);
      chain(rough, depth); depth.connect(g.gain); route(chain(n, a, b, g), at, spot ? 0.12 : 0.5, spot);
      n.start(t, rnd(0, 1.4)); rough.start(t); for (const s of [n, rough]) s.stop(t + seconds + 0.03);
      n.addEventListener('ended', () => depth.disconnect());
    },
    // ---------- the cigarette ----------
    rustle() { for (const [t, k] of [[0, 1], [0.22, 0.6], [0.5, 0.8]]) puff(null, t, 'bandpass', rnd(900, 1500), 0.7, 0.05, 0.16 * k, 0.16, 0.05); }, // a hand in the pocket of a coat
    flick(lit, burns = 2.3) { puff(null, 0, 'bandpass', 4300, 1.4, 0.004, 0.5 * A.lighter, 0.08, 0.1); puff(null, 0, 'highpass', 6500, 0.7, 0.002, 0.25 * A.lighter, 0.03, 0.1); if (lit) puff(null, 0.07, 'lowpass', 900, 0.8, 0.06, 0.3 * A.lighter, burns, 0.05); }, // the wheel; and the flame
    // somebody blows the flame out right at your ear: their breath, and the flame that goes with it
    out(at) { const breath = file('chuchniecie', at, { wet: 0.03 }); if (!file('zdmuchniecie', at, { wet: 0.03, at: 0.12 }) && !breath) this.blow(at); },
    sizzle(at, volume = 1) { if (!file('skwierczenie', at, { volume, wet: 0.05 })) for (let i = 0; i < 6; i++) puff(spotAt(at), i * 0.05, 'highpass', 4200, 0.7, 0.004, 0.12 * volume, 0.05, 0.05); }, // the wick, the ember between two fingers
    blow(at) { const pos = spotAt(at), v = A.blow; puff(pos, 0, 'bandpass', 980, 0.8, 0.05, 1.1 * v, 0.34, 0.03); puff(pos, 0.02, 'highpass', 3000, 0.6, 0.04, 0.3 * v, 0.2, 0.02); }, // somebody blows, right at your ear
  };
}
