# CLAUDE.md — instrukcje dla Claude Code

Projekt: **Noc Otwarcia** (tytuł roboczy), horror 3D w przeglądarce, grany głównie na telefonie.
Autor: Szymon. Rozmawiaj z nim po polsku, krótko i konkretnie. Nie jest programistą: tłumacz decyzje w 1–2 zdaniach, bez żargonu.

## Kierunek gry (od 11.12.2026, źródło: `docs/SCENARIUSZ-ROBOCZY.md`)

1. **Hotel X**, post-PRL-owski kicz (złoto, okrągłe złote klamki, żyrandole, ciężkie bordowe zasłony). W sylwestra 1999/2000 spłonęła w nim sala balowa z dziećmi z wycieczki na balu karnawałowym; drzwi były zablokowane, za pożarem stali okultyści. Akcja: ok. 14.01.2000.
2. Gracz to **kierownik działu w TV.pl**. Prolog: biuro (`docs/PROLOG-BIURO.md`), szef bez twarzy z wyborami, wybór ekipy **3 z 5** (bez statystyk), szara ulica, płot.
3. Szef kazał **sfałszować nawiedzenie** (magnetofon, spray), a nikt nie wierzy w duchy. **Drzwi główne zatrzaskują się na początku i są zamknięte do końca gry.** Szafa w piwnicy się otwiera i jest pusta, tunel jest ukryty za jej tyłem.
4. Zagrożenie to **złe lalki szmaciane** w nadpalonych strojach karnawałowych dzieci. Na razie **stoją**; straszą bezruchem, płaczem-pułapką i tym, co widać na kamerach.
5. **Brak ekwipunku** i zbierania kluczy. Latarka zawsze zapalona. **Krótkofalówka** przy pasku (sięgnij: posłuchaj albo odpowiedz).
6. **Setup z 4 kamerami statycznymi** w pokoju za recepcją: monitor 2 × 2 i przewijanie nagrań. Nikt nie nosi kamery w ręku.
7. Gra opiera się na **scenkach z wyborami** (w wielu można chodzić). Gracz **zawsze wie, dokąd iść** (zadanie, strzałka, dźwięk, światło).
8. Budynek: hol z windą i schodami w centrum, **pionowa klatka** strych → piętro 1 → parter → piwnica, piwnica otwarta od początku, **bunkier** z lat 80. za szafą. Gra trwa 30–60 minut.
9. Oznaczenia w dokumentach: **[ustalone]**, **[propozycja]**, **[otwarte]**. Zachowuj je przy każdej zmianie.

**Scenariusz ma pierwszeństwo.** `docs/SCENARIUSZ-ROBOCZY.md` (Szymon i Daria) nadpisuje inne dokumenty. Zmiany fabuły i mechanik najpierw w dokumentach (`SCENARIUSZ-ROBOCZY.md`, `FABULA.md`, `SCENY.md`, `GDD.md`), dopiero potem w kodzie. Nie zamieniaj [propozycji] ani [otwartych] spraw w kod jako ustalonych bez zapisu w `docs/DECYZJE.md`.

## Dokumenty (otwieraj te, których treść zmieniasz albo potrzebujesz)

1. `docs/SCENARIUSZ-ROBOCZY.md`: źródło prawdy (ma pierwszeństwo przed wszystkim poza PLAYTEST). Dla Aktu I (sceny 1–13) dokładny przebieg i dialogi są w `docs/AKT-1.md`, dla scen 17–30 w `docs/AKT-2.md`; oba mają pierwszeństwo przed `SCENY.md`.
2. `docs/PLAYTEST.md`: najnowsze uwagi z testów na telefonie. Mają pierwszeństwo przed planem.
3. `docs/STATUS.md` i `docs/ROADMAP.md`: gdzie jesteśmy, który etap teraz.
4. `docs/PLAN-PRZEBUDOWY.md`: co w kodzie zostaje, co usunąć, nowe systemy, etapy z kryteriami ukończenia.
5. `docs/SCENY.md`: wszystkie sceny w kolejności (format gotowy do zakodowania).
   `docs/PRZEBIEG.md`: pierwsza połowa minuta po minucie, z napięciem 1–5.
