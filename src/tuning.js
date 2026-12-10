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

  // Camcorder
  camera: {
    batterySeconds: 300,  // a full battery lasts this long while recording
    nvDrain: 3,           // night vision drains 3× faster than recording (both at once = 4×)
    lowBattery: 0.2,      // below this the picture gets noticeably worse
    fovRaised: 50,        // field of view through the viewfinder (zoom)
    nvAmbient: 6,         // night vision makes the dark this many times brighter
    clockStart: 21.5,     // in-game clock at the start (21:30)
    clockSpeed: 10,       // in-game seconds per real second
    pickupDistance: 0.8,  // metres, walk this close to a battery to take it
  },

  // VHS picture
  vhs: {
    base: 0.15,           // noise/colour bleed with the camera lowered
    raised: 0.3,          // ...and through the viewfinder
    brightness: 1,        // default brightness (players calibrate it on the start screen)
  },

  // Sound (0..1)
  audio: {
    master: 0.9,
    ambience: 0.5,        // wind and sea
    steps: 0.35,
    creakEvery: [12, 35], // seconds between random building creaks (min, max)
  },

  // First entrance scene (seconds after the door slams)
  entrance: {
    triggerSteps: 0.9,    // metres walked forward from the start (or back to the door) before the door slams
    musicAt: 2.5,
    musicLength: 15,
    scratchAt: 19,
    scratchLength: 6,
    silenceAt: 26,
    silenceLength: 5,
  },
};
