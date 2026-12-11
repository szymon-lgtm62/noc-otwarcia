# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 11.12.2026. **A2 cz. 1 wykonana** (silnik scen, flagi, wyzwalacze, autozapis, zapis per moduł v3). Następny krok: cz. 2 (wybory na ekranie, „patrz na”, „ręka”, demo).

## Gdzie jesteśmy
- **Kod:** v0.5 (A1 „Porządki”), wdrożony: https://szymon-lgtm62.github.io/noc-otwarcia/. Treść to wciąż parter z v0.4 (wejście, hol, sala balowa, ujęcia, krótkofalówka, koniec Aktu I), ale bez baterii i bez polujących klaunów: w ich miejscach stoją nieruchome lalki-zastępniki.
- **Dokumentacja:** pod `docs/SCENARIUSZ-ROBOCZY.md` (Szymon i Daria). Plan prac: `PLAN-PRZEBUDOWY.md`, `ROADMAP.md`. Plan A1: `ETAP-PORZADKI.md`.
- **A2 „Silnik scenek” (v0.6): cz. 1 wykonana, następna cz. 2** (zapis per moduł v3, silnik scen, wyzwalacze, walidacja danych). Plan: `docs/ETAP-SCENY.md`. Gałąź: `etap-v0.6`.

## Co zrobiło A1
- Bez baterii (kamera i noktowizja bez limitu), bez ruchu i ataku klaunów, bez „KONIEC TAŚMY”.
- `src/dolls.js`: 25 nieruchomych lalek (23 na widowni, 2 stojące), jeden model zastępczy, 2 wywołania rysowania.
- `src/clock.js`: jeden zegar gry; w rozgrywce nie ma `setTimeout` (zostały tylko sprzątanie dźwięku i menu).
- Limit klatek `T.fpsCap`: 30 na telefonie, 60 na komputerze.
- Utrata kontekstu WebGL: zapis, „Dotknij, aby wznowić”, przeładowanie i powrót do tej samej kasety.
- Zapis v2 z migracją kaset v0.4.
- Liczby: hol 10 wywołań rysowania (było ok. 25), sala balowa 6, maksimum 12. Build 641 kB (gzip 171 kB). `npm run check`: 64 asercji, wszystkie przechodzą.

## Test na telefonie (3–5 minut)
1. Otwórz grę w poziomie, w słuchawkach. „Nowa taśma” → kaseta → „Graj”. Czy obraz jest płynny (30 kl./s) i czy telefon grzeje się mniej niż wcześniej?
2. Wejdź do sali balowej: lalki siedzą na widowni i nie ruszają się, nawet gdy stoisz tyłem. Nic cię nie atakuje.
3. Podnieś kamerę (🎥), włącz REC i NV na kilka minut: nie ma baterii, nic się nie wyłącza. Licznik taśmy jest pod przyciskami u góry.
4. Wciśnij pauzę (❚❚) przy napisie z krótkofalówki i odczekaj: napis ma zostać do wznowienia.
5. Wczytaj starą kasetę z v0.4 („Wczytaj kasetę”): powinna się wczytać. Wyślij grę do tła na dłużej (iPhone): po powrocie ma być „Dotknij, aby wznowić”, a nie czarny ekran.

Uwagi wpisz do `docs/PLAYTEST.md` (telefon, przeglądarka, FPS z panelu debug: 3 stuknięcia w lewy górny róg).

## Znane problemy
- Wszystko sprawdzone tylko w emulacji; FPS z emulacji (ok. 17–25 kl./s przy limicie 30, renderowanie programowe) nic nie mówi o telefonie.
- Ręczna kamera zostaje tymczasowo (decyzja do potwierdzenia, `DECYZJE.md`).
- Lalki to zastępniki z prostych brył; prawdziwe modele i stroje w etapie lalek.
- Parter straszy mniej niż w v0.4 (bez klaunów i liczenia widowni) — zamierzone do czasu nowych scen.
- Treść to wciąż stara fabuła (plakat „Cyrk Nocy”, 23:40, „214”); zniknie z nowymi scenami i nowym hotelem.
- Zaplanowane zadania zegara gry nie są czyszczone przy wczytaniu kasety (dziś nieszkodliwe: tylko chowają napisy). Do zrobienia przy silniku scenek.

## Do decyzji Szymona
- **A1:** czy ręczna kamera (REC, noktowizja, ujęcia) ma zostać na dłużej? Na razie zostaje bez baterii.
- Reszta w `docs/DO-DECYZJI.md` (najważniejsze: nr 1–5). Bez odpowiedzi etapy używają rekomendacji (★).

## Co dalej
A2 silnik scenek (v0.6) → v0.7 krótkofalówka, zadania, prowadzenie, ekipa → v0.8 nowy hotel → v0.9 monitor kamer → v0.10 lalki → treść (v0.11 akt I, v0.12 akt II, v0.13 prolog). Szczegóły: `PLAN-PRZEBUDOWY.md` rozdz. 4.
