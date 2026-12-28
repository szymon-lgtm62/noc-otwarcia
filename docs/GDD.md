# GDD: Noc Otwarcia (dokument projektowy gry)

Wersja 0.2, 11.12.2026: przebudowa pod nowy kierunek z `docs/SCENARIUSZ-ROBOCZY.md` (ten ma pierwszeństwo). Żywy dokument: zmieniamy go przed kodem, nie po.
Oznaczenia: **[ustalone]** · **[propozycja]** · **[otwarte]**.

## 1. Gra w jednym zdaniu

Jesteś kierownikiem działu w telewizji TV.pl. W styczniu 2000 roku z trzyosobową ekipą rozstawiasz kamery w Hotelu X, gdzie dwa tygodnie wcześniej, w noc sylwestrową, spłonęła sala balowa z dziećmi z wycieczki, i odkrywasz, że lalki w ich nadpalonych strojach nie są tylko lalkami.

## 2. Filary (każdy pomysł sprawdzamy z nimi)

1. **Wybory, scenki i strach zamiast zbierania** [ustalone]. Mniej kluczy i przedmiotów (nie chcemy gry w stylu „zbieraj i otwieraj”). Gra opiera się na scenkach z wyborami; w wielu z nich można chodzić.
2. **Ludzie i strata.** Ekipa bez statystyk; liczy się charakter, głos, rozmowy. Wybory gracza mają ciężar: to on kogoś gdzieś wysłał.
3. **Kamery jako świadek.** 4 kamery statyczne i monitor z przewijaniem. Kamery pokazują to, czego gracz nie widział, i to, czego nikt nie chce zobaczyć.
4. **Powolny strach z gustem.** Cisza → dźwięk → szarpnięcie → coś się dzieje → dopiero potem lalki. Subtelnie, bez krwi i flaków (`STRACH.md`).
5. **Intuicyjność i telefon najpierw** [ustalone]. Gracz zawsze wie, dokąd iść. Sterowanie dwoma kciukami.

## 3. Platforma i forma

- Przeglądarka: telefon w poziomie (główny cel) i komputer.
- Widok z oczu postaci (FPP), styl lat 90./PS1: niska rozdzielczość, ziarno. Delikatny efekt VHS na całym obrazie zostaje [ustalone].
- **Długość: 30–60 minut** [ustalone]. Pierwsza połowa (prolog + akty I i II) ok. 30 minut.
- Język: polski.

## 4. Sterowanie

| Akcja | Telefon | Komputer |
|---|---|---|
| Ruch | lewy kciuk (joystick w miejscu dotyku) | WASD |
| Rozglądanie | przeciąganie prawym kciukiem | mysz (pointer lock) |
| Bieg | mocne wychylenie joysticka | Shift |
| **Interakcja** (drzwi, komputer, gazeta, kabel kamery) | przycisk „ręka”, pojawia się przy obiekcie | E |
| **Krótkofalówka** (sięgnij: posłuchaj/odpowiedz) | przycisk radia, miga przy sygnale | R |
| **Wybór** w scence | 2–3 duże przyciski w prawym dolnym rogu (nie zasłaniają ludzi ani środka obrazu) | klik / 1–3 |
| **Monitor** (w bazie) | stuknij pole kamery = powiększ; ◀ przewiń / ▶ do teraz | mysz / strzałki |
| Podpowiedź | przycisk „?” (pojawia się po ok. 2 min błądzenia) | H |
| Pauza | ❚❚ | P / Esc |

Przyciski mają co najmniej 48 px, odstępy co najmniej 8 px, ciemne tło i stoją z dala od krawędzi (safe area). Nie ma przycisków kamery, REC, noktowizji ani ekwipunku.

## 5. Główna pętla

Zadanie (gdzie iść, co zrobić) → droga przez hotel (latarka, dźwięk, światło prowadzą) → scenka (rozmowa, wybór) → zmiana świata (coś się otworzyło, zamknęło, pojawiło) → sprawdzenie kamer w bazie (przewijanie) → nowe zadanie. Rytm fal napięcia według `STRACH.md`.

