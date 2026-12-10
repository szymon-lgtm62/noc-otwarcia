# GDD: Noc Otwarcia (dokument projektowy gry)

Wersja 0.1, 10.12.2026. Żywy dokument: zmieniamy go przed kodem, nie po.

## 1. Gra w jednym zdaniu

Jesteś reporterem regionalnej telewizji. Z ekipą nagrywasz reportaż w opuszczonym hotelu nad morzem, gdzie dziesięć lat temu „Wielkie Otwarcie” skończyło się zniknięciem gości. Kamera jest twoim narzędziem pracy i jedyną obroną przed manekinami-klaunami, które ruszają się tylko wtedy, gdy nikt na nie nie patrzy.

## 2. Filary (każdy pomysł sprawdzamy z nimi)

1. **Kamera = praca i przetrwanie.** Nagrywasz materiał do reportażu, a to, co jest w kadrze, nie może się ruszyć. Bateria to napięcie.
2. **Powolny strach zamiast ciągłych jumpscare'ów.** Długie przejścia, coś zmienia miejsce, gdy się odwrócisz. Napięcie rośnie, potem krótkie uwolnienie.
3. **Odpowiedzialność za ekipę.** Ekipa nie ma statystyk ani zdolności. Liczy się charakter, głos i rozmowy, a więc strata moralna, gdy ktoś znika. Twoje wybory decydują, kto przeżyje.
4. **Telefon najpierw.** Sterowanie dwoma kciukami, sesje po 10–20 minut, zapis po każdym akcie.

## 3. Platforma i forma

- Przeglądarka: telefon w poziomie (główny cel) i komputer.
- Widok z oczu postaci (FPP), styl VHS/PS1: niska rozdzielczość, szum, ziarno, kolory jak z kasety.
- Długość: 30–45 minut na pierwsze przejście, 3–4 zakończenia.
- Język: polski.

## 4. Sterowanie

| Akcja | Telefon | Komputer |
|---|---|---|
| Ruch | lewy kciuk (wirtualny joystick, pojawia się tam, gdzie dotkniesz) | WASD |
| Rozglądanie | przeciąganie prawym kciukiem | mysz (pointer lock) |
| Podnieś/opuść kamerę | przycisk 🎥 po prawej | PPM lub C |
| REC (nagrywanie) | przycisk REC | LPM |
| Noktowizja | przycisk NV (gdy kamera podniesiona) | N |
| Interakcja (drzwi, przedmioty) | przycisk „ręka” pojawia się przy obiekcie | E |
| Krótkofalówka (odtwórz ostatnią wiadomość, wezwij ekipę) | przycisk radia | R |
| Bieg | mocne wychylenie joysticka | Shift |

Przyciski mają co najmniej 56 px, są półprzezroczyste i stoją z dala od krawędzi (safe area).

## 5. Główna pętla

Eksploruj → nagraj ujęcie z listy → reaguj na zdarzenie (straszak, klaun, wiadomość z radia) → zabezpiecz drogę kamerami statycznymi → wróć do bezpiecznego punktu (bus, recepcja) → zapis.

Noc dzieli się na trzy akty (patrz `FABULA.md`):
- **Akt I, Rekonesans** (21:30–23:59): spokój, budowanie napięcia, nauka mechanik, lista ujęć.
- **Akt II, Noc Otwarcia** (00:00–02:00): hotel „odtwarza” galę sprzed 10 lat, klauny są aktywne, ekipa w niebezpieczeństwie.
- **Akt III, Taśma** (po 02:00): ucieczka, zakończenie zależne od materiału i ekipy.

## 6. Mechaniki

### 6.1 Kamera w ręku (rdzeń)
- Podniesiona kamera: obraz z ramką wizjera, licznik REC, poziom baterii, data i godzina („GRU 17 1999 23:12”).
- **REC** zużywa baterię. **Noktowizja** zużywa ją 3× szybciej, ale pokazuje rzeczy niewidoczne gołym okiem: napisy, ślady, „prawdziwe” pozycje klaunów.
- Baterie zapasowe leżą w hotelu i w busie. To główny zasób gry.
- **Zasada klaunów:** klaun, który jest w kadrze nagrywającej kamery (twojej lub statycznej), nigdy nie może się ruszyć. W Akcie I zatrzymuje go też zwykły wzrok gracza. Od Aktu II wzrok już nie wystarcza: zatrzymuje go tylko nagrywająca kamera. To główna zmiana zasad w połowie gry.

