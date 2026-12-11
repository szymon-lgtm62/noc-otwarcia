# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 11.12.2026, A1 wykonane, czeka na sprawdzenie.

## Gdzie jesteśmy
- **Kod:** wersja v0.4 (tagi v0.1–v0.4), wdrożona: https://szymon-lgtm62.github.io/noc-otwarcia/. To jeszcze **poprzedni kierunek** gry; kodu w tej sesji nie zmieniano.
- **Dokumentacja:** przebudowana pod `docs/SCENARIUSZ-ROBOCZY.md` (Szymon i Daria): Hotel X, pożar sali balowej w sylwestra 1999/2000, złe lalki szmaciane, brak ekwipunku, krótkofalówka, setup z 4 kamerami, scenki z wyborami.
- **Etap A1 „Porządki”: wykonane, czeka na sprawdzenie** (gałąź `etap-v0.5`). Plan z plikami i liniami: `docs/ETAP-PORZADKI.md` (usunięcie baterii i ruchu klaunów, lalki-zastępniki, limit klatek, utrata kontekstu WebGL, jeden zegar gry, zapis v2 z migracją). Potem reszta v0.5 z `PLAN-PRZEBUDOWY.md` (system scen z wyborami).

## Nowe dokumenty
- `SCENY.md`: wszystkie sceny w kolejności (P1–P6, 1–30), format gotowy do zakodowania.
- `POSTACIE.md`: bohater, szef, postacie 1–3, miejsca na 4–7, role ekipy w hotelu.
- `HOTEL.md` + rzuty w `docs/hotel-projekt/` (parter; piwnica, piętra i strych; przekrój z trasą gracza). Rzuty rysuje `node docs/hotel-projekt/rysuj.mjs`.
- `DO-DECYZJI.md`: 30 otwartych spraw z opcjami i rekomendacjami.
- `PLAN-PRZEBUDOWY.md`: co w kodzie zostaje, co odpada, nowe systemy, etapy v0.5–v0.12.
- `ETAP-PORZADKI.md`: plan etapu A1 (sprzątanie kodu, plik i linie przy każdej pozycji).

## Co działa w kodzie i zostanie (szczegóły: `PLAN-PRZEBUDOWY.md` rozdz. 1)
Render niskiej rozdzielczości z efektem VHS, sterowanie dwoma kciukami, mapy tekstowe, latarka i mgła, synteza dźwięku, krótkofalówka z napisami i nagraniami, zapis na 3 kasetach, menu magnetowidu, pauza i ustawienia, tryb debug, `npm run check` (59 asercji).

## Test na telefonie (warto zrobić przed v0.5)
Treść v0.4 jest nieaktualna, ale **fundament techniczny zostaje**, więc jego test nadal się przyda:
1. Otwórz grę na telefonie w poziomie, w słuchawkach. Czy po „Nowa taśma” słychać dźwięk (iPhone: przełącznik wyciszenia)?
2. Chodź lewym kciukiem, rozglądaj się prawym, oba naraz. Czy jest płynnie i wygodnie?
3. Stuknij 3 razy w lewy górny róg: panel debug. Zapisz FPS w holu i w dużej sali.
4. Czy obraz jest ostry i pikselowy (a nie rozmyty), czy jest za ciemno albo za jasno?
5. Wpisz wyniki do `docs/PLAYTEST.md` (model telefonu, przeglądarka, FPS, co nie działa).

## Znane problemy (techniczne, z `RAPORT.md`)
- Wszystko sprawdzone tylko w emulacji; prawdziwe FPS i dźwięk zna dopiero telefon.
- Logika gry używa w kilku miejscach `setTimeout` (do usunięcia w v0.5).
- iPhone: brak pełnego ekranu w przeglądarce; brak obsługi utraty kontekstu WebGL.

## Do decyzji Szymona
- **Nowe (A1):** czy ręczna kamera (REC, noktowizja, ujęcia) ma zostać na dłużej? Na razie zostaje bez baterii (`DECYZJE.md`).

Reszta w `docs/DO-DECYZJI.md`. Najważniejsze dla najbliższych etapów: nr 1 (ilu kandydatów, postacie 4–7), 2 (pierwsze zniknięcie), 3 (co straszy przed ucieczką), 4 (czy gracz może zginąć), 5 (obraz kamer). Bez odpowiedzi etapy używają rekomendacji (★).

## Co dalej
v0.5 → v0.12 według `PLAN-PRZEBUDOWY.md`: najpierw systemy (sceny, krótkofalówka, prowadzenie, piętra, monitor kamer, lalki), potem treść (akt I, akt II, prolog) aż do grywalnej pierwszej połowy gry.
