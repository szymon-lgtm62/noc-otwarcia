# Decyzje (dziennik)

Każda decyzja podjęta w trybie autonomicznym: data, co, dlaczego, jak cofnąć. Najnowsze na górze.

## 10.12.2026 (v0.2)

**Wszystkie dźwięki z syntezy Web Audio, bez plików.**
Dlaczego: zero kwestii licencyjnych, zero pobierania (gra dalej waży ok. 160 kB), a dźwięki da się stroić liczbami. Nie pobierałem plików CC0 w tej sesji. Gdy będą lepsze nagrania, podmieniamy pojedyncze funkcje w `src/audio.js` (każdy dźwięk to osobna funkcja) i wpisujemy pliki do `docs/ASSETS.md`.
Jak cofnąć: nie dotyczy.

**Muzyka z sali balowej to nasz własny walc (8 taktów, a-moll), przepuszczony przez „gramofon” (wąskie pasmo, trzaski, falowanie tonu).** Pozytywka w menu to osobna, krótka melodia, lekko rozstrojona.

**Baterie: podniesiona bateria jest zapasowa i wkłada się sama, gdy obecna się wyczerpie.**
Dlaczego: zero dodatkowych przycisków na telefonie. Jeśli kamera już zgasła, nowa bateria od razu ją ożywia.
Jak cofnąć: `addBattery` w `src/camera-rec.js`.

**Zużycie baterii się sumuje: REC = 1×, NV = 3×, oba naraz = 4×.** Pełna bateria = 300 s nagrywania. Strojenie: `camera` w `src/tuning.js`.

**Noktowizja rozjaśnia świat (światło otoczenia ×6) i barwi obraz na zielono w shaderze.**
Dlaczego: noktowizja ma pokazywać to, czego nie widać latarką (GDD 6.1). Strojenie: `nvAmbient`.

**Efekt VHS to jeden shader na obrazie niskiej rozdzielczości; nakładki CSS usunięte.**
Dlaczego: tańsze niż warstwy CSS w pełnej rozdzielczości, a efekt może zależeć od baterii i „zakłóceń” (API `camcorder.disturbance` dla klaunów w v0.3). Render do bufora sRGB, żeby ciemne partie nie miały pasów.

**Kalibracja jasności = krzywa gamma w shaderze (0,6–1,8), zapis w localStorage.** Gra działa też bez zapisu.

**Drzwi wejściowe (`W`) są zawsze nieprzekraczalne.** Na starcie otwarte (widać noc i latarnię), ale wyjść się nie da: jeśli gracz cofa się do drzwi, scena odpala się wcześniej i drzwi trzaskają mu przed nosem.

**Scena wejścia (s od trzaśnięcia): 0 huk, wstrząs, mruganie latarki, wibracja · 2,5 walc zza drzwi sali balowej (15 s) · 19 drapanie za ścianą po lewej, przesuwa się do przodu (6 s) · 26 cisza totalna, nawet wiatr (5 s) · potem budynek powoli wraca.** Wiatr i morze po trzaśnięciu są stłumione (jesteśmy w środku). Czasy w `entrance` w `src/tuning.js`.

**Dywan (`~`) w korytarzu służbowym i biurze.** Potrzebny do kroków „dywan”. Ściany dywanu pożyczają styl parkietu (atlas ścian był pełny).

## 10.12.2026 (v0.1)

**Parter większy niż w prompcie: 44×24 zamiast ok. 40×20.**
Dlaczego: w 40×20 nie mieściły się wszystkie wymagane pomieszczenia (wiatrołap, hol, bar, jadalnia, kuchnia, zaplecze, schody, winda, sala balowa) razem z pętlami i ślepymi zaułkami.
Jak cofnąć: wyciąć kolumny/wiersze w `src/levels/ground.txt` (np. wschodnie skrzydło x 33–43).

**Sala balowa jest za drzwiami na północ od holu, ale w v0.1 jest pełną ścianą (`#`).**
Dlaczego: w SWIAT.md to osobna dobudówka na 2 piętra, budujemy ją w v0.6.
Jak cofnąć: nie dotyczy, w v0.6 sala trafi do osobnej mapy.

**Tekstury tylko generowane w kodzie (canvas), w dwóch atlasach 512×512.**
Dlaczego: zero plików do pobrania, zero kwestii licencyjnych, a cały poziom rysuje się w 4–6 wywołaniach rysowania. Ściany: komórki 64×168 px (1 m × 3 m), podłogi i rekwizyty: 64×64 px.
Jak cofnąć: podmienić funkcje rysujące w `src/textures.js` na wczytywanie obrazków.

**Styl ścian wynika z podłogi pomieszczenia.**
Dlaczego: Szymon edytuje tylko jeden znak podłogi, a ściany same dopasowują tapetę, boazerię, kafle albo lamperię. Prostsza mapa.
Jak cofnąć: dodać osobne znaki ścian w `src/level.js` (`WALLS`, wybór komórki).

**Szum VHS i winieta w CSS (tymczasowo, do v0.2).**
Dlaczego: najprostsze na start. Po przeglądzie kodu: warstwy CSS mają koszt (kompozycja w pełnej rozdzielczości ekranu), więc usunąłem tryb mieszania i animację tła (teraz tylko przesunięcie). W v0.2 zastąpi je jeden shader na obrazie niskiej rozdzielczości.
Jak cofnąć: `#vhs` i `#vignette` w `index.html`.

**Bieg na telefonie: palec dalej niż 1,3 × promień joysticka (obręcz robi się pomarańczowa).**
Dlaczego: „mocne wychylenie = bieg” z GDD. Próg wyżej niż krawędź joysticka, żeby przypadkiem nie biegać w horrorze.
Jak cofnąć / stroić: `joyRunAt` w `src/tuning.js`.

**Krzesła, stoły, kolumny i stołki jako InstancedMesh, reszta scalona z podłogą.**
Dlaczego: budżet wywołań rysowania (cel < 100, mamy 4–6).
Jak cofnąć: nie ma potrzeby.

**Ciemność: latarka 22, światło otoczenia 1,9 (niebieskie), mgła 0,1.**
Dlaczego: po pierwszych zrzutach było za ciemno („ciemno, ale czytelnie” w STRACH.md). Szymon może stroić w `src/tuning.js`, a w trybie debug jest przełącznik „Jasno”.
Jak cofnąć: wartości `flashlight`, `ambient`, `fog` w `src/tuning.js`.

**Drzwi sali balowej z pionowymi szybami zamiast okrągłych okienek.**
Dlaczego: dwa okrągłe okienka nad łańcuchem układały się w komiczną twarz z wąsem.
Jak cofnąć: `ballroom` w `src/textures.js`.

**Nieznane znaki na mapie stają się ścianą + błąd w konsoli.**
Dlaczego: literówka albo spacja w mapie nie może zrobić dziury w ścianie hotelu; `npm run check` od razu ją wyłapie (błąd konsoli).
Jak cofnąć: `parseMap` w `src/level.js`.

**Atlas ścian jest pełny (24 z 24 komórek).**
Nowy styl podłogi = 4 nowe komórki ścian, więc trzeba będzie powiększyć komórki albo dodać drugi atlas. Zapisane, żeby nie zaskoczyło.

**Tryb autonomiczny: scalanie bez PR, prosto do `main` z tagiem `v0.X`.**
Dlaczego: polecenie Szymona (KROK A). Opisane w `CLAUDE.md`.
Jak cofnąć: wrócić do PR-ów (sekcja „Tryb autonomiczny” w `CLAUDE.md`).
