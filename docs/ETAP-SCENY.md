# Etap A2 „Silnik scenek” (v0.6): plan

Stan: **przygotowane 11.12.2026, do wykonania w częściach.** Gałąź: `etap-v0.6`. Numer: w `ROADMAP.md` A2 nie miał numeru, więc dostał **v0.6**, a dalsze etapy przesunęły się o jeden (v0.7 krótkofalówka i ekipa … v0.13 prolog).

**Cel:** sceny opisane jako dane, a nie kod. Szymon (albo Claude) dopisuje scenę w `src/content/scenes.js` i tekst w `src/content/pl.js`, bez ruszania silnika.

**W zakresie:** silnik scen, flagi, autozapis na początku sceny, wybory (także w trakcie chodzenia), napisy z imieniem mówiącego, krótkie przejęcie wzroku, przycisk „ręka”, zapis per moduł (wersja 3 z migracją z v2), demo z 2 scenkami na obecnym parterze.

**Poza zakresem (następny etap v0.7):** krótkofalówka 2.0 (sięganie, posłuchaj / odpowiedz), zadania, strzałka, ekipa jako postacie. W A2 wybór „przez radio” wygląda jak zwykły wybór, tylko z ikoną 📻.

**Bez zmian w A2:** scena wejścia, dzwonek, 23:40 i koniec Aktu I zostają w `src/events.js`. Przeniesiemy je do danych razem z nową treścią (etapy aktów), żeby nie psuć tego, co działa.

---

## a) Format sceny (`src/content/scenes.js`)

Jedna scena = jeden obiekt. Pola mają te same nazwy co w `SCENY.md`. Tekstów nie ma w tym pliku: każda kwestia i każdy wybór to krótki klucz, a tekst leży w `pl.js` pod nazwą sceny. To zasada z `CLAUDE.md`: wszystkie teksty w jednym pliku.

```js
// src/content/scenes.js
export const SCENES = [
  {
    id: 'guestbook',                 // krótka nazwa (angielska), unikalna
    place: 'Hol',                    // pomieszczenie z listy pod mapą (strefa)
    trigger: { hand: 'bell' },       // co ją uruchamia (niżej: lista wyzwalaczy)
    steps: [                         // kroki po kolei; każdy czeka, aż się skończy
      { look: 'bell', seconds: 1.2 },
      { say: 'ty', line: 'last' },
      { wait: 1 },
      { say: 'ty', line: 'below' },
      { sound: 'scratch', at: 'player' },
    ],
    sets: { read_book: true },       // flagi ustawiane na końcu sceny
    next: null,                      // scena, która startuje zaraz po tej (albo null)
  },
];
```

```js
// src/content/pl.js (fragment)
scenes: {
  guestbook: {
    last: 'Ostatni wpis: 31 grudnia 1999. „Wycieczka szkolna, bal karnawałowy, 24 osoby”.',
    below: 'Pod spodem ktoś dopisał dziecięcym pismem: „Wrócimy”.',
  },
},
names: { ty: 'Ty', boss: 'Szef', baza: 'Realizatorka', pietro: 'Dźwiękowiec', piwnica: 'Kierowca' },
```

