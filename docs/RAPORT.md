# Raport stanu projektu „Noc Otwarcia”

> **Uwaga (11.12.2026):** raport historyczny, opisuje wersję v0.4 i poprzedni kierunek gry. Aktualny kierunek: `SCENARIUSZ-ROBOCZY.md`, plan zmian w kodzie: `PLAN-PRZEBUDOWY.md`. Wnioski techniczne (wydajność, iOS, jakość kodu) nadal obowiązują.

Data: 10.12.2026 · Wersja: **v0.4 „Reportaż”** (commit `0ae3bdc`, tagi v0.1–v0.4) · Gra: https://szymon-lgtm62.github.io/noc-otwarcia/

Podstawa raportu: pełne `npm run check` uruchomione dziś na `main` (**59 z 59 asercji OK, 0 błędów konsoli**), wszystkie 34 zrzuty ekranu przejrzane ręcznie, przeczytane `CLAUDE.md`, wszystkie `docs/` i cały kod. Tam, gdzie czegoś nie da się sprawdzić bez telefonu, piszę to wprost.

> **Najważniejsze zastrzeżenie:** gra nie była jeszcze uruchomiona na żadnym prawdziwym telefonie. Wszystkie testy idą w emulacji telefonu w Chromium z renderowaniem programowym (bez karty graficznej, bez prawdziwego Safari). FPS, dźwięk na iPhonie, wygoda sterowania i to, czy gra straszy, są **niezweryfikowane**.

---

## 1. Co faktycznie działa

Legenda dowodu: **[T]** = asercja w `npm run check`, **[Z]** = widać na zrzucie ekranu.

### Start, menu, zapis
- Ekran „Obróć telefon” w pionie [T][Z]. Menu magnetowidu „Włóż kasetę”, 3 kasety, kalibracja jasności [Z].
- Dźwięk startuje dopiero po stuknięciu (AudioContext odblokowany) [T].
- Zapis → zmiana wszystkiego → wczytanie przywraca stan: gracza, kamerę, ujęcia, radio, klauny, baterie, straszaki, drzwi [T]. Kaseta wczytuje się po przeładowaniu strony [T][Z]. Autozapis odmawia przy łowcy w pobliżu [T].
- Pauza (P), menu pauzy, dźwięk nie wraca po stuknięciach w menu, wznowienie [T][Z].

### Poruszanie i świat
- Render 649×300 px (proporcje ekranu) skalowany bez wygładzania [T][Z].
- Wszystkie 10 ponumerowanych pomieszczeń osiągalne od startu [T]. Brak przenikania przez ściany w 43 560 krokach symulacji [T]. Ślizganie wzdłuż ściany [T].
- Joystick pod lewym kciukiem, rozglądanie prawym, oba naraz (zdarzenia dotyku) [T]. WASD [T]. Ograniczenie patrzenia w górę/dół [T].
- Parter + sala balowa: hol, wiatrołap, bar, jadalnia, kuchnia, zaplecze, korytarz służbowy, magazyn, recepcja, schody zabite deskami, winda, galeria, scena z kurtyną [Z].

### Kamera i dźwięk
- Podnoszenie kamery, REC, licznik taśmy, NV; bateria spada 1× przy REC i 3× przy NV; pusta bateria wyłącza kamerę, podniesiona ją wskrzesza, zapasowa wkłada się sama [T][Z].
- Scena wejścia: nic się nie dzieje, gdy stoisz; po kilku krokach drzwi trzaskają, huk słychać z miejsca drzwi (dźwięk przestrzenny), drzwi zostają zamknięte [T][Z].
- Reszta dźwięku (walc, drapanie, cisza, skrzypienia, kroki zależne od podłogi, pomruk przy klaunie): **kod istnieje, ale nikt tego nie słuchał**. Test sprawdza tylko pozycję trzasku.

### Klauny
- 23 widzów w sali, 24. dosiada się po powrocie [T]. Drzwi sali otwierają się przy podejściu [T].
- Klaun w kadrze nagrywającej kamery i (Akt I) w polu widzenia nie zmienia pozycji, pozy ani głowy [T]. Klaun do połowy poza ekranem wciąż liczy się jako widziany [T]. Gdy się odwrócisz, podchodzi [T]. Zasada Aktu II działa (ale tylko z flagą, patrz niżej) [T].
- Atak od tyłu → „KONIEC TAŚMY” → przewinięcie [T][Z].
- Straszaki: odwrócony manekin w holu [T], dzwonek recepcji [T], liczenie 23 → 24 [T].

