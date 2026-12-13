# Etap v0.7 „Krótkofalówka, zadania, prowadzenie, ekipa”: plan

Stan: **wykonane 13.12.2026 (cz. 1–3), czeka na sprawdzenie i scalenie.** Gałąź: `etap-v0.7`. Źródła: `SCENARIUSZ-ROBOCZY.md` (rozdz. 1, 4a, 6, 8), `GDD.md` 6.3, 6.5, 6.6, `POSTACIE.md`, `SCENY.md` 1–5, `STRACH.md`, `DO-DECYZJI.md` nr 1 i 25.

**Cel:** gracz słyszy ekipę przez krótkofalówkę i sam po nią sięga, zawsze wie, dokąd iść (zadanie + strzałka), a ekipa to trzy postacie z kart 1–3, które widać z daleka i które chodzą po hotelu.

**Zasada pracy (ponytail):** rozbudowujemy to, co jest. Krótkofalówka = istniejący `src/radio.js`, sceny = `src/scenes.js`, wybory = istniejące przyciski `#choices`. Żadnego drugiego systemu kolejek ani drugiego UI wyborów.

**W zakresie:** krótkofalówka 2.0, zadania, strzałka, dźwięk z kierunku celu, podpowiedź „?”, ekipa 1–3 (imiona, kwestie, sylwetki, chodzenie), demo na obecnym parterze.

**Poza zakresem:** piętra i schody (v0.8), monitor kamer (v0.9), lalki (v0.10), dziecko postaci 1, wybór ekipy (prolog, v0.13), nagrania głosu. Ręczna kamera **zostaje** (decyzja Szymona w toku, `STATUS.md`).

**Z rekomendacji (★, zapisane w `DECYZJE.md`):** skład stały 1–2–3 i role według charakteru: postać 1 = {BAZA}, postać 2 = {PIWNICA}, postać 3 = {PIĘTRO} (`DO-DECYZJI.md` nr 25 A). Liczba kandydatów (nr 1) nie dotyczy tego etapu.

---

## a) Krótkofalówka 2.0 (część 1)

### Stany (`radio.js`)

```
cisza ──wiadomość──▶ sygnał ──sięgnij──▶ w ręku ──posłuchaj──▶ mówi ──koniec──▶ (odpowiedzi?) ──▶ w ręku ──po T.radio.lowerAfter s──▶ cisza
                       │  ▲                  └──odpowiedz──▶ wybór kwestii ──▶ flagi ──┘
                       └──┘ co T.radio.signalEvery s: trzask + sygnał, przycisk miga
ważna wiadomość: cisza ──────────────▶ w ręku (samo) ──▶ mówi ──▶ …
```

- **Cisza:** radio wisi przy pasku. Przycisk 📻 zwykły.
- **Sygnał [ustalone]:** przyszła wiadomość. Trzask + krótki sygnał (`audio.radioCrackle` + `audio.beep`), przycisk 📻 miga (klasa CSS). **Bez napisu.** Sygnał powtarza się co `T.radio.signalEvery` (6 s gry) [propozycja z GDD 6.3]. Wiadomość czeka bez końca; nie przepada.
- **Sięgnięcie [ustalone]:** przycisk 📻 (telefon) albo **R** (komputer). Na dole ekranu, pośrodku, pojawia się **rysunek krótkofalówki** (sam CSS: korpus, antena, kratka głośnika, dioda; bez plików graficznych). Po prawej dwa przyciski w miejscu wyborów scen: **„▶ Posłuchaj”** i **„🎙 Odpowiedz”** (ten tylko, gdy wiadomość czeka na odpowiedź).
- **Posłuchaj:** kwestia z napisem „📻 Imię: tekst”, filtr radia, szum (jak dziś). Po niej przyciski wracają („Posłuchaj” = powtórz, „Odpowiedz”, jeśli są odpowiedzi). Wiadomość bez odpowiedzi: radio samo wraca do pasa po `T.radio.lowerAfter` (3 s).
- **Odpowiedz:** 2–3 kwestie gracza jak wybory w scenach (te same przyciski, `📻 1 …`), ustawiają flagi; opcjonalnie odpowiedź rozmówcy (`then`). Można odpowiedzieć bez słuchania: to też wybór (np. zbycie kogoś).
- **Ważna wiadomość** (`important: true`) [propozycja z GDD 6.3]: radio „samo się odzywa”, bez sięgania: od razu w ręku i mówi. Do ważnych momentów (koniec Aktu I, ucięcie 23:39, scena wejścia).
- **Rozmowa ciągła:** gdy radio jest w ręku, kolejne kwestie radiowe tej samej rozmowy lecą od razu, bez ponownego sięgania.
- **Pauza** zatrzymuje wszystko (zegar gry): sygnał, mówienie, odliczanie do opuszczenia radia.
- **Sięgnięcie bez wiadomości:** pokazuje ostatnią wiadomość do „Posłuchaj” (zastępuje stary przycisk „powtórz”).

