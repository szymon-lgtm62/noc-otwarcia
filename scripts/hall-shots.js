// node scripts/hall-shots.js [name …]: pictures of Act I (docs/AKT-1.md): 01–21 the entrance hall (ch. 1–4), 30–59 the cellar and the tune behind the gates (ch. 5–7), 844×390 as on a phone, in screenshots/hall/ (OUT=name: another folder there; W, H: another size). Run `vite build` first.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const only = process.argv.slice(2), out = `screenshots/${process.env.OUT || 'hall'}`, Z = ['magda', 'tomek', 'zbyszek'];
// name, where to begin (debug jumps: PL.debug.hall), what to do, one after another; the picture is taken at the end:
//   number = let so many seconds go by; { scene, choice: n } = play until this scene is on / it asks, and answer; { at: [x, z, yaw, pitch, floor] } = stand there; { until: text } = until this is said; walk: seconds ahead
const SHOTS = [
  ['01-in', 'entrance', [0.6]],
  ['02-hall', 'entrance', [{ walk: 1.6 }, 1.5]],
  ['03-slammed', 'entrance', [{ ask: 'enter_hall' }]],
  ['03a-door-look', 'entrance', [{ scene: 'enter_hall' }, 2.6]],
  ['04-tug', 'entrance', [{ ask: 'enter_hall' }, { pick: 0 }, { at: [31.5, 39.3, Math.PI, 0] }, 4]],
  ['05-ram-run', 'entrance', [{ ask: 'enter_hall' }, { pick: 0 }, { at: [31.5, 39.3, Math.PI, 0] }, 4, { hand: true }, 1.5 + 1.62]],
  ['06-ram-hit', 'entrance', [{ ask: 'enter_hall' }, { pick: 0 }, { at: [31.5, 39.3, Math.PI, 0] }, 4, { hand: true }, 1.5 + 1.84]],
  ['06a-ram-side', 'entrance', [{ ask: 'enter_hall' }, { pick: 0 }, { at: [31.5, 39.3, Math.PI, 0] }, 4, { hand: true }, 1.5 + 1.76, { from: [32.9, 1.6, 38.2], to: [30.9, 1.1, 40.6] }]],
  ['07-stuck', 'entrance', [{ ask: 'enter_hall' }, { pick: 0 }, { at: [31.5, 39.3, Math.PI, 0] }, 4, { hand: true }, { until: 'Zaklinowało' }, 0.6]],
  ['08-window', 'entrance', [{ ask: 'enter_hall' }, { pick: 1 }, 2, { at: [27.4, 33.6, 2.6, 0.05] }, { until: 'oknem' }, 0.6]],
  ['08a-window-near', 'entrance', [{ ask: 'enter_hall' }, { pick: 1 }, { at: [25.2, 35.3, Math.PI, 0.05] }, 1]],
  ['08b-boarded', 'entrance', [{ flag: ['window_boarded', true] }, { at: [25.2, 34.6, Math.PI, 0.05] }, 1]],
  ['09-luxury', 'entrance', [{ ask: 'enter_hall' }, { pick: 1 }, { at: [27, 34.4, 2.6, 0] }, { until: 'luksus' }, { at: [31.5, 35.6, 0, 0.12] }, 1]],
  ['10-children', 'entrance', [{ ask: 'enter_hall' }, { pick: 1 }, { at: [27, 34.4, 2.6, 0] }, { until: 'luksus' }, { at: [31.5, 34.6, 0, 0.04] }, { until: 'dzieci' }, 0.6, { at: [31.5, 34.6, 0, 0.04] }, 0.4]],
  ['11-bag', 'bag', [2, { at: [35.3, 35, -1.9, -0.05] }, 0.3]],
  ['12-tape', 'bag', [{ until: 'Co to jest' }, 0.5, { at: [35.8, 35.4, -1.75, -0.1] }, 0.2]],
  ['13-spray-ask', 'bag', [{ ask: 'tape' }]],
  ['14-paint', 'bag', [{ ask: 'tape' }, { pick: 0 }, { at: [27.8, 34.2, 1.7, 0.02] }, { sign: 0.45 }]],
  ['14a-paint-near', 'bag', [{ ask: 'tape' }, { pick: 0 }, { at: [25.4, 34.3, 1.75, 0.03] }, { sign: 0.72 }]],
  ['15-sign', 'split', [{ at: [27, 33.4, 1.9, 0.02] }, 0.6]],
  ['15a-sign-near', 'split', [{ at: [24.4, 35, 1.571, 0.02] }, 0.6]],
  ['16-split', 'split', [{ ask: 'split' }, 1]],
  ['16z-split', 'split', [{ ask: 'split' }, 1], { crew: Z }],
  ['17-going', 'split', [{ ask: 'split' }, { pick: 1 }, 7]],
  ['17a-gone', 'split', [{ ask: 'split' }, { pick: 1 }, 14]],
  ['18-monitor', 'cameras', [{ online: 'k4' }, 2]],
  ['19-wave', 'cameras', [{ ask: 'cams_online' }, { pick: 1 }, 1.6]],
  ['19a-ask', 'cameras', [{ ask: 'cams_online' }]],
  ['19z-wave', 'cameras', [{ ask: 'cams_online' }, { pick: 1 }, 1.6], { crew: Z, cellar: 'tomek' }],
  ['19b-wave-one', 'cameras', [{ ask: 'cams_online' }, { one: 2 }, { pick: 1 }, 1.6]],
  ['20-k1', 'cameras', [{ ask: 'cams_online' }, { pick: 1 }, 7, { one: 0 }, 1.5]],
  ['21-kept', 'cameras', [{ at: [44, 38.7, Math.PI - 0.1, -0.35] }, 0.5]],
  ['22-guard-door', 'cameras', [{ at: [38.9, 36.4, -1.45, 0.05] }, 0.5]],
  ['22a-guard-room', 'cameras', [{ at: [44.2, 37.2, -2.85, -0.12] }, 0.5]],
  ['22b-battery', 'cameras', [{ at: [46.2, 38.4, Math.PI, -0.6] }, 0.5]],
  ['22c-hooks', 'cameras', [{ at: [43.9, 38.6, Math.PI, 0] }, 0.5]],
  // ch. 5: K3, then K4 with the storage before anything has happened, and in snow
  ['30-k3', 'k3', [{ sit: 2 }, { until: 'przeciąg' }, 0.6]],
  ['31-k4', 'snow', [{ sit: -1 }, { until: 'Czyli wszystkie' }, 1]],
  ['31a-ajar', 'snow', [{ sit: -1 }, { on: 'wardrobe', tap: true }, 1.2]],
  ['31b-ask', 'snow', [{ sit: -1 }, { ask: 'k4_snow' }, 0.4]],
  ['31c-tape', 'snow', [{ sit: -1 }, { ask: 'k4_snow' }, { pick: 0 }, 4, { play: ['wardrobe_ajar', 1.2] }]],
  ['32-snow', 'snow', [{ sit: -1 }, { until: 'padła' }, 0.6]],
  // ch. 6: the stairs with the bulb, the storage from three sides, the cable
  ['33-bulb', 'cable', [{ at: [15.8, 26.6, 3.14, -0.45] }, 0.5]],
  ['33a-bulb-low', 'cable', [{ at: [16, 28.2, 3.3, -0.1, 0] }, 0.3]],
  ['34-store-door', 'cable', [{ at: [13.4, 32.6, 1.35, -0.12, 0] }, 0.5]],
  ['35-store-camera', 'cable', [{ at: [1.7, 33.2, -0.75, -0.12, 0] }, 0.5]],
  ['36-store-wardrobe', 'cable', [{ at: [8, 26, 3.14, -0.12, 0] }, 0.5]],
  ['36a-store-shelves', 'cable', [{ at: [8.6, 30.6, -0.85, -0.12, 0] }, 0.5]],
  ['36b-store-beds', 'cable', [{ at: [7.6, 30.4, 0.95, -0.12, 0] }, 0.5]],
  ['37-cable', 'cable', [{ at: [2, 33.6, 2.55, -0.2, 0] }, 0.5]],
  // the picture is back; the view turns to the prints by itself, close, and along them
  ['38-first', 'cable', [{ at: [2, 33.6, 2.55, -0.2, 0] }, 0.3, { hand: true }, { prints: 1 }, 2.2]],
  ['38a-third', 'cable', [{ at: [2, 33.6, 2.55, -0.2, 0] }, 0.3, { hand: true }, { prints: 3 }, 0.35]],
  ['38b-along', 'cable', [{ at: [2, 33.6, 2.55, -0.2, 0] }, 0.3, { hand: true }, { prints: 7 }, 0.1]],
  ['38c-end', 'cable', [{ at: [2, 33.6, 2.55, -0.2, 0] }, 0.3, { hand: true }, { prints: 14 }, 1.2]],
  // the prints, the wardrobe
  ['40-prints', 'wardrobe', [{ at: [2, 33.4, -0.95, -0.3, 0] }, 0.6]],
  ['40a-prints-near', 'wardrobe', [{ at: [6.5, 32.4, 0, -0.75, 0] }, 0.6]],
  ['40c-prints-close', 'wardrobe', [{ at: [7.6, 27.9, 0, -0.95, 0] }, 0.6]],
  ['40b-prints-end', 'wardrobe', [{ at: [7.9, 27.4, 0, -0.45, 0] }, 0.6]],
  ['41-shut', 'wardrobe', [{ at: [8, 26.3, 0, 0, 0] }, 0.6]],
  ['42-hand', 'wardrobe', [{ at: [8, 25.4, 0, 0, 0] }, 0.3, { hand: true }, 1.25]],
  ['43-jerk', 'wardrobe', [{ at: [8, 25.4, 0, 0, 0] }, 0.3, { hand: true }, 1.58]],
  ['44-empty', 'wardrobe', [{ at: [8, 25.4, 0, 0, 0] }, 0.3, { hand: true }, 2.6]],
  ['45-ask', 'wardrobe', [{ at: [8, 25.4, 0, 0, 0] }, 0.3, { hand: true }, { ask: 'wardrobe_ask' }]],
  // the cigarette
  ['50-cig', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 0.85]],
  ['51-touch', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 2.55]],
  ['51a-drag', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 3.5]],
  ['51b-smoke', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 4.9]],
  ['52-blown', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 6.1]],
  ['52a-ember', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 7]],
  ['53-spark', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 7.74]],
  ['53a-ember', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 10.5]],
  ['54-marks', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 17.9]],
  ['54a-close', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 19.4]],
  ['54b-out', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 21.35]],
  ['54c-thrown', 'smoke', [{ at: [12.6, 32.6, -1.5, 0, 0] }, { scene: 'smoke' }, 0.3, { hand: true }, 21.95]],
  ['55-wall', 'song', [{ at: [12.6, 31.3, -1.45, -0.42, 0] }, 0.6]],
  // ch. 7
  ['56-hall', 'song', [{ walk: 1.2 }, { at: [24.6, 34.6, -0.6, 0.02] }, 2]],
  ['57-song', 'song', [{ walk: 1.2 }, { at: [31.5, 27, 0, 0] }, 5]],
  ['58-tape', 'song', [{ walk: 1.2 }, { at: [31.5, 21.8, 0, 0] }, { until: 'ladzie' }, { at: [37.2, 35.6, -1.75, -0.42] }, 0.6]],
  ['59-k1', 'k3', [{ sit: -1 }, 2]],
  ['59a-k1-one', 'k3', [{ sit: 0 }, 1.5]],
  // ch. 8: the newspaper, whose joke it is, the window
  ['60-k2-paper', 'paper', [{ walk: 1 }, { at: [45, 38.9, Math.PI, -0.3] }, { sit: 1 }, { until: 'Pod wrotami' }, 0.6]],
  ['60a-k2-grid', 'paper', [{ walk: 1 }, { at: [45, 38.9, Math.PI, -0.3] }, { sit: -1 }, 1.5]],
  ['61-paper-floor', 'paper', [{ at: [45, 38.9, Math.PI, -0.3] }, 3, { at: [31.6, 24.6, 0, -0.25] }, 1]],
  ['62-page', 'paper', [{ at: [45, 38.9, Math.PI, -0.3] }, 3, { at: [31.7, 22, 0, -0.5] }, { until: 'Pod wrotami' }, 7, { hand: true }, 3.5]],
  ['62a-page-side', 'paper', [{ at: [45, 38.9, Math.PI, -0.3] }, 3, { at: [31.7, 22, 0, -0.5] }, { until: 'Pod wrotami' }, 7, { hand: true }, 0.35]],
  ['63-coming', 'joke', [{ at: [31.9, 22, Math.PI - 0.6, 0] }, 14]],
  ['64-joke', 'joke', [{ at: [32.1, 24.6, 0.06, -0.06] }, { until: 'głupi żart' }, 1.2]],
  ['64z-joke', 'joke', [{ at: [32.1, 24.6, 0.06, -0.06] }, { until: 'Torba' }, 1.4], { crew: Z }],
  ['65-who', 'joke', [{ at: [32.1, 24.6, 0.06, -0.06] }, { until: 'wydrukowali' }, 1.2]],
  ['66-choice', 'joke', [{ at: [32.1, 24.6, 0.06, -0.06] }, { ask: 'whose_joke' }, 0.4]],
  ['66-shut', 'window', [{ at: [26.8, 32.2, 2.75, 0.03] }, { until: 'zasłonił' }, 0.8]],
  ['66a-grab', 'window', [{ at: [26.8, 32.8, 2.75, 0.03] }, { until: 'zasłonił' }, { drawn: [0, 0.02] }]],
  ['66b-half', 'window', [{ at: [26.8, 32.8, 2.75, 0.03] }, { until: 'zasłonił' }, { drawn: [0, 0.7] }]],
  ['66c-second', 'window', [{ at: [26.8, 32.8, 2.75, 0.03] }, { until: 'zasłonił' }, { drawn: [1, 0.3] }]],
  ['66d-shock', 'window', [{ at: [26.8, 32.2, 2.75, 0.03] }, { until: 'zasłonił' }, { drawn: [1, 1] }, 1.9]],
  ['67-boards', 'window', [{ at: [26.8, 32.2, 2.75, 0.03] }, { until: 'Tu nie było' }, 0.8]],
  ['68-pull', 'window', [{ at: [26.4, 33.2, 2.65, 0.03] }, { until: 'środka' }, 5]],
  ['68a-both', 'window', [{ at: [26.4, 33.2, 2.65, 0.03] }, { until: 'środka' }, 6.4]],
  ['69-far', 'hand', [{ on: 'blood_due' }, 5, { at: [31.4, 37.2, 3.1416, -0.05] }, 0.4]],
  ['69a-near', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, 0.4]],
  ['69b-yours', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, { wait: 'hand' }, { hand: true }, 3.2], { crew: ['ewa', 'tomek', 'zbyszek'], cellar: 'ewa' }],
  ['69c-comes', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, { live: ['they', 0.2] }]],
  ['69d-fits', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, { live: ['they', 0.0005] }, 1]],
  ['69e-fits-ewa', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, { live: ['they', 0.0005] }, 1], { crew: ['ewa', 'magda', 'tomek'], cellar: 'tomek', entry: 'B' }],
  ['69f-clean', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, { until: 'zadrapania' }, 0.4]],
  ['69g-behind', 'hand', [{ at: [31.4, 38.9, 3.1416, 0] }, { until: 'krew' }, { live: ['they', 0.0005] }, 1, { from: [32.9, 1.7, 39.2], to: [30.9, 1.3, 40.7] }]],
  ['69h-dry', 'gates', [{ at: [31.3, 39.6, 3.1416, -0.05] }, 0.5]],
  ['124c-wall', 'smear', [{ at: [17.1, 34.2, 3.1416, -0.08, 2] }, 0.6]],
  ['124d-stairs', 'smear', [{ at: [16.1, 31.3, -2.7, -0.15, 2] }, 0.6]],
  ['69b-wired', 'window', [{ at: [25.4, 34.2, 3.1, 0.03] }, { until: 'zadrutowana' }, { at: [24.9, 35.9, 3.14, -0.02] }, 2.5], { entry: 'B' }],
  ['69d-delivery', 'window', [{ at: [56, 37.4, -Math.PI / 2, -0.1] }, 0.6], { entry: 'C' }],
  ['69c-chain', 'window', [{ at: [26.8, 33.2, 2.75, 0.03] }, { until: 'cuch' }, 0.6], { entry: 'C' }],
  // nobody in the way (crew.js): the boiler room stands open the first time; a look back from a room with one way out; straight from the base to the gates
  ['70x-first-door', 'cable', [{ at: [7.5, 31.5, Math.PI, -0.05, 0] }, 1]],
  ['70y-first-inside', 'cable', [{ at: [7.5, 36.6, Math.PI, -0.2, 0] }, 1]],
  ['70z-boiler-back', 'gates', [{ at: [7.5, 33.4, Math.PI, 0, 0] }, 4, { at: [7.3, 38, 0, -0.05, 0] }, 4]],
  ['76x-room-back', 'ladder', [{ flag: ['room101', true] }, { at: [6, 32.6, 1.4, 0, 2] }, 3, { at: [4.5, 29.6, Math.PI, -0.05, 2] }, 4]],
  ['76y-to-gates', 'gates', [{ at: [45.3, 38.4, Math.PI, 0] }, { task: 'ballroom' }, 6, { at: [36, 31, 0.9, 0] }, 2]],
  // ch. 9: the embers, the cold furnace, the gates
  ['70-strip-far', 'boiler', [{ at: [12.6, 32.6, 1.3, -0.12, 0] }, 1.5]],
  ['71-strip', 'boiler', [{ at: [8, 32.2, 3.0, -0.25, 0] }, 1.2]],
  ['72-marks', 'fire', [{ until: 'za tob' }, { at: [15.6, 32.9, 1.5, 0, 0] }, 14, { at: [13.2, 32.9, 1.5, 0, 0] }, { walk: 2.6 }, { at: [9.6, 31.8, -1.45, -0.12, 0] }, { scene: 'child_hands' }, 2.8], { told: false }],
  ['73-door', 'boiler', [{ at: [7.5, 33.6, Math.PI, -0.05, 0] }, 1]],
  ['74-dark', 'boiler', [{ at: [7.5, 33.6, Math.PI, -0.05, 0] }, 1, { hand: true }, 1.4]],
  ['75-furnace', 'boiler', [{ at: [7.5, 33.6, Math.PI, 0, 0] }, 1, { hand: true }, 2.8, { at: [7.4, 37, Math.PI, -0.35, 0] }, 1.6]],
  ['75a-crown', 'boiler', [{ at: [7.5, 33.6, Math.PI, 0, 0] }, 1, { hand: true }, 2.8, { at: [7.5, 37.5, Math.PI, -0.75, 0] }, 1.6]],
  ['76-gates-k2', 'gates', [{ at: [45, 38.9, Math.PI, -0.3] }, { until: 'otwarte' }, 3, { sit: 1 }, 1]],
  ['80-threshold', 'ballroom', [{ at: [31.5, 22.3, 0, 0] }, 2.5]],
  ['80a-behind', 'ballroom', [{ at: [31.5, 27, 0, 0] }, 5, { walk: 7 }, { at: [31.5, 20, Math.PI, 0] }, 0.6]],
  ['81-first', 'ballroom', [{ at: [31.5, 19.4, 0, -0.02] }, 0.6]],
  ['82-what', 'ballroom', [{ at: [31.2, 18.4, 0.15, -0.06] }, { until: 'dzieje' }, 0.4]],
  ['83-kids', 'ballroom', [{ at: [31.2, 17.9, -0.75, -0.08] }, { until: 'z gazety' }, 0.4]],
  ['84-boy', 'ballroom', [{ at: [31.5, 11.5, 0, 0.02] }, { until: 'tylko lalki' }, 0.5]],
  ['85-stage', 'exit', [{ at: [35.5, 4.6, -2.5, -0.15] }, 1]],
  ['86-door-ask', 'exit', [{ at: [31.5, 2.7, 0, 0] }, { ask: 'fire_exit' }, 1.5]],
  ['87-shoulder', 'exit', [{ at: [31.5, 2.7, 0, 0] }, { ask: 'fire_exit' }, 1.5, { pick: 0 }, 0.42]],
  ['88-call', 'exit', [{ at: [31.2, 2.75, -0.3, 0] }, { ask: 'fire_exit' }, 2, { pick: 2 }, { until: 'Pomó' }, 0.6, { at: [31.0, 2.75, -0.5, -0.08] }, 2.3]],
  ['89-balloon', 'balloon', [{ at: [31.5, 1.9, 0, 0] }, 7.2, { at: [31.5, 1.9, Math.PI, 0.12] }, 0.9]],
  ['89a-balloon-up', 'balloon', [{ at: [31.5, 1.9, 0, 0] }, 7.2, { at: [31.5, 2.9, Math.PI, 0.2] }, 0.9]],
  ['89b-late', 'balloon', [{ at: [31.5, 1.9, 0, 0] }, 18, { at: [31.5, 1.7, Math.PI, 0.1] }, 0.5]],
  ['90-who', 'balloon', [{ at: [31.5, 1.9, 0, 0] }, 7.2, { at: [31.5, 1.9, Math.PI, 0.12] }, { until: 'Kto to' }, 0.4]],
  ['94-end', 'leave', [{ at: [31.5, 25, Math.PI, 0] }, 12]],
  ['91-out', 'leave', [{ at: [37, 7.6, 2.75, -0.05] }, 0.8]],
  ['92-she', 'leave', [{ at: [36, 5, 0, 0] }, 4, { at: [32.4, 17.4, 0.9, -0.03] }, { until: 'drug' }, 0.4]],
  ['93-her-near', 'leave', [{ at: [36, 5, 0, 0] }, 4, { at: [30.4, 13.9, 0.65, -0.1] }, 0.6]],
  ['77-gates-hall', 'gates', [{ at: [45, 38.9, Math.PI, -0.3] }, { until: 'otwarte' }, 3, { at: [31.5, 30, 0, 0] }, 1]],
  // AKT-2.md, scenes 17–23
  ['100-corridor', 'kids', [{ at: [12.6, 33, 1.571, 0, 2] }, 1.5]],
  ['101-room', 'kids', [{ at: [4.6, 30.6, 0.12, -0.08, 2] }, 0.6]],
  ['101a-room-side', 'kids', [{ at: [6.2, 25.2, 2.4, -0.15, 2] }, 0.6]],
  ['102-drawings', 'kids', [{ at: [3.5, 25.6, 0, -0.02, 2] }, 0.6]],
  ['103-grate', 'ladder', [{ at: [4.2, 33, 1.571, 0.02, 2] }, 0.6]],
  ['103a-grate-near', 'ladder', [{ at: [2.3, 33.1, 1.45, 0.05, 2] }, 3]],
  ['104-signs', 'signs', [{ at: [2.6, 33, -1.571, 0.05, 2] }, 1.2]],
  ['104a-signs-near', 'signs', [{ at: [7.4, 33.4, -0.5, 0.05, 2] }, 0.6]],
  ['104b-signs-few', 'signs', [{ at: [2.6, 33, -1.571, 0.05, 2] }, 1.2], { fake: false }],
  ['105-girl-door', 'cry', [{ at: [11.5, 31.2, -0.35, -0.12, 2] }, { flag: ['crying', true] }, 1.2]],
  ['105a-girl', 'cry', [{ flag: ['crying', true] }, { at: [11.6, 29.2, -2.1, -0.22, 2] }, 1.2]],
  ['106-ring', 'back', [{ at: [12.7, 30.2, 0.45, -0.08, 2] }, 0.6]],
  ['106a-ring-door', 'back', [{ at: [11.5, 31.4, 0, -0.08, 2] }, 0.6]],
  ['107-landing', 'back', [{ at: [16.2, 32.6, -2.5, 0.1, 2] }, 0.8]],
  ['108-tape', 'k1', [{ at: [45, 38.9, 3.1416, -0.3] }, { until: 'Cofnij' }, 3, { sit: 0 }, { tape: 'seen_hall_doll' }]],
  ['109-hall-doll', 'k1', [{ at: [45, 38.9, 3.1416, -0.3] }, { on: 'hall_doll' }, { at: [31.5, 37.6, 0, 0] }, 0.6]],
  ['109a-hall-doll-near', 'k1', [{ at: [45, 38.9, 3.1416, -0.3] }, { on: 'hall_doll' }, { at: [33.2, 34.9, 0.6, -0.08] }, 0.6]],
  ['110-burnt', 'burnt', [{ at: [52.8, 37.4, -1.1, 0.08, 3] }, 2.6, { at: [54.4, 36.2, -1.25, 0, 3] }, 0.3]],
  ['110a-burnt-up', 'burnt', [{ at: [55.4, 39.2, 0.5, 0.42, 3] }, 2.6, { at: [55, 40, 0.15, 0.5, 3] }, 0.3]],
  ['110b-cabinet', 'burnt', [{ at: [52.8, 38.9, 1.7, 0, 3] }, 2.6, { at: [52.9, 39.2, 1.571, 0, 3] }, 0.3]],
  ['111-lift', 'lift', [{ at: [36.6, 24.6, -0.9, 0, 3] }, 2.5]],
  ['112-board', 'lift', [{ at: [37.6, 23.4, -1.1, 0, 3] }, { ask: 'lift_plan' }, { pick: 0 }, 6.4]],
  ['113-empty', 'empty', [{ at: [37.6, 21.9, -1.45, -0.05] }, 7]],
  ['114a-ewa', 'empty', [{ at: [39.5, 22, -1.4, -0.75] }, 7], { crew: ['ewa', 'magda', 'tomek'], cellar: 'ewa' }],
  ['114b-magda', 'empty', [{ at: [39.5, 22, -1.4, -0.75] }, 7], { crew: ['ewa', 'magda', 'tomek'], cellar: 'magda' }],
  ['114c-tomek', 'empty', [{ at: [39.5, 22, -1.4, -0.75] }, 7], { crew: ['ewa', 'magda', 'tomek'], cellar: 'tomek' }],
  ['114d-zbyszek', 'empty', [{ at: [39.5, 22, -1.4, -0.75] }, 7], { crew: Z, cellar: 'zbyszek' }],
  ['115-prints', 'attic', [{ at: [17.4, 32.6, 0.15, 0, 1] }, 0.6]],
  ['115a-prints-near', 'attic', [{ at: [18.8, 33.4, 0.9, -0.55, 1] }, 0.6]],
  ['115c-prints-steps', 'attic', [{ at: [16, 31.6, 0, 0, 1] }, 0.6]],
  ['115d-prints-climb', 'attic', [{ at: [16, 29.4, 0, -0.45, 1] }, 0.6]],
  ['115b-door', 'attic', [{ at: [18.4, 33.1, 1.571, -0.3, 4] }, 0.6]],
  ['116-attic', 'attic', [{ at: [12.8, 33, 1.571, 0, 4] }, 1.5]],
  // scenes 24–28 (AKT-2.md): the railing, the landing, the smear, the tapes, the telephone, the one in front of the lens
  ['120-rail', 'rail', [{ at: [16.2, 33.4, -0.75, -0.05, 4] }, { until: 'Widać mnie' }, 0.6]],
  ['121-broken', 'fallen', [{ at: [17.5, 32.6, 0, -0.45, 4] }, 0.8]],
  ['122-going', 'fallen', [{ ask: 'fall_voice' }]],
  ['123-half', 'smear', [{ at: [16, 26, 3.14, -0.45, 2] }, 0.4]],
  ['124-landing', 'smear', [{ at: [16.1, 31.4, -2.3, -0.4, 2] }, 0.6]],
  ['124a-shoe', 'smear', [{ at: [18.4, 31.3, 3.3, -0.6, 2] }, 0.6]],
  ['125-smear', 'smear', [{ at: [18.6, 33.4, -0.9, -0.5, 2] }, 0.6]],
  ['126-smear-hall', 'smear', [{ at: [16, 31.4, -1.9, -0.45, 1] }, 0.6]],
  ['127-smear-store', 'smear', [{ at: [13, 33, 1.5, -0.35, 0] }, 0.6]],
  ['128-smear-end', 'smear', [{ at: [7.8, 27.4, 0, -0.3, 0] }, 0.6]],
  ['130a-k2', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { task: 'tape_k2' }, { sit: 1 }, { play: ['fall_k2', 2] }]],
  ['130b-k2-push', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { task: 'tape_k2' }, { sit: 1 }, { play: ['fall_k2', 6.2] }]],
  ['130c-k2-she', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { task: 'tape_k2' }, { sit: 1 }, { play: ['fall_k2', 8.2] }]],
  ['131-k3', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { flag: ['seen_fall_k2', true] }, { task: 'tape_k3' }, { sit: 2 }, { play: ['fall_k3', 4.8] }]],
  ['131a-k3-pull', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { flag: ['seen_fall_k2', true] }, { task: 'tape_k3' }, { sit: 2 }, { play: ['fall_k3', 8.5] }]],
  ['132-k1', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { flag: ['seen_fall_k2', true] }, { flag: ['seen_fall_k3', true] }, { task: 'tape_k1' }, { sit: 0 }, { play: ['fall_k1', 4.6] }]],
  ['133-k4', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { flag: ['seen_fall_k2', true] }, { flag: ['seen_fall_k3', true] }, { flag: ['seen_fall_k1', true] }, { task: 'tape_k4' }, { sit: 3 }, { play: ['fall_k4', 1] }]],
  ['133a-k4-face', 'tapes', [{ at: [45, 38.6, 3.1416, -0.2] }, { flag: ['seen_fall_k2', true] }, { flag: ['seen_fall_k3', true] }, { flag: ['seen_fall_k1', true] }, { task: 'tape_k4' }, { sit: 3 }, { play: ['fall_k4', 6.4] }]],
  ['134-chair', 'alone', [{ at: [44.6, 38.2, -2.6, -0.45] }, 0.6]],
  ['134z-chair', 'alone', [{ at: [44.6, 38.2, -2.6, -0.45] }, 0.6], { crew: Z, cellar: 'magda' }],
  ['135-phone', 'alone', [{ at: [37, 34.2, -1.571, -0.25] }, 1.2]],
  ['135a-cord', 'alone', [{ at: [37, 34.2, -1.571, -0.25] }, 1, { hand: true }, { ask: 'phone' }]],
  ['135b-cord', 'alone', [{ at: [36.95, 34.1, -1.571, -0.75] }, 1]],
  ['136-doll', 'doll', [{ at: [13.2, 33, 1.571, -0.1, 0] }, 0.6]],
  ['137-prints', 'knock', [{ at: [9.5, 30.8, 0.2, -0.35, 0] }, 0.6]],
  ['137a-prints-side', 'knock', [{ at: [11.5, 27.2, 1.1, -0.3, 0] }, 0.6]],
  ['138-ajar', 'knock', [{ at: [8.4, 25.6, 0.1, -0.05, 0] }, 1, { hand: true }, 14]],
  ['138a-open', 'tunnel', [{ at: [8.4, 25.9, 0, -0.05, 0] }, 1]],
  ['139-tunnel', 'tunnel', [{ at: [8.5, 21.6, 0, 0, 0] }, 1.5]],
  ['139a-tunnel-turn', 'tunnel', [{ at: [8.5, 11.6, -0.5, 0, 0] }, 1.5]],
  ['139b-tunnel-east', 'tunnel', [{ at: [14, 10.5, -1.571, 0, 0] }, 1.5]],
  ['139c-tunnel-back', 'tunnel', [{ at: [8.5, 19, 3.1416, 0, 0] }, 1]],
  ['140-bunker', 'bunker', [{ at: [25.6, 10.6, -1.571, 0, 0] }, 1.5]],
  ['140a-bunker-sacks', 'bunker', [{ at: [30, 10.8, -2.9, 0.1, 0] }, 1.5]],
  ['140b-sign', 'bunker', [{ at: [27.2, 11, -1.5, -0.55, 0] }, 1.5]],
  ['140c-back', 'bunker', [{ at: [36, 11.8, 1.3, 0, 0] }, 1.5]],
  ['140d-cabinets', 'bunker', [{ at: [35.6, 8, -1.571, 0, 0] }, 1.5]],
  ['141-table', 'photo', [{ at: [33.3, 10.5, -1.571, -0.55, 0] }, 1]],
  ['142-photo', 'photo', [{ at: [33.3, 10.5, -1.571, -0.4, 0] }, 1, { hand: true }, 3]],
  ['143-hooks', 'blow', [{ at: [31, 8.6, 0, -0.05, 0] }, 1]],
  ['143a-names', 'blow', [{ at: [30, 7.25, 0, -0.15, 0] }, 1]],
  ['136a-doll-near', 'doll', [{ at: [8.9, 32.4, 1.7, -0.15, 0] }, 0.4]],
  ['117-k2', 'attic', [{ flag: ['k2_attic', true] }, { flag: ['k2', 'live'] }, { at: [45, 38.9, 3.1416, -0.3] }, { sit: 1 }]],
];
const server = await preview({ preview: { port: 4178 } });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync(out, { recursive: true });
const todo = SHOTS.filter(([name]) => !only.length || only.some((x) => name.startsWith(x)));
await Promise.all(Array.from({ length: Math.min(+process.env.AT_ONCE || 3, todo.length) }, async () => { // four pages at once
const page = await browser.newPage({ viewport: { width: +process.env.W || 844, height: +process.env.H || 390 }, hasTouch: !process.env.W });
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('  console:', m.text().slice(0, 600)));
page.on('pageerror', (e) => { console.log('  error:', e.message, e.stack); process.exit(1); });
await page.goto(server.resolvedUrls.local[0] + '?debug', { timeout: 90000 });
await page.waitForFunction(() => window.__game?.ready);
await page.click('#menu [data-go=slots-new]');
await page.click('[data-slot="1"]');
await page.click('#menu [data-go=play]');
await page.waitForFunction(() => window.__game.state === 'play');
while (todo.length) {
  const [name, where, steps, o = {}] = todo.shift();
  const s = await page.evaluate(async ([where, steps, o]) => {
    const G = window.__game;
    G.debugPanel(false); G.pause(true); if (G.ended) G.stay();
    if (G.monitor.sitting) G.stand();
    G.toHall(where, o.crew, { cellar: o.cellar, entry: o.entry, told_prints: o.told, fake_signs: o.fake }); 
    const wait = (ok, max = 90) => { for (let i = 0; i < max * 10 && !ok(); i++) G.tick(0.1); return ok(); };
    let bad = '';
    const need = (ok, what) => { if (!ok) bad += ` !! ${what}`; };
    // walks to whatever the game waits for (stands near the target of the task)
    const near = { enter: [31.5, 35.5, 0], window: [27.5, 34, 2.6], bag: [35.3, 35, -1.9], sign: [27, 34, 2], gather: [31.5, 35, 0] };
    const follow = () => { const n = near[G.task?.id], p = G.pos(); if (n && !G.task.seen && Math.hypot(p.x - n[0], p.z - n[1]) > 2.5) G.teleport(n[0], n[1], n[2], 0, 1); };
    // in the base: whatever the task asks for
    const desk = () => {
      if (G.monitor.sitting) { const k = ['k1', 'k2', 'k3', 'k4'].findIndex((c) => G.sceneFlags[c] === 'live' && !G.sceneFlags['checked_' + c]); if (k >= 0 && G.monitor.one !== k) G.enlarge(k); return; } // a new picture: tapped
      const t = G.task?.id, on = t === 'computer' || t === 'program';
      G.teleport(on ? 46.6 : 45, 38.9, Math.PI - (on ? 0.1 : 0), -0.3, 1);
      if (document.querySelector('#choices [data-hand]')) G.action('hand');
    };
    for (const st of steps) {
      if (typeof st === 'number') G.tick(st);
      else if (st.walk) G.tick(st.walk, { moveY: 1 });
      else if (st.at) { const [x, z, yaw, pitch, f = 1] = st.at; G.teleport(x, z, yaw, pitch, f); G.tick(0.05); }
      else if ('sit' in st) { G.sit(); if (st.sit >= 0) G.enlarge(st.sit); for (let k = 0; k < 12; k++) { G.tick(0.3); await new Promise(requestAnimationFrame); } }
      else if (st.scene) need(wait(() => { follow(); return G.scene === st.scene; }), st.scene);
      else if (st.until) need(wait(() => { follow(); if (G.monitor.sitting) { desk(); if (st.past && G.choice) G.choose(0); } return G.subtitle.includes(st.until); }), st.until);
      else if (st.ask) need(wait(() => { if (G.monitor.sitting || st.ask === 'cams_online') desk(); else follow(); return G.scene === st.ask && G.choice; }, 120), st.ask);
      else if (st.online) need(wait(() => { if (G.sceneFlags[st.online] === 'live') return true; desk(); if (G.choice) G.choose(0); return false; }, 160), st.online);
      else if ('pick' in st) need(G.choose(st.pick), 'pick');
      else if (st.hand) need(G.action('hand') !== false, 'hand');
      else if (st.sign) need(wait(() => G.hall.sign >= st.sign, 40), 'sign');
      else if ('one' in st) G.enlarge(st.one);
      else if (st.tape) { G.wind(-1); for (let k = 0; k < 80 && G.monitor.wind; k++) { G.tick(0.25); await new Promise(requestAnimationFrame); } G.wind(0); for (let k = 0; k < 160 && !G.sceneFlags[st.tape]; k++) { G.tick(0.25); await new Promise(requestAnimationFrame); } }
      else if (st.play) { // the tape at so many seconds into a clip
        const [id, s] = st.play; for (const w of [-1, 1]) { G.wind(w); for (let k = 0; k < 90 && G.monitor.wind; k++) G.tick(0.1); G.wind(0); if (G.playing(id) !== null) break; }
        need(G.playing(id) !== null, id); for (let k = 0; k < 400 && !(G.playing(id) === null || G.playing(id) >= s); k++) { G.tick(0.1); await new Promise(requestAnimationFrame); } for (let k = 0; k < 6; k++) await new Promise((d) => setTimeout(d, 60));
      }
      else if (st.task) need(wait(() => G.task?.id === st.task, 40), st.task);
      else if (st.prints) need(wait(() => G.cellar.steps >= st.prints, 60), 'prints');
      else if (st.flag) G.setFlag(...st.flag);
      else if (st.on) need(wait(() => { if (st.tap) desk(); return G.sceneFlags[st.on]; }, 60), st.on);
      else if (st.live) need(wait(() => (G.fear.hand.live[st.live[0]] ?? 9) <= st.live[1], 90), 'live');
      else if (st.wait) need(wait(() => !G.subtitle && [...document.querySelectorAll('[data-hand]')].some((b) => b.offsetParent), 60), st.wait);
      else if (st.drawn) need(wait(() => G.fear.drawn[st.drawn[0]] >= st.drawn[1], 40), 'drawn');
      else if (st.from) G.view({ from: st.from, to: st.to, fov: 62 });
    }
    document.getElementById('hint').hidden = true;
    await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(d))));
    return { ...G.stats(), scene: G.scene, choice: G.choice, bad, sub: G.subtitle, task: G.task?.id };
  }, [where, steps, o]);
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' });
  console.log(`${name}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles, ${s.scene || ''} ${s.task || ''} ${s.choice || ''} "${s.sub}"${s.bad}`);
}
}));
await browser.close();
await new Promise((done) => server.httpServer.close(done));
process.exit(0);
