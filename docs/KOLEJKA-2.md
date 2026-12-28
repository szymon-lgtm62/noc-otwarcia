# KOLEJKA 2

Trzy zadania po kolei. Każde kończy się wdrożeniem.

**Stan:** v0.20.8, v0.20.9 i v0.20.10 wdrożone. Zadanie 3 na `etap-v0.20.11`: kod, zrzuty, dokumenty i przegląd gotowe, zostały testy, scalenie i na końcu soak.

- [x] Zadanie 1: Dźwięki, brama i drzwi (`etap-v0.20.9`, tag `v0.20.9`)
- [x] Zadanie 2: Recepcja i kamery (`etap-v0.20.10`, tag `v0.20.10`)
- [ ] Zadanie 3: Piwnica, wrota i ściany (`etap-v0.20.11`, tag `v0.20.11`)
- [ ] Na końcu: `npm run soak` raz, dla wszystkich trzech razem

---

## ZASADY

Mają pierwszeństwo przed `KOLEJKA-NOC.md` i przed zapisami o testach, dokumentach i czytaniu w `CLAUDE.md`.

**Cel zasad: czas ma iść w zmiany, które Szymon zobaczy i usłyszy, a nie w sprawdzanie tego samego kilka razy.**

**Tryb**
1. Pracuj autonomicznie, myśl bardzo dokładnie (ultrathink) nad tym, jak scena ma działać na gracza. O nic nie pytaj, decyzje zapisuj krótko w `docs/DECYZJE.md`.
2. Szymon zgadza się na scalenie z `main` i wdrożenie każdego zadania.
3. Najpierw dokończ v0.20.8 (napisy z kamery), ale już według tych zasad: bez `soak`, bez dodatkowych rund zrzutów. Potem Zadanie 1.
4. Jedno zadanie naraz. Nie zaczynaj zadań z `docs/KOLEJKA.md`. Jeśli w `KOLEJKA-NOC.md` jest już „ZADANIE 6: Brama i drzwi”, pomiń je: jego nowsza wersja to Zadanie 1 tutaj.

**Jak pracować szybko**
5. Na początku zadania przeczytaj ten plik, `docs/STATUS.md` i pliki kodu wymienione w zadaniu. Pozostałe dokumenty otwieraj tylko wtedy, gdy zmieniasz ich treść.
6. Każda część w tej kolejności: napisz całość, uruchom testy tylko zmienionych scen, zrób JEDEN arkusz zrzutów (najwyżej 12 klatek w jednym obrazie, telefon 844×390), otwórz go, popraw. Najwyżej 2 rundy poprawek na część. Potem idź dalej, a resztę wpisz do raportu jako „wyszło słabiej".
7. Trzy nieudane próby tej samej rzeczy = prostsza wersja, która działa.
8. Gdy długi test działa w tle, rób w tym czasie następną część albo dokumenty.
9. Nie poprawiaj i nie przebudowuj rzeczy, których zadanie nie wymienia. Punkty 5–15 wpisz na stałe do `CLAUDE.md` zamiast obecnego rozdziału o testach i usuń z niego sprzeczne zapisy.

**Testy**
10. W trakcie pracy: tylko testy zmienionych scen.
11. Pełny `npm run check`: raz na zadanie, tuż przed scaleniem, porcjami (`AT_ONCE=2`). Gdy coś nie przejdzie, popraw i powtórz tylko te testy, a nie całość.
12. `npm run soak`: raz, po Zadaniu 3.
13. Nowe testy tylko na to, co może zaciąć grę, zgubić zapis albo pomylić kolejność scen. Najwyżej ok. 5 na zadanie. Żadnych testów na wygląd.
14. Jeden subagent na zadanie, na końcu: przegląd kodu. Drugi subagent (ktoś, kto nie zna gry) tylko tam, gdzie zadanie o tym mówi.
15. `check`, `soak` i `build` nigdy naraz. Zamykaj przeglądarki i serwery, które uruchomiłeś.

**Zapisywanie**
16. Commit i push po każdej części, najrzadziej co 30–40 minut, także „w toku". Od razu aktualizuj linię „Stan".
17. Po przerwie, odnowieniu limitu albo streszczeniu rozmowy: przeczytaj ten plik i `git log -5`, kontynuuj od „Stan". Nie powtarzaj zrobionych części.
18. Dokumenty raz, na końcu zadania i krótko: `STATUS`, `CHANGELOG`, `PLAYTEST` (uwagi Szymona dosłownie), `MOMENTY`, a w `AKT-1`, `SCENY`, `FABULA`, `PRZEBIEG` tylko zmienione zdania. `DIALOGI` i `GLOSY` odśwież skryptem.
19. Scalenie `--no-ff`, tag, push, sprawdzenie, że strona ma nową wersję (najwyżej 3 próby wdrożenia). Niedokończonego nie scalaj.
20. Mniej niż 100 wywołań rysowania (ulica mniej niż 60), 30 FPS przy spowolnieniu ×4, liczby w `src/tuning.js`, bez nowych bibliotek w grze.

