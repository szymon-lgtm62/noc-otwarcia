# Changelog

## [v0.1] 2026-12-10: Spacer po holu
- Parter hotelu z mapy tekstowej `src/levels/ground.txt` (44×24 m, legenda w `docs/MAPY.md`): wiatrołap, hol z recepcją, bar, jadalnia, kuchnia, zaplecze z drzwiami do piwnicy, toalety, korytarz służbowy, biuro, portiernia, magazyn, przechowalnia bagażu. Zamknięte: wejście, piwnica, sala balowa, winda, schody.
- Tekstury rysowane w kodzie: tapety, boazeria, kafle, lamperia, parkiet, szachownica, terakota, sufity z zaciekami, okna z księżycem (część zabita deskami).
- Rekwizyty: lada recepcji z dzwonkiem i księgą gości, tablica z kluczami, kolumny, zgaszony żyrandol, meble pod prześcieradłami, bar ze stołkami i butelkami, stoły z obrusami i przewróconymi krzesłami, blaty i piec, zegar zatrzymany na 23:58, plakat „Cyrk Nocy”, zabite schody.
- Sterowanie: joystick pod lewym kciukiem (mocne wychylenie = bieg), rozglądanie prawym, oba naraz; WASD + mysz + Shift. Bujanie kamery.
- Kolizje po siatce ze ślizganiem wzdłuż ścian.
- Latarka z opóźnieniem, mgła, zimne światło otoczenia, poświata księżyca z okien.
- Tryb debug (`?debug`, potrójne stuknięcie w lewy górny róg albo klawisz `): FPS, draw calls, mapa z teleportem, przełączniki.
- `npm run check`: testy kolizji, dotyku, klawiatury, osiągalności pomieszczeń, rozdzielczości, draw calls, konsoli + 15 zrzutów ekranu.
- Tryb autonomiczny w `CLAUDE.md`, nowe dokumenty: `docs/MAPY.md`, `docs/DECYZJE.md`, `docs/STATUS.md`.

## [Etap 0] 2026-12-10
- Vite + Three.js: obracający się sześcian, render 300 px wysokości skalowany bez wygładzania, szum i linie VHS (CSS).
- Ekran „Obróć telefon” w pionie.
- Wdrożenie na GitHub Pages przez GitHub Actions po każdym pushu na `main`.
- `npm run check`: zrzuty ekranu (844×390, 390×844, 1280×720), błędy konsoli, draw calls.

## [docs] 2026-12-10
- Dokumentacja startowa: GDD, fabuła, roadmapa, prompty, setup, research.
