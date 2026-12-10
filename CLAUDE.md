# CLAUDE.md — instrukcje dla Claude Code

Projekt: **Noc Otwarcia** (tytuł roboczy), horror 3D w przeglądarce, grany głównie na telefonie.
Autor: Szymon. Rozmawiaj z nim po polsku, krótko i konkretnie. Nie jest programistą: tłumacz decyzje w 1–2 zdaniach, bez żargonu.

Zanim zaczniesz jakąkolwiek pracę, przeczytaj:
1. `docs/ROADMAP.md`: który etap jest teraz i jakie ma kryteria ukończenia.
2. `docs/GDD.md`: mechaniki i zasady gry.
3. `docs/FABULA.md`: fabuła, postacie, straszaki, zakończenia.
4. `docs/WIZJA.md`: najważniejsze życzenia Szymona (mają pierwszeństwo).
   `docs/SWIAT.md`: biuro, szef, kandydaci, klauny, plan hotelu.
   `docs/STRACH.md`: zasady budowania grozy. Sprawdzaj z nimi każdą scenę.
5. `docs/PLAYTEST.md`: najnowsze uwagi Szymona z testów na telefonie. Mają pierwszeństwo przed planem.

## Zasady nadrzędne

- **Telefon najpierw.** Każda funkcja musi działać dotykiem w poziomie na iPhonie (Safari) i Androidzie (Chrome). Klawiatura i mysz to dodatek.
- **Jeden etap naraz.** Nie rób dwóch etapów jednocześnie. Sposób pracy nad etapem opisuje sekcja „Tryb autonomiczny” niżej (zastępuje dawną zasadę „jeden etap = jedna gałąź = jeden PR”).
- **Gra ma działać po każdym etapie.** Lepiej mniej, ale grywalnie.
- **Własne IP.** Gra jest inspirowana klimatem filmów found footage o klaunach w hotelu, ale nie używa żadnych nazw, postaci, scen ani dialogów z istniejących filmów. Nie używaj słów „Abaddon”, „Hell House” ani nazw postaci z tych filmów. Wszystko wymyślamy od nowa (patrz `docs/FABULA.md`).
- **Licencje.** Tylko assety CC0 albo zrobione przez nas. Każdy dodany plik z zewnątrz wpisz do `docs/ASSETS.md` (źródło, autor, licencja).
- **Prosto.** Najkrótsze działające rozwiązanie. Bez frameworków UI, bez TypeScriptu, bez silnika fizyki. Nowa zależność tylko wtedy, gdy oszczędza dużo kodu. Uzasadnij ją w PR.

## Stack (nie zmieniaj bez pytania)

- **Three.js** (npm) + **Vite**, czysty JavaScript (moduły ES).
- Dźwięk: Web Audio API przez `THREE.AudioListener` i `THREE.PositionalAudio`.
- Zapis gry: `localStorage` w `try/catch`, gra działa też bez zapisu.
- Hosting: GitHub Pages przez GitHub Actions (workflow z dokumentacji Vite, `base` = `/<nazwa-repo>/`).
- Teksty w grze po polsku, w jednym pliku `src/content/pl.js`. Kod, nazwy i komentarze po angielsku.

## Struktura (docelowa, twórz pliki dopiero wtedy, gdy są potrzebne)

```
index.html
src/
  main.js          # start, pętla gry, stany (menu, gra, pauza, koniec)
  render.js        # renderer, niska rozdzielczość, efekt VHS
  textures.js      # tekstury rysowane w kodzie (2 atlasy canvas 512 px)
  props.js         # meble i rekwizyty z prostych brył
  debug.js         # tryb debug (?debug / potrójne stuknięcie) + window.__game do testów
  input.js         # dotyk (lewa połowa = ruch, prawa = rozglądanie) + klawiatura/mysz
  player.js        # ruch, kolizje z siatką mapy, latarka
  level.js         # budowanie poziomu z mapy tekstowej, scalanie geometrii
  levels/*.txt     # mapy pięter (ASCII), łatwe do edycji przez Szymona
  camera-rec.js    # kamera w ręku: REC, bateria, noktowizja, wykrywanie ujęć
  clowns.js        # manekiny-klauny: ruch tylko, gdy niewidziane
  events.js        # wyzwalacze straszaków i skryptów fabularnych
  audio.js
  ui.js            # HUD, napisy, krótkofalówka, menu-magnetowid
  save.js
  content/pl.js
  tuning.js        # wszystkie liczby do strojenia (prędkości, bateria, agresja)
public/assets/     # modele .glb, dźwięki .mp3/.ogg, tekstury
docs/
```

## Budżet wydajności (telefon średniej klasy)

- Cel: stabilne **30 FPS** na średnim telefonie, 60 FPS na komputerze.
- **Renderuj w niskiej rozdzielczości** (np. wysokość 270–360 px) i skaluj do ekranu bez wygładzania (`image-rendering: pixelated`). To styl VHS/PS1 i najważniejsza optymalizacja.
- `renderer.setPixelRatio(1)` przy renderowaniu do niskiej rozdzielczości, bez antyaliasingu.
- **Mniej niż 100 wywołań rysowania** (`renderer.info.render.calls`). Ściany jednego piętra scalaj w jedną geometrię, powtarzalne obiekty rób przez `InstancedMesh`.
- Światła: latarka (`SpotLight`) + słabe światło otoczenia + **mgła**. Bez cieni czasu rzeczywistego, chyba że jako opcja „wysoka jakość”.
- Tekstury maks. 512 px, filtr `NearestFilter`. Całość gry (pobranie) poniżej 20 MB.
- Kamery statyczne (podgląd na monitorze) renderuj rzadko: 1 klatka na sekundę, małe tekstury (np. 160×120).
- Zwalniaj zasoby (`dispose()`) przy zmianie poziomu.

