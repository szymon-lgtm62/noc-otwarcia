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

  // Clowns (v0.3)
  clowns: {
    act2: false,          // Act II rules: only the RECORDING camera stops clowns, looking is not enough
    wakeDistance: 9,      // metres: a sleeping clown becomes "alert" (changes pose when unseen)
    senseDistance: 7,     // metres: picture interference, drone and flicker start here
    attackDistance: 1.3,  // metres: a hunting clown this close (next tile), unseen = end of tape
    unseenBeforeMove: 1.5,// seconds nobody looks at it before it may jump
    jumpEvery: [2.5, 4.5],// seconds between jumps while hunting (min, max) — lower = more aggressive
    jumpTiles: 1,         // tiles per jump
    poseEvery: [4, 9],    // seconds between pose / head changes while unseen
    restartGrace: 10,     // seconds a clown stays still after you rewind the tape
    attackDelay: 0.7,     // seconds a clown must stand next to you, unseen, before it strikes (time to turn around)
    poseDelay: 0.6,       // seconds unseen before it may change pose / turn its head
    bodyRadius: 0.6,      // metres: how much of a clown counts as "visible" around its centre line
  },
  doors: { openDistance: 3 }, // metres: the ballroom doors start to open when you are this close
  death: { fall: 0.5, silenceAt: 0.8, end: 2.6 }, // seconds: camera hits the floor, sound dies, "KONIEC TAŚMY"

  // Scares (FABULA.md ch. 5)
  scares: {
    cooldown: [60, 90],   // seconds of calm after a strong scare
    bellTurns: 2,         // the reception bell rings after you turn around this many times...
    bellAfter: 60,        // ...and at least this many seconds into the game
    awayFor: 25,          // seconds away from a room before "it has changed" scares
    countSeconds: 3,      // seconds of recording the audience to count it
    radioSilence: 10,     // 23:40: the radio goes dead for this many seconds
    idleChat: 150,        // seconds of quiet before someone in the crew talks about their life
  },

  // Reportage (v0.4)
  shots: {
    seconds: 3,           // seconds of recording a target to get the shot
    centerAngle: 12,      // degrees: how close to the middle of the frame the target must be
  },
  radio: {
    minLength: 2.5,       // seconds every message stays on screen at least…
    perChar: 0.065,       // …plus this per character (when there is no voice recording)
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
