# Prompty do Claude Code (kopiuj i wklejaj)

Każdy etap zaczynaj w **nowej sesji** w Claude Code (claude.ai/code albo karta Code w aplikacji). Claude sam przeczyta `CLAUDE.md`. Po sesji: przejrzyj PR na GitHubie, scal go (merge), poczekaj 1–2 minuty na wdrożenie i zagraj na telefonie.

---

## Szablon ogólny

```
Realizujemy etap [NAZWA ETAPU] z docs/ROADMAP.md.
Przeczytaj CLAUDE.md, docs/ROADMAP.md, docs/GDD.md, docs/FABULA.md i docs/PLAYTEST.md.
Najpierw napisz plan w 3–5 punktach, potem go wykonaj.
Trzymaj się budżetu wydajności z CLAUDE.md. Na koniec zrób zrzuty ekranu w emulacji telefonu (poziomo), sprawdź konsolę, podaj liczbę draw calls,
zaktualizuj CHANGELOG.md i ROADMAP.md, otwórz PR z instrukcją testu na telefonie dla mnie (3–5 kroków).
```

---

## Etap 0: Fundament

```
Realizujemy Etap 0 z docs/ROADMAP.md (repo jest puste poza dokumentacją).
Załóż projekt Vite + Three.js w czystym JavaScripcie (bez TypeScriptu i frameworków).
Zrób scenę testową: obracający się sześcian, render w niskiej rozdzielczości (wysokość ok. 300 px) skalowany do ekranu z image-rendering: pixelated,
prosty efekt szumu VHS, ekran "Obróć telefon" w pionie.
Dodaj workflow GitHub Actions wdrażający dist/ na GitHub Pages (wg dokumentacji Vite, base = nazwa repo).
Dodaj skrypt npm "check", który przez playwright-core i Chrome z CHROME_PATH robi zrzuty ekranu (844x390 i 1280x720) i wypisuje błędy konsoli.
Na końcu napisz mi krok po kroku, co mam kliknąć w ustawieniach repo (Settings → Pages → Source: GitHub Actions), żeby strona ruszyła.
```

## v0.1: Spacer po holu

```
Realizujemy v0.1 "Spacer po holu" z docs/ROADMAP.md.
Zaprojektuj mapę tekstową parteru (src/levels/ground.txt) zgodnie z GDD rozdz. 7: hol z recepcją, bar, korytarz do kuchni, wejście do sali balowej (zamknięte).
Legenda znaków w level.js. Ściany, podłoga i sufit jako scalona geometria (mało draw calls).
Sterowanie: lewa połowa ekranu = joystick w miejscu dotyku, prawa = rozglądanie, oba palce naraz; na komputerze WASD + pointer lock.
Kolizje po siatce mapy. Latarka (SpotLight) przy kamerze, mgła, ciemno. Kilka rekwizytów z prostych brył.
Ukryty licznik FPS/draw calls (potrójne dotknięcie w lewy górny róg). Wartości (prędkość, czułość, zasięg latarki) w src/tuning.js.
```

## v0.2: Kamera i dźwięk

```
Realizujemy v0.2 "Kamera i dźwięk" z docs/ROADMAP.md, zgodnie z GDD 6.1 i rozdz. 8.
Ekran startowy "Włóż kasetę" (odblokowanie AudioContext i próba pełnego ekranu w obsłudze kliknięcia, w try/catch).
Kamera w ręku: przycisk podnieś/opuść, REC z licznikiem, bateria, data "GRU 17 1999" i godzina gry, noktowizja.
Efekt VHS w shaderze postprocessingu albo prostym overlayu, mocniejszy przy niskiej baterii.
Dźwięki CC0 (wiatr/morze w pętli, kroki zależne od ruchu, skrzypienia losowo, dźwięk kamery) z public/assets/audio, wpisz źródła do docs/ASSETS.md.
Jeśli nie możesz pobrać plików dźwiękowych w tej sesji, wygeneruj proste dźwięki syntezą Web Audio jako tymczasowe i zostaw listę plików do podmiany w ASSETS.md.
Baterie do podniesienia (2 na mapie).
```

