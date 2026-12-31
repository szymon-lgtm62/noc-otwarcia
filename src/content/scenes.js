import { FLOORS, GROUND } from '../legend.js';
import { AJAR } from './cameras.js';

// Scenes as data (full format: docs/ETAP-SCENY.md). Texts live in pl.js under PL.scenes.<scene id>.<key>.
//
// CHEAT SHEET (one step = one line in "steps", done in order):
//   { say: 'pietro', line: 'q' }            a line: who speaks: a role (baza, pietro, piwnica = whoever has it tonight), a person (tomek = only he
//                                           would say it: when he is not there the line is left out), ty; in the office: nowak, boss, wife, radio, ewa…
//                                           and the text key in pl.js; add radio: true for 📻 (over the radio:
//                                           the walkie-talkie signals, the player picks it up and listens; whoever stands beside you says it without one);
//                                           important: true = the radio speaks by itself, no picking up;
//                                           go: true = the scene goes on at once, it does not wait until this has been said
//   { wait: 2 }                             a pause in seconds
//   { sound: 'creak' }                      a sound (SOUNDS in scenes.js)
//   { look: 'bell', seconds: 1.2 }          the view turns to a spot for a moment (max 1.5 s)
//   { hand: 'bell', label: 'key' }          waits for the player to tap ✋ next to the spot; took: 'flag' = set when it really was taken (auto: it also goes on without you)
//   { choose: [ { text: 'key', set: { flag: value }, next: 'scene id' }, … ] }   2–3 answers;
//                                           instead of next: then: [steps] = a short reply, then the scene goes on.
//                                           Nowak says the answer out loud first; silent: true = something you do, not words;
//                                           unsaid: [9, [steps]] = nobody answered in 9 seconds: these steps instead
//   { task: 'id', at: 'spot' }              a task at the top of the screen with the arrow to a spot (text in
//                                           PL.tasks.id)
//   { done: 'id' }                          the task is done (usually the first step of the scene at the target); quiet: true = no tick, no beep
//   { walk: 'pietro', to: 'bar' }           someone from the crew walks to a spot (from: 'spot' = appears there first);
//                                           wait: true = the scene goes on when they arrive
//   { follow: 'pietro' } / { stay: 'pietro' }   walks after the player (2–3 m behind) / stays where they are
//   { wave: 'pietro', at: 'k3_cam', seconds: 12 }   turns to a spot and waves
//   { clip: 'kids_door' }                   puts a recording on the tape of the monitor, from this moment (CLIPS in cameras.js)
//   { lens: 'k1' }                         whoever puts this camera up is right in front of its lens, until the player has tapped the picture (LENS in cameras.js)
//   { cams: 'k3' }                          the monitor shows this camera enlarged ('all' = the four of them)
//   { gathered: 5 }                         waits until the crew stands where the last stage sent it, at most 5 seconds (the entrance hall, the gate; on the street also until the lighter has done its work)
//   { until: { flag: value } }              waits until the flags are so, e.g. { until: { sitting: true } } (give a task first!);
//                                           urge: [8, 'line', 'baza'] = after so many seconds this role says something
//   { set: { flag: value } }                set a flag
//   { say: ['magda', 'tomek'], line: 'q' }  the first of these people who is here and is not the one who spoke before; 'same' = that one again
//   { choose: [ { who: 'ewa', set: … }, … ] }   an answer that is a person: her name, only when she is here (Nowak says the text call_ewa)
//   repeat: true (on the scene itself)       = it may be started again and again (the front door)
//   { walk: …, pace: 1.5 }                  faster than usual (m/s);  { wave: …, both: true } with both arms
// In the entrance hall at the beginning (hall.js):
//   { stage: { crew: 'desk', eyes: 'bag' } } where they stand (PLACES in hall.js) and what their torches rest on (a spot, or 'around')
//   { act: 'slam' }                         slam, tug, ram, shove, take_tape, play, stop, take_can, put_back, go_paint, divide, dismiss (ACTS in hall.js)
// In the cellar and with the tune behind the gates (cellar.js):
//   { act: 'plug' }                         plug, found, gasp, reach, jerk, smoke, song, try_gates (ACTS in cellar.js). What stays is a flag: prints, wardrobe: 0.6 (open and empty), marks, smoked, gates_tried, song_cut
//   { hand: 'G', label: 'open', unless: 'song_cut' }   …and when this flag is set meanwhile, the scene goes on without the hand
// When everybody is afraid (fear.js):
//   { act: 'pick_up' }                      pick_up, put_down, pull, delivery, hush, marks, boiler (ACTS in fear.js), release (hall.js: nobody keeps them together any more).
//                                           What stays is a flag: window_boarded, boiler: false (shut) / true (open), embers, fire_out, gates
// Only in the office of the prologue (office.js); there "look" and ✋ know these spots: door, boss, radio, phone, monitor, window, note
//   { stage: { boss: true, note: 'down' } } how things have to be from here on (black, boss, note: 'up' | 'down' | 'gone', butts: how many cigarettes have been put out, page,
//                                           radio: 'off' | 'music' | 'low' | 'news'). First step of every office scene: a loaded cassette starts there
//   { act: 'ring' }                         something happens (ACTS in office.js: lighter, exhale, approach, cough, enter, turn_up, leave, note_falls…)
//   { hand: 'phone', label: 'key', within: 30, late: 'scene id' }   …and when nobody takes it in 30 s, another scene comes
//   { say: …, whisper: true }               breath instead of a voice
//   { say: 'wife', line: 'q', voice: 'phone' }   where it is heard from: 'set' (the radio on the desk), 'phone', 'wall' (left out: in the room)
//   { computer: true }                    the list of the staff on the computer (computer.js); see office_list
// The office ends (and the street begins) when no scene comes after the last one.
// Only on the street of the prologue (street.js); how to change its dialogues: docs/STATUS.md
//   trigger: { road: 9, until: 60 }         starts at a place on the road, metres from the start (the corner is at 60, the gate at 120); until (may be left
//                                           out): whoever runs past this metre before it has begun does not hear it any more. One after another, in this order
//   { say: ['magda', 'tomek'], line: 'q' }  the first of these people who is here and is not the one who spoke before (each may have their own words in pl.js);
//                                           say: 'same' = the one who spoke before goes on; nowak = you
//                                           along: true = only those who walk with you (not the base); again: true = may be the one who has just spoken
//   { choose: […], drop: ['flag', 1] }     as soon as this flag is set, the choice makes itself: option 1
//   { first: { hurt: ['magda', 'ewa'] } }   sets a flag to the first of these people who is here
//   { stage: { gather, torches, light, where: 'road' | 'side' | 'grounds', entry } }, { act: 'climb' }   ACTS in street.js
//   if: { flag: value }                     added to any step: do it only when the flag has this value
// Doors follow flags of the same name: { set: { gates: true } } opens the ballroom gates (also: balcony, wardrobe, front, room101);
// a number = slowly, by itself: gates: 1 wide open, room101: 0.6 wide open on K3, 0.12 ajar.
// The monitor follows flags too: computer, monitor_on: true; k1 … k4: 'live', 'snow', 'dead'; k2_attic: true. It sets: sitting,
// sees_k1 … sees_k4 (the player sees this camera now), seen_<clip> (watched to the end). saw_<id> = a sight of Act I was seen.
// Triggers (all given parts must be true): enter: 'room' (name under the map), near: 'spot' + distance (m, same floor), flag: { … }, after: 'scene id',
// hand: 'spot' + label (the scene starts from ✋), delay: seconds after the flags are set, unseen: 'spot' (only while the
// player cannot see that spot: use it when someone appears there with walk … from). sets: { … } = flags set when the scene ends. place = a label only.
// Check after editing: npm run check (says which text, name, spot or scene is missing).

// Radio messages (walkie-talkie, GDD 6.3): id → who speaks (a role: baza, piwnica, pietro; or a person, for something of their own), in order.
// Texts in pl.js under PL.radio.<id>.<key>. The game plays one with radio.say('<id>') (events.js) once.
//   important: true            the radio speaks by itself (no signal, no picking up)
//   replies: [ … ]             2–3 answers under "🎙 Odpowiedz": text = key in PL.radio.<id>, set = flags (same flags
//                              as scenes), then = what the other side says back, like lines
export const RADIO = {
  bell: {
    lines: [['piwnica', 'bell']],
    replies: [
      { text: 'me', set: { bell_lie: true }, then: [['piwnica', 'calm']] },
      { text: 'not_me', set: { bell_lie: false }, then: [['piwnica', 'rat']] },
    ],
  },
  // their own lives: only that person says it, whatever their role (cast.js)
  idle1: { lines: [['magda', 'sober']] },
  idle2: { lines: [['ewa', 'daylight']] },
  idle3: { lines: [['tomek', 'mum']] },
  idle4: { lines: [['zbyszek', 'retire']] },
};

// Spots (update them if the map changes): named points on the maps (metres, like the debug map: x = column, z = row, +0.5 = middle of the tile).
// Scenes use them for sounds (at), "look at" (look), ✋ (hand) and "near" triggers.
// f = floor: 0 cellar, 1 ground (when left out), 2 floor 1, 3 floor 2, 4 attic; y = height above that floor (1.2 when left out).
export const SPOTS = {
  G: { x: 31.5, z: 20.5, y: 1.6 },       // the ballroom gates, seen from the hall
  bell: { x: 38.5, z: 35.5, y: 1.0 },    // reception desk: the bell and the guestbook
  door: { x: 31.5, z: 41, y: 1.15 },     // the front door, from inside
  print: { x: 31.12, z: 40.95, y: 1.4 }, // …and the hand on it (print.js)
  window: { x: 25, z: 36.95, y: 1.9 },   // the window of the hall beside it
  bag: { x: 38.5, z: 36.4, y: 1.07 },   // the bag on the counter of the reception
  recorder: { x: 38.48, z: 35.85, y: 1.1 }, // …and the tape recorder next to it
  sign: { x: 22.1, z: 34.95, y: 1.7 },    // where the sign is painted: the west wall (exactly: T.hall.sign)
  gather: { x: 31.5, z: 32.5 },          // the middle of the hall, where the work is divided
  lamp: { x: 31.5, z: 27.5, y: 6 },      // what the torches rest on: the chandelier…
  gold: { x: 28.2, z: 24, y: 2.6 },      // …the gilded railings of the stairs…
  stairs: { x: 36, z: 28, y: 1.2 },
  carpet: { x: 31.5, z: 26, y: 0 },
  high: { x: 31.5, z: 36.9, y: 8 },      // …the high windows over the door
  gallery: { x: 38.5, z: 32.5, f: 2 },   // where K1 hangs
  k2_place: { x: 33.5, z: 30.5 },        // where K2 stands, in front of the gates
  boiler: { x: 10.5, z: 38.5, f: 0 },    // the cellar, beside the stove
  base_in: { x: 43.5, z: 36.5 },         // the base, just inside the door
  base: { x: 45, z: 40.2, y: 1.1 },      // the desk with the monitor in the room behind the reception
  monitor: { x: 45.2, z: 40.1, y: 1.2 }, // the big screen on that desk…
  computer: { x: 46.85, z: 40.1, y: 1.1 }, // …and the small one, the computer
  battery: { x: 46.45, z: 40.2, y: 0.3 }, // under the desk: our own battery, there is no electricity in the hotel
  k3: { x: 7.5, z: 33.5, f: 2 },         // floor 1, the corridor in front of camera 3…
  k3_near: { x: 2.6, z: 33, f: 2 },      // …right in front of it…
  k4_near: { x: 2.4, z: 33.6, f: 0 },    // the cellar, right in front of camera 4
  k3_cam: { x: 1.35, z: 33, f: 2 },      // …and the camera itself
  upstairs: { x: 23.5, z: 29.5, f: 2 },  // floor 1, the gallery over the hall: the microphones
  kitchen: { x: 57.3, z: 36 },           // where the one from the cellar goes afterwards: nobody is down there any more
  cable: { x: 1.2, z: 34.8, y: 1.12, f: 0 },   // the cellar: the plug of camera 4 in the corner…
  wardrobe: { x: 8, z: 24, y: 1.2, f: 0 },     // …the wardrobe…
  cellar_exit: { x: 14, z: 33, f: 0 },         // …and the way out of the storage
  marks: { x: 13.9, z: 30.8, y: 0.9, f: 0 },   // …the scratches on the wall beside it
  boiler_door: { x: 7.5, z: 35.1, y: 1.1, f: 0 }, // …the door of the boiler room…
  furnace: { x: 7.55, z: 38.7, y: 0.35, f: 0 },  // …and the ash in front of the furnace
  paper: { x: 31.6, z: 21.3, y: 0.05 },      // the newspaper in front of the gates
  delivery: { x: 57.5, z: 37.4 },              // the kitchen: the delivery door
  base_door: { x: 41.5, z: 35.5 },             // the door of the base
  dance: { x: 31.5, z: 15 },                   // the ballroom, among the first dolls
  exit: { x: 31.5, z: 1.5, y: 2.2 },           // the ballroom: the emergency exit behind the curtain
  outside: { x: 31.5, z: 27 },                 // the hall in front of the open gates
  base_two: { x: 47.5, z: 36.8 },              // somebody else in the base, out of your way
  // the second half (AKT-2.md)
  kids_door: { x: 4.5, z: 32.4, f: 2 },        // floor 1: the door of room 101…
  drawings: { x: 3.6, z: 24.1, y: 1.5, f: 2 }, // …what hangs on its wall…
  corridor: { x: 13, z: 33, y: 1.1, f: 2 },    // …the far end of the corridor…
  ladder: { x: 1.05, z: 33, y: 1.8, f: 2 },    // …and the window with the ladder at this end
  cry: { x: 13.3, z: 30.3, y: 0.9, f: 2 },     // room 102: the corner behind the door
  bedroom: { x: 54.2, z: 36.6, f: 3 },         // floor 2, apartment 203: the bedroom…
  burnt: { x: 57.9, z: 35.1, y: 1.55, f: 3 },  // …and the sign on its wall
  lift_up: { x: 41, z: 21.5, f: 3 },           // the lift on floor 2…
  lift_hall: { x: 41, z: 21.5 },               // …and in the hall
  lift_item: { x: 41.55, z: 21.55, y: 0.2 },   // what lies in it
  stairs_up: { x: 18, z: 32.6 },               // the service stairs, ground floor
  attic_door: { x: 15.5, z: 33, f: 4 },
  attic_in: { x: 9.5, z: 33, f: 4 },           // the attic, just inside…
  k2_attic: { x: 2.7, z: 34.4, f: 4 },         // …and where K2 stands from then on
  rail: { x: 17.5, z: 31.45, f: 4 },           // the railing over the service stairs…
  rail_you: { x: 16.4, z: 32.8, f: 4 },        // …and beside it
  landing: { x: 17.9, z: 32.8, y: 0.2, f: 2 }, // the landing under it, floor 1
  phone: { x: 38.47, z: 34.3, y: 1.12 },       // the telephone on the counter of the reception…
  cord: { x: 37.6, z: 34, y: 0.02 },          // …and the end of its cord, on the floor
  under_ball: { x: 21, z: 10.5, f: 0 },        // the tunnel, where the ballroom begins above it…
  bunker_in: { x: 26.5, z: 10.8, f: 0 },       // …and where it ends
  photo: { x: 34.25, z: 10.5, y: 0.78, f: 0 }, // the table in the bunker…
  hooks: { x: 31, z: 6.4, y: 1.3, f: 0 },      // …and the twenty small hangers
  crate: { x: 6.6, z: 32.9, y: 0.8, f: 0 },    // the cellar: where camera 4 stands now
};
for (const s of Object.values(SPOTS)) { s.f ??= GROUND; s.y = FLOORS[s.f].y + (s.y ?? 1.2); } // from here on: height in the world

