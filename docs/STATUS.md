# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 22.12.2026. **v0.7 sprawdzone, scalone i wdrożone** (tag `v0.7`): krótkofalówka 2.0, zadania i prowadzenie, ekipa i demo. **v0.8 cz. 1 (dokumenty nowego hotelu) gotowa, kod gry bez zmian.** Następny krok: v0.8 cz. 2 „szara bryła” według `ETAP-HOTEL.md`.

## v0.8 cz. 1 „Nowy hotel: dokumenty” (22.12.2026, prosto na `main`, bez tagu)
- Hotel w wariancie C opisany w `HOTEL.md` (układ, kamery, nowe obrazy); stare rzuty oznaczone jako nieaktualne. `SCENY.md`: nowe miejsca i tabela stanów wrót.
- `ETAP-HOTEL.md`: plan zmian w kodzie, testy, ryzyka, podział na cz. 2 (szara bryła) i cz. 3 (wygląd).
- Mapy sprawdzone skryptem: schody działają, każde pomieszczenie jest osiągalne, kamery widzą to, co mają (wyjątek: K3 nie widzi desek na szybie, opisane w scenie 25). Wydajność i wygląd sprawdzimy dopiero w kodzie.
- Do przetestowania na telefonie: nic nowego, w grze jest nadal v0.7.

## v0.7 „Krótkofalówka, zadania, prowadzenie, ekipa” (tag `v0.7`, scalone 22.12.2026)
- **Po niezależnym przeglądzie (22.12.2026):** naprawiona blokada gry (odpowiedź przez radio w trakcie sceny), pytanie bez odpowiedzi nie przepada, rozmowa po wejściu nie ginie przy zapisie, ważne wiadomości nie czekają za nieodebranymi, scena nie wcina się w rozmowę, Tomek nie pojawia się na oczach gracza (szczegóły: `DECYZJE.md`). `npm run check`: 153 asercje, wszystkie przechodzą; `npm run soak` (20 min) po poprawkach przechodzi (geometrie 14, tekstury 5, najwyżej 14 wywołań rysowania).
- **Cz. 2, zadania i prowadzenie:** jedno zdanie zadania u góry; strzałka przy krawędzi ekranu tylko wtedy, gdy celu nie widać (znika przy celu, po straszaku i w „patrz na”); dźwięk z kierunku celu; „?” z podpowiedzią po 2 min bez postępu. Notes 📓 usunięty: ujęcia Aktu I przychodzą po kolei jako zadania, a Akt I przechodzi się samymi zadaniami (test).
- **Cz. 3, ekipa i demo:** Ewa, Magda i Tomek jako zwykłe sylwetki z latarkami (2 wywołania rysowania na całą trójkę), chodzą po mapie do punktu i za graczem, ich kroki słychać z ich miejsca, położenie jest w zapisie. Demo z Tomkiem (bar, dwie szklanki herbaty) używa naraz zadania ze strzałką, radia z odpowiedzią zmieniającą dalszy ciąg, chodzenia i podpowiedzi.
- Liczby: przed przeglądem `npm run check` 142 asercje; `npm run soak` przechodzi (20 min gry: geometrie 14, tekstury 5, dźwięk 31–36 połączeń, najwyżej 14 wywołań rysowania); build 660 kB (gzip 180 kB).

### Test na telefonie (v0.7)
1. Nowa taśma, wejście: po trzaśnięciu drzwi radio samo się podnosi; na końcu stuknij „🎙 Odpowiedz” → „Zejdź do holu”.
2. Wejdź do holu: u góry „Podejdź do Tomka przy recepcji”. Odwróć się: przy krawędzi pojawi się mała strzałka. Tomek z latarką idzie od schodów do recepcji (przychodzi ok. 20 s po rozmowie i tylko wtedy, gdy nie patrzysz na schody).
3. Przy recepcji Tomek idzie do baru. Gdy 📻 zacznie migać, stuknij go (trzymając joystick), „▶ Posłuchaj”, potem wybierz odpowiedź. „Czekaj, idę do ciebie”: idź na pukanie do baru, a Tomek pójdzie za tobą z powrotem.
4. Postój 2 minuty bez ruchu przy jakimś zadaniu: pojawi się „?”, stuknij go.
5. Sprawdź, czy u góry ekranu nic się nie nakłada (zadanie, przyciski, strzałka) i czy napisy nie wchodzą pod kciuki.

