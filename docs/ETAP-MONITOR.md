# Etap v0.9 „Setup i monitor 4 kamer”: plan

Stan: **cz. 1 wykonana 22.12.2026** (plan i usunięcie kamery z ręki). Gałąź: `etap-v0.9`. Źródła: `SCENARIUSZ-ROBOCZY.md` 4a i 4d, `SCENY.md` 3, 4, 5, 13, 20, 27, 28, `HOTEL.md` rozdz. 3, `GDD.md` 6.4, `STRACH.md`, `hotel-projekt-C/widoki/06, 07, 08, 10`.

**Cel:** gracz siada w bazie przed monitorem, widzi 4 miejsca hotelu naraz, powiększa jedno i cofa nagranie, żeby zobaczyć, co się stało, gdy nie patrzył.

**[ustalone] (Szymon, 22.12.2026):**
- gracz nie ma kamery w ręku: bez REC, noktowizji, wizjera i nagrywania ujęć;
- K1 hol w kolorze, K2, K3 i K4 w zielonej noktowizji (`DO-DECYZJI.md` nr 5C).

Reszta tego planu to [propozycja].

| Część | Co | Gotowe, gdy |
|---|---|---|
| **1 ✓** | plan, decyzje, kamera z ręki usunięta, „podejdź i popatrz” | Akt I da się przejść, `npm run check` przechodzi |
| **2** | obraz z 4 kamer, ekran w bazie, siadanie przed monitorem, powiększenie, stany kamer | monitor czytelny na 844×390, obraz zmienia się raz na sekundę, mniej niż 100 wywołań rysowania |
| **3** | przewijanie, kroki scen, scenka testowa, przegląd, scalenie, tag `v0.9` | po cofnięciu widać stan sprzed zdarzenia |

**Poza zakresem:** pełne sceny 3–6 (v0.11), 13 (v0.12), 20, 27 i 28 (dalej); prawdziwe lalki (v0.10); znaki okultystów na kamerze (scena 21, [otwarte]).

---

## a) Budowa monitora (cz. 2, nowy plik `src/monitor.js`)

### Kamery
Miejsca z `HOTEL.md` rozdz. 3. Kadry sprawdzone w grze 22.12.2026 (`node scripts/views.js 50 51 52 53 54`):

| Kamera | Skąd (x, y, z) | Na co | Kąt | Rysowanie |
|---|---|---|---|---|
| K1 hol, kolor | 37,8 / 5,6 / 33,1 | 27,6 / 0,9 / 32,6 | 80° | 32 |
| K2 wrota | 34,3 / 1,9 / 29,3 | 31,2 / 1,75 / 20 | 60° | 28 |
| K3 korytarz | 1,35 / 5,75 / 33 | 17 / 4,7 / 33 | 58° | 34 |
| K4 piwnica | 1,35 / −1,0 / 34,55 | 9,4 / −2,6 / 28,4 | 72° | 9 |
| K2 na strychu (od sceny 23) | 2 / 8,9 / 36 | 18 / 7,6 / 32 | 60° | 7 |

- **K2:** wrota widać świetnie. **K3** odpowiada widokowi 08.
- **K1 jest za ciemna** na mały obraz (średnia jasność 22 na 255), a środek holu to najważniejsze miejsce scen 10 i 20. W cz. 2 rozjaśnić samą kamerę, nie hol.
- **K4 i strych są płaskie:** szafa ledwo się odcina. Lampka kamery mocniejsza i skierowana na szafę.