### Jedna kolejka (koniec nakładania się, znany problem ze `STATUS.md`)
- **Wszystkie kwestie** idą przez kolejkę w `radio.js`: wiadomości radia (beaty z `events.js`) i kwestie scen (`say`), także te mówione twarzą w twarz (bez `radio: true`, lecą od razu, bez sięgania).
- Scena wywołuje `radio.speak(kwestia, poKońcu)`; krok sceny czeka na koniec kwestii (zamiast własnego `later(say(st), run)`).
- **W trakcie sceny** pierwszeństwo mają kwestie sceny; wiadomości spoza sceny czekają w kolejce **bez sygnału** i odzywają się po scenie.
- Scena startuje, gdy nikt nie **mówi** (`radio.talking`), a nie gdy kolejka jest pusta: nieodebrana wiadomość nie blokuje scen.
- Zasada: w każdej chwili mówi najwyżej jedna osoba. Asercja to sprawdza w każdym kroku gry.

### Format danych (do dopisywania przez Szymona) w `src/content/scenes.js`

```js
// Wiadomości radia: id → kto mówi (rola), po kolei; teksty w pl.js pod PL.radio.<id>.<klucz>
export const RADIO = {
  upstairs: {
    lines: [['pietro', 'hello']],
    replies: [ // opcjonalnie: „Odpowiedz” (2–3)
      { text: 'come_down', set: { tomek_down: true }, then: [['pietro', 'ok']] },
      { text: 'stay', set: { tomek_down: false } },
    ],
  },
  wrapUp: { lines: [['baza', 'wrap']], important: true }, // odzywa się samo
};
```
- W scenie kwestia przez radio dalej wygląda tak: `{ say: 'pietro', line: 'q', radio: true }`, a odpowiedź: `{ choose: [...], radio: true }` (format A2 bez zmian; od v0.7 te kroki przechodzą przez sięgnięcie i przyciski radia). Nowy znacznik na kroku: `important: true` (odzywa się samo).
- `npm run check` sprawdza: każda wiadomość ma tekst dla każdej kwestii, rola istnieje w `PL.names`, odpowiedzi mają 2–3 opcje.
- Beaty z `events.js` (`radio.say('bell')`) zostają, tylko ich dane przechodzą z `pl.js` do `RADIO`.

### Zapis
- Dziś radio zapisuje tylko listę odtworzonych beatów. Nowy kształt: `radio: { played: [...], waiting: [...] }` (`waiting` = beaty z sygnałem, nieodebrane). **Wersja zapisu 4**, migracja v3 → v4: `radio: [...]` → `{ played: [...], waiting: [] }`.
- Nowe moduły z części 2–3 (`tasks`, `crew`) dopisują się do zapisu jako opcjonalne: brak = stan początkowy, bez zmiany wersji.

