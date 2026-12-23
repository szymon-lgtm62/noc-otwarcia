# Plan przebudowy: z wersji v0.4 do nowego kierunku

Stan na 11.12.2026; etap v0.8 zaktualizowany 22.12.2026 (hotel w wariancie C). Kod: wersja v0.4 (ok. 4 500 linii, 19 modułów, 59 asercji w `npm run check`). Kierunek: `SCENARIUSZ-ROBOCZY.md`, sceny: `SCENY.md`, budynek: `HOTEL.md`.
Zasada kolejności: **najpierw fundament (systemy), potem treść.** Po każdym etapie gra działa na telefonie i jest wdrożona (`CLAUDE.md`).

## 1. Co zostaje (dobry fundament)

| Moduł | Co robi | Co z nim |
|---|---|---|
| `render.js` | render w niskiej rozdzielczości + shader VHS (szum, linie, noktowizja, jasność, winieta) | **zostaje.** Shader posłuży też obrazowi kamer na monitorze (noktowizja K2–K4). Widok gracza: słabsze ustawienia (`DO-DECYZJI.md` nr 26). |
| `input.js` | dwa kciuki, WASD + mysz, wielodotyk | **zostaje.** Dochodzą przyciski: „ręka”, radio, wybory, monitor. |
| `player.js` | ruch po siatce, ślizganie po ścianach, latarka | **zostaje.** Dochodzi wysokość podłogi (schody, piętra). Latarka bez wyłącznika. |
| `level.js`, `legend.js`, `textures.js`, `props.js` | mapy tekstowe → scalona geometria, tekstury z kodu, meble z brył | **zostają.** Nowa legenda (złoto, zasłony, sadza, taśmy, klatka, winda), drugi atlas (pierwszy jest pełny), kilka map pięter. |
| `audio.js` | cała synteza dźwięku, dźwięk przestrzenny, pogłos, cisza, szum radia, nagrania głosów | **zostaje.** Przydadzą się: trzask, skrzypienie, drapanie, dzwonek, muzyczka, cisza. Do dopisania: śmiech, płacz, rury, kapanie. Warto podzielić na pliki. |
| `radio.js` | kolejka wiadomości, trzaski, napisy, nagrania głosów z `index.json`, kwestie per postać | **zostaje i rośnie** w krótkofalówkę z sięganiem i odpowiedziami. |
| `save.js` | 3 kasety, ustawienia, wersja zapisu | **zostaje.** Nowa wersja zapisu (stare kasety się wyzerują: to w porządku przy zmianie kierunku). |
| `ui.js` | menu magnetowidu, kalibracja jasności, ustawienia, pauza, napisy | **zostaje.** Dochodzą: wybory, zadanie, strzałka, gazeta w zbliżeniu. |
| `debug.js` | panel debug, `window.__game`, teleport, FPS, draw calls | **zostaje.** Dochodzi: skok do sceny, ustawianie flag, wybór piętra. |
| `scripts/check.js` | build, Chromium, zrzuty, asercje | **szkielet zostaje.** Asercje klaunów, baterii i ujęć odpadają; nowe dla każdego systemu. |
| `content/pl.js`, `tuning.js` | teksty, liczby do strojenia | **zostają**, treść do wymiany. |

## 2. Co usunąć albo wyłączyć

| Co | Gdzie | Dlaczego |
|---|---|---|
| **Kamera w ręku** ✓ (usunięta w v0.9): podnoszenie, REC, noktowizja gracza, wizjer, bateria | `camera-rec.js`, przyciski 🎥 REC NV w `index.html`, część `main.js` | kamery są tylko statyczne [ustalone] |
| **Baterie do zbierania** (`+` na mapie) | `level.js`, `main.js`, `camera-rec.js` | brak ekwipunku [ustalone] |
| **Lista ujęć i notes** ✓ | `shots.js`, przycisk 📓 | zastępują je zadania i prowadzenie gracza; do v0.13 Akt I to „podejdź i popatrz” (`sights.js`) |
| **Klauny**: ruch, polowanie, atak, „KONIEC TAŚMY” po ataku | `clowns.js` (355 linii), `main.js` (attack, dying) | lalki na razie stoją; śmierć: `DO-DECYZJI.md` nr 4 |
| Modele klaunów → **lalki** | `clowns.js` (budowa brył), `textures.js` (atlas klaunów) | zostaje sposób (instancje + atlas strojów), zmienia się wygląd: lalka szmaciana, 20 strojów |
| Straszaki starej fabuły (dzwonek, manekin w holu, 23 → 24, 23:40, apartament 214) | `events.js`, `pl.js` | nowa fabuła; sam mechanizm stref, cooldownu i odwróceń zostaje |
| **Trzaśnięcie drzwi przy wejściu** | `events.js` (scena wejścia) | wrócił w v0.13: drzwi zatrzaskują się na dobre zaraz po wejściu (`AKT-1.md`) |
| Mapa `ground.txt` ✓ i plakat „starej” historii (usunięty w v0.8) | `src/levels/`, `textures.js` | nowy układ z `HOTEL.md` |
| Zegar nocy 10× i koniec o 23:59 | `clock.js` (od v0.9), `events.js` | czas płynie scenami, nie zegarem |

