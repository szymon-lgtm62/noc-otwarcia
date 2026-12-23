// The people of TV.pl who can go to the hotel: ONE entry per person, everything about them that is not a word (names and lines: pl.js; who is who: docs/POSTACIE.md).
//   role     their place in the hotel: 'baza', 'piwnica' or 'pietro'. null = none of their own: takes the role of whoever stayed at home
//   height   metres; jacket = its colour (dark, ordinary)
//   pitch    how high they speak (Hz): the murmur in the receiver until there are recordings
//   hair     colour and cut ('long', 'bun', 'short', 'thin') on the blurred photograph in their file
//   photo    later: a picture for the file, e.g. 'people/ewa.jpg' in public/assets/ (now drawn in code: computer.js)
//   model    later: a body for the hotel, e.g. 'people/ewa.glb' (now the plain figure of crew.js, the same for all)
export const PEOPLE = {
  ewa: { role: 'baza', height: 1.66, jacket: 0x6a4236, pitch: 200, hair: ['#4a3226', 'bun'], photo: null, model: null },      // brown-red winter coat
  magda: { role: 'piwnica', height: 1.62, jacket: 0x4a5436, pitch: 222, hair: ['#1c1918', 'long'], photo: null, model: null }, // olive parka
  tomek: { role: 'pietro', height: 1.84, jacket: 0x343c4a, pitch: 132, hair: ['#54412c', 'short'], photo: null, model: null }, // grey-blue jacket
  zbyszek: { role: null, height: 1.75, jacket: 0x75684c, pitch: 98, hair: ['#a3a09a', 'thin'], photo: null, model: null },    // an old beige sheepskin
  pawel: { role: null, height: 1.78, jacket: 0x3f3f3f, pitch: 116, hair: ['#33281f', 'short'], photo: null, model: null },    // ill: never goes
};