### Liczby (`tuning.js`, `T.radio`)
`signalEvery: 6` (s), `lowerAfter: 3` (s), `minLength`, `perChar` (jak dziś).

---

## b) Zadania (część 2)

- **Jedno zdanie u góry ekranu** (pośrodku, pod paskiem przycisków, mała czcionka maszynowa, np. „Podejdź do recepcji”). Nowe zadanie wchodzi z krótkim sygnałem, wykonane gaśnie z „✓”.
- Ustawiane i kończone **krokiem sceny**:
  - `{ task: 'reception', at: 'bell' }`: nowe zadanie, cel = punkt z `SPOTS`; tekst w `PL.tasks.reception = { text, hint }`;
  - `{ done: 'reception' }`: zadanie wykonane (scena przy celu ma wyzwalacz `near` i ten krok jako pierwszy);
  - opcjonalnie `sound: 'bell'` przy zadaniu: dźwięk z celu co `T.guide.soundEvery` (część c).
- **Notes 📓 znika** (`PLAN-PRZEBUDOWY.md` rozdz. 2). **Ujęcia Aktu I stają się zadaniami po kolei**: gdy żadna scena nie dała zadania, `shots.js` podaje następne nienagrane ujęcie jako zadanie („Nagraj: zamknięte drzwi wejściowe”) z celem w miejscu ujęcia. Nagranie ujęcia kończy zadanie i włącza następne. Koniec Aktu I bez zmian (komplet ujęć → 23:50, inaczej 23:59), więc Akt I dalej da się przejść.
- Zadanie ze sceny ma pierwszeństwo przed ujęciem; po jego wykonaniu wraca lista ujęć.
- Ręczna kamera zostaje (🎥 REC NV), bo ujęcia się nią nagrywa.
- Zapis: `tasks: { id, at, since }`.

## c) Prowadzenie (część 2)

- **Strzałka [ustalone: gracz zawsze wie, dokąd iść]** na krawędzi ekranu, w stronę celu zadania, **tylko gdy celu nie widać** (poza kadrem albo za ścianą: `level.lineOfSight`). Zwykły element HTML obracany w CSS (0 wywołań rysowania). Za plecami gracza strzałka stoi przy dolnej krawędzi i wskazuje w bok.
- Znika: przy celu (bliżej niż `T.guide.near`, 2,5 m), **w trakcie straszaków** (`STRACH.md`: nie psuć napięcia; przez `T.guide.scareQuiet` s po każdym mocnym straszaku i w trakcie sceny wejścia), w trakcie „patrz na” i gdy radio jest w ręku.
- **Dźwięk z kierunku celu** (opcjonalny, w danych zadania `sound`): co `T.guide.soundEvery` (20 s), gdy gracz jest dalej niż 6 m. Ten sam zestaw dźwięków co w scenach (`SOUNDS`).
- **Podpowiedź „?” [propozycja z GDD 6.5]:** po `T.hintAfter` (120 s) od ustawienia zadania bez jego wykonania pojawia się przycisk „?” (48 px, górny pasek, prawa strona). Stuknięcie: jedno zdanie podpowiedzi jako napis (`PL.tasks.<id>.hint`), licznik od nowa. Komputer: **H**.
- Na razie płasko: jedno piętro, bez schodów (piętra w v0.8; wtedy strzałka dostanie „w górę / w dół”).

## d) Ekipa: postacie i kwestie (część 1)