### Reportaż
- Ujęcie nie liczy się poza środkiem kadru, liczy się po 3 s nagrywania w środku [T]. **Każde z 7 obowiązkowych ujęć da się zaliczyć** [T]. Notes z wpisami [Z].
- Radio: kolejka, napisy z rolą, powtórka [T]. 23:40: urwanie w pół słowa, 10 s ciszy, powrót [T].
- Zakończenie „Ciąg dalszy nastąpi…” po ujęciach i 23:50 [T][Z].

### Czego nie sprawdzono
- FPS na telefonie (w emulacji wynik jest bez znaczenia; w jednym zrzucie panel debug pokazał 27 FPS, w innym pomiarze 165).
- Dźwięk na iPhonie (blokada, przełącznik wyciszenia, przerwy po rozmowie), czy synteza brzmi wiarygodnie.
- Wygoda sterowania kciukami, czytelność napisów na małym ekranie.
- **Czy to w ogóle straszy.** To ocenia tylko człowiek.

---

## 2. Zgodność z dokumentacją

### Zrobione inaczej, niż opisano (świadomie, zapisane w `DECYZJE.md`)
| Dokument | Co mówi | Co jest |
|---|---|---|
| WIZJA, SWIAT 4 | Bombel w piwnicy | tymczasowo na zapleczu przy kuchni (piwnica to v0.6) |
| FABULA Akt I | Marek na recepcji, Kuba na piętrze, Ewa w busie z monitorem | Realizatorka i Kierowca przy busie (drzwi ich odcięły), Dźwiękowiec na piętrze; nikogo nie widać |
| ROADMAP v0.2 | dźwięki CC0 w `ASSETS.md` | wszystko z syntezy, zero plików |
| GDD 6.4 | atak = koniec gry **albo porwanie członka ekipy** | tylko koniec taśmy |
| GDD 4 | przycisk „ręka” przy obiektach | brak: baterie podnoszą się same, drzwi otwierają same |
| WIZJA | „drzwi zatrzaskują się za **nami**” (z ekipą) | zatrzaskują się za samym graczem |
| SWIAT 4 | tabliczki z imionami na manekinach | 6 imion powtarza się na 22 manekinach (ograniczenie instancji) |

### Brakuje (zaplanowane na późniejsze etapy)
- **Cały prolog** (biuro, szef, wybór ekipy, ulica z papierową mapą) – v0.8. Gra zaczyna się od razu w wiatrołapie.
- **Kamery statyczne i monitor** (WIZJA: „zaczynamy od rozkładania sprzętu”) – v0.5.
- Piwnica, piętra 1–2, strych, apartament 214, pokój 215, zmiana układu po północy – v0.6+.
- Znikanie ekipy, naśladowanie głosów, fałszywe radio – v0.7. Ekipa nie ma głosów (są tylko napisy i stłumiony szum).
- **Akt II w grze nie występuje.** Zasada „tylko kamera zatrzymuje klauny” istnieje, ale gra kończy się przed północą.

### Brakuje i nie jest nigdzie zaplanowane
- **GDD 6.1: noktowizja ma pokazywać rzeczy niewidoczne gołym okiem** (napisy, ślady, „prawdziwe” pozycje klaunów). Teraz tylko rozjaśnia obraz.
- **STRACH 12 / WIZJA: imię gracza** (wpis w księdze gości, szef po nazwisku). Nie ma pola na imię ani w planie etapów.
- **GDD 4: przyciski ≥ 56 px.** Górne (📻📓❚❚) mają 46 px.
- GDD 6.2: „wartość materiału” wpływająca na zakończenie. Ukryte ujęcia są liczone, ale nic z nich nie wynika.
- SWIAT 4: pajęczyny na klaunach.

### Sprzeczności w samej dokumentacji (do rozstrzygnięcia przed v0.7–v0.8)
- **Kim jest gracz?** FABULA 2 „reporter, nowy w redakcji” vs WIZJA i FABULA 3.1 „kierownik działu”.
- **Zdolności ekipy:** FABULA 3.3 „każdy daje jedną zdolność (monitor, kamery…)” vs SWIAT 3, GDD 6.5, WIZJA „bez statystyk i zdolności”.
- GDD 7 legenda map (`K` klucz) jest nieaktualna; obowiązuje `MAPY.md`.