### Kroki (`steps`)
| Krok | Zapis | Co robi | Kiedy się kończy |
|---|---|---|---|
| **kwestia** | `{ say: 'boss', line: 'take' }` | napis „Szef: …” na dole ekranu; nagranie, jeśli jest (`<scena>_<line>.mp3`, jak w `GLOSY.md`) **[propozycja, nie w A2: na razie tylko szum radia]** | po czasie czytania (jak w krótkofalówce: min. 2,5 s + długość tekstu) albo po nagraniu |
| kwestia przez radio | `{ say: 'pietro', line: 'wave', radio: true }` | to samo + trzask krótkofalówki i ikona 📻 przy imieniu | jw. |
| **wybór** | `{ choose: [opcja, opcja, opcja] }` | 2–3 duże przyciski; gracz może chodzić | po stuknięciu w opcję |
| opcja wyboru | `{ text: 'yes', set: { heard: true }, then: [kroki], next: 'hear_yes' }` | `text`: klucz tekstu; `set`: flagi; `then`: krótka odpowiedź w tej samej scenie (np. reakcja szefa); `next`: inna scena zamiast reszty tej | — |
| czynność zamiast słów | `{ text: 'take', silent: true, set: {…} }` | od v0.20.1: zwykłą opcję Nowak najpierw mówi na głos, tej nie | jw. |
| wybór przez radio | `{ choose: [...], radio: true }` | w A2: ikona 📻 przy przyciskach; od v0.7: najpierw sięgnij po krótkofalówkę | jw. |
| **pauza** | `{ wait: 1.5 }` | nic się nie dzieje (sekundy czasu gry, stoją w pauzie) | po czasie |
| **dźwięk** | `{ sound: 'knock', at: 'G' }` | nazwany dźwięk z `audio.js` w miejscu: znak z mapy, `player`, `bell`, `door` | od razu (dźwięk gra dalej sam) |
| **patrz na** | `{ look: 'G', seconds: 1.2 }` | kamera sama obraca się w stronę celu i na chwilę zostaje; maks. 1,5 s | od razu (obrót trwa w tle, następny krok, np. kwestia, idzie równolegle); sterowanie wraca po czasie |
| **ręka** | `{ hand: 'computer', label: 'turn_on' }` | czeka, aż gracz podejdzie do celu i stuknie „ręka” | po stuknięciu |
| **akcja** **[propozycja, nie w A2]** | `{ do: 'openBallroom' }` albo `{ do: 'camOn', arg: 'K1' }` | nazwana funkcja z kodu (lista w silniku, `src/scenes.js`) | od razu |
| **flagi** | `{ set: { boss: 'deal' } }` | ustawia flagi w środku sceny | od razu |
| warunek | dowolny krok + `if: { boss: 'cold' }` | krok wykona się tylko, gdy flagi się zgadzają | — |

Mówiący (`say`): `ty` (bohater, tylko napis), `boss`, role ekipy `baza`, `piwnica`, `pietro` (`POSTACIE.md`; w A2 wskazują na obecną ekipę z v0.4), później `kid` i inne. Imię na napisie bierzemy z `PL.names`.

### Wyzwalacze (`trigger`)
Kilka pól naraz = wszystkie muszą być spełnione. Scena startuje raz (`repeat: true` to **[propozycja, nie w A2]**) i tylko wtedy, gdy żadna inna scena nie trwa.
| Wyzwalacz | Zapis | Kiedy |
|---|---|---|
| wejście do strefy | `{ enter: 'Hol' }` | gracz jest w pomieszczeniu z listy pod mapą |
| blisko miejsca | `{ near: 'G', distance: 5 }` | gracz jest bliżej niż `distance` metrów od znaku z mapy (`G`, `bell`, `door`) |
| flaga | `{ flag: { heard: true } }` | flagi mają te wartości |
| koniec innej sceny | `{ after: 'office_radio' }` | tamta scena się skończyła (scena może też startować przez `next`) |
| przycisk „ręka” | `{ hand: 'bell', distance: 2 }` | gracz stoi blisko i patrzy w stronę celu; pojawia się ✋; scena startuje po stuknięciu |
| zdarzenie z kodu **[propozycja, nie w A2: zamiast tego flaga, np. `flag: { entrance: true }`]** | `{ event: 'entrance' }` | kod ogłosił zdarzenie (np. koniec sceny wejścia z `events.js`); silnik zapamiętuje je jako flagę `event_entrance`, więc przeżywa zapis |

Flagi to proste wartości (`true`/`false`, tekst, liczba). Silnik zapisuje je w kasecie. Ta sama flaga może przyjść z wyboru, z `sets` albo z kodu.

---

## b) Test formatu: sceny P2, 3 i 4

Zapis próbny (tylko w tym dokumencie). Teksty robocze.

