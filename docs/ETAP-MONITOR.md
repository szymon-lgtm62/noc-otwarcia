# Etap v0.9 „Setup i monitor 4 kamer”: plan

Stan: **wykonany i scalony 22.12.2026 (tag `v0.9`)**. Zostaje test na telefonie. Pomiary i poprawki z przeglądu: `STATUS.md`. Gałąź: `etap-v0.9`. Źródła: `SCENARIUSZ-ROBOCZY.md` 4a i 4d, `SCENY.md` 3, 4, 5, 13, 20, 27, 28, `HOTEL.md` rozdz. 3, `GDD.md` 6.4, `STRACH.md`, `hotel-projekt-C/widoki/06, 07, 08, 10`.

**Cel:** gracz siada w bazie przed monitorem, widzi 4 miejsca hotelu naraz, powiększa jedno i cofa nagranie, żeby zobaczyć, co się stało, gdy nie patrzył.

**[ustalone] (Szymon, 22.12.2026):**
- gracz nie ma kamery w ręku: bez REC, noktowizji, wizjera i nagrywania ujęć;
- K1 hol w kolorze, K2, K3 i K4 w zielonej noktowizji (`DO-DECYZJI.md` nr 5C).

Reszta tego planu to [propozycja].

| Część | Co | Gotowe, gdy |
|---|---|---|
| **1 ✓** | plan, decyzje, kamera z ręki usunięta, „podejdź i popatrz” | Akt I da się przejść, `npm run check` przechodzi |
| **2 ✓** | obraz z 4 kamer, ekran w bazie, siadanie, powiększenie, stany kamer, przewijanie, scenki 3, 4, 5 i test 13 (Szymon połączył to w jedną część) | monitor czytelny na 844×390, obraz zmienia się raz na sekundę, mniej niż 100 wywołań rysowania |
| **3 ✓** | niezależny przegląd, scalenie, tag `v0.9`, test na telefonie | przegląd bez blokad, strona pokazuje v0.9 |

**Poza zakresem:** rozdzielanie kamer między ekipę i pełne sceny 2–6 (v0.11), 13 (v0.12), 20, 27 i 28 (dalej); prawdziwe lalki (v0.10); znaki okultystów na kamerze (scena 21, [otwarte]).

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
1. **Jedna mała tekstura 416×312** (od v0.13; wcześniej 320×240) z czterema polami 208×156. Jedna tekstura = ekran w bazie to jedno wywołanie rysowania.
2. **Co 0,25 s rysuje się jedna kamera**, więc każda odświeża się raz na sekundę i nigdy dwie w tej samej klatce.
3. **Tylko gdy ktoś patrzy:** gracz jest w bazie i ma monitor w kadrze albo przed nim siedzi. Poza bazą monitor nic nie kosztuje.
4. Kolejność dla jednej kamery: pokaż piętra widoczne z jej miejsca (`level.show`) → ustaw światło kamery → narysuj scenę → przepuść przez istniejący shader VHS z `nv` 0 albo 1 → przywróć światło. Piętra gracza przywraca główna pętla, bo sama woła `level.show` przed rysowaniem.
5. **Światło:** latarka gracza to jedyna lampa w grze i nie zatrzymują jej ściany. Na czas rysowania kamery:
   - K2–K4: lampa staje przy kamerze (jak promiennik podczerwieni), otoczenie × `dark` tej kamery (`src/content/cameras.js`);
   - K1: lampa wygaszona **jasnością, nie przez `visible`** (zmiana liczby świateł przebudowuje shadery = przycięcie), otoczenie jaśniejsze osobną liczbą w `tuning.js`.
6. **Licznik rysowania** (`renderer.info`) zeruje się w `render()`. Rysowanie kamer musi się do niego wliczać, inaczej test budżetu niczego nie pilnuje.

### Dwa sposoby patrzenia
- **Ekran w bazie:** prostokąt monitora z `dress.js` dostaje tę teksturę. Z daleka widać cztery migoczące pola. Mały ekran `terminal` zapala się, gdy gracz włączy komputer.
- **Przed monitorem:** przycisk ✋ „Monitor” przy biurku. Obraz wypełnia ekran, **zamiast hotelu rysuje się tylko tekstura**, więc telefon ma wtedy mniej pracy niż w zwykłej grze.