---

## 3. Ocena strachu względem STRACH.md

Skala: 1 = nie ma, 3 = jest szkielet, 5 = działa w pełni. Ocena opiera się na mechanikach i zrzutach. **Prawdziwą ocenę da dopiero test w ciemnym pokoju.**

| # | Zasada | Ocena | Uzasadnienie |
|---|---|---|---|
| 1 | Najpierw normalność | **1** | Brak prologu. Pierwsze, co widzisz, to ciemny wiatrołap i plakat cyrku. Nie ma „zwyczajnego świata”, od którego hotel mógłby się odróżnić. |
| 2 | Przywiązanie do ludzi | **2** | Ekipa istnieje tylko jako napisy z rolami („Realizatorka”) i kilka ludzkich kwestii (syn, „młody”, mama). Nie ma imion, głosów, twarzy, wyboru. Nikt nie znika, więc nie ma straty. |
| 3 | Fałszywe bezpieczeństwo | **2** | Jest zalążek: recepcja jako miejsce zapisu, ekipa „bezpiecznie” przy busie, radio towarzyszy. Ale nic tego jeszcze nie odbiera (poza 10 s ciszy o 23:40). |
| 4 | Zasady, które pękają | **2** | Zasada „patrzę = stoi” działa i jest testowana, ale gracz musi ją odkryć sam (nikt jej nie pokazuje), a jej złamanie (Akt II) w grze nie występuje. |
| 5 | Odbieranie kontroli po kawałku | **2** | Zatrzaśnięte drzwi i bateria to pierwsze straty. Latarka nigdy nie gaśnie, kamer statycznych nie ma, ekipa nie znika. |
| 6 | Dźwięk to połowa strachu | **3** | Na papierze mocne: cisza po scenie wejścia, dźwięki bez źródła (drapanie, walc, dzwonek), pomruk narastający przy klaunie, urwane radio. Ryzyko: wszystko jest syntezowane i może brzmieć sztucznie; nikt tego nie słuchał. Brak kroków nad głową i szeptów. |
| 7 | Ograniczony widok | **4** | Mgła, wąska latarka, niska rozdzielczość, winieta, wizjer z narożnikami. Notes zasłania ekran, a gra się nie zatrzymuje (dobrze, jak mapa). Zrzuty: hol i korytarz są naprawdę ciasne i ciemne. |
| 8 | Rzeczy na krawędzi | **2** | „Bez tabliczki” obraca głowę w twoją stronę wśród widowni, a ukryte ujęcia nagradzają spostrzegawczość. Brak monitora, odbić i podglądu, czyli głównych narzędzi tej zasady. |
| 9 | To samo miejsce, mała zmiana | **3** | Hol odwiedzasz wiele razy: obrócony manekin, dzwonek, 24. widz. Brakuje zmian zegara, wpisów w księdze gości i otwartych/zamkniętych drzwi. |
| 10 | Rytm fal | **3** | Cooldown 60–90 s jest pilnowany, scena wejścia ma pełną falę (huk → muzyka → drapanie → cisza). Ale w ~15 minutach jest tylko ok. 6 wydarzeń i brak narastania: po przebudzeniu Bombla presja jest stała. |
| 11 | Śmierć rzadko, konsekwencje często | **4** | Śmiertelny jest tylko Bombel i dopiero po wyjściu z sali; 0,7 s na odwrócenie się; szybkie przewinięcie. Brakuje konsekwencji innych niż śmierć (np. utrata kamery czy członka ekipy). |
| 12 | Gra zna gracza | **1** | Brak imienia i osobistych detali. |

**Wygląd klaunów (ocena ze zrzutów):** najlepiej działają „Bez tabliczki” w ciemności (puste oczodoły, cylinder; zrzut 3), widownia zwrócona twarzami do kamery (zrzut 2) i manekin w holu widziany od tyłu, w głębi (zrzut 5). **Bombel wygląda kreskówkowo** (jaskrawa czerwień, białe grochy, okrągły brzuch, zrzut 4): bardziej zabawka niż groza. Pierrot z bliska jest „lalkowy”. Bryły są patykowate, jak drewniane manekiny malarskie. To może niepokoić, ale nie jest „porcelanowym manekinem z trupy”.

