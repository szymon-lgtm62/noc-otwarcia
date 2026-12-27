# KOLEJKA NA NOC

Pięć zadań, po kolei: momenty i notatki, plan i wejście, kamery i strzałka, piwnica i okno, napisy z kamery.

**Stan:** wszystkie pięć zadań wdrożone. Dalej: `docs/KOLEJKA-2.md`. `soak` raz na jej końcu.

- [x] Zadanie 1: Momenty i notatki (`etap-momenty`, tag `v0.20.4-momenty`)
- [x] Zadanie 2: Plan i wejście (`etap-v0.20.5`, tag `v0.20.5`)
- [x] Zadanie 3: Kamery i strzałka (`etap-v0.20.6`, tag `v0.20.6`)
- [x] Zadanie 4: Piwnica, gazeta, okno (`etap-v0.20.7`, tag `v0.20.7`)
- [x] Zadanie 5: Napisy z kamery (`etap-v0.20.8`, tag `v0.20.8`)

### Notatki
- Laptop: testy puszczać porcjami po 8 zestawów z `AT_ONCE=2` (`node scripts/check.js "nazwa" …`), bo pełny `npm run check` w tle został raz zatrzymany z braku pamięci.

---

## ZASADY DLA CAŁEJ NOCY

**Tryb**
1. Szymon śpi. Pracuj autonomicznie, myśl bardzo dokładnie (ultrathink). O nic nie pytaj: wybierz najprostsze rozwiązanie zgodne z celem i zapisz je w `docs/DECYZJE.md`.
2. Szymon zgadza się na scalenie z `main` i wdrożenie każdego z pięciu zadań, jeśli testy przechodzą.
3. Zanim zaczniesz, v0.20.4 „Trzy wejścia" musi być scalone, otagowane i wdrożone. Jeśli nie jest, najpierw je dokończ.
4. Jedno zadanie naraz, w podanej kolejności. Nie zaczynaj zadań z `docs/KOLEJKA.md`.

**Zapisywanie pracy**