Nowe kwestie są robocze. Innych dialogów nie zmieniaj, Szymon napisze je sam. „Tomek" poniżej oznacza osobę w roli `pietro`: wszystko ma działać dla każdej osoby i wszystkich 4 składów.

---

## ZADANIE 1: DŹWIĘKI, BRAMA I DRZWI (v0.20.9)

**Gracz ma poczuć:** wiem, co mam zrobić, nikt mnie nie zatrzymuje, a drzwi hotelu naprawdę się otwierają i brzmią ciężko.

**Uwagi Szymona:** „przy bramie, jak podchodzimy, coś gadamy, że musimy tu wejść, a nie podchodzić w różne miejsca, nie wiedząc gdzie, żeby otworzyły się dialogi do rodzajów wejścia"; „przy przeskoczeniu przez płot musi być ała i jakoś inaczej, że rozetnie sobie kostkę, bo średnio idzie to zrozumieć, sam wygląd przeskoczenia jest dobry"; „krew jest nie tylko na płocie, ale też na śniegu w drodze do hotelu: usunąć"; „jak wybrałem 3 opcję przejścia, to jak podchodzi się do drzwi hotelu, od razu nie ma animacji, że wchodzimy do niego, sprawdzić, czy przy pozostałych też tak jest"; „optymalizacja bezsensownego czekania".

**Pliki:** `src/audio.js`, `src/hallsound.js`, `src/streetsound.js`, `src/content/scenes.js` (`fence_gate`–`enter_hall`), `src/street.js`, `src/fence.js`, `src/arms.js`, `src/hall.js`, `src/game.js` (`toHotel`).

### Część 1: prawdziwe nagrania

Szymon pobrał pliki z Freesound do `C:\Users\szymo\Downloads` (może w podfolderze `dzwieki-gra`). Szukaj po **numerze** w nazwie, a gdy go nie ma, po tytule. Czytaj tylko te pliki, niczego tam nie zmieniaj.

| Numer | Tytuł, autor | Licencja | Do czego | Nazwa w grze |
|---|---|---|---|---|
| 547945 | Slam_Heavy_Metal_Door, 81120889 | CC BY-NC 4.0 | huk: drzwi na K3, drzwi główne za ekipą | `drzwi-huk` |
| 829092 | locked door, -+Fugu+- | CC0 | szarpanie zamkniętych drzwi: wejście, wrota sali | `zamkniete-drzwi` |
| 710510 | Door Opening Creaking, dleverett | CC0 | wejście do hotelu: najpierw klamka i zamek (początek pliku), potem samo skrzypienie (druga część pliku) | `klamka`, `drzwi-skrzyp` |
| 881761 | CRT TV Turn On, Qvantor | CC0 | włączenie monitora i zakłócenia na wszystkich ekranach | `ekran-start`, `zaklocenia` |
| 408212 | Nails on a Chalkboard, Idalize | CC BY-NC 4.0 | pazury w piwnicy | `pazury` |
| 465250 | breathing on your right side, P_Chester | CC0 | zdmuchnięcie zapalniczki: **tylko pierwsze chuchnięcie (wydech)** | `chuchniecie` |
| 122651 | 110502-017-0722-4_1, Spleencast | CC BY-NC 3.0 | mokre bose kroki w piwnicy | `mokre-kroki` |
| 568023 | abyss_ ambience1, krotlitn | CC0 | cisza w hotelu, tło | `cisza-hotelu` |
| 490526 | Dark Post Apocalyptic Background 2, SolarPhasing | CC BY 4.0 | tło na ulicy, ciche, pod obecnym wiatrem | `wiatr` |
| 23534 | Opening Curtains, Percy Duke | CC BY 3.0 | ktoś odsłania zasłony przed deskami: wybierz jedno mocne szarpnięcie | `zaslony` |
| 786915 | Scratching The Door Sound Effect, adaws05 | CC0 | **na razie nieużywany**, później za drzwiami na piętrze | skopiuj oryginał do `docs/dzwieki-na-pozniej/` |