## v0.7 cz. 1 „Krótkofalówka 2.0” (w tej samej gałęzi)
- Plan etapu: `docs/ETAP-RADIO-ZADANIA.md` (cz. 1 radio ✓, cz. 2 zadania i prowadzenie, cz. 3 ekipa i demo).
- **Krótkofalówka przy pasku:** wiadomość = trzask + sygnał co 6 s i migający 📻, bez napisu. 📻 (albo R) = radio w ręku (rysunek na dole ekranu) z przyciskami „▶ Posłuchaj” i „🎙 Odpowiedz”. Odpowiedzi ustawiają flagi. Ważne wiadomości odzywają się same. Nieodebrana wiadomość czeka (także po zapisie i wczytaniu).
- **Jedna kolejka kwestii** (`radio.js`): sceny mówią przez nią, więc nigdy nie mówią dwie osoby naraz (znany problem z v0.6 rozwiązany).
- **Ekipa:** postacie 1–3 jako Ewa ({BAZA}), Magda ({PIWNICA}), Tomek ({PIĘTRO}); imiona robocze w jednym miejscu (`PL.crew` w `pl.js`). Wszystkie kwestie radia przepisane pod charaktery; wiadomości jako dane `RADIO` w `src/content/scenes.js` (ściąga na górze pliku).
- Zapis w wersji 4 (migracja v3 → v4). `npm run check`: 125 asercji, wszystkie przechodzą; `SOAK_MINUTES=5 npm run soak` przechodzi.

### Test na telefonie (v0.7 cz. 1, po scaleniu albo lokalnie)
1. Nowa taśma, przejdź scenę wejścia: po trzaśnięciu drzwi radio samo podnosi się i mówią Ewa, Magda i Tomek. Na końcu wybierz „🎙 Odpowiedz”, potem jedną z odpowiedzi.
2. Obróć się kilka razy w holu, aż zadzwoni dzwonek: po chwili 📻 miga i trzeszczy co kilka sekund, napisu nie ma.
3. Trzymając joystick lewym kciukiem, stuknij 📻 prawym: radio pojawia się na dole. „▶ Posłuchaj” → mówi Magda. „🎙 Odpowiedz” → „To ja” / „Nie ja”.
4. Podejdź pod drzwi sali balowej: „Też to słyszysz?” leci samo, wybór działa jak dawniej.

## v0.6.1 „Stabilność” (tag v0.6.1, scalone 13.12.2026)
- Audyt: `docs/AUDYT-STABILNOSC.md`.
- **v0.6.1: ruch naprawiony.** Limit klatek nie liczy już czasu podwójnie (gra biegła 1,2–2,5× za szybko i nierówno); chód 1,2 m/s, bieg dalej na joysticku (1,6 × promień) z histerezą i płynnym przejściem. Test w `check.js` symuluje ekrany 60/90/120/144 Hz.
- **Mniej wyrzucania z gry:** zapis co 30 s i przy wyjściu z karty, „▶ KONTYNUUJ”, gest „wstecz” i obrót do pionu pauzują, utrata obrazu bez przeładowania, błąd w jednej klatce nie zatrzymuje gry (szczegóły w `DECYZJE.md`).
- **Diagnostyka:** dziennik zdarzeń (`src/log.js`, 50 wpisów w `localStorage`): błędy JS, utraty WebGL, przeładowania z powodem, zapisy, pauzy „wstecz”, ukrycie strony, każda nowa najdłuższa klatka powyżej 300 ms, przeglądarka i ekran. Panel debug: zakładka „Dziennik”, FPS średni i najgorszy z 10 s, pamięć GPU, „Kopiuj raport”. Instrukcja dla Szymona w `PLAYTEST.md`.
- **Test wytrzymałości `npm run soak`:** 20 minut gry (ok. 26 min czasu gry w ~4 min) na emulowanym telefonie: wszystkie pomieszczenia parteru, sceny demo z wyborami, pauza prawdziwym stuknięciem, zapis i wczytanie, wejście i wyjście z sali balowej. Wynik: geometrie 12, tekstury 5, zadania zegara 0–1, połączenia dźwięku 28–35 przez całe 20 minut, najwyżej 12 wywołań rysowania, konsola czysta. `SOAK_MINUTES=3 npm run soak` = szybka wersja.
- **Naprawiony wyciek dźwięku** (znaleziony przez test): każdy krok, trzask i dzwonek zostawiał w grafie audio podłączone węzły (~750 połączeń na minutę gry); na iPhonie to rosnąca pamięć i trzaski po kilkunastu minutach. Teraz dźwięk po wybrzmieniu sam się odłącza. Bez poprawki test od razu pada (sprawdzone).
- **Sterowanie:** obręcz joysticka idzie za daleko odjechanym kciukiem; 📻 📓 ❚❚ i menu pauzy działają po podniesieniu palca na przycisku (muśnięcie nic nie robi, działa przy trzymanym joysticku).
- **Po niezależnym przeglądzie:** „Menu główne” kasuje „KONTYNUUJ”, scena z błędem się kończy, czarny ekran po utracie obrazu przez 3 s czeka na obraz, drugi „wstecz” na Androidzie też tylko pauzuje, „Wznów” wraca do pełnego ekranu.
- Liczby: `npm run check` 114 asercji, wszystkie przechodzą; `npm run soak` przechodzi (20 min gry w 3,5 min: geometrie 12, tekstury 5, zadania zegara 0–1, połączenia dźwięku 31–38 bez wzrostu); 5–12 wywołań rysowania; build 647 kB (gzip 175 kB). FPS z testu headless (~60) nie jest miarodajny: liczy się licznik w panelu debug na telefonie.

