# Etap A1 „Porządki”: plan

Stan: **przygotowane 11.12.2026, do wykonania.** Numery linii dotyczą kodu z commitu `22244b4` (v0.4). Przy wykonaniu mogą się przesunąć, więc szukaj po nazwach.

**Cel:** posprzątać stary kod pod przebudowę. W nowym kierunku nie ma zbierania przedmiotów, latarka świeci zawsze, a lalki stoją zamiast klaunów. **Nie dodajemy nowych scen.** Po etapie gra działa jak v0.4 (wejście, hol, sala balowa, ujęcia, krótkofalówka, koniec Aktu I), ale bez baterii, bez polujących klaunów i bez „KONIEC TAŚMY”.

Ten etap to część sprzątająca z etapu v0.5 w `PLAN-PRZEBUDOWY.md`. System scen z wyborami i interakcja „ręka” przychodzą w następnym etapie.

**Różnice względem `PLAN-PRZEBUDOWY.md`** (zapisane w `DECYZJE.md`):
- Ręczna kamera (REC, noktowizja, ujęcia, notes) **tymczasowo zostaje**, bez baterii i bez limitu noktowizji.
- Zapis dostaje **migrację**: stare kasety się wczytują, nie są zerowane.
- Logika „widziany / niewidziany” **znika razem z ruchem klaunów**. Jeśli lalki mają kiedyś zmieniać się poza wzrokiem (`DO-DECYZJI.md` nr 11), wróci w etapie lalek. Kod jest w historii gita: `src/clowns.js:212–244`.

---

## a) Do usunięcia

### Baterie
| Co | Plik i linie |
|---|---|
| Stan baterii (`battery`, `spares`, `dead`) | `src/camera-rec.js:4–5` (komentarz), `:8` |
| Blokady „kamera martwa” | `src/camera-rec.js:35, 42, 48` |
| Podnoszenie baterii `addBattery()` | `src/camera-rec.js:53–57` |
| Zużycie, zapasowa bateria, śmierć kamery (z `setTimeout`) | `src/camera-rec.js:63–79` (zostaje tylko `if (s.raised && s.rec) s.tape += dt`) |
| Gorszy obraz przy słabej baterii | `src/camera-rec.js:82–85` (zostaje `vhs.strength` zależne od `raised`, `disturbance` tylko z `glitch`) |
| HUD baterii | `src/camera-rec.js:11` (`el.bat`), `:94–96`; `index.html:28–29` (CSS `#cam-bat`), `:117` (`<div id="cam-bat">`) |
| Podnoszenie z ziemi | `src/main.js:209–216`, macierz `hidden` `:173` (tylko do baterii) |
| Zapis baterii i podniesionych | `src/main.js:66` (`battery`, `spares`, `dead`), `:72`, `:85–89` |
| Model i rozmieszczenie | `src/props.js:55` (`batteries`, `pickups`), `:93` (`batteryGeo`), `:106` (`case '+'`), `:193`, `:200`; `src/level.js:166` |
| Tekstura baterii | `src/textures.js:780–788` (zwalnia komórkę w pełnym atlasie rekwizytów) |
| Znacznik `+` | `src/legend.js:8` (`OPEN` i komentarz); `src/levels/ground.txt:14, 18` (`+` → podłoga tego pomieszczenia); `docs/MAPY.md` (wiersz `+` w legendzie) |
| Wartości do strojenia | `src/tuning.js:41–43` (`batterySeconds`, `nvDrain`, `lowBattery`), `:48` (`pickupDistance`) |
| Komunikaty krótkofalówki i wizjera | `src/events.js:168` (`lowBattery`); `src/content/pl.js:60` (beat `lowBattery`), `:86` (kwestia `battery`), `:99–101` (`BATERIA WYCZERPANA`, `NOWA BATERIA`, `+ BATERIA`) |
| Debug | `src/debug.js:142` (`pickups`) |