- **Licencje:** Szymon zgadza się na wyjątek od zasady „tylko CC0" dla tych plików. Wpisz wszystkie do `docs/ASSETS.md` (autor, link `https://freesound.org/s/NUMER/`, licencja, „przycięte i zgłośnione"). Dodaj w ustawieniach mały ekran „Autorzy dźwięków" z tymi samymi danymi. Trzy pliki NC oznacz: „wymienić, jeśli gra ma zarabiać".
- **Wybór fragmentu:** nie słyszysz dźwięku, więc go zmierz. Zrób wykres głośności i spektrogram, otwórz obraz, wybierz fragment, który pasuje długością i kształtem do tego, co dzieje się w scenie. Sprawdź, czy nie ma w nim głosu, stuknięcia mikrofonu ani ucięcia. Czasy początku i końca zapisz w `docs/DZWIEKI.md`, żeby Szymon mógł napisać „pazury: weź 5 s dalej".
- **Pliki w grze:** `public/assets/sfx/*.mp3`, mono, równa głośność, krótkie wejście i wyjście bez trzasku. Efekty najwyżej 5 s, tła ok. 30 s w pętli bez słyszalnego szwu (płynne przejście, bo mp3 na iPhonie zostawia przerwę). Razem najwyżej 1,5 MB. Do cięcia użyj narzędzia spoza projektu (np. `ffmpeg-static` w folderze tymczasowym), nie dodawaj go do gry.
- **Odtwarzanie:** jedna prosta funkcja w `src/audio.js`: wczytuje w tle po pierwszym dotknięciu, gra z miejsca w przestrzeni, przechodzi przez istniejące pogłosy, głośność w `T.audio`. Gdy pliku nie ma albo się nie wczytał, gra obecny dźwięk z kodu. Start gry nie może się wydłużyć.
- `cisza-hotelu` jest bardzo cicha i milknie razem z resztą tam, gdzie gra robi ciszę (`audio.silence`, `audio.lull`). `wiatr` nie zagłusza kroków i rozmów.
- W tej części podłącz: tła, drzwi główne, `zamkniete-drzwi` przy szarpaniu wejścia, `ekran-start`, `zaslony`. Pozostałe podłączysz w Zadaniach 2 i 3.

### Część 2: rozmowa przy bramie (`fence_gate`)
- Teraz przez ok. 19 s nikt nic nie mówi. Gra czeka po kolei na zejście się ekipy, ciszę, literę T, znicze i latarki, a dopiero potem pokazuje wybór.
- Ma być: ok. 105. metra ktoś zaczyna w marszu: „Zamknięte. Musimy tu jakoś wejść." Potem trzy krótkie pomysły, każdy z latarką skierowaną na to miejsce: „Górą się da." (brama) / „Siatka ledwo się trzyma." (siatka) / „Z tyłu są dostawy." (róg płotu). Zaraz po ostatnim wybór.
- Od pierwszego zdania do wyboru najwyżej 8 s, także w biegu. Wybór działa wszędzie w pobliżu bramy. Zadanie: „Wybierz, którędy wejść". Kto odejdzie, tego ekipa woła.
- Znicze, pluszaki i litera T zostają w tle i niczego nie wstrzymują.

### Część 3: rozcięta kostka u nogi i krew (`climb` w `src/fence.js`, `fence_a`)
- Teraz osoba łapie drut dłonią i nie wiadomo, co się stało.
- Ma być: przy przekładaniu nogi nogawka zahacza o drut. Szarpnięcie, brzęk, materiał się rwie: „Ała! Kurwa, kostka!" Kończy przechodzić, ląduje na zdrowej nodze, chwyta się za kostkę. Ktoś świeci: „Pokaż." / „Nic mi nie jest." Widać rozdartą nogawkę i trochę krwi, bez zbliżenia rany.
- Potem lekko, ale wyraźnie kuleje: do drzwi i w holu, aż do podziału zadań.
- Tempo, chwyty i przejście gracza zostają bez zmian, są dobre.
- Usuń wszystkie krople krwi na śniegu razem z kodem. Krew zostaje tylko na drucie i górnej poręczy, z krótkim zaciekiem na pręcie. Gracz widzi ją obok swojej dłoni.
- W holu przy deskach (`boarded_window`, `mine`): zamiast „Moja. Z płotu…" ranna osoba mówi: „Ja mam rozciętą kostkę, nie rękę. To nie moja krew." Potem 2–3 s ciszy. Popraw wszystkie miejsca, które mówią o rozciętej dłoni.

