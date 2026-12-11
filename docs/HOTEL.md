# Hotel X: plan budynku

Źródło: `docs/SCENARIUSZ-ROBOCZY.md` rozdz. 2a, 4a, 4b, 4c, 4d, 5. Oznaczenia: **[ustalone]** · **[propozycja]** · **[otwarte]**.
**[ustalone] Układ pokoi i pięter jest wciąż do edycji.** Ten plan to propozycja, która spełnia wszystkie ustalenia scenariusza. Zmiany: najpierw tu i na rzutach, potem w mapach gry.

## Rzuty

| Plik | Co pokazuje |
|---|---|
| [`hotel-projekt/1-parter.png`](hotel-projekt/1-parter.png) | parter, teren z płotem i trzema wejściami (A/B/C), kamery K1 i K2, sala balowa z lalkami |
| [`hotel-projekt/2-piwnica-pietra-strych.png`](hotel-projekt/2-piwnica-pietra-strych.png) | piwnica z bunkrem, piętro 1, piętro 2, strych; kamery K3 i K4; ślad krwi |
| [`hotel-projekt/3-przekroj.png`](hotel-projekt/3-przekroj.png) | przekrój zachód → wschód: klatka schodowa, winda, sala balowa, bunkier, trasa gracza z numerami scen |

Rysunki generuje skrypt `docs/hotel-projekt/rysuj.mjs` (`node docs/hotel-projekt/rysuj.mjs`). Wszystkie piętra mają te same współrzędne: 1 kratka = 1 m, północ u góry, punkt (0,0) to północno-zachodni róg skrzydła. Numery w niebieskich kółkach to sceny z `SCENY.md`.

![Parter](hotel-projekt/1-parter.png)
![Piwnica, piętra i strych](hotel-projekt/2-piwnica-pietra-strych.png)
![Przekrój](hotel-projekt/3-przekroj.png)

## 1. Bryła [propozycja]

Hotel ma trzy części, co tłumaczy, czemu klatka schodowa idzie „strych → piętro 1 → parter → piwnica” bez piętra 2:
- **Skrzydło zachodnie** (20 × 32 m): starsza, niższa część. Piwnica, parter, piętro 1, **strych** pod dwuspadowym dachem. Tu stoi **pionowa klatka schodowa**.
- **Korpus** (20 × 28 m): część z lat 90. Parter, piętro 1, **piętro 2**, płaski dach. W środku **hol** otwarty do samego dachu, z galeriami na piętrach 1 i 2, schodami głównymi i windą.
- **Sala balowa** (18 × 24 m, wschód): dobudówka na wysokość dwóch kondygnacji.
- Wokół: płot z bramą na łańcuchu, podwórze z tyłu, ulica od południa.

## 2. Zasady układu [ustalone]

- **Hol z windą i schodami głównymi to centrum.** Każdy tędy przechodzi wiele razy. Z galerii widać hol z każdego piętra.
- **Prosta, pionowa klatka schodowa: strych → piętro 1 → parter → piwnica.** Biegi idą jeden nad drugim, tak że z samej góry można spaść na sam dół. Klatka przylega do holu: na parterze i piętrze 1 wchodzi się do niej szerokim przejściem z holu i galerii, więc kamera K1 w holu widzi wejście na klatkę.
- **Pokój z setupem (baza) za recepcją**, przy wejściu [ustalone wstępnie].
- Pętle zamiast ślepych zaułków, 6–8 zapamiętywalnych pomieszczeń na piętro, winda jako scena (staje między piętrami), miejsce na przyszłe wątki.
- Kolory pięter: parter bordo i złoto, piętro 1 zieleń, piętro 2 fiolet i ciemne drewno (`SWIAT.md`).

## 3. Kondygnacje

### Parter (czerwień i złoto)
| Pomieszczenie | Co tam jest | Sceny |
|---|---|---|
| Wiatrołap + **wejście główne** | drzwi otwarte przy wejściu (1), zamknięte w scenie 10 | 1, 10 |
| **Okno obok wejścia** | zwykłe okno; w scenie 11 zabite (osmalonymi [propozycja]) deskami | 11 |
| **Hol** | złoto, żyrandol, kolumny malowane na złoto, plusz, otwarty do piętra 2; schody główne i winda przy północnej ścianie; przejście na klatkę od zachodu | 1, 2, 20 |
| Recepcja | lada z mosiężnym dzwonkiem przy wschodniej ścianie holu | 2 |
| **Baza** (pokój za recepcją) | stare komputery i monitory z firmy, monitor 4 kamer | 3–5, 13, 17, 20, 27 |
| Foyer sali balowej | taśma policyjna, drzwi sali, gazeta | 7–9 |
| Szatnia | kurtki dzieci na wieszakach [propozycja] | (klimat) |
| **Sala balowa** | patrz niżej | 14–16 |
| Klatka schodowa | pion: ↓ piwnica, ↑ piętro 1, strych | 6, 23–26 |
| Bar, jadalnia (okna z kratami), kuchnia, zaplecze z drzwiami dostaw | szukanie wyjścia | 12 |

