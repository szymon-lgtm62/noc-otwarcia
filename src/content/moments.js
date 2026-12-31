// The places Szymon can jump to while he tests (tester.js; the same list to read: docs/MOMENTY.md). One line = one moment, each at the beginning of an important scene.
//   n      = its number. It never changes: old notes point at it. A new moment between 12 and 13 is '12a'
//   name, words = what he can type to find it
//   go     = where to: ['office', scene], ['street', metres on the road], ['fence', scene, way], ['hall', id of MOMENTS in game.js]
//   on     = the moment has begun as soon as this scene begins; after = …as soon as it is over (one of these, when there are several)
// Every stage that adds or changes a scene brings this list and docs/MOMENTY.md up to date (npm run check compares them).
export const CHAPTERS = ['Biuro', 'Ulica', 'Płot', 'Hol', 'Kamery', 'Piwnica', 'Gazeta i okno', 'Kotłownia', 'Sala balowa', 'Piętro i dzieci', 'Winda i strych', 'Upadek', 'Bunkier'];
const m = (n, chapter, name, words, go, when) => ({ n, chapter, name, words, go, ...when });
export const MOMENTS = [
  m('1', 'Biuro', 'Papieros po ciemku', 'początek start zapalniczka', ['office', 'office_fire'], { on: ['office_fire'] }),
  m('2', 'Biuro', 'Szef wchodzi', 'słupki bomba rozmowa', ['office', 'office_boss'], { on: ['office_boss'] }),
  m('3', 'Biuro', 'Dzwoni żona', 'telefon kartka córka', ['office', 'office_phone'], { on: ['office_phone'] }),
  m('4', 'Biuro', 'Wybór ekipy', 'komputer teczki dzwonienie', ['office', 'office_crew'], { on: ['office_crew'] }),
  m('5', 'Ulica', 'Początek ulicy', 'śnieg zapalniczka latarnia', ['street', 0], { on: ['street_snow'] }),
  m('5a', 'Ulica', 'Plan', 'kamery akumulator krótkofalówki torba', ['street', 10.6], { on: ['street_plan'] }),
  m('6', 'Ulica', 'Człowiek w oknie', 'blok firanka światło', ['street', 38], { after: ['street_self'] }),
  m('7', 'Ulica', 'Hotel z daleka', 'zakręt wracamy szyld', ['street', 64], { on: ['street_corner', 'street_hotel'] }),
  m('8', 'Płot', 'Brama i wybór wejścia', 'litera neon świeczki', ['street', 104], { on: ['fence_gate'] }),
  m('9', 'Płot', 'Przez płot', 'brama wspinaczka krew', ['fence', 'fence_a', 'A'], { on: ['fence_a'] }),
  m('10', 'Płot', 'Dziura w siatce', 'cięcie nożyce drut', ['fence', 'fence_b', 'B'], { on: ['fence_b'] }),
  m('11', 'Płot', 'Od tyłu, przez dostawy', 'kłódka wytrych Magda', ['fence', 'fence_c', 'C'], { on: ['fence_c'] }),
  m('12', 'Hol', 'Drzwi się zatrzaskują', 'wejście przeciąg klamka', ['hall', 'entrance'], { on: ['arrive'] }),
  m('13', 'Hol', 'Torba na ladzie', 'magnetofon spray znak pentagram', ['hall', 'bag'], { after: ['hall_talk'] }),
  m('13a', 'Hol', 'Test krótkofalówek', 'radio melodia pusta kaseta', ['hall', 'radio'], { on: ['tune_talk'] }),
  m('14', 'Hol', 'Kto idzie do piwnicy', 'podział zadania ekipa', ['hall', 'split'], { after: ['radio_test'] }),
  m('15', 'Kamery', 'Pokój ochrony', 'akumulator monitor komputer baza program', ['hall', 'cameras'], { after: ['split'] }),
  m('16', 'Kamery', 'Drzwi na trójce', 'K3 huk trzask przeciąg', ['hall', 'k3'], { after: ['cams_online'] }),
  m('17', 'Kamery', 'Czwórka pada', 'K4 awaria sprzęt kabel śnieży', ['hall', 'snow'], { on: ['k4_snow'] }),
  m('18', 'Piwnica', 'Kabel i mokre ślady', 'kamera K4 stopy', ['hall', 'cable'], { after: ['k4_snow'] }),
  m('19', 'Piwnica', 'Szafa', 'pusta wieszaki', ['hall', 'wardrobe'], { after: ['wet_prints'] }),
  m('20', 'Piwnica', 'Papieros i pazury', 'zapalniczka chuchnięcie rysy ściana ogień', ['hall', 'smoke'], { after: ['wardrobe_ask'] }),
  m('21', 'Gazeta i okno', 'Melodia zza wrót', 'śpiew magnetofon rury', ['hall', 'song'], { after: ['smoke'] }),
  m('22', 'Gazeta i okno', 'Gazeta pod wrotami', 'zdjęcie data nagłówek', ['hall', 'paper'], { after: ['hall_song'] }),
  m('23', 'Gazeta i okno', 'Czyj to żart', 'kłótnia pierwszy stycznia', ['hall', 'joke'], { on: ['paper_call'] }),
  m('24', 'Gazeta i okno', 'Zasłony i zabite okno', 'deski zasłony szok', ['hall', 'window'], { after: ['whose_joke'] }),
  m('24a', 'Gazeta i okno', 'Dłoń na drzwiach', 'krew klamka odcisk palec ręka', ['hall', 'hand'], { after: ['boarded_window'] }),
  m('25', 'Kotłownia', 'Coś się pali', 'żar piwnica ogień', ['hall', 'fire'], { after: ['door_hand'] }),
  m('26', 'Kotłownia', 'Zimny piec', 'szron popiół drzwi', ['hall', 'boiler'], { after: ['embers'] }),
  m('27', 'Sala balowa', 'Droga do sali', 'wrota lalki wejście', ['hall', 'ballroom'], { after: ['ballroom_walk', 'ballroom_alone'] }),
  m('28', 'Sala balowa', 'Zaspawane wyjście', 'kurtyna scena drzwi', ['hall', 'exit'], { after: ['ballroom_dolls'] }),
  m('29', 'Sala balowa', 'Balon', 'sznurek chłopiec pisk', ['hall', 'balloon'], { on: ['balloon'] }),
  m('30', 'Piętro i dzieci', 'Kłótnia w bazie', 'policja drabina wina', ['hall', 'argument'], { after: ['regroup'] }),
  m('31', 'Piętro i dzieci', 'Pokój 101', 'plecaki rysunki dziecko', ['hall', 'kids'], { after: ['argument'] }),
  m('32', 'Piętro i dzieci', 'Krata w oknie', 'drabina przyspawana', ['hall', 'ladder'], { after: ['child_seen'] }),
  m('33', 'Piętro i dzieci', 'Znaki na ścianach', 'mokra farba korytarz', ['hall', 'signs'], { after: ['ladder'] }),
  m('34', 'Piętro i dzieci', 'Płacz', 'pokój 102 dziewczynka', ['hall', 'cry'], { after: ['signs_seen'] }),
  m('35', 'Piętro i dzieci', 'Lalka w holu', 'nagranie K1 cofanie', ['hall', 'k1'], { after: ['hurry'] }),
  m('36', 'Winda i strych', 'Apartament 203', 'klucze wypalony znak', ['hall', 'burnt'], { after: ['rewind_seen'] }),
  m('37', 'Winda i strych', 'Winda', 'zjazd druga osoba znika', ['hall', 'lift'], { after: ['occult_signs'] }),
  m('38', 'Winda i strych', 'Pusta winda', 'szalik żeton różaniec', ['hall', 'empty'], { after: ['lift_ride'] }),
  m('39', 'Winda i strych', 'Strych', 'dwójka belki kamera', ['hall', 'attic'], { after: ['to_attic'] }),
  m('40', 'Upadek', 'Barierka', 'spada schody huk', ['hall', 'rail'], { after: ['attic_camera'] }),
  m('41', 'Upadek', 'Cztery nagrania', 'monitor cofanie twarz', ['hall', 'tapes'], { after: ['trail_ends'] }),
  m('42', 'Upadek', 'Lalka przed kamerą', 'sam piwnica K4', ['hall', 'doll'], { after: ['tape_k4'] }),
  m('43', 'Bunkier', 'Pukanie w szafę', 'tunel deski odpowiedź', ['hall', 'knock'], { after: ['cellar_doll'] }),
  m('44', 'Bunkier', 'Zdjęcie na stole', 'świeca otwarcie hotelu', ['hall', 'photo'], { after: ['bunker'] }),
  m('45', 'Bunkier', 'Cios', 'wieszaki karteczki dwadzieścia koniec', ['hall', 'blow'], { after: ['photo'] }),
];