### Część 4: wejście do hotelu, wszystkie trzy drogi
- Teraz ekran gaśnie i gracz jest w holu. Przedtem stoi pod drzwiami do 4 s, bo warunek w `src/street.js` (`fence.allIn` i torba u właściciela) czeka na całą ekipę.
- Ma być: gdy gracz podchodzi, od razu, bez przycisku, jego dłoń chwyta złotą klamkę (`klamka`) i popycha ciężkie skrzydło (`drzwi-skrzyp`). Drzwi stawiają opór, na próg sypie się śnieg. W środku ciemno, latarka wyłapuje kurz i kawałek podłogi. Gracz przekracza próg. Razem 3–4 s.
- Zamiana ulicy na hotel dzieje się w ciemności wnętrza, która wypełnia kadr. W wiatrołapie ruch trwa dalej w tym samym kierunku, za plecami są otwarte drzwi i blade światło śniegu.
- Ekipa i torba wchodzą za graczem przez te same drzwi, każdy w swoim momencie. Drzwi zatrzaskują się (`drzwi-huk`) dopiero, gdy wszyscy są w środku. Gdy ktoś utknie, po kilku sekundach jest już w holu poza wzrokiem gracza.

### Część 5: zbędne czekanie
- Od 85. metra do zatrzaśnięcia drzwi usuń albo skróć każdą przerwę powyżej 1,5 s, w której gracz nie może nic zrobić i nic się nie dzieje. Nie przyspieszaj animacji. Zostaje cisza, która straszy: człowiek w oknie, pierwszy widok hotelu, chwila po zatrzaśnięciu drzwi.
- W `STATUS.md` tabelka czasów „przed" i „po" dla trzech dróg.

**Gotowe, gdy:** wybór pojawia się do 8 s od pierwszego zdania; drzwi reagują w 0,3 s od podejścia dla 3 dróg, także w biegu; cała ekipa i torba są w holu przed hukiem; zapis i wczytanie przy bramie i w drzwiach działa; gra działa też bez plików dźwiękowych. Ktoś, kto nie zna gry (subagent, same zrzuty i napisy), wie, że osoba rozcięła kostkę i jak gracz wszedł do hotelu.

---

## ZADANIE 2: RECEPCJA I KAMERY (v0.20.10)

**Gracz ma poczuć:** najpierw luz, zwykła praca, trochę śmiechu. Potem jeden huk, po którym nikt się już nie śmieje.

**Uwagi Szymona:** „kiedy dajemy torbę w recepcji, niech postacie gadają i idą w stronę stołu, żeby ją położyć, bo idziemy i bezsensownie czekamy"; „mogą lekko pokropkować się kamery i huk, i te drzwi mocno się zamykają, kiedy Tomek już odchodzi"; „za długo czekamy, aż K4 przestanie działać"; „gdy się zakropkuje ekran i na 3 drzwi trzasną, 4 już od razu będzie wyłączona"; „Tomek nie może machać cały czas, tylko jak powiemy, żeby pomachał, niech chodzi, a nie stoi ciągle w jednym miejscu, niech jest widok, jak podpina tę kamerę, widzimy go i odchodzi"; „drzwi mają być otwarte od zewnątrz, nie od wewnątrz, bo wtedy lepiej widzimy, i musi być faktyczny huk tych drzwi".

**Pliki:** `src/content/scenes.js` (`hall_talk`, `tape`, `split`, `cams_online`, `first_unease`, `k4_snow`, `stayed`), `src/bag.js`, `src/hall.js`, `src/monitor.js`, `src/content/cameras.js`, `src/crew.js`, `src/level.js` (`room101`), `src/game.js`, `src/save.js`.

### Część 1: torba na ladę
- Teraz od podejścia do lady mija 11 s do pierwszego słowa: ekipa się ustawia, potem kładzie torbę, potem wyjmuje magnetofon.
- Ma być: po rozmowie przy oknie wszyscy ruszają do recepcji i **rozmowa `hall_talk` toczy się w marszu**. „Tu zginęły dzieci…" pada, gdy mijają wrota i ktoś na nie świeci. Osoba z torbą dochodzi pierwsza i stawia ją na ladzie razem z ostatnim zdaniem.
- Od podejścia gracza do lady do pierwszego dźwięku melodii najwyżej 3 s. Kto biegnie przodem, nie czeka: osoba z torbą przyspiesza. Kto zostaje z tyłu, niczego nie traci: melodia zaczyna się przy nim.

### Część 2: nowy przebieg kamer
Zmierzone teraz: K4 pada w 66. sekundzie, całość trwa 82 s. Nowy przebieg (bez czasu, w którym gracz się zastanawia):