### Układ na telefonie (844×390)
- Obraz 4:3 na całą wysokość, pośrodku (520×390 px), jedno pole ma ok. 260×195 px. Po bokach zostaje po 162 px na przyciski, poza obrazem i z zachowaniem safe area.
- **Lewa strona:** „WSTAŃ”, pod nim zadanie. **Prawa strona:** ◀◀ i ▶▶ (co najmniej 48 px), pod nimi „TERAZ” podczas oglądania taśmy, wyżej 📻 i pauza.
- Stuknięcie w pole powiększa je na cały obraz, drugie wraca do siatki. Klawiatura: 1–4 pole, strzałki przewijanie, Esc wstań.
- Podpisy jak na widoku 07 (`K1 HOL`, `K2 WROTA`, `K3 PIĘTRO 1`, `K4 PIWNICA`, czerwona kropka, data i godzina) są w HTML, nie w teksturze: ostre i czytelne przy 160×120.
- Napisy rozmów na dole. Strzałka znika.
- Świat się nie zatrzymuje: radio woła, drzwi za plecami mogą skrzypnąć. Pauza zatrzymuje też monitor (jeden zegar gry).

### Stany kamer
Trzymają je zwykłe flagi scen, więc scena ustawia je krokiem `set`, a kaseta zapisuje je sama:

| Flaga | Wartość |
|---|---|
| `computer`, `monitor_on` | `true`: komputer włączony, program uruchomiony |
| `k1`, `k2`, `k3`, `k4` | brak = „BRAK SYGNAŁU”, `'live'` działa, `'snow'` śnieży, `'dead'` „BRAK OBRAZU” |
| `k2_attic` | `true`: K2 stoi na strychu (na razie tylko z panelu debug) |

Monitor sam ustawia flagi, na które sceny mogą czekać: `sitting` (gracz siedzi), `sees_k1`…`sees_k4` (gracz widzi teraz tę kamerę), `seen_<klip>` (obejrzał nagranie do końca).
Obrót K4 (scena 28) dojdzie razem ze sceną.

### Dźwięk
Z kodu, jak reszta: buczenie i pisk kineskopu z miejsca biurka, trzask przy zapaleniu pola, przewijanie taśmy.

---

## b) Przewijanie (zrobione w cz. 2)

**Nie zapisujemy obrazów.** Minuta z 4 kamer to 240 obrazków w pamięci telefonu. Zamiast tego jest krótki **klip**: lista „co gdzie było” w kolejnych sekundach, a kamera rysuje to od nowa. Klipy są w `src/content/cameras.js`:

```js
export const CLIPS = {
  kids_door:  { cam: 'k3', seconds: 9, room101: [[0, 0], [1, 0], [5.3, 0.35]], pietro: [[0, 7.5, 33.5]] },
  gates_open: { cam: 'k2', seconds: 12, gates: [[0, 0], [3, 0], [9, 1]] },
};
```
Szum zamiast obrazu: `snow: [od, do]` w sekundach (od v0.10; nikt nie widzi, jak lalka się pojawia). Drzwi: `[sekunda, otwarcie od 0 do 1]`. Ekipa i `doll`: `[sekunda, x, z]`, a samo `[sekunda]` = nie ma jej.

- Scena wstawia klip na taśmę krokiem `{ clip: 'gates_open' }` w chwili, gdy to się zaczyna.
- **◀◀ przytrzymane cofa coraz szybciej i samo zatrzymuje się 3 s przed ostatnim zdarzeniem.** Po puszczeniu taśma gra od tego miejsca. ▶▶ przewija do „teraz”, „TERAZ” wraca od razu. Najdalej 60 s, chyba że zdarzenie było dawniej: wtedy do niego.
- Cofa się cały monitor naraz. Na obrazie paski, szum, „◀◀ COFANIE” i godzina z taśmy.
- Klip zmienia tylko wygląd na czas jednej klatki kamery, potem wszystko wraca (`try/finally`). Kolizje i flagi się nie ruszają.
- **Ekipa na taśmie:** kto teraz stoi, stoi tam też na nagraniu, chyba że klip mówi inaczej. Kto teraz idzie, tego na nagraniu nie ma.

