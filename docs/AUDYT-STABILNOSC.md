# Audyt stabilności (v0.6.1, 12.12.2026)

Zgłoszenie Szymona z telefonu: (1) chodzenie za szybkie i nierówne, (2) gra sama „wyłącza kasetę”, przerywa się albo „wywala link”.
Audyt bez zmian w kodzie: 3 niezależne przeglądy (czas i ruch, wychodzenie z gry, pamięć i wydajność) + symulacje pętli gry w Node. Numery linii według `main` z 12.12.2026 (v0.6).

Skala: **waga** krytyczna / wysoka / średnia / niska; **pewność** pewne / prawdopodobne / możliwe.

## Najważniejsze w skrócie

1. Limit klatek w `main.js` liczy ten sam czas dwa razy: cała gra (chodzenie, zegar, radio, sceny) biegnie 1,2–2,5× za szybko i co chwilę zmienia tempo. **To jest przyczyna (1).**
2. Gest „wstecz” od krawędzi ekranu (iPhone: lewa krawędź, Android: obie) wychodzi ze strony, bo gra nie ma żadnego wpisu w historii przeglądarki. **„Wywala link”.**
3. Nic się nie zapisuje przy wyjściu do innej aplikacji, a iOS/Android często przeładowuje kartę z grą WebGL po powrocie: gracz ląduje na „Włóż kasetę” i traci postęp od ostatniego punktu zapisu. Menu nie ma „Kontynuuj”. **„Wyłącza kasetę”.**
4. Bieg na joysticku przełącza się na jednym progu bez histerezy: kciuk przy krawędzi skacze 1,4 ↔ 3,0 m/s.
5. Zakończenie Aktu I przychodzi po ok. 15 min gry (23:50–23:59 czasu gry) z przyciskiem „⏏ MENU”, a przy błędzie nr 1 już po ok. 7–10 min. Nie jest zapisywane, więc wczytana kaseta kończy się znowu po kilku sekundach.

---

## A. Czas i ruch

### A1. Limit klatek liczy czas podwójnie — krytyczna, pewne
- **Gdzie:** `src/main.js:238-241`
  ```js
  if (last && gap < step - 2) return;
  const dt = last ? Math.min(gap / 1000, 0.05) : 0;
  last = gap < step * 2 ? t - (gap % step) : t;
  ```
- **Mechanizm:** gdy klatka przyjdzie w tolerancji (`step - 2 ≤ gap < step`), `gap % step === gap`, więc `last` cofa się do poprzedniej narysowanej klatki, a następna klatka liczy ten sam czas jeszcze raz. Także przy `gap > step` reszta jest liczona w dwóch kolejnych `dt`. Przy dokładnych znacznikach czasu wystarcza błąd zaokrąglenia liczb, żeby się to działo bez przerwy.
- **Jak wywołać:** dowolny telefon (60/90/120 Hz, tryb oszczędzania energii na iPhonie = 30 Hz), także komputer.
- **Symulacja** (dokładna kopia pętli, 10–20 s, limit 30 kl./s jak na telefonie; „tempo” = suma `dt` ÷ czas rzeczywisty, 1,00 = poprawnie):

  | Ekran | drganie klatek | narysowane kl./s | tempo gry | tempo w oknach 250 ms |
  |---|---|---|---|---|
  | 60 Hz | 0 ms | 40–48 | **1,50–1,91** | 0,93–2,53 |
  | 60 Hz | ±1 ms | 30–46 | **1,03–2,25** | 0,95–2,51 |
  | 60,05 Hz | 0 ms | 37 | **1,61** | 1,18–2,50 |
  | 90 Hz | ±1 ms | 30–50 | **1,03–2,24** | 0,94–2,32 |
  | 120 Hz | ±1 ms | 30–49 | **1,03–1,97** | 0,96–2,24 |
  | 144 Hz | ±1,5 ms | 38 | **1,37** | — |
  | 30 Hz (iOS oszczędzanie) | ±1 ms | 30 | **1,48** | 0,96–1,60 |
  | komputer 60 Hz (limit 60) | ±0,3 ms | 60 | **1,97** | 1,78–2,12 |
  | **po naprawie**, wszystkie powyższe | dowolne | 30 | **1,00** | ~1,0 |

  Pętla przeskakuje między stanem „30 kl./s” a stanem „rysuj każdą klatkę z zawyżonym `dt`”, więc tempo zmienia się co chwilę (raz szybciej, raz wolniej). Chód 1,4 m/s wychodzi realnie 1,7–3,1 m/s, w porywach ok. 3,5 m/s. Przy okazji limit nie oszczędza baterii (rysuje 40–49 kl./s zamiast 30).