Logika „widziany / niewidziany” z `clowns.js` (stożek widzenia + promienie) **nie znika**: przeniesiemy ją do lalek (obrót głowy, nowe miejsce, gdy nikt nie patrzy; `DO-DECYZJI.md` nr 11).

## 3. Nowe systemy

1. **Wspólny zegar gry i kolejka opóźnionych akcji** zamiast 9 miejsc z `setTimeout` (błąd znaleziony w `RAPORT.md`). Bez tego sceny z pauzą i zapisem będą się sypać.
2. **System scenek i dialogów z wyborami.** Sceny jako dane (`src/content/scenes.js`, pola jak w `SCENY.md`): wyzwalacz, kwestie, wybory, flagi, następna scena. Rozmowa w trakcie chodzenia, krótkie przejęcie wzroku przy ważnych momentach, autozapis na początku sceny.
3. **Interakcja „ręka”**: przycisk pojawia się przy obiekcie (drzwi, komputer, gazeta, kabel, okno).
4. **Krótkofalówka 2.0**: sygnał i miganie przycisku, sięgnięcie, posłuchaj / odpowiedz (wybór kwestii), nieodebrane wiadomości.
5. **Cele i prowadzenie gracza**: zadanie na ekranie, strzałka na krawędzi ekranu (także przez piętra: „w górę / w dół”), dźwięk z kierunku celu, zapalanie kinkietów, podpowiedź po ok. 2 min.
6. **Wiele pięter**: osobne mapy (piwnica, parter, piętro 1, piętro 2, strych) o tych samych współrzędnych, ułożone jedna nad drugą w jednej scenie; schody jako pochylnia (wysokość podłogi z mapy; reguła 0,6 m w `ETAP-HOTEL.md`), winda jako przejście ze scenką (dopiero scena 22); rysujemy piętro gracza i te, które naprawdę widać (budżet draw calls); hol i sala balowa otwarte w pionie.
7. **Setup i monitor 4 kamer**: kamery jako punkty na mapie; render każdej do tekstury ok. 160 × 120 raz na sekundę (po kolei, 1 kamera na klatkę); ekran monitora 2 × 2 i powiększenie; noktowizja; **przewijanie**: [propozycja] ważne zdarzenia na kamerach to „klipy” (zapis położeń lalek, drzwi, postaci w czasie), które monitor odtwarza wstecz i w przód, renderując scenę z tej kamery. Taniej i pewniej niż zapamiętywanie obrazów.
8. **Postacie ekipy**: proste modele z daleka (sylwetka, latarka), chodzenie do punktu i za graczem po siatce, role ({BAZA}, {PIWNICA}, {PIĘTRO}), kwestie per postać (jest w `radio.js`), znikanie i rzeczy po zniknięciu.
9. **Lalki jako modele**: lalka szmaciana z brył (instancje), 20 strojów w atlasie, pozy (taniec, przy stole, stojąca, z balonem), obrót głowy poza wzrokiem; balon (fizyka „unoszenia” jako prosta animacja).
10. **Zbliżenia 2D**: gazeta na pierwszym planie (obrazek rysowany w canvasie, tło z boku), teczki na komputerze, ekran programu do kamer.
11. **Prolog jako osobne sceny**: biuro (mała scena z detalami), komputer z teczkami (interfejs 2D), ulica (osobna mapa z mgłą).

## 4. Nowa roadmapa: od teraz do grywalnej pierwszej połowy

Pierwsza połowa = prolog + akt I + akt II, sceny P1–16 z `SCENY.md` (ok. 30 min). Każdy etap: gałąź `etap-v0.X`, `npm run check`, zrzuty ocenione względem `STRACH.md`, przegląd kodu przez subagenta, scalenie, tag, wdrożenie (`CLAUDE.md`).

### Fundament

#### v0.5–v0.6 · Sprzątanie i rdzeń scen
> Podzielone na dwa etapy: **A1 „Porządki”** (tag v0.5, `ETAP-PORZADKI.md`) i **A2 „Silnik scenek”** (v0.6, `ETAP-SCENY.md`); dalsze etapy przesunęły się o jeden numer. Różnice: ręczna kamera tymczasowo zostaje (bez baterii), stare kasety są migrowane (`DECYZJE.md`, 11.12.2026).