- Stara ekipa v0.4 (Realizatorka c1, Dźwiękowiec c3, Kierowca c6 w `pl.js`) znika. Zastępują ją **postacie 1–3 z `POSTACIE.md`** w rolach {BAZA}, {PIWNICA}, {PIĘTRO} (domyślnie 1–2–3).
- **Imiona [propozycja, do akceptacji Szymona; `DO-DECYZJI.md` nr 31]:** postać 1 **Ewa** (rocznik ok. 1967), postać 2 **Magda** (ok. 1974), postać 3 **Tomek** (ok. 1971). Zwykłe imiona tamtych roczników, łatwe do odróżnienia w napisach i w głosie. W kodzie w jednym miejscu: `PL.crew` w `pl.js` (rola → imię wylicza się z niego).
- **Kwestie** przepisane pod charaktery (ton z `POSTACIE.md`, bez cukierkowości, **wszyscy sceptyczni** [ustalone]):
  - Ewa ({BAZA}): rzeczowo, krótko, rozkazuje i racjonalizuje („stary zamek, przeciąg”).
  - Magda ({PIWNICA}): czarny humor, obojętność, żarty z własnej trzeźwości, nic jej nie rusza.
  - Tomek ({PIĘTRO}): cicho, grzecznie, zmęczony; tłumaczy sobie dziwne rzeczy rozsądnie („to pewnie rury”), ale wyraźnie nie chce tu być; pieniądze na leczenie matki.
- Na razie stare beaty Aktu I (drzwi, klaskanie, dzwonek, kroki, 23:39, północ) z nowymi głosami. Kto gdzie jest w starej treści: Ewa i Magda przed hotelem (szarpią drzwi), Tomek na piętrze 1 (wszedł od kuchni). Nowa fabuła przyjdzie w etapach treści (v0.11+).
- Przykładowe kwestie (pełne w `pl.js` w części 1):
  - Ewa: „Słyszałeś ten huk? Drzwi się zatrzasnęły i nie puszczają. Stary zamek, przeciąg. Szarpiemy dalej, ty kręć swoje.”
  - Magda: „Jak drzwi nie puszczą, wejdziemy oknem. Pierwszy raz wchodzę do hotelu oknem na trzeźwo.”
  - Tomek: „Pod podłogą coś chodzi. Ciężko. To pewnie rury, prawda? Stare hotele tak mają.”
- **Odpowiedzi** dostają 2 wiadomości (żeby „Odpowiedz” było w grze od części 1): Tomek z piętra (`upstairs`: „Zejdź do holu” / „Rozkładaj dalej”) i Magda przy dzwonku (`bell`: „To ja” (kłamstwo) / „Nie ja”). Flagi zapisują się do wspólnych flag scen.

## d2) Ekipa: wygląd i ruch (część 3)

- **Wygląd:** prosta sylwetka z brył (tułów, głowa bez twarzy, ręka z latarką), ciemne ubrania w 3 odcieniach, widziana z daleka i w półmroku [propozycja ze scenariusza rozdz. 6]. Latarka to jasny stożek bez prawdziwego światła (addytywny materiał, bez cieni i bez `SpotLight`). **Jedna `InstancedMesh` na sylwetki + jedna na stożki = 2 wywołania rysowania na całą ekipę** (limit: 3).
- **Ruch:** po siatce mapy, najprostsze BFS po kafelkach (`level.isSolid`, drzwi sali tylko otwarte), chód `T.crew.walkSpeed` (1,1 m/s), bez przenikania przez ściany. Drogę liczymy tylko przy nowym celu i co `T.crew.repath` (1 s) przy „idź za graczem”.
- **W danych sceny:**
  - `{ walk: 'pietro', to: 'bar' }` idzie do punktu (scena idzie dalej); `{ walk: 'pietro', to: 'bar', wait: true }` scena czeka na dojście;
  - `{ walk: 'baza', from: 'door', to: 'bell' }` najpierw stawia postać w punkcie `from` (pojawienie się poza wzrokiem gracza);
  - `{ follow: 'baza' }` idzie za graczem (zatrzymuje się 1,5 m za nim), `{ stay: 'baza' }` zostaje.
- Postać, której nie postawiła żadna scena, jest niewidoczna (w starej treści ekipę tylko słychać).
- Dziecka postaci 1 **nie robimy** w tym etapie.
- Zapis: `crew: { baza: { x, z, follow } … }`.