- **Dlaczego testy tego nie złapały:** `__game.tick` i `simulate` (`src/debug.js:143-158`) idą stałym krokiem 1/60 s z pominięciem pętli.
- **Naprawa:** `dt` liczyć od poprzedniej **narysowanej** klatki, a rytm limitu trzymać osobno (np. `next = max(next + step, t)`). Symulacja: tempo 0,998 przy 60/90/120/144 Hz z drganiem ±1,5 ms, najdłuższe `dt` 42 ms (< 1,5 kroku). Funkcję limitu wydzielić, żeby test w `check.js` mógł ją sprawdzić bez przeglądarki.

### A2. Bieg bez histerezy — wysoka, prawdopodobne
- **Gdzie:** `src/input.js:101` (`run = d > T.joyRadius * T.joyRunAt`, czyli 55 × 1,3 = 71,5 px), `src/input.js:41` (obręcz), `src/tuning.js:23-24`.
- **Mechanizm:** chód jest analogowy do 55 px (`input.js:96-99`), od 55 do 71,5 px pełny chód, potem od razu bieg. Kciuk drgający przy 70 px przełącza 1,4 ↔ 3,0 m/s (2,1× szybciej); `accel = 8` wygładza to tylko do ok. 0,3 s, więc czuć szarpanie. Środek joysticka nie idzie za kciukiem, więc kciuk, który powoli „odpływa”, w końcu biegnie przypadkiem. 71,5 px to ok. 18% wysokości ekranu 844×390, czyli dokładnie tam, gdzie kończy się naturalne „pełne pchnięcie”.
- **Jak wywołać:** pchnij joystick mocno i trzymaj kciuk na granicy.
- **Naprawa:** histereza (włącz powyżej progu, wyłącz poniżej 1,0 × promień), próg wyżej (np. 1,6), płynne przejście prędkości chód → bieg (osobny, wolniejszy czas narastania), liczby w `tuning.js`.

### A3. Obcięcie `dt` do 0,05 s spowalnia słabe telefony — średnia, pewne
- **Gdzie:** `src/main.js:240`.
- **Mechanizm:** przy celu 30 kl./s każda klatka dłuższa niż 50 ms gubi czas (symulacja ciężkiego telefonu, 25 kl./s: tempo 0,94). Przy 0,1 s: 0,997. Kolizje zostają bezpieczne (0,3 m na krok przy biegu ≤ promień gracza, ściany 1 m).
- **Naprawa:** obcinać do 0,1 s; po dłuższej przerwie (powrót z tła) i tak bez skoku.

### A4. Sprzątanie muzyki na zegarze rzeczywistym — niska, pewne
- **Gdzie:** `src/audio.js:173` (`setTimeout((seconds + 4) * 1000)`).
- **Jak wywołać:** pauza dłuższa niż ok. 19 s w trakcie 15-sekundowej muzyki sceny wejścia: po wznowieniu muzyka jest ucięta (węzły odłączone, a dźwięk zaplanowany na wstrzymanym zegarze audio).
- **Naprawa:** sprzątać w `onended` ostatniego oscylatora (zegar audio) albo przez `later()`.

### A5. Skutki uboczne A1 (naprawią się razem z A1) — średnia, pewne
- Napisy radia (`radio.js:65`) i wskazówki sceny wejścia (`events.js:95`) idą czasem gry, a muzyka i głos czasem audio: przy tempie 1,5× napisy znikają przed końcem głosu, a efekty wchodzą za wcześnie.
- Licznik FPS w debug (`debug.js:78-82`) dzieli przez sumę `dt`, więc pokazywał mniej klatek, niż było naprawdę.
- Zegar gry (21:30 → 23:59) leci szybciej: zakończenie przychodzi po 7–10 min zamiast ok. 15.