### Jak powstaje obraz
1. **Jedna mała tekstura 320×240** z czterema polami 160×120. Jedna tekstura = ekran w bazie to jedno wywołanie rysowania.
2. **Co 0,25 s rysuje się jedna kamera**, więc każda odświeża się raz na sekundę i nigdy dwie w tej samej klatce.
3. **Tylko gdy ktoś patrzy:** gracz jest w bazie albo siedzi przed monitorem. Poza bazą monitor nic nie kosztuje.
4. Kolejność dla jednej kamery: pokaż piętra widoczne z jej miejsca (`level.show`) → ustaw światło kamery → narysuj scenę → przepuść przez istniejący shader VHS z `nv` 0 albo 1 → przywróć światło. Piętra gracza przywraca główna pętla, bo sama woła `level.show` przed rysowaniem.
5. **Światło:** latarka gracza to jedyna lampa w grze i nie zatrzymują jej ściany. Na czas rysowania kamery:
   - K2–K4: lampa staje przy kamerze (jak promiennik podczerwieni), otoczenie × `T.vhs.nvAmbient`;
   - K1: lampa wygaszona **jasnością, nie przez `visible`** (zmiana liczby świateł przebudowuje shadery = przycięcie), otoczenie jaśniejsze osobną liczbą w `tuning.js`.
6. **Licznik rysowania** (`renderer.info`) zeruje się w `render()`. Rysowanie kamer musi się do niego wliczać, inaczej test budżetu niczego nie pilnuje.

### Dwa sposoby patrzenia
- **Ekran w bazie:** prostokąt monitora z `dress.js` dostaje tę teksturę. Z daleka widać cztery migoczące pola. Mały ekran `terminal` zostaje, jak jest.
- **Przed monitorem:** przycisk ✋ „Monitor” przy biurku. Obraz wypełnia ekran, **zamiast hotelu rysuje się tylko tekstura**, więc telefon ma wtedy mniej pracy niż w zwykłej grze.

### Układ na telefonie (844×390)
- Obraz 4:3 na całą wysokość, pośrodku (520×390 px), jedno pole ma ok. 260×195 px. Po bokach zostaje po 162 px na przyciski, poza obrazem i z zachowaniem safe area.
- **Lewa strona:** „WSTAŃ”. **Prawa strona:** ◀ i ▶ (co najmniej 56 px), wyżej 📻 i pauza tam, gdzie zawsze.
- Stuknięcie w pole powiększa je na cały obraz, drugie wraca do siatki. Klawiatura: 1–4 pole, strzałki przewijanie, E wstań.
- Podpisy jak na widoku 07 (`K1 HOL`, `K2 WROTA`, `K3 PIĘTRO 1`, `K4 PIWNICA`, czerwona kropka, data i godzina) są w HTML, nie w teksturze: ostre i czytelne przy 160×120.
- Napisy rozmów na dole. Zadanie u góry zostaje, strzałka znika.
- Świat się nie zatrzymuje: radio woła, drzwi za plecami mogą skrzypnąć. Pauza zatrzymuje też monitor (jeden zegar gry).

### Stany kamer
`off` („BRAK SYGNAŁU”) · `live` · `snow` (śnieży, obraz ledwo widać) · `dead` (gaśnie do czerni). Do tego K2 może stać na strychu, a K4 może być obrócona (scena 28).
- Zapis: `monitor: { on, cams, k2, k4 }`. Pole jest nieobowiązkowe: gdy go brak, monitor jest w stanie początkowym. Wersja zapisu zostaje 6.
- Panel debug: włącz monitor, stan każdej kamery, K2 na strych.

### Dźwięk
Z kodu, jak reszta: buczenie i pisk kineskopu z miejsca biurka, trzask przy zapaleniu pola, przewijanie taśmy, szum przy `snow`.

---

## b) Przewijanie (cz. 3)

**Nie zapisujemy obrazów.** Minuta z 4 kamer to 240 obrazków w pamięci telefonu. Zamiast tego jest krótki **klip**: lista „co gdzie było” w kolejnych sekundach, a kamera rysuje to od nowa.

```js
// src/content/clips.js
export const CLIPS = {
  gates_open: { cam: 'k2', seconds: 12, gates: [[0, 0], [4, 0], [10, 1]] },        // [sekunda, otwarcie 0–1]
  hall_doll:  { cam: 'k1', seconds: 10, doll: [[0, null], [6, { x: 31.5, z: 27 }]] }, // null = nie ma jej
};
```