**Średnia: 2,4/5.** Rdzeń (klaun, który rusza się tylko poza wzrokiem) jest zrobiony dobrze. Zasady budujące napięcie długoterminowo (1, 2, 3, 4, 12) prawie nie istnieją, bo zależą od prologu, ekipy i Aktu II.

![Wejście](raport-zrzuty/1-wejscie.jpg) ![Widownia](raport-zrzuty/2-widownia.jpg)
![Bez tabliczki](raport-zrzuty/3-bez-tabliczki.jpg) ![Bombel](raport-zrzuty/4-bombel.jpg)
![Manekin w holu](raport-zrzuty/5-manekin-w-holu.jpg) ![Wizjer](raport-zrzuty/6-wizjer.jpg)
![Noktowizja](raport-zrzuty/7-noktowizja.jpg) ![Notes](raport-zrzuty/8-notes.jpg)

---

## 4. Wydajność na telefonie

### Liczby (zmierzone)
| Co | Wartość | Budżet z CLAUDE.md |
|---|---|---|
| Rozdzielczość renderu | 649×300 px (≈0,19 Mpx) + 1 przebieg shadera VHS | 270–360 px wysokości ✔ |
| Draw calls | **5–7** w bocznych salach, **19–27** w holu i sali balowej (maks. 27) | < 100 ✔ |
| Trójkąty | 17 tys. w bocznych salach, **44–47 tys.** w holu i sali | brak limitu |
| Build `dist/` | **666 kB** (JS 657 kB, gzip 177 kB; HTML 9 kB) | < 20 MB ✔ |
| Tekstury | 5 płócien 512×512 generowanych w kodzie (≈5 MB w pamięci GPU) | maks. 512 px ✔ |
| Pliki zewnętrzne | 0 (nie ma modeli, dźwięków ani czcionek) | – |

### Najcięższe miejsca
1. **Widownia sali balowej jest rysowana także z holu i korytarza.** Three.js odrzuca tylko to, co jest poza kadrem, a nie to, co zasłaniają ściany. Dlatego w holu jest 25 draw calls i 47 tys. trójkątów zamiast ok. 7 i 17 tys. (zrzuty 01, 03, 08, 22). To najprostsza duża oszczędność.
2. **Materiał klaunów dwustronny** (`clowns.js:121`, potrzebny tylko dla kryz): podwaja koszt rasteryzacji 22 manekinów.
3. **Brak limitu klatek.** iPhone'y z ekranem 120 Hz renderują 120 razy na sekundę: dwa razy więcej pracy, baterii i ciepła niż trzeba.
4. **Sprawdzanie widzenia klaunów co klatkę**: 3 punkty × do 3 promieni × 3 klauny, próbkowanie co 0,15 m. Na teraz tanie, rośnie z liczbą klaunów.
5. **Dźwięk:** do ok. 8 panerów HRTF naraz, splot pogłosu 1,6 s stereo, nowe węzły audio przy każdym kroku. Na słabym Androidzie może trzeszczeć.
6. **Start gry:** wszystkie tekstury są malowane przy ładowaniu (5 atlasów + pętla ziarna po każdym pikselu). Nie zmierzone, na telefonie mogą to być setki milisekund z czarnym ekranem.

### Ryzyka iPhone / Safari
- **WebGL 2 jest wymagany** (Three.js r187), czyli iOS 15+. Starsze iPhone'y nie uruchomią gry, a komunikatu o tym nie ma.
- **Utrata kontekstu WebGL** (iOS potrafi ją zrobić po długim pobycie w tle): w kodzie nie ma obsługi `webglcontextlost`, więc grozi czarny ekran do przeładowania.
- **Dźwięk:** przełącznik wyciszenia (obejście działa tylko od iOS 16.4), stan „interrupted” po rozmowie (jest obsługa przy następnym dotknięciu), koszt HRTF.
- **Brak pełnego ekranu na iPhonie**: pasek Safari zostaje; pomoże dopiero „Dodaj do ekranu początkowego” (v0.9).
- `structuredClone` w zapisie wymaga iOS 15.4+.
- `image-rendering: pixelated` na płótnie WebGL: Safari powinno to wspierać, ale jeśli obraz będzie rozmyty, to tu jest przyczyna (sprawdzić na telefonie).
- Tryb oszczędzania energii ogranicza klatki do 30/s; gra to znosi (krok czasu jest ograniczony).