### Ruch i atak klaunów
| Co | Plik i linie |
|---|---|
| Cały moduł klaunów: stany `dormant/alert/hunter`, Akt II, skoki po ścieżce BFS, pozy i obrót głowy poza wzrokiem, logika widziany / niewidziany, publiczność 23 → 24 | `src/clowns.js` (355 linii), w tym `:212–244` (widzenie), `:246–265` (ścieżka), `:267–353` (stany, skoki, atak) |
| Atlas klaunów (twarze, kostiumy, tabliczki) | `src/textures.js:881–905` (`buildClownAtlas`) |
| Zakłócenia obrazu, pomruk i miganie latarki przy zbliżaniu | `src/main.js:195–200`; `src/camera-rec.js:58–59` (`set disturbance`); `src/audio.js:377` (`setDread`) i zmienna `dread` (dron zostaje tylko, jeśli coś jeszcze go używa; jeśli nie, usunąć) |
| Atak i „KONIEC TAŚMY” od klauna | `src/main.js:222–241` (`attack`, `dying`), `:175` i `:259` (stan `dying`), `fx.dying` `:35, :97`; `src/audio.js:265–~285` (`fall`); `src/tuning.js:82` (`death`); `src/ui.js:98–100, 126` (ekran `#end`), `index.html:55, 77–79, 125`; `src/content/pl.js:112` (`end`) |
| Klaun jako przeszkoda | `src/main.js:37` (`setExtraSolid`); `src/player.js` (`setExtraSolid`, jeśli nic innego go nie używa) |
| Autozapis zablokowany przy polującym klaunie | `src/main.js:100–104`; `src/events.js:186`; komentarz `src/main.js:158` |
| Odliczanie „chwili spokoju” po wczytaniu | `src/main.js:93` (`graceAll`) |
| Strojenie | `src/tuning.js:66–80` (cały blok `clowns`) |
| Debug | `src/debug.js:46–47` (przyciski „Akt II”, „Bombel: łowca”), `:76` (stany klaunów w panelu), `:82` (kropki klaunów na mapie: zamienić na kropki lalek albo usunąć), `:98–102, 108, 122`; `src/content/pl.js:121–122` (`act2`, `hunt`) |
| Nazwy z tabliczek | `src/content/pl.js:106–108` (`clowns.names`) |

### Straszaki i teksty zależne od klaunów lub baterii
| Co | Plik i linie |
|---|---|
| Straszak #2: manekin w holu odwraca się, gdy wracasz | `src/events.js:66–77`, śledzenie `:58` (`away`, `hallSeen`), `:137–139`, `:99` |
| Straszak #10: dwudziesty czwarty manekin na widowni | `src/events.js:78–86`, `:149–151` (`leftBallroomAt`) |
| Liczenie widowni przez kamerę (23, potem 24) | `src/events.js:153–164`, `countT` `:58`; `src/content/pl.js:56–57` (beaty `count23`, `count24`), `:81–83` (kwestie), `:110` (`subs.count`) |
| Bombel budzi się po wyjściu z sali | `src/events.js:143–148` (zostaje `:142`: wejście do sali i beat `ballroomEnter`); `src/content/pl.js:59` (beat `bombelAwake`), `:85` (kwestia `footsteps`) |
| Ujęcia zależne od klaunów | `src/shots.js:16` (`bombel`, `halny`), `:24` (`count`), `:26–28` (`moved`, `turned`, `stare`); `src/content/pl.js:41–44` |
| Flagi | `src/events.js:10` (`bombelAwake`, `counted`), `:93` (komentarz o manekinie) |
| Kwestia „boją się manekinów” | `src/content/pl.js:93`: zamienić „manekinów” na „lalek” (jedna zmiana słowa, reszta kwestii zostaje) |