### P2 · Biuro: szef (3 wybory)
```js
{
  id: 'office_boss', place: 'Biuro', trigger: { after: 'office_radio' },
  steps: [
    { sound: 'door', at: 'door' },
    { say: 'boss', line: 'report' },
    { say: 'boss', line: 'idea' },
    { say: 'boss', line: 'take' },
    { choose: [
      { text: 'take_yes',  set: { boss: 'ok' },   then: [{ say: 'boss', line: 'good' }] },
      { text: 'take_no',   set: { boss: 'cold' }, then: [{ say: 'boss', line: 'press' }] },
      { text: 'take_raise', set: { boss: 'deal' }, then: [{ say: 'boss', line: 'or_out' }] },
    ] },
    { say: 'boss', line: 'crew' },
    { choose: [
      { text: 'who_would', set: { boss_tip: true }, then: [{ say: 'boss', line: 'tip' }] },
      { text: 'my_pick',   set: { boss_tip: false } },
    ] },
    { say: 'boss', line: 'been_there' },                 // „Byłem tam kiedyś. Na otwarciu.” (cicho)
    { choose: [
      { text: 'how_was', set: { asked_boss: true }, then: [{ say: 'boss', line: 'gold' }] },
      { text: 'silence', set: { asked_boss: false } },
    ] },
    { sound: 'lighter', at: 'boss' },
  ],
  next: 'crew_pick',
}
```
Wniosek: przy trzech decyzjach z odpowiedziami szefa osobna scena na każdą odpowiedź byłaby nieczytelna. **Format poprawiony:** opcja ma `then` (krótkie kroki w tej samej scenie). `next` przy opcji zostaje tylko do prawdziwych rozgałęzień.

### 3 · Setup w bazie („ręka”)
```js
{
  id: 'setup', place: 'Baza', trigger: { enter: 'Baza' },
  steps: [
    { hand: 'computer', label: 'turn_on' },
    { sound: 'pc_hum', at: 'computer' },
    { wait: 2 },
    { hand: 'computer', label: 'run_program' },
    { do: 'monitorOn' },                                   // 4 pola „BRAK SYGNAŁU” (monitor przyjdzie w v0.9)
    { look: 'monitor', seconds: 1.2 },
  ],
  next: 'cams_online',
}
```
Wniosek: „ręka” musi działać też jako **krok w środku sceny**, nie tylko jako wyzwalacz (kilka czynności po kolei przy jednym obiekcie). **Format poprawiony:** krok `{ hand, label }`; `label` to klucz napisu przy ✋ („Włącz komputer”).

### 4 · Kamery po kolei (wybór przez radio)
```js
{
  id: 'cams_online', place: 'Baza', trigger: { after: 'setup' },
  steps: [
    { say: 'baza', line: 'k1', radio: true },    { do: 'camOn', arg: 'K1' },
    { say: 'piwnica', line: 'k2', radio: true }, { do: 'camOn', arg: 'K2' },
    { say: 'piwnica', line: 'k4', radio: true }, { do: 'camOn', arg: 'K4' },
    { do: 'camOn', arg: 'K3' },
    { say: 'pietro', line: 'see_me', radio: true },
    { choose: [
      { text: 'i_see', then: [{ say: 'pietro', line: 'ok', radio: true }] },
      { text: 'wave',  set: { waved: true }, then: [{ do: 'crewWave', arg: 'K3' }, { say: 'pietro', line: 'waving', radio: true }] },
    ], radio: true },
    { wait: 20 },
  ],
  next: 'first_unease',
}
```
Wniosek: akcja potrzebuje argumentu (która kamera). **Format poprawiony:** `{ do, arg }`. Wybór przez radio to w A2 tylko oznaczenie `radio: true`; od v0.7 krótkofalówka 2.0 zamieni je na „sięgnij → odpowiedz” bez zmiany danych sceny.

Wszystkie trzy sceny mieszczą się w formacie z punktu a). Akcje `monitorOn`, `camOn` i `crewWave` dopiszemy w etapach, które wprowadzają monitor i ekipę. Do tego czasu silnik sprawdza listę akcji i zgłasza nieznaną akcję w `npm run check`.

---

## c) Zasady na telefon