| Sekundy | Co się dzieje |
|---|---|
| 0–11 | K1, K2 i K4 po jednym krótkim zdaniu (najwyżej 6 słów). K4: pusta piwnica, szafa ZAMKNIĘTA |
| 11–14 | K3: Tomek podpina kamerę |
| 14–18 | odchodzi korytarzem, wybór „Widzę cię." / „Pomachaj." |
| 18–20 | mija otwarte drzwi pokoju 101 |
| 20–22 | wszystkie obrazy lekko śnieżą, **HUK**, drzwi trzaskają tuż za jego plecami |
| 22 | mocniejszy śnieg na ułamek sekundy, obraz wraca, **K4 już nie działa** |
| 22–30 | „Kurwa! Co to było?!" / „Drzwi. Same." / „…Przeciąg?" i obecny wybór Nowaka (wracaj do roboty / zostań chwilę / nic nie widziałem) z krótkimi odpowiedziami |
| 30–38 | „Czwórka padła. Chujowy sprzęt.", wybór „Ja pójdę." / „Niech ktoś zejdzie." jak dotąd |

- Licznik „Sprawdź 4 kamery" 0/4 i stukanie w obraz zostają. Kto nie stuka, dostaje ponaglenie po ok. 4 s.
- Usuń spokojne „Popatrz na nie chwilę" i ciche uchylanie drzwi. Żeby K4 mogła działać od początku, osoba z piwnicy wiesza najpierw K4, potem K2.
- Gra pilnuje, żeby gracz zobaczył huk: gdy ma powiększoną inną kamerę, sama przełącza na K3 tuż przed nim. Po huku sama wraca do czterech obrazów, żeby było widać martwą K4.

### Część 3: Tomek na K3
- Podpinanie: dłonie i twarz tuż przy szkle, obraz drga, kadr się prostuje. **Teraz twarz jest prześwietlona, widać jasną plamę.** Ma być widać rysy: ogranicz jasność blisko obiektywu.
- Potem naprawdę chodzi: idzie korytarzem, świeci po ścianach, zagląda do pokoju, ogląda się. Nie stoi w miejscu.
- Macha TYLKO po „Pomachaj.", krótko, w marszu albo na chwilę przystając.
- Po huku podskakuje, odwraca się i świeci na drzwi. Stoi tak, dopóki nie dostanie odpowiedzi.

### Część 4: drzwi pokoju 101
- Teraz otwierają się do środka (`into: -1`) i na K3 prawie ich nie widać.
- Mają otwierać się **na korytarz**, zawiasami tak, żeby na K3 było widać całe skrzydło i ciemny pokój za nim. Od początku stoją otwarte szeroko.
- Trzask: bardzo szybki, skrzydło uderza we framugę, sypie się tynk, rama kamery drga. Dźwięk `drzwi-huk` słychać mocno: z góry przez budynek i jednocześnie przez krótkofalówkę, z krótkim przesterowaniem. `zaklocenia` zaczynają się pół sekundy wcześniej.
- Do przyjścia ekipy na piętro drzwi są znowu uchylone. Nikt nie widział, kto je otworzył, i nikt tego nie komentuje.
- Skrzydło nie blokuje korytarza ani ekipy. Przejdź sceny na piętrze, które używają tych drzwi, oraz stare kasety (`room101: 0.35` w `game.js` i `save.js`).

### Część 5: szafa tylko na taśmie
- Na żywo szafa na K4 jest cały czas zamknięta. Na nagraniu K4 (przewijanie), w ostatniej sekundzie przed śniegiem, jest UCHYLONA. Nikt o tym nie mówi. Usuń obecne uchylanie na żywo.

### Część 6: płynność
- Powiększona kamera: 25–30 obrazów na sekundę (teraz 10), bo gra nie rysuje wtedy pokoju. W widoku czterech obrazów kamera z człowiekiem ok. 10–12, puste rzadko.
- Zmierz przy spowolnieniu ×4. Jeśli się nie mieści, zmniejsz rozdzielczość powiększonego obrazu, a nie liczbę klatek.

**Gotowe, gdy:** K4 pada między 20. a 25. sekundą, a całość trwa najwyżej ok. 45 s u gracza, który od razu klika; zapis i wczytanie w środku huku działa; 4 składy. Ktoś, kto nie zna gry (subagent, zrzuty monitora co 0,5 s), mówi: Tomek zamontował kamerę i odszedł, drzwi trzasnęły za nim, czwarta kamera nie działa.

---

## ZADANIE 3: PIWNICA, WROTA I ŚCIANY (v0.20.11)

**Gracz ma poczuć:** ktoś stoi tuż obok mnie, a ja widzę tylko to, co po nim zostało.

