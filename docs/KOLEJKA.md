# Kolejka zadań (od Szymona, 26.12.2026)

ZAKOŃCZENIE = BRAK

**Stan:** zadania 1–4 gotowe i wdrożone (v0.18, v0.18.1, v0.19, v0.20). Poza kolejką, na prośbę Szymona: v0.20.1 „Nowak mówi”, v0.20.2 „Biuro nocą”, v0.20.3 „Droga do hotelu” i v0.20.4 „Trzy wejścia”. Zadanie 5 pominięte (ZAKOŃCZENIE = BRAK). Zadanie 6 (v0.22 „Gotowe na głosy”) zaczęte i odłożone na gałęzi `etap-v0.22`, niescalone. Jest tam: `npm run glosy` jako `scripts/glosy.js` (listy dla 681 kwestii w `docs/glosy/*.csv` i raport), lista nagrań tworzona sama z folderu (`vite.config.js`), czas napisu liczony od nagrania (`src/radio.js`, `src/audio.js`). Zostało: scalić z `main` (uwaga: od v0.20.1 Nowak mówi też wybrane odpowiedzi, dochodzi 59 kwestii), dopisać polecenie do `package.json`, sprawdzić w grze, testy z nagraniem próbnym, wskazówki do 4 kwestii bez opisu, nowy `docs/GLOSY.md`, przegląd, wdrożenie. Zadania 7 i 8 nie zaczęte.

Tryb autonomiczny z `CLAUDE.md`: Szymona nie ma ok. 6 godzin, o nic nie pytaj. Decyzje zapisuj w `docs/DECYZJE.md`, sprawy dla Szymona w `docs/STATUS.md`. Zgoda Szymona na scalenie i wdrożenie każdego zadania jest udzielona.

## Jak pracujesz

1. Zapisz całą poniższą kolejkę do `docs/KOLEJKA.md`, z polami wyboru i linią ZAKOŃCZENIE. Commit i push.
2. Rób zadania po kolei, po jednym. Każde: gałąź, praca, sprawdzenie, dokumenty, scalenie `--no-ff` do `main`, tag, push, sprawdzenie wdrożenia, odhaczenie w `KOLEJKA.md`. Dopiero potem następne.
3. Commit i push po każdej części, także na gałęzi. Niedokończonego zadania nie scalaj: zapisz w `KOLEJKA.md`, na czym stanąłeś i co dalej.
4. Po każdym skróceniu rozmowy i po każdym wznowieniu najpierw przeczytaj `KOLEJKA.md` i `STATUS.md`.
5. Gdy zadanie utknie po trzech różnych próbach, opisz problem, cofnij do działającej wersji i idź dalej.
6. Pracuj, aż skończy się kolejka albo limit.

## Zasady dla wszystkiego

- Fabuła bez zmian poza zadaniami 4 i 5. Bez dziecka Ewy w hotelu: to jeszcze wymyśla Szymon.
- Straszy cisza, dźwięk i to, czego nie ma. Lalki nigdy nie ruszają się na oczach gracza. Żadnych pościgów.
- Telefon najpierw. Poniżej 100 wywołań rysowania, 30 FPS, liczby w `tuning.js`. Bez nowych bibliotek, chyba że oszczędzają dużo pracy.
- Tylko własne albo CC0 zasoby, wpis w `ASSETS.md`. Stare kasety zawsze działają.
- Sprawdzenie: `npm run check` (w częściach, jeśli brakuje pamięci), `npm run soak`, `npm run build`, nie jednocześnie. Zrzuty telefon 844×390 i komputer. OTWÓRZ je i oceń, popraw co najmniej raz.

## Zadania

### [x] Zadanie 1: v0.18 „Szybki start”

Problem: start trwa ok. 12 s na laptopie, bo cały hotel powstaje, zanim gracz zobaczy biuro.

