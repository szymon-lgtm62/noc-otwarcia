// The game clock: delayed actions that only run while the game is being played, so they stop in the pause.
// Use later() instead of setTimeout for anything in gameplay; main.js calls tick(dt) once per game step.
let jobs = [];
export const later = (seconds, fn) => { const job = { t: seconds, fn }; jobs.push(job); return job; };
export const clear = () => { jobs = []; }; // loading a cassette: nothing planned before it may still happen
export const cancel = (job) => { jobs = jobs.filter((j) => j !== job); };
export function tick(dt) {
  const due = jobs.filter((j) => (j.t -= dt) <= 0);
  if (!due.length) return;
  jobs = jobs.filter((j) => j.t > 0);
  due.forEach((j) => j.fn());
}
