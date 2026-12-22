# Etap v0.8 „Nowy hotel” (wariant C): plan

Stan: **wszystkie trzy części wykonane 22.12.2026**, poprawki i scalenie do `main` (tag `v0.8`) tego samego dnia. Co wyszło inaczej niż w planie: rozdz. n) i o). Źródła: `SCENARIUSZ-ROBOCZY.md`, `hotel-projekt-C/PLAN-HOTELU-C.md`, `HOTEL.md`, `SCENY.md`, `STRACH.md`, `DO-DECYZJI.md` nr 24 i 32–35.

**Cel:** gracz chodzi po całym Hotelu X (piwnica, parter, piętro 1, piętro 2, strych) po prawdziwych schodach, od wejścia widzi wielkie wrota sali balowej, a strzałka prowadzi go także między piętrami.

**Zasada pracy:** rozbudowujemy to, co jest. Bez silnika fizyki, bez nowych zależności, bez drugiego systemu map.

**W zakresie:** 5 map, wysokość podłogi, schody, zapis z piętrem, ekipa i strzałka na wielu piętrach, wrota na 5 m, wygląd Hotelu X.

**Poza zakresem:** monitor i kamery K1–K4 (v0.9), modele lalek (v0.10), sceny 1–16 i stany wrót z `SCENY.md` (v0.11–v0.12), jazda windą (scena 22), dziura w płocie i ulica (v0.13).

| Część | Co powstaje | Gra po tej części |
|---|---|---|
| **1. Dokumenty** ✓ | ten plan, `HOTEL.md`, `SCENY.md`, decyzje | bez zmian |
| **2. Szara bryła** ✓ | mapy, schody, kolizje, zapis, ekipa, strzałka, testy; stare tekstury | nowy hotel do przejścia od piwnicy po strych, jeszcze bez złota |
| **3. Wygląd** | drugi atlas, złoto, wrota, żyrandol, zasłony, sadza, taśmy, meble | Hotel X jak na `widoki/`, tylko ciemniejszy |

Każda część kończy się działającą, wdrożoną grą. Tag `v0.8` dopiero po cz. 3.

---

## a) Co sprawdzono na mapach (22.12.2026)

Skrypt roboczy, nie kod gry:

| Sprawdzenie | Wynik |
|---|---|
| wszystkie mapy 59 × 43 | tak |
| osiągalność z wiatrołapu przy zamkniętych wrotach, balkonie i szafie | niedostępne tylko: sala ze sceną, balkon, tunel i bunkier |
| osiągalność po ich otwarciu | wszystko |
| reguła schodów w ciągłym ruchu: 400 losowych spacerów, 600 000 kroków po 1/30 s | 0 razy gracz stracił podłogę; największa zmiana wysokości w kroku 0,5 m (schodki sceny) |
| przejście piwnica → strych klatką, hol → piętro 2, sala → scena | działa |
| pola, na których dwie podłogi leżą bliżej niż 1,2 m w pionie | brak, więc reguła jest jednoznaczna |
| prześwit nad głową | wszędzie co najmniej 2,2 m |
| K1–K4 według `HOTEL.md` rozdz. 3 | widzą to, co mają; **K3 nie widzi desek na szybie** |
| próg bazy od strony holu | widać z niego część wrót (dlatego scena 12 wraca kuchnią) |

Nie sprawdzono: wydajności i wyglądu (nie ma jeszcze kodu) oraz schodów na telefonie.

## b) Mapy i legenda (`src/levels/`, `legend.js`)

- Pliki z `hotel-projekt-C/mapy/` kopiujemy do `src/levels/`: `cellar.txt`, `ground.txt` (zastępuje stary), `floor1.txt`, `floor2.txt`, `attic.txt`.
- **Zamiana 5 liter** (plan na to pozwala), bo te znaki rysują dziś meble, a `S` to start gracza:

| W planie | W grze | Znaczenie | Zajęte dziś przez |
|---|---|---|---|
| `t` | `u` | tunel | stół |
| `b` | `U` | bunkier | bar |
| `s` | `z` | schodki na scenę | kanapa |
| `p` | `q` | szyb przykryty deskami | piec |
| `S` | `N` | szafa | start gracza |

