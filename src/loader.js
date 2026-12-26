// The game is built little by little: whatever takes long (the hotel, the street, the office) is a generator that stops (yield) every few
// milliseconds, so that it can grow behind the menu or while the player sits in the office, and nobody notices (game.js).
//   yield        a good place to stop
//   yield WAIT   nothing more to do before the next picture (the graphics chip is still building its shaders)
export const WAIT = Symbol('wait');

// All of it at once, here and now
export const pace = { hurry: false }; // nobody waits for the next picture now: what can be done in one go (render.js) is
export function run(gen) {
  const was = pace.hurry; pace.hurry = true;
  try { for (;;) { const r = gen.next(); if (r.done) return r.value; } } finally { pace.hurry = was; }
}

// jobs = { name: { make: () => generator, ms: how long it takes compared to the others, steps: how many times it stops } } (T.start.jobs)
export function createLoader(jobs) {
  const state = {}, order = [], now = () => performance.now();
  let slowest = { ms: 0, name: '' };
  const part = (name) => { const s = state[name], j = jobs[name]; return !s ? 0 : s.done ? 1 : Math.min(0.99, s.steps / j.steps); };
  return {
    ready: (name) => !!state[name]?.done,
    get idle() { return !order.length; },
    get slowest() { return slowest; }, // the longest single step so far (tests, the diary)
    steps: (name) => state[name]?.steps || 0,
    // these come next, in this order; whatever has been waiting already comes after them
    want(...names) { for (const n of names.reverse()) { if (state[n]?.done) continue; const i = order.indexOf(n); if (i >= 0) order.splice(i, 1); order.unshift(n); } },
    forget(name) { delete state[name]; const i = order.indexOf(name); if (i >= 0) order.splice(i, 1); }, // thrown away: made from the beginning when somebody asks again
    // how far these are together: 0–1
    progress(names) { let sum = 0, all = 0; for (const n of names) { all += jobs[n].ms; sum += jobs[n].ms * part(n); } return all ? sum / all : 1; },
    // work for about so many milliseconds
    work(ms) {
      const end = now() + ms;
      pace.hurry = ms === Infinity;
      while (order.length) {
        const name = order[0], s = (state[name] ??= { gen: jobs[name].make(), steps: 0 }), t = now(), r = s.gen.next(), took = now() - t;
        s.steps++;
        if (took > slowest.ms) slowest = { ms: took, name: `${name} ${s.steps}` };
        window.__onStep?.(name, s.steps, took); // scripts/start-time.js
        if (r.done) { s.done = true; s.gen = null; order.splice(order.indexOf(name), 1); }
        if (r.value === WAIT || now() >= end) return;
      }
    },
  };
}
