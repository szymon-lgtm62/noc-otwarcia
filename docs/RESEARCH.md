# Research: film, podobne gry, technologia, decyzje

Stan na 10.12.2026.

## 1. Film, który był inspiracją

**Hell House LLC** (2015, scenariusz i reżyseria Stephen Cognetti) to horror found footage. Ekipa dokumentalna bada wypadek w opuszczonym hotelu w miasteczku Abaddon, w którym urządzono „nawiedzony dom” dla zwiedzających. Pierwsza noc otwarcia skończyła się śmiercią 15 osób. Kontynuacje: **II: The Abaddon Hotel** (2018, grupa dziennikarzy wraca do hotelu), **III: Lake of Fire** (2019, immersyjny spektakl w hotelu), **Origins: The Carmichael Manor** (2023) i **Lineage** (2025, pierwsza część, która nie jest found footage).

### Co w nim straszy (wnioski dla gry)
- **Postacie-rekwizyty prawie się nie ruszają.** Strach bierze się z tego, że stoją gdzie indziej niż wcześniej, a nie z pościgów. *W grze: lalki stoją, a zmiany widać po fakcie i na kamerach.*
- **Długie, powolne przejścia** z kamerą przez korytarze, aż natrafiasz na postać wielkości człowieka i czekasz, czy drgnie. *W grze: tempo, mgła, latarka, cisza przed straszakiem.*
- **Coś w kącie kadru**, co zauważa się dopiero przy oglądaniu nagrania. *W grze: monitor kamer statycznych i przewijanie nagrań.*
- **Wielkie otwarcie** jako punkt kulminacyjny. *W grze: noc balu w sali balowej, która „trwa” do dziś.*
- **Kamera jako świadek.** *W grze: kamery statyczne i przewijanie nagrań pokazują to, czego nikt nie widział.*

### Granica inspiracji (ważne przy publikacji)
Bierzemy **gatunek i nastrój** (found footage, opuszczony hotel, nieruchome postacie-rekwizyty, tragiczna noc, ekipa z kamerą), bo to motywy wspólne dla wielu filmów i gier. **Nie bierzemy** nazw (Abaddon, Hell House), postaci, fabuły, scen ani wyglądu konkretnych klaunów z filmu. Nasz świat: Hotel X, pożar sali balowej w noc milenijną, lalki szmaciane w strojach karnawałowych, rok 2000, ekipa TV.pl. To pozwala wrzucić grę na itch.io bez problemów.

## 2. Podobne gry (co od nich brać)

| Gra | Mechanika | Co bierzemy |
|---|---|---|
| **Outlast** (2013) | dziennikarz z kamerą, noktowizja zżera baterie | noktowizja na kamerach (bez baterii: nowy kierunek nie ma ekwipunku) |
| **Fatal Frame / Project Zero** | aparat jako broń przeciw duchom, które istnieją tylko w obiektywie | kamera jako obrona, rzeczy widoczne tylko w obiektywie |
| **Content Warning** (2024) | ekipa nagrywa straszne rzeczy, żeby zebrać wyświetlenia; ograniczona bateria i tlen | motyw ekipy telewizyjnej, nagranie jako dowód |
| **Five Nights at Freddy's** | monitoring, animatroniki ruszają się, gdy nie patrzysz na kamerę | kamery statyczne, monitor, „ruch poza wzrokiem” |
| **Gry z zasadą „nie ruszaj się, gdy patrzysz”** (SCP i podobne) | potwór porusza się tylko poza polem widzenia | zmiany lalek tylko poza wzrokiem (gracza i kamer) |
| **Phasmophobia** | ekipa bada nawiedzony budynek ze sprzętem | podział ról w ekipie, sprzęt jako narzędzie |
| **Horrory w stylu PS1** (np. gry Puppet Combo) | niska rozdzielczość, mgła, chropowata grafika | styl, który jest jednocześnie optymalizacją |