- `E` (dziś winda) i `B` (dziś front sali) dostają nowe znaczenie: wyjście ewakuacyjne i drzwi balkonu. `^` przestaje być przeszkodą, staje się podłogą +1 m.
- Dopisujemy do map: start `S` w wiatrołapie, cyfry pomieszczeń z nazwami pod mapą (do 10 na piętro), punkty dla testów. Meble: w cz. 2 tylko te, których potrzebuje działająca treść (lada, bar, zegar, zastępniki lalek w sali), reszta w cz. 3.
- `legend.js`: `WALL_H` 3 → **3,5**, sufit sali 6 → 7, lista pięter z wysokościami `FLOORS = [cellar −3.5, ground 0, floor1 3.5, floor2 7, attic 7]`. Styl znaku `.` zależy od piętra (piętro 1 zieleń, piętro 2 fiolet).
- `MAPY.md`: nowa legenda dla Szymona w cz. 2, razem z kodem.

## c) Poziom (`level.js`)

- `parseMap` zostaje i czyta jedno piętro (start `S` wymagany tylko na parterze). `loadLevel` dostaje 5 map i buduje **osobną grupę na piętro**: ściany, podłogi z meblami, instancje.
- Każda mapa rysuje swój pas 3,5 m. Sufit powstaje tylko tam, gdzie piętro wyżej nie ma pustki (`o`). Dzięki temu hol sam wychodzi na 3 kondygnacje, sala na 2.
- **Jedna reguła podłogi** dla gracza, ekipy i testów. Szkic sprawdzony w rozdz. a):

```js
// The floor of tile (tx,tz) as reached from p = {x, y, z, f}: { f, y }, or null = solid
function reach(p, tx, tz) {
  const px = Math.floor(p.x), pz = Math.floor(p.z), here = at(p.f, px, pz);
  for (let f = 0; f < FLOORS.length; f++) {
    const c = at(f, tx, tz), y = heightAt(f, tx, tz, clamp(p.z, tz, tz + 1)); // null = wall or closed door
    if (y === null || Math.abs(y - p.y) > 0.6) continue;
    if (tx !== px && (isRun(c) || isRun(here)) && !(c === here && f === p.f)) { // the side of a flight = railing
      if (isRun(c)) { if (at(f, px, tz) !== c) continue; }
      else if (tz === pz || isRun(at(p.f, px, tz))) continue;
    }
    return { f, y };
  }
  return null;
}
```

