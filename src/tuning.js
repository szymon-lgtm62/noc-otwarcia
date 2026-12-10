// Every number that changes how the game feels. Edit, save, reload the page.

export const T = {
  // Image
  renderHeight: 300,      // vertical resolution of the 3D image (lower = faster and chunkier)
  fov: 62,                // camera field of view, degrees (vertical)

  // Player
  walkSpeed: 1.4,         // metres per second
  runSpeed: 3.0,
  accel: 8,               // how quickly speed changes (higher = snappier, lower = heavier)
  playerRadius: 0.3,      // metres, body size for collisions
  eyeHeight: 1.6,         // metres
  bobHeight: 0.03,        // head bob up/down while walking (metres)
  bobSide: 0.02,          // head bob left/right
  stepLength: 0.7,        // metres per step (speed of the bob)
  pitchLimit: 1.1,        // how far you can look up/down (radians, 1.1 ≈ 63°)

  // Controls
  touchLook: 0.005,       // turn per pixel of right-thumb drag (radians)
  mouseLook: 0.0022,      // turn per pixel of mouse movement
  joyRadius: 55,          // joystick size in screen pixels
  joyRunAt: 1.3,          // drag farther than 1.3 × joystick size = run

  // Light and fog
  flashlight: {
    color: 0xffd6a0,
    intensity: 22,
    distance: 18,         // metres
    angle: 0.5,           // cone half-angle, radians
    penumbra: 0.55,       // soft edge 0..1
    decay: 1.4,
    lag: 9,               // how fast the beam follows the camera (lower = lazier)
  },
  ambient: { color: 0x2a3550, intensity: 1.9 },
  moonlight: 1.0,         // brightness of windows and moonlit floor
  fog: { color: 0x07090d, density: 0.1 },
};