6. `docs/FABULA.md`, `docs/POSTACIE.md`, `docs/SWIAT.md`, `docs/HOTEL.md` (z rzutami w `docs/hotel-projekt-C/plany/`).
7. `docs/GDD.md`: mechaniki. `docs/WIZJA.md`: życzenia Szymona. `docs/STRACH.md`: zasady grozy; sprawdzaj z nimi każdą scenę.
8. `docs/DO-DECYZJI.md`: otwarte sprawy z rekomendacjami. Bez decyzji Szymona używaj opcji rekomendowanej (★) i zapisz to w `DECYZJE.md`.

## Zasady nadrzędne

- **Telefon najpierw.** Każda funkcja musi działać dotykiem w poziomie na iPhonie (Safari) i Androidzie (Chrome). Klawiatura i mysz to dodatek.
- **Jeden etap naraz.** Nie rób dwóch etapów jednocześnie. Sposób pracy nad etapem opisuje sekcja „Tryb autonomiczny” niżej (zastępuje dawną zasadę „jeden etap = jedna gałąź = jeden PR”).
- **Gra ma działać po każdym etapie.** Lepiej mniej, ale grywalnie.
- **Własne IP.** Gra jest inspirowana klimatem filmów found footage w opuszczonym hotelu, ale nie używa żadnych nazw, postaci, scen ani dialogów z istniejących filmów. Nie używaj słów „Abaddon”, „Hell House” ani nazw postaci z tych filmów. Wszystko wymyślamy od nowa (patrz `docs/FABULA.md`).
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
  main.js          # to, co widać od razu: menu, ustawienia, pasek kasety; potem dociąga game.js
  game.js          # gra: pętla, stany (menu, gra, pauza, koniec), zapis; hotel i ulica powstają w tle
  loader.js        # praca porcjami: budujące funkcje to generatory (`yield` = tu można przerwać), liczby w T.start
  render.js        # renderer, niska rozdzielczość, efekt VHS
  textures.js      # tekstury rysowane w kodzie (3 atlasy canvas 512 px)
  light.js         # światło nieruchome (księżyc, wyjście, monitor) policzone raz przy starcie
  props.js         # meble i rekwizyty z prostych brył (litery z map)
  stains.js        # zniszczenia ścian: 16 kształtów w jednym atlasie, rozmieszczenie z powodem (liczby: T.stains, zasady: docs/STRACH.md)
  dress.js         # wystrój budynku: szczyt wrót, scena, kurtyny, winda, belki, rury
  tester.js        # tryb testera: skoki do momentów, zapisane miejsca, notatki (lista: content/moments.js, opis: docs/MOMENTY.md)
  debug.js         # tryb debug (?debug / potrójne stuknięcie) + window.__game do testów
  input.js         # dotyk (lewa połowa = ruch, prawa = rozglądanie) + klawiatura/mysz
  player.js        # ruch, kolizje z siatką mapy, latarka
  map.js           # 5 map jako liczby: wysokość podłogi, kto gdzie wejdzie, drogi, co widać (bez grafiki)
  office.js        # biuro TV.pl (prolog): osobne małe miejsce, gracz siedzi; obie dłonie, papieros, telefon, szef, noc za oknem, kartka
                   # (bryły i rysunki: officemaker.js, dźwięki: officesound.js, pismo odręczne: handwriting.js)
  street.js        # ulica i płot (prolog): osobne miejsce, ekipa w marszu, okno, trzy wejścia
                   # (podanie zapalniczki i papieros: lighter.js, trzy wejścia przez płot: fence.js, dłonie gracza: arms.js, ulica: streetmaker.js, tekstury: streetskins.js, hotel z zewnątrz: hotelfront.js, dźwięki: streetsound.js)
  bag.js           # torba ze sprzętem: zawsze w jednym miejscu (ręka, śnieg, lada), podawanie z rąk do rąk
  figure.js        # ekipa: jak każdy stoi, chodzi i się boi; ta sama na ulicy i w hotelu
                   # (bryły, twarze, ubrania: figuremaker.js, prawdziwe modele .glb: model.js, opis: docs/MODELE.md)
  faces.js         # okienko z twarzą, gdy ktoś mówi przez krótkofalówkę; zdjęcie krótkofalówki w dłoni (jej bryła: radiomaker.js)
  omens.js         # kroki, cień w oknach i śpiew wszystkich krótkofalówek (każde raz w nocy)
  computer.js      # komputer w biurze: lista pracowników, teczki, „ZADZWOŃ”, licznik 0/3
  cast.js          # kto jest kim w hotelu: osoba → rola według składu z prologu, kto mówi którą kwestię
  level.js         # rysowanie pięter z map, drzwi na flagi, pokazywanie tylko tego, co widać
  legend.js        # znaki na mapach i piętra (opis: docs/MAPY.md)
  levels/*.txt     # mapy 5 pięter (ASCII), łatwe do edycji przez Szymona
  scenes.js        # scenki z wyborami, flagi (dane w content/scenes.js)
  monitor.js       # 4 kamery statyczne, monitor 2×2, przewijanie
  crew.js          # ekipa: role, chodzenie, znikanie
  dolls.js         # lalki w sali i w holu: ustawienie, głowy, balon (dane: content/dolls.js, bryły: dollmaker.js, tekstury: dollskins.js)
  ballroom.js      # sala balowa (SCENY.md 14–16): próg, krok, drzwi ewakuacyjne, balon, wyjście, koniec pierwszej połowy (dźwięki: ballsound.js)
  eyes.js          # czy gracz albo włączona kamera coś widzi
  haunt.js         # co lalki robią, gdy nikt nie patrzy; cisza sali balowej
  objectives.js    # zadania i prowadzenie gracza (strzałka, podpowiedź)
  sights.js        # „podejdź i popatrz”: baza i sala balowa
  hall.js          # wejście (AKT-1.md rozdz. 1–4): kto gdzie stoi, drzwi, torba, magnetofon, malowanie, podział
                   # (dźwięki i melodia dzieci: hallsound.js, znak: signs.js, okno holu: hallwindow.js)
  cellar.js        # pierwszy strach (AKT-1.md rozdz. 6–7): żarówka, kabel K4, mokre ślady, szafa, papieros, rysy, melodia zza wrót
                   # (bryły i rysunki: cellarmaker.js, dźwięki: cellarsound.js, papieros i zdmuchnięty płomień: smoke.js)
  fear.js          # wszyscy się boją (AKT-1.md rozdz. 8–9): gazeta w dłoniach, deski w oknie, żar w kotłowni, wrota poza wzrokiem
                   # (bryły, zdjęcie i pierwsza strona: fearmaker.js, dźwięki: fearsound.js)
  print.js         # dłoń na drzwiach (AKT-1.md rozdz. 8) i ten sam odcisk na podeście: rysunek ze stawów dłoni, dłoń gracza, dłoń osoby obok
  kids.js          # druga połowa, sceny 17–23 (AKT-2.md): krata w oknie, znaki, których nikt nie malował, płacz i ciemność, winda, ślady na strych
                   # (bryły, rysunki dzieci i winda: kidsmaker.js, dźwięki: kidssound.js)
  fall.js          # sceny 24–28 (AKT-2.md): upadek, ranny, ślad, cztery nagrania, telefon na ladzie, lalka przed kamerą
                   # (bryły: fallmaker.js, dźwięki: fallsound.js)
  bunker.js        # sceny 29–30 (AKT-2.md): ślady do szafy, pukanie, tunel, bunkier, zdjęcie, cios
                   # (bryły i zdjęcie: bunkermaker.js, dźwięki: bunkersound.js)
  k3.js            # korytarz piętra 1 przed kamerą K3, gdy gracz siedzi przy monitorze: wieszanie kamery, chodzenie, trzask drzwi pokoju 101
  clock.js         # zegar gry, godzina w nocy
  radio.js         # krótkofalówka: sygnał, posłuchaj/odpowiedz
  events.js        # wyzwalacze straszaków i skryptów fabularnych
  audio.js
  ui.js            # HUD, napisy, wybory, menu-magnetowid (wygląd: style w index.html, kolory i rozmiary na ich początku; zrzuty: scripts/ui-shots.js)
  icons.js         # własne ikony 12 × 12 pikseli; teksty w pl.js mają zwykłe znaki (✋ 📻 ▶), pix() kładzie na nie nasz rysunek
  save.js
  content/pl.js
  content/people.js   # jeden wpis na osobę: rola, wzrost, kurtka, głos; miejsce na model .glb i zdjęcie
  content/cameras.js  # miejsca 4 kamer i klipy do przewijania
  tuning.js        # wszystkie liczby do strojenia (prędkości, czasy, kamery)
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
- Kamery statyczne (podgląd na monitorze) renderuj rzadko: 1 klatka na sekundę, małe tekstury (dziś 208×156).
- Zwalniaj zasoby (`dispose()`) przy zmianie poziomu.

## Skille (zainstalowane globalnie u Szymona, 11.12.2026)

Przed pracą w danym obszarze załaduj pasujący skill (narzędzie Skill):
- `build-mobile-threejs-games`: dotyk, HUD, safe area, budżet wydajności, testy na telefonie.
- `threejs-performance`: wywołania rysowania, scalanie, instancing, pamięć.
- `threejs-postprocessing` / `threejs-shaders`: efekt VHS, zakłócenia na monitorze kamer.
- `threejs-lighting`, `threejs-materials`, `threejs-textures`, `threejs-geometry`, `threejs-fundamentals`: scena, latarka, mgła, tekstury canvas.
- `threejs-animation`, `threejs-interaction`, `threejs-loaders`, `threejs-asset-pipeline`: lalki, wejście, modele .glb.
- `level-design` (od 22.12.2026): układ pięter, tempo, prowadzenie gracza (v0.8). Przykłady kodu są pod Godot: bierz metodę, nie kod.
- `worldview-game-horror-experience-rhythm` (od 22.12.2026): rytm strachu w scenach i aktach (v0.11–v0.14), razem z `docs/STRACH.md`.
- `worldview-game-observation-gated-stalker` (od 22.12.2026): tylko sprawdzanie „czy gracz albo kamera widzi lalkę” (v0.10). Bez pościgów i ataków: lalki stoją, zmieniają się poza wzrokiem (`DO-DECYZJI.md` nr 11).
- Plugin `chrome-devtools-mcp` (od 22.12.2026): przycięcia i wycieki pamięci w Chrome na komputerze. Nie zastępuje `npm run check` ani testu na telefonie.
- Nie używaj `threejs-react-three-fiber` (bez Reacta). Nasze zasady z tego pliku (stack, budżet, brak cieni, telefon najpierw) mają pierwszeństwo przed radami skilli.
- W sesji w chmurze skilli może nie być: wtedy pracuj bez nich.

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

## Jak pracować i kiedy testować (zasady Szymona, od 28.12.2026, na stałe)

Mają pierwszeństwo przed innymi zapisami o testach, dokumentach i czytaniu. Czas ma iść w zmiany, które Szymon zobaczy i usłyszy, a nie w sprawdzanie tego samego kilka razy.

**Praca**
1. Na początku zadania przeczytaj plik kolejki, `docs/STATUS.md` i pliki kodu wymienione w zadaniu. Pozostałe dokumenty otwieraj tylko wtedy, gdy zmieniasz ich treść.
2. Każda część w tej kolejności: napisz całość, uruchom testy tylko zmienionych scen, zrób JEDEN arkusz zrzutów (najwyżej 12 klatek w jednym obrazie, telefon 844×390), otwórz go, popraw. Najwyżej 2 rundy poprawek na część. Resztę wpisz do raportu jako „wyszło słabiej”.
3. Trzy nieudane próby tej samej rzeczy = prostsza wersja, która działa.
4. Gdy długi test działa w tle, rób w tym czasie następną część albo dokumenty.
5. Nie poprawiaj i nie przebudowuj rzeczy, których zadanie nie wymienia.

**Testy**
6. W trakcie pracy: tylko testy zmienionych scen.
7. Pełny `npm run check`: raz na zadanie, tuż przed scaleniem, porcjami (`AT_ONCE=2`). Gdy coś nie przejdzie, popraw i powtórz tylko te testy, a nie całość.
8. `npm run soak`: raz, na końcu całej kolejki.
9. Nowe testy tylko na to, co może zaciąć grę, zgubić zapis albo pomylić kolejność scen. Najwyżej ok. 5 na zadanie. Żadnych testów na wygląd.
10. Jeden subagent na zadanie, na końcu: przegląd kodu. Drugi subagent (ktoś, kto nie zna gry) tylko tam, gdzie zadanie o tym mówi.
11. `check`, `soak` i `build` nigdy naraz. Zamykaj przeglądarki i serwery, które uruchomiłeś.
12. Zmiany samych tekstów: testy dialogów i build, bez reszty.

## Tryb autonomiczny (obowiązuje od v0.1)

Szymon wkleja kolejne prompty i nie sprawdza niczego pomiędzy. Decyzje techniczne podejmujesz sam, a gra po każdym etapie musi działać na telefonie i być wdrożona.

1. Etap robisz na gałęzi `etap-v0.X` (od aktualnego `main`). Co przeczytać przed startem: „Jak pracować i kiedy testować”.
2. Na końcu etapu:
   1. `npm run check` musi przejść (testy rozgrywki + zrzuty ekranu), raz, tuż przed scaleniem (patrz „Jak pracować i kiedy testować”).
   2. **Otwórz zrzuty ekranu** i oceń wygląd i klimat względem `docs/STRACH.md` i `docs/WIZJA.md`. Najwyżej 2 rundy poprawek na część.
   3. Niezależny przegląd kodu przez subagenta: błędy, wydajność na telefonie, zgodność z dokumentacją, iOS Safari. Popraw, co znalazł.
   4. Scal do `main` (`git merge --no-ff`), push, tag `v0.X` (też push). Sprawdź, czy wdrożenie przeszło: `gh run watch`, a bez `gh` publiczne API GitHuba (`curl -s "https://api.github.com/repos/szymon-lgtm62/noc-otwarcia/actions/runs?per_page=1"`) i adres strony.
3. **Nie pytaj Szymona o nic.** Decyzje zapisuj w `docs/DECYZJE.md` (data, decyzja, dlaczego, jak cofnąć). Sprawy wymagające jego decyzji wpisz do sekcji „Do decyzji Szymona” w `docs/STATUS.md` i wybierz rozsądną opcję domyślną.
4. Na końcu etapu zaktualizuj `docs/STATUS.md` (co działa, jak przetestować na telefonie, znane problemy, co dalej). To przekazanie dla następnej sesji. Zaktualizuj też `CHANGELOG.md` i `docs/ROADMAP.md`.
5. Rób też rzeczy niewymienione w prompcie, jeśli są potrzebne do celu etapu (poprawki, refaktor, testy). Nie rób rzeczy z przyszłych etapów.
6. Nowe asercje w `scripts/check.js`: tylko na to, co może zaciąć grę, zgubić zapis albo pomylić kolejność scen (najwyżej ok. 5 na zadanie). Każdą odpowiedź gracza sprawdza `scripts/answers.js` (uruchomiony sam wypisuje wszystkie rozmowy z wyborami, do przeczytania na głos). Opcję, która jest czynnością, a nie zdaniem, oznacz `silent: true`. Gra z `?debug` w adresie wystawia `window.__game` (pozycja, teleport, symulacja wejścia, statystyki renderu).

## Styl współpracy

- Na początku sesji napisz w 2–3 punktach plan etapu i zacznij. W trybie autonomicznym nie pytaj o nic (patrz wyżej).
- Jeśli coś w dokumentach jest sprzeczne albo nie do zrobienia w budżecie wydajności, zaproponuj prostszą wersję.
- **Każdy etap, który dodaje albo zmienia scenę, aktualizuje listę momentów** (`src/content/moments.js`, potem `node scripts/momenty.js` odświeża `docs/MOMENTY.md`). Numery są stałe: nowy moment dostaje numer z literą (12a). Skoki dla nowych scen: `toHall` w `game.js`.
- Zmiany w fabule lub mechanikach najpierw wpisz do dokumentów (scenariusz ma pierwszeństwo; potem `FABULA.md`, `SCENY.md`, `GDD.md`), dopiero potem koduj.
- Wartości do strojenia (prędkości, czasy scen, kamery, lalki) trzymaj w jednym pliku `src/tuning.js`, żeby Szymon mógł je zmieniać sam.