**Zostaje na razie** (stara fabuła, ale niezależna od klaunów i baterii; zniknie przy nowej treści w etapach hotelu i aktów): scena wejścia z trzaśnięciem drzwi, dzwonek w recepcji, cisza o 23:40 i „214”, zegar nocy i koniec Aktu I, plakat i nagłówek notesu (`pl.js:4, 27`), mapa `ground.txt`.

---

## b) Do zamiany: klauny → nieruchome lalki-zastępniki

Nowy moduł **`src/dolls.js`** zamiast `src/clowns.js`. Możliwie najprostszy (ok. 40–60 linii):
- **Jeden model zastępczy** z brył: lalka szmaciana wielkości dziecka (ok. 1,05 m stojąca): tułów, głowa, ręce i nogi z cylindrów, oczy-guziki. Materiał `MeshLambertMaterial`, kolory z wierzchołków (nadpalony beż, ciemna sadza na dole stroju). Bez atlasu, bez tabliczek, jednostronny. Prawdziwe modele i 20 strojów: etap lalek (v0.9).
- **Jeden `InstancedMesh`** dla wszystkich lalek (1 wywołanie rysowania zamiast ok. 12 dziś). Dwie pozy: stojąca i siedząca (siedząca = ta sama bryła obniżona i z nogami do przodu; druga geometria tylko, jeśli prościej się nie da).
- **Te same miejsca co klauny:** `m` (22 krzesła widowni) i `Y` (krzesło „Bez tabliczki”): siedzące, twarzą do sceny; `C` (miejsce Bombla) i `M` (2 manekiny w holu i przy wejściu): stojące, obrócone tak jak dziś (`Math.PI` dla `C`, `0` dla `M`). Razem **26 lalek**. Krzesła `n` zostają puste.
- **Stoją i nic nie robią.** Brak stanu do zapisu, brak aktualizacji w pętli gry.
- **Przeszkoda:** `M` już blokuje (`legend.js:5`). `C` przenieść z `OPEN` do `BLOCKING` (`legend.js:5, 8`). Dzięki temu `player.setExtraSolid` i `occupies` są zbędne.
- **API:** `createDolls({ scene, level })` zwraca `{ list, count }` (do testów i debug). Nic więcej.
- **Widoczność za ścianą:** `lineOfSight` (dziś `src/clowns.js:214–219`, używa go też `src/shots.js:80`) przenieść do `src/level.js` jako `level.lineOfSight(a, b)`, bo zależy tylko od mapy.

Zmienione miejsca: `src/main.js:13, 36–37, 58, 71, 84, 188` (`beginFrame` znika), `src/events.js:8` (parametr `clowns`), `src/shots.js:7, 80`, `src/debug.js` (wyżej), `src/legend.js:1` (komentarz), `docs/MAPY.md` (sekcja „Sala balowa i klauny”: znaki `m`, `Y`, `C`, `M` opisane jako lalki).

---

## c) Poprawki techniczne

### Limit klatek (`T.fpsCap`)
- `src/tuning.js`: `fpsCap: { touch: 30, desktop: 60 }`. Telefon rozpoznajemy po `matchMedia('(pointer: coarse)')`, tak jak `src/main.js:135`.
- `src/main.js:255–264`: w `setAnimationLoop` pominąć klatkę, jeśli od ostatniej minęło mniej niż `1000 / cap − 2` ms (zapas na nierówne odstępy). `dt` liczyć od ostatniej **wykonanej** klatki; obecne ograniczenie `0.05 s` zostaje.
- Panel debug pokazuje wtedy prawdziwe FPS po limicie.