### Sprawdzone, bez błędów
- Ruch gracza jest niezależny od liczby klatek (`player.js:74-90`: wygładzanie wykładnicze, `v·dt`), skosy są znormalizowane, prędkość po kolizji liczona z faktycznego przesunięcia (ślizg po ścianie zwalnia proporcjonalnie, to nie drganie).
- Kołysanie głowy i kroki zależą od przebytej drogi, nie od klatek (`player.js:90`, `main.js:210-213`). Brzmiały szybciej tylko przez A1.
- Pozostali odbiorcy `dt` (`camera-rec.js`, `events.js`, `radio.js`, `shots.js`, `clock.js`, drzwi w `level.js`, `audio.js:389`) są poprawni. Nic w rozgrywce nie czyta `performance.now()` ani `Date.now()`.
- Menu, pauza i ekran „Obróć telefon” przesuwają `last`, więc po powrocie nie ma dużego `dt`. Po powrocie z tła `dt` = 0,05 s (jeden krok), wejście jest kasowane (`input.js:60`), dźwięk wstrzymany (`audio.js:325-328`).

---

## B. Wychodzenie z gry

Żaden kod nie odsyła gracza do menu sam z siebie: wszystkie 4 wywołania `location.reload()` są po stuknięciu. Objawy pochodzą z przeglądarki (gest wstecz, przeładowanie karty w tle) i z zaplanowanego zakończenia.

### B1. Gest „wstecz” wychodzi ze strony — krytyczna, prawdopodobne
- **Gdzie:** brak `history.pushState` / `popstate` w całym `src/`. `touch-action: none` i `overscroll-behavior: none` (`index.html:12,17`) ani `preventDefault` w `touchmove` (`main.js:182`) nie blokują gestów systemowych.
- **Jak wywołać:**
  - iPhone (Safari): przesunięcie od lewej krawędzi = „wstecz”. Pełny ekran na iPhonie nie działa (`goFullscreen` nic nie robi), a joystick pojawia się wszędzie w lewej połowie (`input.js:25`), więc kciuk przy krawędzi przesuwany w prawo to dokładnie ten gest.
  - Android (nawigacja gestami): „wstecz” od lewej i prawej krawędzi (prawa połowa to rozglądanie). W pełnym ekranie pierwszy gest tylko wychodzi z pełnego ekranu (brak obsługi `fullscreenchange`), drugi wychodzi ze strony.
  - Gra nie ma wpisów w historii, więc „wstecz” wraca na poprzednią stronę albo zamyka kartę i wraca do aplikacji, z której otwarto link (np. Messenger).
- **Naprawa:** przy starcie gry (w obsłudze stuknięcia) `history.pushState`, przy `popstate` pauza i ponowny `pushState`. Joystick nie startuje w pasku ok. 20 px przy krawędzi. Dodatkowo: manifest z `display: fullscreen` (Android, ekran główny iPhone’a nie ma wtedy gestu krawędzi Safari).

### B2. Brak zapisu przy ukryciu strony i brak „Kontynuuj” — krytyczna, prawdopodobne
- **Gdzie:** `src/main.js:82-88` zapisuje tylko w punktach: nowa gra, początek sceny (`scenes.js:69`), koniec sceny wejścia, pierwsze wyjście z sali balowej, 23:40, przy dzwonku recepcji (co ≥ 60 s, `events.js:145`), każde ujęcie. Brak `pagehide`, `visibilitychange`, `beforeunload`. Menu (`src/ui.js:18-34`) ma tylko „Nowa taśma”, „Wczytaj”, „Ustawienia”.
- **Jak wywołać:** przełącz aplikację, odbierz telefon, zablokuj ekran albo przesuń pasek domowy (łatwo kciukiem przy joysticku), wróć. iOS Safari często wyrzuca ciężką kartę WebGL z pamięci i przeładowuje ją po powrocie, Android Chrome też. Gracz widzi „Włóż kasetę” i traci kilka minut gry.
- **Naprawa:** zapis przy `visibilitychange` (ukrycie) i `pagehide` + pauza; zapis co ok. 30 s gry; znacznik „grałem na kasecie N” w `localStorage` (nie `sessionStorage`, bo ta może nie przetrwać wyrzucenia karty), kasowany przy świadomym wyjściu i zakończeniu; menu pokazuje wtedy „▶ KONTYNUUJ”.