- [x] Zmierz, co ile trwa. Tabela przed i po w `docs/DECYZJE.md`.
- [x] Nowa taśma: najpierw tylko menu i biuro. Ulica i hotel powstają małymi porcjami w tle, gdy gracz siedzi w biurze, bez spadków płynności i trzasków dźwięku. Gdy ktoś pomija prolog albo wczytuje kasetę z hotelu, pokaż uczciwy pasek postępu w stylu kasety.
- [x] Cel: menu do 2 s, biuro do 4 s na laptopie. Zmierz też przy procesorze spowolnionym 4 razy.
- [x] Zachowaj to, co naprawiono wcześniej: brak przycięcia przy pierwszym spojrzeniu do sali, brak wycieków, utratę i powrót obrazu na iPhonie.
- [x] Podziel plik gry na części, jeśli to realnie skraca start.

### [x] Zadanie 2: v0.18.1 „Dialogi dla Szymona”

Szymon chce sam przepisać wszystkie dialogi, bez dotykania kodu.

- [x] `npm run dialogi`: tworzy `docs/DIALOGI.md`. Jeden czytelny plik, sceny po kolei jak w grze, przy każdej: gdzie jesteśmy, co się dzieje, kto mówi, kwestia, wybory gracza i odpowiedzi, warianty dla różnych ekip.
- [x] `npm run dialogi:wczytaj`: przenosi zmiany Szymona z powrotem do gry. Sprawdza brakujące i uszkodzone linie, zepsute znaczniki, zbyt długie napisy na telefon. Błędy po polsku, z numerem linii. Niczego nie psuje przy złym pliku.
- [x] Test: eksport i wczytanie bez zmian daje identyczną grę. Na początku pliku 5 zdań instrukcji dla nieprogramisty.
- [x] Kwestii, które już są, nie przepisuj.

### [x] Zadanie 3: v0.19 „Ludzie”

Ekipa z bliska wygląda jak manekiny. To dziś najsłabszy punkt gry.

- [x] Popraw `figure.js`: proporcje ciała, szyja i ramiona, dłonie z palcami, kształt głowy, włosy, materiał ubrań, fałdy. Twarze realistyczne, zmęczone, nieładne, z różnym wiekiem, w półcieniu. Zostają stroje, po których Szymon ich poznaje.
- [x] Ruch: naturalny krok z ciężarem, oddech, przenoszenie ciężaru, rozglądanie się, latarka trzymana jak latarka. Każdy rusza się inaczej: Tomek przygarbiony, Zbyszek wolny, Magda niespokojna, Ewa skulona z zimna. Strach widać po ciele w drugiej połowie.
- [x] Okienko z twarzą, gdy ktoś mówi przez krótkofalówkę: małe, ziarniste, trzy miny (spokój, strach, krzyk). Po zniknięciu osoby sam szum. Nie może zasłaniać napisów ani środka obrazu. Wyłącznik w ustawieniach.
- [x] Gotowość na prawdziwe modele: wczytywanie `.glb` z `people.js` (szkielet, chód, stanie, mówienie), a gdy pliku brak, zostaje postać z kodu. Sprawdź to na pliku testowym zrobionym samodzielnie, którego nie wdrażasz.
- [x] `docs/MODELE.md`: instrukcja dla Szymona krok po kroku: gotowe opisy do wygenerowania zdjęcia każdej osoby, ustawienia eksportu w Meshy albo Tripo, limity trójkątów i tekstur, gdzie wrzucić plik, jak sprawdzić.
- [x] Porównaj zrzuty przed i po z 1, 3 i 6 m. Jeśli coś wygląda śmieszniej niż wcześniej, cofnij.

### [x] Zadanie 4: v0.20 „Zaległe życzenia”

To rzeczy, które Szymon ustalił wcześniej, a odłożyliśmy.

- [x] Śpiew ze wszystkich krótkofalówek naraz, raz w grze: przed wejściem na strych, po zniknięciu pierwszej osoby. Jej radio też śpiewa, z głębi szybu windy. 6 s i cisza.
- [x] Ktoś przebiega: raz w pierwszej i raz w drugiej połowie, tylko jako kroki albo cień na granicy widzenia, nigdy wyraźna postać. Wybierz z `PRZEBIEG.md` najdłuższe spokojne fragmenty, ale nie te 40–60 s oddechu zaraz po szczycie.
- [x] Wrota sali balowej: mocniejsze ślady ognia, osmalone krawędzie, stopione złocenia, odciski dłoni od środka widoczne dopiero po otwarciu.
- [x] Krótkofalówka: ładniejszy, dokładny model z epoki, zużyty, z diodą i anteną.
- [x] Monitor kamer: prawdziwy obraz starego kineskopu: wypukłość, zakłócenia, przeskoki, data. Nadal czytelny na telefonie.
- [x] Każdą nowość da się wyłączyć jedną liczbą w `tuning.js`. `PRZEBIEG.md` ma pokazać, że nie zrobiło się za gęsto.

