# KOLEJKA 3: od piwnicy do sali balowej

Wersja po researchu o strachu (28.12.2026). Zmienione: PROMPT 3, 4, 5 i 6 oraz rozdział „Co wynika z researchu". PROMPT 1 i 2 bez zmian.

Sześć osobnych promptów. Jeden prompt = jedno miejsce w grze = jedno wdrożenie. Między promptami `/clear`.

**Stan** (Claude Code aktualizuje po każdej części: co zrobione, co dalej)

- [ ] PROMPT 1: Tomek, zadania, otwarta kotłownia (`v0.20.12`). Przerwany 28.12.2026: zaczęta część 1 (nieprzetestowana) czeka na gałęzi `etap-v0.20.12`, części 2 i 3 nieruszone.
- [x] PROMPT 2: Ślady, papieros, melodia (`v0.20.13`). Trzy części gotowe 28.12.2026. „Co wynika z researchu” dopisane do `STRACH.md`.
- [x] PROMPT 3: Dłoń na drzwiach (`v0.20.14`). Trzy części gotowe 28.12.2026. Kod: `src/print.js`.
- [ ] PROMPT 4: Kotłownia (`v0.20.15`)
- [ ] PROMPT 5: Wrota (`v0.20.16`)
- [ ] PROMPT 6: Sala balowa (`v0.20.17`)

---

## ZASADY (do każdego promptu)

**Tryb**
1. Pracuj autonomicznie i o nic nie pytaj. Decyzje zapisuj krótko w `docs/DECYZJE.md`. Szymon zgadza się na commit, scalenie z `main` i wdrożenie każdego promptu.
2. Zrób tylko ten prompt, o który prosi Szymon. Nie zaczynaj następnego i nie poprawiaj rzeczy, których prompt nie wymienia.
3. Zanim zaczniesz pisać kod, przeczytaj: ten rozdział, swój prompt, `docs/STRACH.md` i pliki wymienione w prompcie. Nic więcej, dopóki nie jest potrzebne.
4. Prompt opisuje, co gracz ma zobaczyć, usłyszeć i poczuć. Czasy w sekundach są punktem wyjścia: możesz je zmienić o 30%, jeśli scena na tym zyska. Kolejności zdarzeń nie zmieniaj.
5. Gałąź `etap-v0.20.X`, commit i push po każdej części, scalenie `--no-ff`, tag, sprawdzenie wdrożenia. Po przerwie albo limicie: przeczytaj „Stan" i `git log -5`, potem kontynuuj.

**Testy i agenci: czas ma iść w grę, a nie w sprawdzanie**
6. W trakcie pracy uruchamiaj tylko testy zmienionych scen. Pełny `npm run check` raz, tuż przed scaleniem. Gdy coś nie przejdzie, powtórz tylko te testy.
7. `npm run soak` raz w całej kolejce, na końcu PROMPTU 6.
8. Najwyżej 5 nowych testów na prompt i tylko na to, co może zaciąć grę, zgubić zapis albo pomylić kolejność scen. Stare testy, które opisują dawny przebieg, zmień albo usuń.
9. Najwyżej jeden subagent na prompt. Tam, gdzie zmienia się wygląd (PROMPT 3, 4 i 6), dostaje tylko zrzuty i pytanie: „Co widzisz? Co wygląda sztucznie albo jak klocek?". W pozostałych robi krótki przegląd kodu.
10. Jeden arkusz zrzutów na część (najwyżej 12 klatek, 844×390). Najwyżej 2 rundy poprawek. Co wyszło słabiej, wpisz do raportu.
11. Trzy nieudane próby tej samej rzeczy = prostsza wersja, która działa.

**Wygląd i płynność**
12. Mniej niż 100 wywołań rysowania, 30 FPS przy spowolnieniu ×4, tekstury do 512 px, bez nowych bibliotek i bez cieni czasu rzeczywistego. Zmierz w zmienionym miejscu przed i po.
13. „Nie klocek": krawędzie ścięte albo zaokrąglone, rury okrągłe, nic nie powtarza się w równym rytmie, brud i zużycie mają źródło. Szczegół maluj w teksturze i kolorze wierzchołków, bryły scalaj w jedną geometrię.
14. Liczby do strojenia w `src/tuning.js`, teksty w `src/content/pl.js`.

**Historia**
15. Role: `pietro` = osoba, która idzie z graczem (u Szymona był to Tomek), `piwnica`, `baza`. Wszystko ma działać dla wszystkich 4 składów i 3 wejść (A płot, B siatka, C dostawy), z formą męską i żeńską.
16. Kwestie w promptach są robocze, Szymon napisze je sam. Innych dialogów nie zmieniaj.
17. Nikogo obcego nigdy nie widać. Lalek nigdy nie widać w ruchu. Bez głośnych dźwięków, których scena nie zapowiada.
18. Stare kasety mają się wczytać i dać się przejść dalej. Skoki testera (`src/content/moments.js`, `toHall` w `src/game.js`, `docs/MOMENTY.md`) popraw razem ze scenami.