Podział gry (`FABULA.md`, `SCENY.md`): **Prolog** (biuro, wybór ekipy, ulica, płot) → **Akt I Rozstawienie** → **Akt II Zamknięci** (koniec pierwszej połowy) → **Akt III Dzieci** → **Akt IV Klatka** → **Finał** (bunkier).

## 6. Mechaniki

### 6.1 Brak ekwipunku, latarka zawsze [ustalone]
- Gracz niczego nie zbiera i nie nosi (żadnych baterii, kluczy, przedmiotów).
- **Latarka zawsze świeci.** Nie ma baterii ani przycisku. [propozycja] Fabularnie może mrugnąć albo zgasnąć na chwilę w scenie, ale zawsze wraca.
- Rzeczy oglądamy na miejscu (gazeta w zbliżeniu, rzecz po zniknięciu osoby) i odkładamy.

### 6.2 Scenki i wybory [ustalone]
- Scenka = rozmowa z napisami i głosem (AI) + opcjonalny wybór 2–3 odpowiedzi.
- **[ustalone, v0.20.1] Wybrane zdanie Nowak mówi na głos**, dopiero potem ktoś reaguje. Czynności („Podnieś kartkę”, „Pomóż jej”) są bez słów. Gdy gracz odejdzie od pytania, Nowak milczy.
- **W wielu scenkach można chodzić joystickiem.** Tylko ważne momenty (gazeta, balon, nagrania) na chwilę kierują wzrok gracza w jedno miejsce.
- Wybory ustawiają **flagi** (np. `boss`, `entry`, `believed_2`), które wracają później: w kwestiach postaci, w tym, kto i jak znika, w zakończeniu.
- [propozycja] Bez limitu czasu na wybór (horror, nie test refleksu); wyjątki zaznaczone w `SCENY.md`.
- Format scen: `SCENY.md` (gotowy do zapisania jako dane).

### 6.3 Krótkofalówka [ustalone]
- Wisi przy pasku. Gdy ktoś mówi: **trzask i sygnał**, przycisk radia miga. Gracz **sięga po nią** (przycisk): **posłuchaj** (wiadomość + napisy) albo **odpowiedz** (wybór kwestii).
- [propozycja] Nieodebrana wiadomość czeka (sygnał powtarza się co kilka sekund); przy ważnych scenach radio odzywa się samo.
- Kolejka wiadomości, trzaski, filtr radia i nagrania głosów działają już w kodzie (`src/radio.js`).

### 6.4 Setup i monitor 4 kamer [ustalone]
- Kamery są **tylko statyczne**: rozstawia je ekipa w scenie 2–4 (K1 hol, K2 drzwi sali balowej, K3 korytarz piętra 1 na klatkę, K4 róg piwnicy; `HOTEL.md`). Nikt nie nosi kamery w ręku.
- **Setup** w bazie (pokój za recepcją, dawna ochrona): „ręka” ✋ podłącza akumulator, uruchamia monitor i sadza gracza przed monitorem. „WSTAŃ” działa zawsze, radio i pauza też.
- **Monitor:** siatka 2 × 2, stuknięcie powiększa jedną kamerę. Kamera powiększona: 30 kl./s, ta z człowiekiem w widoku czterech: ok. 12, puste rzadziej (v0.20.10), tylko gdy gracz jest w bazie i widzi monitor. **[ustalone]** K1 w kolorze, K2, K3 i K4 w zielonej noktowizji. Budowa: `ETAP-MONITOR.md`.
- **Stany kamery:** brak sygnału, działa, śnieży, brak obrazu. K2 może stać na strychu (od sceny 23).
- **Kamery nie kłamią:** na „teraz” jest zawsze to, co gracz zastanie na miejscu.
- **Przewijanie:** przytrzymane ◀◀ cofa cały monitor i samo zatrzymuje się 3 s przed ostatnim zdarzeniem [propozycja]; po puszczeniu nagranie gra. ▶▶ przewija do przodu, „TERAZ” wraca na żywo. Coś się dzieje, ktoś woła przez radio („widziałem coś, chodźcie szybko!”), idziemy do bazy i oglądamy. Technicznie nic się nie nagrywa: scena kładzie na taśmę „klip”, krótką listę zmian w czasie (`src/content/cameras.js`; jak dodać własny: `STATUS.md`).
- [propozycja] Coś przestawia kamery (obrócona do ściany, obrócona na lalkę), więc trzeba iść i je poprawić.

