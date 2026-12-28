// Cuts the recordings of the game (public/assets/sfx/*.mp3) out of the originals from Freesound; what comes from where: docs/DZWIEKI.md.
// FFMPEG=path/to/ffmpeg SRC=folder-with-the-originals node scripts/sfx.js [name …]
// ffmpeg is not a part of the project (npm i ffmpeg-static in any other folder).
import { spawnSync } from 'node:child_process';
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const { FFMPEG = 'ffmpeg', SRC = '.' } = process.env, OUT = 'public/assets/sfx';
// from, to: seconds of the original; fade: [in, out]; rate < 1: slower and lower; ch: which ear; more: other filters; loop: seconds that melt into each other at the seam
export const CUTS = {
  'drzwi-huk': { id: 547945, from: 1.88, to: 3.3, fade: [0.004, 0.5] },
  'zamkniete-drzwi': { id: 829092, from: 0.38, to: 2.24, fade: [0.004, 0.05] },
  klamka: { id: 710510, from: 0.36, to: 0.83, fade: [0.02, 0.06], more: 'highpass=f=120' },
  'drzwi-skrzyp': { id: 710510, from: 1.76, to: 2.64, fade: [0.05, 0.12], rate: 0.55, more: 'highpass=f=150' },
  'ekran-start': { id: 881761, from: 0, to: 1.2, fade: [0.004, 0.6], more: 'lowpass=f=9000' },
  zaklocenia: { id: 881761, from: 0.02, to: 0.42, fade: [0.02, 0.02], repeat: 4 },
  pazury: { id: 408212, from: 12.92, to: 15.35, fade: [0.03, 0.008], more: 'highpass=f=150' }, // the long pull: breaks off in the middle
  'pazur-1': { id: 786915, from: 0.5, to: 1.08, fade: [0.02, 0.08], more: 'highpass=f=150' },
  'pazur-2': { id: 408212, from: 17.66, to: 18.92, fade: [0.03, 0.08], more: 'highpass=f=150' },
  chuchniecie: { id: 465250, from: 2.3, to: 3.6, fade: [0.07, 0.6], ch: 1, more: 'highpass=f=90,afftdn=nr=12:nf=-50' },
  zdmuchniecie: { id: 326561, from: 0, to: 0.32, fade: [0.004, 0.08] },
  skwierczenie: { id: 326561, from: 1.28, to: 1.66, fade: [0.02, 0.1], more: 'highpass=f=700' },
  'mokry-krok-1': { id: 122651, from: 4.86, to: 5.22, fade: [0.01, 0.12], more: 'highpass=f=110,afftdn=nr=12:nf=-40' },
  'mokry-krok-2': { id: 122651, from: 8.21, to: 8.55, fade: [0.01, 0.12], more: 'highpass=f=110,afftdn=nr=12:nf=-40' },
  'mokry-krok-3': { id: 122651, from: 12.56, to: 12.9, fade: [0.01, 0.12], more: 'highpass=f=110,afftdn=nr=12:nf=-40' },
  'mokry-krok-4': { id: 122651, from: 15.81, to: 16.15, fade: [0.01, 0.12], more: 'highpass=f=110,afftdn=nr=12:nf=-40' },
  'cisza-hotelu': { id: 568023, from: 36, to: 72, loop: 6 },
  wiatr: { id: 490526, from: 36, to: 70, loop: 4 },
  zaslony: { id: 23534, from: 7.76, to: 8.26, fade: [0.01, 0.12] },
};

const run = (args) => { const r = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', ...args], { maxBuffer: 1e9 }); if (r.status) throw new Error(String(r.stderr || r.error)); return r.stdout; };
const SR = 44100, files = readdirSync(SRC), only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
let all = 0;
for (const [name, c] of Object.entries(CUTS)) {
  if (only.length && !only.includes(name)) continue;
  const file = files.find((f) => f.startsWith(c.id + '_'));
  if (!file) { console.log(`${name}: no file ${c.id}`); continue; }
  const mono = c.ch === undefined ? 'aformat=channel_layouts=mono' : `pan=mono|c0=c${c.ch}`, slow = c.rate ? `,asetrate=${Math.round(SR * c.rate)},aresample=${SR}` : '';
  const raw = run(['-ss', c.from, '-t', c.to - c.from, '-i', join(SRC, file), '-af', `aresample=${SR},${mono}${slow}${c.more ? ',' + c.more : ''}`, '-ar', SR, '-f', 'f32le', '-']);
  let x = new Float32Array(new Uint8Array(raw).buffer);
  if (c.loop) { // the end melts into the beginning; one second more, so that the player can turn back inside the file (an mp3 has silence at its ends)
    const m = c.loop * SR, n = x.length - m, y = new Float32Array(n + SR);
    for (let i = 0; i < n; i++) { const k = (i - (n - m)) / m; y[i] = k < 0 ? x[i + m] : x[i + m] * Math.cos(k * Math.PI / 2) + x[i - (n - m)] * Math.sin(k * Math.PI / 2); }
    y.copyWithin(n, 0, SR); x = y;
  } else {
    const [a, b] = c.fade.map((s) => s * SR);
    for (let i = 0; i < x.length; i++) x[i] *= Math.min(1, i / a, (x.length - 1 - i) / b);
    if (c.repeat) { const lap = Math.round(c.fade[0] * SR), step = x.length - lap, y = new Float32Array(step * c.repeat + lap); for (let r = 0; r < c.repeat; r++) for (let i = 0; i < x.length; i++) y[r * step + i] += x[i]; x = y; }
  }
  // the same loudness: the loudest 0.3 s (a background: all of it) at −14 dB (−20 dB); what sticks out is rounded off, never cut
  const w = c.loop ? x.length : Math.min(x.length, Math.round(0.3 * SR)); let e = 0, top = 0;
  for (let i = 0; i < x.length; i++) { e += x[i] ** 2 - (i >= w ? x[i - w] ** 2 : 0); if (i >= w - 1) top = Math.max(top, e); }
  const g = 10 ** ((c.loop ? -20 : -14) / 20) / Math.sqrt(top / w); let peak = 0;
  for (let i = 0; i < x.length; i++) { x[i] *= g; const v = Math.abs(x[i]); if (v > 0.7) x[i] = Math.sign(x[i]) * (0.7 + 0.22 * Math.tanh((v - 0.7) / 0.22)); peak = Math.max(peak, Math.abs(x[i])); }
  const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', SR, '-ac', 1, '-i', '-', '-map_metadata', -1, '-b:a', c.loop ? '64k' : '96k', `${OUT}/${name}.mp3`], { input: Buffer.from(x.buffer) });
  if (r.status) throw new Error(String(r.stderr));
  const size = statSync(`${OUT}/${name}.mp3`).size; all += size;
  console.log(`${name}: ${(x.length / SR).toFixed(2)} s, ${(size / 1024).toFixed(0)} KB, peak ${peak.toFixed(2)}, turned up ${(20 * Math.log10(g)).toFixed(0)} dB`);
}
console.log(`together ${(all / 1024).toFixed(0)} KB`);