5. Commit i push po KAŻDEJ części zadania, a przy długiej części co najmniej raz na 30–40 minut, także niedokończone („w toku"). Nic ważnego nie może istnieć tylko w pamięci sesji.
6. Po każdym commicie zaktualizuj linię „Stan" i pola [ ] w tym pliku. Ma z niej wynikać, od czego zacząć po przerwie.
7. Niedokończonego zadania nigdy nie scalaj z `main`.

**Przerwy, limit, streszczenie rozmowy**

8. Po każdej przerwie, po odnowieniu limitu i po streszczeniu rozmowy: przeczytaj `CLAUDE.md`, ten plik, `docs/STATUS.md`, `git status` i `git log -10`. Potem kontynuuj od miejsca z linii „Stan". Nie zaczynaj zadania od nowa i nie powtarzaj zrobionych części.
9. Na początku każdego nowego zadania przeczytaj te pliki od nowa, tak jakby to była nowa sesja.

**Gdy coś nie wychodzi**

10. Najpierw znajdź przyczynę. Po trzech nieudanych próbach tej samej rzeczy wybierz prostszą wersję, która działa, i zapisz to w „Raporcie na rano".
11. Jeśli całe zadanie jest zablokowane, zostaw je na gałęzi, opisz powód i przejdź do następnego od aktualnego `main`.
12. Wdrożenie na GitHub Pages czasem zawodzi za pierwszym razem: uruchom je ponownie, najwyżej 3 razy. Potem sprawdź, że strona naprawdę ma nową wersję.
13. Nie usuwaj i nie wyłączaj testów, żeby przeszły. Nie używaj `git push --force`. Nie kasuj plików spoza projektu.
14. Laptop ma mało pamięci: nie uruchamiaj `check`, `soak` i `build` naraz. Zamykaj przeglądarki i serwery, które sam uruchomiłeś.

**Każde zadanie kończy się tak samo**

15. Zrzuty „przed" i „po" na telefonie 844×390 i komputerze. OTWÓRZ je i oceń: czy coś wisi w powietrzu, przenika, znika albo jest nieczytelne. Popraw co najmniej dwa razy.
16. Testy (zasady Szymona z 27.12.2026, na stałe; zastępują dawny punkt 16):
    1. W trakcie pracy uruchamiaj tylko testy scen i plików, które zmieniłeś.
    2. Pełny `npm run check`: raz na zadanie, tuż przed scaleniem. Po drobnej poprawce powtórz tylko testy, których dotyczy.
    3. `npm run soak`: raz, na końcu całej kolejki. Wcześniej tylko wtedy, gdy zmieniasz zapis gry, wczytywanie albo mechanizm scen.
    4. Jeden przegląd kodu na zadanie. Zrzuty tylko zmienionych miejsc.
    5. Zmiany samych tekstów: testy dialogów i build, bez reszty.
    6. Nie dopisuj testów na drobiazgi wyglądu. Test ma pilnować, żeby gra się nie zacięła, nie zgubiła zapisu i nie pomyliła kolejności scen.
17. Mniej niż 100 wywołań rysowania (biuro i ulica mniej niż 60), 30 FPS przy spowolnieniu ×4. Liczby do strojenia w `src/tuning.js`. Bez nowych bibliotek.
18. Niezależny przegląd kodu przez osobnego subagenta. Popraw potwierdzone uwagi.
19. Moje uwagi z gry (sekcja „Uwagi Szymona") wpisz dosłownie do `docs/PLAYTEST.md`.
20. Zaktualizuj `STATUS`, `CHANGELOG`, `DECYZJE`, a gdy zmieniasz sceny, także `DIALOGI`, `GLOSY`, `PRZEBIEG`, `SCENY` i `MOMENTY`.
21. Scalenie `--no-ff`, tag, push, sprawdzenie wdrożenia, dopisanie do „Raportu na rano".

Wszystkie nowe kwestie są robocze. Poza tym, co jest tu wypisane, dialogów nie zmieniaj: Szymon napisze je sam.

---

## ZADANIE 1: MOMENTY I NOTATKI

**Cel:** Szymon testuje grę i chce w kilka sekund wrócić do dowolnego miejsca, sprawdzić poprawkę i zapisać uwagę. Narzędzie ma być szybkie i proste. Przyda się też do testów kolejnych zadań.

**Uwagi Szymona:** „trzeba dać mi opcje cofania się podczas gry do danego momentu i je sobie podzielić i stworzyć łatwy mechanizm, że jak zapiszę wróć do tego momentu, to cofnie szybko".

**Co już jest:** `toOffice`, `toStreet` i `toHall` z listą `MOMENTS` w `src/game.js` oraz panel `?debug`. Użyj ich, nie buduj drugiego systemu skoków.

**Część 1: lista momentów**
- Jedna lista w danych: numer, krótka polska nazwa, rozdział, dokąd skoczyć, 2–4 słowa kluczowe. Cała gra od menu do ciosu w bunkrze, ok. 35–45 momentów, każdy na początku ważnej sceny.
- Rozdziały: Biuro, Ulica, Płot, Hol, Kamery, Piwnica, Gazeta i okno, Kotłownia, Sala balowa, Piętro i dzieci, Winda i strych, Upadek, Bunkier.
- Numery są stałe. Nowy moment dostaje numer z literą (12a), żeby stare notatki się zgadzały. Zapisz listę w `docs/MOMENTY.md` i dopisz do `CLAUDE.md` zasadę: każdy etap, który dodaje lub zmienia scenę, aktualizuje listę.

**Część 2: ekran „MOMENTY"**
- Otwieranie: klawisz M albo pauza → MOMENTY (telefon). Gra staje.
- Rozdziały i momenty jako duże przyciski, zaznaczone obecne miejsce. U góry pole tekstowe: „wróć 12", „12", „okno", „wróć okno". Wielkość liter i brak polskich znaków nie przeszkadzają. Gdy pasuje kilka, pokaż je do wyboru. Enter = skok.
- Przyciski „Od początku tej sceny" i „Poprzedni moment".
- Skok zachowuje obecny skład ekipy i wcześniejsze wybory, jeśli są znane. Na ekranie można zmienić skład, sposób wejścia przez płot i inne wybory, które zmieniają późniejsze sceny.
- Skok trwa mniej niż 2 s, gdy hotel jest wczytany. Po skoku nic nie zostaje ze starej sceny: dźwięki, napisy, radio, wybory, zaciemnienie, przedmioty w dłoniach.

**Część 3: własne zapisy**
- Klawisz Z albo przycisk „Zapisz to miejsce": dokładny stan w tej chwili, z automatyczną nazwą (numer momentu i godzina). Ostatnie 10 na górze ekranu MOMENTY.
- Samo „wróć" cofa do ostatniego zapisu.
- Zapis zrobiony w środku sceny wraca na początek tego samego kroku.
- Skoki i te zapisy NIE nadpisują zwykłej kasety gracza. Zwykła gra i jej automatyczny zapis działają jak dotąd.

**Część 4: notatki**
- Klawisz N albo pauza → NOTATKA: gra staje, pole tekstowe, Enter zapisuje, Esc zamyka. W czasie pisania klawisze nie sterują grą.
- Do każdej notatki gra dopisuje: numer i nazwę momentu, scenę, miejsce, skład, wersję gry.
- Lista notatek z przyciskami: „Wróć tutaj" (dokładny stan z chwili notatki), „Usuń", „Kopiuj wszystkie" (czysty tekst pogrupowany według momentów, do wklejenia na czacie).
- Notatki przetrwają zamknięcie karty i nową wersję gry. Gdy stary stan nie pasuje do nowej wersji, „Wróć tutaj" skacze do momentu o tym numerze.

**Część 5: kto to widzi**
- W ustawieniach przełącznik „Tryb testera", domyślnie wyłączony, zapamiętany na urządzeniu. Adres z `?debug` też go włącza. Bez niego gracz nie widzi momentów ani notatek, a klawisze M, Z i N nic nie robią.

Prosty wygląd zgodny z menu, teksty w `pl.js`, przyciski co najmniej 48 px, działa na telefonie poziomo z klawiaturą ekranową.

**Sprawdzenie dodatkowe**
- Test skacze do KAŻDEGO momentu, dla 4 składów, i gra dalej 20 s: brak błędów, właściwe miejsce i zadanie, ekipa tam, gdzie powinna. Skoki w przód i w tył, dwa razy pod rząd, w środku rozmowy, wyboru, telefonu i przy monitorze.
- Testy pola tekstowego, zapisów, notatek, pełnej pamięci przeglądarki i tego, że kaseta gracza zostaje nietknięta.

---

## ZADANIE 2: PLAN I WEJŚCIE (v0.20.5)

**Cel:** zanim ekipa wejdzie do hotelu, gracz wie, co niosą i po co. W środku każda czynność ma powód, a gracz sam bierze w niej udział.

**Uwagi Szymona:** „Jak ktoś próbuje wyważyć drzwi, najpierw niech powie, że musimy spróbować je wyważyć, i gracz klika jakiś guzik, żeby myślał, że może je wyważyć"; „spray mamy ze sobą i będzie to zawarte w rozmowie, kiedy idziemy do hotelu"; „musi być rozmowa po pentagramie, że to audio jest dziwne, i wtedy chcemy jak najszybciej to załatwić"; „musi być powiedziane o krótkofalówkach w drodze i musimy coś o nich powiedzieć w hotelu, np. sprawdzić, czy działają, żeby zaznajomić z tym gracza"; „ktoś musi mieć tę torbę w ręce, kiedy idziemy"; „musi być powiedziane o tym planie przed wejściem do hotelu".

**Część 1: torba w ręce**
- Teraz torba leży na ladzie recepcji, zanim ktokolwiek wejdzie (`src/hall.js`, bag).
- Ma być: niesie ją właściciel magnetofonu (Zbyszek, a bez niego Magda) od pierwszej sekundy na ulicy. Torba ma ciężar: ręka wyprostowana, lekkie kołysanie w rytmie kroków, dłoń na uchwytach.
- Przy zapalniczce i trzech wejściach przez płot torba nie znika i nie przeszkadza: na czas pracy obu rąk stoi w śniegu albo trzyma ją ktoś inny, a przez bramę lub dziurę jest podana.
- W holu ta osoba stawia ją na ladzie na oczach gracza (głuchy stuk). Lada jest wcześniej pusta. Dalej torba działa jak dziś.

**Część 2: rozmowa o planie na ulicy**
- Między pierwszą latarnią a człowiekiem w oknie, 6–8 krótkich kwestii w dwóch porcjach, Nowak bierze w nich udział. Możesz połączyć to z rozmową `street_boss`. Nie dokładaj gadania do ciszy przy oknie ani przy bramie.
- Musi paść: w torbie są cztery kamery i akumulator; w hotelu nie ma prądu; za recepcją jest pokój ochrony, zostały tam stare monitory i podepniemy je pod akumulator; każdy ma krótkofalówkę; ktoś ma w kieszeni spray, bo szef chce znaków na ścianach.
- Przykład tonu: „Kamery masz?" / „Cztery. I akumulator, plecy mi wysiadają." / „Po co akumulator?" / „Tam nie ma prądu. W ochronie zostały monitory, podepniemy się." / „Spray?" / „W kieszeni. Szef chce duchów, będzie miał duchy."
- Kto biegnie, i tak musi to usłyszeć przed wejściem. Pasuje do 4 składów i nie kłóci się ze słowami szefa z biura.

**Część 3: wyważanie drzwi** (`door_try`, `ACTS.ram` i `blow` w `src/hall.js`)
- Gracz szarpie klamkę. Ktoś: „Zacięło się. Musimy spróbować je wyważyć."
- Przycisk ✋ „Naprzyj barkiem". Każde stuknięcie to jedno uderzenie, gracz uderza razem z drugą osobą („Na trzy."). Trzy uderzenia, każde inne: głuchy huk; trzask drewna i kurz; głośne pęknięcie i chwila ciszy, w której naprawdę wydaje się, że puściły. Nie puściły.
- Potem dotychczasowe „Stary mechanizm. Zaklinowało się na amen.".
- Widok szarpie się lekko, bez mdłości. Kto nie klika, po chwili słyszy ponaglenie, a po ok. 20 s ekipa kończy sama.

**Część 4: magnetofon, spray, rozmowa po znaku**
- Magnetofon wyjęty z torby gra tę samą melodię co dziś. Właściciel sam jest zaskoczony: „To nie moje. Ta kaseta miała być pusta." i dopiero potem: „Dobra. Podłożymy pod nagranie. Szef chciał duchów."
- Spray wychodzi z kieszeni kurtki, a nie z torby, i tam wraca. Wybór „Malujemy" / „Bez tego" i flaga `fake_signs` bez zmian.
- Po znaku (i po odmowie) krótka rozmowa, 3–4 kwestie: ktoś wraca do tej melodii, skąd się wzięła na pustej kasecie. Nikt nie wie. Nowak: „Rozstawiamy kamery i spadamy stąd."
- Sprawdź, czy późniejsze sceny (`hall_song`, `whose_joke`, `tape_look`) nadal pasują do tego, że kaseta miała być pusta.

**Część 5: test krótkofalówek**
- W holu, tuż przed podziałem zadań. Ktoś odchodzi kilka kroków i mówi przez radio: „Raz, dwa. Słychać mnie?" Przycisk 📻 pulsuje, zadanie: „Odpowiedz przez krótkofalówkę". Gracz stuka, dłoń podnosi radio, Nowak: „Słychać.", odpowiedź z lekkim żartem.
- To ma nauczyć jednej rzeczy: gdy 📻 miga, stuknij. Bez osobnej instrukcji. Po ok. 15 s bez reakcji ekipa przypomina, po 30 s scena idzie dalej.

**Część 6: cztery poprawki tekstów, zaakceptowane przez Szymona**
- `split`: Nowak mówi imię i miejsce: „Ewa, piwnica." (tak samo Magda, Tomek, Zbyszek). Na przycisku zostaje samo imię.
- `whose_joke`: „To ty, prawda?" → „Nowak, to ty, prawda?" w obu wersjach tej kwestii.
- `office_bomb`: „Kiedy?" → „Jeszcze dziś?". Odpowiedź „DZISIAJ!" zza ściany bez zmian.
- `child_seen`, Magda po „uspokój się": „Jasne. Mnie nikt nigdy nie wierzy." O roku trzeźwości mówi pierwszy raz dopiero w windzie.

**Nie ruszaj:** wyboru, kto idzie do piwnicy, melodii, wyglądu znaku.

**Sprawdzenie dodatkowe**
- Subagent, który nie zna projektu, dostaje zapis rozmów od ulicy do podziału zadań i odpowiada: co ekipa niesie, skąd monitory i prąd, po co spray, co jest nie tak z nagraniem. Czego nie wie, tego brakuje w rozmowach. Popraw.
- Testy: torba jest zawsze dokładnie w jednym miejscu, plan pada przed wejściem także w biegu.

---

## ZADANIE 3: KAMERY I STRZAŁKA (v0.20.6)

**Cel:** siedzenie przed monitorem ma mieć jasne zadanie, szybkie tempo i jeden moment, po którym gracz nie chce iść do piwnicy, a musi.

**Uwagi Szymona:** „widok kamer jest super, ale postacie klatkują"; „za długo stoi postać w K3"; „za długo trwa obserwowanie tych kamer na początku, nie wiem, do czego to zmierza"; „gdy kamera 4 przestaje działać, musi coś być o tym powiedziane, że chujowy sprzęt czy coś takiego, mamy do wyboru, czy wysyłamy kogoś, czy my idziemy; jeśli wybierzemy kogoś, to mówi, że my tu jesteśmy szefem i że my idziemy"; „poprawić mechanizm strzałek, gdzie mamy iść, czasami przeskakuje prawo lewo i nie wiemy, gdzie iść, wyglądają dobrze".

Zacznij od pomiaru czasu: przed zmianami od pierwszej kamery do awarii K4 mijały ok. 2 minuty, a osoba stała na K3 prawie minutę.

**Część 1: pokój ochrony**
- Pokój za recepcją to dawna ochrona hotelu: stary monitor, tabliczka na drzwiach, krzesło, haczyki na klucze, kubek. Zmień nazwę w zadaniach i podpowiedziach. W rozmowach może zostać „baza".
- W hotelu nie ma prądu, więc na podłodze stoi nasz akumulator z kablami. Pierwszy ✋ to „Podłącz akumulator" (zamiast „Włącz komputer"), drugi uruchamia monitor. Liczba kliknięć bez zmian.