**Uwagi Szymona:** „ślady powinny być od razu i na nie kamera nam zbliża, i idziemy to sprawdzić"; „mamy guzik zapal papierosa, postać obraca się w prawo kamerą lekko od drzwi, guzik pojawia się, jak do nich podchodzimy, i wtedy zapalamy papierosa, dźwięk, jakby ktoś nam chuchnął, i gasi się, i słyszymy zgrzytanie pazurami, i widok tych śladów bez rąk, tylko same pazury, np. 3/4 podłużne linie"; „dobrze zrobiony dźwięk, jak chcemy odpalić peta i ktoś nam go zdmuchuje, i przybliżenie na lewo z wcześniejszym dźwiękiem pazurów"; „musi być zbliżenie i gra sama nam to pokazuje, nie gracz"; „tekstury podartych tapet albo plam bardziej nierównomierne, nie w równych odstępach i nie takie same"; „niech poszuka o wyglądzie i strachu, żeby wyglądało to dobrze"; „kiedy próbujemy otworzyć drzwi od sali balowej, wyciągamy do tego rękę, a melodia nie przestaje grać od razu, tylko słyszymy, jakby się oddalała tam w sali balowej".

**Pliki:** `src/cellar.js`, `src/cellarmaker.js`, `src/cellarsound.js`, `src/smoke.js`, `src/hallsound.js` (`song`), `src/arms.js`, `src/textures.js` (`ageWall`), `src/level.js`, `src/dress.js`, `src/content/scenes.js` (`cable`–`hall_song`).

### Część 1: ktoś stał za Tobą (`cable`, `wet_prints`)
Teraz od poprawienia kabla do „Co to jest…" mija 15 s. Nowy przebieg:

| Sekundy | Co się dzieje |
|---|---|
| 0–2 | Gracz poprawia kabel, tyłem do pokoju. Za nim trzy ciche, mokre plaśnięcia bosych stóp (`mokre-kroki`, pojedyncze kroki, trochę wyżej i szybciej, jak dziecko) |
| 2–5 | „Sprawdź, czy teraz widać obraz." / „Jest obraz." |
| 5–6 | Widok sam się odwraca i opada na podłogę. **Tuż za butami gracza dwa małe, mokre ślady, palcami do niego** |
| 6–9 | Widok idzie po kolejnych śladach do szafy |
| 9 | Ostatni ślad jest w połowie pod drzwiami szafy. „Co to jest…" i sterowanie wraca |

- Ruch widoku po śladach już istnieje (v0.20.7): zmień początek śladów, ostatni ślad i skróć przerwy. Nikt nie widzi, jak ślady powstają.
- Gracz idzie do szafy, otwiera ją, jest pusta. Gdy się odwróci, **podłoga jest sucha, śladów nie ma**. Znikają tylko poza wzrokiem. Dzięki temu „Jakie ślady? Nic nie widzę." ma sens.

### Część 2: papieros i pazury (`scratching`, `smoke`)
Usuń osobne drapanie przed papierosem. Pazury słychać tylko raz, tutaj. Usuń ze ściany odciski dłoni.

| Krok | Co się dzieje |
|---|---|
| 1 | Gracz podchodzi do wyjścia z magazynu. Przycisk ✋ „Zapal papierosa". Kto go omija, po ok. 6 s i tak się zatrzymuje i zapala |
| 2 | Widok sam obraca się lekko **w prawo od drzwi**, na czystą ścianę. Papieros w ustach, pstryk, płomień oświetla dłonie i ścianę. Ok. 2 s spokoju, ani śladu na ścianie |
| 3 | **Chuchnięcie** (`chuchniecie`) tuż przy lewym uchu, bardzo blisko. Płomień kładzie się w prawo i gaśnie dokładnie z oddechem |
| 4 | Prawie zupełna ciemność, 1,5–2 s. Jedno pstryknięcie, tylko iskra |
| 5 | **Pazury** (`pazury`, 2,5–3,5 s, powoli, długo) z lewej strony, przy drzwiach |
| 6 | Jeszcze w trakcie dźwięku widok sam odwraca się **w lewo**, latarka sama się podnosi. Gdy dźwięk się kończy, światło pada na ścianę po lewej stronie drzwi: **3–4 długie, równoległe, świeże rysy**. Sypie się z nich tynk |
| 7 | Widok sam zbliża się do rys na ok. 2 s. Zupełna cisza. Sterowanie wraca |
| 8 | Szybki oddech, serce, radio: „Co się dzieje? Słyszę, jak dyszysz." / „Nic. Nic się nie stało." jak dotąd |