### 6.5 Prowadzenie gracza [ustalone: gracz zawsze wie, dokąd iść; środki: propozycja]
- **Zadanie** na ekranie (jedno zdanie, np. „Rozstaw sprzęt w pokoju ochrony”) i **strzałka** na krawędzi ekranu. Od v0.20.6 strzałka prowadzi **drogą** (do najdalszego widocznego miejsca trasy, nie przez ściany) i trzyma stronę, dopóki druga nie jest wyraźnie bliższa.
- **Dźwięk** z kierunku celu (wołanie ekipy, muzyczka zza drzwi), **światło** (zapalające się kinkiety, żarówka nad wejściem), lalki zwrócone w stronę celu, ślady widoczne na kamerach w noktowizji.
- **Podpowiedź** po ok. 2 minutach błądzenia (przycisk „?”).
- **Drzwi otwiera fabuła** (zdarzenie, wołanie ekipy, wybór), a nie klucze.
- **„Podejdź i popatrz”** (od v0.9): zadanie zalicza się samo, gdy gracz stoi blisko celu i ma go ok. 1 s w środku kadru. Bez przycisku i bez nagrywania.

### 6.6 Ekipa [ustalone]
- 3 osoby wybrane z 5 w prologu (`PROLOG-BIURO.md`). Bez statystyk i zdolności.
- Wszyscy na początku nie wierzą. Każda postać reaguje po swojemu (`POSTACIE.md`).
- W hotelu rozdzielają się (role {BAZA}, {PIWNICA}, {PIĘTRO}; `POSTACIE.md`); słyszymy ich głównie przez radio. Gracz wybiera, kto idzie do piwnicy (flaga `cellar`), i z tego wynikają role [ustalone, `AKT-1.md`]. W holu rozmawiają twarzą w twarz, bez radia. Na ulicy idą obok gracza (`ulica/ULICA-I-PLOT.md`).
- **Znikają jak w filmie** (ktoś pyta „gdzie on jest?”, znany głos, hałas, cisza). Kolejność: {PIWNICA} (scena 22) → {PIĘTRO} (24) → {BAZA} (27). Gracz zostaje sam przed finałem.
- [propozycja] Po zniknięciu zostaje rzecz tej osoby w miejscu zniknięcia.

### 6.7 Lalki [ustalone]
- Lalki szmaciane w nadpalonych strojach karnawałowych (`SWIAT.md`). Pierwsze spotkanie w sali balowej (scena 14), potem pojawiają się w innych miejscach.
- **Nikt nigdy nie widzi ruchu** [ustalone 23.12.2026]. Nie gonią, nie atakują, nie blokują drzwi. Zmieniają się tylko wtedy, gdy od sekundy nie widzi ich ani gracz, ani włączona kamera: głowa zwrócona do gracza (jedna naraz, rzadko), balon puszczony za plecami gracza, lalka w nowym miejscu. Szczegóły i liczby: `ETAP-LALKI.md` rozdz. 7.
- Trik z płaczem (pomóż → pułapka).

