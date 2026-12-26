// The people of TV.pl who can go to the hotel: ONE entry per person, everything about them that is not a word (names and lines: pl.js; who is who: docs/POSTACIE.md).
//   role     their place in the hotel: 'baza', 'piwnica' or 'pietro'. null = none of their own: takes the role of whoever stayed at home
//   height   metres; jacket = its colour (dark, ordinary)
//   pitch    how high they speak (Hz): the murmur in the receiver until there are recordings
//   scarf, cap  colours of what else they wear (the cut of the clothes: OUTFIT in figure.js; the same on the street and in the hotel)
//   hair     colour and cut ('long', 'bun', 'short', 'thin') on the blurred photograph in their file
//   photo    later: a picture for the file, e.g. 'people/ewa.jpg' in public/assets/ (now drawn in code: computer.js)
//   model    later: a body, e.g. 'people/ewa.glb' or ['people/ewa.glb', 'people/ewa-walk.glb', 'people/ewa-idle.glb'] in public/assets/ (docs/MODELE.md); null = the one built in code (figure.js)
export const PEOPLE = {
  ewa: { role: 'baza', height: 1.66, jacket: 0xd2c4a6, scarf: '#c42420', pitch: 200, hair: ['#4a3226', 'bun'], photo: null, model: null },      // a long light coat, a red scarf
  magda: { role: 'piwnica', height: 1.62, jacket: 0x5a6440, pitch: 222, hair: ['#1c1918', 'short'], photo: null, model: null }, // an army jacket too big for her, a hood
  tomek: { role: 'pietro', height: 1.84, jacket: 0x2c3c66, cap: '#6c6f78', pitch: 132, hair: ['#54412c', 'short'], photo: null, model: null }, // a navy down jacket, a cap
  zbyszek: { role: null, height: 1.75, jacket: 0xb08e58, pitch: 98, hair: ['#a3a09a', 'thin'], photo: null, model: null },    // an old beige sheepskin, the bag of a cameraman
  pawel: { role: null, height: 1.78, jacket: 0x3f3f3f, pitch: 116, hair: ['#33281f', 'short'], photo: null, model: null },    // ill: never goes
};
