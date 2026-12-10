import { T } from './tuning.js';

// Touch: left half = joystick that appears under the thumb, right half = look around.
// Both work at the same time (Pointer Events, one pointer each). Desktop: WASD + mouse (pointer lock) + Shift.
export function createInput(canvas, onSecretTap) {
  let lookX = 0, lookY = 0, joy = null, look = null, used = false, taps = [];
  const keys = new Set();
  const base = document.getElementById('joy'), knob = base.firstElementChild;
  base.style.width = base.style.height = T.joyRadius * 2 + 'px';
  base.style.margin = -T.joyRadius + 'px 0 0 ' + -T.joyRadius + 'px';

  canvas.addEventListener('pointerdown', (e) => {
    used = true;
    if (e.pointerType === 'mouse') {
      try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {}
      return;
    }
    if (e.clientX < 90 && e.clientY < 90) { // triple tap in the top-left corner = debug
      taps = [...taps, e.timeStamp].filter((t) => e.timeStamp - t < 700);
      if (taps.length >= 3) { taps = []; onSecretTap(); }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    if (e.clientX < innerWidth / 2 && !joy) {
      joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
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
      const d = Math.hypot(joy.dx, joy.dy), max = T.joyRadius * T.joyRunAt * 1.1, k = d > max ? max / d : 1;
      knob.style.transform = `translate(${joy.dx * k}px,${joy.dy * k}px)`;
      base.className = d > T.joyRadius * T.joyRunAt ? 'run' : '';
    } else if (look && e.pointerId === look.id) {
      lookX += (e.clientX - look.x) * T.touchLook;
      lookY += (e.clientY - look.y) * T.touchLook;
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
    lookX += e.movementX * T.mouseLook;
    lookY += e.movementY * T.mouseLook;
  });
  addEventListener('keydown', (e) => { keys.add(e.code); used = true; if (e.code === 'Backquote' && !e.repeat) onSecretTap(); });
  addEventListener('keyup', (e) => keys.delete(e.code));

  return {
    get used() { return used; },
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
        run = d > T.joyRadius * T.joyRunAt;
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