### 6.8 Zdarzenia i straszaki
- Wyzwalacze: wejście w strefę, koniec innej sceny, flaga, czas, patrzenie w kierunek, odwrócenie się.
- Typy: dźwięk (śmiech, muzyczka, kroki, śpiew w radiu), zmiana świata (drzwi, okno z deskami, lalka w nowym miejscu, gasnąca żarówka), obraz kamery (zakłócenie, klamka, twarz lalki), wiadomość radiowa.
- **Rytm:** po każdym mocnym momencie co najmniej 60–90 s spokoju. Jumpscare'y najwyżej 4–5 na grę.

### 6.9 Porażka [otwarte]
- Czy gracz może zginąć: `DO-DECYZJI.md`. [propozycja] W pierwszej połowie nie; skutki wyborów to strata, wstyd, utracone zaufanie, a nie ekran śmierci.

### 6.10 Zapis
- Menu w formie magnetowidu, 3 kasety (jest w kodzie). Autozapis na początku każdej sceny z wyborem i po mocnych momentach, nigdy w środku szczytu.

## 7. Świat
- Biuro TV.pl, szara ulica, **Hotel X**: post-PRL-owski kicz (złoto, okrągłe złote klamki, żyrandole, ciężkie bordowe zasłony), spalona sala balowa, piętra 1 i 2, strych, piwnica z ukrytym bunkrem (`SWIAT.md`, `HOTEL.md`).
- Poziomy budujemy z map tekstowych (`src/levels/*.txt`), 1 znak = 1 m; każde piętro to osobna mapa o tych samych współrzędnych. Legenda: `MAPY.md`.

## 8. Oprawa
- Grafika: low-poly, tekstury 64–256 px, niska rozdzielczość, mgła, latarka. Złoto błyszczy w świetle latarki, reszta tonie w ciemności.
- Paleta: bordo i złoto (parter), butelkowa zieleń (piętro 1), fiolet i ciemne drewno (piętro 2), czerń i sadza (sala balowa), zieleń noktowizji (monitor).
- Dźwięk: cisza, budynek, rury, kapanie, radio z trzaskami, dziecięcy śmiech i muzyczka z karnawału (z daleka, zniekształcone). Grać w słuchawkach.
- Interfejs minimalny: zadanie, strzałka, przycisk radia, przycisk „ręka”, wybory.
- **Napisy z kamery** (od v0.20.8) [ustalone, Szymon]: wszystko, co gracz stuka i czyta, wygląda jak nałożone przez kamerę wideo. Czcionka VT323, ciemne tło, żółty numer i imię. **Jasna kreska po lewej = można stuknąć.** Ikona mówi, co to jest: dymek = rozmowa, krótkofalówka = przez radio, dłoń = czynność. Nie dotyczy przedmiotów ze świata gry (komputer w biurze, gazeta, obraz z kamer).

## 9. Zakres i czego NIE robimy (na razie)
- Ekwipunek, klucze, baterie, zbieranie przedmiotów: nie [ustalone].
- Walka: nie. Pościgi: nie (lalki stoją).
- Kamera w ręku gracza: nie [ustalone: kamery tylko statyczne].
- Multiplayer i otwarty świat: nie. Animowane twarze ludzi: nie (ekipa z daleka, w półmroku; głos i napisy).

## 10. Ryzyka

| Ryzyko | Co robimy |
|---|---|
| Słaba wydajność na telefonie (4 kamery = 4 dodatkowe widoki, kilka pięter) | kamery 1 kl./s w małych teksturach; rysujemy tylko piętro gracza i sąsiednie; test na telefonie po każdym etapie |
| Za dużo tekstu i nagrań (5 postaci × wiele scen) | role zamiast postaci w scenach; 5 kandydatów, z których jedzie najwyżej 4 |
| Nie straszy bez ruchu lalek | kamery, dźwięk, zmiany świata; test pierwszej połowy na telefonie, zanim zaczniemy drugą |
| Gracz się gubi w wielopiętrowym hotelu | zadanie + strzałka + dźwięk + światło + kolory pięter |
| Zbyt podobne do filmów | własne nazwy, fabuła i postacie; zasada w `CLAUDE.md` |