## e) Demo na obecnym parterze (część 3)

**Wykonane inaczej niż w pierwszym szkicu** (`DECYZJE.md`, 13.12.2026): w starej treści Ewa i Magda stoją przed zatrzaśniętymi drzwiami, więc w środku jest tylko Tomek. Demo gra więc Tomek, a włącza je odpowiedź przez radio po scenie wejścia. Scenka „Też to słyszysz?” i księga gości zostają.
1. **Po scenie wejścia** Tomek mówi przez radio, że jest na piętrze. „🎙 Odpowiedz”: „Zejdź do holu” (`pietro_down`) włącza demo; „Rozkładaj dalej” = Tomek zostaje na górze, demo się nie zaczyna (też skutek wyboru).
2. **`demo_meet`** (wejście do holu): Tomek schodzi po schodach i idzie do recepcji, przez radio: „Zszedłem, jak mówiłeś”. Zadanie „Podejdź do Tomka przy recepcji” ze strzałką.
3. **`demo_bar`** (przy recepcji): twarzą w twarz „W barze buczy lodówka, czyli gdzieś jest prąd”; Tomek idzie do baru (słychać jego kroki, widać latarkę). Z baru przez radio (sygnał, sięgnij, posłuchaj): dwie szklanki letniej herbaty, „pewnie stróż tu nocuje. Wracać, czy przyjdziesz?”. Odpowiedź:
   - „Wracaj do recepcji” (`tomek_back`): Tomek sam wraca, zadanie „Zaczekaj na Tomka przy recepcji”;
   - „Czekaj, idę do ciebie”: zadanie „Idź do Tomka do baru” ze strzałką i pukaniem w ladę co 20 s (dźwięk z kierunku celu).
4. **`demo_follow`** (przy barze): „Ktoś tu siedział przed nami, pewnie stróż na obchodzie. Chodź, wracamy.” Tomek idzie za graczem, zadanie „Wróć z Tomkiem do recepcji”.
5. **`demo_end`** (przy recepcji): „Zostanę przy recepcji. Jakby co, jestem na kanale.” Tomek idzie do lady; dalej wracają ujęcia Aktu I.
- **Podpowiedź:** każde zadanie demo ma zdanie pod „?” (np. „Bar jest za jadalnią: z holu w lewo, przez jadalnię i drzwi w jej rogu. Tomek puka w ladę.”).

---

## f) Asercje do `scripts/check.js`

**Część 1 (radio):**
1. Wiadomość daje sygnał (trzask + sygnał) i miganie przycisku, **bez napisu**, dopóki gracz nie sięgnie.
2. Nieodebrana wiadomość czeka, a sygnał powtarza się co `signalEvery` (co najmniej 3 razy w 20 s gry).
3. Sięgnięcie pokazuje rysunek radia i przyciski; „Posłuchaj” pokazuje napis z imieniem (`Ewa:`, `Magda:`, `Tomek:`).
4. „Odpowiedz” → wybór kwestii → flaga ustawiona (i odpowiedź rozmówcy, jeśli jest).
5. Ważna wiadomość odzywa się sama (napis bez sięgania).
6. Kwestia sceny i wiadomość radia nigdy nie lecą naraz (sprawdzane w każdym kroku 2 min gry z demo i beatami).
7. Pauza zatrzymuje radio (sygnał, mówienie i licznik stoją).
8. Zapis i wczytanie w trakcie sygnału nie gubią wiadomości (po wczytaniu sygnał wraca).
9. Kaseta v3 wczytuje się po migracji do v4 (radio jako obiekt).
10. Przycisk radia ≥ 48 px, w safe-area, na prawej połowie; stuknięcie działa przy trzymanym joysticku (prawdziwy dotyk 2 palcami, jak w A2); odpowiedzi na podniesienie palca; R i 1/2/3 na komputerze.
11. Walidacja danych `RADIO` (teksty, role, liczba odpowiedzi).