### Utrata kontekstu WebGL (iPhone)
- `src/main.js` (przy tworzeniu renderera) i `index.html`: nasłuch `webglcontextlost` na `renderer.domElement` z `e.preventDefault()`.
- Kolejność: `autosave()` (stan gry jest w pamięci JS, więc zapis działa bez GPU), potem stan `lost`, dźwięk na pauzę, nakładka z napisem **„Dotknij, aby wznowić”** (tekst w `pl.js`).
- Dotknięcie: `sessionStorage['noc-otwarcia.resume'] = numer kasety`, potem `location.reload()`. Po przeładowaniu menu od razu pokazuje „Dotknij, aby wznowić”, a pierwsze dotknięcie (potrzebne do odblokowania dźwięku) wczytuje tę kasetę przez istniejące `onLoad`. Klucz jest kasowany po użyciu. Bez `sessionStorage` gra wraca do zwykłego menu.
- Przy okazji (`RAPORT.md`, poprawka nr 3): brak WebGL 2 → zamiast czarnego ekranu napis „Ta przeglądarka nie uruchomi gry (brak WebGL 2)”. Tworzenie renderera w `try/catch` w `src/render.js`.

### Jeden zegar gry
Prosty licznik w pętli gry, który staje w pauzie: `later(seconds, fn)` i `tick(dt)`, wołane z `update()` w `src/main.js` tylko w stanie `play`. Ok. 15 linii, w osobnym małym pliku `src/clock.js` (używają go `main.js`, `ui.js` i `audio.js`).

| Miejsce z `setTimeout` | Co zrobić |
|---|---|
| `src/ui.js:119` znikanie napisów | `later()` |
| `src/ui.js:124` znikanie komunikatów w wizjerze | `later()` |
| `src/audio.js:383` powrót dźwięku po ciszy | `later()` (cisza nie skończy się w czasie pauzy) |
| `src/main.js:136` chowanie podpowiedzi sterowania | `later()` |
| `src/camera-rec.js:75` opuszczenie martwej kamery | znika razem z bateriami |
| `src/radio.js:51, 60` `sayLater` | już liczy czas klatkami (`dt`); zostaje bez zmian |
| `src/audio.js:166, 197` | **zostają**: sprzątanie węzłów dźwięku |
| `src/audio.js:201, 208` pozytywka, `src/ui.js:62` licznik taśmy | **zostają**: działają tylko w menu, poza rozgrywką |

### Zapis VERSION 2 z migracją
- `src/save.js:4`: `VERSION = 2`. `readSlot` i `slotInfo` (`:12–16`) przyjmują też wersję 1 i przepuszczają ją przez `migrate(d)`: usuwa `pickups`, `cam.battery`, `cam.spares`, `cam.dead` i `clowns` (lalki nie mają stanu). Reszta zostaje: pozycja gracza, taśma i zegar, ujęcia, flagi, straszaki, radio, otwarte drzwi sali.
- Wersja wyższa niż 2 (przyszła) dalej pokazuje się jako pusta kaseta. Komentarz `:3` do poprawienia („podbij wersję i dopisz migrację”).
- `src/main.js:76–98` (`restore`) nie może zakładać, że `d.pickups` i `d.clowns` istnieją. Stare identyfikatory (ujęcie `count`, straszak `hallTurned`, flaga `bombelAwake`) są nieszkodliwe: lista ujęć i straszaków filtruje po swoich id.
- Kaseta v1 zapisze się jako v2 przy najbliższym autozapisie.

### Pozostałe błędy z `RAPORT.md` w kodzie, który zostaje
| Błąd | Plik i linie | Poprawka |
|---|---|---|
| `structuredClone` (wymaga iOS 15.4+) | `src/events.js:95` | `JSON.parse(JSON.stringify(f))`, jak w `main.js:68` |
| Górne przyciski 46 px | `index.html:59` | 48 × 48 px; odstępy z `env(safe-area-inset-*)` już są (`:58`), sprawdzić też lewą krawędź przy notchu |
| Górne przyciski zachodzą na licznik taśmy w wizjerze | `index.html:27` (`#cam-tc`), `:58` | licznik taśmy pod przyciskami (`top` ok. 62 px) |
| Liczby poza `tuning.js` | `src/events.js:180` (2 s i 40 s przy pożegnaniu), `:186` (autozapis co 60 s i promień 3 m) | do `T.scares` / nowego `T.save` |
| Atlas rekwizytów pełny (24/24) | `src/textures.js` | zwolnione komórki: bateria; atlas klaunów znika w całości |