**Część 2: płynne postacie** (`src/monitor.js`, `T.monitor.every`)
- Teraz każda kamera rysuje 1 obraz na sekundę, dlatego ludzie przeskakują.
- Ma być: kamera, w której ktoś się rusza, a także kamera powiększona, 8–12 obrazów na sekundę. Pozostałe rzadziej niż dziś, żeby koszt się nie zmienił. Charakter starego monitoringu zostaje, ale ruch jest czytelny.
- Jeśli nie mieści się w 30 FPS przy spowolnieniu ×4, zmniejsz częstotliwość pustych kamer, a nie tej z człowiekiem.

**Część 3: nowy początek** (`cams_online`, `first_unease`, `k4_snow`)
- Zadanie: „Sprawdź 4 kamery" z licznikiem 0/4. Stuknięcie obrazu powiększa kamerę i zalicza ją.
- Kamery zapalają się, gdy ekipa je ustawia. Każda to krótka, zwykła, trochę śmieszna chwila: ktoś poprawia obiektyw z twarzą tuż przy szkle, przeciera go rękawem, rzuca żart i wychodzi z kadru. Każda inna, zgodna z charakterem osoby.
- Osoba na K3 jest widoczna najwyżej ok. 20 s, razem z wyborem „Widzę cię" / „Pomachaj" i drzwiami, które się uchylają.
- K4 jest ostatnia, 4/4. Pusta piwnica, w kadrze ZAMKNIĘTA szafa. Gdy gracz patrzy na K4 ok. 2 s, obraz mignie na ułamek sekundy i szafa jest UCHYLONA. Czarna szpara. Nic się nie rusza, nie ma dźwięku ani komentarza. Po 2–3 s K4 pada i śnieży.
- To dzieje się naprawdę (kamery nie kłamią): szafa w świecie jest wtedy uchylona, a zanim gracz zejdzie, znowu zamknięta. Przewinięta taśma pokazuje to samo. Nikt nie widzi ruchu.
- Sprawdź, czy szafa jest w kadrze K4 czytelna na telefonie. Jeśli nie, popraw kadr albo światło kamery, a nie układ piwnicy.
- Od pierwszej kamery do awarii K4: 60–75 s przy graczu, który od razu klika. Kto nie klika, dostaje ponaglenie od ekipy.