### B3. Zakończenie po ok. 15 min, bez zapisu — wysoka, pewne
- **Gdzie:** `src/events.js:136-139` (koniec o 23:50 przy komplecie ujęć, inaczej o 23:59), `tuning.js:44-45` (start 21:30, zegar ×10 → ok. 14–15 min gry, przy błędzie A1 7–10 min), `main.js:172-178` („Ciąg dalszy nastąpi…”), przycisk „⏏ MENU” → `location.reload()` (`main.js:48`).
- `autosave()` nie zapisuje w stanie `ended` (`main.js:83`), a `ending()` nie zapisuje wcale, choć `DECYZJE.md` mówi „autozapis: … zakończenie”. Kaseta zostaje z zapisem sprzed końca, więc po wczytaniu gra kończy się znowu po kilku sekundach.
- **Naprawa:** zapisać przed zmianą stanu na `ended`; w menu oznaczyć kasetę jako „koniec Aktu I”; skasować znacznik „Kontynuuj”.

### B4. Pauza na dotknięcie, „Menu główne” bez potwierdzenia — średnia, możliwe
- **Gdzie:** `src/input.js:84-85` (❚❚ reaguje na `pointerdown`), `index.html:65-66,127` (48 px w prawym górnym rogu, w strefie rozglądania), `src/ui.js:110-115` i `main.js:171` (wyjście jednym stuknięciem, zapis + przeładowanie).
- **Jak wywołać:** prawy kciuk przy rozglądaniu zahacza ❚❚, następne przypadkowe stuknięcie trafia w „⏏ MENU GŁÓWNE”.
- **Naprawa:** pauza po podniesieniu palca na tym samym przycisku; wyjście wymaga drugiego stuknięcia („Na pewno?” przez 3 s).

### B5. „Nowa taśma” nadpisuje zajętą kasetę bez pytania — średnia, możliwe
- **Gdzie:** `src/ui.js:55,58` + `main.js:129` (`onNew` → `autosave` nadpisuje slot).
- **Jak wywołać:** po wyrzuceniu do menu gracz stuka pierwszy przycisk „▶ NOWA TAŚMA” → Kaseta 1 → GRAJ. Zapis znika.
- **Naprawa:** przy zajętej kasecie potwierdzenie albo „Kontynuuj”/„Wczytaj” jako pierwszy przycisk.

### B6. Wyjątek w zadaniu zegara lub w `update` — średnia, możliwe
- **Gdzie:** `src/clock.js:7-12` usuwa wszystkie zadania przed ich uruchomieniem: jeśli jedno rzuci wyjątek, pozostałe z tej klatki przepadają. Jeśli przepadnie następny krok sceny (`scenes.js:53`), `scenes.busy` zostaje na zawsze, a `events.js:116` co klatkę wychodzi wcześnie: brak radia, straszaków i zakończenia (gra „stoi”).
- three.js r187 planuje następną klatkę przed wywołaniem pętli gry, więc jeden wyjątek nie zatrzymuje pętli. Wyjątek powtarzający się co klatkę pomija jednak `render` (`main.js:245-246`): obraz zamarza, dźwięk gra dalej.
- Brak `window.onerror` i `unhandledrejection`.
- **Naprawa:** w `clock.tick` każde zadanie w `try/catch`; `update` w pętli w `try/catch` (błąd do dziennika, gra dalej).

### B7. Utrata kontekstu WebGL zawsze kończy się przeładowaniem — niska, prawdopodobne na iPhonie
- **Gdzie:** `src/main.js:137-162`.
- **Jak wywołać:** długo w tle albo brak pamięci na iPhonie: czarny ekran „Dotknij, aby wznowić”, stuknięcie przeładowuje stronę, drugie wczytuje kasetę. Działa, ale gracz widzi przerwę. Zdarzenie `webglcontextrestored` nie jest używane, choć three.js odtwarza zasoby sam.
- **Naprawa:** przy `webglcontextrestored` ukryć ekran i wrócić do gry bez przeładowania; przeładowanie dopiero, gdy kontekst nie wróci (np. po kilku sekundach).