### Sala balowa [ustalone]
Zatrzymana w trakcie balu karnawałowego:
- **parkiet**, na którym lalki w strojach stoją w pozach jak w tańcu i zabawie;
- **długi stół**, przy którym lalki siedzą przy talerzach i daniach;
- **scena** (podwyższenie jak w starych salach z czasów PRL-u), **małe schodki z boku**, **kurtyna**, **za kurtyną drzwi ewakuacyjne**;
- na scenie z przodu **chłopiec-lalka z balonem**;
- czerń i sadza, taśmy policyjne; drzwi z foyer zamknięte do sceny 13;
- [propozycja] galeria nad salą na wysokości piętra 1 (od strony foyer), żyrandol, o który ociera się sznurek balonu.

### Piętro 1 (zieleń)
- Skrzydło: korytarz od klatki na zachód, **pokoje dzieci z wycieczki** 101–105 (łóżka, plecaki, puste pokrowce po kostiumach), **pokój wychowawczyni** 106, na końcu korytarza okno z drabiną pożarową [propozycja].
- Korpus: galeria wokół holu, schody główne, winda, **galeria nad salą balową**, pokoje 107–108.

### Piętro 2 (fiolet i ciemne drewno, tylko korpus)
- Galeria wokół holu, apartamenty 201–203. **Ślady okultystów** w apartamencie 203 (scena 21).
- Wejście tylko schodami głównymi i windą. Strych skrzydła leży na tej samej wysokości, ale nie ma do niego przejścia [propozycja].

### Strych (tylko nad skrzydłem)
- Wejście jedynie klatką schodową; szczyt klatki z barierką (miejsce upadku, scena 24).
- Deski, belki, skrzynie z ozdobami balowymi [propozycja], meble pod prześcieradłami, okienko dachowe.

### Piwnica (otwarta od początku)
- Klatka schodowa → **składzik** (krzesła, graty) z **szafą** pod zachodnią ścianą; **kotłownia**; pralnia pod holem.
- Za szafą **tunel** do **bunkra z lat 80.** pod ogrodem (poza obrysem budynku).
- Klimat: `SWIAT.md` rozdz. 8.

## 4. Kamery (4 sztuki) [ustalone: miejsca; obraz: otwarte]

| Kamera | Gdzie stoi | Na co patrzy | Kto rozstawia (rola) | Ważne momenty |
|---|---|---|---|---|
| **K1 hol** | południowo-wschodni róg holu, przy recepcji | schody główne, winda, galerie i **wejście na klatkę schodową** | {BAZA} | 10 (grupa przy drzwiach), 20 (lalka w holu), 27 (coś wciąga rannego w dół klatki) |
| **K2 sala balowa** | foyer, róg przy szatni | **zamknięte drzwi sali** z taśmą (od zewnątrz, bo sala jest zamknięta) | {PIWNICA} | 7 (klamka rusza się od środka), 13 (drzwi otwarte) |
| **K3 korytarz piętra 1** | zachodni koniec korytarza pokoi dzieci | **wzdłuż korytarza na klatkę schodową** | {PIĘTRO} | 4 („sprawdź, czy mnie widać”), 5 (drzwi się uchylają), 27 (popchnięcie, ranny, ręka ciągnie go w dół) |
| **K4 piwnica** | **róg składziku** | wyjście z klatki, składzik i szafę w głębi | {PIWNICA} | 6 (śnieży, poprawiamy kabel), 27 (ściąganie w głąb, twarz lalki, kamera gaśnie), 28 (obrócona na lalkę) |

- Zakres kamer w przyszłości: 3–5 [ustalone]. Rozstawienie wynika z kierunków ze scenariusza: K1 widzi wejście na klatkę, K3 patrzy wzdłuż korytarza na klatkę, K4 stoi w rogu piwnicy, K2 przy drzwiach sali.
- [propozycja] Obraz: K1 w kolorze (księżyc, latarki ekipy), K2–K4 w noktowizji. [otwarte]

## 5. Jak to przełożymy na mapy gry [propozycja]

- Każda kondygnacja to osobna mapa tekstowa w `src/levels/` (`cellar.txt`, `ground.txt`, `floor1.txt`, `floor2.txt`, `attic.txt`) o **tych samych współrzędnych**, więc klatka schodowa i hol są w każdej mapie w tym samym miejscu.
- Obecna mapa `ground.txt` (stan v0.4) ma inny układ i zostanie przerysowana według tego planu (`PLAN-PRZEBUDOWY.md`).
- Wymiary w metrach z rzutów można przepisać wprost: 1 znak mapy = 1 m.