**Część 4: awaria K4**
- Ktoś w bazie: „Czwórka padła. Chujowy sprzęt." / „Trzeba ruszyć kabel."
- Wybór: „Ja pójdę." albo „Niech ktoś zejdzie."
- Po drugim: „Ty tu jesteś szefem. Ty idziesz." Po pierwszym krótka odpowiedź z ulgą. Oba prowadzą do tego samego zadania. Kwestie pasują do osoby i składu.

**Część 5: strzałka celu** (`src/objectives.js`), wygląd bez zmian
- Przyczyna 1: strona to `deg >= 0 ? 1 : -1`, więc gdy cel jest za plecami, przy każdym drgnięciu skacze z lewej na prawą. Ma trzymać raz wybraną stronę, dopóki druga nie jest wyraźnie bliższa (zapas ok. 25–30°).
- Przyczyna 2: na tym samym piętrze strzałka celuje w cel po linii prostej, przez ściany. Ma prowadzić drogą: do najdalszego punktu trasy, który gracz stąd widzi. Taki kod już istnieje dla tunelu, użyj go wszędzie.
- Przyczyna 3: trasa liczy się co 0,5 s i przy dwóch podobnych drogach może się zmieniać. Zostaje przy obecnej, dopóki nowa nie jest wyraźnie krótsza.
- Obrót i położenie zmieniają się płynnie.
- Przejdź całą grę symulowanym graczem, który idzie TYLKO za strzałką, bez znajomości mapy. Policz przeskoki stron: ma nie być żadnego bez wyraźnego obrotu gracza. Sprawdź też drzwi, schody, stanie w miejscu i ulicę.