- Scena wstawia klip na taśmę (`{ clip: 'gates_open' }`). Zapamiętuje się, o której godzinie się wydarzył.
- **◀ cofa, ▶ przewija do przodu**, krokiem 1 s; przytrzymanie = szybciej. Najdalej `T.monitor.back` (60 s). Na końcu taśmy obraz wraca do „teraz”.
- Cofa się cały monitor naraz, wszystkie 4 pola. Na obrazie pasek „◀◀” i godzina z taśmy.
- Rysowanie cofniętej klatki: ustaw wrota, drzwi, lalkę i ekipę jak w klipie → narysuj → **przywróć w tej samej klatce**, także gdy rysowanie rzuci błąd (`try/finally`). Zmienia się tylko wygląd, nie kolizje ani flagi.
- **Czego nie ma w klipie, tego nie ma na taśmie.** Ekipa jest na cofniętym obrazie tylko wtedy, gdy klip ją wymienia. Inaczej ktoś, kto stoi w holu teraz, stałby tam też przed minutą.
- Zegar nocy biegnie 10 razy szybciej niż gra, więc na obrazie pokazujemy godzinę i minutę, bez sekund.
- Zapis: `tape: [{ clip, at }]`.

---

## c) Scenki

Nowe kroki i wyzwalacze silnika (`scenes.js`), tyle, ile potrzebują sceny z listy:

| Zapis | Znaczenie | Sceny |
|---|---|---|
| `{ cam: 'k1', is: 'live' }` | stan kamery (`off`, `live`, `snow`, `dead`, `attic`, `turned`) | 4, 6, 23, 28 |
| `{ clip: 'gates_open' }` | klip na taśmę | 13, 20, 27 |
| wyzwalacz `watch: 'k2'` | gracz widzi to pole (siatka albo powiększenie) | 4, 5 |
| wyzwalacz `seen: 'gates_open'` | gracz obejrzał klip do końca | 13, 20, 27 |

Co z tego wyniknie w scenach (treść w v0.11 i dalej):

- **3 Setup:** ✋ „Włącz komputer” → ✋ „Uruchom program” → cztery pola `off`.
- **4 Kamery po kolei:** K1, K2, K4, K3 zapalają się po zgłoszeniach przez radio; {PIĘTRO} macha na K3.
- **5 Pierwszy niepokój:** drzwi pokoju na K3 uchylają się i tak zostają. Dziś drzwi pokoi stoją otworem na stałe, więc potrzebne będzie jedno ruchome skrzydło (v0.11).
- **13 Wrota otwarte:** klip `gates_open`. Wrota otwierają się w grze dokładnie wtedy, gdy gracz wchodzi do bazy, czyli to już działa.
- **20 Lalka w holu:** klip `hall_doll`; na „teraz” lalka stoi dalej.
- **27 Nagrania:** K2 na strychu, K3, K1, na końcu twarz lalki na K4.
- **28 Lalka przed kamerą:** K4 `turned`.

**Scenka testowa v0.9 (cz. 3)** zastępuje zadanie „Obejrzyj pokój za recepcją”: gracz wchodzi do bazy, wrota się otwierają, zadanie „Usiądź przed monitorem”, na K2 wrota stoją otworem, zadanie „Cofnij nagranie”, widać, jak otwierają się same. Potem jak dziś: „Zajrzyj do sali balowej”. Akt I ma się dać przejść także bez cofania (strzałka i „?” prowadzą dalej).

**Strach (`STRACH.md`):**
- Gracz siedzi tyłem do ciemnego holu. Monitor daje wiedzę i zabiera plecy.
- Rzadkie odświeżanie działa dla nas: między dwiema klatkami coś może się pojawić.
- Nie więcej niż jedna zmiana na monitorze naraz. Cztery pola to dużo na małym ekranie.
- Kamery nie kłamią: na „teraz” zawsze jest to, co gracz zastanie na miejscu.