Horrory 3D w Three.js grywalne w przeglądarce na telefonie już istnieją na itch.io (np. *In the Walls of Eryx*, *Echoes of Silence*), więc pomysł jest technicznie realny.

### Zasady projektowania horroru (z artykułów o game designie)
- Napięcie musi być **budowane i rozładowywane**. Same jumpscare'y męczą, a samo budowanie usypia.
- Wiele niezależnych horrorów ma świetny początek i słabą drugą połowę. Dlatego druga połowa ma nowe zasady (kamery pokazują lalki w nowych miejscach, ekipa znika, gracz zostaje sam).
- Najlepsze napięcie daje informacja „coś jest blisko”, bez pokazania czego. U nas to dźwięki zza drzwi, zakłócenia obrazu kamer i krótkofalówka.

## 3. Technologia: decyzje i uzasadnienie

| Decyzja | Dlaczego | Odrzucone alternatywy |
|---|---|---|
| **Three.js** | standard 3D w przeglądarce, najwięcej przykładów, dobrze zna go Claude | PlayCanvas (dobry, ale własny edytor), Godot web (eksport na iOS Safari bywa problematyczny), Unity WebGL (ciężki, słabo na telefonach) |
| **Vite, czysty JS** | szybki build, prosty deploy, jeden folder `dist/` dla itch.io | React/R3F i TypeScript: więcej warstw, wolniejsza nauka dla nie-programisty |
| **Niska rozdzielczość renderu (styl PS1/VHS)** | na telefonach wąskim gardłem jest liczba pikseli i wywołań rysowania; niski render to wielka oszczędność i od razu klimat | pełna rozdzielczość + efekty |
| **Mapy tekstowe (ASCII) zamiast edytora 3D** | Szymon może sam edytować układ pięter, Claude łatwo je zmienia, a ściany scalamy w jedną geometrię | modelowanie w Blenderze (czasochłonne) |
| **Kolizje po siatce, bez silnika fizyki** | wystarczy do chodzenia po hotelu | Rapier/Cannon: niepotrzebny koszt |
| **Własne sterowanie dotykiem (Pointer Events)** | kilkadziesiąt linii, pełna kontrola nad wielodotykiem | nipplejs (dobra biblioteka; wróćmy do niej, jeśli własne sterowanie sprawi kłopoty) |
| **Ekipa w stałych punktach + skrypty** | zero złożonego AI i nawigacji 3D, a wciąż jest odpowiedzialność za ludzi | NPC chodzący za graczem (pathfinding, animacje, błędy) |
| **GitHub Pages** | darmowe, Szymon już tego używa, wdrożenie automatyczne | Netlify/Vercel (też dobre, ale niepotrzebne) |

### Wydajność na telefonie (zebrane wskazówki)
- Ogranicz `pixelRatio` (na telefonie maksymalnie 1–1,5, a przy niskim renderze 1).
- Wywołania rysowania: cel poniżej ~100 (dla słabych telefonów 100–200 to górna granica). Scalanie geometrii i `InstancedMesh` potrafią je zmniejszyć kilkukrotnie.
- Najwyżej 1–2 światła, bez cieni lub cienie tylko jako opcja, niskie tekstury, `dispose()` przy zmianie poziomu.

### Assety (CC0, darmowe także komercyjnie)
- **Quaternius** (quaternius.com): tysiące modeli low-poly, część z animacjami, CC0.
- **Kenney** (kenney.nl): m.in. *Retro Urban Kit* (miasto w stylu PS1), meble, dźwięki; CC0.
- **KayKit** (itch.io): meble i rekwizyty low-poly.
- Dźwięki: Kenney Audio, Freesound z filtrem CC0. Każdy plik wpisujemy do `ASSETS.md`.
- Lalki: **budujemy sami z brył**, bez gotowych modeli. Oryginalnie i bez ryzyka licencyjnego.