### Test na telefonie (v0.6.1)
1. Otwórz grę, Nowa taśma, pochodź 2–3 minuty. Przesuń palcem „wstecz” od krawędzi: gra ma się zatrzymać (pauza), a nie wyjść.
2. Zamknij kartę w trakcie gry i otwórz grę znowu: w menu ma być „▶ KONTYNUUJ”. „⏏ Menu główne” z pauzy (dwa stuknięcia): wtedy „KONTYNUUJ” ma zniknąć.
3. Przełącz aplikację na minutę i wróć: pauza, „Wznów” działa. Zablokuj ekran w trakcie gry: po odblokowaniu to samo.
4. Zagraj 15 minut bez przerwy (z dźwiękiem): nie powinno być rosnących przycięć ani trzasków.
5. Gdy coś się wysypie: wejdź do gry, 3 stuknięcia w lewy górny róg → „Dziennik” → „Kopiuj raport” i wklej do `PLAYTEST.md` (instrukcja tamże).

## Gdzie jesteśmy
- **Kod:** v0.7 (krótkofalówka, zadania, ekipa), wdrożony: https://szymon-lgtm62.github.io/noc-otwarcia/. Treść to wciąż parter z v0.4 z nieruchomymi lalkami, plus 2 scenki demo w holu.
- **Dokumentacja:** pod `docs/SCENARIUSZ-ROBOCZY.md` (Szymon i Daria). Plan prac: `PLAN-PRZEBUDOWY.md`, `ROADMAP.md`. Plan A1: `ETAP-PORZADKI.md`.
- **Następny etap: v0.8 „Nowy hotel” cz. 2** (`ETAP-HOTEL.md`). Plan v0.7: `ETAP-RADIO-ZADANIA.md`, plan A2: `ETAP-SCENY.md`.

## Co zrobiło A2
- `src/scenes.js`: silnik scen (dane w `src/content/scenes.js`, teksty w `pl.js` pod `scenes`, czasy w `tuning.js` pod `scenes`).
- Wybory na ekranie (prawa połowa, ≥ 48 px, bez limitu czasu, można chodzić), ✋ przy obiektach, „patrz na” (≤ 1,5 s), napisy z imieniem.
- Zapis per moduł, wersja 3, migracja v1 → v2 → v3; autozapis na początku sceny; po wczytaniu scena w toku zaczyna się od początku.
- Kolejność ze starym Aktem I: scena czeka na ciszę w radiu, a w trakcie sceny nie ma straszaków ani komunikatów z sali balowej (`DECYZJE.md`).
- Liczby: hol 10 wywołań rysowania, sala balowa 6 (jak w v0.5). Build 649 kB (JS 640 kB, gzip 172 kB; v0.5: 641 kB). `npm run check`: 89 asercji, wszystkie przechodzą.