**Sprawdzenie dodatkowe**
- Subagent, który nie zna projektu, dostaje zrzuty monitora po kolei i mówi, jakie ma zadanie i co zmieniło się na K4. Jeśli nie zauważa szafy, popraw kadr.
- Testy: czas sceny, szafa zamknięta po zejściu, licznik po wczytaniu kasety, strzałka.

---

## ZADANIE 4: PIWNICA, GAZETA, OKNO (v0.20.7)

**Cel:** tu żarty się kończą. Gracz najpierw podejrzewa ekipę, a przy oknie wszyscy rozumieją, że to nie żart. Przeczytaj `docs/STRACH.md`.

**Uwagi Szymona:** „po poprawieniu kabla od kamery mówimy najpierw: sprawdź, czy teraz widać obraz. Po tym kamera nam się zbliża na ślady i mówimy coś w stylu: co to jest"; „nie rób sobie jaj, wiem, że je zrobiłaś, i ta osoba mówi: obiecuję, że nie, a my: taa, skończ pierdolić, nie pora na żarty"; „trzeba będzie poprawić wygląd i animacje zobaczenia śladów i zgaszenie peta. Wtedy jesteśmy lekko przerażeni. Ktoś słyszy to przez krótkofalówkę, a my wtedy mówimy, że nic się nie stało"; „zamiast wróć na górę ma być napisane wróć na parter"; „gazeta zamiast się palić w tle ma być wątek o 1 stycznia, czyli dlaczego jest to wydane dzień po tragedii"; „gdy wracamy, zasłony mają być zasłonięte i zastanawiamy się, dlaczego tak jest, i wtedy ktoś je odsłania i widzimy, że okno jest zabarykadowane. Ekipa bardziej w szoku"; „nie widać krwi na klamce".

**Część 1: kabel i ślady** (`cable`, `wet_prints`; `src/cellar.js`, `cellarmaker.js`)
- Po naprawie Nowak przez radio: „Sprawdź, czy teraz widać obraz." Odpowiedź: „Jest obraz."
- Chwila ciszy. Widok sam, powoli odwraca się i zbliża do pierwszego śladu (ok. 2–3 s), światło latarki wędruje po kolejnych aż do szafy. Nowak cicho: „Co to jest…" Potem sterowanie wraca.
- Ślady wyglądają dziś jak szare kamyki. Mają być bez wątpienia mokrymi śladami małych bosych stóp: ciemna wilgoć na betonie, połysk w świetle latarki, wyraźne palce, lewa i prawa na zmianę, krople obok, ostatnie najświeższe.
- Zostaje zasada: nikt nie widzi, jak się pojawiają.

**Część 2: szafa i podejrzenie** (`wardrobe_ask`)
- Po „Cały czas byłeś tam sam." Nowak: „Nie rób sobie jaj. Wiem, że to ty je zrobiłaś." / „Przysięgam, że nie." / „Taa. Skończ pierdolić, nie pora na żarty." Formy męskie i żeńskie zależnie od osoby.
- Gdy gracz wybrał „Sprawdzam", rozmówca nie wie o śladach. Wtedy Nowak mówi: „Nie rób sobie jaj. Ktoś tu był." i nie wspomina o śladach. Flaga `told_prints` działa jak dotąd.