### Claude Code w chmurze (co jest ważne dla tego projektu)
- Działa w przeglądarce (claude.ai/code) i w aplikacji mobilnej, wymaga repo na GitHubie. Sesje trwają w tle i można je śledzić z telefonu.
- Domyślne środowisko ma dostęp do rejestru npm, Node 22 i Chrome z ustawionym `CHROME_PATH`, więc testy w przeglądarce działają bez dodatkowej instalacji.
- Pluginy do sesji w chmurze dodaje się na koncie claude.ai (claude.ai/customize/plugins).

## 4. Scenariusz czy improwizacja?

**Rekomendacja: lekki scenariusz + iteracje.**
- Piszemy **szkielet** (`FABULA.md`): tło, postacie, tajemnicę, plan zdarzeń, zakończenia i pulę straszaków. Horror potrzebuje zaplanowanego rytmu napięcia i zakończeń, które mają sens, a tego nie da się dokleić na końcu.
- **Nie piszemy** pełnego scenariusza z dialogami z góry: plan i tak się zmieni po pierwszych testach (co jest straszne, co nudne).
- Dialogi i szczegóły powstają przy etapach, w których są potrzebne. Straszaki przestawiamy jak klocki po testach.
- Pomysły rozwijamy w czacie albo w Claude Code (prompt „Burza mózgów” w `PROMPTY.md`). Decyzje zawsze lądują w dokumentach.

## 5. Źródła
- Wikipedia: Hell House LLC — https://en.wikipedia.org/wiki/Hell_House_LLC
- RogerEbert.com: „A True Sense of the Eerie, or Why I Love the Hell House Films” — https://www.rogerebert.com/features/a-true-sense-of-the-eerie-or-why-i-love-the-hell-house-films
- JustWatch: All Hell House LLC Movies in Order — https://www.justwatch.com/us/guide/hell-house-llc-movies-in-order
- GamesRadar: zapowiedź Hell House LLC: Lineage — https://www.gamesradar.com/entertainment/horror-movies/upcoming-horror-sequel-part-of-shudders-hell-house-llc-series-gets-chilling-teaser-linking-all-five-movies-in-the-found-footage-franchise-together
- Fangoria: Lineage — https://www.fangoria.com/interviews/hell-house-llc
- Steam: Content Warning — https://store.steampowered.com/app/2881650
- Green Man Gaming: kamery w horrorach (Fatal Frame, Outlast) — https://www.greenmangaming.com/blog/blair-witch-and-cameras-in-horror-games/
- Game Developer: The Balancing Act of Tension in Horror Game Design — https://www.gamedeveloper.com/design/the-balancing-act-of-tension-in-horror-game-design
- Game Developer: The Back Half Problems of Horror Design — https://www.gamedeveloper.com/design/the-back-half-problems-of-horror-design
- Game Developer: Scary games (Aliens motion tracker, przepływ informacji) — https://www.gamedeveloper.com/design/scary-games-why-fear-should-be-easy-in-games-but-it-isn-t-
- PlayCanvas: Optimization guidelines (100–200 draw calls na słabych telefonach) — https://developer.playcanvas.com/user-manual/optimization/guidelines/
- Three.js forum: wydajność na telefonach — https://discourse.threejs.org/t/how-to-improve-performance-on-my-site/52039
- PlayShader One (styl PS1 w Three.js) — https://github.com/BucketOSoftware/playshader-one
- Quaternius CC0 — https://quaternius.com ; Kenney Retro Urban Kit — https://opengameart.org/content/retro-urban-kit
- itch.io: przykłady horrorów w Three.js — https://dfxstudio.itch.io/in-the-walls-of-eryx , https://wilderdev.itch.io/enofs
- itch.io: HTML5 i opcja Mobile friendly — https://itch.io/docs/creators/html5 , https://itch.io/updates/better-support-for-mobile-html-games-more
- Vite: wdrożenie na GitHub Pages — https://vite.dev/guide/static-deploy
- Claude Code w chmurze — https://code.claude.com/docs/en/claude-code-on-the-web ; środowiska — https://code.claude.com/docs/en/cloud-environments ; pluginy — https://code.claude.com/docs/en/plugins/install