**Co wynika z researchu** (dopisz do `docs/STRACH.md` przy najbliższym prompcie)
- Najmocniej działa czekanie, gdy nie wiadomo, czy i kiedy coś się stanie. Cisza przed zdarzeniem jest ważniejsza niż samo zdarzenie. Gdy masz wątpliwość, wydłuż ciszę i usuń zdarzenie.
- Gracz ma sam zdecydować, że wchodzi. Gra go nie pcha, nie popędza i nie otwiera mu drzwi na oścież.
- Zmiana straszy tylko wtedy, gdy gracz widział wcześniej stan „przed".
- Każde „nic tu nie ma" musi zostawić pytanie. Inaczej jest rozczarowaniem.
- Nie powtarzaj tego samego rodzaju zdarzenia (trzask drzwi, zgaszone światło, śpiew radia).
- Ekipa przyjechała fałszować, więc najpierw tłumaczy wszystko żartem albo podejrzewa siebie nawzajem. To wyjaśnienie kończy się dokładnie przy wrotach.
- W całym fragmencie jest **jeden** głośny skok: uderzenie w PROMPCIE 6. Nigdzie indziej go nie dodawaj.
- Przed odpowiedzią na trudne pytanie zostaw 1,5–3 s ciszy. Napisy nie zasłaniają środka obrazu.

**Dźwięki**
19. Szymon pobiera pliki z Freesound do `C:\Users\szymo\Downloads`. Szukaj po numerze w nazwie, nic tam nie zmieniaj. Tnij jak dotąd (`scripts/sfx.js`, `docs/DZWIEKI.md`, `docs/ASSETS.md`, ekran autorów). Gdy pliku nie ma, zrób dźwięk w kodzie, nie zatrzymuj się i napisz o tym w raporcie.

| Numer | Tytuł, autor | Licencja | Do czego | Prompt |
|---|---|---|---|---|
| 122651 | 110502-017-0722-4_1, Spleencast | CC BY-NC 3.0 | mokre kroki | 2 |
| 326561 | CANDLE BLOW, Bee09 | CC BY-NC 3.0 | zdmuchnięcie i ciche skwierczenie | 2 |
| 729395 | Campfire 01, HECKFRICKER | CC0 | żar w piecu | 4 |
| 483357 | R29-47-Giant Door Creaks and Rattles, craigsmith | CC0 | wrota sali | 5 |

Oba pliki NC oznacz: „wymienić, jeśli gra ma zarabiać".

**Raport na końcu promptu** (krótko, po polsku): co się zmieniło, co wyszło słabiej, numery MOMENTÓW do sprawdzenia, czego brakuje. `STATUS`, `CHANGELOG`, `PLAYTEST` i zmienione zdania w scenariuszu aktualizuj raz, na końcu.

---

## PROMPT 1: Tomek, zadania, otwarta kotłownia (v0.20.12)

**Gracz ma poczuć:** nikt mi nie przeszkadza i zawsze wiem, co mam zrobić.

**Uwagi Szymona:** „Gdy schodzimy do kotłowni, to Tomek zajmuje nam drogę w drzwiach i musimy go przepchnąć"; „bugują się zadania […] pokazuje nam, że mamy sprawdzić kamerę, a sala balowa już jest otwarta, żeby iść do niej"; „ta kotłownia musiała być wcześniej otwarta".

**Pliki:** `src/crew.js`, `src/fear.js`, `src/level.js`, `src/game.js`, `src/content/scenes.js` (od `cable` do `ballroom_walk`), `src/objectives.js`, `src/content/pl.js` (`tasks`).

### Część 1: nikt nie stoi w przejściu
- **Przyczyna:** osoba, która idzie za graczem, zatrzymuje się tuż za nim. W pokoju z jednym wyjściem staje więc w drzwiach albo zaraz za nimi. Gdy gracz na nią wchodzi, `live()` odsuwa ją prosto przed niego, więc cofa się razem z nim.
- Gdy gracz wchodzi do pokoju z jednym wyjściem, osoba za nim albo wchodzi i staje w środku z boku drzwi, albo czeka na zewnątrz, co najmniej 1,2 m w bok od przejścia.
- Gdy gracz idzie na kogoś, ta osoba robi krok **w bok**. Cofa się dopiero wtedy, gdy z boku nie ma miejsca. W wąskim przejściu przepuszcza gracza, zanim ten jej dotknie.
- Gdy gracz się odwraca, nikt nie stoi mu twarzą w twarz bliżej niż 1 m.
- Dotyczy całego hotelu, nie tylko kotłowni.

