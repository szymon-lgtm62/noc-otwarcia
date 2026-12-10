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
- **Jeden etap = jedna gałąź = jeden PR.** Nie rób dwóch etapów naraz. Na koniec etapu zaktualizuj `CHANGELOG.md` i zaznacz w `docs/ROADMAP.md`, co zrobione.
- **Gra ma działać po każdym PR.** Lepiej mniej, ale grywalnie.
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
4. W opisie PR: co zrobione, jak to przetestować na telefonie (3–5 kroków dla Szymona), znane problemy.
5. Ostateczny test robi Szymon na swoim telefonie po wdrożeniu na GitHub Pages. Jego uwagi trafiają do `docs/PLAYTEST.md`.

## Styl współpracy

- Na początku sesji napisz w 2–3 punktach plan etapu i zacznij. Pytaj tylko o decyzje projektowe (fabuła, wygląd, poziom trudności), nie o szczegóły techniczne.
- Jeśli coś w dokumentach jest sprzeczne albo nie do zrobienia w budżecie wydajności, zaproponuj prostszą wersję.
- Zmiany w fabule lub mechanikach najpierw wpisz do `docs/GDD.md` lub `docs/FABULA.md`, potem koduj.
- Wartości do strojenia (prędkości, czasy, bateria, agresja klaunów) trzymaj w jednym pliku `src/tuning.js`, żeby Szymon mógł je zmieniać sam.