Świadomie **nie teraz**: `restore()` wie za dużo o innych modułach (zapis per moduł przyjdzie z systemem scen), widownia rysowana z holu (po zamianie na 1 `InstancedMesh` koszt spada sam), księga gości i plamy tapet (tekstury hotelu przyjdą w etapie hotelu), podział `audio.js`.

---

## d) Ręczna kamera zostaje

Podnoszenie, REC, licznik taśmy, data i godzina, noktowizja, ujęcia i notes **działają dalej**, ale bez baterii i bez limitu noktowizji (`src/camera-rec.js`, `src/shots.js`, przyciski 🎥 REC NV 📓). To decyzja tymczasowa **do potwierdzenia przez Szymona** (`DECYZJE.md`, 11.12.2026), bo scenariusz zakłada tylko kamery statyczne. Dzięki temu koniec Aktu I, ujęcia i zapis działają bez przepisywania w tym etapie. Usunięcie przyjdzie najpóźniej z monitorem kamer.

Do sprawdzenia przy wykonaniu: ujęcia wymagane po zmianach to `door`, `reception`, `poster`, `clock`, `bar`, `ballroom` (6 zamiast 7). Koniec Aktu I (`src/events.js:177`) wymaga ich wszystkich, więc musi dalej dać się je nagrać.

---

## e) Testy (`scripts/check.js`)

### Usunąć
| Linie | Asercja |
|---|---|
| `:205` | bateria zużywa się przy nagrywaniu |
| `:207` | noktowizja zużywa szybciej |
| `:224–234` | pusta bateria wyłącza kamerę; podniesiona bateria ją przywraca |
| `:235–247` | zapasowa bateria wchodzi sama |
| `:294` | 23 manekiny na widowni (zastąpi asercja o lalkach) |
| `:300–347` | klaun w kadrze nagrywającej kamery / pod wzrokiem nie rusza się; na krawędzi kadru liczy się jako widziany; po odwróceniu wzroku podchodzi; Akt II |
| `:348–362` | atak od tyłu kończy taśmę; przewinięcie po ataku (zrzut `phone-23-end-of-tape`) |
| `:363–378` | liczenie widowni 23 → 24 |
| `:402` | manekin w holu odwraca się (zostaje `:403`, dzwonek) |
| `:507–517` | brak autozapisu przy polującym klaunie |
| wszędzie | wywołania `setClown`, `resetClowns`, `clowns`, `audience`, `hallMannequin` w innych testach (np. `:283`, `:299`, `:383`) |

Do poprawienia: `:504` i `:496` (zapis porównuje `flags.counted` i `cam.battery`), `:527–529` (koniec Aktu I: `slice(0, 7)` → wszystkie wymagane ujęcia, bez `counted`). Zrzuty `phone-19-mannequin-face`, `phone-19b-audience-front`, `phone-20-bez-tabliczki` zostają, ale pod nazwami `phone-19-doll-face`, `phone-19b-dolls-audience`, `phone-20-doll-seat`.