### B8. Przewinięcie bez zapisu przeładowuje stronę — niska, pewne
- **Gdzie:** `src/main.js:225`. **Naprawa:** zacząć kasetę od początku zamiast przeładowania.

### B9. Nieudane wczytanie nadpisuje kasetę — niska, możliwe
- **Gdzie:** `src/main.js:123`: jeśli `restore` rzuci wyjątek w połowie, `autosave()` zapisuje na kasecie stan na wpół wczytany. **Naprawa:** nie zapisywać po nieudanym wczytaniu (zacząć od nowa bez nadpisywania albo pokazać komunikat).

### B10. Panel debug otwiera się w zwykłej grze — niska, możliwe
- **Gdzie:** `src/input.js:20-23` (3 stuknięcia w 700 ms w rogu 90×90 px, czyli w strefie joysticka), `main.js:91-94,101`. Panel 190 px przykrywa róg joysticka, ma mapę „stuknij = teleport” i przyciski scen.
- **Naprawa:** większy próg (np. 5 stuknięć) albo tylko z `?debug`. Uwaga: panel ma zostać dostępny dla Szymona na telefonie (dziennik), więc raczej trudniejszy gest niż wyłączenie.

### B11. Ukrycie strony i obrót nie pauzują gry — niska, pewne
- Przy ukryciu dźwięk staje i wejście jest kasowane, ale stan zostaje `play`: po powrocie gra rusza od razu, także w środku straszaka. W pionie pętla stoi (`main.js:243`), ale dźwięk gra dalej. **Naprawa:** razem z B2 (pauza przy ukryciu).

### Sprawdzone, działa
- Brak `location.href` / `history`; przeładowania tylko po stuknięciu (`main.js:48,154,171,225`).
- `overscroll-behavior`/`touch-action` blokują „pociągnij, żeby odświeżyć” na Androidzie; `gesturestart` i `touchmove` blokują przybliżanie i odbijanie strony na iOS.
- Wszystkie obietnice mają `catch` (pełny ekran, orientacja, blokada myszy, `AudioContext`, głosy).
- Dźwięk: wstrzymany w tle, wznawiany przy powrocie i przy dotknięciu (iOS po rozmowie).
- Zmiana rozmiaru i obrót tylko przeliczają renderer, bez przeładowania.
- `localStorage` w `try/catch` z zapasem w pamięci; stare zapisy są migrowane, uszkodzone pokazują się jako puste.

---

## C. Pamięć i wydajność

**Wniosek: brak wycieku pamięci.** Pomiar: 150 s gry w Chromium (844×390, dotyk, limit 30 kl./s): bieganie, teleporty po salach, sceny `hear`, `hear_no`, `guestbook`, radio, zegar 23:39.

| czas | sterta JS (po GC) | bufory / tekstury / FBO / programy GL | węzły audio utworzone (łącznie) | `disconnect()` | zdarzenia AudioParam | węzły DOM |
|---|---|---|---|---|---|---|
| 0 s | 8,6 MB | 47 / 9 / 4 / 4 | 87 | 0 | 218 | 154 |
| 30 s | 9,1 MB | 57 / 9 / 4 / 4 | 660 | 5 | 13,5 tys. | 155 |
| 60 s | 9,3 MB | 57 / 9 / 4 / 4 | 965 | 7 | 25 tys. | 155 |
| 150 s | 9,5 MB | 57 / 9 / 4 / 4 | 1752 | 9 | 60 tys. | 155 |

Wywołania rysowania 5–11, trójkąty 17–26 tys., konsola bez błędów. Rosną tylko węzły audio (prawie nigdy nie odłączane) i zdarzenia AudioParam (~50 na klatkę).

**Szacunek pamięci na iPhonie: ok. 30 MB** (daleko od limitu):