### 6.2 Lista ujęć (zadania)
- Reportaż wymaga konkretnych ujęć, np. „Fasada hotelu”, „Recepcja i księga gości”, „Sala balowa”, „Drzwi apartamentu 214”, „Stand-up przed wejściem”.
- Ujęcie się liczy, gdy cel jest w środku kadru, w zasięgu i nagrywasz go przez określony czas (np. 3 s). Zaliczenie potwierdza dźwięk i wpis w notesie.
- Ujęcia dodatkowe (ukryte, np. klaun w ruchu na nagraniu) podnoszą „wartość materiału”, co wpływa na zakończenie.

### 6.3 Kamery statyczne i monitor
- Masz 3–4 kamery na statywie (liczba w `tuning.js`). Stawiasz je w miejscu, które wskażesz, i możesz je zabrać.
- Kamera statyczna zatrzymuje klauny w swoim kadrze, dopóki ma baterię.
- **Monitor** (w busie albo przenośny od Ewy) pokazuje podgląd kamer. Odświeżany raz na sekundę, celowo „szarpany”: tak wygląda monitoring i tak jest taniej.
- **Przewijanie nagrań** (późniejszy etap): na monitorze widać, że manekin w holu kwadrans temu stał gdzie indziej.

### 6.4 Manekiny-klauny (zagrożenie)
- Low-poly manekiny w kostiumach, budowane z prostych brył i tekstur w naszym stylu. Bez twarzy znanych postaci.
- Stany: *uśpiony* (stoi jak rekwizyt) → *czujny* (zmienia pozę, gdy nie patrzysz) → *łowca* (przemieszcza się w stronę gracza, gdy nikt nie widzi) → *atak* (zbyt blisko i poza kadrem oznacza koniec gry albo porwanie członka ekipy).
- „Widziany” oznacza: w kadrze nagrywającej kamery (zawsze), albo w Akcie I także w stożku widzenia gracza bez zasłonięcia (raycast). Klaun porusza się tylko wtedy, gdy nie jest widziany.
- Ruch skokowy: klaun przesuwa się, gdy nikt go nie widzi, więc nigdy nie widać go w ruchu. Wyjątek: rzadki, zaplanowany fabularnie moment.
- Agresja rośnie z aktami. Wartości w `src/tuning.js`.

### 6.5 Ekipa (bez statystyk: postacie, nie narzędzia)
- **Skład:** w prologu wybierasz na komputerze **3 osoby** spośród 7 kandydatów (`SWIAT.md` rozdz. 3).
- **Ekipa nie ma zdolności ani statystyk.** Każda postać różni się charakterem, wiekiem, głosem, tym, o czym mówi i jak reaguje (np. pijący operator odpowiada inaczej i zachowuje się nieprzewidywalnie; ojciec w średnim wieku mówi o dzieciach; najmłodszy panikuje). Liczy się przywiązanie i strata moralna.
- Ekipa jest z tobą w busie, na ulicy i przy wejściu, potem rozchodzi się do zadań. Rozmowy przez krótkofalówkę z napisami i **głosem (AI)**. Każda postać ma rozpoznawalny głos, bo później ten głos wraca.
- **Znikanie (jak w filmie):** idziecie razem, coś się dzieje (mrugnięcie światła, hałas, zakłócenie kamery) i nagle ktoś pyta: „Gdzie on jest?”. Z oddali słychać głos tej osoby, potem hałas, potem cisza. Później hotel potrafi naśladować jej głos.
- Każda postać ma **własną scenę zniknięcia**, kilka kwestii zależnych od sytuacji i reakcje na pozostałych. Kolejność i sposób znikania zależą od wybranego składu.
- **Wybory:** w kilku momentach decydujesz (np. „ktoś słyszy pianino w sali balowej: idziesz sam czy wysyłasz kogoś?”). Wybory zmieniają, kto i kiedy znika, oraz zakończenie.
- Sprzęt, który wcześniej był „zdolnością ekipy” (monitor podglądu, kamery statyczne), należy do gracza: przenośny monitor i torba z kamerami.
- Radio może kłamać w Akcie II: hotel podszywa się pod głosy zaginionych.