- Usunąć kamerę w ręku, baterie, notes z ujęciami, ruch klaunów i atak (sekcja 2). Latarka zawsze świeci.
- Wspólny zegar gry z kolejką akcji (koniec z `setTimeout` w logice).
- System scenek z wyborami jako dane + flagi + autozapis na początku sceny. Interakcja „ręka”.
- Zapis per moduł (każdy moduł sam zapisuje swój stan), nowa wersja zapisu.
- Demo na obecnym parterze: 2 scenki testowe (jedna z wyborem w trakcie chodzenia, jedna z interakcją).
- **Gotowe, gdy:** na telefonie da się przejść demo, wybrać opcję dwoma kciukami, a wybór zmienia następną scenę; po wczytaniu kasety flaga i scena są takie same; w kodzie nie ma `setTimeout` w logice gry; check: asercje scen, wyborów, flag, zapisu; konsola bez błędów.

#### v0.7 · Krótkofalówka, zadania, prowadzenie, ekipa
- Krótkofalówka 2.0 (sygnał, sięgnij, posłuchaj/odpowiedz).
- Zadanie na ekranie, strzałka, dźwięk z kierunku celu, podpowiedź po 2 min.
- Ekipa: 3 proste modele z daleka, chodzenie do punktu i za graczem, role; skład 1–2–3 na stałe (wybór ekipy dopiero w prologu).
- **Gotowe, gdy:** w teście na obecnym parterze gracz dostaje zadanie, strzałka prowadzi go do celu z każdego miejsca, ekipa dochodzi do wskazanych punktów, wiadomość przez radio da się odsłuchać i odpowiedzieć wyborem; check: strzałka wskazuje cel, NPC dochodzi do punktu, odpowiedź radiowa ustawia flagę.

#### v0.8 ✓ · Nowy hotel (wariant C): piętra, schody, wielkie wrota (tag `v0.8`, 22.12.2026)
> Szczegółowy plan: **`ETAP-HOTEL.md`**. Układ: `HOTEL.md`, źródło: `hotel-projekt-C/PLAN-HOTELU-C.md`. [ustalone] są wrota sali na wprost wejścia, reszta układu to [propozycja] (`DO-DECYZJI.md` nr 32–35).

- **Cz. 1, dokumenty** ✓ (22.12.2026).
- **Cz. 2, szara bryła** ✓ (22.12.2026)**:** mapy `cellar.txt`, `ground.txt` (nowy), `floor1.txt`, `floor2.txt`, `attic.txt` z `hotel-projekt-C/mapy/`; nowa legenda w `MAPY.md`; wysokość podłogi, schody główne i pionowa klatka; hol na 3 kondygnacje, sala na 2; wrota szerokie na 5 m otwierane flagą; zapis z piętrem; ekipa chodzi po schodach; strzałka „w górę / w dół”. Winda stoi (jazda w scenie 22).
- **Cz. 3, wygląd Hotelu X** ✓ (22.12.2026)**:** złoto, okrągłe złote klamki, żyrandole, ciężkie bordowe zasłony, sadza, taśmy policyjne, kolory pięter (drugi atlas); porównanie z `hotel-projekt-C/widoki/`.
- Rysowanie tylko pięter, które naprawdę widać.
- **Gotowe, gdy:** da się przejść z piwnicy na strych klatką i z parteru na piętro 2 schodami głównymi; każde pomieszczenie z `HOTEL.md` osiągalne; zrzuty z miejsc `widoki/01`–`05` i `08`–`10`; poniżej 100 draw calls wszędzie (podać najgorsze miejsce); check: osiągalność, brak przenikania przez ściany i podłogi.

#### v0.9 · Setup i monitor 4 kamer
> Szczegółowy plan: **`ETAP-MONITOR.md`**. Cz. 1 ✓ (22.12.2026): plan i usunięcie kamery z ręki. Cz. 2 ✓: monitor, przewijanie i scenki. Cz. 3 ✓: przegląd, scalenie.

- Kamery K1–K4 w miejscach z `HOTEL.md`; render 1 kl./s do małych tekstur; ekran monitora w bazie (2 × 2, powiększenie), noktowizja.
- Przewijanie klipów (◀ / ▶), kamera gasnąca, kamera śnieżąca.
- Scenka testowa: zdarzenie nagrane na K2, obejrzane po przewinięciu.
- **Gotowe, gdy:** na telefonie monitor jest czytelny w poziomie, przewijanie działa przyciskami; FPS w bazie z monitorem nie spada poniżej celu (podać liczby); check: klatka z kamery zmienia się raz na sekundę, przewinięcie pokazuje stan sprzed zdarzenia.

