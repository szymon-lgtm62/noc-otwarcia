# Głosy: wszystkie kwestie do nagrania

Każda kwestia ma **id**. Nagraj ją (np. w ElevenLabs), zapisz jako `public/assets/voice/<id>.mp3` i dopisz id do listy w `public/assets/voice/index.json`, np. `["c1_stuck", "c3_upstairs"]`. Gra odtworzy nagranie zamiast trzasków; napisy zostają. Bez nagrania gra puszcza stłumiony szum radia.

Wskazówki ogólne: to krótkofalówka z 1999 roku. Nagrywaj „czysto”: trzaski i filtr radia dodaje gra. MP3 mono, 64–96 kb/s wystarczy. Kwestie mówione są do reportera (gracza).

Skład domyślny (do czasu prologu z wyborem ekipy): postacie nr 1, 3 i 6 z `docs/SWIAT.md`. Teksty są w `src/content/pl.js` (`radio.lines`), przypisane do id postaci, więc przy innym składzie dopiszemy kwestie pozostałych postaci.

## Postacie
- **c1: Realizatorka.** Kobieta ok. 35 lat. Głos spokojny, rzeczowy, lekko zachrypnięty od papierosów i zmęczenia. Tempo średnie. Racjonalizuje wszystko; strach słychać tylko w krótkich pauzach.
- **c3: Dźwiękowiec.** Chłopak ok. 23 lat. Głos jasny, nerwowy, mówi szybko i trochę za dużo, często szeptem do mikrofonu. Przy strachu głos się łamie.
- **c6: Kierowca.** Mężczyzna ok. 45 lat. Głos niski, powolny, z lekkim pomorskim zaśpiewem. Przesądny, mruczy pod nosem, zdania kończy westchnieniem.

## Kwestie (w kolejności, w jakiej padają w grze)

| id | postać | tekst | jak powiedzieć |
|---|---|---|---|
| `c1_stuck` | Realizatorka | Słyszałeś ten huk? Drzwi się zatrzasnęły i nie chcą puścić. Stary budynek, przeciąg. Szarpiemy dalej. Ty rób swoje, listę ujęć masz w notesie. | zirytowana, szarpie drzwi (wysiłek w głosie), na końcu rzeczowo |
| `c6_notGoingIn` | Kierowca | Ja tam nie wchodzę. Mówiłem w busie: złe miejsce. Moja babka by tu nawet nie splunęła. | uparty, ponury |
| `c3_upstairs` | Dźwiękowiec | Halo? Halo, słychać? Wszedłem tylnym wejściem od kuchni, zanim się zatrzasnęło. Jestem na pierwszym piętrze, rozkładam mikrofony. Zimno tu jak… jak nie wiem co. | podekscytowany, zmarznięty, szczęka zębami |
| `c1_firstShot` | Realizatorka | Jest pierwsze ujęcie? Dobrze. Spokojnie, bez biegania. Mamy całą noc. | ciepło, uspokajająco |
| `c3_clapping` | Dźwiękowiec | Słyszysz to? Ktoś na dole klaszcze. Jedna osoba. Powoli. To u ciebie? | szept, coraz ciszej, przestraszony |
| `c1_count23` | Realizatorka | Dwadzieścia trzy? W wycinku z gazety było dwadzieścia dwa manekiny. Ktoś dostawił. Albo gazeta się pomyliła, jak zwykle. | lekceważąco, ale z cieniem niepewności |
| `c3_countAgain` | Dźwiękowiec | Policz jeszcze raz. Proszę cię. Policz jeszcze raz. | błagalny szept, prawie płacz |
| `c1_miscounted` | Realizatorka | Za pierwszym razem źle policzyłeś. Zdarza się. Ciemno jest. | zbyt szybko, jakby przekonywała samą siebie |
| `c6_bell` | Kierowca | Coś dzwoniło? Przez twoje radio słyszałem dzwonek. Taki jak w recepcji… Hotel jest pusty, prawda? | niepewny, ciszej na końcu |
| `c3_footsteps` | Dźwiękowiec | Pod podłogą coś chodzi. Ciężko. Jakby ktoś bardzo gruby w za dużych butach. Jesteś w kuchni? | szept, napięty, przerwy między słowami |
| `c1_battery` | Realizatorka | Pilnuj baterii. Bez kamery nie ma materiału, a bez materiału nie ma premii. | rzeczowo, z nutą ironii |
| `c3_room214` | Dźwiękowiec | Słuchaj… tu na górze, pod drzwiami dwieście czternaście, jest jasno. Ktoś tam jest. Słyszę telewiz | szept, przerażenie narasta; ZDANIE URWANE w połowie słowa „telewizor” |
| `c1_howManyShots` | Realizatorka | Jak idzie? Ile masz ujęć? | zwyczajnie, jakby nic się nie stało (to celowe) |
| `c1_tenToMidnight` | Realizatorka | Za dziesięć północ. Kończ ujęcia i wracaj do holu, do recepcji. | stanowczo, ale z napięciem |
| `c6_midnight` | Kierowca | O północy w takich miejscach się nie chodzi. Mój stary zawsze mówił: o północy nie liczy się do trzech. | ponuro, jak przysłowie |
| `c1_wrapUp` | Realizatorka | Mamy wszystko. Wracaj do holu. Spróbujemy jeszcze raz z tymi drzwiami. | ulga, zmęczenie |
| `c6_idleKid` | Kierowca | Obiecałem młodemu, że będę na śniadanie. Trzeci raz w tym miesiącu obiecuję. | smutno, cicho, z uśmiechem w głosie |
| `c1_idleSon` | Realizatorka | Mój syn by się teraz z nas śmiał. Dorośli ludzie, a boją się manekinów. | czule, potem śmiech przez nos |
| `c3_idleMum` | Dźwiękowiec | Mama mówiła, żebym nie brał tej roboty. Ale za noc płacą podwójnie, no to… | nerwowy żart, za szybko |

## Kiedy padają
- Po scenie wejścia: `afterEntrance` (trzy kwestie). Pierwsze ujęcie: `firstShot`. Pierwsze wejście do sali balowej: `ballroomEnter`.
- Liczenie widowni: `count23`, potem `count24`. Dzwonek recepcji: `bell`. Bombel zaczyna polować: `bombelAwake`. Słaba bateria: `lowBattery`.
- 23:39: `cut2339` (urwane o 23:40, radio milknie na 10 s), potem `after2340`. 23:50: `midnight`. Koniec Aktu I: `wrapUp`.
- W ciszy (co ok. 2,5 min): `idle1`, `idle2`, `idle3` (ludzkie szczegóły, żeby gracz się przywiązał).