### 6.6 Straszaki (system zdarzeń)
- Wyzwalacze: wejście w strefę, czas aktu, zaliczone ujęcie, patrzenie w kierunek, liczba odwróceń.
- Typy: dźwięk (kroki nad głową, śmiech, pozytywka), zmiana świata (drzwi zamknięte, które były otwarte; klaun w nowym miejscu; zapalone światło w 214), efekt kamery (zakłócenia, obraz „sprzed 10 lat” w noktowizji), wiadomość radiowa.
- **Rytm:** po każdym mocnym straszaku co najmniej 60–90 s spokoju. Jumpscare to przyprawa, nie danie główne.

### 6.7 Zapis
- Automatyczny zapis na początku każdego aktu i w bezpiecznych punktach.
- Menu w formie magnetowidu: zapisy to „kasety” (3 sloty).

## 7. Świat

- **Sztormowo** (fikcyjne miasteczko nad Bałtykiem, grudzień 1999): mała redakcja TV.pl, jedna ulica przy deptaku, mgła od morza, wydmy, bus ekipy. Prolog i dojazd, bez otwartego świata.
- **Grand Hotel Mewa**: mały przedwojenny hotel na wydmie: parter, piętro 1 z galerią nad salą balową, piętro 2 z apartamentem 214, sala balowa i piwnica. Szczegółowy plan w `SWIAT.md` rozdz. 5.
- Poziomy budujemy z map tekstowych (`src/levels/*.txt`), gdzie każdy znak to kafel: `#` ściana, `.` podłoga, `D` drzwi, `C` klaun, `S` start, `K` klucz itd. Legenda w `docs/MAPY.md`.

## 8. Oprawa

- Grafika: low-poly, tekstury 64–256 px, efekt VHS (ziarno, linie, aberracja, chwilowe „ciągnięcie” obrazu), mgła, latarka.
- Paleta: zimny błękit nocy i mgły, ciepły żółty latarki, czerwony punkt REC, wyblakła czerwień i zieleń kostiumów.
- Dźwięk: szum morza i wiatru, skrzypienie, pozytywka (motyw przewodni), radio z trzaskami, dźwięk silnika kamery. Dźwięk przestrzenny jest kluczowy: grać w słuchawkach.
- Interfejs minimalny: tylko wizjer kamery, bateria, notes z listą ujęć (wysuwany), przyciski dotykowe.

## 9. Zakres i czego NIE robimy (na razie)

- Multiplayer: nie (ewentualnie po 1.0).
- Walka: nie. Jedyna obrona to kamera, światło i ucieczka.
- Otwarty świat: nie. Miasteczko to korytarz z mgłą.
- Animowane postacie ludzi z pełną mimiką: nie. Ekipa to proste modele w stałych pozach plus głos i napisy.

## 10. Ryzyka

| Ryzyko | Co robimy |
|---|---|
| Słaba wydajność na telefonie | niska rozdzielczość renderu od v0.1, budżet wywołań rysowania, test na telefonie po każdym etapie |
| Za dużo funkcji, gra nigdy nie wychodzi | roadmapa z grywalną wersją po każdym etapie; `v0.5` to już „mała, pełna gra” |
| Nie jest straszne | wcześnie (v0.3) testujemy rdzeń: korytarz + klaun + kamera. Jeśli to nie działa, poprawiamy, zanim pójdziemy dalej |
| Dźwięk na iOS | odblokowanie na ekranie startowym, test na iPhonie w v0.2 |
| Zbyt podobne do filmu | własne nazwy, fabuła i projekt postaci; zasada w `CLAUDE.md` |