### Część 2: kotłownia otwarta przy pierwszym zejściu
- **Przyczyna:** `fear.js` zamyka drzwi, gdy tylko padnie K4 (`flags.k4 === 'snow'`), czyli zanim gracz zejdzie na dół.
- Przy pierwszym zejściu drzwi stoją otworem. Można wejść: ciemno, cicho, zwykły zimny piec. Bez szronu, popiołu i korony. Nikt tego nie komentuje i nie ma tu zadania.
- Drzwi zamykają się bez dźwięku, gdy gracz po papierosie wyjdzie z piwnicy na parter. Odkrywa to dopiero, gdy wraca do ognia.
- Popraw skoki testera, które ustawiają `boiler: false` za wcześnie.

### Część 3: zadania
- **Przyczyna:** `ballroom_open` daje zadanie „cofnij nagranie", choć wrota są już otwarte.
- Od razu po słowach o otwartych wrotach zadanie brzmi „Idź do sali balowej", strzałka pokazuje wrota, a `pietro` i `piwnica` idą z graczem. Nagranie z K2 jest dodatkiem dla tego, kto sam usiądzie do monitora: bez zadania i bez przypominania.
- Przejdź wszystkie zadania od recepcji do wyjścia z sali balowej i odpowiedz przy każdym: czy to naprawdę następna rzecz, którą gracz chce i może zrobić? Czy cel nie jest już spełniony? Czy strzałka prowadzi dokładnie tam? Czy zadanie znika od razu po wykonaniu? Popraw, co nie pasuje, i wypisz to w raporcie.

**Sprawdź testem:** wejście i wyjście z kotłowni i z pokoju 101 z drugą osobą bez zatrzymania; dojście od pieca do sali bez siadania do monitora; stara kaseta z zadaniem „cofnij nagranie".

---

## PROMPT 2: Ślady, papieros, melodia (v0.20.13)

**Gracz ma poczuć:** ktoś mały przeszedł obok mnie, stoi tuż przy mnie w ciemności, a potem spokojnie odchodzi.

**Uwagi Szymona:** „jeden się pojawia przy nas, potem je słyszymy, i pojawiają się kolejne po kolei"; „papieros faktycznie się odpala […] jak ktoś zdmuchuje […] te pazury też muszą trochę bardziej zbudować ten strach"; „powinna się oddalać z perspektywy, przestrzenią, ktoś daleko tam odchodził z tym dźwiękiem".

**Pliki:** `src/cellar.js`, `src/cellarmaker.js`, `src/cellarsound.js`, `src/smoke.js`, `src/hallsound.js` (`song`), `src/audio.js`, `src/tuning.js` (`cellar`), `src/content/scenes.js` (`cable`, `wet_prints`, `smoke`, `hall_song`).

### Część 1: ślady po kolei
- **Przyczyna:** wszystkie ślady pojawiają się naraz, a trzy ciche plaśnięcia słychać wcześniej, przy kablu. Na zrzutach ślady wyglądają jak ciemne kropki.
- Przebieg od chwili, gdy wraca obraz z K4:
  - **0 s:** jedno mokre plaśnięcie tuż za plecami.
  - **0,8 s:** widok sam odwraca się i opada na pierwszy ślad: bosa, dziecięca stopa, palcami do gracza. 1,5 s ciszy.
  - **Potem:** plask i drugi ślad, dalej od gracza. Cisza 1,2 s. Plask, trzeci. Odstępy coraz krótsze (od 1,2 do 0,35 s), każdy dźwięk dokładnie z miejsca swojego śladu, coraz dalej. Latarka idzie za nimi i ledwo nadąża.
  - **Przy szafie:** ostatni ślad, 1,5 s zupełnej ciszy, potem drzwi szafy cicho skrzypną i uchylą się o 2–3 cm. Nic więcej.
- Całość 8–10 s. Potem gracz odzyskuje sterowanie i mówi to, co dotąd.
- Ślady o ok. 25% większe, wyraźny kształt stopy z palcami, mokry połysk w latarce. Pierwsze trzy mają być od razu rozpoznawalne na zrzucie 844×390.
- To jedyne miejsce w hotelu, gdzie coś pojawia się na oczach gracza. Zapisz ten wyjątek w `docs/STRACH.md`.
- Przy kablu zostaje najwyżej jedno bardzo ciche plaśnięcie.
- Dźwięk 122651: wytnij 3–4 różne kroki i zmieniaj je, żeby się nie powtarzały.