- `heightAt`: podłoga = wysokość piętra; `^` +1; `z` +0,5; `A` od 0 do 3,5 m na wierszach 29 → 23; `/` od 0 do 1,75 (wiersze 30 → 26); `%` 1,75; `\` od 1,75 do 3,5 (wiersze 26 → 30). Liczona w najbliższym punkcie pola, nie w środku.
- `isSolid(x, z)` zastępuje `reach(...) === null`. `styleAt`, `ceilingAt`, `find` i `rooms` dostają piętro.
- `lineOfSight(a, b)` w 3D: promień sprawdza ścianę na piętrze, w którego pasie akurat jest, i strop między piętrami. Potrzebne od razu (Tomek nie pojawia się na oczach), a w v0.9–v0.10 dla kamer i lalek.
- **Drogi:** BFS z `crew.js` przechodzi do `level.js` jako `level.route(from, to)` po (piętro, x, z) i korzysta z `reach`. Używają go ekipa i strzałka.
- **Wrota:** 5 pól `G` = jedne drzwi z 2 skrzydeł po 2,5 m, wysokie na 3,5 m, **otwierane do holu** (wewnętrzna strona ze śladami dłoni musi być widoczna). Otwiera je flaga, nie odległość.
- **Tymczasowo do v0.12:** wrota otwierają się przy pierwszym wejściu do bazy. To ta sama reguła co w scenie 13, więc sala jest dostępna, a kod zostaje. Drzwi balkonu otwierają się po wejściu do sali, szafa zostaje zamknięta (w debug: przycisk).
- **Drzwi główne** `WWW`: nie zatrzaskują się przy wejściu (polecenie Szymona, 22.12.2026). Stoją otworem, wyjść się nie da; zamyka je flaga `front`.
- Winda: zamknięte drzwi na 3 piętrach, bez jazdy.
- **Co rysować:** grupa piętra jest widoczna według małej tabeli:

| Gracz na | Rysujemy |
|---|---|
| parterze | parter, piętro 1, piętro 2; piwnicę i strych tylko w klatce służbowej |
| piętrze 1 | to samo |
| piętrze 2 | parter, piętro 1, piętro 2 |
| strychu | strych, piętro 1; reszta tylko w klatce |
| w piwnicy | piwnica; parter i piętro 1 tylko w klatce |

## d) Gracz (`player.js`)

- Stan dostaje `y` (stopy) i `f` (piętro). `collide()` pyta `level.reach(p, tx, tz)`, a po ruchu ustawia `y` i `f` z pola pod graczem.
- Kamera: `y + T.eyeHeight`, wysokość wygładzana (ok. 0,1 s), żeby schodki sceny nie szarpały obrazem. Na schodach ten sam chód 1,2 m/s.
- `lookAt` i latarka liczą od wysokości gracza. `teleport(x, z, yaw, pitch, f)`; bez `f` parter.
- Nowe liczby tylko w `tuning.js` (próg 0,6 m, wygładzanie).

## e) Ekipa (`crew.js`)

- Własny BFS znika, jest `level.route`. Punkty drogi mają piętro, wysokość na biegach wynika z `heightAt`.
- „Za graczem”: odległość liczona po drodze, nie w linii prostej (gracz piętro wyżej stoi „2 m obok”). Przeliczanie drogi nie częściej niż dziś (`T.crew.repath`): siatka rośnie do ok. 12 700 pól, więc mierzymy czas na telefonie.
- Kroki słychać z ich wysokości.

## f) Zadania i strzałka (`objectives.js`)

- Cel na innym piętrze: strzałka wskazuje **początek najbliższych schodów na drodze** z `level.route`, a obok niej jest „w górę” albo „w dół” (`pl.js`). Gdy gracz stoi na biegu, wskazuje jego koniec.
- Strzałka „w górę / w dół” jest widoczna także wtedy, gdy schody są w kadrze: sam widok schodów nie mówi, że trzeba nimi iść.
- Cel na tym samym piętrze: jak dziś, w linii prostej.
- Postęp dla „?” liczony **długością drogi**, nie w linii prostej. Droga przeliczana raz na sekundę.

## g) Zapis (`save.js`)

- `VERSION` 5: `player` ma `y` i `f`, ekipa też.
- Migracja 4 → 5: stare współrzędne nic nie znaczą w nowym budynku, więc gracz zaczyna w holu (polecenie Szymona, 22.12.2026), ekipa jest schowana, zadanie i scena w toku skasowane, wrota zamknięte. Flagi, ukończone sceny, ujęcia i ustawienia zostają. `main.js` nie woła `player.load`, gdy pozycji nie ma.
- Uszkodzona pozycja (np. w ścianie) = start w holu, nie zawieszenie gry.

## h) Punkty i sceny (`SPOTS` w `content/scenes.js`, `scenes.js`)

- `SPOTS` dostaje `f` (domyślnie parter); `y` pozostaje wysokością nad podłogą tego piętra. Jedna funkcja `spot(nazwa)` zwraca położenie w świecie: dla dźwięku, wzroku, ekipy i strzałki.
- `near`, `hand`, `enter` i `unseen` sprawdzają także piętro. Bez tego gracz na galerii uruchomiłby scenę spod wrót.
- Nowe współrzędne: wrota `G` (31,5 / 20,5), dzwonek (38,5 / 34,5), schody (26,5 / 31), bar w jadalni (według mebli).
- Co z obecną treścią: demo („Też to słyszysz?”, księga gości, Tomek i szklanki) przenosi się na nowe punkty. Ujęcia bez celu na mapie (plakat „Cyrk Nocy”) same odpadają z listy. Nowych scen nie piszemy.
- `events.js`: strefy (wypełnianie od cyfr) liczone na każdym piętrze; `sees` przez nowe `lineOfSight`.

## i) Reszta kodu

- `main.js`: 5 map zamiast jednej, dźwięk kroku z piętra gracza.
- `debug.js`: minimapa piętra gracza, wybór piętra, teleport do pomieszczeń wszystkich pięter, „otwórz wrota / balkon / szafę”. `window.__game` podaje `y` i `f`.
- `audio.js`: dźwięk z innego piętra cichszy i stłumiony (filtr jak przy muzyce zza drzwi), jeśli gracz nie widzi miejsca, z którego dochodzi.
- `props.js`, `dolls.js`, `shots.js`: położenie z piętrem; zastępniki lalek zostają do v0.10.

## j) Wygląd (cz. 3)

- **Drugi atlas ścian** 512 px, bo pierwszy jest pełny (24 z 24 komórek): komórki na 3,5 m, zieleń, fiolet, sadza, beton, deski, boazeria ze złotą listwą.
- Wrota: bordo i złoto, zegar nad nimi, wymiary podejrzane w `model-3d/scene.js` (bez kopiowania tego pliku: ma setki osobnych obiektów).
- Hol: czerwony chodnik na osi, szachownica, złote balustrady i kule, żyrandol, kolumny, ciężkie zasłony, okrągłe złote klamki.
- Sala: sadza, kurtyna ze szparą, długi stół, zielona poświata wyjścia ewakuacyjnego.
- Ślady: taśma na krzyż na wrotach, urwany pas i ślady dłoni przygotowane jako stany do włączenia (używają ich v0.11–v0.12).
- Wrota mają być widoczne z wejścia (20 m, prawie poza zasięgiem latarki i mgły): namalowany pas księżyca na osi, złote krawędzie z `fog: false`, bez nowych świateł.
- Tralki, stopnie i kryształy przez `InstancedMesh`.

## k) Testy

### `scripts/check.js`
Pozycje biorą się z cyfr pomieszczeń i `SPOTS`, nie z liczb (dziś ponad 30 miejsc ma współrzędne starego parteru). Testy radia, wyborów, menu, zapisu, zegara i układu ekranu zostają; zmieniają im się tylko miejsca.

**Nowe asercje, cz. 2:**
1. Osiągalność na 5 piętrach: zamknięte = wyłącznie sala, balkon, bunkier; otwarte = wszystko.
2. Symulowany gracz przechodzi piwnica → strych klatką i hol → piętro 2, i z powrotem.
3. Losowe spacery na każdym piętrze: gracz nigdy nie jest w ścianie ani bez podłogi, `y` zgodne z mapą.
4. Na żaden bieg nie da się wejść ani spaść z boku; z galerii nie da się wypaść.
5. Wrota: zamknięte do wejścia do bazy (z kuchni i z holu), potem przejezdne; stan przetrwa zapis.
6. Zapis i wczytanie na każdym piętrze i w połowie biegu; stara kaseta v4 startuje w holu bez błędu.
7. Ekipa: dojście parter → strych, „za graczem” po schodach, bez teleportacji.
8. Strzałka: „w górę” i „w dół” z właściwymi schodami; po dojściu na piętro zwykła strzałka.
9. Scena przy wrotach nie uruchamia się z galerii nad nimi.
10. Wywołania rysowania poniżej 100 w każdym pomieszczeniu; raport podaje najgorsze miejsce.

**Nowe w cz. 3:** zrzuty z tych samych miejsc co `widoki/01–05` i `08–10` (844 × 390 i komputer), ocenione względem `STRACH.md` i poprawione co najmniej raz; wrota widoczne z wejścia (jasność w środku kadru różna od tła).

### `scripts/soak.js`
20 minut po wszystkich piętrach, z wrotami otwartymi i zamkniętymi; pamięć i dźwięk bez wzrostu.

### Na telefonie (Szymon)
1. Wejdź i spójrz przed siebie: czy widać wrota?
2. Przejdź z piwnicy na strych klatką: czy obraz nie szarpie i czy nie kręci się w głowie?
3. Stań na środku holu przy otwartych wrotach i przeczytaj FPS w panelu debug.
4. Idź za strzałką do celu na innym piętrze.
5. Zapisz na piętrze 2, zamknij kartę, „▶ KONTYNUUJ”.

## l) Ryzyka

| Ryzyko | Co robimy |
|---|---|
| **Hol z otwartymi wrotami**: w kadrze 3 kondygnacje i sala | osobne grupy na piętro, instancje, pomiar w teście; w razie potrzeby niższa rozdzielczość |
| **Światło bez cieni przechodzi przez stropy** (latarka oświetla piętro wyżej) | nie widać tego przez podłogę; miejsca widoczne przez pustki sprawdzamy na zrzutach |
| **Dźwięk przez sufit** myli kierunek | tłumienie między piętrami |
| **Mdłości na schodach** | wygładzona wysokość, słabsze bujanie na biegach (liczba w `tuning.js`) |
| **Przepisanie testów** jest większe niż sam kod schodów | najpierw reguła podłogi i jej testy, potem reszta; stary parter usuwamy na końcu cz. 2 |
| **Stare kasety** wracają na początek budynku | zapisane w decyzjach; treść i tak się wymienia w v0.11 |
| **Ściany 3 → 3,5 m** rozciągają obecne tekstury o 17% | tylko w cz. 2; drugi atlas w cz. 3 |
| **Gubienie się** w większym budynku | trzy kierunki z holu, kolory pięter, strzałka z „w górę / w dół” |
| **Decyzje nr 32–35** mogą zmienić układ | wszystkie dotyczą map i kolorów, nie silnika |

## m) Kolejność i kryteria

**Cz. 2, szara bryła:**
1. Mapy, legenda, wysokości, `reach` z testami 1–4.
2. Rysowanie pięter, wrota, tabela widoczności.
3. Gracz, zapis v5, debug.
4. `level.route`, ekipa, strzałka.
5. Punkty, demo, strefy, `check.js` i `soak.js` do końca.

**Gotowe, gdy:** testy 1–10 przechodzą, obecne demo da się przejść w nowym hotelu, poniżej 100 wywołań rysowania, konsola bez błędów.

**Cz. 3, wygląd:**
1. Drugi atlas i kolory pięter.
2. Hol i wrota, potem sala balowa.
3. Pokoje dzieci, baza, jadalnia z kuchnią, apartamenty, strych, piwnica, bunkier.
4. Porównanie z `widoki/`, poprawki, przegląd kodu, scalenie, tag `v0.8`, wdrożenie.

**Gotowe, gdy:** gracz od progu rozpoznaje, że na wprost są wrota; każde piętro poznaje się po kolorze; w najgorszym miejscu mniej niż 100 wywołań rysowania, a na telefonie Szymona 30 kl./s.

## n) Cz. 2: co wyszło inaczej niż w planie (22.12.2026)

| Plan | Jest | Dlaczego |
|---|---|---|
| reguła podłogi i drogi w `level.js` | osobny `src/map.js` bez grafiki | te same liczby sprawdza test bez przeglądarki (`scripts/check-map.js`, 2 s) |
| osiągalność i losowe spacery w `check.js` | w `check-map.js` | sekundy zamiast minut; `npm run check` uruchamia oba |
| trzaśnięcie drzwi zostaje | drzwi stoją otworem | polecenie Szymona |
| stara kaseta w wiatrołapie | w holu | polecenie Szymona |
| dźwięk z innego piętra stłumiony filtrem | na razie tylko cichszy (dalszy) | wystarcza do rozpoznania piętra; filtr w cz. 3, jeśli na telefonie kierunek będzie mylił |
| słabsze bujanie na biegach | bujanie bez zmian, wygładzona wysokość | do oceny na telefonie |
| ujęcie „plakat” odpada (5 ujęć) | w jego miejsce „baza” (6 ujęć) | po drodze do bazy otwierają się wrota, więc sala jest osiągalna w Akcie I |
| `check.js` po kolei | części naraz, na karcie graficznej | ok. 75 s zamiast prawie 3 minut |

## o) Cz. 3: co wyszło inaczej niż w planie (22.12.2026)

| Plan | Jest | Dlaczego |
|---|---|---|
| pas księżyca namalowany na podłodze | światło policzone przy starcie w narożnikach brył (`src/light.js`) | jedna metoda dla księżyca, zielonego wyjścia i monitora, bez kosztu w klatce |
| tylko złote krawędzie wrót bez mgły | bez mgły także skrzydła wrót, chodnik, podłoga na osi i kurtyna | inaczej oko nie dochodziło do wrót, a z holu nie było widać sceny |
| stany wrót: taśma, urwany pas, ślady dłoni | wszystkie z tabeli w `SCENY.md`, na jednej fladze | polecenie Szymona |
| stopnie przez `InstancedMesh` | scalone ze schodami | mniej wywołań rysowania; instancje mają tralki, kryształy, krzesła, stoły i lalki |
| wystrój w `props.js` | meble (litery z map) w `props.js`, wystrój budynku w `src/dress.js` | dwa krótsze pliki |
| dźwięk z innego piętra przez filtr | bez zmian | najpierw test na telefonie |

**Pary „projekt | gra”:** `npx vite build`, potem `node scripts/views.js` (albo z numerami: `01 04`). Obrazy trafiają do `screenshots/pairs/`.