| Co | Ile |
|---|---|
| 4 atlasy 512² RGBA (`textures.js:32,71`) | 4 MB GPU + 4 MB płótna w pamięci |
| Cel renderowania ~649×300 + głębia, bufor płótna | ~3 MB |
| Geometria | 1,6 MB |
| Sterta JS | ~9,5 MB |
| Dźwięk: szum 2 s, pogłos 1,6 s stereo, trzaski 3 s na muzykę, dane HRTF przeglądarki | ~1–4 MB |

Przeładowanie karty przez iOS bierze się więc raczej z wyjścia do innej aplikacji i utraty kontekstu WebGL (B2, B7) niż z rosnącej pamięci.

### C1. Jednorazowe dźwięki nigdy nie są odłączane — wysoka na iOS, prawdopodobne
- **Gdzie:** `src/audio.js:63-67` (`play`) oraz `step` (`:107-120`), `creak`, `slam`, `knock`, `radioCrackle`/`radioVoice`, `motor`/`beep`/`click`, `note`.
- **Mechanizm:** każdy dźwięk buduje nowy łańcuch (źródło → filtr → wzmocnienie → pogłos) podpięty do wspólnych węzłów i nic go nie odłącza (9 `disconnect` na 1752 węzły). Krok to 6 węzłów, bieg ok. 26 węzłów/s, czyli ~47 tys. w 30 min gry. Chrome sam wycina skończone źródła; WebKit (iPhone) zwalnia je dopiero po odśmiecaniu JS, a gra produkuje mało śmieci. Martwe łańcuchy mogą zostawać w grafie audio: rośnie praca wątku dźwięku, trzaski, nierówne klatki.
- **Jak wywołać:** długie chodzenie/bieganie na iPhonie.
- **Naprawa:** w `play()` po zakończeniu źródła odłączyć ostatni węzeł (`src.onended = () => node.disconnect()`), jedna linia dla wszystkich dźwięków.

### C2. ~45 rampa AudioParam na klatkę z `PositionalAudio` — średnia, możliwe
- **Gdzie:** `src/audio.js:47` (`hasPlaybackControl = false`): three.js co klatkę dopisuje 6 ramp na każde z 6 źródeł z puli + 9 dla słuchacza (~1350 zdarzeń/s przy 30 kl./s).
- **Jak wywołać:** gdy `AudioContext` jest wstrzymany, a gra rysuje dalej (iOS „interrupted” po rozmowie, Siri, budziku, aż do następnego dotyku), zdarzenia się piętrzą (Chrome: koszt klatki 0,22 → 0,31 ms w 40 s; WebKit nie sprawdzony).
- **Naprawa:** pozycję źródeł i tak ustawia `place()` przez `setValueAtTime`; komentarz w kodzie twierdzi, że bez tej flagi panner się nie przesuwa, więc przed zmianą sprawdzić ruchome dźwięki (drapanie) w teście. Prostsze zabezpieczenie: nie rysować/nie aktualizować audio, gdy kontekst nie działa i gra jest w pauzie po ukryciu (B2).

### C3. Drobne koszty co klatkę — niska, pewne
- `clock.js:7` i `radio.js:62` tworzą nową tablicę co klatkę (`filter`), `input.read()` nowy obiekt, `events.js` `zoneOf` buduje klucz tekstowy 2–3× na klatkę, `main.js:244` dodaje klasę `hide` co klatkę. Wszystko małe; wystarczy `if (!jobs.length) return`.
- `shots.js:79` ustawia zmienną CSS co klatkę przy śledzeniu celu (przeliczenie stylu). Do przyjęcia.
- Brak `traverse()`, rzutowania promieni i `new Vector3` w pętli; programy shaderów stałe (4), więc bez przycięć na kompilację.

### C4. Limit klatek nie oszczędza baterii — średnia, pewne (część A1)
- Przez A1 telefon rysuje ok. 45 zamiast 30 kl./s: grzeje się, zwalnia (throttling) i potem klatki są nierówne. Naprawa A1 to załatwia.

### Sprawdzone, czyste
- Jedna pętla `setAnimationLoop` (`main.js:237`); powrót do menu to zawsze przeładowanie, więc nie ma drugiej pętli.
- Nasłuchiwacze dodawane raz przy starcie modułów; żaden przy scenie, pauzie czy wznowieniu.
- Zegary: licznik w menu sam się czyści (`ui.js:68-71`), pozytywka czyszczona w `musicBox(false)`.
- Listy: `movers`, `jobs`, `radio.later`, kolejka radia są przycinane; `played`, `done`, flagi ograniczone treścią.
- `camera-rec.js` nie trzyma historii klatek, `shots.js` tylko 6 znaczników.
- Zmiana rozmiaru przelicza cel renderowania tylko przy zmianie wymiarów; three.js zwalnia stary.