## Test na telefonie (3–5 minut)
1. Nowa taśma → przejdź scenę wejścia (wiatrołap). Idź holem w stronę drzwi sali balowej: zagra muzyka, Dźwiękowiec zapyta „Też to słyszysz?”, po prawej pojawią się dwa przyciski.
2. Trzymaj joystick lewym kciukiem i stuknij odpowiedź prawym: postać idzie dalej, widok nie skacze. „Słyszę” → stukanie zza drzwi, „Nic nie słyszę” → drapanie tuż obok.
3. Podejdź do recepcji i spójrz na ladę: pojawi się ✋ „Księga gości”. Po stuknięciu kamera na chwilę opada na księgę i sama oddaje sterowanie.
4. Wciśnij pauzę w trakcie kwestii: napis i scena stoją do wznowienia.
5. Wyjdź do menu w środku sceny i wczytaj kasetę: scena zaczyna się od początku, a wcześniejsze odpowiedzi zostają.

Uwagi wpisz do `docs/PLAYTEST.md`.

## Jak dopisać własną scenkę
1. W `src/content/scenes.js` dopisz do listy `SCENES` nowy blok (ściąga kroków jest na górze pliku):
```js
{
  id: 'bar_glass', place: 'Bar', trigger: { enter: 'Bar', flag: { read_book: true } },
  steps: [
    { say: 'ty', line: 'glass' },
    { wait: 1 },
    { say: 'baza', line: 'where', radio: true },
  ],
},
```
2. W `src/content/pl.js`, w `scenes`, dopisz teksty pod tym samym `id`:
```js
bar_glass: { glass: 'Na barze stoi szklanka. Lód jeszcze się nie roztopił.', where: 'Gdzie jesteś? Nie widzę cię na żadnej kamerze.' },
```
3. Kto mówi: `ty`, `boss`, `baza`, `pietro`, `piwnica` (imiona w `PL.names`). Nowy punkt na mapie (dla ✋, dźwięku albo „patrz na”) dopisz do `SPOTS` (x = kolumna, z = wiersz w `ground.txt`, plus 0,5).
4. Uruchom `npm run check`: pierwsza linia powie, czego brakuje (tekstu, imienia, punktu, sceny). W grze z `?debug` scenę odpalisz od razu przyciskiem „▶ Scena”.

## Znane problemy
- Wszystko sprawdzone tylko w emulacji (także dotyk dwoma palcami); ostateczny test na telefonie.
- Kwestie scen nie mają jeszcze nagranego głosu (tylko szum radia); krok „akcja” (`do`), `repeat` i wyzwalacz `event` czekają na etap, który ich potrzebuje.
- Nagrania głosu (gdy powstaną) mają nowe nazwy plików: `<wiadomość>_<klucz>.mp3` (np. `bell_bell.mp3`); `GLOSY.md` jest jeszcze ze starą ekipą v0.4.
- Strzałki nie ma, gdy cel jest w kadrze, ale za ścianą (decyzja niżej). Przy podniesionej kamerze prawa strzałka może lekko zachodzić na REC / NV (przyciski działają).
- Ręczna kamera zostaje tymczasowo (decyzja do potwierdzenia, `DECYZJE.md`).
- Lalki to zastępniki; treść to wciąż stara fabuła parteru (plakat „Cyrk Nocy”, 23:40).

## Do decyzji Szymona
- **A1:** czy ręczna kamera (REC, noktowizja, ujęcia) ma zostać na dłużej? Na razie zostaje bez baterii.
- **v0.7:** czy strzałka ma się pokazywać także wtedy, gdy patrzysz w stronę celu, ale zasłania go ściana? Na razie nie.
- **v0.8:** cztery pytania o hotel, najlepiej przed cz. 2: bunkier pod salą, K2 na strych, liczba pokoi, kolor piętra 2 (`DO-DECYZJI.md` nr 32–35).
- Reszta w `docs/DO-DECYZJI.md` (najważniejsze: nr 1–5). Bez odpowiedzi etapy używają rekomendacji (★).

## Co dalej
v0.7 ✓ → v0.8 cz. 1 dokumenty ✓ → **teraz: v0.8 cz. 2 szara bryła** → v0.8 cz. 3 wygląd → v0.9 monitor kamer → v0.10 lalki → treść (v0.11 akt I, v0.12 akt II, v0.13 prolog). Szczegóły: `PLAN-PRZEBUDOWY.md` rozdz. 4.
