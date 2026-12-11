import { T } from './tuning.js';
import { PL } from './content/pl.js';

// Handheld camcorder (GDD 6.1): raise/lower, viewfinder HUD, REC, night vision. No battery (A1).
export function createCamcorder({ audio, vhs }) {
  const C = T.camera;
  const s = { raised: false, rec: false, nv: false, tape: 0, clock: C.clockStart * 3600, glitch: 0, disturbance: 0 };
  const $ = (id) => document.getElementById(id);
  const hud = $('cam'), btnCam = $('btn-cam'), btnRec = $('btn-rec'), btnNv = $('btn-nv');
  const el = { rec: $('cam-rec'), tc: $('cam-tc'), date: $('cam-date'), nv: $('cam-nv') };
  btnRec.textContent = el.rec.textContent = PL.cam.rec;
  btnNv.textContent = el.nv.textContent = PL.cam.nv;
  btnCam.setAttribute('aria-label', PL.cam.camera);

  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; }; // avoid DOM writes every frame
  const two = (n) => String(Math.floor(n)).padStart(2, '0');

  function sync() {
    hud.hidden = !s.raised;
    btnRec.hidden = btnNv.hidden = !s.raised;
    btnCam.classList.toggle('on', s.raised);
    btnRec.classList.toggle('on', s.rec);
    btnNv.classList.toggle('on', s.nv);
    el.rec.classList.toggle('on', s.rec);
    el.nv.hidden = !s.nv;
  }

  const api = {
    state: s,
    refresh: () => sync(),
    toggleRaise() {
      s.raised = !s.raised;
      if (!s.raised) s.rec = s.nv = false;
      audio.motor(s.raised);
      sync();
    },
    toggleRec() {
      if (!s.raised) return;
      s.rec = !s.rec;
      audio.beep(s.rec ? 2 : 1, s.rec ? 1900 : 1400);
      sync();
    },
    toggleNv() {
      if (!s.raised) return;
      s.nv = !s.nv;
      audio.click();
      sync();
    },
    // External picture disturbance 0..1 (clowns nearby, events)
    set disturbance(v) { s.disturbance = v; },

    update(dt) {
      s.clock += dt * C.clockSpeed;
      if (s.raised && s.rec) s.tape += dt;
      s.glitch = Math.max(0, s.glitch - dt * 1.2);
      vhs.strength.value = s.raised ? T.vhs.raised : T.vhs.base;
      vhs.disturbance.value = Math.min(1, Math.max(s.disturbance, s.glitch));
      vhs.nv.value = s.nv ? 1 : 0;
      if (!s.raised) return;
      const tape = s.tape, clock = s.clock % 86400;
      set(el.tc, `${Math.floor(tape / 3600)}:${two((tape / 60) % 60)}:${two(tape % 60)}`);
      set(el.date, `${PL.cam.date}  ${two(clock / 3600)}:${two((clock / 60) % 60)}`);
    },
  };
  sync();
  return api;
}