**Część 3: ogień, który gaśnie** (`smoke`)
- Ta sama dłoń i zapalniczka co w biurze i na ulicy. Dziś papieros to biały patyk zawieszony w powietrzu: ma być w ustach, na dole kadru, albo pewnie trzymany w palcach.
- Płomień oświetla ścianę i dłonie na niej. Gracz ma czas zobaczyć, że to dziecięce ręce. Płomień kładzie się w bok, jak od czyjegoś oddechu tuż obok, i gaśnie. Drugie i trzecie pstryknięcie: tylko iskra. Dłoń zaczyna drżeć.
- Potem przyspieszony oddech Nowaka i serce, które powoli się uspokajają. Radio: „Co się dzieje? Słyszę, jak dyszysz." Nowak: „Nic. Nic się nie stało."
- Zadanie `go_up`: „Wróć na parter". Popraw też podpowiedź i przejrzyj inne zadania z „na górę" i „na dół": mają nazywać konkretne piętro.

**Część 4: gazeta** (`newspaper`, `whose_joke`; `src/fearmaker.js`)
- Usuń ogień ze zdjęcia. Dzieci w strojach stoją na sali balowej jak do zwykłej pamiątkowej fotografii. Data „1 stycznia 2000" większa i czytelna na telefonie. Nagłówek i podpis zostają.
- Zamiast kwestii o ogniu na zdjęciu: „Pierwszy stycznia. Przecież paliło się w sylwestra, w nocy." / „To kiedy oni to wydrukowali?" / „W Nowy Rok gazety nie wychodzą." Potem długa cisza, jak dziś. Dalsza kłótnia i wybór bez zmian.
- Znajdź i popraw wszystkie miejsca w grze i dokumentach, które mówią, że zdjęcie zrobiono w trakcie pożaru.

**Część 5: zasłony i deski** (`window_out`, `boarded_window`; `src/fear.js`, `dress.js`)
- W tej samej chwili, w której dziś pojawiają się deski, zasłony w holu się zaciągają. Nikt tego nie widzi. K1 na moment śnieży.
- Ekipa podchodzi: „Kto zasłonił okno?" / „Nikt. Nikogo tu nie było." Chwila wahania. Jedna osoba łapie zasłonę i szarpie: tkanina naprawdę się przesuwa, kółka zgrzytają po karniszu. Za nią osmalone deski.
- Szok pokazany ciałem, nie gadaniem: 2–3 s nikt nic nie mówi, ktoś cofa się o krok, ktoś łapie się za głowę, latarki drżą, słychać oddechy. Potem kwestie, krótsze i urywane, pierwsza szeptem. Szarpanie desek jest rozpaczliwe, a nie spokojne.
- Zasłony zostają odsłonięte do końca gry, także po wczytaniu.