### Część 2: papieros i pazury
- **Przyczyna:** papieros nigdy się nie zapala, a pazury zaczynają się 2 s po zdmuchnięciu i trwają 3 s jednym ciągiem.
- Przebieg:
  - **0–2 s:** papieros w ustach, zapalniczka, płomień.
  - **2–5 s:** płomień dotyka papierosa, gracz się zaciąga, końcówka rozżarza się i oświetla palce. Wydech, dym. Pierwszy spokojny moment od dawna.
  - **5,8 s:** ktoś dmucha tuż przy lewym uchu. Płomień kładzie się w prawo i gaśnie, cicho skwierczy. Zostaje **tylko czerwony punkt żaru**.
  - **do 9,4 s:** cisza. Gracz wstrzymuje oddech. W połowie jedno pstryknięcie: iskra na ułamek sekundy pokazuje ścianę po lewej, **czystą**.
  - **9,4 s:** jedno krótkie skrobnięcie, ok. 3 m w lewo.
  - **10,9 s:** drugie, bliżej i dłuższe. Sypie się tynk. Żar zaczyna drżeć.
  - **12,6 s:** żar gaśnie z cichym sykiem, jakby ktoś ścisnął go palcami. Zupełna ciemność.
  - **13,4 s:** długie, głośne pociągnięcie, które przechodzi z lewej strony za plecami aż na wprost. Urywa się w pół ruchu.
  - **1,2 s absolutnej ciszy.** Potem latarka się podnosi: cztery świeże rysy tam, gdzie przed chwilą ściana była czysta. Dalej oddech i serce jak dotąd.
- Zgaszony papieros zostaje w ustach do końca, potem gracz go wyrzuca. Nic nie znika nagle.
- Dźwięki: zdmuchnięcie i skwierczenie z 326561. Krótkie skrobnięcia wytnij z 408212 (jest w Pobranych) i z `docs/dzwieki-na-pozniej/`, każde inne. Długie pociągnięcie ma być najgłośniejsze w całej scenie, ale cichsze niż huk drzwi wejściowych.

### Część 3: melodia odchodzi
- **Przyczyna:** źródło naprawdę się oddala (15 m w 7,5 s), ale kod jednocześnie je ścisza i mocno tłumi. Razem brzmi to jak skręcenie głośności.
- Przy **pierwszym szarpnięciu** melodia urywa się w pół nuty, jakby ktoś usłyszał gracza. 1 s ciszy.
- Potem gra dalej, ale już z głębi, i odchodzi tempem idącego dziecka (ok. 1,3 m/s) przez ok. 15 s. Lekko przesuwa się w lewo i w prawo, żeby w słuchawkach było słychać ruch.
- Bez sztucznego ściszania: cichnie tylko od odległości. Im dalej, tym więcej echa sali i mniej wysokich tonów. Na końcu ledwo ją słychać i urywa się w pół nuty.
- Kto nie podejdzie do wrót: melodia odchodzi tak samo, tylko bez urwania na początku.

**Zrzuty:** pierwszy ślad, trzeci ślad, cały szlak, żar papierosa w ciemności, iskra i czysta ściana, rysy.

---

## PROMPT 3: Dłoń na drzwiach (v0.20.14)

**Gracz ma poczuć:** to się jeszcze nie stało, a już tu jest.

**Uwaga Szymona:** „jest tam ręka z krwią, musimy spytać, co to jest za ręka. Musimy coś wymyślić, że to jest przerażające".

**Pomysł:** krwawy odcisk pasuje idealnie do dłoni osoby, która stoi obok gracza. Ta osoba ma czyste ręce i ani jednego zadrapania. Później, po upadku ze strychu, gracz znajduje przy smudze krwi taki sam odcisk. Hotel, tak jak gazeta wydrukowana przed pożarem, wie wcześniej.

**Pliki:** `src/fearmaker.js` (`smearOfBlood`), `src/fear.js` (`stain`, `to_blood`), `src/content/scenes.js` (`boarded_window`, `landing`), `src/fall.js`, `src/fallmaker.js`, `src/hall.js`, `src/figure.js`, `src/content/pl.js`.

### Część 1: odcisk
- Teraz to rozmazana plama i widać ją tylko po wejściu przez płot. Ma być we **wszystkich trzech** wejściach.
- Na wewnętrznej stronie drzwi, na wysokości barku: wyraźna dłoń dorosłego, cztery palce i kciuk. **Mały palec krzywy**, odgięty w bok. Od dłoni smuga w dół do klamki, na klamce krew, jedna kropla jeszcze spływa. Świeże i mokre, ale bez makabry.
- Na zrzucie z 1,5 m każdy ma od razu powiedzieć „to jest dłoń".