---

## c) Scenki (cz. 2)

Osobne kroki `cam` i wyzwalacze `watch` / `seen` z planu nie były potrzebne: wystarczyły flagi. Nowe kroki: `{ clip }`, `{ wave: 'pietro', at, seconds }` (macha) i `{ until: { flaga: wartość } }` (scena czeka na gracza).

**Jedna droga Aktu I** (`src/content/scenes.js`):

| Zadanie | Co się dzieje | Scena |
|---|---|---|
| drzwi → recepcja → zegar → bar → pokój za recepcją | podejdź i popatrz, jak w cz. 1 | – |
| Włącz komputer → Uruchom program | ✋ dwa razy, cztery pola „BRAK SYGNAŁU”; Tomek idzie na piętro | 3 |
| Usiądź przed monitorem | K1, K2, K4 i K3 zapalają się po zgłoszeniach; „Sprawdź, czy mnie widać”, Tomek macha; wybór | 4 |
| Obserwuj kamery | drzwi pokoju 101 uchylają się na K3 i tak zostają, także w hotelu; rozmowa i wybór | 5 |
| Spotkaj się z Tomkiem przy recepcji → Wróć do monitora | „Te drzwi były zamknięte”; gracz wychodzi z bazy i do niej wraca | 5 |
| Cofnij nagranie z kamery K2 | wrota otwierają się, gdy gracz jest już w bazie; Tomek woła przez radio; na taśmie nikogo przy nich nie ma | 13 (test) |
| Zajrzyj do sali balowej | jak dotąd, potem koniec Aktu I | – |

- Cofnięcia nie trzeba robić: kto od razu wejdzie do sali, idzie dalej.
- Zegar nocy czeka na 23:20, dopóki wrota są zamknięte; inaczej noc skończyłaby się komuś, kto chodzi po swojemu.
- Kaseta w środku sceny zaczyna ją od początku; jeśli gracz siedział, zadanie prosi go, żeby usiadł znowu.
- Gdy komputer jest włączony, stare demo z Tomkiem (bar) już się nie zaczyna: Tomek jest potrzebny na górze.

Dalsze sceny: **20** lalka w holu (klip z `doll` na K1), **27** nagrania (K2 na strychu, K3, K1, K4), **28** obrócona K4.

**Strach (`STRACH.md`):**
- Gracz siedzi tyłem do ciemnego holu. Monitor daje wiedzę i zabiera plecy.
- Nie więcej niż jedna zmiana na monitorze naraz. Cztery pola to dużo na małym ekranie.
- Kamery nie kłamią: na „teraz” zawsze jest to, co gracz zastanie na miejscu.

---

## d) Testy

**Cz. 1 (w `scripts/check.js`, zrobione):** nie ma przycisków, wizjera ani klawiszy kamery; cel zalicza się po ok. 1 s patrzenia z bliska, a nie z boku, z daleka ani po dwóch zerknięciach; liczy się tylko bieżące zadanie; każdy z 6 celów da się obejrzeć; Akt I przechodzi się samymi zadaniami do zakończenia; kaseta z v0.8 zachowuje miejsce, godzinę, obejrzane rzeczy i radio, a kaseta bez zegara zaczyna o 21:30.

**Cz. 2 (zrobione, zestawy `monitor`, `monitor saves` i `act 1`):**
1. Obraz każdej kamery zmienia się raz na sekundę i nie częściej; najwyżej jedna kamera na klatkę; poza bazą i przy wyłączonym monitorze żadna.
2. K1 kolorowa, K2–K4 zielone. Po narysowaniu kamery piętra, latarka, otoczenie, mgła, drzwi, ekipa i lalki są takie jak przed nim, także przy cofniętej taśmie.
3. Cofnięta K2 pokazuje wrota zamknięte, „teraz” otwarte; w hotelu są otwarte cały czas.
4. Drzwi pokoju 101 zostają uchylone w prawdziwym hotelu.
5. Zapis i wczytanie w środku każdej sceny monitora; kaseta bez danych monitora działa.
6. Układ 844×390, stukanie, dwa palce naraz (◀◀ i radio), pauza, klawiatura.
7. Cały Akt I samymi zadaniami, z cofaniem i bez.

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