## Pułapki na telefonach

- Dźwięk startuje dopiero po pierwszym dotknięciu: odblokuj `AudioContext` na ekranie startowym („Włóż kasetę”).
- Pełny ekran i blokada orientacji tylko z obsługi kliknięcia, zawsze w `try/catch` (iOS nie wspiera wszystkiego).
- Meta viewport: `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover` + `env(safe-area-inset-*)` dla przycisków.
- `touch-action: none` na canvasie, Pointer Events z obsługą wielu palców (ruch i rozglądanie jednocześnie).
- W pionie pokaż prośbę „Obróć telefon”.

## Testowanie (Definition of Done każdego etapu)

1. `npm run build` przechodzi bez błędów.
2. Uruchom grę i zrób zrzuty ekranu w emulacji telefonu (poziomo 844×390) oraz desktopu. W sesji w chmurze Chrome jest już zainstalowany (zmienna `CHROME_PATH`): użyj pluginu Playwright albo skryptu `playwright-core` z `executablePath: process.env.CHROME_PATH`. Jeśli WebGL nie startuje w trybie headless, dodaj flagi `--use-angle=swiftshader --enable-unsafe-swiftshader`. Lokalnie (bez `CHROME_PATH`) `npm run check` używa Chromium z `npx playwright-core install chromium`. FPS z testu headless (renderowanie programowe) nie jest miarodajny.
3. Konsola bez błędów. Podaj liczbę wywołań rysowania i orientacyjny FPS.
4. W `docs/STATUS.md`: co zrobione, jak to przetestować na telefonie (3–5 kroków dla Szymona), znane problemy.
5. Ostateczny test robi Szymon na swoim telefonie po wdrożeniu na GitHub Pages. Jego uwagi trafiają do `docs/PLAYTEST.md`.

## Tryb autonomiczny (obowiązuje od v0.1)

Szymon wkleja kolejne prompty i nie sprawdza niczego pomiędzy. Decyzje techniczne podejmujesz sam, a gra po każdym etapie musi działać na telefonie i być wdrożona.

1. Etap robisz na gałęzi `etap-v0.X` (od aktualnego `main`). Przed startem przeczytaj `docs/STATUS.md` (przekazanie z poprzedniej sesji) i `docs/PLAYTEST.md`.
2. Na końcu etapu:
   1. `npm run check` musi przejść (testy rozgrywki + zrzuty ekranu).
   2. **Otwórz zrzuty ekranu** i oceń wygląd i klimat względem `docs/STRACH.md` i `docs/WIZJA.md`. Jeśli coś odstaje, popraw i powtórz, co najmniej raz.
   3. Niezależny przegląd kodu przez subagenta: błędy, wydajność na telefonie, zgodność z dokumentacją, iOS Safari. Popraw, co znalazł.
   4. Scal do `main` (`git merge --no-ff`), push, tag `v0.X` (też push). Sprawdź, czy wdrożenie przeszło: `gh run watch`, a bez `gh` publiczne API GitHuba (`curl -s "https://api.github.com/repos/szymon-lgtm62/noc-otwarcia/actions/runs?per_page=1"`) i adres strony.
3. **Nie pytaj Szymona o nic.** Decyzje zapisuj w `docs/DECYZJE.md` (data, decyzja, dlaczego, jak cofnąć). Sprawy wymagające jego decyzji wpisz do sekcji „Do decyzji Szymona” w `docs/STATUS.md` i wybierz rozsądną opcję domyślną.
4. Na końcu etapu zaktualizuj `docs/STATUS.md` (co działa, jak przetestować na telefonie, znane problemy, co dalej). To przekazanie dla następnej sesji. Zaktualizuj też `CHANGELOG.md` i `docs/ROADMAP.md`.
5. Rób też rzeczy niewymienione w prompcie, jeśli są potrzebne do celu etapu (poprawki, refaktor, testy). Nie rób rzeczy z przyszłych etapów.
6. Każdy etap dopisuje swoje asercje do `scripts/check.js`. Gra z `?debug` w adresie wystawia `window.__game` (pozycja, teleport, symulacja wejścia, statystyki renderu).

## Styl współpracy

- Na początku sesji napisz w 2–3 punktach plan etapu i zacznij. W trybie autonomicznym nie pytaj o nic (patrz wyżej).
- Jeśli coś w dokumentach jest sprzeczne albo nie do zrobienia w budżecie wydajności, zaproponuj prostszą wersję.
- Zmiany w fabule lub mechanikach najpierw wpisz do `docs/GDD.md` lub `docs/FABULA.md`, potem koduj.
- Wartości do strojenia (prędkości, czasy, bateria, agresja klaunów) trzymaj w jednym pliku `src/tuning.js`, żeby Szymon mógł je zmieniać sam.
