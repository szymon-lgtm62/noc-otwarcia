import { T } from './tuning.js';

// Touch: left half = joystick that appears under the thumb, right half = look around.
// Sitting (seated(), the office of the prologue): the whole screen looks around.
// Both work at the same time (Pointer Events, one pointer each). Desktop: WASD + mouse (pointer lock) + Shift.
// For panels over the picture: the element `sel` this finger was lifted on, or null. Buttons count on pointerup (no click comes while another finger is down)
export const pressed = (e, sel) => { const b = e.target.closest?.(sel); return b && document.elementFromPoint(e.clientX, e.clientY)?.closest(sel) === b ? b : null; };

export function createInput(canvas, onSecretTap, onAction = () => {}, settings = { sensitivity: 1 }, grab = () => false, seated = () => false) {
  let hadLock = false;
  let lookX = 0, lookY = 0, joy = null, look = null, used = false, taps = [];
  const keys = new Set();
  const base = document.getElementById('joy'), knob = base.firstElementChild;
  base.style.width = base.style.height = T.joyRadius * 2 + 'px';
  base.style.margin = -T.joyRadius + 'px 0 0 ' + -T.joyRadius + 'px';

  canvas.addEventListener('pointerdown', (e) => {
    used = true;
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement !== canvas) try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {}
      return;
    }
    if (e.clientX < 90 && e.clientY < 90) { // triple tap in the top-left corner = debug
      taps = [...taps, e.timeStamp].filter((t) => e.timeStamp - t < 700);
      if (taps.length >= 3) { taps = []; onSecretTap(); }
    }
    // a thumb starting right at the screen edge is the system "back" swipe, not the joystick or looking around
    if (e.clientX < T.edgeGuard || e.clientX > innerWidth - T.edgeGuard) return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    if (e.clientX < innerWidth / 2 && !joy && !seated()) {
      joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, run: false };
      base.style.left = e.clientX + 'px';
      base.style.top = e.clientY + 'px';
      knob.style.transform = '';
      base.className = '';
      base.style.display = 'block';
    } else if (!look) look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (joy && e.pointerId === joy.id) {
      joy.dx = e.clientX - joy.x0;
      joy.dy = e.clientY - joy.y0;
      let d = Math.hypot(joy.dx, joy.dy);
      const max = T.joyRadius * T.joyRunAt * T.joyFollow;
      if (d > max) { // the ring follows a thumb that drifted far out: coming back to walk is a short move, not a long one
        joy.x0 += joy.dx * (1 - max / d); joy.y0 += joy.dy * (1 - max / d);
        joy.dx = e.clientX - joy.x0; joy.dy = e.clientY - joy.y0; d = max;
        base.style.left = joy.x0 + 'px'; base.style.top = joy.y0 + 'px';
      }
      // run switches on far out and off only well inside: a thumb resting on the edge does not flicker walk/run
      if (d > T.joyRadius * T.joyRunAt) joy.run = true;
      else if (d < T.joyRadius * T.joyWalkAt) joy.run = false;
      knob.style.transform = `translate(${joy.dx}px,${joy.dy}px)`;
      base.className = joy.run ? 'run' : '';
    } else if (look && e.pointerId === look.id) {
      lookX += (e.clientX - look.x) * T.touchLook * settings.sensitivity;
      lookY += (e.clientY - look.y) * T.touchLook * settings.sensitivity;
      look.x = e.clientX;
      look.y = e.clientY;
    }
  });

  const end = (e) => {
    if (joy?.id === e.pointerId) { joy = null; base.style.display = 'none'; }
    if (look?.id === e.pointerId) look = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('lostpointercapture', end);
  // A lost pointerup (app switch, system overlay) must not leave the player walking forever
  const reset = () => { keys.clear(); joy = look = null; base.style.display = 'none'; };
  addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => document.hidden && reset());

  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas) return;
    hadLock = true;
    lookX += e.movementX * T.mouseLook * settings.sensitivity;
    lookY += e.movementY * T.mouseLook * settings.sensitivity;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, select, textarea')) return; // typing: the debug panel, the notes
    if (grab(e.code, true, e.repeat)) return; // sitting in front of the monitor: some keys belong to it
    keys.add(e.code);
    used = true;
    if (e.repeat) return;
    if (e.code === 'Backquote') onSecretTap();
    if (e.code === 'KeyR') onAction('radio');
    if (e.code === 'KeyH') onAction('hint');
    if (e.code === 'KeyP' || e.code === 'Escape') onAction('pause');
    if (/^Digit[123]$/.test(e.code)) onAction('choose' + (e.code[5] - 1)); // scene choices
    if (e.code === 'KeyE') onAction('hand');
  });
  // the top buttons sit where the right thumb looks around: they react only when the finger is lifted on the
  // button itself, so a thumb brushing one does nothing
  for (const [id, action] of [['btn-radio', 'radio'], ['btn-hint', 'hint'], ['btn-pause', 'pause']]) {
    const b = document.getElementById(id);
    b?.addEventListener('pointerdown', (e) => e.preventDefault());
    b?.addEventListener('pointerup', (e) => { if (document.elementFromPoint(e.clientX, e.clientY)?.closest('#' + id)) { used = true; onAction(action); } });
  }
  addEventListener('keyup', (e) => { grab(e.code, false); keys.delete(e.code); });

  return {
    get used() { return used; },
    forget() { used = false; }, // a new hint is up: it waits for the next touch
    get hadLock() { return hadLock; },
    reset, // let go of everything (pause, phone turned upright: the "finger up" may never come)
    // Called once per frame: movement (-1..1), run flag, and look delta (radians) since last frame
    read() {
      let mx = 0, my = 0, run = false;
      if (joy) {
        const d = Math.hypot(joy.dx, joy.dy);
        if (d > 4) {
          const m = Math.min(d / T.joyRadius, 1);
          mx = (joy.dx / d) * m;
          my = (-joy.dy / d) * m;
        }
        run = joy.run;
      }
      const k = (a, b) => keys.has(a) || keys.has(b);
      if (k('KeyW', 'ArrowUp')) my += 1;
      if (k('KeyS', 'ArrowDown')) my -= 1;
      if (k('KeyA', 'ArrowLeft')) mx -= 1;
      if (k('KeyD', 'ArrowRight')) mx += 1;
      if (k('ShiftLeft', 'ShiftRight')) run = true;
      const out = { moveX: mx, moveY: my, run, lookX, lookY };
      lookX = lookY = 0;
      return out;
    },
  };
}