- **Wybory:** 2–3 przyciski jeden pod drugim, każdy co najmniej 48 px wysokości (cel 56 px), tekst do 2 linii. Stoją **w prawej połowie ekranu**, na lewo od kolumny przycisków kamery (`right: 96px + safe-area`), nad napisami (dół co najmniej 120 px + `safe-area-inset-bottom`). Lewa połowa zostaje dla joysticka.
- **Stuknięcie w przycisk nie rusza widoku.** Przyciski leżą nad płótnem, więc dotyk nie trafia do rozglądania. Wybór następuje przy podniesieniu palca na tym samym przycisku (zwykłe `click`), żeby palec, który rozgląda się i przejedzie po przycisku, nic nie wybrał. Palec, który już rozgląda się po ekranie, dalej rozgląda (przechwycenie wskaźnika w `input.js`).
- **Przy wyborze można chodzić i rozglądać się.** Wybór nie ma limitu czasu [propozycja z `SCENY.md`]. Pauza chowa przyciski, a wznowienie je przywraca.
- **„Patrz na”** obraca kamerę płynnie (ok. 0,4 s) w stronę celu, trzyma ją, a całość trwa **najwyżej 1,5 s** (`T.scenes.lookMax`). Potem sterowanie wraca. W tym czasie ruch i rozglądanie są wstrzymane, a obrót nie liczy się jako „odwrócenie się” dla dzwonka.
- **Przycisk „ręka” ✋** (60 px, z krótkim napisem, np. „Księga gości”) pojawia się nad przyciskami kamery, gdy gracz stoi bliżej niż `distance` i patrzy w stronę celu (±45°). Znika, gdy się odwróci lub odejdzie. Reaguje na dotknięcie (jak przyciski kamery). W trakcie sceny pokazuje się tylko dla kroku `hand`.
- **Komputer:** wybory klawiszami 1–3 (numer widoczny na przycisku), „ręka” klawiszem E. Kliknięcie myszą przy zablokowanym kursorze nie trafia w przyciski, dlatego klawisze.
- **Napisy:** „Imię: tekst” (dla radia „📻 Imię: tekst”), rozmiar z ustawień. Jedna kwestia naraz: sceny i stara krótkofalówka mają wspólną kolejkę.

---

## d) Zapis per moduł (wersja 3)

Każdy moduł sam zapisuje i odtwarza swój stan. `main.js` tylko składa całość i nie grzebie w środku modułów (błąd 2 z `RAPORT.md`).

| Moduł | `save()` zwraca | `load(d)` |
|---|---|---|
| `player.js` | `{ x, z, yaw, pitch }` | teleport |
| `camera-rec.js` | `{ tape, clock }` | ustawia, kamera opuszczona |
| `shots.js` | ujęcia `{ id: zegar }` | odtwarza notes |
| `events.js` | flagi starych zdarzeń, wykonane straszaki | jak dziś + **sam ustawia drzwi wejściowe** (dziś robi to `main.js`) |
| `radio.js` | odtworzone beaty | jak dziś |
| `level.js` | `{ ballroomOpen }` | **sam ustawia drzwi sali** (dziś `main.js`) |
| `scenes.js` (nowy) | `{ flags, done, current }` | flagi i ukończone sceny; scena w toku startuje od początku |
| `clock.js` | nic | **`clear()` przy każdym wczytaniu** (znany problem ze `STATUS.md`: zadania zegara przeżywały wczytanie) |

- `main.js`: `snapshot()` = `{ player: player.save(), cam: …, scenes: scenes.save(), … }`, `restore(d)` = `clock.clear()` + `load()` każdego modułu.
- **Wersja zapisu 3.** Migracja v2 → v3 w `save.js`: dodaje `scenes: { flags: {}, done: [], current: null }`, a `ballroomOpen` przenosi pod `level`. Łańcuch migracji: v1 → v2 → v3 (każdy krok osobno, więc kasety z v0.4 też się wczytają).
- **Autozapis na początku każdej sceny** (przed pierwszym krokiem). Zapisana jest scena „w toku”. Po wczytaniu startuje od początku, a flagi ustawione przed nią zostają. Wybory zapisują flagi od razu, a następna scena robi autozapis, więc wybór nigdy nie przepada.

---

## e) Demo: 2 scenki na obecnym parterze

Teksty robocze. Ekipa z v0.4: `baza` = Realizatorka (c1), `pietro` = Dźwiękowiec (c3, „jest na piętrze”).