---

## Inne ważne rzeczy do poprawy przy okazji

**Sterowanie**
- Środek joysticka mógłby iść za kciukiem, gdy ten wyjedzie daleko poza obręcz (mniej przypadkowego biegu, wygodniej przy długim marszu).
- Joystick nie powinien startować w pasku ~20 px przy lewej krawędzi (gest „wstecz”), a „rozglądanie” w pasku przy prawej (Android).
- ❚❚ i 📻/📓 są w strefie rozglądania prawego kciuka: reagować po podniesieniu palca na tym samym przycisku, nie na dotknięcie.
- Chód 1,4 m/s to tempo zwykłego spaceru; po naprawie A1 ocenić na telefonie, w horrorze raczej 1,1–1,2 m/s (ostrożny krok).

**Czytelność**
- Ekran „Dotknij, aby wznowić” po utracie kontekstu i menu po przeładowaniu: jasny komunikat „Gra zapisana, stuknij, żeby wrócić” zamiast startu od zera.
- Kaseta po zakończeniu Aktu I oznaczona w menu („koniec Aktu I”) zamiast „23:5x”.
- Ostrzeżenie przy nadpisywaniu zajętej kasety (B5).

**Wydajność i diagnostyka**
- Test w `check.js`, który symuluje `requestAnimationFrame` (60/90/120/144 Hz z drganiem) i sprawdza, że suma `dt` = czas rzeczywisty. Bez niego A1 wróci niezauważony.
- Dziennik zdarzeń na telefonie (błędy, utraty kontekstu, przeładowania, najdłuższa klatka) z przyciskiem „Kopiuj raport”, bo większość tych problemów widać tylko na prawdziwym telefonie.
- Licznik FPS w debug liczyć z czasu rzeczywistego, nie z sumy `dt`.
- Test wytrzymałości (20 min gry przyspieszonej): geometrie, tekstury, zadania zegara, węzły audio nie rosną.

---

## Stan po v0.6.1 (13.12.2026)

Naprawione w v0.6.1: A1–A5, B1–B8, B11, C1, C4 oraz z „Innych ważnych”: obręcz joysticka idzie za kciukiem, pasek przy krawędziach bez joysticka i rozglądania, ❚❚ 📻 📓 po podniesieniu palca, chód 1,2 m/s, czytelny czarny ekran po utracie obrazu, „KONTYNUUJ”, „koniec Aktu I” na kasecie, ostrzeżenie przy nadpisaniu, test limitu klatek, dziennik z „Kopiuj raport”, FPS z czasu rzeczywistego, test wytrzymałości `npm run soak`. Szczegóły i jak cofnąć: `DECYZJE.md`.

### Na później
- **B9** (komunikat po nieudanym wczytaniu): kaseta nie jest już nadpisywana od razu, a błąd trafia do dziennika; komunikat dla gracza dopiero, gdy zdarzy się w testach na telefonie.
- **B10** (trudniejszy gest panelu debug): świadomie zostaje 3 stuknięcia, bo Szymon kopiuje z panelu dziennik na telefonie.
- **C2** (rampy pozycji dźwięku co klatkę): wymaga zmiany sposobu przesuwania dźwięków i testu ruchomego drapania na iPhonie; złagodzone pauzą przy ukryciu strony. Wrócić przy krótkofalówce 2.0 (v0.7), która i tak przebudowuje dźwięk radia.
- **C3** (drobne koszty co klatkę): pusta lista zadań zegara już nic nie kosztuje; reszta (`filter` w radiu, klasa `hide`) to ułamki milisekundy, bez zysku widocznego na telefonie.
- Zachowanie na prawdziwym iPhonie (kopiowanie raportu, powrót obrazu, gest „wstecz”) sprawdzone tylko w emulacji: czeka na test Szymona.