---

## d) Testy

**Cz. 1 (w `scripts/check.js`, zrobione):** nie ma przycisków, wizjera ani klawiszy kamery; cel zalicza się po ok. 1 s patrzenia z bliska, a nie z boku, z daleka ani po dwóch zerknięciach; liczy się tylko bieżące zadanie; każdy z 6 celów da się obejrzeć; Akt I przechodzi się samymi zadaniami do zakończenia; kaseta z v0.8 zachowuje miejsce, godzinę, obejrzane rzeczy i radio, a kaseta bez zegara zaczyna o 21:30.

**Cz. 2:**
1. Obraz każdej kamery zmienia się raz na sekundę gry; w pauzie i poza bazą wcale.
2. W jednej klatce rysuje się najwyżej jedna kamera; w bazie i przed monitorem mniej niż 100 wywołań łącznie z kamerą.
3. K1 jest kolorowa, K2–K4 zielone (średni kolor pola).
4. Po narysowaniu kamery latarka, otoczenie i widoczne piętra są takie jak przed nim.
5. Na 844×390 nic się nie nakłada, przyciski mają co najmniej 56 px, stuknięcie powiększa właściwe pole.
6. Stany kamer przeżywają zapis i wczytanie; kaseta bez pola `monitor` działa.
7. `npm run soak`: geometrie i tekstury nie rosną.

**Cz. 3:**
1. Klip `gates_open`: przed zdarzeniem wrota na K2 zamknięte, po nim otwarte, choć w grze cały czas są otwarte.
2. Po cofaniu i wstaniu wrota, lalka i ekipa stoją tak jak przed siadaniem.
3. ▶ dochodzi do „teraz”; cofanie zatrzymuje się na `T.monitor.back`.
4. Akt I przechodzi się z cofaniem i bez.

**Telefon (Szymon):** FPS w bazie i przed monitorem, czytelność pól, wygoda ◀ / ▶.

---

## e) Ryzyka

| Ryzyko | Co robimy |
|---|---|
| **Przycięcia w bazie:** cztery razy na sekundę telefon rysuje drugą scenę (do 34 wywołań i 50 tys. trójkątów). | Jedna kamera na klatkę. Jeśli FPS spadnie poniżej 30: ekran w bazie odświeża się co 4 s, a pełne tempo jest tylko przed monitorem, gdzie hotel się nie rysuje. |
| **Podwójne rozjaśnienie:** obraz kamery przechodzi przez shader i drugi raz przez shader gracza. | Test średniej jasności pola i zrzut obok widoku 07. |
| **Latarka gracza świeci przez ściany** i wchodzi w kadr kamery. | Na czas rysowania lampa należy do kamery (punkt a.5). |
| **Mgła** zjada dalekie miejsca (K1, K3 mają do 17 m). | Kadry sprawdzone z obecną mgłą. W razie potrzeby rzadsza mgła na czas rysowania kamery. |
| **Zielone pola za ciemne** na telefonie w dzień. | Jasność kamer osobną liczbą w `tuning.js`, niezależnie od suwaka gracza. |
| **Klip zostawi świat w złym stanie** (np. zamknięte wrota). | Klip zmienia tylko wygląd i cofa się w `finally`; test 2 z cz. 3. |
| **Lalka zmienia miejsce na oczach kamery.** | Moduł wystawi „czy widzi to włączona kamera”; użyje tego v0.10. |
| **iPhone gubi obraz** po powrocie do gry. | Tekstura kamer odtwarza się sama w ciągu sekundy, nic z niej nie zapisujemy. |
| **Gracz utknie przed monitorem.** | „WSTAŃ” działa zawsze, także w trakcie rozmowy. |