### Część 2: scena
Po deskach w oknie i po dotychczasowych kwestiach dla wejścia B albo C:
1. Ktoś świeci na drzwi. Zadanie „Podejdź do drzwi".
2. Z bliska: „Na klamce jest krew." Po wejściu A także: „Ja mam rozciętą kostkę, nie rękę. To nie moja krew."
3. Nowak: „To czyja to dłoń?" 2 s ciszy. Ktoś trzeci, z nadzieją: „To farba. Nasza, z torby. Tak?" Nikt się nie śmieje i nikt nie odpowiada.
4. Przycisk ✋ „Przyłóż dłoń". Dłoń gracza zbliża się do odcisku i zatrzymuje 2 cm przed nim. Jest wyraźnie inna. Kto nie naciśnie, po 8 s gra idzie dalej.
5. `pietro`, nieproszony, powoli przykłada swoją. **Pasuje.** Każdy palec, także krzywy mały. Latarki nieruchomieją, milknie wiatr. 3 s ciszy.
6. `pietro`, cicho: „To moja dłoń." Odwraca ją do światła: czysta. „Nie mam nawet zadrapania."
7. Ktoś trzeci: „Odsuń się od tego." 4 s ciszy, potem trzask żaru z dołu, jak dotąd.
- Ruch ramienia może być prosty, ale dłoń ma naprawdę trafić w odcisk. Jeśli po trzech próbach wygląda sztucznie: kamera jest blisko, widać tylko dłoń i przedramię.
- Nikt niczego nie tłumaczy. Odcisk zostaje do końca gry, przy kolejnych przejściach jest już zaschnięty i ciemny.

### Część 3: spłata po upadku
- Na podeście, przy początku smugi krwi, na ścianie: ten sam odcisk, ta sama wysokość, ten sam krzywy palec. Użyj tej samej tekstury.
- Nowak, tylko gdy na niego poświeci: „Ten sam palec." Bez zadania i bez podpowiedzi.

**Subagent dostaje zrzuty:** odcisk z 1,5 m, dłoń gracza przy odcisku, dłoń `pietro` na odcisku, odcisk na podeście.

---

## PROMPT 4: Kotłownia (v0.20.15)

**Gracz ma poczuć:** za tymi drzwiami ktoś się pali i woła o pomoc. A potem: ktoś zamknął te dzieci specjalnie.

**Uwagi Szymona:** „ta kotłownia potem wygląda strasznie do dupy. Ona wygląda jakoś tam podświetlona"; „ten wątek z kotłownią i z ogniem […] nic nam nie daje, musimy go rozbudować"; „musimy też znaleźć dźwięk żarzenia się".

**Pomysł:** ogień prowadzi gracza do klucza. W popiele leży złoty, okopcony klucz do sali balowej. Ktoś zamknął wrota z dziećmi w środku i wrzucił klucz do pieca. Z radia wiadomo, że drzwi były zablokowane, a teraz wiadomo, że ktoś to zrobił. To nie jest przedmiot do używania: nie ma ekwipunku i nic nim nie otwieramy.

**Pliki:** `src/fearmaker.js` (`FURNACE`, `ASH`, `frost`, `crown`, `fan`), `src/fear.js`, `src/fearsound.js`, `src/props.js` (piec), `src/textures.js`, `src/content/scenes.js` (`embers`, `child_hands`, `boiler_open`, `cold_furnace`), `src/tuning.js` (`fear`).

### Część 1: wygląd
- **Przyczyna:** szron na drzwiczkach jest jaśniejszy niż wszystko dookoła i wygląda jak świecąca ramka. Pokój jest prawie pusty, a piec to gładki walec.
- Najpierw obejrzyj w sieci kilka zdjęć starych polskich kotłowni z lat 70. i 80. i zapisz w 5 zdaniach, z czego składa się ich wygląd. Zdjęć nie wkładaj do gry.
- Ma być: duży żeliwny piec z nitami, ciężkie drzwiczki na zawiasach z zasuwą, popielnik, manometr, zawory. Grube rury w obdartej otulinie idą pod sufitem. Hałda węgla w rogu, szufla oparta o ścianę, wiadro, popękana posadzka, zaciek pod oknem piwnicznym zabitym blachą.
- Sadza zbiera się nad drzwiczkami i pod sufitem. Najciemniejsze miejsce w piwnicy, ale kształt pieca czytelny w latarce.
- Szron: tylko cienki, matowy nalot przy szparach, **nigdy jaśniejszy niż ściana obok**.
- To samo pomieszczenie przy pierwszym zejściu (drzwiczki zamknięte, bez popiołu na podłodze) i przy drugim.
- Najwyżej 6 nowych wywołań rysowania.