**Część 2 (zadania i prowadzenie):**
12. Krok `task` pokazuje zdanie u góry; `done` je kończy; bez zadania sceny pokazuje się następne ujęcie.
13. Strzałka wskazuje cel z 6 miejsc parteru (kąt strzałki zgodny z kierunkiem do celu ±20°), znika przy celu, gdy cel jest w kadrze i widoczny, i w trakcie straszaka.
14. „?” pojawia się po `hintAfter` bez postępu, stuknięcie pokazuje podpowiedź.
15. Notes 📓 usunięty; Akt I dalej kończy się po komplecie ujęć.

**Część 3 (ekipa i demo):**
16. Postać dochodzi do punktu z każdego z 5 punktów startowych i nigdy nie stoi w ścianie (w każdym kroku `isSolid` = fałsz).
17. „Idź za graczem”: po przejściu gracza przez 3 pomieszczenia postać jest bliżej niż 4 m.
18. Ekipa: ≤ 3 wywołania rysowania (różnica z ekipą i bez).
19. Demo przechodzi się od wejścia do końca w obu wariantach odpowiedzi; konsola bez błędów; zrzuty: sylwetka Ewy przy recepcji, strzałka, radio w ręku.

## Ryzyka

| Ryzyko | Zabezpieczenie |
|---|---|
| **Za dużo przycisków po prawej** (wybory, ✋, radio, kamera) | radio używa tego samego miejsca co wybory; nigdy dwa zestawy naraz (radio czeka, gdy scena pokazuje wybór); asercja 10 i zrzut |
| **Nieodebrana wiadomość blokuje grę** (koniec Aktu I czeka na ciszę radia) | scena startuje przy `talking`, nie `busy`; koniec Aktu I i ucięcie 23:39 to wiadomości ważne; `wrapGiveUp` zostaje |
| **Sygnał co 6 s irytuje** | liczba w `tuning.js`; sygnał cichy i krótki; w scenie nie dzwoni |
| **Jedna kolejka psuje sceny A2** (czasy kwestii, „patrz na”) | testy A2 (sceny, wybory, zapis w trakcie sceny) muszą przejść bez zmian |
| **Strzałka psuje grozę** | znika przy straszakach, przy celu i gdy cel widać; mała i półprzezroczysta |
| **Ekipa w ścianie / utknięta** | BFS po kafelkach + asercja 16; po 10 s bez postępu postać przeskakuje na następny kafelek drogi (poza wzrokiem gracza) |
| **Wydajność na telefonie** | ekipa 2 wywołania, strzałka w HTML, BFS tylko przy nowym celu (mapa 50 × 40 = 2000 kafelków, < 1 ms) |
| **Zapis v4 psuje stare kasety** | migracja krokami v1 → v2 → v3 → v4, asercja 9 + stare asercje migracji |
| **Kwestie brzmią cukierkowo albo „wierzą w duchy”** | przegląd tekstów z kartami postaci i `STRACH.md` przed commitem |

## Kolejność wykonania (części)
1. **Cz. 1 (radio):** stany radia, rysunek, posłuchaj / odpowiedz, powtarzany sygnał, ważne wiadomości, jedna kolejka radia i scen, dane `RADIO`, nowa ekipa w `pl.js`, przepisane kwestie, zapis v4 z migracją; asercje 1–11.
2. **Cz. 2 (zadania i prowadzenie):** zadania (kroki `task`/`done`), ujęcia jako zadania, usunięcie notesu, strzałka, dźwięk celu, „?”; asercje 12–15.
3. **Cz. 3 (ekipa i demo):** sylwetki, chodzenie i „za graczem”, kroki `walk`/`follow`/`stay`, demo 3 scenek, zrzuty, przegląd, scalenie; asercje 16–19.