---

## 5. Jakość kodu

**Ogólnie:** 4 530 linii (19 plików JS gry, `index.html` i testy), czysty JS, zero zależności poza Three.js i Vite. Testy są mocne jak na projekt tej wielkości: 59 asercji rozgrywki, nie tylko renderu. Każdy etap przeszedł niezależny przegląd i poprawki.

### Najsłabsze miejsca
1. **Dwa zegary.** Logika gry liczy czas w klatkach (`dt`), ale 9 miejsc używa `setTimeout` (czas rzeczywisty): koniec ciszy (`audio.js:383`), napisy (`ui.js:119`), komunikaty (`ui.js:124`), auto-opuszczenie martwej kamery (`camera-rec.js:75`) i inne. Skutek: podczas pauzy napis znika, a wiadomość radiowa nadal „trwa”, a cisza może się skończyć w czasie pauzy. Błędy tego typu będą wracać.
2. **`main.js` wie za dużo.** `restore()` grzebie w środku innych modułów (`door.pivot`, `outside.visible`, `gd.angle = 1.59; gd.update(0.05)`). Każdy nowy obiekt w grze wymaga ręcznej zmiany zapisu w dwóch miejscach. Każdy moduł powinien sam zapisywać i odtwarzać swój stan.
3. **`events.js` rośnie w „moduł od wszystkiego”**: scena wejścia, straszaki, wiadomości radia, zegar nocy, autozapis, zakończenie. Przy kolejnych aktach bez rozdzielenia na dane (lista straszaków i scen) stanie się nieczytelny.
4. **`audio.js` (422 linie) to jedna funkcja**: otoczenie, efekty, komponowanie walca, pozytywka, radio.
5. **Testy znają współrzędne mapy na pamięć** (`check.js`: `teleport(25.5, 22.5)` itd.). Gdy przesuniesz coś w `ground.txt`, testy się posypią, choć gra będzie działać. `check.js` ma 582 linie, a testy zależą od kolejności.
6. **Kolizje „kafelkowe”**: kolumna blokuje cały metr kwadratowy, przez krzesła przy stołach da się przejść.
7. **Atlas ścian jest pełny** (24 z 24 komórek). Nowy styl pomieszczenia wymaga przebudowy atlasu.
8. **Zapis bez migracji**: zmiana kształtu zapisu = podbicie wersji = **wszystkie kasety graczy znikają**.
9. Liczby do strojenia wciąż rozsiane poza `tuning.js`: zasięgi ujęć, prędkość drzwi, 60 s autozapisu, czasy końcowych wiadomości, wymiary galerii.
10. Drobne: księga gości na ladzie renderuje się jako kolorowy pasek (zrzut 12); odklejone tapety wyglądają jak jasne, okrągłe plamy (zrzut 01); górne przyciski zachodzą na licznik taśmy w wizjerze (zrzut 6).

### Do uproszczenia
- Wspólny „zegar gry” z kolejką opóźnionych akcji zamiast `setTimeout` (zastąpi 9 miejsc i `radio.sayLater`).
- `serialize()`/`restore()` w każdym module zamiast jednego wielkiego `snapshot/restore`.
- Straszaki i sceny jako dane (lista obiektów) w osobnym pliku treści.
- Pozycje w testach liczone ze znaczników mapy (cyfry, `S`, `C`) zamiast liczb.

---

## 6. Dziesięć najważniejszych poprawek