### Część 2: droga do drzwi
- W holu żar ledwo słychać. Na schodach wyraźnie. W magazynie słychać już ogień, a spod drzwi bije drgające, pomarańczowe światło i sączy się trochę dymu.
- **Ok. 4 m od drzwi:** pod trzaskiem ognia słychać pięści. Małe, od środka, w blachę. Trzy nierówne serie, coraz szybsze.
- **1 m od drzwi:** pięści milkną. Ogień dalej huczy.
- ✋ „Otwórz": dłoń dotyka klamki, syk, gracz ją cofa. „Kurwa, gorące!"
- ✋ „Otwórz" drugi raz: szarpnięcie, drzwi puszczają i **w tej samej chwili gaśnie światło i dźwięk**. 1,5 s zupełnej ciszy, tylko latarka.
- Dźwięk ognia: 729395. Był nagrany w metalowej feldze, więc pasuje do pieca. Pętla 20–30 s bez słyszalnego szwu.

### Część 3: w środku
1. `pietro` wchodzi za graczem i staje z boku drzwi (PROMPT 1), nigdy w przejściu.
2. Drzwiczki pieca, które za pierwszym razem były zamknięte, są uchylone. W popiele nadpalona papierowa korona, a pod nią coś złotego.
3. `pietro` dotyka pieca: „Zimny jak lód."
4. ✋ „Sięgnij do popiołu". Dłoń wchodzi w popiół i jeden węgielek rozżarza się na sekundę, jakby ktoś wziął wdech. Gaśnie.
5. Klucz w dłoni przed oczami, duży, złocony, okopcony, z tym samym ornamentem co wrota sali. Nowak: „Jest ciepły."
6. `pietro`: „Ten sam wzór jest na wrotach sali." 2 s. Nowak: „Ktoś je zamknął na klucz. I wrzucił go tutaj." 3 s. `pietro`: „Jak one były w środku?" Nikt nie odpowiada.
7. Gracz chowa klucz i się odwraca. Dopiero teraz widzi ścianę wokół drzwi od środka: dziesiątki **małych dłoni z sadzy**, nisko, każda ze smugą w dół. Za pierwszym razem ich tu nie było. Bez dźwięku, bez słowa, bez zadania.
8. Zadanie „Wróć do reszty". Zapis gry.
- **Bez rozczarowania:** gdy gaśnie ogień, gracz ma zostać z pytaniem, kto walił w drzwi. Dlatego w środku nikt nie mówi „nic tu nie ma", a pierwszą kwestią jest dopiero ta o zimnym piecu, po ok. 5 s ciszy.
- Kto zszedł sam, mówi kwestie sam do siebie albo przez krótkofalówkę. Kto ucieknie, zanim wyjmie klucz, ma zadanie i strzałkę z powrotem.

**Subagent dostaje zrzuty:** kotłownia za pierwszym razem, światło pod drzwiami, piec z popiołem, klucz w dłoni, ściana z dłońmi.

---

## PROMPT 5: Wrota (v0.20.16)

**Gracz ma poczuć:** wrota są uchylone, nikt mi nie każe wejść, a ja nie chcę. To ma być najwyższe napięcie przed salą.

**Uwagi Szymona:** „ktoś się przebiegnie, coś zobaczymy u góry […] i potem dopiero zobaczymy, że te drzwi się otwierają"; „ta taśma musi być rozerwana […] kamera na chwilę zabluruje, potem taśma zostaje zerwana, ktoś o tym mówi i potem drzwi się otwierają, też jakiś dźwięk do tego".

**Pomysł:** zamek we wrotach przekręca się od środka, choć klucz jest w kieszeni gracza. Wrota uchylają się tylko na szparę. Pchnąć je musi gracz.

**Pliki:** `src/fear.js` (`gates_due`), `src/haunt.js`, `src/omens.js`, `src/level.js` (`dressGates`, `GATE_LOOKS`), `src/objectives.js`, `src/render.js`, `src/hallsound.js`, `src/monitor.js`, `src/content/cameras.js` (`gates_open`), `src/content/scenes.js` (od `cold_furnace` do `ballroom_alone`).

### Część 1: stan „przed"
- Dziś jedna taśma zwisa już dużo wcześniej (wygląd `torn` i następne). Do tej sceny **obie taśmy mają być całe i napięte** przy każdym przejściu przez hol, także gdy gracz szarpie wrota i podnosi gazetę.
- Gracz musi je wcześniej dobrze zobaczyć: przy szarpaniu wrót latarka oświetla napis na taśmie.