**Część 6: krew na klamce** (tylko po wejściu „Przez płot", tak ma zostać)
- Teraz to kilka ciemnych pikseli. Ma być rozmazany ślad dłoni na klamce i na skrzydle drzwi, z palcami i zaciekiem, widoczny w świetle latarki z 4 metrów.
- Osoba, która go zauważa, podchodzi i świeci. Zadanie prowadzi gracza do drzwi, a z bliska widok na chwilę zbliża się do śladu. Dopiero wtedy pada „Na klamce jest krew." i reszta rozmowy.
- Sprawdź tak samo, czy czytelne są ślady dwóch pozostałych wejść.

Po każdym mocnym momencie zostaje oddech, bez nowych straszaków.

**Sprawdzenie dodatkowe**
- Zrzuty popraw co najmniej trzy razy.
- Subagent, który nie zna projektu, dostaje same zrzuty i mówi: co jest na podłodze, co stało się z ogniem, jaka jest data gazety, co jest za zasłoną, co jest na klamce. Każda pomyłka to poprawka.
- Drugi subagent czyta zapis rozmów i ocenia, czy napięcie w ekipie rośnie krok po kroku.

---

## ZADANIE 5: NAPISY Z KAMERY (v0.20.8)

**Cel:** przyciski i napisy mają wyglądać jak nałożone przez starą kamerę wideo. Cała gra jest nagraniem na kasecie, więc wszystko, co gracz stuka i czyta, należy do tej kasety.

**Uwagi Szymona:** „do poprawy na pewno wygląd tych kafelków, gdy coś wybieramy, żeby uestetycznić pod grę". Z trzech pokazanych stylów wybrał „Napisy z kamery".

**Wzór zaakceptowany przez Szymona (telefon 844×390)**
- Czcionka VT323, wybory 23 px, zadanie 20 px, napisy dialogów 22 px.
- Kafelek: bez ramki i zaokrągleń, pionowa jasna kreska 3 px (#f2f2e8) po lewej, tło od czarnego 80% do 27% w prawo, tekst #f4f4ea.
- Tekst ma lekkie rozszczepienie kolorów jak na taśmie: cień 1,5 px czerwony w prawo i 1,5 px błękitny w lewo, oba ok. 50%, plus delikatna poświata.
- Numer odpowiedzi i imię mówiącego żółte (#ffd84a).
- Przyciski u góry: ciemne kwadraty bez obramowania.

To kierunek: dopracuj proporcje, odstępy i wyrównanie.

**Część 1: podstawy**
- Czcionka VT323 (npm: `@fontsource/vt323`), tylko latin i latin-ext, razem ok. 33 KB, serwowana z naszej strony. Ma licencję OFL, a nie CC0: Szymon zgadza się na ten wyjątek. Dołącz plik licencji i wpisz do `docs/ASSETS.md`. To jedyny wyjątek od zasady „bez nowych bibliotek".
- Czcionka ma polskie litery, ale NIE ma znaków ▶ ◀ ● ✓ ✋ ▸. Dziś gra używa emoji (📻 ✋ 🎙 ☎), które na każdym telefonie wyglądają inaczej. Narysuj jeden mały zestaw własnych ikon w grubych pikselach, w kolorze tekstu: dłoń, krótkofalówka, pauza, przewijanie w obie strony, nagrywanie, ptaszek, trójkąt zadania, telefon.
- Kolory, rozmiary i efekty w jednym miejscu jako zmienne CSS. Usuń stare style, które przestają być potrzebne.

**Część 2: wybory i przycisk dłoni**
- Pojawianie się jak napis z kamery: kreska, potem tekst, razem ok. 0,15 s, z jednym drgnięciem taśmy. Bez opóźniania stuknięcia.
- Dotknięcie: kafelek odwraca kolory (jasne tło, ciemny tekst). Po wyborze zostaje na ok. 0,25 s, pozostałe gasną, potem Nowak mówi.
- Rozmowa, krótkofalówka i czynność różnią się ikoną na początku, a nie kolorem całego kafelka.
- Długie odpowiedzi łamią się na najwyżej 2 linie. Trzy kafelki nie zasłaniają twarzy mówiącego ani napisów.

**Część 3: reszta ekranu**
- Tym samym stylem: zadanie u góry, komunikat ✓, podpowiedź, napisy dialogów, krótkofalówka, pauza, przyciski monitora (WSTAŃ, przewijanie), licznik kamer, menu, ustawienia, wybór kasety, ekran końca, „Obróć telefon", wczytywanie, ekrany MOMENTY i NOTATKA z zadania 1.
- Menu ma wyglądać jak stary magnetowid: pozycje listy, wybrana odwrócona kolorami, licznik taśmy.
- NIE zmieniaj wyglądu przedmiotów ze świata gry: komputera w biurze, gazety, odręcznych notatek, obrazu z kamer i strzałki celu.

**Zasady**
- Czytelność jest ważniejsza niż efekt. Kontrast co najmniej 4,5:1 na najjaśniejszym tle w grze (śnieg w świetle latarki, gazeta, biała ściana). Rozszczepienie kolorów nie może rozmywać drobnego tekstu.
- Pole dotyku co najmniej 48 px, odstępy co najmniej 8 px, miejsce na wcięcie ekranu iPhone'a.
- Wielkość napisów (małe, średnie, duże) działa dalej i dotyczy też wyborów. Klawiatura działa jak dotąd. Tryb ograniczonego ruchu w telefonie wyłącza drgania.
- Efekty tylko w CSS, bez ciągłych animacji. Płynność i czas startu bez zmian. Tekstów nie zmieniaj, poza podmianą emoji na ikony.

**Sprawdzenie dodatkowe**
- Zrzuty każdego ekranu i rodzaju przycisku na 667×375, 844×390, 932×430 i komputerze, przy trzech wielkościach napisów. Osobno najjaśniejsze i najciemniejsze miejsca gry oraz trzy najdłuższe odpowiedzi. Popraw co najmniej trzy razy.
- Subagent, który nie zna projektu, dostaje same zrzuty i mówi: co da się stuknąć, co jest rozmową, a co czynnością, z czym kojarzy mu się wygląd. Pomyłki popraw.
- Testy: żaden wybór nie wychodzi poza ekran i nie zasłania napisów (wszystkie wybory, 4 rozmiary), wszystkie polskie znaki są w czcionce, brak emoji w przyciskach, szybkie podwójne stuknięcie nie wybiera dwa razy.

---

## RAPORT NA RANO

Uzupełniaj po każdym zadaniu, krótko i bez żargonu:

| Zadanie | Wersja na stronie | Co zobaczę | Co wyszło słabiej |
|---|---|---|---|
| 1. Momenty i notatki | v0.20.4-momenty | Ustawienia → „Tryb testera”. Potem pauza → MOMENTY (klawisz M) i NOTATKA (klawisz N), Z zapisuje miejsce. 45 miejsc w grze, lista w `docs/MOMENTY.md` | Zdanie przerwane zapisem zaczyna się od nowa. Pierwszy skok na ulicę tuż po starcie chwilę czeka. Pisania klawiaturą ekranową nie sprawdziłem na prawdziwym iPhonie |
| 2. Plan i wejście | v0.20.5 | Ktoś niesie torbę od początku ulicy do lady w holu. Po drodze pada cały plan. Drzwi wyważasz sam, trzy razy. Po znaku rozmowa o dziwnej kasecie, potem test krótkofalówek | Rozmowę o szefie na ulicy słyszy tylko ktoś, kto przystaje. Przy bramie czekasz pod drzwiami do ok. 3 s, aż ekipa poda torbę. Płynności na telefonie nie mierzyłem |
| 3. Kamery i strzałka | v0.20.6 | Pokój ochrony z naszym akumulatorem, zadanie „Sprawdź 4 kamery” 0/4, ludzie na kamerach ruszają się płynnie. Od pierwszej kamery do awarii K4 mija ok. 70 s (było 2 minuty). Tuż przed awarią uchyla się szafa. Strzałka prowadzi drogą i nie przeskakuje | Szafa jest uchylona tylko 3 s: kto nie patrzy, zobaczy ją dopiero na przewiniętej taśmie. Po „Zostań jeszcze chwilę” osoba na K3 mówi, że stoi, ale jest już poza kadrem. Płynności na telefonie nie mierzyłem |
| 4. Piwnica, gazeta, okno | v0.20.7 | Po naprawie kabla widok sam idzie po mokrych śladach małych stóp. Nowak myśli, że to żart ekipy. Ktoś zdmuchuje płomień zapalniczki. Gazeta ma dużą datę, a ekipa zauważa, że w Nowy Rok gazety nie wychodzą. Ktoś rozrywa zaciągnięte zasłony, za nimi deski. Na drzwiach krwawy odcisk dłoni | Od naprawy kabla do końca ruchu widoku nie możesz chodzić (ok. 17 s). Łańcucha na drzwiach dostaw nie widać od okna, trzeba pójść do kuchni. Dźwięków zasłon i oddechów nie słyszałem, sprawdziłem tylko, że się włączają. Płynności na telefonie nie mierzyłem |
| 5. Napisy z kamery | v0.20.8 | Odpowiedzi, napisy, menu i przyciski wyglądają jak obraz ze starej kamery: ciemny kafelek z jasną kreską, grube litery, własne ikony. Dymek to rozmowa, dłoń to czynność, krótkofalówka to radio | Na małym telefonie przy dużych napisach litery obok odpowiedzi są trochę mniejsze. Przy monitorze odpowiedzi leżą na obrazie kamery. Na prawdziwym telefonie tego nie widziałem |

**Test na telefonie:** po 3 kroki na zadanie, z numerami momentów.

*Zadanie 1*
1. Ustawienia → „Tryb testera” na „tak”. Pauza → MOMENTY → wpisz „okno” → Enter: jesteś przy momencie 24.
2. Pauza → NOTATKA, napisz zdanie, ZAPISZ. Skocz do 12, potem NOTATKI → „Wróć tutaj”: ma być to samo miejsce.
3. Menu główne → KONTYNUUJ: Twoja kaseta jest tam, gdzie była przed skokami.

*Zadanie 2*
1. Moment 5a: idź za ekipą, a potem jeszcze raz biegiem. Czy wiesz, co niosą, skąd monitory i prąd, i po co spray?
2. Wejdź do hotelu, szarpnij drzwi i naciskaj „Naprzyj barkiem”. Czy przy trzecim razie uwierzyłeś, że puszczą?
3. Moment 13a: czy sam wiesz, że trzeba stuknąć migające 📻?

*Zadanie 3*
1. Moment 15: podłącz akumulator, uruchom monitor i stukaj w obrazy. Czy wiesz, co robić, i czy się nie dłuży?
2. Moment 17: patrz na K4. Czy zauważyłeś, co się zmieniło, zanim padła?
3. Wybierz „Niech ktoś zejdzie.” i idź do piwnicy tylko za strzałką. Czy choć raz przeskoczyła na drugą stronę?

*Zadanie 4*
1. Moment 18: popraw kabel i patrz. Czy od razu wiesz, co jest na podłodze?
2. Moment 20: czy widzisz, czyje dłonie są na ścianie, i że ktoś zdmuchnął płomień?
3. Moment 24: poczekaj z ekipą przy oknie, potem podejdź do drzwi. Czy szok jest wystarczająco mocny, a krew widać z daleka?

*Zadanie 5*
1. Menu główne: czy od razu wiadomo, co stuknąć?
2. Moment 8: trzy odpowiedzi na śniegu. Czy łatwo je przeczytać i trafić kciukiem?
3. Moment 28: czy ikona dłoni mówi Ci, że to czynności, a nie zdania?

**Do decyzji Szymona:** tylko sprawy, których nie dało się rozstrzygnąć bez niego.
- Zadanie 2: trzy kwestie z Twojej listy ktoś, kto nie zna gry, uznał za sztywne albo niejasne: „Musimy spróbować je wyważyć.”, „To nie moje.” i „Rozstawiamy kamery i spadamy stąd.”. Zostały bez zmian.
- Zadanie 4: ktoś, kto czytał same rozmowy, uznał za zbyt spokojne „Wracam do kamer. Ale nie w pojedynkę.” zaraz po oknie, za żart w złym miejscu „Szef faksu nie umie obsłużyć.”, a „Drzwi dostaw!” za nienaturalne. „…Mówiłeś, że nic tu nie ma.” w kotłowni cytuje coś, czego Nowak nie mówi. Zostały bez zmian.