#### v0.10 · Lalki
- Model lalki szmacianej z brył, 20 strojów z puli (`SWIAT.md`), nadpalenia i brud w teksturach; pozy: taniec, przy stole, stojąca, chłopiec z balonem; balon jako osobny obiekt.
- Sala balowa zatrzymana w trakcie balu (parkiet, długi stół, scena, kurtyna, drzwi ewakuacyjne).
- Obrót głowy i zmiana miejsca tylko poza wzrokiem gracza i kamer (logika z `clowns.js`), bez pościgów.
- **Gotowe, gdy:** zrzuty sali balowej ocenione względem `STRACH.md` (lalki niepokoją, nie śmieszą; poprawione co najmniej raz); lalka nigdy nie zmienia się w kadrze; draw calls w sali poniżej 100.

### Treść

#### v0.11 · Prolog: biuro (P1–P3)
> Od 23.12.2026 przed Aktem I (dalsze etapy o jeden numer później). Opis: **`PROLOG-BIURO.md`**, plan: **`ETAP-BIURO.md`**.

- **Cz. 1, miejsce i szef:** biuro jako osobne małe miejsce, gracz siedzi; P1 „Bomba” i P2 telefon od żony; nowa taśma zaczyna się w biurze, potem od razu hotel.
- **Cz. 2, ekipa ✓:** P3 teczki na komputerze, telefony, wybór trzech osób z pięciu, role w hotelu według składu, czarny ekran.
- **Gotowe, gdy:** całe biuro przechodzi się na telefonie w ok. 5 min; stare kasety wczytują się bez zmian; wygląd oceniony przez kogoś, kto nie zna projektu; check przechodzi oba wybory.

#### v0.12 · Prolog: ulica i płot (P5–P6) ✓
> Zrobione 23.12.2026. Opis: **`ulica/ULICA-I-PLOT.md`**, plan: **`ETAP-ULICA.md`**.
> Od 23.12.2026 zaraz po biurze (polecenie Szymona), akty I i II o jeden numer później.

- Czarny ekran jest już w grze (koniec biura). Ulica z ekipą w marszu, płot z wyborem A/B/C (skutki w scenach 11–12).
- **Gotowe, gdy:** cały prolog (P1 → wejście do hotelu) przechodzi się na telefonie bez pomocy; ekipa na ulicy zależy od wybranego składu; check przechodzi go skryptem dla 4 składów.

#### v0.13 · Akt I: Rozstawienie (sceny 1–9)
- Wejście (drzwi otwarte), odprawa z wyborem, setup, kamery po kolei, pierwszy niepokój, piwnica z kablem, dźwięki zza wrót sali, gazeta w zbliżeniu, strach naprawdę. Stany wrót według tabeli w `SCENY.md`.
- Kwestie ekipy 1–3 w `pl.js` i `GLOSY.md`.
- **Gotowe, gdy:** sceny 1–9 da się przejść na telefonie bez pomocy (prowadzenie działa), ok. 12–15 min; check przechodzi cały akt skryptem (symulowane wybory); zrzuty kluczowych momentów ocenione.

#### v0.14 · Akt II: Zamknięci (sceny 10–16) = koniec pierwszej połowy
- Drzwi zamknięte, okno z deskami, szukanie wyjścia ze skutkiem wyboru przy płocie (wybór z v0.12), wrota sali na K2 (otwierają się dopiero, gdy gracz wejdzie do bazy), sala balowa, drzwi ewakuacyjne, balon, „Ciąg dalszy nastąpi…”.
- **Gotowe, gdy:** cała pierwsza połowa (P1 → 16) przechodzi się na telefonie w ok. 30 min, wybory z prologu wracają w hotelu, akt II przechodzi się na telefonie, scena balonu działa (balon znika z ręki tylko poza wzrokiem); check przechodzi akty I–II skryptem.

**Po v0.14:** test Szymona i Darii na telefonach (pierwsza połowa), poprawki z `PLAYTEST.md`, dopiero potem druga połowa (sceny 17–30) według decyzji z `DO-DECYZJI.md`.

## 5. Ryzyka przebudowy

- **Wydajność:** 4 kamery + wiele pięter. Kamery po jednej na klatkę, 1 kl./s; piętra: tylko bieżące i sąsiednie; sala balowa z 20 lalkami jako instancje.
- **Schody i pion** to nowość w silniku (dotąd podłoga zawsze na 0). Dlatego osobny etap v0.8 przed treścią.
- **Treść rośnie z liczbą postaci:** role zamiast postaci w scenach; decyzja nr 1 w `DO-DECYZJI.md`.
- **Testy:** `check.js` ma 582 linie i sztywne współrzędne; przy nowej mapie liczymy pozycje ze znaczników mapy, nie z liczb.