### Część 2: przebieg
Zaczyna się, gdy gracz po kotłowni wchodzi na schody do holu. Zdarzenia uruchamia miejsce i kierunek patrzenia, a czas tylko zapasowo.
- **Schody:** strzałka znika i nie wraca aż do progu sali. Zostaje samo zadanie „Wróć do reszty".
- **0–12 s w holu:** wiatr i budynek powoli cichną do zera. Nic się nie dzieje. Słychać tylko kroki i oddech.
- **12 s:** nad głową, na galerii, ktoś mały przebiega z lewej na prawą. **Tylko bose kroki i kurz**, który sypie się w światło latarki. Bez cienia i bez postaci.
- **15 s:** `pietro` świeci w górę: „Kto tam jest?" `baza`, po 2 s: „Na jedynce nikogo nie ma."
- **20 s:** obraz raz traci ostrość na ok. 1,4 s, dźwięk robi się głuchy. W środku tej chwili od strony wrót słychać **krótki trzask zrywanej folii**.
- **22 s:** ostrość wraca. Obie taśmy zwisają zerwane, jedna jeszcze się kołysze.
- **24 s:** `baza`: „…Kto zerwał taśmę?" Nowak: „Któreś z was?" `pietro`: „Byłem z tobą na dole." / „Byłam z tobą na dole." 4 s ciszy.
- **Ok. 32 s:** **zamek przekręca się od środka. Dwa razy, powoli.** 2 s. Nowak: „Klucz mam w kieszeni."
- **Ok. 37 s:** prawe skrzydło uchyla się na szparę, ok. 15 cm, z jednym cichym stęknięciem drewna. Za szparą czerń. **I koniec.** Nic więcej się nie dzieje.

### Część 3: decyzja gracza
- Nikt nie wydaje polecenia. `pietro`: „Ja tam pierwszy nie wchodzę." / „Ja tam pierwsza nie wchodzę." `piwnica` przychodzi z bazy i staje obok.
- Zadanie zmienia się po cichu na „Zajrzyj do sali balowej", bez dźwięku i bez strzałki.
- Przy wrotach ✋ „Pchnij". Dłoń na złotej gałce, skrzydło rusza ciężko i długo skrzypi (483357, wolne otwieranie). Szybkość zależy od gracza: może przestać w połowie i patrzeć przez szparę w ciemność.
- Kto stoi 20 s: `piwnica`: „Z tyłu sali jest wyjście ewakuacyjne." To powód, żeby wejść, a nie rozkaz. Po 45 s wraca strzałka, żeby nikt się nie zgubił.

### Zasady sceny
- Gracz cały czas może chodzić i się rozglądać. Kto nie patrzy na wrota, tego przyciąga dźwięk. Dopiero po 6 s widok raz, miękko, obraca się w ich stronę.
- Kto pobiegnie prosto do bazy: scena czeka i rusza, gdy wróci do holu.
- Zadanie „cofnij nagranie" znika całkiem. Kto sam usiądzie do monitora, zobaczy na taśmie z K2 dwie sekundy śniegu: przed nim taśmy są całe, po nim zerwane. Nikogo w kadrze.
- Szpara: wrota mogą mieć stan pośredni (liczba zamiast tak/nie, jak `room101`). Ekipa nie przechodzi przez uchylone wrota przed graczem.
- Nieostrość zrób w shaderze ekranu, tanio: kilka próbek i tylko wtedy, gdy trwa. Tylko raz w całej grze.
- Późniejsze przebiegnięcie na piętrze (`ran_2`) dostaje cień jak teraz, więc oba momenty się różnią.
- Zamek wytnij z 710510 (jest w Pobranych) i zwolnij, żeby brzmiał jak duży klucz. Taśma z kodu.

**Sprawdź testem:** scena rusza raz, przy każdej drodze gracza; stara kaseta z `gates_due`, z `torn` albo z otwartymi wrotami; zapis między szparą a pchnięciem; od pieca do sali nie ma zadania, które prowadzi gdzie indziej.

**Zrzuty:** całe taśmy, kurz w świetle, zerwane taśmy, szpara z 4 m i z 1 m, dłoń na gałce.

---

## PROMPT 6: Sala balowa (v0.20.17)

**Gracz ma poczuć:** najpierw „tam stoi dziecko", potem „coś się tu nie zgadza", na końcu „uciekajmy".

**Uwaga Szymona:** „Na razie jakoś tak nie dygam. Musimy w ogóle jakieś takie elementy grozy dodać".

**Pliki:** `src/ballroom.js`, `src/ballsound.js`, `src/dolls.js`, `src/content/dolls.js`, `src/haunt.js`, `src/dress.js`, `src/handwriting.js`, `src/content/scenes.js` (`ballroom_dolls`, `fire_exit`, `balloon`, `doll_turned`, `half_end`), `src/tuning.js` (`ballroom`).