- Rysy: 3–4 podłużne linie, lekko nierówne, głębsze na początku, na wysokości ramienia dziecka, jasny tynk w środku. Żadnych dłoni.
- Miejsce: wyjście jest w ścianie x = 14 (z 32–34). Na prawo od niego jest krótki kawałek ściany i narożnik (z 34–35): tam gracz zapala. Na lewo jest ściana, na której dziś są znaki (`MARKS`, z ok. 29,6–31,9): tam pojawiają się rysy.
- Rysy nie mogą być widoczne wcześniej, także na K4 i gdy gracz patrzył na tę ścianę przed papierosem.
- Długość i liczba pociągnięć w dźwięku mają pasować do długości i liczby rys. Dlatego najpierw wybierz fragment nagrania, potem narysuj rysy.

### Część 3: melodia za wrotami (`hall_song`)
- Teraz melodia urywa się nagle 3 m przed wrotami.
- Ma być: gra dalej, gdy gracz podchodzi. Przy wrotach ✋ „Otwórz". Dłoń sięga między taśmami, chwyta złotą klamkę i szarpie dwa razy (`zamkniete-drzwi`). Zamknięte.
- Ok. 1 s po szarpnięciu melodia **zaczyna się oddalać w głąb sali**: jej źródło odsuwa się od wrót o ok. 15 m przez 6–8 s, jest coraz cichsza i bardziej stłumiona, ostatnie nuty ledwo słychać. Nie przyspiesza i nie urywa się w pół nuty.
- „Wyłącz to." Nowak mówi do radia, gdy melodia jeszcze cichnie. Gdy pada „To nie ja. Leży na ladzie.", jest już cisza.
- Kto nie podejdzie albo wyjdzie z holu, dla tego melodia kończy się jak dotąd, ale też przez oddalanie, a nie ucięcie.

### Część 4: ściany
- Przyczyna: `ageWall` tworzy tylko dwie wersje każdej tapety, czystą i zniszczoną, i gra powtarza je co metr. Dlatego plamy są takie same i w równych odstępach.
- **Najpierw poszukaj** (WebSearch, 15–20 minut, zdjęcia i opisy prawdziwych opuszczonych hoteli oraz teksty o tym, co w pustych wnętrzach budzi niepokój). Zapisz 5–8 wniosków w `docs/STRACH.md`. Zdjęć nie kopiuj, rysuj od nowa.
- Tapeta w tle: czysta, z lekkimi różnicami odcienia. Zniszczenia jako osobna warstwa nakładana nieregularnie: 10–14 różnych kształtów w jednym atlasie, różna wielkość, obrót i odbicie, bez dwóch takich samych w jednym widoku.
- Rozmieszczenie ma powód: zacieki pod sufitem i przy rurach, wilgoć w narożnikach i pod oknami, przetarcia przy klamkach i poręczach, jaśniejsze prostokąty po zdjętych obrazach, sadza gęstsza bliżej wrót sali balowej. Długie czyste odcinki, potem skupisko.
- Podarta tapeta ma objętość: odstający, zwinięty płat z cieniem, pod nim starsza tapeta albo tynk.
- W całym hotelu 2–3 miejsca, w których zaciek lub rozdarcie przez chwilę przypomina sylwetkę albo twarz. Subtelnie, nikt tego nie komentuje.
- Najwyżej 2 dodatkowe wywołania rysowania na piętro, tekstury do 512 px. Znak sprayem, rysy, drzwi i kamery zostają czytelne.
- Pokaż w raporcie obraz „przed" i „po": hol, korytarz piętra 1, magazyn.

**Gotowe, gdy:** najazd na ślady zaczyna się ok. 5 s po poprawieniu kabla; rys nie widać przed pazurami; po scenie gracz zawsze może wyjść z magazynu; melodia nigdy nie urywa się nagle; zapis i wczytanie w środku papierosa i przy wrotach działa. Ktoś, kto nie zna gry (subagent, same zrzuty), mówi: ślady małych bosych stóp prowadzą do szafy, ktoś zdmuchnął ogień, na ścianie są ślady pazurów.

---

## NA KOŃCU
1. `npm run soak` raz. Popraw, co znajdzie, wdrożenie poprawki tylko w razie potrzeby.
2. Wypełnij raport.

## RAPORT