## v0.3: Klauny

```
Realizujemy v0.3 "Klauny" z docs/ROADMAP.md, zgodnie z GDD 6.4 i 6.6.
Model manekina-klauna z prostych brył Three.js (głowa, tułów, kostium, kryza, czapka), 2-3 warianty, oryginalny projekt.
Logika widzenia wg GDD 6.1/6.4: klaun jest widziany, jeśli jest w kadrze nagrywającej kamery, a w Akcie I także wtedy, gdy jest w stożku widzenia gracza i nie jest zasłonięty (raycast do 2-3 punktów modelu). Akt II przełącza tę zasadę (flaga w tuning.js, żeby dało się ją testować już teraz).
Stany uśpiony/czujny/łowca/atak, ruch skokowy tylko poza wzrokiem, ścieżka po siatce mapy (prosty BFS na kaflach).
Ekran "KONIEC TAŚMY" i restart. System zdarzeń (events.js) ze strefami i czasem; dodaj straszaki nr 2, 4 i 12 z FABULA.md.
Wszystkie wartości (zasięg, częstotliwość ruchu, odległość ataku) w tuning.js.
Napisz mi w PR, jak przetestować, czy to straszne, i co mogę zmienić w tuning.js.
```

## v0.4: Reportaż

```
Realizujemy v0.4 "Reportaż" z docs/ROADMAP.md, zgodnie z GDD 6.2, 6.5 i 6.7 oraz Aktem I z FABULA.md (punkty 4–6).
Notes z listą ujęć (wysuwany), wykrywanie ujęć, krótkofalówka z napisami i kolejką wiadomości, teksty w src/content/pl.js.
Zapis/wczytanie w localStorage jako 3 "kasety" w menu magnetowidu, autozapis w punktach bezpiecznych.
```

## v0.5: Kamery statyczne i monitor

```
Realizujemy v0.5 z docs/ROADMAP.md, zgodnie z GDD 6.3.
Stawianie i zbieranie kamer statycznych (limit z tuning.js), zatrzymywanie klaunów w ich kadrze, bateria kamer.
Monitor z podglądem kamer: render do małych tekstur 160x120 raz na sekundę, nie co klatkę.
Mini zakończenie: 5 ujęć i powrót do busa → ekran końcowy z oceną materiału.
Sprawdź wydajność z 3 aktywnymi kamerami na emulacji telefonu i podaj wynik.
```

## v0.6 – v1.0
Użyj **szablonu ogólnego**, wpisując nazwę etapu. Przy v0.6 dodaj: „Każde piętro to osobna mapa tekstowa, ładowana przy przejściu, z dispose() poprzedniej”. Przy v1.0 dodaj: „Przygotuj ZIP z dist/ pod itch.io i listę rzeczy do uzupełnienia na stronie gry”.

---

## Poprawki po testach

```
Przeczytaj najnowszy wpis w docs/PLAYTEST.md i popraw zgłoszone problemy w kolejności ważności.
Najpierw wypisz, jak rozumiesz każdy problem i co planujesz. Jeśli czegoś nie da się zrobić w budżecie wydajności, zaproponuj alternatywę.
```

## Gdy coś się zepsuło

```
Na telefonie [opis: co robiłem, co się stało, jaki telefon i przeglądarka]. Znajdź przyczynę, zanim zaczniesz poprawiać.
Odtwórz błąd w emulacji, jeśli się da, popraw przyczynę, a nie objaw, i dodaj krótki test w skrypcie check, jeśli to możliwe.
```

## Burza mózgów (bez kodu)

```
Nie pisz kodu. Mam pomysł: [pomysł]. Oceń go względem filarów z GDD rozdz. 2 i budżetu wydajności,
zaproponuj najprostszą wersję i napisz, w którym etapie roadmapy by pasował. Po mojej akceptacji dopisz go do GDD/FABULA.
```
