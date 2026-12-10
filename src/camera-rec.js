import { T } from './tuning.js';
import { PL } from './content/pl.js';

// Handheld camcorder (GDD 6.1): raise/lower, viewfinder HUD, REC, night vision, battery.
// Battery drains while recording (1×) and with night vision on (3×); spare batteries swap in automatically.
export function createCamcorder({ audio, vhs }) {
  const C = T.camera;
  const s = { raised: false, rec: false, nv: false, battery: 1, spares: 0, tape: 0, clock: C.clockStart * 3600, dead: false, glitch: 0, disturbance: 0 };
  const $ = (id) => document.getElementById(id);
  const hud = $('cam'), btnCam = $('btn-cam'), btnRec = $('btn-rec'), btnNv = $('btn-nv');
  const el = { rec: $('cam-rec'), tc: $('cam-tc'), bat: $('cam-bat'), date: $('cam-date'), msg: $('cam-msg'), nv: $('cam-nv') };
  let msgTimer = 0;
  btnRec.textContent = el.rec.textContent = PL.cam.rec;
  btnNv.textContent = el.nv.textContent = PL.cam.nv;
  btnCam.setAttribute('aria-label', PL.cam.camera);

  const say = (text, seconds = 2.5) => { el.msg.textContent = text; msgTimer = seconds; };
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
      if (s.dead && !s.raised) { say(PL.cam.empty); audio.click(); return; }
      s.raised = !s.raised;
      if (!s.raised) s.rec = s.nv = false;
      audio.motor(s.raised);
      sync();
    },
    toggleRec() {
      if (!s.raised || s.dead) return;
      s.rec = !s.rec;
      audio.beep(s.rec ? 2 : 1, s.rec ? 1900 : 1400);
      sync();
    },
    toggleNv() {
      if (!s.raised || s.dead) return;
      s.nv = !s.nv;
      audio.click();
      sync();
    },
    addBattery() {
      audio.click();
      if (s.dead) { s.dead = false; s.battery = 1; say(PL.cam.newBattery); }
      else { s.spares++; say(PL.cam.pickedBattery); }
    },
    // External picture disturbance 0..1 (clowns nearby, events)
    set disturbance(v) { s.disturbance = v; },

    update(dt) {
      s.clock += dt * C.clockSpeed;
      if (s.raised && !s.dead) {
        const drain = (s.rec ? 1 : 0) + (s.nv ? C.nvDrain : 0);
        s.battery = Math.max(0, s.battery - (drain / C.batterySeconds) * dt);
        if (s.rec) s.tape += dt;
        if (s.battery <= 0) {
          if (s.spares > 0) { s.spares--; s.battery = 1; audio.click(); say(PL.cam.newBattery); }
          else { // camera dies with a burst of static
            s.dead = true;
            s.rec = s.nv = false;
            s.glitch = 1;
            audio.staticBurst(1.2, 0.35);
            say(PL.cam.empty, 4);
            setTimeout(() => { if (s.dead && s.raised) { s.raised = false; sync(); } }, 900);
            sync();
          }
        }
      }
      s.glitch = Math.max(0, s.glitch - dt * 1.2);

      // picture: worse with a weak battery, glitches, disturbance
      const low = Math.max(0, C.lowBattery - s.battery) / C.lowBattery;
      vhs.strength.value = (s.raised ? T.vhs.raised : T.vhs.base) + (s.raised ? low * 0.8 : 0);
      vhs.disturbance.value = Math.min(1, Math.max(s.disturbance, s.glitch, s.raised ? low * 0.35 : 0));
      vhs.nv.value = s.nv ? 1 : 0;

      // viewfinder text
      if (msgTimer > 0 && (msgTimer -= dt) <= 0) el.msg.textContent = '';
      if (!s.raised) return;
      const tape = s.tape, clock = s.clock % 86400;
      set(el.tc, `${Math.floor(tape / 3600)}:${two((tape / 60) % 60)}:${two(tape % 60)}`);
      set(el.date, `${PL.cam.date}  ${two(clock / 3600)}:${two((clock / 60) % 60)}`);
      const bars = Math.ceil(s.battery * 4);
      set(el.bat, '▮'.repeat(bars) + '▯'.repeat(4 - bars) + (s.spares ? ` +${s.spares}` : ''));
      el.bat.classList.toggle('low', s.battery < C.lowBattery);
    },
  };
  sync();
  return api;
}