| Zadanie | Wersja na stronie | Co zobaczę i usłyszę | Co wyszło słabiej |
|---|---|---|---|
| 1. Dźwięki, brama i drzwi | v0.20.9 | Przy bramie od razu trzy pomysły z latarką i wybór (7 s zamiast 19 s). Noga zaczepia o drut, „Ała! Kurwa, kostka!”, potem kulenie aż do podziału zadań. Krwi na śniegu nie ma. Drzwi hotelu otwierasz własną dłonią, od razu po podejściu, ekipa wchodzi za Tobą i dopiero wtedy jest huk. Od 85. metra do huku 8–20 s krócej. Prawdziwe nagrania drzwi, monitora, zasłon i tła. | Miejsce „z tyłu” słabo widać, bo jest daleko i ciemne. Długi płaszcz Ewy zasłania rozdartą nogawkę. Nagrania wybrane z wykresów, nie ze słuchu. |
| 2. Recepcja i kamery | v0.20.10 | Rozmowa toczy się w marszu, torba ląduje na ladzie, melodia ok. 2 s po Twoim podejściu (było 11 s). Na K3 ktoś wiesza kamerę, widać twarz, potem chodzi i odchodzi. Huk, drzwi trzaskają tuż za nim, chwila śniegu, obraz wraca i K4 już nie działa (20. sekunda zamiast 66.). Całość ok. 43 s zamiast 82. Powiększona kamera rusza się płynnie. Szafa uchylona tylko na taśmie. | Nikt nie skacze ze strachu wyraźnie: podskok na K3 jest mały. Napisy zasłaniają chwilami osobę na korytarzu. Biegnąc prosto do lady, czeka się ok. 3 s. |
| 3. Piwnica, wrota i ściany | v0.20.11 | Dwa mokre ślady tuż za butami, palcami do Ciebie, dalej do szafy; potem znikają. Przycisk „Zapal papierosa”, chuchnięcie, ciemność, pazury, cztery rysy. Dłoń szarpie klamkę wrót, melodia odchodzi w głąb sali. Ściany bez powtarzalnych plam (`docs/sciany-przed-po.jpg`: góra przed, dół po). | Korytarz piętra 1 jest nadal dość czysty. |

**Dźwięki do odsłuchania** (fragment od–do sekundy oryginału; żeby zmienić, napisz np. „klamka: weź 1 s dalej”):

| Dźwięk | Moment | Fragment |
|---|---|---|
| `wiatr` | 5–11 (ulica) | 36–70 |
| `klamka` | 12, podejście do drzwi | 0,36–0,83 |
| `drzwi-skrzyp` | 12, otwieranie | 1,76–2,64, zwolnione |
| `drzwi-huk` | 12, za plecami | 1,88–3,30 |
| `zamkniete-drzwi` | 12, szarpanie wejścia | 0,38–2,24 |
| `cisza-hotelu` | od 12, tło | 36–72 |
| `ekran-start` | 15, włączenie monitora | 0–1,20 |
| `drzwi-huk` | 16, trzask na K3 (z góry i przez krótkofalówkę) | 1,88–3,30 |
| `zaklocenia` | 16, pół sekundy przed trzaskiem | 0,02–0,42 |
| `chuchniecie` | 20, gaśnie płomień | całe |
| `pazury` | 20, w ciemności | ok. 3,2 s, trochę wolniej |
| `zamkniete-drzwi` | 21, wrota sali balowej | dwa szarpnięcia |
| `zaslony` | okno zabite deskami | 7,76–8,26 |

**Test na telefonie**

Zadanie 1 (v0.20.9):
1. Moment 8: idź prosto. Czy bez szukania wiesz, co wybrać?
2. „Przez płot.”: czy widzisz, co się stało w nogę? Czy kulenie nie śmieszy?
3. Podejdź do drzwi hotelu: czy reagują od razu i czy huk za plecami straszy?

Zadanie 2 (v0.20.10):
1. Moment 13: idź do recepcji, raz spokojnie, raz biegiem. Czy na coś czekasz?
2. Moment 15: podłącz monitor i stukaj w kamery. Czy huk straszy? Czy od razu widać, że czwórka nie działa?
3. Przewiń K4 do chwili tuż przed śniegiem. Czy zauważasz szafę?

Zadanie 3 (v0.20.11, w słuchawkach):
1. Moment 18: popraw kabel i nic nie rób. Czy ślady za Tobą straszą? Otwórz szafę i się odwróć.
2. Zapal papierosa przy wyjściu. Czy chuchnięcie jest przy lewym uchu, a pazury z lewej?
3. Moment 21: otwórz wrota sali. Czy melodia odchodzi w głąb? Po drodze popatrz na ściany.

**Do decyzji Szymona**
- `mokre-kroki` (122651, Spleencast) nie ma w Pobranych. Gra ma w tym miejscu dźwięk z kodu. Jeśli chcesz nagranie, pobierz je do Pobranych i napisz „dodaj mokre kroki”.
- Trzy nagrania (`drzwi-huk`, `pazury`, `mokre-kroki`) mają licencję tylko do użytku niezarobkowego. Do wymiany, jeśli gra ma zarabiać.
