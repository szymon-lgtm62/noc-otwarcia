// The game clock: delayed actions that only run while the game is being played, so they stop in the pause.
// Use later() instead of setTimeout for anything in gameplay; main.js calls tick(dt) once per game step.
import { logError } from './log.js';

let jobs = [];
export const later = (seconds, fn) => { const job = { t: seconds, fn }; jobs.push(job); return job; };
export const clear = () => { jobs = []; }; // loading a cassette: nothing planned before it may still happen
export const pending = () => jobs.length; // for the debug panel and the soak test
export const cancel = (job) => { jobs = jobs.filter((j) => j !== job); };
export function tick(dt) {
  if (!jobs.length) return;
  const due = jobs.filter((j) => (j.t -= dt) <= 0);
  if (!due.length) return;
  jobs = jobs.filter((j) => j.t > 0);
  // one broken job must not take the others (e.g. the next step of a scene) down with it
  due.forEach((j) => { try { j.fn(); } catch (e) { logError('later', e); } });
}

// Frame limit: call on every screen refresh with its timestamp (ms). Returns null to skip the refresh,
// otherwise dt = real seconds since the last DRAWN frame (each moment counted once; capped at maxDt so a
// return from the background or a long hitch is one short step, not a jump). The beat (`next`) is kept
// apart from dt, so 120/144 Hz screens still draw evenly.
export function createLimiter(maxDt) {
  let prev = 0, next = 0;
  return (t, fps) => {
    if (prev && t < next - 4) return null; // too early (4 ms slack for timestamp jitter)
    const dt = prev ? Math.min((t - prev) / 1000, maxDt) : 0;
    prev = t;
    next = Math.max(next + 1000 / fps, t); // never let the beat fall behind real time
    return dt;
  };
}