### Scenka 1 · „Też to słyszysz?” (wybór w trakcie chodzenia)
```js
{
  id: 'hear', place: 'Hol', trigger: { flag: { entrance: true }, near: 'G', distance: 6 }, // w kodzie: flaga zamiast event
  steps: [
    { sound: 'music', at: 'G' },                       // stłumiony walc zza drzwi sali (jest w audio.js)
    { wait: 2 },
    { say: 'pietro', line: 'q', radio: true },         // „Też to słyszysz? Na dole. Jakby ktoś puścił muzykę.”
    { choose: [
      { text: 'yes', set: { heard: true },  next: 'hear_yes' },  // „Słyszę. Za drzwiami sali.”
      { text: 'no',  set: { heard: false }, next: 'hear_no' },   // „Nic nie słyszę.”
    ], radio: true },
  ],
},
{
  id: 'hear_yes', place: 'Hol',
  steps: [
    { say: 'baza', line: 'record', radio: true },      // „To nagraj. Jak coś tam gra, chcę to mieć na taśmie.”
    { sound: 'knock', at: 'G' },                       // trzy powolne stuknięcia od środka
  ],
},
{
  id: 'hear_no', place: 'Hol',
  steps: [
    { say: 'pietro', line: 'still', radio: true },     // „…Bo ja dalej słyszę. Teraz bliżej. Jakby przy moim uchu.”
    { wait: 1.5 },
    { sound: 'scratch', at: 'player' },                // drapanie za ścianą tuż obok gracza
  ],
}
```
Wybór zmienia następną scenę: „tak” daje wskazówkę i dźwięk zza drzwi, a „nie” sprawia, że coś przychodzi bliżej. `STRACH.md`: gracz sam decyduje, czy przyznać się do strachu, a kłamstwo „nic nie słyszę” ma cenę. Dźwięk `knock` jest nowy (krótka synteza w `audio.js`); `music` i `scratch` już są. Wyzwalacz czeka na koniec sceny wejścia (`event: 'entrance'`) i na 6 m od drzwi sali, czyli zanim drzwi same się otworzą (3 m).

### Scenka 2 · Księga gości („ręka” + „patrz na”)
```js
{
  id: 'guestbook', place: 'Hol', trigger: { hand: 'bell', distance: 2 },
  steps: [
    { look: 'bell', seconds: 1.2 },
    { say: 'ty', line: 'last' },    // „Ostatni wpis: 31 grudnia 1999. «Wycieczka szkolna, bal karnawałowy, 24 osoby».”
    { wait: 1 },
    { say: 'ty', line: 'below' },   // „Pod spodem ktoś dopisał dziecięcym pismem: «Wrócimy».”
    { if: { heard: false }, say: 'pietro', line: 'again', radio: true }, // „Dalej nic nie słyszysz?”
  ],
  sets: { read_book: true },
}
```
Przy recepcji pojawia się ✋ „Księga gości”. Po stuknięciu kamera na chwilę opada na księgę, a potem sterowanie wraca. Ostatni krok pokazuje flagę z pierwszej scenki. Notatka ujęcia „Recepcja i księga gości” (`pl.js`) dostaje ten sam rok (1999), żeby się nie kłóciły.

---

## f) Asercje do `scripts/check.js`

**Dane (w Node, bez przeglądarki):**
1. Każda scena ma unikalne `id`. Każde `next`, `after` i opcja `next` wskazuje istniejącą scenę. Każdy `line`, `text` i `label` ma tekst w `pl.js`. Każdy `do` jest na liście akcji, a każdy `sound` w `audio.js`. Wybór ma 2–3 opcje, a `look` trwa najwyżej 1,5 s.