### Dodać
1. **Brak baterii:** mapa nie ma znaku `+`; `__game` nie ma `pickups`; HUD nie ma `#cam-bat`.
2. **Kamera bez limitu:** podniesiona, REC i noktowizja przez 20 min czasu gry (`tick(1200)`): dalej działa, taśma liczy, noktowizja włączona.
3. **Lalki:** 26 lalek w miejscach `m`, `Y`, `C`, `M`; po 60 s gry (gracz odwrócony, potem patrzy) pozycje i obroty identyczne; stanie obok lalki 20 s nie kończy gry (stan `play`, brak ekranu końca).
4. **Lalka jest przeszkodą:** wejście w kafel `C` zatrzymuje gracza.
5. **Limit klatek:** w emulacji telefonu `fpsCap` = 30, na komputerze 60; w ciągu 2 s telefon renderuje najwyżej ok. 66 klatek (licznik klatek w `__game`).
6. **Utrata kontekstu:** `WEBGL_lose_context.loseContext()` → widać „Dotknij, aby wznowić”, stan `lost`; dotknięcie przeładowuje stronę, a kolejne wczytuje kasetę: pozycja gracza taka jak przed utratą.
7. **Jeden zegar:** napis na 3 s, pauza, 4 s prawdziwego czasu (`waitForTimeout`), napis dalej widoczny; po wznowieniu i `tick(3.5)` znika. To samo dla końca ciszy (`audio.silent`).
8. **Brak `setTimeout` w logice:** test czyta pliki `src/*.js` i pozwala na `setTimeout` tylko w `audio.js` (sprzątanie węzłów i pozytywka) oraz `setInterval` w `ui.js` (licznik w menu).
9. **Migracja zapisu:** do `localStorage` wpisana kaseta v1 (z `battery`, `spares`, `dead`, `pickups`, `clowns`); po przeładowaniu kaseta nie jest pusta, wczytuje się, pozycja i ujęcia się zgadzają, konsola bez błędów; po autozapisie ma wersję 2.
10. **Przyciski:** `#btn-radio`, `#btn-notes`, `#btn-pause` mają co najmniej 48 × 48 px i nie zachodzą na `#cam-tc` przy podniesionej kamerze.
11. **Draw calls:** budżet `< 100` zostaje; w holu powinno być mniej niż dziś (podać liczbę w `STATUS.md`).

---

## f) Ryzyka

| Co może przestać działać | Dlaczego | Jak się zabezpieczyć |
|---|---|---|
| **Koniec Aktu I** | wymaga wszystkich ujęć (`shots.requiredDone`), a ujęcie `count` znika; flaga `counted` używana w teście końca | lista wymaganych liczona z `LIST`, test „każde wymagane ujęcie da się nagrać” (`check.js:425–445`) musi przejść |
| **Panel debug** | odwołuje się do klaunów w 9 miejscach; otwiera się dopiero po potrójnym stuknięciu, więc błąd wyjdzie późno | test otwiera panel (`check.js:520`) i sprawdza konsolę; wyszukać `clowns` w całym `src/` przed zakończeniem |
| **Zapis** | kasety v1 mają pola, których kod już nie zna; `restore` może się wyłożyć na braku `d.clowns` / `d.pickups` | migracja + test 9; `safeRestore` (`main.js:249`) dalej łapie błędy, ale nie może być jedyną ochroną |
| **Przewijanie i wczytywanie** | `rewind()` był wołany z ekranu „KONIEC TAŚMY”, który znika; dalej używa go debug (`load`) i menu | test zapisu i wczytania (`check.js:480–506`) |
| **Scena wejścia i cisza** | `audio.silence` przechodzi na zegar gry: w scenie wejścia cisza musi skończyć się tak jak dziś | test sceny wejścia (`check.js:251–277`) + test 7 |
| **Napisy krótkofalówki** | `hud.subtitle` przechodzi na zegar gry; w menu i na ekranie końca zegar stoi | napisy czyszczone przy pauzie/końcu tak jak dziś; test 7 |
| **Limit klatek a sterowanie** | 30 kl./s może dawać wrażenie „ciężkiego” obrazu przy rozglądaniu | wartość w `tuning.js`; Szymon oceni na telefonie |
| **Mniej strachu** | po usunięciu klaunów i liczenia widowni parter straszy tylko dźwiękiem (wejście, dzwonek, 23:40) i nieruchomymi lalkami | to zamierzone na ten etap; nowe straszaki przyjdą z nowymi scenami |
| **Testy zależne od kolejności** | `check.js` ma stan współdzielony między blokami (np. Bombel uśpiony przed innymi testami) | po usunięciu bloków klaunów uruchomić całość i sprawdzić, czy kolejne bloki nie zakładały tego stanu |
