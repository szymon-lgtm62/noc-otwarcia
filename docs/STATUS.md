# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 10.12.2026, po v0.1.

## Gdzie jesteśmy
- **Wersja:** v0.1 „Spacer po holu”. Gra: https://szymon-lgtm62.github.io/noc-otwarcia/
- **Następny etap:** v0.2 „Kamera i dźwięk”.

## Co działa
- Parter hotelu (44×24 m) z mapy tekstowej `src/levels/ground.txt` (legenda: `docs/MAPY.md`).
- Chodzenie: lewy kciuk = joystick (mocne wychylenie = bieg), prawy kciuk = rozglądanie, oba naraz. Komputer: WASD + mysz (kliknij w grę) + Shift.
- Kolizje ze ścianami i meblami, ślizganie wzdłuż ścian.
- Latarka z opóźnieniem, mgła, zimne światło otoczenia, księżyc w oknach.
- Tryb debug: `?debug` w adresie, potrójne stuknięcie w lewy górny róg albo klawisz `. Pokazuje FPS, draw calls, mapę (stuknij = teleport), przyciski pomieszczeń, przełączniki mgły, latarki i „Jasno”.
- `npm run check` przechodzi: kolizje (ok. 43 tys. kroków symulacji), dotyk, klawiatura, osiągalność pomieszczeń, rozdzielczość, draw calls (4–6), brak błędów konsoli, 15 zrzutów ekranu.

## Jak przetestować na telefonie
1. Otwórz grę na telefonie, obróć poziomo.
2. Lewym kciukiem idź do przodu przez drzwi do holu, prawym rozglądaj się. Spróbuj obu naraz.
3. Przeciągnij lewy kciuk daleko (obręcz robi się pomarańczowa): bieg.
4. Wejdź w ścianę, kolumnę, ladę: nie da się przejść.
5. Stuknij 3 razy w lewy górny róg: odczytaj FPS (cel 30+). Wypróbuj teleporty.

## Znane problemy
- FPS sprawdzony tylko w emulacji (bez karty graficznej), prawdziwy wynik da dopiero telefon.
- Pasek adresu Safari może zasłaniać część obrazu (pełny ekran dojdzie w v0.2).
- Brak dźwięku (v0.2).
- Kolizje są „kafelkowe”: kolumna blokuje cały metr kwadratowy, a przez krzesła wokół stołów da się przejść.
- Winda jest widoczna z obu stron (z holu i z zaplecza), to celowe: winda towarowa.

## Do decyzji Szymona
- **Układ parteru** (`docs/MAPY.md`, sekcja „Parter”): zrobiłem go sam według SWIAT.md. Domyślnie zostaje.
- **Jasność:** ciemno, ale czytelnie. Jeśli na telefonie za ciemno albo za jasno, napisz w PLAYTEST.md (strojenie w `src/tuning.js`: `ambient`, `flashlight`, `fog`).

## Co dalej
- v0.2: ekran startowy, kamera w ręku, dźwięk, scena pierwszego wejścia.