### [ ] Zadanie 5: v0.21 „Zakończenie”

**TYLKO gdy ZAKOŃCZENIE to A, B albo C; przy BRAK pomiń.**

- [ ] Rozwiń wybraną propozycję ze `STATUS.md`. Najpierw scenariusz w `docs/AKT-3.md`, potem kod. Dialogi [robocze].
- [ ] 5–8 minut, z trzema wynikami zależnymi od uczciwości i troski gracza przez całą noc. Każdy wynik ma jasną przyczynę, którą gracz po namyśle rozumie. Żaden nie jest karą za jeden zły klik.
- [ ] Wracają: telefon dziecka, sygnet szefa, magnetofon, co najmniej trzy wcześniejsze wybory i los każdej osoby z ekipy.
- [ ] Bez potwora, pościgu i tłumaczenia wszystkiego. Szef bez twarzy. Ostatni obraz ma zostać w głowie. Potem napisy i menu.
- [ ] Test dla 4 składów, trzech wyników i każdej starej kasety.

### [ ] Zadanie 6: v0.22 „Gotowe na głosy”

- [ ] `npm run glosy`: lista kwestii do nagrania dla każdej osoby osobno, w `docs/glosy/<osoba>.csv` (id, tekst, jak powiedzieć, gdzie to słychać), oraz raport: co nagrane, czego brakuje, co ma zły format albo głośność.
- [ ] Wrzucony plik działa bez ręcznego wpisywania do listy. Napisy dopasowują czas do nagrania. Nagranie nie nakłada się na następną kwestię.
- [ ] `docs/GLOSY.md`: charakter głosu każdej osoby i szefa w 2–3 zdaniach i trzy kwestie próbne na osobę. Zaktualizuj stare informacje na początku pliku.

### [ ] Zadanie 7: v0.22.1 „Przegląd od zera”

- [ ] Trzech niezależnych subagentów, każdy bez znajomości historii projektu: (a) błędy, zapis, blokady gracza, (b) iPhone Safari, słaby Android, pamięć, dotyk, (c) fabuła i logika: czy ktoś mówi coś, czego nie wie, dziury, niejasności.
- [ ] Każde zgłoszenie najpierw odtwórz, potem popraw. Do błędu dopisz test.
- [ ] Uporządkuj dokumenty: `STATUS.md` do 150 linii, starsze rzeczy do `docs/archiwum/`. Usuń martwy kod.

### [ ] Zadanie 8: PĘTLA JAKOŚCI (do końca limitu, wersje v0.23, v0.23.1…)

W kółko (to pętla, więc bez pól wyboru; obiegi zapisuj w `docs/OCENY.md`):

1. Przejdź całą grę innym składem i innymi wyborami niż poprzednio. Oceń każdą scenę 1–10: strach, czytelność, wygląd, dźwięk, tempo. Zapisz w `docs/OCENY.md`.
2. Weź JEDNĄ najsłabszą scenę. Napisz, dlaczego jest słaba. Popraw to, nie ruszając reszty.
3. Obejrzyj przed i po, daj do oceny subagentowi, który nie wie, co jest nowe. Zostaje tylko to, co jest lepsze.
4. Sprawdź, wdróż, wróć do 1.

Zatrzymaj się, gdy dwa obiegi z rzędu nie znajdą nic poniżej 7.

## Na koniec, albo gdy limit się kończy

- [ ] Krótki raport w `STATUS.md` i w rozmowie: które zadania gotowe, co Szymon zobaczy nowego, 5 kroków testu na telefonie, sprawy do jego decyzji.