// Which moment is it? The furthest one that has begun. done = finished scenes, now = the scene going on
export function momentOf(done, now) {
  const has = new Set(done);
  return [...MOMENTS].reverse().find(begun) || MOMENTS[0];
  function begun(x) { return (x.on || []).some((id) => id === now || has.has(id)) || (x.after || []).some((id) => has.has(id)); }
}
// Small letters, no Polish signs, one space: "Wróć  Okno" → "wroc okno"
export const plain = (t) => t.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// What he typed: { last: true } = "wróć" alone (the last saved place), otherwise the moments that fit, the best one first
export function search(typed) {
  const all = plain(typed), text = all.replace(/^wroc( do)?( |$)/, '');
  if (!text) return { last: /^wroc/.test(all), found: [] };
  const exact = MOMENTS.filter((x) => x.n === text);
  if (exact.length) return { found: exact };
  const words = text.split(' '), rank = (x) => { const name = plain(x.name).split(' '), rest = plain(`${x.n} ${x.chapter} ${x.words}`).split(' '); return words.reduce((sum, w) => sum + (name.some((q) => q.startsWith(w)) ? 0 : rest.some((q) => q.startsWith(w)) ? 1 : 99), 0); };
  return { found: MOMENTS.map((x) => [rank(x), x]).filter(([r]) => r < 99).sort((a, b) => a[0] - b[0]).map(([, x]) => x) };
}