### Część 1: ciemność i „to dziecko"
- **Przyczyna:** już z progu widać scenę, czerwony balon i lalki. Nie ma czego szukać.
- Widać najwyżej 4–5 m, tyle, ile oświetli latarka. Oczy przyzwyczajają się powoli. Lalki wyłaniają się **pojedynczo**. Scenę i balon widać dopiero spod sceny.
- Za progiem urywa się cały dźwięk holu. Zostaje echo dużej sali, kroki po konfetti, oddechy i kryształy żyrandola.
- **Ok. 12 s:** na granicy światła stoi ktoś mały w hełmie strażaka, twarz w cieniu. `pietro`, łagodnie: „Hej… Nie bój się. Nic ci nie zrobimy." Podchodzi, pochyla się, świeci w twarz. **Szmaciana lalka.** Cofa się bez słowa. 3 s ciszy. `piwnica`: „To lalka. To tylko lalka."

### Część 2: liczenie
- `baza` przez radio, żeby rozładować ciszę: „Policzcie je. Przyda się do materiału."
- Gracz idzie i świeci, latarki znajdują następne: kółko taneczne, księżniczkę, stół. `piwnica` liczy półgłosem. To daje graczowi zajęcie i powód, żeby każdej się przyjrzeć.
- Przy stole `piwnica` podaje liczbę **o jeden mniejszą** niż prawdziwa. `pietro`, po chwili, podaje prawdziwą. „Policz jeszcze raz." Nikt nie liczy. Nie wyjaśniaj tego.
- **Dla uważnych, bez podpowiedzi:** na końcu stołu cztery wolne krzesła i cztery czyste talerze. Przy każdym karteczka pisana dziecięcą ręką: trzy imiona ekipy i NOWAK. Czyta się je dopiero z bliska. Tylko gdy gracz na nie poświeci, Nowak: „…Skąd oni to mają?"
- Potem ok. 20 s bez żadnego zdarzenia: droga na scenę obok chłopca z balonem.

### Część 3: jedyny skok
- Za kurtyną wszyscy stoją tyłem do sali i próbują otworzyć zaspawane drzwi. Trzy wybory zostają jak teraz.
- Po ostatnim uderzeniu gracza echo cichnie, 2 s ciszy. Wtedy **ktoś uderza z drugiej strony. Raz, dużo mocniej niż oni.** Blacha się wygina, sypie się tynk, obraz podskakuje, ekipa odskakuje.
- To najgłośniejszy dźwięk w tym fragmencie, ale nie może trzeszczeć ani boleć w słuchawkach.
- **5 s zupełnej ciszy.** Nikt się nie rusza. `pietro`, szeptem: „Zaspawane. Ktoś je zaspawał."
- Dopiero teraz, za plecami, cichy pisk balonu. Dalej jak dotąd: balon jest pod sufitem.

### Część 4: wyjście
- Gdy gracz wychodzi zza kurtyny, **wszystkie lalki, które oświetli, mają głowy zwrócone w stronę sceny**. Na niego. Nic się nie rusza, nic nie słychać. Zmiana dzieje się, gdy kurtyna zasłania salę, więc nikt jej nie widzi. Lalka, której głowa nie da się tak obrócić, może obrócić się cała. Najwyżej trzy zostają jak były.
- 2 s ciszy. `pietro`, szeptem: „Wychodzimy. Teraz." Od tej chwili gracz może biec, a strzałka pokazuje wrota. Droga prowadzi między lalkami. Żadna się nie rusza.
- To zastępuje scenę z jedną obróconą księżniczką.
- **W holu:** K2 odzyskuje obraz. `baza` przez radio, spokojnie: „Widzę was." 1,5 s. „Kto idzie za wami?" Gracz się odwraca: wrota, czerń, nikogo. 3 s ciszy i koniec pierwszej połowy, jak dotąd.

### Czego nie robić
- Bez gaszenia latarek (należy do pokoju 102) i bez śpiewu wszystkich krótkofalówek (należy do drogi na strych).
- Wrota się nie zatrzaskują: trzask drzwi był już dwa razy.

### Na końcu kolejki
- `npm run soak` raz.
- Przejdź od gazety do końca pierwszej połowy dwoma składami i zapisz w raporcie tabelę: minuta, co się dzieje, napięcie 1–5. Między mocnymi momentami ma być co najmniej 40 s oddechu. Jeśli gdzieś go brakuje, wydłuż ciszę albo usuń słabsze zdarzenie.

**Sprawdź testem:** liczba w kwestii zgadza się z liczbą lalek w sali; obrócone głowy zostają po wczytaniu kasety; każdy z trzech wyborów przy drzwiach kończy się uderzeniem i balonem.

**Subagent dostaje zrzuty:** próg sali, mały strażak na granicy światła, jego twarz, stół z karteczkami, wygięta blacha, widok zza kurtyny.