| # | Poprawka | Dlaczego | Trudność |
|---|---|---|---|
| 1 | **Test na prawdziwym iPhonie i Androidzie** wg listy w `STATUS.md` + wpis do `PLAYTEST.md` | Nic z wydajności, dźwięku i strachu nie jest potwierdzone. Każdy następny etap buduje na niesprawdzonym fundamencie. | S (Szymon) |
| 2 | **Nie rysować sali balowej, gdy jej nie widać** (widoczność po strefach i drzwiach) | Hol z 47 tys. do ok. 17 tys. trójkątów i z 25 do ok. 8 draw calls; to w nim gracz spędza najwięcej czasu | S |
| 3 | **Limit 60 kl./s** (opcja 30 w ustawieniach) + obsługa utraty kontekstu WebGL + komunikat „telefon za stary” bez WebGL 2 | Bateria, grzanie, czarny ekran na iOS | S |
| 4 | **Górne przyciski: ≥ 56 px i bez nachodzenia na wizjer** | Kolizja z licznikiem taśmy (zrzut 6), niezgodność z GDD 4 | S |
| 5 | **Jeden zegar gry** zamiast `setTimeout` | Usuwa całą klasę błędów pauzy i przewijania | M |
| 6 | **Imię gracza** przy nowej kasecie + wpis w księdze gości (straszak nr 6) + przemyślana kalibracja startu („normalność”) | Zasady 1 i 12 mają ocenę 1/5; to najtańszy duży zysk grozy | M |
| 7 | **Bombel mniej kreskówkowy**: przygaszona czerwień, brud, pęknięta twarz, mniej grochów; czytelna księga gości; odklejona tapeta jako poszarpany kształt | Wygląd kluczowego klauna ma straszyć, nie bawić | S/M |
| 8 | **Głosy ekipy** (nagrania z `GLOSY.md`) i odsłuch syntezy; podmiana najbardziej sztucznych dźwięków na nagrania CC0 | Zasady 2 i 6; dziś ekipa jest „niema” | M (głównie Szymon) |
| 9 | **Noktowizja pokazuje ukryte rzeczy** (np. dziecięce rysunki klaunów na ścianie, straszak nr 7; ślady) | Dziś NV to tylko rozjaśnienie; GDD 6.1 obiecuje więcej. Daje powód, by zużywać baterię. | M |
| 10 | **Porządki przed v0.6**: zapis per moduł z migracją wersji, straszaki jako dane, testy bez sztywnych współrzędnych | Bez tego każdy nowy poziom kosztuje coraz więcej i niszczy zapisy graczy | L |

---

## 7. Ryzyka dla kolejnych etapów

- **v0.5 (kamery statyczne i monitor):** każda kamera to dodatkowy render całej sceny (przy 3 kamerach i 1 kl./s to akceptowalne). Każda musi też „widzieć” klauny, więc logika widzenia dostaje nowe źródła. Podgląd kamer na 6-calowym ekranie w poziomie, obok przycisków i wizjera, będzie ciasny. Podgląd zwiększa liczbę draw calls; do tego punkt 2 z listy jest wymagany.
- **v0.6 (cały hotel):** silnik jest **płaski**: jedna siatka, podłoga na wysokości 0, brak chodzenia po schodach. Piętra trzeba zrobić jako osobne mapy z przejściem (schody, winda), a galerię sali balowej połączyć z piętrem 1. Atlas ścian jest pełny. „Zmiana układu hotelu po północy” wymaga wariantów map. Zapis musi objąć wiele poziomów. Wydajność: każdy poziom z klaunami dodaje instancje.
- **Akt II:** zmiana zasady (tylko kamera zatrzymuje klauny) to rdzeń zasady 4. Musi być pokazana wyraźnie raz, a dziś gracz nie jest nawet uczony zasady Aktu I. Bez tego Akt II będzie odebrany jako błąd gry.
- **v0.7 (ekipa):** 7 postaci × wiele kwestii × nagrania głosu: rozmiar plików (budżet 20 MB), praca nad nagraniami, modele ludzi „w stałych pozach” w stylu, który nie zepsuje klimatu. Najpierw trzeba rozstrzygnąć sprzeczność „zdolności ekipy” w FABULA.
- **v0.8 (prolog i ulica):** zupełnie inna scena (biuro z detalami, ulica z modelami CC0), czyli pierwsze ładowanie plików .glb, budżet pobierania i pamięci. Wpisywanie imienia na iPhonie w poziomie (klawiatura zasłania pół ekranu). Rozstrzygnąć: reporter czy kierownik działu.
- **v0.9–v1.0:** wersja zapisu bez migracji skasuje kasety testerów. Testy na 3+ telefonach wymagają ludzi. Publikacja na itch.io: gra jest inspirowana filmem; nazwy są własne, ale `RESEARCH.md` w repo wymienia tytuł filmu (to w porządku w dokumentacji, nie w grze).
- **Proces:** `npm run check` trwa kilka minut i rośnie z każdym etapem. Testy zależne od kolejności i współrzędnych będą coraz częściej psuć się „bez powodu”.
