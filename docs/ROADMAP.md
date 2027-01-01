# Roadmapa: etapy i kryteria ukończenia

Zasady:
- Jeden etap naraz, na gałęzi `etap-v0.X`, scalany do `main` z tagiem (tryb autonomiczny w `CLAUDE.md`).
- Po każdym etapie gra działa i jest wdrożona na GitHub Pages. Szymon testuje na telefonie i wpisuje uwagi do `PLAYTEST.md`.
- **11.12.2026 zmiana kierunku** (`SCENARIUSZ-ROBOCZY.md`). Etapy 0–v0.4 to fundament techniczny, który zostaje (patrz `PLAN-PRZEBUDOWY.md` rozdz. 1). Stare plany v0.5–v1.0 zastąpiła nowa roadmapa niżej. **Pełne kryteria ukończenia nowych etapów: `PLAN-PRZEBUDOWY.md` rozdz. 4.**

Legenda: [ ] do zrobienia, [x] zrobione.

---

## Zrobione (fundament techniczny)

### Etap 0: Fundament (repo, build, wdrożenie)
Cel: link na telefonie otwiera stronę z obracającym się sześcianem w stylu VHS.
### v0.1: Spacer po holu
Cel: chodzisz po ciemnym holu hotelu z latarką. Już jest klimatycznie.
### v0.2: Kamera i dźwięk
Cel: podnosisz kamerę, nagrywasz, słyszysz hotel.
### v0.3: Klauny (test rdzenia strachu)
Cel: pierwszy raz się boisz. Rdzeń gry jest sprawdzony.
### v0.4: Reportaż (zadania, radio, zapis)
Cel: gra ma cel i postęp.

Co z tego zostaje w nowej grze: render niskiej rozdzielczości i VHS, sterowanie dwoma kciukami, mapy tekstowe, latarka i mgła, synteza dźwięku, krótkofalówka z napisami, zapis na kasetach, menu i pauza, tryb debug, `npm run check`. Co odpada: `PLAN-PRZEBUDOWY.md` rozdz. 2.

---

## Nowa roadmapa: do grywalnej pierwszej połowy

Najpierw fundament (systemy), potem treść. Pierwsza połowa = sceny P1–16 z `SCENY.md`.

### Fundament
- [x] **A1 Porządki (tag v0.5, 11.12.2026):** bez baterii i ruchu klaunów, nieruchome lalki-zastępniki, jeden zegar gry, limit klatek, utrata kontekstu WebGL, zapis v2 z migracją. Ręczna kamera tymczasowo zostaje. Szczegóły: `ETAP-PORZADKI.md`.
- [x] **A2 Silnik scenek (tag v0.6, 11.12.2026; plan: `ETAP-SCENY.md`):** scenki z wyborami jako dane, flagi, autozapis na początku sceny, interakcja „ręka”, zapis per moduł; demo z 2 scenkami na obecnym parterze.
- [x] **v0.6.1 Stabilność (tag v0.6.1, 13.12.2026; audyt: `AUDYT-STABILNOSC.md`):** ruch bez podwójnego czasu, mniej wyrzucania z gry, dziennik zdarzeń i „Kopiuj raport” w panelu debug, `npm run soak` (20 min gry), naprawiony wyciek dźwięku, sterowanie po podniesieniu palca.
- [x] **v0.7 Krótkofalówka, zadania, prowadzenie, ekipa (tag v0.7, 22.12.2026; plan: `ETAP-RADIO-ZADANIA.md`):** sięgnij / posłuchaj / odpowiedz; zadanie, strzałka, dźwięk z kierunku celu, podpowiedź; ekipa jako proste modele z rolami.
- [x] **v0.8 Nowy hotel, wariant C (tag v0.8, 22.12.2026)** (plan: `ETAP-HOTEL.md`; układ: `HOTEL.md`):
  - [x] cz. 1 **Dokumenty** (22.12.2026): układ, sceny, decyzje, plan zmian w kodzie.
  - [x] cz. 2 **Szara bryła** (22.12.2026)**:** 5 pięter, schody i pionowa klatka, wielkie wrota na wprost wejścia, zapis z piętrem, ekipa i strzałka między piętrami, testy.
  - [x] cz. 3 **Wygląd Hotelu X** (22.12.2026)**:** złoto, zasłony, sadza, taśmy, kolory pięter, meble, stany wrót; porównane z `hotel-projekt-C/widoki/`.
  - [x] cz. 4 **Poprawki i scalenie** (22.12.2026)**:** jasność sali, pokoi, piwnicy i strychu, niezależny przegląd, zmierzona trasa scen 1–29, wdrożenie.
