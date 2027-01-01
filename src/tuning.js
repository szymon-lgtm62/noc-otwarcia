// Every number that changes how the game feels. Edit, save, reload the page.

export const T = {
  // how the game is built behind the menu and the office (loader.js): milliseconds of work between two pictures; ms and steps of each place only for the bar on the cassette
  start: { menu: 24, play: 6, bar: 60, jobs: { office: { ms: 500, steps: 200 }, hotel: { ms: 2100, steps: 2780 }, street: { ms: 450, steps: 425 } } },
  // Image
  renderHeight: 300,      // vertical resolution of the 3D image (lower = faster and chunkier)
  fov: 62,                // camera field of view, degrees (vertical)
  fpsCap: { touch: 30, desktop: 60 }, // frames per second at most: phones (touch) and computers (less = cooler phone, longer battery)
  maxFrameTime: 0.1,      // seconds: the longest game step one frame may take (after a hitch or a return from the background), so nothing jumps

  // Player
  walkSpeed: 1.2,         // metres per second: a careful walk (a normal stroll is 1.4)
  runSpeed: 2.6,          // metres per second when running
  accel: 8,               // how quickly speed changes (higher = snappier, lower = heavier)
  runRamp: 0.45,          // seconds: walk → run (and back) blends over about 2–3× this, never in one jump
  playerRadius: 0.3,      // metres, body size for collisions
  stepUp: 0.6,            // metres: the biggest change of height in one step (stairs, the stage); the maps are designed for 0.6
  eyeHeight: 1.6,         // metres
  eyeSmooth: 0.1,         // seconds: how softly the view follows the feet up and down (stairs, the stage)
  bobHeight: 0.03,        // head bob up/down while walking (metres)
  bobSide: 0.02,          // head bob left/right
  stepLength: 0.7,        // metres per step (speed of the bob)
  pitchLimit: 1.1,        // how far you can look up/down (radians, 1.1 ≈ 63°)

  // Controls
  touchLook: 0.005,       // turn per pixel of right-thumb drag (radians)
  mouseLook: 0.0022,      // turn per pixel of mouse movement
  joyRadius: 55,          // joystick size in screen pixels
  joyRunAt: 1.6,          // drag farther than 1.6 × joystick size = run (the ring turns orange)
  edgeGuard: 20,          // screen pixels at the left and right edge where a touch starts nothing (system "back" swipe)
  joyWalkAt: 1.1,        // ...and back to walking only when the thumb comes back inside 1.1 × joystick size
  joyFollow: 1.15,       // thumb farther than joyRunAt × 1.15 drags the joystick ring along (still running)

  // Light and fog
  flashlight: {
    color: 0xffd6a0,
    intensity: 36,
    distance: 18,         // metres
    angle: 0.5,           // cone half-angle, radians
    penumbra: 0.55,       // soft edge 0..1
    decay: 1.4,
    lag: 9,               // how fast the beam follows the camera (lower = lazier)
  },
  ambient: { color: 0x2a3550, intensity: 2.6 },
  moonlight: 1.0,         // brightness of windows, the exit sign and the screens
  // Light painted on the building at the start (light.js); 0 = none. Changing it costs nothing in speed
  baked: {
    moon: 1.1,            // moonlight in the hall, by the windows, in the attic
    strip: 0.4,           // the moonlit strip on the floor, front door → ballroom gates
    ballroom: 3.2,        // the faint light over the ballroom
    boy: 1,               // moon on the boy with the balloon and on the ring of dancers
    exit: 1.0,            // green light of the emergency exit
    rooms: 1,             // the children's rooms: faint light around the beam of the flashlight
    cellar: 1.4,          // cellar, tunnel, bunker: enough to tell the walls from the ways out
    attic: 1.7,           // attic: moon through the cracks in the roof
    screen: 0.6,          // green light of the computer in the base
    gates: 0.16,          // how much the gilded edges of the gates shine by themselves (seen from the front door)
  },
  fog: { color: 0x07090d, density: 0.07 },

  // The time of the night
  night: {
    start: 21.5,          // 21:30
    speed: 10,            // seconds of the night per real second
    hold: 23.33,          // …but not past 23:20 until the ballroom gates have opened
    end: 26,              // …and never past 2:00
  },

  // VHS picture
  vhs: {
    base: 0.15,           // noise/colour bleed over the whole picture
    nvAmbient: 6,         // debug pictures in night vision: makes the dark this many times brighter
    brightness: 1,        // default brightness (players calibrate it on the start screen)
  },

  // Sound (0..1)
  audio: {
    master: 0.9,
    files: { klamka: 0.8, 'drzwi-skrzyp': 0.45, 'drzwi-huk': 1.5, 'zamkniete-drzwi': 0.8, 'ekran-start': 0.5, zaklocenia: 0.35, zaslony: 0.7, chuchniecie: 0.9, pazury: 1.5, 'cisza-hotelu': 0.09, wiatr: 0.07, 'mokry-krok-1': 0.34, 'mokry-krok-2': 0.34, 'mokry-krok-3': 0.34, 'mokry-krok-4': 0.34, zdmuchniecie: 0.4, skwierczenie: 0.16, 'pazur-1': 0.28, 'pazur-2': 0.42 }, // the recordings (docs/DZWIEKI.md): how loud each one is
    mine: 0.2,            // your own voice (Nowak) while there is no recording
    ambience: 0.5,        // wind and sea
    steps: 0.35,
    creakEvery: [12, 35], // seconds between random building creaks (min, max)
    hush: 0.15,           // in the ballroom: how much of the wind is left
    crystals: 0.03,       // …and how loud the whisper of the chandelier is
    clinkEvery: [5, 16],  // seconds between two crystals touching
    board: 0.5,           // the floorboard behind your back
    hall: { bang: 0.72, blow: 0.9, crack: 0.62, tug: 0.55, spray: 0.4, song: 0.5, voice: 0.55 }, // the front door slams; a shoulder against it; you pull at it; the spray can; the tape recorder; people beside you
    cellar: { life: 0.55, cable: 0.5, pats: 0.09, breath: 0.22, heart: 0.5, wardrobe: 1, scratch: 0.34, lighter: 0.5, blow: 0.5, song: [0.42, 0.62] }, // drips, pipes and rats; the plug of the camera; small wet feet behind you; your own breath; the wardrobe you open; the long scratch; the lighter; the breath that puts it out; the tune behind the gates: from afar, right in front of them
    fear: { paper: 0.6, boards: 0.6, embers: 0.5, curtain: 0.5, gasp: 0.3, touch: 0.14 }, // the newspaper in your hands; somebody pulls at the boards; coal glowing behind the door of the boiler room
    fall: { crack: 1, cry: 0.5, land: 0.75, drag: 0.9, rustle: 1.6, slam: 0.9, face: 0.48, creak: 1.8, line: 0.05 }, // scenes 24–28: the railing, the fall, what is pulled away; the face on camera 4 (not louder than the wardrobe); an empty telephone line
    bunker: { knock: 0.5, push: 1.8, feet: 0.16, paper: 0.6, step: 0.7, blow: 0.62, snap: 0.45 }, // scenes 29–30: knuckles on the back of the wardrobe; the boards; small feet above you; the photograph; one step behind you; the blow (not louder than the wardrobe); the tape
    kids: { cry: 0.3, laugh: 0.26, click: 0.5, lift: 0.7 }, // the girl in room 102; the torches go out; the lift
    ballroom: { metal: 0.8, squeak: 0.13 }, // blows on the steel door of the emergency exit; the rubber of the balloon
    office: { outside: 0.05, lamp: 0.05, screen: 0.12, radio: 0.5, lighter: 0.5, cough: 0.7, door: 0.62, ring: 0.3 }, // the prologue: the street through the window, the hum of the lamp, the radio…
    street: { wind: 0.42, step: 0.5, others: 0.75, hum: 0.05, tv: 0.12, dog: 0.35, train: 0.12, far: 10, sign: 0.2, tapes: 0.16, chain: 0.25, voice: 0.55, half: 0.5 }, // the street: your own steps, theirs, the lamps, a TV behind a wall…; far = from how many metres the dog and the train begin to fade; half = what is left of everything at the window
  },

  // The prologue: the office (office.js). Angles in radians
  office: {
    clock: [18.17, 18.83], // the hour on the cassette and on the computer, from the beginning to the end of the office…
    lasts: 300,           // …reached after so many seconds
    eye: 1.2, fov: 48,    // metres; a narrower view than in the hotel: things on the desk look natural close up
    pitch: -0.27,         // how far down you look at the start
    limits: { left: 0.88, right: -1.1, up: 0.32, down: -0.8 }, // how far you can look around from the chair
    bossPitch: -0.245,    // …and the highest when the boss stands by the desk: the picture ends at his collar
    lookTurn: 0.22,       // how fast a scene turns the view (seconds; about 3× this to arrive)
    wake: 2.6,            // seconds: the picture comes out of the dark
    blinkEvery: [7, 20],  // seconds between two stutters of the fluorescent lamp
    file: 0.5, glass: 1.3194, // seconds: a file comes from the disk; the glass of the monitor is so many times wider than high (index.html and officemaker.js: SCREEN)
    lean: 0.75,           // seconds: how long the head takes to come close to something
    haze: 0.05,           // how smoky the air is
    light: { sky: 0.48, tube: 1.25, lamp: 3.1, crt: 1.3, flame: 0.045, bounce: 0.05 }, hall: 5,
    smoke: 190, burnFast: 3.2, burnSlow: 0.3, // seconds one cigarette lasts; how much faster when nobody smokes it, and slower during the telephone calls
    smoulder: 7,          // seconds: how long a cigarette that has been put out still smokes in the ashtray
    quiet: 1.5,           // seconds without a ✋ after the hands have done something
    dial: { wind: 0.42, tick: 0.07, gap: 0.16 }, // the telephone, seconds: the finger turns the disc, one tick on its way back, the pause before the next number
    smokeLook: 0.16,      // how well the smoke can be seen
    remind: 20,           // seconds of looking elsewhere before the view goes back to what the game waits for (the monitor)
    ringEvery: 4,         // seconds between two rings of the telephone
  },

  // The prologue: the street and the fence (street.js, streetmaker.js, hotelfront.js). "Road" = metres walked from the start (the corner is at 60, the gate at 120)
  street: {
    clock: [20.75, 21.4], // the hour written on the cassette, from the start to the front door
    wake: 2.4, fade: 0.9, // seconds: the picture comes out of the dark; goes into it at the fence and at the front door
    far: 170,             // metres: how far the camera sees at all
    light: { color: 0xff9a45, lamp: 1.5, candles: 0.5, cone: 0.05, sky: 1.6, moon: 1.05 }, // the sodium lamps (colour, strength on the ground, how well the cone in the air is seen), candles, the light of the night
    sign: { color: '#ffb054', light: 13, haze: 0.16, buzz: 0.9, wait: 9, lit: 1.05 }, // the one letter that lights up once: colour, its light on the roof, the glow in the air; seconds: the buzz before it, how long it waits for your eyes, how long it is lit
    sky: { color: '#8d9ab8', light: 0.5, of: [31.5, 13, 34], far: 120, size: [210, 105] }, // the pale light of the night behind the hotel: colour, strength, what it stays behind (x, y, z), how far away, how wide and high (m)
    night: [0.05, 0.42],  // how much of the night's light lies on the hotel: from far away (a black shape) … at the gate
    fog: { from: [0x241f24, 0.017], to: [0x252d3a, 0.0125], between: [50, 80] }, // colour and density among the flats and behind the corner; on which metres one goes over into the other
    reveal: { sky: [62, 72], hall: [64, 74], shape: [68, 80], front: [102, 117] }, // out of the fog, from … to which metre of the road: a paler sky, the black burnt hall, the black shape of the hotel, the plaster of its front
    snow: { flakes: 1100, box: 24, fall: 0.75, wind: 0.35, size: 0.035, dark: 0.3 }, // falling snow: how many flakes, how wide the space around you (m), speeds (m/s), size (m), how well one is seen away from the lamps
    aim: 5, stray: 98,  // at the gate: how strong the torches light the place they talk about; who goes back behind this metre is called
    window: { hold: 41, at: 48, curtain: 1.5, draw: 1.4, out: 1.6, quiet: 6.5 }, // the watcher: from which metre on nobody begins a new talk, from which he moves; seconds until the curtain moves, how long it is drawn, when the light goes out, how long nobody says anything
    crew: { ahead: [2.6, 3.7, 1.5], side: [-1.55, 1.45, 2.6], apart: 0.85, room: 1.15, walk: 1.35, brisk: 1.6, jog: 2.1, run: 3.3, turn: 6, wait: 5, glance: [4, 9], // where each of the three walks (metres ahead of you, to your left), how far from each other and from you, how fast (walking, catching up, running), how far you may go back before they come after you, seconds between two looks around
      pace: 1.7, behind: 6, gain: 1.5, brake: 1.1, start: [0.35, 0.6, 0.48], // they run only when you go faster than pace or somebody is so many metres behind; how fast they gather speed and slow down; how far each lets you go before they start
      gate: [[103, 113], [100, 111], [105, 114]] }, // from … to which metre each moves over to their place at the gate
    lighter: { reach: 0.95, far: 0.52, low: 0.24, light: 2.6, drag: [4, 7], out: [44, 54, 97] }, // the lighter: metres between the two of you, from your eyes to where it changes hands (forward, down), how strong the flame, seconds between two drags, on which metre the cigarette goes into the snow
    fence: { pace: 1.17, look: [0.6, 0.45], climb: 1.1, cuts: 6, cut: 0.55, dim: 0.42, torch: 1.1 }, // the three ways in: how many times faster than usual you walk inside the fence (1.17 = a normal stroll), how far you may look round while a scene moves you (radians: sideways, up and down), how fast the crew climbs (1 = 5.6 s), how many wires are cut, seconds for each, how dark your own hands are in your own torch, how strong the torch of whoever holds the light
    // the front door: how close it begins (m); seconds: until the hand is on the knob, how long the leaf resists, until the swing is done
    door: { near: 2.6, grab: 0.45, stuck: 0.45, open: 1.5 },
  },

  gateKnob: { every: 5, turn: 0.9 }, // gates_look "knob": seconds between turns of the knob, how far it turns (radians)
  doors: { gates: 0.9, gatesSlow: 0.28, speed: 1.5, slam: 14, creep: 0.6, jerk: 13, push: 1.7 }, // how fast doors swing (radians a second): ballroom gates, the same by themselves (scene 13, flag gates: 1), balcony and wardrobe, front door, room 101 by itself, the wardrobe jerked open; push = how close (m) you push a door ajar open

  // Scares (FABULA.md ch. 5)
  scares: {
    idleChat: 150,        // seconds of quiet before someone in the crew talks about their life
  },

  save: { every: 60, nearBell: 3 }, // autosave at the reception: at most every 60 s, within 3 m of the bell
  autosaveEvery: 30,      // seconds of play between autosaves anywhere (also saved when the page is hidden or closed)

  // Tasks of Act I: go up to a thing and look at it (how close: sights.js)
  sights: {
    seconds: 1,           // seconds it has to stay in the middle of the view
    angle: 20,            // degrees: how far from the middle it may be
  },
  // Tasks and guidance (objectives.js)
  hintAfter: 120,         // seconds without progress (a new task or getting closer) before "?" shows up
  guide: {
    near: 2.5,            // metres: no arrow this close to the target
    inView: 0.85,         // the target counts as in view inside this share of half the screen width (no arrow)
    onWay: 0.6,           // the same for a corner on the way: less, or you would walk into the wall beside it
    progress: 2,          // metres closer to the target that count as progress (the "?" clock starts again)
    wayEvery: 0.5,        // seconds between looking up the way to the target (which stairs, how far)
    shorter: 3,           // metres a new way must be shorter before the arrow leaves the one you are on
    hold: 28,             // degrees: the arrow stays on its side of the screen until the other side is nearer by more than that
    smooth: 0.12,         // seconds: how slowly the arrow turns
    nearEvery: 0.1,       // seconds between two looks at where on that way you are
    corner: 0.5,          // metres before a corner at which it already points round it
    stairs: 1.2,          // …and before the end of a flight of stairs
    late: 0.35,           // seconds the way must be out of view before the arrow comes: on a corner it often is only for a blink
    hintShow: 6,          // seconds the hint stays on screen
    top: 90, bottom: 130, // screen pixels the arrow keeps from the top (task, buttons) and bottom (subtitles, radio)
  },
  // The monitor in the base (monitor.js; the cameras: content/cameras.js)
  monitor: {
    width: 208, height: 156, // pixels of one camera picture
    every: 1,             // seconds between two pictures of the same camera on the screen in the room (you stand)
    full: 0.033,          // …while you sit in front of it: the enlarged camera (the room is not drawn meanwhile)
    smooth: 0.085,        // …in the view of all four: every one with somebody in the picture (0.1 = ten pictures a second)
    idle: 2,              // …and an empty one
    fog: 0.04,            // the cameras see farther than you (T.fog.density)
    sign: 3,              // how brightly the painted sign shows on a camera
    near: 0.2,            // somebody right in front of the lens: how much of its infrared lamp is left, so that you see a face and not a white patch
    people: 0.09,         // how much people stand out in it
    fade: 0.62,           // an old camera: how much of its colour is gone (0 = none, 1 = black and white)
    lamp: { distance: 30, angle: 1, penumbra: 1, decay: 1 }, // the infrared lamp of a camera (how strong: cameras.js)
    wind: 6,              // ◀ / ▶ held: seconds of the tape per second, faster the longer you hold
    step: 2,              // seconds a single tap moves it
    back: 60,             // how many seconds back the tape goes (farther when something was recorded earlier)
    lead: 3,              // rewinding stops this many seconds before a recorded event
    tube: 1,              // how much of an old picture tube: bulging glass, lines, a rolling bar, a camera that slips for a moment (0 = a flat clean picture)
  },
  // Whoever hangs camera 3, and the door that slams behind them (k3.js)
  k3: {
    hang: 2.9,            // seconds at the glass before they walk off
    pace: [1.15, 1.45],   // m/s: about the corridor; past the open door
    past: 6,              // metres: from here on they are past the door (it is at 4.5)
    wave: 1.8,            // seconds they wave, if you ask for it
    noise: 1.1, after: 0.35, snow: 0.35, // seconds: all pictures a little noisy before the slam; from the slam to the snow, how long hardly anything is seen through it
    blow: 0.3,            // seconds from the start of the sound to the blow in it
    hop: 0.28,            // …they jump
    jolt: 0.05,           // how far the frame of the camera is thrown (radians)
  },
  // The dolls (dolls.js; who, where and how: content/dolls.js; what they do while nobody looks: haunt.js)
  dolls: {
    eyes: { margin: 9, near: 1.2 }, // what counts as seen (eyes.js): this many degrees off the edge of the picture too, and everything this close (m)
    unseen: 1,            // seconds that nobody (you, a camera) may have seen a doll before it changes
    headFirst: [40, 80],  // seconds in the ballroom before the first head turns towards you…
    headEvery: [70, 140], // …and between one that has turned back and the next
    headStays: [25, 60],  // how long it looks at you (it turns back unseen too)
    headNear: [2, 9],     // only dolls this far from you (m)
    headMost: 1.25,       // the most a head may turn off its body (radians)
    headLeast: 0.45,      // a smaller change would not be noticed
    headNever: ['angel', 'pirate'], // one counts with the face to the wall, one lies on the table
    passed: 4,            // the boy lets go of the balloon once you have been behind him, at most this far (m)
    sway: 0.07,           // how much its thread sways then (radians)
    noise: 2.5,           // seconds of noise on a camera that would see a doll come or go
    boardFirst: [60, 120], // seconds in the ballroom before a floorboard creaks behind you…
    boardEvery: [180, 320], // …and between two creaks
    boardFar: [2.5, 4.5], // how far behind you (m)
    boardLasts: 3.2,      // seconds, unless you turn round
    shine: 1.6,             // how strongly buttons and foil catch the light from afar (0 = not at all)
    glint: 0.6,           // and the most they may shine close to it
    shineColor: 0xffe2b8,
    gloss: 26,            // higher = a smaller, sharper glint
    pale: 2.2,            // the cloth of the one that leaves the ballroom is this much lighter: on a camera it is only a few pixels
    onK1: [1.8, 7, 1.3, 1.5, 0.3, 0.3], // the one in the hall on camera 1: how much bigger, how strong the light on her is, where it comes from (east of her, height, south), how much is left of the light around her
    onTape: 1.3,          // and on a recording this much bigger, or it could not be told from the noise
    far: 4,               // from this many metres on the buttons are drawn larger than they are, or they would be lost
    farMost: 2.5,         // …by at most this much (added to 1)
    hallSoot: [1.3, 0.85], // the soot under the one in the hall: how wide (1 = as in the ballroom), how black (0–1)
    balloonGlow: 0.6,     // how well the balloon can be seen in the dark (0 = not at all)
    soften: 2.2,          // how much the cloth holds back close to the flashlight (0 = burns out to white)
  },
  // Things nobody explains, each once in a night (omens.js). run: 0 = nobody runs past; song: seconds of singing from all the walkie-talkies, 0 = never
  omens: {
    run: 1, wait: 4, pace: 0.19, loud: 0.5, // wait = seconds of quiet before the feet on the way to the cellar; pace = seconds between two steps; how loud
    shadow: 0.7, dark: 0.96,                   // the shadow over the gallery: seconds from window to window (all four: twice as long), how dark
    song: 6, volume: 0.8, after: 4,            // after = seconds of silence before the night goes on
  },
  walkie: { model: 1 },     // the walkie-talkie in your hand: 1 = a worn one from the nineties, 0 = the simple drawing from before v0.20
  gates: { fire: 1 },       // what the fire left on the ballroom gates: 0 = nothing (as before v0.20) … 1 = charred edges, soot, gold that ran down, more small hands inside
  // The face of whoever speaks over the walkie-talkie (faces.js): pictures a second, from how much fear (0–1) they look afraid and scream, seconds of snow after somebody has vanished
  faces: { fps: 9, fear: 0.35, scream: 0.6, snow: 1.6 },
  model: { triangles: 12000, texture: 1024 }, // a real model (.glb, docs/MODELE.md): above this the log warns that it is heavy for a phone
  // The crew (crew.js): how they walk. What they look like: content/people.js
  crew: {
    // how afraid their bodies are (0–1: hunched, shivering, looking round), from the last of these flags that has happened
    fear: [['window_boarded', 0.25], ['gates', 0.4], ['first_half', 0.65], ['cry', 0.75], ['gone_piwnica', 0.9], ['gone_pietro', 1]],
    walk: 1.1,            // m/s
    run: 2.2,             // m/s when following and the player is far ahead
    catchUp: 6,           // metres from the player before they hurry
    followNear: 2.5,      // following: stop this close to the player…
    followFar: 3.5,       // …and set off again when farther than this
    behind: 1.4,          // two of them follow: the second one this much further back…
    apart: 0.75,          // …and never closer to anybody than this
    repath: 1,            // seconds between new routes while following
    give: { room: 1.05, ahead: 0.85, wide: 0.7, rest: 1.2 }, // letting you pass: nobody stands this close to you (m); how many seconds before you reach them they step aside; how far beside your way (m) still counts as in it; how long they then wait (s)
    glare: 2.6,           // how much strong light on people is held back (0 = not at all: a torch from a metre burns a face out)
    beam: 3,              // length of the flashlight beam (m)
    // power = how strongly their torches light the walls, angle = how wide (radians), spill = how much of it lights whoever stands beside, rest = where they point when there is nothing to look at (radians, down),
    // notice = this close (m) they look at you, room = and this close they step aside, hear = this close they simply talk to you, without the radio
    torch: { power: 5, angle: 0.42, spill: 0.12, rest: -0.35, notice: 9, room: 0.75, hear: 6, call: 14, glance: [3, 7] },
  },
  // Scenes (docs/ETAP-SCENY.md); how long a line stays: T.radio (every line goes through the radio's queue)
  scenes: {
    answer: { before: 0.3, least: 0.8, after: 0.5 }, // the answer you pick: seconds until you say it, how long it lasts at least (you have just read it: shorter than other lines), silence before anybody reacts
    lookMax: 1.5,         // seconds at most that a scene may turn your view ("look at"), then control comes back
    lookTurn: 0.12,       // how fast the view turns there (seconds; about 3× this to arrive)
    handDistance: 2.2,    // metres: the ✋ button shows this close to its spot (and only when you face it)
  },
  radio: {
    minLength: 2.5,       // seconds every message stays on screen at least…
    perChar: 0.065,       // …plus this per character (when there is no voice recording)
    quick: [0.75, 0.042],  // the same for a short word thrown in on the go (scenes: quick)
    signalEvery: 6,       // a message waits on the belt: crackle + beep again every this many seconds
    patience: 20,         // s: a message of a scene that nobody picks up speaks by itself (a scene must not hold the game up)
    lowerAfter: 3,        // seconds after the last line before the radio goes back on the belt
    nobody: 2.6,          // seconds of noise when you call and nobody is left to answer
    putAway: 15,          // …or this long when it waits for the player (listen / answer) and nothing happens
  },

  // The first fright: the cellar and the tune behind the gates (cellar.js; docs/AKT-1.md ch. 5–7). Seconds and metres; how loud: audio.cellar.
  // How long it is calm before K4 snows: "delay" of the scene k4_snow in content/scenes.js
  cellar: {
    bulb: { power: 2.6, fade: 2.6 }, // the bulb over the stairs: its light, how slowly it dies when you have passed it
    life: [3, 9],         // between two drips, knocks in the pipes, rats
    unseen: 1,            // you must not have looked at the floor for this long before the wet prints are there
    hush: 3.6,            // this close to the wardrobe everything goes quiet and you hear your own breath
    back: 1.05,           // how far from the wardrobe you stand when you pull at it
    silence: 4,         // nothing at all after it has flown open
    // the prints come one by one while you look, seconds from the first wet slap: at `look` the view turns to it (turn = how long), at `second` the next one; then the gaps, from … down to, each `quicker` than the one before;
    // still = nothing after the last one, crack = the wardrobe creaks and comes ajar; close, low = how close and how low the picture goes to the first one (m); follow = how fast your light runs after them (small = it can hardly keep up); loud = the last step against the first
    found: { look: 0.7, turn: 0.95, second: 3.1, gaps: [1.2, 0.35], quicker: 0.76, still: 1.5, crack: 0.9, close: 0.5, low: 0.6, follow: 3.4, loud: 2 }, ajar: 0.035, plug: [1.72, 34.02], // ajar = how far one leaf comes open (radians: 3 cm); plug = where you stand at the cable: the first print is right behind you
    turnBack: 4,          // whoever comes this close to the way out (m) without having seen the prints is turned round to them once
    eyes: 0.6,            // how much more you see in the dark down there than elsewhere (0 = the same)
    dark: 0.72,           // how much of the last bit of light goes when you lower the flashlight
    flame: 4.2,           // the light of the lighter
    // the cigarette, seconds from its beginning: light = the flame; touch = it is at the end of the cigarette; drag = he draws, the ember glows; exhale; blow = somebody blows (lying: so long the flame lies flat before it is gone);
    // turn = [when, seconds] your head goes round to where it came from; spark = the wheel once more, for a split second: a clean wall; claws = the nails: short, longer, the long one round your back (rate = its speed, lasts = its length);
    // pinch = the ember is put out; still = not a sound after the long one; then the light comes up, close = the view goes to the wall, stay = nothing moves; toss = seconds to take the cigarette out and throw it away.
    // near, out = the lighter by the cigarette, held out to the wall (metres from the eye: right, up, back); shake = how much the hand trembles; flash = how bright the spark is, against the flame; black = how dark it is once the ember is out (1 = black);
    // stand = where you stop, wall, up = where on the wall you look (z, metres above the floor); back = where you are after turning round, look = in front of the marks, side = the middle of what you see there
    smoke: { light: 1.5, touch: [1.9, 2.5], drag: [2.5, 3.7], exhale: 4.1, blow: 5.8, lying: 0.5, turn: [6.4, 1.1], spark: 7.7, claws: [9.4, 10.9, 13.4], pinch: 12.6, rate: 0.9, lasts: 2.7, still: 1.2, close: 1.1, stay: 2, toss: 1.5, near: [-0.02, -0.2, -0.27], out: [-0.075, -0.185, -0.36], shake: 0.0016, flash: 1.5, black: 0.95, stand: [12.7, 33.7], wall: 34.45, up: 1.35, back: [12.1, 32.3], look: [12.72, 31.35], side: 0.35 },
    ember: 0.5,           // the light of the glowing end of the cigarette
    // the hand in front of your eyes (metres from the eye: right, up, back) and how it is turned (radians)
    open: { angle: 0.6, from: [0.3, -0.42, -0.3], to: [0.115, -0.15, -0.52], turn: [-0.95, 0.1, 0.32] },
    panic: 15,            // seconds of quick breath and heartbeat after the flame has gone, slower and slower
    // the tune: loudest this close to the gates; it goes away when you have tried them, or so long after you have left the hall, or at the latest then; pace = how many times slower than on the tape recorder;
    // hush = quiet afterwards
    // …it walks: at `walk` m/s for `leaves` seconds, swaying from side to side [metres, how fast]; fade = how quickly it gets quieter with the distance (1.3 = like everything else). Your first pull at the gates breaks it off:
    // `gap` seconds of nothing, then it goes on from so many metres further in (from)
    song: { near: 3, away: 6, most: 75, pace: 1.3, leaves: 15, walk: 1.3, sway: [3.2, 0.85], fade: 3, gap: 1, from: 5, hush: 6 },
    // your hand at the gates (metres): knob = to the right of their middle, stand = how far away you stop, from, to = the hand in front of your eyes
    gates: { knob: 0.14, stand: 1.6, from: [0.3, -0.42, -0.3], to: [0.075, -0.12, -0.62] },
  },
  // The walls (stains.js). damp: 0…1, how much of the hotel is dry; apart = metres between two of the same shape; soot = how far from the gates it lies on the walls;
  // worn, pale = how often there is a greasy patch by a door, a paler place where a picture hung. keep = [floor, x, z, radius]: walls left clean (signs, scratches, cameras).
  // odd: the two or three places that look like somebody for a moment. n = the way the wall faces
  stains: {
    damp: 0.46, often: 0.1, apart: 6, soot: 15, worn: 0.45, pale: 0.16,
    keep: [[0, 14, 30.8, 1.7], [0, 14, 34.4, 0.9], [0, 1.2, 35, 1.2], [1, 22, 34.95, 1.6], [2, 8, 32, 0.9], [2, 6.4, 34, 0.9], [2, 12.7, 34, 0.9], [2, 2.6, 34, 0.9], [2, 2.4, 32, 0.8], [2, 3.5, 24, 1], [2, 18.5, 36, 1], [2, 22, 35, 1], [2, 24.6, 37, 1], [3, 58, 35.1, 1.2], [3, 54.2, 33, 1.2], [3, 54.6, 41, 1.2]],
    odd: [{ name: 'figure', f: 2, x: 13, z: 32, n: [0, 1], y: 0.98, size: [1, 1.95] }, { name: 'figure', f: 0, x: 18, z: 35, n: [0, -1], y: 0.9, size: [0.85, 1.7] }, { name: 'face', f: 2, x: 40, z: 34, n: [-1, 0], y: 1.75, size: [1, 1.05] }],
  },
  // Now everybody is afraid: the newspaper, the window, the embers, the gates (fear.js; docs/AKT-1.md ch. 8–9). Seconds and metres; how loud: audio.fear
  fear: {
    unseen: 1,            // so long nobody may have looked at a thing before it changes
    known: 3.5,           // …and so long you have seen the newspaper (on K2, or from closer than notice) before it is spoken of
    notice: 7,
    page: [-0.004, -0.345, 0.02], // the newspaper in front of your eyes: how high, how far (minus = away), how it leans
    turn: [0.5, 0.28],    // how far you can look past it, to the sides and up or down (radians)
    shock: 3.2,           // so long nobody can say a word when they see what is behind the curtains
    hand: { // the hand on the front door (print.js): metres and seconds
      walk: 1.7, near: 2.1, wait: 25, turn: 1.3, stay: 2.6, // from so close the view leans to it; so long until it is spoken of when you do not come; how long the view takes, how long it stays
      eye: { see: [31.3, 1.46, 39.86], try: [31.18, 1.5, 40.33], fits: [31.24, 1.47, 40.53], turn: [31.1, 1.47, 40.0] }, // where your eyes are meanwhile (the door is at z = 40.95)
      gap: 0.02, reach: 1.9, over: 1.7,       // your own hand stops so far from it; how long it takes, how long it stays there
      slow: 2.6, last: 1.3, still: 3,         // theirs: up to it, the last three centimetres, and then nothing moves
      drop: 55, run: 0.24,                    // the last drop: so long, so far
    },
    quiet: 40,            // no sound at all while you read it (at most so long)
    run: 3,               // m/s: somebody runs to the delivery door and back
    glow: 2.4,            // the light under the door of the boiler room
    cold: 6,              // nothing at all after you have opened it
    base: 3.4,            // this close to the door of the base the gates may open behind your back
  },
  // The ballroom and the balloon (ballroom.js; docs/SCENY.md 14–16)
  // Scenes 24–28 (docs/AKT-2.md, fall.js). Seconds and metres
  // Scenes 29–30 (docs/AKT-2.md, bunker.js)
  bunker: {
    quiet: 4,             // seconds of nothing after you have knocked, before it knocks back
    ajar: 0.1, open: 1.45, // the back of the wardrobe: a finger's width; pushed open (radians)
    song: [0.12, 0.62], muffle: [0.86, 0.5], // the tune above your head: how loud, how muffled, at the wardrobe … in the bunker
    from: 0.22,           // how far into the tunnel (0–1) the small feet begin
    late: 0.35,           // …and how long after you they stand still
    candle: 7,           // the light of the one candle on the table
    photo: [-0.015, -0.27, -0.06], // the photograph in front of your eyes: how high, how far (minus = away), how it leans
    hush: 6,              // seconds without any sound when you lift it
    soon: 20, names: 5, last: 45, // the blow: at the earliest so long after the photograph, when you have read the cards for so long; at the latest
    turn: 1.1,            // from the step behind you to the blow, unless you turn round sooner
  },
  fall: {
    print: [6, 0.2, 0.5],  // the hand on the wall of the landing: from how near, how straight at it (radians), how long you look until Nowak says it
    close: 4.2,           // how near the railing you have to be before they ask whether they can be seen
    laugh: 2.2, steps: 5, again: 11, stare: 18, // a child laughs behind you, small feet, again and closer; whoever still stares gets a second without light
    turned: 0.3, margin: 0.12, // seconds you have looked away; how far off the edge of the picture that is (radians)
    dark: 1,              // …that second
    hush: 5,              // …of silence after the fall
    words: 1.5,           // seconds you still hear them, however fast you run
    tug: 0.72,            // seconds from one pull to the next
    tugs: 8,              // on their way to the cellar
    torch: 4,             // the light of the torch on the landing
    giggle: 0.5,          // how loud they laugh in the walkie-talkie
    empty: 5.6, stays: 7, // camera 4: nothing for so long, then her face
    gloom: [0.35, 0.06],  // …and how dark the cellar is then: the room, the lamp of the camera
    face: 0.41,           // how far from the lens it is
    ring: 4.4,            // from one ring of the telephone to the next
    notes: 0.5,           // the two notes in the receiver
    met: 1,               // how long you must have looked at her before she may be gone
  },
  // Scenes 17–23 (docs/AKT-2.md, kids.js)
  kids: {
    unseen: 0.6,          // seconds nobody has looked before a sign, a doll or a print may be there
    known: 0.5,           // seconds you must have had a new sign (or the prints) in view before anybody speaks of it
    far: 13,              // …from at most this far, metres
    dark: 3,              // seconds all torches are out in room 102
    looked: [0.7, 14],    // the empty corridor: seconds of looking down it, or so many seconds after they said it
    trail: [4.5, 1.1],    // the crying that follows you: metres behind you; as soon as you look back within so many radians it stops
    quiet: 1.4,           // …and seconds until it dares to go on
    lift: [1.5, 0.96],    // the doors of the lift: seconds to open or shut; how far each leaf goes (metres)
    light: 1.5,           // the light that falls out of it
  },
  ballroom: {
    eyes: 2.6,            // inside your eyes get used to the dark: this much more light of the night…
    adapt: 3,             // …after so many seconds
    hold: 14,             // at the door, before the squeak: at most this long without walking (s)
    slow: 0.72,           // how fast you walk among the dolls (1 = as anywhere), until the balloon
    soft: 0.5,            // …and how loud your steps are
    torch: 7,             // a doll this close (m) in the middle of your torch counts as found…
    lit: 0.8,             // …after so many seconds; or after `dark` seconds in the room anyway
    dark: 10,
    seen: 0.7,            // so long you have to look at the free balloon
    turn: 9,              // seconds after the squeak: somebody else turns round first…
    giveUp: 18,           // …and the scene goes on without you
    hurry: 0.12,          // on the way out they walk so much faster every second (m/s)
    turns: 'princess',    // whose head has turned to the gates when you leave
  },
  // The hall at the beginning of Act I (hall.js; docs/AKT-1.md ch. 1–4)
  bag: { swing: 0.07, take: 0.5, pass: 0.5, late: 14 }, // the bag with the cameras: how far it swings with the steps (radians); seconds to bend down for it, to hand it over; after how many seconds inside the fence its owner has it in any case
  hall: {
    pace: 1.5,            // m/s: how fast the crew walks about while you are together
    hurry: [5, 0.6, 3],   // you run ahead to the counter: how fast the one with the bag runs after you (m/s), how much of the usual time putting it down takes; and how fast they walk there otherwise
    enter: [0.3, 0.75],   // seconds: when the first of the crew comes in after you, and each next one
    doorLight: 2.2,       // the night coming in through the open front door (it goes out when the door slams)
    shake: 1,             // how much the picture shakes at the bang and at the blows (0 = not at all)
    hit: 0.02,            // how far the leaves of the door give way under a shoulder (radians)
    crack: [0.2, 2.4],   // the third blow: how far one leaf stands open for a moment (radians), and for how many seconds everybody holds their breath
    dust: 70,             // specks of dust shaken off the door by one blow
    paint: 7.5,           // seconds the sign takes to spray
    sign: { x: 22.03, y: 1.82, z: 34.95, size: 2.3 }, // where on the west wall (its middle, metres on the map) and how big
    window: { snow: 1, night: 0.6 }, // the hall window: how thick the snow, how bright the pale light of the night on it
  },
};