**W grze (telefon 844 × 390):**
2. Po scenie wejścia i podejściu na 6 m do drzwi sali startuje `hear`. Na napisie jest imię mówiącego („📻 Dźwiękowiec: …”).
3. Przyciski wyboru: 2 sztuki, każdy ≥ 48 px, całe w prawej połowie ekranu, w obszarze bezpiecznym, nie nachodzą na przyciski kamery ani napisy.
4. W trakcie wyboru joystick przesuwa gracza, a przyciski zostają.
5. Prawdziwe stuknięcie (`page.tap`) w opcję nie zmienia `yaw` ani `pitch`. Flaga `heard` jest ustawiona, a następna scena to `hear_yes`. Po wczytaniu kasety sprzed wyboru i wyborze „nie” następna scena to `hear_no`.
6. „Ręka”: daleko od recepcji przycisku nie ma; blisko i przodem jest ✋. Po stuknięciu startuje `guestbook`, a w ciągu 1,5 s gracz patrzy na księgę. Potem rozglądanie znów działa (ruch prawym kciukiem zmienia `yaw`).
7. Autozapis na początku sceny: kaseta ma `scenes.current` równe id sceny.
8. Zapis i wczytanie w trakcie sceny: flagi takie same, scena startuje od początku. Zadanie zegara zaplanowane przed wczytaniem nie wykona się po nim.
9. Kaseta v2 (wstrzyknięta do `localStorage`) wczytuje się po migracji, a po zapisie ma wersję 3. Kaseta v1 też.
10. Pauza w trakcie kwestii: napis i krok sceny stoją, a po wznowieniu scena idzie dalej.
11. W trakcie sceny nie startuje żaden straszak z `events.js` ani pogadanka ekipy.
12. Komputer: klawisz 1 wybiera pierwszą opcję, klawisz E naciska „rękę”.
13. Dotychczasowe asercje przechodzą (scena wejścia, koniec Aktu I, zapis), konsola bez błędów, draw calls bez zmian.

Zrzuty: `phone-30-choice` (wybór w holu), `phone-31-hand` (✋ przy recepcji), `phone-32-look` (kamera na księdze), `desktop-06-choice`.

---

## Ryzyka

| Ryzyko | Zabezpieczenie |
|---|---|
| **Dwa głosy naraz:** stara krótkofalówka (beaty z `events.js`) i kwestie scen | jedna kolejka w `radio.js`; w trakcie sceny `events.js` nie puszcza pogadanek ani straszaków (asercja 11) |
| **Przyciski wyboru zasłaniają** napisy, przyciski kamery albo „rękę” | stałe miejsce w prawej połowie, nad napisami, na lewo od kolumny kamery; asercja 3 sprawdza nachodzenie |
| **Przypadkowy wybór** palcem, który się rozgląda | wybór na `click` (podniesienie palca na tym samym przycisku); asercja 5 |
| **„Patrz na” odbiera sterowanie** i irytuje | maks. 1,5 s, tylko w ważnych momentach, liczba w `tuning.js` |
| **Zapis w trakcie sceny:** pół sceny wykonane, flagi częściowo ustawione | scena w toku zawsze startuje od początku; flagi z wyborów są ostateczne |
| **Migracja v2 → v3 i dalej v1 → v3** | migracje krokami; asercja 9 dla obu wersji |
| **Przeniesienie drzwi do `level.js` / `events.js`** może zepsuć scenę wejścia i drzwi sali po wczytaniu | istniejące testy sceny wejścia i zapisu muszą przejść bez zmian |
| **Scenka `hear` koliduje ze starą treścią** (beat „ktoś klaszcze” przy wejściu do sali) | demo jest w holu, przed salą; stary beat zostaje, oba można usłyszeć po kolei |
| **Zbyt rozbudowany silnik** | tylko kroki z tabeli; nowe rodzaje kroków dopiero wtedy, gdy wymaga ich scena z `SCENY.md` |
| **Desktop z zablokowanym kursorem** nie kliknie przycisku | klawisze 1–3 i E; asercja 12 |

## Kolejność wykonania (części)
1. **Cz. 1:** zapis per moduł (v3 z migracją), `clock.clear()`, silnik scen (kroki: kwestia, pauza, dźwięk, flagi, warunek, akcja), wyzwalacze, autozapis, walidacja danych w `check.js`.
2. **Cz. 2:** wybory (UI, telefon, klawisze), „patrz na”, „ręka”.
3. **Cz. 3:** demo (2 scenki), zrzuty, przegląd, scalenie.