- [x] **v0.9 Setup i monitor 4 kamer** (22.12.2026, tag `v0.9`; plan: `ETAP-MONITOR.md`):
  - [x] cz. 1 **Plan i koniec kamery w ręku** (22.12.2026)**:** „podejdź i popatrz” zamiast ujęć, zegar nocy osobno, zapis v6.
  - [x] cz. 2 **Monitor, przewijanie i scenki** (22.12.2026)**:** 4 kamery 1 kl./s, ekran w bazie, siadanie i powiększenie, stany kamer, ◀◀ / ▶▶ z klipów, sceny 3, 4, 5 i test 13.
  - [x] cz. 3 **Przegląd i scalenie** (22.12.2026)**:** poprawki z niezależnego przeglądu, pomiary, tag `v0.9`. Test na telefonie: Szymon.
- [x] **v0.10 Lalki** (23.12.2026, tag `v0.10`; opis: `ETAP-LALKI.md`): 20 lalek szmacianych w różnych strojach, sala zatrzymana w balu, zmiany tylko poza wzrokiem gracza i kamer. Test na telefonie: Szymon.

### Treść
- [x] **v0.11 Prolog: biuro** (23.12.2026, tag `v0.11`; P1–P3; opis: `PROLOG-BIURO.md`, plan: `ETAP-BIURO.md`). Test na telefonie: Szymon.
  - [x] cz. 1 **Miejsce i szef** (23.12.2026)**:** biuro, P1 „Bomba”, P2 telefon od żony, nowa taśma zaczyna się w biurze, „Pomiń prolog”.
  - [x] cz. 2 **„Zbieraj ekipę”** (23.12.2026)**:** komputer z teczkami, pięć rozmów, trzy osoby z pięciu, czarny ekran, role i kwestie w hotelu według składu.
- [x] **v0.12 Prolog: ulica i płot** (23.12.2026, tag `v0.12`; P5–P6; opis: `ulica/ULICA-I-PLOT.md`, plan: `ETAP-ULICA.md`). Test na telefonie: Szymon.
- [x] **v0.13 Akt I** (od wejścia do otwartych wrót; opis i dialogi: `AKT-1.md`), w trzech częściach:
  - [x] cz. 1 **Wejście i sprzęt** (23.12.2026, tag `v0.13.1`; rozdz. 0–4)**:** słowa szefa, zatrzaśnięte drzwi, okno, magnetofon i spray, podział zadań, kamery.
  - [x] cz. 2 **Niepokój** (23.12.2026, tag `v0.13.2`; rozdz. 5–7)**:** drzwi na K3, urządzony magazyn, mokre ślady, pusta szafa, papieros, melodia zza wrót.
  - [x] cz. 3 **Gazeta, okno, ogień, wrota** (23.12.2026, tag `v0.13.3`; rozdz. 8–9)**:** gazeta w dłoniach, kłótnia, deski w oknie, żar w zimnym piecu, wrota otwarte na nagraniu.
