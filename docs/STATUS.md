# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 10.12.2026, po v0.2.

## Gdzie jesteśmy
- **Wersja:** v0.2 „Kamera i dźwięk”. Gra: https://szymon-lgtm62.github.io/noc-otwarcia/
- **Następny etap:** v0.3 „Klauny”.

## Co działa
- Ekran startowy jak menu magnetowidu („Włóż kasetę”), kalibracja jasności (zapisywana w telefonie), pozytywka w tle.
- Parter hotelu (44×24 m) z mapy `src/levels/ground.txt` (legenda: `docs/MAPY.md`).
- Chodzenie: lewy kciuk = joystick (daleko = bieg), prawy = rozglądanie. Komputer: WASD + mysz + Shift.
- Kamera: 🎥 podnosi/opuszcza (C, prawy przycisk myszy), REC (lewy przycisk), NV = noktowizja (N). Wizjer z REC, licznikiem taśmy, baterią, datą GRU 17 1999 i zegarem od 21:30.
- Bateria: REC zużywa 1×, NV 3×. Dwie baterie leżą w hotelu (za recepcją i w kuchni, zielona dioda). Rozładowana kamera gaśnie z szumem.
- Dźwięk (synteza, bez plików): wiatr i morze, skrzypienia, kroki zależne od podłogi, dźwięki kamery.
- Scena pierwszego wejścia: drzwi trzaskają, z sali balowej gra walc, za ścianą coś drapie, potem kompletna cisza.
- Efekt VHS w shaderze (zależny od baterii i od „zakłóceń”, gotowy dla klaunów).
- Tryb debug: `?debug`, potrójne stuknięcie w lewy górny róg albo klawisz `.
- `npm run check`: ponad 30 asercji (kolizje, dotyk, menu i dźwięk, dźwięk przestrzenny, bateria i zapasowe baterie, scena wejścia, draw calls 9, konsola) + 20 zrzutów.

## Jak przetestować na telefonie (w słuchawkach!)
1. Otwórz grę poziomo, „Nowa taśma”: powinna zagrać pozytywka. Ustaw suwak tak, by znak był ledwo widoczny, „Graj”.
2. Idź 2–3 kroki do przodu: drzwi za tobą trzasną (Android zawibruje). Stój i słuchaj: walc z głębi hotelu, drapanie z lewej, potem cisza.
3. Stuknij 🎥, potem REC: wizjer, czerwona kropka, licznik. NV: zielony obraz.
4. Znajdź baterię za ladą recepcji (zielona dioda na podłodze).
5. Jeśli nie ma dźwięku na iPhonie: sprawdź przełącznik wyciszenia z boku telefonu (wycisza dźwięk stron WWW).

## Znane problemy
- FPS i dźwięk sprawdzone tylko w emulacji; prawdziwy test robisz na telefonie.
- iPhone nie wspiera pełnego ekranu ani blokady orientacji w przeglądarce, więc pasek Safari zostaje. Pomoże „Dodaj do ekranu początkowego” (manifest w v0.9).
- Kolizje są „kafelkowe”: kolumna blokuje cały metr kwadratowy, a przez krzesła wokół stołów da się przejść.

## Do decyzji Szymona
- **Dźwięki z syntezy czy nagrania?** Teraz wszystko jest syntezowane (zero licencji). Jeśli któryś dźwięk brzmi sztucznie, napisz który, a podmienię go na nagranie CC0.
- **Układ parteru** (`docs/MAPY.md`): domyślnie zostaje.
- **Jasność i tempo baterii:** strojenie w `src/tuning.js` (`ambient`, `flashlight`, `fog`, `camera.batterySeconds`).

## Co dalej
- v0.3: sala balowa, manekiny-klauny, logika „widziany/niewidziany”, atak i KONIEC TAŚMY.