// The desk while the crew is being put together, and what every call begins and ends with
const DESK = { boss: false, note: 'down', radio: 'low', page: 1, butts: 1 };
// the first call takes its time, the next ones are quicker
const CALL = [{ stage: DESK, look: 'phone', seconds: 1.5 }, { if: { dialled: true }, act: 'dial_again', wait: 3.8 }, { if: { dialled: undefined }, act: 'dial', wait: 7 }, { set: { dialled: true } }], BYE = { act: 'put_down', wait: 0.9 };

// The last part of the story that is ready: the title "Ciąg dalszy nastąpi…" comes after the scene that sets title: PART (main.js: ending). An older cassette that ended earlier goes on.
// One part further = move that flag to the new last scene and raise the number
export const PART = 17;

export const SCENES = [
  // ---------- the prologue: the office of TV.pl (PROLOG-BIURO.md, ETAP-BIURO.md) ----------
  {
    id: 'office_fire', place: 'Biuro', next: 'office_calm',
    steps: [
      { stage: { black: true, boss: false, note: 'up', radio: 'off' }, wait: 1.4 },
      { act: 'lighter', wait: 2.7 },
      { act: 'exhale', wait: 0.8 },
      { stage: { black: false, radio: 'music' }, wait: 4 },
    ],
  },
  { id: 'office_calm', place: 'Biuro', next: 'office_boss', steps: [{ stage: { boss: false, note: 'up', radio: 'music' }, wait: 24 }] }, // an ordinary Friday: ash, papers, the note
  {
    id: 'office_boss', place: 'Biuro', next: 'office_bomb',
    steps: [
      { stage: { boss: false, note: 'up', radio: 'music' } },
      { act: 'approach', wait: 1.9 },
      { look: 'door', seconds: 1.5, wait: 1.5 },
      { act: 'cough', wait: 1.1 },
      { act: 'enter', wait: 2.7 }, // without knocking
      { say: 'boss', line: 'bars' },
      { say: 'boss', line: 'bomb' },
      { choose: [
        { text: 'loyal', set: { boss: 'loyal' } },
        { text: 'cold', set: { boss: 'cold' } },
        { text: 'silent', silent: true, set: { boss: 'silent' }, then: [{ act: 'drag', wait: 2.6 }] },
      ] },
      { say: 'boss', line: 'want' },
      { say: 'nowak', line: 'tonight' },
      { say: 'boss', line: 'small' },
    ],
  },
  {
    id: 'office_bomb', place: 'Biuro', next: 'office_slam',
    steps: [
      { stage: { boss: true, note: 'up', radio: 'low' } },
      { act: 'burn', wait: 3.4 }, // nobody says anything: the lamp, the radio, the cigarette burning down by itself
      { stage: { radio: 'news' } },
      { say: 'radio', line: 'news1', voice: 'set' },
      { act: 'turn_up' },
      { say: 'radio', line: 'news2', voice: 'set' },
      { say: 'radio', line: 'news3', voice: 'set' },
      { stage: { radio: 'low' } },
      { say: 'boss', line: 'crew' },
      { say: 'boss', line: 'plan' },
      { say: 'boss', line: 'ghosts' }, // the job itself: they are to fake a haunting (AKT-1.md ch. 0)
      { choose: [
        { text: 'children', set: { asked_children: true }, then: [{ say: 'boss', line: 'because' }] },
        { text: 'when', set: { asked_children: false } }, // he is already leaving: the answer comes through the wall
      ] },
    ],
  },
  {
    id: 'office_slam', place: 'Biuro', next: 'office_phone',
    steps: [
      { stage: { boss: true, note: 'up', radio: 'low' } },
      { act: 'leave', wait: 3.1 },
      { say: 'boss', line: 'today', voice: 'wall' },
      { act: 'note_falls', look: 'note', seconds: 1.5, wait: 4 },
    ],
  },
  {
    id: 'office_phone', place: 'Biuro', next: 'office_crew',
    steps: [
      { stage: { boss: false, note: 'down', radio: 'low' }, wait: 2 },
      { act: 'ring', wait: 0.7 },
      { look: 'phone', seconds: 1.5 },
      { hand: 'phone', label: 'hand', within: 31, late: 'office_silence' }, // eight rings
      { act: 'pick_up', set: { wife_call: 'answered' }, wait: 1.6 },
      { say: 'wife', line: 'coat', voice: 'phone' },
      { say: 'nowak', line: 'stay' },
      { act: 'hang_up' },
      { say: 'wife', line: 'hangs', voice: 'wall' }, // only a subtitle: she says nothing
      { wait: 2 },
    ],
  },
  { id: 'office_silence', place: 'Biuro', next: 'office_crew', steps: [{ stage: { boss: false, note: 'down', radio: 'low' }, act: 'stop_ring', set: { wife_call: 'ignored' }, wait: 4.5 }] },
  // P3 „Zbieraj ekipę”. The computer (step { computer: true }) starts office_call_<person> and comes back after it, until three are going.
  // sets: with_<person> = going, no_<person> = not going (the word for it: PL.office.files). Everybody else keeps saying yes: three can always be found
  {
    id: 'office_crew', place: 'Biuro', next: 'office_list',
    steps: [
      { stage: { boss: false, note: 'down', radio: 'low' }, wait: 0.6 },
      { act: 'another', wait: 6.9 },
      { act: 'list', look: 'monitor', seconds: 1.5, wait: 1.6 },
      { hand: 'monitor', label: 'screen' },
    ],
  },
  { id: 'office_list', place: 'Biuro', next: 'office_note', steps: [{ stage: DESK, wait: 0.3 }, { computer: true }] },
  {
    id: 'office_call_ewa', place: 'Biuro', next: 'office_list', sets: { with_ewa: true },
    steps: [
      ...CALL,
      { say: 'ewa', line: 'today', voice: 'phone' },
      { choose: [
        { text: 'bring', set: { ewa_child: 'your_idea' }, then: [{ say: 'ewa', line: 'fine', voice: 'phone' }] },
        { text: 'find', set: { ewa_child: 'her_idea' }, then: [{ say: 'ewa', line: 'nobody', voice: 'phone' }] },
      ] },
      BYE,
    ],
  },
  {
    id: 'office_call_magda', place: 'Biuro', next: 'office_list', sets: { with_magda: true },
    steps: [
      ...CALL,
      { say: 'magda', line: 'plans', voice: 'phone' },
      { choose: [
        { text: 'manage', set: { trust_magda: 'doubt' }, then: [{ say: 'magda', line: 'about_me', voice: 'phone' }] },
        { text: 'need', set: { trust_magda: 'trust' }, then: [{ wait: 2.4 }, { say: 'magda', line: 'long_ago', voice: 'phone' }] },
      ] },
      BYE,
    ],
  },
  {
    id: 'office_call_tomek', place: 'Biuro', next: 'office_list',
    steps: [
      { set: { with_tomek: false, no_tomek: false } }, ...CALL, // loaded in the middle of this call: he has not answered yet
      { wait: 3.5 },
      { say: 'tomek', line: 'refuse', voice: 'phone' },
      { choose: [
        { text: 'may', set: { tomek: 'let_go' }, then: [{ say: 'tomek', line: 'thanks', voice: 'phone' }, { set: { no_tomek: true } }] },
        { text: 'jobs', set: { tomek: 'forced' }, then: [{ wait: 1.6 }, { say: 'tomek', line: 'coming', voice: 'phone' }, { set: { with_tomek: true } }] },
      ] },
      BYE,
    ],
  },
  {
    id: 'office_call_zbyszek', place: 'Biuro', next: 'office_list', sets: { with_zbyszek: true },
    steps: [
      ...CALL,
      { say: 'zbyszek', line: 'opening', voice: 'phone' },
      { wait: 2.2 },
      { choose: [
        { text: 'how', set: { asked_zbyszek: true }, then: [{ say: 'zbyszek', line: 'gold', voice: 'phone' }] },
        { text: 'sober', set: { asked_zbyszek: false }, then: [{ say: 'zbyszek', line: 'friday', voice: 'phone' }] },
      ] },
      BYE,
    ],
  },
  { id: 'office_call_pawel', place: 'Biuro', next: 'office_list', sets: { no_pawel: true }, steps: [...CALL, { act: 'ill', wait: 1.2 }, { say: 'pawel', line: 'fever', voice: 'phone' }, BYE] },
  {
    id: 'office_note', place: 'Biuro', next: 'office_end',
    steps: [
      { stage: DESK, wait: 0.8 },
      { act: 'stub', wait: 2.4 },
      { look: 'ash', seconds: 1.5, wait: 1.3 }, // the note is then left of the answers
      { choose: [
        { text: 'take', silent: true, set: { note: 'taken' }, then: [{ act: 'take_note', wait: 2.7 }] },
        { text: 'leave', silent: true, set: { note: 'left' }, then: [{ wait: 0.6 }] },
      ] },
    ],
  },
  {
    id: 'office_end', place: 'Biuro',
    steps: [
      { stage: { boss: false, note: 'down', radio: 'low', page: 1, butts: 2 } },
      { if: { note: 'taken' }, stage: { note: 'gone' } },
      { act: 'lights_out', wait: 15.8 }, // the dark: stairs, the doors of the car, the engine
    ],
  },
  // ---------- the prologue: the street and the fence (docs/ulica/ULICA-I-PLOT.md). The numbers = where on the road ----------
  { id: 'street_snow', place: 'Ulica', trigger: { road: 0 }, steps: [{ wait: 3 }, { say: ['magda', 'zbyszek', 'tomek'], line: 'q' }, { say: ['tomek', 'ewa', 'zbyszek'], line: 'a' }] },
  {
    id: 'street_lighter', place: 'Ulica', trigger: { road: 9 }, // the first lamp
    steps: [
      { say: ['zbyszek', 'magda'], line: 'q' },
      { choose: [
        { text: 'give', set: { lighter: 'shared' }, then: [{ act: 'give', wait: 0.2 }, { gathered: 16 }, { say: 'same', line: 'thanks' }, { gathered: 4 }] }, // from hand to hand: lighter.js
        { text: 'quit', set: { lighter: 'lied' }, then: [{ say: 'same', line: 'smell' }] },
      ] },
    ],
  },
  // the plan: what is in the bag and what for. No until: whoever runs hears it further on, before the front door at the latest
  { id: 'street_plan', place: 'Ulica', trigger: { road: 11 }, steps: [{ say: 'nowak', line: 'cams' }, { say: ['zbyszek', 'magda'], line: 'four' }, { say: ['tomek', 'ewa'], line: 'why' }, { say: 'nowak', line: 'power' }] },
  { id: 'street_plan2', place: 'Ulica', trigger: { road: 24 }, steps: [{ say: 'nowak', line: 'radios' }, { say: ['zbyszek', 'magda'], line: 'ghosts' }] },
  { id: 'street_boss', place: 'Ulica', trigger: { road: 32, until: 56 }, steps: [{ say: ['tomek', 'ewa'], line: 'q' }, { say: ['magda', 'zbyszek'], line: 'a' }] }, // the second lamp
  { id: 'street_self', place: 'Ulica', trigger: { road: 38 }, steps: [{ say: ['ewa', 'tomek', 'magda'], line: 'q' }, { if: { tomek: 'forced' }, say: 'same', line: 'forced' }] }, // the third lamp: one of them says something of their own
  // …here somebody stands in a window (T.street.window): nobody says a word
  { id: 'street_corner', place: 'Ulica', trigger: { road: 59, until: 100 }, steps: [{ wait: 1.6 }, { say: ['magda', 'tomek', 'ewa'], line: 'q' }, { say: ['zbyszek', 'tomek'], line: 'a' }] },
  { id: 'street_hotel', place: 'Ulica', trigger: { road: 85 }, steps: [{ wait: 2.2 }, { say: 'nowak', line: 'here' }, { wait: 0.6 }, { say: ['tomek', 'zbyszek', 'magda'], line: 'sure' }] },
  {
    id: 'street_back', place: 'Ulica', trigger: { road: 93 },
    steps: [
      { say: ['magda', 'ewa', 'tomek'], line: 'q' },
      { choose: [
        { text: 'fired', set: { turn_back: 'honest' }, then: [{ say: 'same', line: 'fired_a' }] },
        { text: 'hour', set: { turn_back: 'promise' }, then: [{ say: 'same', line: 'hour_a' }] },
        { text: 'home', set: { turn_back: 'human' }, then: [{ act: 'laugh', wait: 0.8 }, { say: 'same', line: 'home_a' }] },
      ] },
    ],
  },
  {
    id: 'fence_gate', place: 'Brama', trigger: { road: 105 },
    steps: [ // on the go: somebody says what is the matter, then three ideas, each with a torch on the place; at most 8 s until you choose. Nothing waits for anything
      { stage: { gather: true }, act: 'torches' }, { act: 'letter' }, // once in the game: a letter of the dead sign, in the background
      { say: ['magda', 'tomek'], line: 'shut', quick: true },
      { act: 'aim_top' }, { say: ['ewa', 'tomek'], line: 'top', quick: true },
      { act: 'aim_mesh' }, { say: ['zbyszek', 'tomek'], line: 'mesh', quick: true },
      { act: 'aim_rear' }, { say: ['magda', 'tomek'], line: 'rear', quick: true },
      { call: 'here', choose: [{ text: 'over', set: { entry: 'A' }, next: 'fence_a' }, { text: 'cut', set: { entry: 'B' }, next: 'fence_b' }, { text: 'back', set: { entry: 'C' }, next: 'fence_c' }] },
    ],
  },
  {
    id: 'fence_a', place: 'Brama', next: 'fence_in',
    steps: [ // gathered here: until what fence.js is doing is done (at most so many seconds)
      { stage: { gather: true, torches: true } },
      { first: { hurt: ['magda', 'ewa', 'tomek'] } }, // never Zbyszek
      { act: 'climb', wait: 0.2 }, { gathered: 18 }, // up and over: the trouser leg catches on the wire
      { say: ['magda', 'ewa', 'tomek'], line: 'cut', quick: true },
      { act: 'caught', wait: 0.1 }, { gathered: 8 }, // down on the other foot, a few steps, both hands on the ankle
      { say: ['zbyszek', 'tomek', 'ewa'], line: 'show', quick: true },
      { say: ['magda', 'ewa', 'tomek'], line: 'fine', quick: true },
      { act: 'over', wait: 0.2 }, { gathered: 18 }, // then you. You are at the top…
      { say: 'zbyszek', line: 'lift' },
      { act: 'land', wait: 0.1 }, { gathered: 12 }, // …and in the snow
    ],
  },
  {
    id: 'fence_b', place: 'Siatka', next: 'fence_in',
    steps: [
      { stage: { torches: true } },
      { act: 'round', wait: 1.5 }, // round the corner of the fence, in the dark
      { stage: { where: 'side', entry: 'B', light: true }, wait: 0.3 },
      { act: 'cut', wait: 0.2 }, { gathered: 18 },
      { act: 'through', wait: 0.2 }, { gathered: 14 },
    ],
  },
  {
    id: 'fence_c', place: 'Brama dostaw', next: 'fence_in',
    steps: [
      { stage: { torches: true } },
      { act: 'round', wait: 1.5 },
      { stage: { where: 'side', entry: 'C', light: true }, wait: 0.3 },
      { act: 'pick', wait: 1.9 },
      { say: 'magda', line: 'ask' },
      { act: 'unlock', wait: 2.5 }, { act: 'go' }, // the wires are away already when the lock gives
      { say: ['ewa', 'zbyszek', 'tomek'], line: 'locked' },
      { act: 'push', wait: 0.2 }, { gathered: 14 },
      { act: 'through', wait: 0.2 }, { gathered: 14 },
    ],
  },
  { id: 'fence_in', place: 'Teren', steps: [{ stage: { where: 'grounds', torches: true, light: true } }] }, // you are inside; the others are still coming. To the front door you walk yourself
  // ---------- the hotel ----------
  // Act I, the beginning (docs/AKT-1.md ch. 1–4; how to change its dialogues: docs/STATUS.md). The door slams → the window → the talk about the hall →
  // the bag on the counter: tape recorder and spray → who goes to the cellar. Each part waits for the player to come; the talks do not stop anybody.
  // hall.js: stage crew = where they stand, eyes = what their torches rest on ('around' = here and there); act = what happens
  { id: 'arrive', place: 'Hol', trigger: { flag: { entrance: undefined } }, steps: [{ stage: { crew: 'in', eyes: 'around' }, task: 'enter', at: 'gather' }] },
  {
    id: 'enter_hall', place: 'Hol', trigger: { after: 'arrive', enter: 'Hol' },
    steps: [
      { stage: { crew: 'in', eyes: 'around' }, done: 'enter' }, { gathered: 6 }, { act: 'all_in', wait: 0.5 }, // everybody is inside
      { set: { front: false }, act: 'slam', wait: 1.1 }, // one bang, an echo, then silence
      { look: 'door', seconds: 1.4, wait: 0.7 },
      { stage: { crew: 'slam', eyes: 'door' }, wait: 0.5 },
      { gathered: 4 },
      { say: ['zbyszek', 'magda'], line: 'draught' },
      { say: ['ewa', 'tomek'], line: 'wind' },
      { choose: [{ text: 'check', set: { door_try: true }, next: 'door_try' }, { text: 'leave', set: { door_try: false }, next: 'door_leave' }] },
    ],
  },
  {
    id: 'door_try', place: 'Wiatrołap', sets: { door_done: true },
    steps: [
      { stage: { crew: 'door', eyes: 'door' }, task: 'door', at: 'door' },
      { hand: 'door', label: 'hand' },
      { done: 'door', act: 'grip', wait: 2 },
      { say: ['tomek', 'zbyszek'], line: 'jammed' },
      { task: 'ram', at: 'door', act: 'ready', wait: 2 }, // side by side, a step back
      { say: 'same', line: 'three' },
      { hand: 'door', label: 'push', held: true, urge: [4, 'hurry'], auto: 8 }, // every tap = one blow, yours and theirs. Nobody taps: they urge you, then do it themselves
      { act: 'ram1', wait: 1.7 },
      { hand: 'door', label: 'push', held: true, urge: [2.5, 'again'], auto: 3.5 },
      { act: 'ram2', wait: 1.9 },
      { hand: 'door', label: 'push', held: true, urge: [2.5, 'once'], auto: 3.5 },
      { act: 'ram3', wait: 4.6 }, // it cracks. For a moment it seems to have given way
      { done: 'ram', act: 'ram_end' },
      { say: 'same', line: 'stuck', again: true },
      { stage: { crew: 'window', eyes: 'window' }, task: 'window', at: 'window' },
    ],
  },
  { id: 'door_leave', place: 'Hol', sets: { door_done: true }, steps: [{ stage: { crew: 'window', eyes: 'window' }, task: 'window', at: 'window' }] },
  // the door stays as it is till the end of the game; whoever comes back may pull at it again and again
  { id: 'door_tug', place: 'Wiatrołap', trigger: { hand: 'door', label: 'hand', flag: { front: false } }, repeat: true, steps: [{ act: 'tug', wait: 1.3 }, { if: { door_try: false, door_known: undefined }, set: { door_known: true }, act: 'shove', wait: 1.2 }] },
  {
    id: 'window_plan', place: 'Hol', trigger: { flag: { door_done: true }, enter: 'Hol', near: 'window', distance: 5.5 },
    steps: [
      { stage: { crew: 'window', eyes: 'window' }, done: 'window', wait: 0.5 },
      { look: 'window', seconds: 1.4, wait: 0.6 },
      { gathered: 4 },
      { say: ['magda', 'tomek'], line: 'window' }, // to be remembered: whole now, boarded up in part 3 (flag window_boarded)
      { wait: 1.2 },
      { say: ['zbyszek', 'ewa', 'tomek'], line: 'work' },
    ],
  },
  {
    id: 'hall_talk', place: 'Hol', trigger: { after: 'window_plan' },
    steps: [
      { stage: { crew: 'desk', eyes: 'lamp' }, task: 'bag', at: 'bag', wait: 0.6 }, // everybody sets off at once and talks on the way
      { say: ['magda', 'zbyszek'], line: 'luxury', quick: true },
      { if: { ahead: undefined }, stage: { eyes: 'gold' } },
      { if: { ahead: undefined }, say: ['zbyszek', 'tomek'], line: 'gold', quick: true }, // you have run ahead: less of it
      { stage: { eyes: 'G' }, wait: 0.3 }, // past the gates: the tape, the soot
      { say: ['ewa', 'tomek'], line: 'children', quick: true },
      { until: { bag_there: true } }, // hall.js: the one with the bag is at the counter and puts it down
      { stage: { eyes: 'bag' } },
      { if: { ahead: undefined }, say: ['magda', 'tomek', 'zbyszek'], line: 'home', quick: true },
    ],
  },
  {
    id: 'tape', place: 'Recepcja', trigger: { after: 'hall_talk', near: 'bag', distance: 4.5 }, sets: { tape_out: true },
    steps: [
      { stage: { crew: 'desk', eyes: 'bag' }, done: 'bag' },
      { until: { bag_down: true } }, // the counter was empty until now
      { act: 'take_tape', wait: 0.7 },
      { look: 'recorder', seconds: 1.3, act: 'play', wait: 4.4 }, // no warning. The tune: hallsound.js, song()
      { say: ['ewa', 'tomek'], line: 'what' },
      { act: 'stop' },
      { say: ['zbyszek', 'magda'], line: 'not_mine' },
      { wait: 0.9 },
      { say: 'same', line: 'calm' },
      { act: 'take_can', wait: 1.2 }, // out of the pocket
      { say: 'same', line: 'spray' },
      { say: ['tomek', 'ewa'], line: 'no' },
      { choose: [{ text: 'paint', set: { fake_signs: true }, next: 'spray_paint' }, { text: 'leave', set: { fake_signs: false }, next: 'spray_no' }] },
    ],
  },
  {
    id: 'spray_paint', place: 'Hol', sets: { spray_done: true },
    steps: [
      { stage: { crew: 'wall', eyes: 'sign' }, task: 'sign', at: 'sign' },
      { act: 'go_paint', until: { sign_hall: true } }, // one sign, in the picture of K1
      { done: 'sign', wait: 1.4 },
      { stage: { crew: 'split', eyes: 'around' }, task: 'gather', at: 'gather' },
    ],
  },
  { id: 'spray_no', place: 'Recepcja', sets: { spray_done: true }, steps: [{ stage: { crew: 'desk', eyes: 'bag' }, act: 'put_back', wait: 1.3 }, { stage: { crew: 'split', eyes: 'around' }, task: 'gather', at: 'gather' }] },
  {
    id: 'tune_talk', place: 'Hol', trigger: { flag: { spray_done: true, entrance: undefined }, near: 'gather', distance: 5 },
    steps: [
      { stage: { crew: 'split', eyes: 'around' }, done: 'gather', wait: 0.5 },
      { gathered: 4 },
      { say: ['ewa', 'tomek'], line: 'where' },
      { say: ['zbyszek', 'magda'], line: 'foil' },
      { say: ['tomek', 'magda', 'ewa'], line: 'odd' },
      { wait: 0.6 },
      { say: 'nowak', line: 'quick' },
    ],
  },
  {
    id: 'radio_test', place: 'Hol', trigger: { after: 'tune_talk', flag: { entrance: undefined } }, // one thing to learn: 📻 blinks = tap it
    steps: [
      { stage: { crew: 'split', eyes: 'around' }, wait: 0.4 },
      { first: { tester: ['magda', 'tomek', 'zbyszek'] }, act: 'step_away', wait: 1 },
      { gathered: 5 },
      { say: 'tester', line: 'test', radio: true, important: true, belt: true }, // from the belt: you have not taken it in your hand yet
      { task: 'radio', at: 'gather' },
      { answer: 'radio_ok', urge: [15, 'remind', ['ewa', 'zbyszek', 'tomek', 'magda']], auto: 30 },
      { if: { radio_ok: true }, done: 'radio' },
      { if: { radio_ok: undefined }, done: 'radio', quiet: true },
      { if: { radio_ok: true }, say: 'nowak', line: 'yes', radio: true, important: true },
      { if: { radio_ok: true }, wait: 0.5 },
      { if: { radio_ok: true }, say: 'tester', line: 'joke', radio: true, important: true, again: true },
      { wait: 0.5, lower: true }, // back on the belt before the next question
    ],
  },
  {
    id: 'split', place: 'Hol', trigger: { after: 'radio_test', flag: { spray_done: true, entrance: undefined } },
    steps: [
      { stage: { crew: 'split', eyes: 'around' }, task: 'cellar', at: 'gather', wait: 0.6 },
      { gathered: 7 },
      { choose: ['ewa', 'magda', 'tomek', 'zbyszek'].map((who) => ({ who, set: { cellar: who }, then: [{ act: 'divide' }, { say: who, line: who }] })) }, // from here on the roles follow from it (cast.js)
      { done: 'cellar' },
      { walk: 'piwnica', to: 'k4_near' }, // the cellar first, then the camera in front of the gates
      { wait: 0.8 },
      { walk: 'pietro', to: 'k3', pace: 1.4 },
      { wait: 0.6 },
      { set: { entrance: true }, act: 'dismiss' }, // the base: the bag, then the first camera. entrance: everybody is at work, the night goes on by itself
    ],
  },
  {
    id: 'tape_look', place: 'Hol', trigger: { after: 'hall_song', hand: 'recorder', label: 'hand' }, // it really lies there and it is off
    steps: [{ look: 'recorder', seconds: 1.3 }, { wait: 1.3 }, { say: 'ty', line: 'off' }],
  },
  {
    id: 'guestbook', place: 'Hol', trigger: { hand: 'bell', label: 'hand', flag: { entrance: true } },
    steps: [
      { look: 'bell', seconds: 1.2 },
      { say: 'ty', line: 'last' },
      { wait: 1 },
      { say: 'ty', line: 'below' },
    ],
    sets: { read_book: true },
  },
  // ---------- the base: the monitor of the four cameras (SCENY.md 3, 4, 5; a test of 13). Who puts up which camera: scene split ----------
  // The way: the base (a sight) → ✋ computer → ✋ program → sit down → the cameras come on → the door on K3 slams, K4 is dead
  // → the cellar → the tune in the hall → the newspaper → … → the gates open → rewind K2 → the ballroom.
  { id: 'setup', place: 'Baza', trigger: { flag: { saw_base: true, packed: true, setup: undefined } }, steps: [{ task: 'computer', at: 'battery' }], sets: { setup: true } },
  {
    id: 'computer_on', place: 'Baza', trigger: { hand: 'battery', label: 'hand', flag: { entrance: true, packed: true } }, // also before the task: whoever is curious. packed: the battery has been carried in
    steps: [
      { set: { setup: true, computer: true } }, // setup: also here, for whoever came before the task
      { task: 'program', at: 'computer' },
      { walk: 'pietro', to: 'k3', pace: 1.4 },
      { walk: 'baza', to: 'gallery', pace: 1.7 },
      { walk: 'piwnica', to: 'k2_place', pace: 1.7 },
      { wait: 1 },
    ],
  },
  { id: 'program_on', place: 'Baza', trigger: { after: 'computer_on', hand: 'computer', label: 'hand' }, steps: [{ set: { monitor_on: true } }, { task: 'monitor', at: 'monitor' }] },
  {
    id: 'cams_online', place: 'Baza', next: 'first_unease', trigger: { after: 'program_on', flag: { sitting: true } },
    steps: [
      { task: 'monitor', at: 'monitor' }, // again after loading a cassette
      { until: { sitting: true } },
      { done: 'monitor' },
      { task: 'cams', at: 'monitor' }, // the counter: checked_k1 … k4 (monitor.js: a tap on a picture)
      { set: { room101: 0.6 } }, // upstairs a door stands wide open: K3 will show it
      // K1: {BAZA}
      { if: { checked_k1: undefined }, walk: 'baza', to: 'gallery', from: 'gallery' },
      { if: { checked_k1: undefined }, set: { k1: 'live' } },
      { if: { checked_k1: undefined }, lens: 'k1' },
      { if: { checked_k1: undefined }, say: 'baza', line: 'k1', radio: true, important: true, quick: true },
      { until: { checked_k1: true }, urge: [4, 'tap', 'baza'] },
      { wait: 1 },
      { walk: 'baza', to: 'base_in', pace: 1.7 }, // comes back and stands behind you
      { if: { fake_signs: true, k4: undefined }, say: 'baza', line: 'sign', radio: true, important: true, quick: true, go: true }, // it is in this picture
      // K4: {PIWNICA} has been down there first. An empty cellar, the wardrobe shut
      { if: { checked_k4: undefined }, set: { k4: 'live' } },
      { if: { checked_k4: undefined }, cams: 'all' },
      { if: { checked_k4: undefined }, say: 'piwnica', line: 'k4', radio: true, important: true, quick: true },
      { until: { checked_k4: true }, urge: [4, 'tap4', 'piwnica'] },
      { wait: 1 },
      // K2: the same person, in front of the gates by now
      { if: { checked_k2: undefined }, walk: 'piwnica', to: 'k2_place', from: 'k2_place' },
      { if: { checked_k2: undefined }, set: { k2: 'live' } },
      { if: { checked_k2: undefined }, lens: 'k2' },
      { if: { checked_k2: undefined }, say: 'piwnica', line: 'k2', radio: true, important: true, quick: true },
      { until: { checked_k2: true }, urge: [4, 'tap2', 'piwnica'] },
      { wait: 1 },
      { walk: 'piwnica', to: 'kitchen', pace: 2 }, // from now on nobody is in the cellar
      // K3: {PIĘTRO} fastens it, then really walks about the corridor (k3.js)
      { set: { k3: 'live' } },
      { act: 'k3_hang' },
      { lens: 'k3' },
      { wait: 0.8 },
      { say: 'pietro', line: 'k3', radio: true, important: true, quick: true },
      { wait: 0.4 },
      { choose: [
        { text: 'see', then: [{ say: 'pietro', line: 'good', radio: true, important: true, quick: true, go: true }] },
        { text: 'wave', then: [{ act: 'k3_wave' }, { say: 'pietro', line: 'waving', radio: true, important: true, quick: true, go: true }, { wait: 1.4 }] },
      ], radio: true, unsaid: [9, [{ say: 'pietro', line: 'nobody', radio: true, important: true, quick: true }]] },
    ],
    sets: { cams_done: true },
  },
  // They pass the open door, all the pictures get noisy, and it slams right behind their back. With the same blow camera 4 is dead.
  // Everything before the blow only while the door still stands open: a cassette from after it goes on with what they say
  {
    id: 'first_unease', place: 'Baza', next: 'k4_snow', trigger: { after: 'cams_online', flag: { cams_done: true } },
    steps: [
      { if: { room101: undefined }, set: { room101: 0.6 } }, // a cassette from before v0.20.10
      { if: { k4: undefined }, set: { k4: 'live' } },
      { set: { checked_k1: true, checked_k2: true, checked_k4: true } },
      { task: 'cams', at: 'monitor' },
      { if: { room101: 0.6 }, until: { sitting: true }, urge: [6, 'look', 'pietro'] },
      { if: { room101: 0.6 }, act: 'k3_pass' },
      { if: { room101: 0.6 }, until: { k3_past: true } },
      { if: { room101: 0.6 }, until: { sitting: true }, urge: [6, 'look', 'pietro'] }, // you do not miss it
      { if: { room101: 0.6 }, cams: 'k3' },
      { if: { room101: 0.6 }, act: 'k3_noise', wait: 0.5 },
      { if: { room101: 0.6 }, act: 'k3_slam', wait: 0.3 }, // the sound: a rattle…
      { if: { room101: 0.6 }, clip: 'kids_door', ago: 3 },
      { if: { room101: 0.6 }, clip: 'wardrobe_ajar', ago: 3 },
      { if: { room101: 0.6 }, act: 'k3_shut' }, // …the blow. Sets room101: false
      { set: { k4: 'snow', checked_k3: true } },
      { wait: 1.3 },
      { cams: 'all' }, // three pictures and a dead one
      { done: 'cams' },
      { say: 'baza', line: 'bang', radio: true, important: true, quick: true },
      { say: 'pietro', line: 'door', radio: true, important: true, quick: true },
      { wait: 0.4 },
      { say: 'baza', line: 'draught', radio: true, important: true, quick: true },
      { choose: [
        { text: 'back', then: [{ say: 'pietro', line: 'coming', radio: true, important: true, quick: true }] },
        { text: 'stay', set: { pushed_pietro: true }, then: [{ say: 'pietro', line: 'staying', radio: true, important: true, quick: true }] },
        { text: 'nothing', set: { lied: true }, then: [{ say: 'pietro', line: 'ajar', radio: true, important: true, quick: true }] },
      ], radio: true },
      { if: { pushed_pietro: undefined }, walk: 'pietro', to: 'upstairs', pace: 2.4 },
    ],
    sets: { calm: true },
  },
  // ---------- the first fright (AKT-1.md ch. 5–7): the cellar, alone; what happens there by itself: cellar.js ----------
  // On K4 the wardrobe was shut as long as you saw it live. On the tape, in the last second before it went dead, it is ajar. Nobody says a word about it
  {
    id: 'k4_snow', place: 'Baza', trigger: { after: 'first_unease', flag: { calm: true } },
    steps: [
      { set: { wardrobe: undefined, k4: 'snow', checked_k1: true, checked_k2: true, checked_k3: true, checked_k4: true } }, // also for a cassette from before v0.20.10
      { walk: 'piwnica', to: 'kitchen' },
      { task: 'watch', at: 'monitor' },
      { say: 'baza', line: 'dead', radio: true, important: true, quick: true },
      { say: 'baza', line: 'cable', radio: true, important: true, quick: true },
      { choose: [
        { text: 'go', then: [{ say: 'piwnica', line: 'relief', radio: true, important: true }] },
        { text: 'send', then: [{ say: 'baza', line: 'boss', radio: true, important: true }] },
      ], radio: true },
      { done: 'watch' },
      { task: 'cable', at: 'cable' },
    ],
    sets: { k4_told: true },
  },
  { id: 'stayed', place: 'Baza', trigger: { after: 'k4_snow', flag: { pushed_pietro: true, k4_told: true, k4: 'snow' }, delay: 8 }, steps: [{ say: 'pietro', line: 'enough', radio: true, important: true }, { walk: 'pietro', to: 'upstairs' }] }, // „Zostań jeszcze chwilę”: the moment is over (not at once: it would sound like an answer to who goes down)
  {
    id: 'cable', place: 'Piwnica', trigger: { after: 'k4_snow', hand: 'cable', label: 'hand', flag: { k4: 'snow' } },
    steps: [
      { set: { room101: 0.12 } }, // upstairs the door is ajar again. Nobody has seen who opened it
      { act: 'plug' }, // you have your back to the room
      { wait: 2 },
      { set: { k4: 'live', cable_fixed: true } },
      { done: 'cable' },
      { say: 'nowak', line: 'check', radio: true, important: true },
      { say: 'baza', line: 'picture', radio: true, important: true }, // …then you turn round
      { act: 'found' },
      { until: { prints_seen: true } },
    ],
  },
  { id: 'wet_prints', place: 'Piwnica', trigger: { after: 'cable', flag: { prints_seen: true } }, steps: [{ say: 'nowak', line: 'what' }, { task: 'prints', at: 'wardrobe' }] },
  {
    id: 'wardrobe_open', place: 'Piwnica', next: 'wardrobe_ask', trigger: { after: 'wet_prints', hand: 'wardrobe', label: 'hand', flag: { wardrobe: undefined } },
    steps: [
      { if: { wardrobe: undefined }, act: 'reach' }, // not again after loading a cassette: it is open already
      { if: { wardrobe: undefined }, wait: 1.5 },
      { if: { wardrobe: undefined }, act: 'jerk' },
      { wait: 4.2 }, // the hangers, then nothing at all. Look behind you
      { done: 'prints' },
    ],
  },
  {
    id: 'wardrobe_ask', place: 'Piwnica',
    steps: [
      { say: 'baza', line: 'why', radio: true, important: true },
      { choose: [
        { text: 'prints', set: { told_prints: true }, then: [{ say: 'baza', line: 'what_prints', radio: true, important: true }] },
        { text: 'checking', set: { told_prints: false }, then: [{ say: 'baza', line: 'faster', radio: true, important: true }] },
      ], radio: true },
      { wait: 0.8 },
      { say: 'baza', line: 'alone', radio: true, important: true },
      { if: { told_prints: true }, say: 'nowak', line: 'you_made', radio: true, important: true },
      { if: { told_prints: false }, say: 'nowak', line: 'somebody', radio: true, important: true }, // whoever is at the monitor knows nothing about the prints
      { say: 'baza', line: 'swear', radio: true, important: true },
      { say: 'nowak', line: 'enough', radio: true, important: true },
      { task: 'go_up', at: 'base' },
    ],
    sets: { asked: true },
  },
  // whoever does not touch ✋ at the way out stops there all the same after a while
  { id: 'smoke', place: 'Piwnica', trigger: { after: 'wardrobe_ask', near: 'cellar_exit', distance: 3 }, steps: [{ task: 'go_up', at: 'base' }, { if: { smoked: undefined }, hand: 'cellar_exit', label: 'light', distance: 3, auto: 6 }, { if: { smoked: undefined }, act: 'smoke' }, { until: { smoked: true } }, { wait: 1 }, { say: 'baza', line: 'panting', radio: true, important: true }, { say: 'nowak', line: 'fine', radio: true, important: true }] }, // nobody leaves before it (cellar.js)
  {
    id: 'hall_song', place: 'Hol', trigger: { after: 'wardrobe_ask', enter: 'Hol' },
    steps: [
      { done: 'go_up' },
      { if: { gates: undefined }, set: { gates_look: 'knob' } }, // on K2 somebody tries it from inside; nobody says a word about it
      { act: 'song' },
      { if: { song_cut: undefined }, wait: 4 },
      { if: { song_cut: undefined }, task: 'song', at: 'G' },
      { if: { song_cut: undefined }, hand: 'G', label: 'open', distance: 3, unless: 'song_cut' }, // …or you go away: then it goes away, too
      { if: { song_cut: undefined }, act: 'try_gates' },
      { if: { song_cut: undefined }, until: { gates_tried: true } },
      { done: 'song' },
      { wait: 2 }, // it is going away, into the ballroom
      { say: 'nowak', line: 'stop', radio: true, important: true },
      { say: ['zbyszek', 'magda'], line: 'what', radio: true, important: true }, // whose tape recorder it is
      { say: 'nowak', line: 'recorder', radio: true, important: true },
      { until: { song_cut: true } }, // nothing to be heard any more
      { say: ['zbyszek', 'magda'], line: 'counter', radio: true, important: true },
      { say: 'nowak', line: 'damn' },
      { wait: 1.2 },
      { say: ['ewa', 'tomek'], line: 'too', radio: true, important: true },
      { say: ['tomek', 'magda'], line: 'pipes', radio: true, important: true },
      { choose: [{ text: 'insist', set: { heard: 'insist' } }, { text: 'doubt', set: { heard: 'doubt' } }], radio: true },
      { task: 'back_base', at: 'base' },
    ],
  },
  // ---------- now everybody is afraid (AKT-1.md ch. 8–9): the newspaper, whose joke it is, the window, the embers, the gates; what happens by itself: fear.js ----------
  {
    id: 'paper_seen', place: 'Baza', trigger: { after: 'hall_song', enter: 'Baza' },
    steps: [
      { if: { gates: undefined }, set: { gates_look: 'paper' } }, // it lies there as soon as nobody looks
      { task: 'watch', at: 'monitor' },
      { until: { paper_known: true } }, // on K2, or you have come across it yourself
      { say: 'baza', line: 'what', radio: true, important: true },
      { task: 'paper', at: 'paper' },
    ],
  },
  {
    id: 'newspaper', place: 'Hol', next: 'paper_call', trigger: { after: 'paper_seen', hand: 'paper', label: 'hand' },
    steps: [
      { act: 'pick_up' },
      { wait: 4.5 }, // the headline, the date, the photograph
      { hand: 'paper', label: 'put', held: true }, // held: wherever you stand; nobody takes it out of your hands
      { act: 'put_down' },
      { done: 'paper' },
      { wait: 2.2 },
    ],
  },
  {
    id: 'paper_call', place: 'Hol', next: 'whose_joke',
    steps: [
      { say: 'nowak', line: 'all' },
      { say: 'pietro', line: 'coming', radio: true, important: true },
      { stage: { crew: 'paper', eyes: 'paper' } },
      { task: 'crew', at: 'paper' },
      { wait: 3 },
      { gathered: 45 },
      { done: 'crew' },
      { wait: 2 }, // they look at it. Nobody jokes
    ],
  },
  {
    id: 'whose_joke', place: 'Hol',
    steps: [
      { stage: { crew: 'paper', eyes: 'paper' } },
      { gathered: 20 },
      { say: ['ewa', 'tomek'], line: 'read' },
      { say: ['tomek', 'magda'], line: 'joke' },
      { if: { with_zbyszek: true }, say: ['ewa', 'magda', 'tomek'], line: 'yours_zbyszek' }, // first whoever owns the tape recorder…
      { if: { with_zbyszek: true }, say: 'zbyszek', line: 'not_mine' },
      { if: { with_zbyszek: undefined }, say: ['ewa', 'tomek'], line: 'yours_magda' },
      { if: { with_zbyszek: undefined }, say: 'magda', line: 'not_mine' },
      { stage: { eyes: null } },
      { if: { fake_signs: true }, say: ['ewa', 'magda'], line: 'you_sign' }, // …then you
      { if: { fake_signs: false }, say: ['ewa', 'magda'], line: 'you_plain' },
      { say: 'nowak', line: 'not_me' },
      { if: { heard: 'insist', with_ewa: true }, say: ['tomek', 'magda'], line: 'insist' }, // whoever said it was the pipes (hall_song) begins to believe you…
      { if: { heard: 'insist', with_ewa: undefined }, say: ['magda', 'tomek'], line: 'insist' }, // …without Ewa it was Tomek who had heard the singing, and Magda who said it
      { if: { heard: 'doubt' }, say: ['tomek', 'zbyszek'], line: 'doubt' },
      { stage: { eyes: 'paper' } },
      { wait: 1.6 },
      { say: ['ewa', 'magda', 'tomek'], line: 'first' }, // the date
      { wait: 1.8 },
      { say: ['magda', 'tomek', 'ewa'], line: 'when' },
      { wait: 1.4 },
      { say: ['zbyszek', 'tomek', 'ewa'], line: 'no_papers' },
      { wait: 6 }, // nobody answers
      { choose: [
        { text: 'boss', set: { paper: 'boss' }, then: [{ say: ['zbyszek', 'magda', 'ewa'], line: 'fax' }] },
        { text: 'nobody', set: { paper: 'nobody' }, then: [{ say: ['tomek', 'ewa', 'zbyszek'], line: 'then_who' }] },
      ] },
      { wait: 1.5 },
    ],
  },
  {
    id: 'window_out', place: 'Hol', trigger: { after: 'whose_joke' },
    steps: [
      { say: ['tomek', 'ewa'], line: 'out' },
      { if: { window_boarded: undefined }, look: 'G', seconds: 1.5 }, // you have had the window in view all the time: a glance back at the gates
      { if: { window_boarded: undefined }, wait: 1.6 },
      { stage: { crew: 'boards', eyes: 'window' } }, // whoever said it goes first
      { task: 'window2', at: 'window' },
    ],
  },
  {
    id: 'boarded_window', place: 'Hol', trigger: { after: 'window_out', near: 'window', distance: 7, flag: { window_boarded: true } },
    steps: [
      { if: { curtains: 'open' }, task: 'window2', at: 'window' }, // a cassette from the middle of it: not yet the door
      { stage: { crew: 'boards', eyes: 'window' } },
      { gathered: 20 },
      { if: { curtains: 'shut' }, wait: 0.8 },
      { if: { curtains: 'shut' }, say: ['magda', 'ewa'], line: 'who_shut' },
      { if: { curtains: 'shut' }, say: ['zbyszek', 'tomek', 'ewa'], line: 'nobody' },
      { if: { curtains: 'shut' }, wait: 1.6 }, // who is going to touch them?
      { if: { curtains: 'shut' }, look: 'window', seconds: 1 },
      { act: 'unveil' },
      { until: { unveiled: true } }, // at once, when they are open already (an older cassette)
      { act: 'shock' }, // nobody says a word
      { wait: 3.4 },
      { say: ['magda', 'ewa'], line: 'were_not', whisper: true },
      { say: ['zbyszek', 'tomek', 'ewa'], line: 'inside' },
      { if: { entry: 'C' }, say: ['zbyszek', 'magda'], again: true, line: 'delivery' },
      { if: { entry: 'C' }, act: 'delivery' },
      { act: 'pull' },
      { wait: 4.4 },
      { say: ['tomek', 'ewa'], again: true, line: 'stuck' },
      { say: ['ewa', 'magda'], line: 'burnt' },
      { done: 'window2' },
      { if: { entry: 'B' }, wait: 1.2 },
      { if: { entry: 'B' }, say: ['magda', 'tomek', 'ewa'], line: 'wired' },
      { if: { entry: 'B' }, say: ['ewa', 'zbyszek'], line: 'our_hole' },
      { if: { entry: 'C' }, gathered: 24 },
      { if: { entry: 'C' }, say: ['zbyszek', 'magda'], again: true, line: 'chain' },
    ],
    sets: { out: 'none' }, // there is no way out
  },
  { // a hand of blood on the front door. It fits the one who stands beside you, and there is nothing on theirs (print.js). Older cassettes that are already further leave it out
    id: 'door_hand', place: 'Hol', trigger: { after: 'boarded_window', flag: { embers: undefined, hand_print: undefined } },
    steps: [
      { wait: 1.2 },
      { stage: { eyes: 'door' } },
      { look: 'door', seconds: 1 },
      { act: 'to_blood' }, // lead: whoever is not hurt walks to the door and holds the light on it; you go and look
      { task: 'handle', at: 'door' },
      { until: { blood_seen: true } },
      { if: { lead: 'baza' }, say: 'baza', line: 'blood' }, { if: { lead: 'piwnica' }, say: 'piwnica', line: 'blood' },
      { if: { entry: 'A', hurt: 'magda' }, say: 'magda', line: 'mine' },
      { if: { entry: 'A', hurt: 'ewa' }, say: 'ewa', line: 'mine' },
      { if: { entry: 'A', hurt: 'tomek' }, say: 'tomek', line: 'mine' },
      { say: 'nowak', line: 'whose' },
      { wait: 2 },
      { if: { lead: 'baza' }, say: 'piwnica', line: 'paint' }, { if: { lead: 'piwnica' }, say: 'baza', line: 'paint' },
      { wait: 1.8 }, // nobody laughs, nobody answers
      { hand: 'print', label: 'hand', auto: 8, took: 'try_hand' },
      { if: { try_hand: true }, act: 'hand_try' },
      { if: { try_hand: true }, until: { tried: true } },
      { act: 'hand_fits' },
      { until: { hand_fits: true } },
      { say: 'pietro', line: 'own', whisper: true },
      { act: 'hand_turn' },
      { wait: 2.6 },
      { say: 'pietro', line: 'clean', whisper: true },
      { wait: 0.8 },
      { if: { lead: 'baza' }, say: 'baza', line: 'away' }, { if: { lead: 'piwnica' }, say: 'piwnica', line: 'away' },
      { act: 'hand_down' },
      { wait: 1.6 },
      { done: 'handle' },
    ],
    sets: { hand_print: true },
  },
  {
    id: 'embers', place: 'Hol', trigger: { after: 'door_hand', flag: { hand_print: true }, delay: 3 },
    steps: [
      { set: { embers: true } },
      { wait: 6 }, // …somewhere below
      { say: ['tomek', 'ewa'], line: 'hear', radio: true, important: true },
      { say: ['ewa', 'magda', 'zbyszek'], line: 'below', radio: true, important: true },
      { say: 'baza', line: 'cams', radio: true, important: true },
      { say: 'piwnica', line: 'with_you', radio: true, important: true },
      { act: 'release' },
      { walk: 'baza', to: 'base_in', pace: 1.5 }, { walk: 'piwnica', to: 'base_two', pace: 1.4 }, { follow: 'pietro' }, // nobody stays in the hall
      { task: 'fire', at: 'boiler_door' },
      { wait: 0.8 },
      { say: 'pietro', line: 'behind', radio: true, important: true },
    ],
  },
  {
    id: 'child_hands', place: 'Piwnica', trigger: { after: 'embers', near: 'marks', distance: 9, flag: { marks: true, mate_in: true, fire_out: undefined, gates: undefined } },
    steps: [
      { stay: 'pietro' },
      { act: 'marks' }, // the torch of the other one finds the wall
      { wait: 2.6 },
      { if: { told_prints: false }, say: 'pietro', line: 'nothing', radio: true, important: true },
      { if: { told_prints: true }, wait: 1.6 }, // …or just says nothing
      { follow: 'pietro' },
    ],
  },
  {
    id: 'boiler_open', place: 'Piwnica', trigger: { after: 'embers', hand: 'boiler_door', label: 'hand', flag: { boiler: false } },
    steps: [
      { act: 'boiler' }, // the light and the sound are gone in the same moment
      { done: 'fire' },
      { wait: 2.5 },
      { task: 'furnace', at: 'furnace' },
    ],
  },
  {
    id: 'cold_furnace', place: 'Piwnica', trigger: { after: 'boiler_open', near: 'furnace', distance: 2.5 },
    steps: [
      { look: 'furnace', seconds: 1.1 }, // the frost, and what lies in the ash. Nobody says a word about it
      { wait: 4.5 },
      { if: { mate_in: true }, say: 'pietro', line: 'cold', radio: true, important: true },
      { if: { mate_in: undefined }, say: 'nowak', line: 'cold_me' }, // you have run ahead: nobody else could know
      { done: 'furnace' },
      { task: 'back_crew', at: 'base' },
    ],
    sets: { gates_due: true }, // they open when you are back at the base and look elsewhere
  },
  {
    id: 'ballroom_open', place: 'Baza', trigger: { after: 'cold_furnace', flag: { gates: true } },
    steps: [
      { done: 'back_crew' },
      { wait: 0.8 },
      { say: 'baza', line: 'open', radio: true, important: true },
      { wait: 1.8 },
      { say: 'baza', line: 'nobody', radio: true, important: true },
      { task: 'rewind', at: 'monitor' },
    ],
  },
  { id: 'gates_rewind', place: 'Baza', trigger: { after: 'ballroom_open', flag: { sitting: true, seen_gates_open: undefined, gates_skip: undefined } }, steps: [{ say: 'baza', line: 'rewind', radio: true, important: true }] },
  {
    id: 'gates_seen', place: 'Baza', trigger: { after: 'ballroom_open', flag: { seen_gates_open: true, gates_skip: undefined } },
    steps: [
      { done: 'rewind' },
      { wait: 1.2 },
      { say: 'nowak', line: 'nobody' },
      { say: 'piwnica', line: 'paper_gone', radio: true, important: true },
      { wait: 1.4 },
      { say: 'pietro', line: 'exit', radio: true, important: true },
    ],
  },
  { id: 'gates_skipped', place: 'Sala balowa', trigger: { after: 'ballroom_open', enter: 'Sala balowa', flag: { seen_gates_open: undefined } }, steps: [{ done: 'rewind' }], sets: { gates_skip: true } }, // went in without rewinding
  // ---------- the ballroom (docs/SCENY.md 14–16; ballroom.js): two of them come along ----------
  {
    id: 'ballroom_walk', place: 'Baza', trigger: { after: 'gates_seen', flag: { to_ballroom: undefined } },
    steps: [
      { wait: 0.8 },
      { say: 'piwnica', line: 'together', radio: true, important: true },
      { say: 'baza', line: 'stay', radio: true, important: true },
      { follow: 'pietro' }, { follow: 'piwnica' },
      { task: 'ballroom', at: 'dance' },
    ],
    sets: { to_ballroom: true },
  },
  {
    id: 'ballroom_alone', place: 'Sala balowa', trigger: { after: 'gates_skipped', flag: { to_ballroom: undefined } }, // you went ahead: they run after you
    steps: [
      { task: 'ballroom', at: 'dance' },
      { say: 'pietro', line: 'wait', radio: true, important: true },
      { follow: 'pietro' }, { follow: 'piwnica' },
    ],
    sets: { to_ballroom: true },
  },
  {
    id: 'ballroom_dolls', place: 'Sala balowa', trigger: { enter: 'Sala balowa', flag: { to_ballroom: true } },
    steps: [
      { until: { dolls_seen: true } }, // nobody says a word before your torch has found the first of them
      { done: 'ballroom', quiet: true }, // no tick and no beep over the first look at them
      { wait: 1.6 },
      { say: 'nowak', line: 'what' },
      { wait: 2.2 },
      { say: 'pietro', line: 'kids', radio: true, important: true },
      { wait: 2.4 },
      { say: 'piwnica', line: 'only', radio: true, important: true },
      { wait: 1 },
      { task: 'exit', at: 'exit' },
    ],
  },
  {
    id: 'fire_exit', place: 'Sala balowa', next: 'balloon', trigger: { after: 'ballroom_dolls', near: 'exit', distance: 2.4 },
    steps: [
      { done: 'exit' },
      { act: 'line_up' }, // all three with their backs to the room
      { look: 'exit', seconds: 1 },
      { wait: 1.4 },
      { choose: [
        { text: 'shoulder', silent: true, set: { exit_try: 'shoulder' }, then: [{ act: 'shoulder' }, { wait: 3.6 }] },
        { text: 'kick', silent: true, set: { exit_try: 'kick' }, then: [{ act: 'kick' }, { wait: 3.9 }] },
        { text: 'call', silent: true, set: { exit_try: 'call' }, then: [{ say: 'nowak', line: 'help' }, { act: 'call' }, { wait: 4.6 }] },
      ] },
      { say: 'pietro', line: 'welded', radio: true, important: true },
    ],
  },
  {
    id: 'balloon', place: 'Sala balowa',
    steps: [
      { act: 'let_go' }, // as soon as nobody looks…
      { look: 'exit', seconds: 1.5 }, // …and now nobody does
      { wait: 4 },
      { until: { balloon: true } },
      { act: 'squeak' },
      { until: { balloon_seen: true } },
      { wait: 1.8 },
      { say: 'nowak', line: 'who' },
      { wait: 0.8 },
      { say: 'pietro', line: 'react', radio: true, important: true },
      { say: 'piwnica', line: 'react_too', radio: true, important: true },
      { say: 'baza', line: 'noise', radio: true, important: true },
      { act: 'leave' },
      { task: 'leave', at: 'outside' },
    ],
  },
  { id: 'doll_turned', place: 'Sala balowa', trigger: { after: 'balloon', enter: 'Sala balowa', near: 'G', distance: 5, flag: { doll_turned: true, first_half: undefined } }, steps: [{ say: 'pietro', line: 'she', radio: true, important: true }] },
  {
    id: 'half_end', place: 'Hol', trigger: { after: 'balloon', enter: 'Hol' }, // the end of the first half (main.js: ending)
    steps: [
      { act: 'outside' },
      { done: 'leave' },
      { wait: 3.5 },
    ],
    sets: { first_half: true },
  },
  // ---------- the second half (docs/AKT-2.md, scenes 17–23; kids.js) ----------
  { id: 'regroup', place: 'Hol', trigger: { flag: { first_half: true, second: undefined } }, steps: [{ act: 'home' }, { task: 'regroup', at: 'base' }], sets: { second: true } }, // cassettes from the end of the first half start here too
  {
    id: 'argument', place: 'Baza', trigger: { after: 'regroup', enter: 'Baza' },
    steps: [
      { done: 'regroup' },
      { wait: 5 }, // nobody says anything
      { say: 'baza', line: 'snow', radio: true, important: true },
      { say: ['magda', 'zbyszek', 'ewa'], line: 'placed', radio: true, important: true },
      { if: { paper: 'boss' }, say: ['ewa', 'magda', 'zbyszek'], line: 'boss', radio: true, important: true },
      { if: { paper: 'nobody' }, say: ['ewa', 'magda', 'zbyszek'], line: 'nobody', radio: true, important: true },
      { if: { paper: 'nobody' }, say: 'nowak', line: 'dunno' },
      { if: { heard: 'insist' }, say: ['tomek', 'magda'], line: 'insist', radio: true, important: true },
      { if: { heard: 'doubt' }, say: ['tomek', 'magda'], line: 'doubt', radio: true, important: true },
      { if: { turn_back: 'promise' }, say: ['magda', 'ewa', 'zbyszek'], line: 'promise', radio: true, important: true },
      { if: { turn_back: 'honest' }, say: ['magda', 'ewa', 'zbyszek'], line: 'honest', radio: true, important: true },
      { if: { turn_back: 'human' }, say: ['magda', 'ewa', 'zbyszek'], line: 'human', radio: true, important: true },
      { wait: 1.5 },
      { say: ['ewa', 'tomek', 'zbyszek'], line: 'police', radio: true, important: true },
      { say: ['zbyszek', 'magda', 'tomek'], line: 'phone', radio: true, important: true },
      { say: 'baza', line: 'deaf', radio: true, important: true },
      { say: ['magda', 'tomek', 'ewa'], line: 'break', radio: true, important: true },
      { say: ['zbyszek', 'ewa', 'tomek'], line: 'bars', radio: true, important: true },
      { say: 'pietro', line: 'ladder', radio: true, important: true },
      { choose: [
        { text: 'all', set: { base_stays: 'refused' }, then: [{ say: 'baza', line: 'no', radio: true, important: true }] },
        { text: 'stay', set: { base_stays: 'asked' }, then: [{ say: 'baza', line: 'talk', radio: true, important: true }] },
      ] },
      { follow: 'pietro' }, { follow: 'piwnica' },
      { task: 'ladder', at: 'ladder' },
    ],
  },
  {
    id: 'kids_corridor', place: 'Piętro 1', trigger: { after: 'argument', near: 'kids_door', distance: 5 },
    steps: [
      { set: { room101: true } }, // the door is pushed open
      { first: { seer: ['magda', 'tomek'] }, along: true }, // whoever will see something; the other one comes in with you
      { act: 'room' },
      { say: 'piwnica', line: 'theirs', radio: true, important: true },
      { task: 'room_101', at: 'drawings' },
    ],
  },
  {
    id: 'kids_room', place: 'Piętro 1', next: 'child_seen', trigger: { after: 'kids_corridor', enter: 'Pokój 101', near: 'drawings', distance: 5 },
    steps: [
      { act: 'room' },
      { done: 'room_101', quiet: true },
      { look: 'drawings', seconds: 1.2 },
      { wait: 4 }, // beds that are made, rucksacks, empty bags of costumes, what they have drawn
      { say: ['ewa', 'zbyszek', 'tomek', 'magda'], along: true, line: 'sunday', radio: true, important: true },
      { wait: 3 },
      { say: ['ewa', 'magda', 'tomek', 'zbyszek'], along: true, again: true, line: 'packed', radio: true, important: true },
      { if: { with_ewa: true, ewa_child: 'your_idea' }, say: ['ewa'], along: true, again: true, line: 'your_idea', radio: true, important: true }, // …what you said on the phone
      { wait: 8 }, // nothing else, for a while
    ],
  },
  {
    id: 'child_seen', place: 'Piętro 1',
    steps: [
      { if: { seer: undefined }, first: { seer: ['magda', 'tomek'] }, along: true }, // the answers call them by their name
      { act: 'child' },
      { say: ['magda', 'tomek'], along: true, line: 'there', radio: true, important: true },
      { if: { looked_down: undefined }, task: 'corridor', at: 'corridor' },
      { until: { looked_down: true } }, // you look down the corridor: nobody
      { done: 'corridor', quiet: true },
      { wait: 1.6 },
      { if: { seer: 'magda' }, say: ['ewa', 'zbyszek', 'tomek'], along: true, line: 'calm_magda', radio: true, important: true },
      { if: { seer: 'tomek' }, say: ['ewa', 'zbyszek'], along: true, line: 'calm_tomek', radio: true, important: true },
      { choose: [
        { text: 'believe', set: { believed_2: true }, then: [{ say: ['magda', 'tomek'], along: true, again: true, line: 'thanks', radio: true, important: true }] },
        { text: 'calm', set: { believed_2: false }, then: [{ say: ['magda', 'tomek'], along: true, again: true, line: 'fine', radio: true, important: true }] },
      ] },
      { wait: 1 },
      { say: 'baza', line: 'only_you', radio: true, important: true },
      { act: 'back' },
      { task: 'ladder', at: 'ladder' },
    ],
  },
  {
    id: 'ladder', place: 'Piętro 1', trigger: { after: 'child_seen', near: 'ladder', distance: 3.4 },
    steps: [
      { done: 'ladder' },
      { act: 'grate' },
      { look: 'ladder', seconds: 1.2 },
      { wait: 2.2 },
      { say: 'pietro', line: 'was_not', radio: true, important: true },
      { wait: 2.6 },
      { say: 'piwnica', line: 'welded', radio: true, important: true },
      { wait: 3.5 },
      { set: { signs_due: true } }, // behind their backs, on the walls they have just walked past
      { if: { signs_corridor: undefined }, look: 'ladder', seconds: 1.5 },
      { until: { signs_corridor: true } },
      { task: 'way_back', at: 'base' }, // you turn round, and see them
    ],
  },
  { id: 'signs_missed', place: 'Baza', trigger: { after: 'ladder', enter: 'Baza', flag: { signs_known: undefined } }, steps: [{ done: 'way_back', quiet: true }], sets: { signs_known: false, crying: true, cry: 'leave', girl_gone: true, cry_done: true } }, // ran off before all that: the night goes on without it
  {
    id: 'signs_seen', place: 'Piętro 1', trigger: { after: 'ladder', flag: { signs_known: true } },
    steps: [
      { done: 'way_back', quiet: true },
      { wait: 1.2 },
      { act: 'touch' },
      { if: { fake_signs: true }, say: 'piwnica', line: 'how_many', radio: true, important: true },
      { if: { fake_signs: true }, say: 'nowak', line: 'one' },
      { if: { fake_signs: false }, say: 'piwnica', line: 'never', radio: true, important: true },
      { wait: 1.4 },
      { say: 'pietro', line: 'wet', radio: true, important: true },
      { wait: 1.6 },
      { say: ['magda', 'tomek', 'zbyszek', 'ewa'], along: true, line: 'back', radio: true, important: true },
      { act: 'back' },
    ],
  },
  {
    id: 'crying', place: 'Piętro 1', trigger: { after: 'signs_seen' },
    steps: [
      { wait: 5 }, // you think that was it
      { set: { crying: true } },
      { wait: 4 },
      { say: ['tomek', 'ewa', 'magda'], along: true, line: 'someone', radio: true, important: true },
      { if: { cry_passed: undefined }, act: 'wait_out' },
      { if: { cry_passed: undefined }, say: ['zbyszek', 'magda', 'ewa', 'tomek'], along: true, line: 'dont', radio: true, important: true },
      { if: { cry_passed: undefined }, task: 'crying', at: 'cry' },
    ],
  },
  { id: 'cry_near', place: 'Piętro 1', trigger: { after: 'crying', enter: 'Pokój 102', near: 'cry', distance: 2.1, flag: { cry: undefined, cry_passed: undefined } }, steps: [{ wait: 0.8 }, { choose: [{ text: 'help', silent: true, set: { cry: 'help' }, next: 'cry_help' }, { text: 'leave', silent: true, set: { cry: 'leave' }, next: 'cry_leave' }], drop: ['cry_passed', 1] }] },
  { id: 'cry_passed', place: 'Piętro 1', next: 'cry_leave', trigger: { after: 'crying', flag: { cry: undefined, cry_passed: true } }, steps: [{ set: { cry: 'leave' } }] }, // walked past her door
  {
    id: 'cry_help', place: 'Piętro 1',
    steps: [
      { done: 'crying', quiet: true },
      { if: { room_dolls: undefined }, say: 'nowak', line: 'hey' },
      { if: { room_dolls: undefined }, act: 'cry_hush' }, // she stops
      { if: { room_dolls: undefined }, wait: 2.6 },
      { if: { room_dolls: undefined }, act: 'laugh' },
      { if: { room_dolls: undefined }, wait: 1.7 },
      { if: { room_dolls: undefined }, act: 'lights_out' },
      { if: { room_dolls: undefined }, wait: 6.2 }, // the dark; then the corner is empty. Turn round
      { say: ['zbyszek', 'magda', 'ewa', 'tomek'], along: true, line: 'out', radio: true, important: true },
      { act: 'back' },
      { task: 'way_back', at: 'base' },
    ],
  },
  {
    id: 'cry_leave', place: 'Piętro 1',
    steps: [
      { done: 'crying', quiet: true },
      { act: 'back' },
      { task: 'way_back', at: 'base' },
      { wait: 2.5 },
      { say: ['tomek', 'ewa', 'zbyszek', 'magda'], along: true, line: 'dont_turn', radio: true, important: true },
    ],
  },
  {
    id: 'hurry', place: 'Klatka', trigger: { flag: { cry_done: true }, delay: 15 }, // a breath on the stairs, without a word
    steps: [
      { say: 'baza', line: 'quick', radio: true, important: true },
      { task: 'way_back', at: 'base' },
    ],
  },
  {
    id: 'rewind_1', place: 'Baza', next: 'rewind_seen', trigger: { after: 'hurry', enter: 'Baza' },
    steps: [
      { done: 'way_back' },
      { act: 'home' },
      { if: { hall_known: undefined }, set: { gates_look: 'doll' } }, // as soon as nobody can see the hall
      { say: 'baza', line: 'rewind', radio: true, important: true },
      { until: { hall_doll: true } },
      { if: { hall_known: undefined }, task: 'rewind_k1', at: 'monitor' },
      { until: { hall_known: true } }, // on the tape, or you have met her in the hall
      { done: 'rewind_k1' },
    ],
  },
  {
    id: 'rewind_seen', place: 'Baza',
    steps: [
      { wait: 1 },
      { say: 'baza', line: 'minute', radio: true, important: true },
      { wait: 4 },
      { say: 'piwnica', line: 'still', radio: true, important: true },
      { choose: [
        { text: 'check', set: { checked_hall: true }, then: [{ say: 'baza', line: 'touch', radio: true, important: true }] },
        { text: 'nobody', set: { checked_hall: false }, then: [{ say: 'baza', line: 'must', radio: true, important: true }] },
      ] },
      { wait: 1 },
      { say: 'baza', line: 'keys', radio: true, important: true },
      { follow: 'pietro' }, { follow: 'piwnica' },
      { task: 'keys', at: 'bedroom' },
    ],
  },
  {
    id: 'occult_signs', place: 'Piętro 2', trigger: { after: 'rewind_seen', near: 'bedroom', distance: 3.4 },
    steps: [
      { done: 'keys' },
      { look: 'burnt', seconds: 1.2 },
      { set: { lift: 'up' } }, // on the gallery, where nobody is
      { wait: 3 },
      { say: ['ewa', 'magda', 'zbyszek', 'tomek'], along: true, line: 'burnt', radio: true, important: true },
      { if: { fake_signs: true }, say: ['tomek', 'ewa', 'magda'], along: true, again: true, line: 'same', radio: true, important: true },
      { if: { fake_signs: true }, say: ['zbyszek', 'magda'], line: 'made_up', radio: true, important: true }, // whoever had the spray
      { if: { fake_signs: true }, wait: 2.5 },
      { if: { fake_signs: false }, say: ['tomek', 'ewa', 'magda'], along: true, again: true, line: 'same_as', radio: true, important: true },
      { wait: 2 },
      { say: ['tomek', 'zbyszek'], again: true, line: 'occult', radio: true, important: true }, // the word is said for the first time
      { wait: 2.4 },
      { say: 'pietro', line: 'empty', radio: true, important: true },
      { choose: [
        { text: 'go', set: { filmed_signs: false } },
        { text: 'film', set: { filmed_signs: true }, then: [{ say: 'piwnica', line: 'bomb', radio: true, important: true }] },
      ] },
      { task: 'go_down', at: 'lift_up' },
    ],
  },
  {
    id: 'lift_plan', place: 'Piętro 2', next: 'lift_ride', trigger: { after: 'occult_signs', near: 'lift_up', distance: 7 },
    steps: [
      { set: { lift: 'up', aboard: undefined } },
      { done: 'go_down', quiet: true },
      { look: 'lift_up', seconds: 1 },
      { say: 'piwnica', line: 'lift', radio: true, important: true },
      { say: 'pietro', line: 'power', radio: true, important: true },
      { choose: [
        { text: 'go', set: { let_go: true }, then: [{ say: 'piwnica', line: 'first', radio: true, important: true }] },
        { text: 'come', set: { let_go: false }, then: [{ say: 'piwnica', line: 'two', radio: true, important: true }] },
      ] },
      { act: 'board' },
      { until: { aboard: true } },
    ],
  },
  {
    id: 'lift_ride', place: 'Piętro 2',
    steps: [
      { act: 'ride' },
      { follow: 'pietro' },
      { task: 'lift_down', at: 'lift_hall' },
      { wait: 2.5 },
      { say: 'piwnica', line: 'riding', radio: true, important: true },
      { wait: 3.5 },
      { say: 'piwnica', line: 'talk', radio: true, important: true }, // an ordinary sentence…
      { act: 'cut' }, // …and in the middle of it nothing
      { wait: 6 },
      { say: 'pietro', line: 'call', radio: true, important: true },
      { wait: 3 },
      { say: 'pietro', line: 'call2', radio: true, important: true },
    ],
  },
  {
    id: 'lift_empty', place: 'Hol', trigger: { after: 'lift_ride', near: 'lift_hall', distance: 4.5 },
    steps: [
      { done: 'lift_down', quiet: true },
      { wait: 1.2 },
      { if: { lift_taken: undefined }, act: 'lift_open' }, // by itself
      { if: { lift_taken: undefined }, wait: 4 },
      { if: { lift_taken: undefined }, task: 'lift_item', at: 'lift_item' },
      { if: { lift_taken: undefined }, hand: 'lift_item', label: 'hand', distance: 2.2 },
      { if: { lift_taken: undefined }, act: 'take' },
      { done: 'lift_item', quiet: true },
      { wait: 1.5 },
      { if: { lost: 'ewa' }, say: 'nowak', line: 'scarf' },
      { if: { lost: 'magda' }, say: 'nowak', line: 'token' },
      { if: { lost: 'tomek' }, say: 'nowak', line: 'rosary' },
      { if: { lost: 'zbyszek' }, say: 'nowak', line: 'flask' },
      { if: { lost: 'zbyszek', asked_zbyszek: false }, say: 'nowak', line: 'sober' },
      { wait: 4 },
      { if: { blame: 'lost', lost: 'magda' }, say: 'pietro', line: 'she_saw', radio: true, important: true },
      { if: { blame: 'lost', lost: 'tomek' }, say: 'pietro', line: 'he_saw', radio: true, important: true },
      { if: { blame: 'mate' }, say: 'pietro', line: 'now', radio: true, important: true },
      { wait: 1.5 },
      { say: 'baza', line: 'who', radio: true, important: true },
      { if: { lost: 'ewa' }, say: 'nowak', line: 'she' },
      { if: { lost: 'magda' }, say: 'nowak', line: 'she' },
      { if: { lost: 'tomek' }, say: 'nowak', line: 'he' },
      { if: { lost: 'zbyszek' }, say: 'nowak', line: 'he' },
      { task: 'to_base', at: 'base' },
    ],
  },
  {
    id: 'stairs_prints', place: 'Baza', trigger: { after: 'lift_empty', enter: 'Baza' },
    steps: [
      { set: { prints_up_due: true } }, // now: whoever waits on the stairs would keep them away
      { done: 'to_base', quiet: true },
      { walk: 'pietro', to: 'base_two', pace: 1.3 },
      { wait: 14 }, // two of them are left. Nobody knows what to say
      { say: 'baza', line: 'where', radio: true, important: true },
      { wait: 12 }, // no answer
      { say: 'baza', line: 'caught', radio: true, important: true },
      { say: 'pietro', line: 'maybe', radio: true, important: true },
      { task: 'stairs', at: 'stairs_up' },
      { walk: 'pietro', to: 'k2_place', pace: 1.6, wait: true },
      { set: { k2: 'dead' } }, // K2 comes along
      { say: 'pietro', line: 'tape', radio: true, important: true },
      { follow: 'pietro' },
    ],
  },
  {
    id: 'to_attic', place: 'Klatka', trigger: { after: 'stairs_prints', flag: { prints_up_seen: true } },
    steps: [
      { done: 'stairs', quiet: true },
      { wait: 1.6 },
      { say: 'pietro', line: 'feet', radio: true, important: true },
      { wait: 2.5 },
      { say: 'pietro', line: 'up', radio: true, important: true },
      { task: 'attic', at: 'attic_in' },
    ],
  },
  { // all the walkie-talkies at once (omens.js); nobody says a word about it
    id: 'radios_sing', place: 'Klatka', trigger: { after: 'to_attic', near: 'attic_door', distance: 3.2, flag: { sing_due: true } },
    steps: [{ act: 'sing' }, { until: { sang: true } }],
  },
  {
    id: 'attic_camera', place: 'Strych', trigger: { after: 'to_attic', near: 'attic_in', distance: 4.2 },
    steps: [
      { done: 'attic' },
      { walk: 'pietro', to: 'k2_attic', pace: 1.4, wait: true },
      { wait: 1.6 },
      { set: { k2_attic: true, k2: 'live' } },
      { say: 'baza', line: 'have', radio: true, important: true },
      { follow: 'pietro' },
    ],
  },
  // ---------- v0.16: the fall, the smear, the tapes, alone (AKT-2.md, scenes 24–28). Flags: fall.js ----------
  {
    id: 'attic_fall', place: 'Strych', next: 'fall_voice', trigger: { after: 'attic_camera' }, // also from a cassette that ended with the attic (v0.15)
    steps: [
      { if: { fell: undefined }, wait: 5 },
      { if: { fell: undefined }, say: 'baza', line: 'rail', radio: true, important: true },
      { if: { fell: undefined }, task: 'rail', at: 'rail_you' },
      { if: { fell: undefined }, walk: 'pietro', to: 'rail', pace: 1.3, wait: true },
      { if: { fell: undefined }, act: 'at_rail' },
      { if: { fell: undefined }, until: { at_rail: true } }, // you are there too
      { done: 'rail', quiet: true },
      { if: { fell: undefined }, say: 'pietro', line: 'seen', radio: true, important: true },
      { if: { fell: undefined }, say: 'baza', line: 'stay', radio: true, important: true },
      { if: { fell: undefined }, set: { fall_due: true } },
      { until: { fell: true } },
      { wait: 3.6 }, // nothing at all
    ],
  },
  {
    id: 'fall_voice', place: 'Strych', next: 'dragged', cut: ['on_stairs', 'dragged'], // whoever runs down hears less
    steps: [
      { say: 'baza', line: 'what', radio: true, important: true },
      { say: 'nowak', line: 'name' },
      { wait: 1.4 },
      { say: 'pietro', line: 'here', voice: 'hall' }, // really from down there…
      { wait: 0.8 },
      { say: 'pietro', line: 'leg', radio: true, important: true }, // …and only then over the radio
      { if: { trust_magda: 'doubt' }, say: 'pietro', line: 'doubted', radio: true, important: true }, // only Magda has these words
      { say: 'baza', line: 'slipped', radio: true, important: true },
      { say: 'baza', line: 'near', radio: true, important: true },
      { say: 'nowak', line: 'turned', radio: true, important: true },
      { task: 'wounded', at: 'landing' },
      { choose: [{ text: 'go', set: { went_down: 'for_them' } }, { text: 'stay', set: { went_down: 'base_stays' } }], drop: ['on_stairs', 0] },
    ],
  },
  {
    id: 'dragged', place: 'Klatka', next: 'taken', cut: ['cut_short', 'taken'], // before the landing comes into sight
    steps: [
      { task: 'wounded', at: 'landing' },
      { say: 'pietro', line: 'talk', radio: true, important: true }, // it breaks off in the middle: by itself, or as soon as you could see
    ],
  },
  {
    id: 'taken', place: 'Klatka',
    steps: [
      { act: 'drag' },
      { wait: 1.8 },
      { say: 'baza', line: 'name', radio: true, important: true },
      { act: 'rustle' },
      { wait: 4.5 },
    ],
  },
  {
    id: 'landing', place: 'Klatka', trigger: { after: 'taken', flag: { at_landing: true } },
    steps: [
      { done: 'wounded', quiet: true },
      { wait: 3 },
      { say: 'baza', line: 'what', radio: true, important: true },
      { say: 'nowak', line: 'torch', radio: true, important: true },
      { task: 'trail', at: 'wardrobe' },
    ],
  },
  {
    id: 'same_finger', place: 'Klatka', trigger: { after: 'landing', flag: { print_seen: true } }, // the hand of the front door, where the smear begins: only for whoever shines at it (fall.js)
    steps: [{ say: 'nowak', line: 'same' }],
  },
  {
    id: 'trail_ends', place: 'Piwnica', trigger: { after: 'landing', near: 'wardrobe', distance: 3.4 },
    steps: [
      { done: 'trail', quiet: true },
      { wait: 2.2 },
      { say: 'nowak', line: 'no_way' },
      { wait: 1.2 },
      { say: 'baza', line: 'back', radio: true, important: true },
      { choose: [
        { text: 'look', silent: true, set: { wardrobe_checked: true }, then: [{ look: 'wardrobe', seconds: 1.4 }, { wait: 3.2 }] }, // empty; an ordinary back
        { text: 'cams', set: { wardrobe_checked: false } },
      ] },
      { task: 'to_base', at: 'base' }, // …and the way there is quiet
    ],
  },
  {
    id: 'tapes', place: 'Baza', next: 'tape_k2', trigger: { after: 'trail_ends', enter: 'Baza' },
    steps: [
      { done: 'to_base', quiet: true },
      { wait: 1.5 },
      { say: 'baza', line: 'waited', radio: true, important: true },
    ],
  },
  {
    id: 'tape_k2', place: 'Baza', next: 'tape_k3',
    steps: [
      { act: 'tape_k2' },
      { task: 'tape_k2', at: 'monitor' },
      { until: { seen_fall_k2: true } },
      { done: 'tape_k2', quiet: true },
      { wait: 1 },
      { say: 'baza', line: 'no', radio: true, important: true },
      { wait: 1.2 },
    ],
  },
  {
    id: 'tape_k3', place: 'Baza', next: 'tape_k1',
    steps: [
      { act: 'tape_k3' },
      { task: 'tape_k3', at: 'monitor' },
      { until: { seen_fall_k3: true } },
      { done: 'tape_k3', quiet: true },
      { wait: 1 },
      { say: 'baza', line: 'who', radio: true, important: true },
      { wait: 1.2 },
    ],
  },
  {
    id: 'tape_k1', place: 'Baza', next: 'tape_k4',
    steps: [
      { act: 'tape_k1' },
      { task: 'tape_k1', at: 'monitor' },
      { until: { seen_fall_k1: true } },
      { done: 'tape_k1', quiet: true },
      { wait: 1 },
      { say: 'baza', line: 'down', radio: true, important: true },
      { wait: 1.2 },
    ],
  },
  {
    id: 'tape_k4', place: 'Baza',
    steps: [
      { act: 'tape_k4' },
      { task: 'tape_k4', at: 'monitor' },
      { until: { face: true } }, // five seconds of nothing, then her face (fall.js). It stays
      { done: 'tape_k4', quiet: true },
      { wait: 5 },
      { set: { k4: 'dead' } },
      { wait: 1.6 },
      { act: 'base_slam' }, // behind your back
      { task: 'look_round', at: 'base_two' },
      { until: { sitting: undefined } },
      { done: 'look_round', quiet: true },
      { wait: 2.6 },
      { say: 'nowak', line: 'name' }, // to a chair
      { wait: 3.5 },
      { set: { alone: true } },
      { task: 'k4', at: 'crate' },
    ],
  },
  {
    id: 'phone', place: 'Hol', trigger: { after: 'tape_k4', flag: { hotel_phone: undefined }, hand: 'phone', label: 'pick' },
    steps: [
      { act: 'phone_up', set: { hotel_phone: 'answered' } },
      { wait: 2.8 },
      { if: { wife_call: 'ignored' }, say: 'child', line: 'mum', voice: 'phone' },
      { if: { wife_call: 'ignored' }, wait: 1.2 },
      { say: 'child', line: 'friday', voice: 'phone' },
      { choose: [{ text: 'soon', set: { told_child: 'soon' } }, { text: 'who', set: { told_child: 'who' } }] },
      { act: 'phone_hush' },
      { wait: 2.8 },
      { act: 'two_notes' },
      { wait: 2.2 },
      { look: 'cord', seconds: 1.5 },
      { wait: 2.6 },
      { act: 'phone_down' },
      { task: 'k4', at: 'crate' },
    ],
  },
  {
    id: 'cellar_doll', place: 'Piwnica', trigger: { after: 'tape_k4', near: 'crate', distance: 8 },
    steps: [
      { until: { doll_gone: true } }, // you have seen her, and looked away
      { done: 'k4', quiet: true },
      { wait: 3 },
    ],
  },
  // behind the wardrobe (bunker.js)
  { id: 'all_prints', place: 'Piwnica', trigger: { after: 'cellar_doll' }, steps: [{ task: 'last_prints', at: 'wardrobe' }] },
  {
    id: 'knock', place: 'Piwnica', trigger: { after: 'all_prints', near: 'wardrobe', distance: 3 },
    steps: [
      { if: { answered: undefined }, hand: 'wardrobe', label: 'hand', distance: 2.1 }, // (a cassette saved after the answer goes on from there)
      { if: { answered: undefined }, act: 'knock', wait: 1.6 },
      { if: { answered: undefined }, say: 'nowak', line: 'hollow' },
      { if: { answered: undefined }, act: 'answer' }, // four seconds of nothing; then the same three knocks from the other side
      { until: { answered: true } },
      { done: 'last_prints', quiet: true },
      { wait: 2.5 },
    ],
  },
  {
    id: 'push_back', place: 'Piwnica', trigger: { after: 'knock' }, // nobody hurries you
    steps: [
      { task: 'behind', at: 'wardrobe' },
      { if: { pushed: undefined }, hand: 'wardrobe', label: 'hand', distance: 2.1 },
      { if: { pushed: undefined }, act: 'push' },
      { done: 'behind', quiet: true },
      { wait: 1.8 },
      { task: 'tunnel', at: 'bunker_in' },
    ],
  },
  { id: 'under_hall', place: 'Tunel', trigger: { after: 'push_back', near: 'under_ball', distance: 2 }, steps: [{ say: 'nowak', line: 'under' }] },
  { id: 'bunker', place: 'Bunkier', trigger: { after: 'push_back', enter: 'Bunkier' }, steps: [{ done: 'tunnel', quiet: true }, { set: { in_bunker: true } }, { task: 'photo', at: 'photo' }] },
  {
    id: 'photo', place: 'Bunkier', trigger: { after: 'bunker', near: 'photo', distance: 3, flag: { struck: undefined } }, cut: ['struck', 'the_blow'],
    steps: [
      { hand: 'photo', label: 'hand', distance: 1.8 },
      { act: 'lift' }, // …and the song above breaks off
      { wait: 4 },
      { hand: 'photo', label: 'put', held: true },
      { act: 'lay' },
      { done: 'photo', quiet: true },
      { wait: 1.5 },
      { set: { photo_seen: true } },
      { task: 'names', at: 'hooks' },
    ],
  },
  {
    id: 'hooks', place: 'Bunkier', trigger: { after: 'photo', near: 'hooks', distance: 2.4, flag: { struck: undefined } }, cut: ['struck', 'the_blow'],
    steps: [{ wait: 5 }, { say: 'nowak', line: 'twenty' }, { set: { counted: true } }], // the last word
  },
  {
    id: 'the_blow', place: 'Bunkier', trigger: { flag: { struck: true } }, // it is black (bunker.js)
    steps: [{ done: 'names', quiet: true }, { done: 'photo', quiet: true }, { wait: 1.7 }, { act: 'snap' }, { wait: 1.5 }, { act: 'wake' }],
    sets: { title: PART },
  },
  { id: 'balcony_open', place: 'Sala balowa', trigger: { enter: 'Sala balowa' }, steps: [{ set: { balcony: true } }] },
];