- [x] **v0.14 Akt II: Sala balowa** (24.12.2026, tag `v0.14`; sceny 14–16)**:** lalki, zaspawane wyjście, balon → koniec pierwszej połowy.
- [x] **v0.14.1 „Przejście całości”** (24.12.2026, tag `v0.14.1`)**:** tempo, spójność, telefon, przegląd kodu; `PRZEBIEG.md`. Bez nowych scen.
- [x] **v0.15 Dzieci** (24.12.2026, tag `v0.15`; sceny 17–23; opis: `AKT-2.md`)**:** pokój dzieci, krata, znaki, których nikt nie malował, płacz, lalka w holu, „okultyści”, winda, ślady na strych.
- [x] **v0.16 Klatka** (24.12.2026, tag `v0.16`; sceny 24–28 i telefon; opis: `AKT-2.md`)**:** upadek, ślad do szafy, nagrania, telefon, gracz zostaje sam.
- [x] **v0.17 Szafa i bunkier** (24.12.2026, tag `v0.17`; sceny 29–30; opis: `AKT-2.md`)**:** ślady do szafy, pukanie, tunel, bunkier, zdjęcie z sygnetem, cios.
- [x] **v0.17.1 Szlif całości** (24.12.2026, tag `v0.17.1`)**:** wczytywanie, tempo telefonów i kamer, wracające wybory, 10 najsłabszych obrazów, głośności, przegląd kodu.
- [x] **v0.18 Szybki start** (26.12.2026, tag `v0.18`)**:** najpierw menu i biuro, hotel i ulica w tle, pasek kasety.
- [x] **v0.18.1 Dialogi dla Szymona** (26.12.2026, tag `v0.18.1`)**:** wszystkie kwestie w `docs/DIALOGI.md` i z powrotem do gry.
- [x] **v0.19 Ludzie** (26.12.2026, tag `v0.19`)**:** nowe postaci i ruch, strach w ciele, okienko z twarzą, gotowość na modele `.glb`.
- [x] **v0.20 Zaległe życzenia** (26.12.2026, tag `v0.20`)**:** śpiew z krótkofalówek, dwa przebiegnięcia, spalone wrota, nowa krótkofalówka, monitor jak kineskop.
- [x] **v0.20.1 Nowak mówi** (26.12.2026, tag `v0.20.1`)**:** wybrana odpowiedź jest mówiona na głos, zanim ktoś zareaguje.
- [x] **v0.20.2 Biuro nocą** (26.12.2026, tag `v0.20.2`)**:** noc za oknem, prawdziwe dłonie, papieros, telefon i monitor z ekipą.
- [x] **v0.20.3 Droga do hotelu** (27.12.2026, tag `v0.20.3`)**:** podanie zapalniczki, czarny hotel z martwym szyldem, ekipa dochodzi do bramy krokiem.
- [x] **v0.20.4 Trzy wejścia** (27.12.2026, tag `v0.20.4`)**:** każde wejście przez płot jako prawdziwa czynność, dłonie gracza, droga wzdłuż boku hotelu.
- [x] **v0.20.6 Kamery i strzałka** (27.12.2026, tag `v0.20.6`)**:** szybki początek przy monitorze, uchylona szafa na K4, wybór „kto schodzi”, strzałka prowadzi drogą.
- [x] **v0.20.7 Piwnica, gazeta, okno** (27.12.2026, tag `v0.20.7`)**:** widok sam idzie po śladach, podejrzenie, zdmuchnięty płomień, gazeta z 1 stycznia, zasłony i deski, krew na klamce.
- [x] **v0.20.8 Napisy z kamery** (28.12.2026, tag `v0.20.8`)**:** wszystkie przyciski, wybory, napisy i menu jak nałożone przez starą kamerę, własne ikony zamiast emoji.
- [x] **v0.20.9 Dźwięki, brama i drzwi** (28.12.2026, tag `v0.20.9`)**:** prawdziwe nagrania, rozmowa przy bramie w marszu, rozcięta kostka, wejście do hotelu własną dłonią.
- [x] **v0.20.10 Recepcja i kamery** (28.12.2026, tag `v0.20.10`)**:** torba na ladę w marszu, żywa osoba na K3, trzask drzwi pokoju 101, po którym gaśnie K4.
- [x] **v0.20.11 Piwnica, wrota i ściany** (28.12.2026, tag `v0.20.11`)**:** ślady za plecami, zdmuchnięty płomień i rysy, melodia oddalająca się w głąb sali, nierówne zniszczenia ścian.
- [x] **v0.20.13 Ślady, papieros, melodia** (28.12.2026, tag `v0.20.13`)**:** ślady pojawiające się po kolei, zapalony papieros i sam żar w ciemności, melodia odchodząca krokiem dziecka.
- [x] **v0.20.14 Dłoń na drzwiach** (28.12.2026, tag `v0.20.14`)**:** krwawy odcisk pasuje do dłoni osoby obok, po upadku ten sam odcisk na podeście.
- [x] **v0.20.14.1 Wolna droga, otwarta kotłownia** (1.01.2027, tag `v0.20.14.1`; PROMPT 1, dawniej planowany jako v0.20.12)**:** nikt nie stoi w przejściu, kotłownia otwarta za pierwszym razem, od otwartych wrót prosto do sali.
- [x] **v0.20.5 Plan i wejście** (27.12.2026, tag `v0.20.5`)**:** torba w ręku, plan na ulicy, wyważanie drzwi przez gracza, test krótkofalówek.
- [ ] **Test całości na telefonie** (Szymon), uwagi do `PLAYTEST.md`.

**Gotowe (pierwsza połowa), gdy:** całość P1 → 16 przechodzi się na telefonie w ok. 30 minut, gracz nie gubi drogi, a wybory z prologu wracają w hotelu.

## Później (bez obietnic)
- Zakończenia (po scenie 30), po decyzji Szymona.
- Nagrania głosów, zakończenia, balans, ustawienia jakości, ikona i manifest.
- v1.0: testy na 3+ telefonach, publikacja dla znajomych.
