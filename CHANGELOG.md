# Changelog

## [v0.20.14.1] 2027-01-01: Wolna droga, otwarta kotłownia
- Nikt z ekipy nie stoi już w drzwiach. W małym pokoju stają z boku albo czekają na korytarzu, a gdy na kogoś idziesz, robi krok w bok.
- Kotłownia jest otwarta, gdy schodzisz do piwnicy pierwszy raz. Zamyka się dopiero, gdy wrócisz na górę.
- Po słowach „Drzwi od sali balowej są otwarte.” zadanie od razu prowadzi do sali, a dwie osoby idą z Tobą. Nagranie z K2 możesz obejrzeć, ale nie musisz.
- Zadania przy oknie, drzwiach wejściowych i piecu znikają od razu, gdy dojdziesz na miejsce. „Sprawdź 4 kamery” nie wisi już z licznikiem 4/4.

## [v0.20.14] 2026-12-28: Dłoń na drzwiach
- Na drzwiach wejściowych, we wszystkich trzech wejściach, jest krwawy odcisk dłoni z krzywym małym palcem. Smuga prowadzi do klamki, jedna kropla jeszcze spływa.
- Możesz przyłożyć swoją dłoń: nie pasuje. Potem swoją, nieproszona, przykłada osoba, która idzie z Tobą. Pasuje co do palca, a jej ręka jest czysta.
- Po upadku ze strychu ten sam odcisk jest na ścianie podestu, przy początku smugi.
- Nowy moment testera: 24a „Dłoń na drzwiach”.

## [v0.20.13] 2026-12-28: Ślady, papieros, melodia
- Mokre ślady pojawiają się po kolei, przed graczem: najpierw jeden tuż za plecami, potem kolejne, coraz szybciej, aż do szafy. Każdy krok słychać z jego miejsca. Szafa uchyla się o 3 cm.
- Papieros naprawdę się zapala: zaciągnięcie, żar, dym. Po zdmuchnięciu zostaje tylko czerwony punkt, iskra pokazuje czystą ścianę, pazury zbliżają się i przechodzą za plecami, dopiero potem widać rysy.
- Melodia zza wrót urywa się przy pierwszym szarpnięciu, a potem odchodzi krokiem dziecka w głąb sali. Cichnie od odległości, a nie przez ściszanie.
- Nowe nagrania: mokre kroki, zdmuchnięcie świeczki, dwa krótkie skrobnięcia.
- Numer v0.20.12 (Tomek, zadania, otwarta kotłownia) jest zaczęty, ale jeszcze nie wdrożony.

## [v0.20.11] 2026-12-28: Piwnica, wrota i ściany
- Po naprawie kabla widok od razu opada na podłogę: tuż za plecami gracza dwa małe mokre ślady, palcami do niego, dalej do szafy. Gdy potem odwróci się od pustej szafy, podłoga jest sucha.
- Papieros: przycisk „Zapal papierosa” przy wyjściu, chuchnięcie przy uchu, ciemność, pazury i cztery długie rysy na ścianie po lewej. Gra sama je pokazuje. Osobne drapanie i odciski dłoni usunięte.
- Wrota sali balowej: ✋ „Otwórz”, dłoń szarpie gałkę, zamknięte. Melodia już się nie urywa, tylko oddala w głąb sali.
- Ściany w całym hotelu: czyste tapety, a na nich zacieki, pleśń, podarty papier, sadza i ślady po obrazach, każde z powodem i w nierównych odstępach. Kod: `src/stains.js`.

## [v0.20.10] 2026-12-28: Recepcja i kamery
- Rozmowa o pożarze toczy się w marszu do recepcji. Torba ląduje na ladzie z ostatnim zdaniem, melodia zaczyna się zaraz potem. Kto biegnie przodem, nie czeka.
- Nowy przebieg kamer: krótkie zdania, na K3 widać, jak ktoś wiesza kamerę, chodzi po korytarzu i odchodzi. Za jego plecami z hukiem zatrzaskują się drzwi pokoju 101, w tej samej chwili gaśnie K4.
- Osoba na K3 macha tylko wtedy, gdy ją o to poprosisz. Jej twarz przy obiektywie nie jest już jasną plamą.
- Drzwi pokoju 101 otwierają się na korytarz. Huk słychać z góry przez budynek i przez krótkofalówkę.
- Szafa na K4 na żywo jest cały czas zamknięta. Uchylona jest tylko na nagraniu, tuż przed śniegiem.
- Powiększona kamera rusza się płynnie.

## [v0.20.9] 2026-12-28: Dźwięki, brama i drzwi
- 11 prawdziwych nagrań (drzwi, klamka, monitor, zasłony, pazury, chuchnięcie, tła). Gdy pliku nie ma, gra dawny dźwięk z kodu. Ekran „Autorzy dźwięków” w ustawieniach.
- Brama: ktoś zaczyna mówić w marszu, trzy pomysły z latarką na danym miejscu i od razu wybór, ok. 7 s zamiast 19 s. Kto odejdzie, tego ekipa woła.
- Płot: noga zaczepia o drut, „Ała! Kurwa, kostka!”, ranna osoba kuca i trzyma kostkę, potem kuleje aż do podziału zadań. Na śniegu nie ma już krwi.
- Drzwi hotelu otwiera gracz własną dłonią, od razu po podejściu. Ekipa i torba wchodzą za nim, drzwi zatrzaskują się, gdy wszyscy są w środku.
- Krótsze przerwy od bramy do zatrzaśnięcia drzwi.

## [v0.20.8] 2026-12-28: Napisy z kamery
- Wszystkie przyciski, wybory, napisy i menu wyglądają jak nałożone przez starą kamerę wideo: czcionka VT323, ciemne tło, jasna kreska po lewej, lekkie rozszczepienie kolorów.
- Ikona na początku kafelka mówi, czy to rozmowa, krótkofalówka czy czynność. Wybrany kafelek zostaje jasny na 0,25 s.
- Własne ikony w pikselach zamiast emoji.
- Menu, pauza i ustawienia jak stary magnetowid.
- Napisy dialogów mają ciemne tło: czytelne na śniegu i gazecie. Wielkość napisów dotyczy też wyborów.
- Przy monitorze odpowiedzi stoją jedna pod drugą.
- Testy: zestaw `captions` (wszystkie wybory na 4 ekranach i w 3 wielkościach, znaki w czcionce, podwójne stuknięcie), `scripts/ui-shots.js`.

## [v0.20.7] 2026-12-27: Piwnica, gazeta, okno
- Po naprawie kabla widok sam odwraca się i idzie po mokrych śladach aż do szafy. Ślady to ciemne odciski małych bosych stóp.
- Rozmowa przez radio: Nowak podejrzewa osobę z bazy o żart (inaczej, gdy nie powiedział jej o śladach).
- Papieros w piwnicy: te same dłonie i zapalniczka co w biurze, na ścianie dziecięce dłonie, płomień zdmuchnięty przez kogoś obok, iskry, drżąca ręka, szybki oddech i serce.
- Gazeta: bez ognia na zdjęciu, duża data, rozmowa o tym, że w Nowy Rok gazety nie wychodzą.
- Okno w holu: zaciągnięte zasłony, ktoś je rozrywa, za nimi osmalone deski, szok bez słów, rozpaczliwe szarpanie. Zasłony zostają odsłonięte.
- Wejście „Przez płot”: krwawy odcisk dłoni na drzwiach i klamce, zadanie „Podejdź do drzwi”, z bliska widok sam się zbliża.
- Zadania nazywają piętro: „Wróć na parter”, „Zejdź na parter”. Łańcuch na drzwiach dostaw narysowany od nowa.
- Testy: zestaw `fear window`, ślady i papieros w `cellar moments`, stare kasety.

## [v0.20.6] 2026-12-27: Kamery i strzałka
- Pokój za recepcją to dawna ochrona hotelu: tabliczka, haczyki na klucze, kubek. Na podłodze stoi nasz akumulator, ✋ „Podłącz akumulator”, potem „Uruchom monitor”.
- Ludzie na kamerach ruszają się płynnie (ok. 10 obrazów na sekundę zamiast jednego). Puste kamery rysują się rzadziej.
- Zadanie „Sprawdź 4 kamery” z licznikiem 0/4. Przy każdej kamerze ktoś poprawia obiektyw z twarzą przy szkle. Od pierwszej kamery do awarii K4 mija 68–76 s (było ok. 120 s), osoba stoi na K3 18–19 s (było 60 s).
- K4: zamknięta szafa, mignięcie, szafa uchylona, po 3 s kamera pada. Przewinięta taśma pokazuje to samo.
- „Czwórka padła. Chujowy sprzęt.” i wybór: „Ja pójdę.” albo „Niech ktoś zejdzie.” („Ty tu jesteś szefem. Ty idziesz.”).
- Strzałka prowadzi drogą, a nie przez ściany, trzyma wybraną stronę i obraca się płynnie.
- Poprawione: wczytanie kasety zaraz po awarii K4 blokowało grę, bieg do pokoju ochrony przed torbą też, taśma nie cofała się do drzwi na K3.
- Testy: zestaw `cameras` (12 składów i ról, kasety w środku sceny), zestawy `arrow …` (gracz, który zna tylko strzałkę, przechodzi hotel i ulicę).

## [v0.20.5] 2026-12-27: Plan i wejście
- Torba ze sprzętem jest od pierwszej sekundy na ulicy w ręku Zbyszka (bez niego Magdy). Przy zapalniczce stoi w śniegu, przez bramę i siatkę jest podawana z rąk do rąk, w holu właściciel stawia ją na pustej ladzie.
- Rozmowa o planie na ulicy: cztery kamery, akumulator, stare monitory w ochronie, krótkofalówki, spray. Kto biegnie, też ją usłyszy.
- Wyważanie drzwi: gracz naciska ✋ i uderza razem z drugą osobą, trzy różne uderzenia. Po trzecim drzwi na chwilę się uchylają.
- Kaseta w magnetofonie miała być pusta i właściciel sam jest zaskoczony. Spray wychodzi z kieszeni i do niej wraca. Po znaku krótka rozmowa o melodii.
- Test krótkofalówek przed podziałem zadań: 📻 miga, stuknij.
- Cztery poprawki tekstów: „Ewa, piwnica.”, „Nowak, to ty, prawda?”, „Jeszcze dziś?”, „Mnie nikt nigdy nie wierzy.”
- Nowe momenty: 5a „Plan”, 13a „Test krótkofalówek”.
- Testy: torba zawsze w jednym miejscu, plan także w biegu, drzwi i radio bez stukania, stare kasety.

## [v0.20.4-momenty] 2026-12-27: Momenty i notatki
- Narzędzie do testowania, włączane w ustawieniach („Tryb testera”) albo adresem z `?debug`. Zwykły gracz go nie widzi.
- MOMENTY (klawisz M albo pauza): 45 ponumerowanych miejsc w 13 rozdziałach, pole „wróć 12” / „okno” / „wróć”, „Od początku tej sceny”, „Poprzedni moment”, skład ekipy i wcześniejsze wybory. Lista: `docs/MOMENTY.md`.
- Zapisane miejsca (klawisz Z): ostatnie 10, z dokładnością do kroku sceny.
- NOTATKA (klawisz N): tekst z dopisanym momentem, sceną, miejscem, składem i wersją. „Wróć tutaj”, „Usuń”, „Kopiuj wszystkie”.
- Skoki toczą się na osobnej taśmie testowej, kasety gracza zostają nietknięte.
- Testy: zestawy `moments …` (4 składy), `moments places`, `notes`.

## [v0.20.4] 2026-12-27: Trzy wejścia
- Każde wejście przez płot widać w całości, oczami gracza, z jego własnymi dłońmi. Podczas przejścia nie ma czarnego ekranu.
- Przez płot: osoba wspina się po prętach i poprzeczkach, drut rozcina jej dłoń, krew zostaje na pręcie. Potem wspina się gracz. Reszta przechodzi za nim, Zbyszka ktoś podsadza.
- Siatka: nożyce tną drut po drucie od dołu, siatka się rozchyla i odgina. Gracz schyla się i odsuwa jej brzeg.
- Od tyłu: dwa druciki w kłódce, a kłódka puszcza dopiero chwilę po ich cofnięciu. Bramę otwiera bark, ostatni kawałek odpycha gracz.
- Po wejściu gracz sam idzie do drzwi. Od siatki i od dostaw prowadzi droga wzdłuż boku hotelu. Na terenie hotelu idzie się trochę szybciej (zwykły krok).
- Drzwi hotelu czekają, aż cała ekipa będzie w środku.
- Zapis w trakcie przejścia wczytuje się przy bramie.
- Testy: zestawy `fence A`, `fence B`, `fence C` (4 składy i gracz, który stoi w miejscu); `scripts/street-shots.js` fotografuje każde wejście co pół sekundy.

## [v0.20.3] 2026-12-27: Droga do hotelu
- Zapalniczka: po „Trzymaj.” osoba podchodzi, dłoń Nowaka podaje tę samą zapalniczkę co w biurze. Osoba bierze ją, osłania ogień dłonią, płomień oświetla jej twarz i śnieg. Potem ją oddaje. Papierosa pali w marszu i gasi w śniegu przed zakrętem.
- Hotel z daleka to prawie czarna bryła na odrobinę jaśniejszym niebie. Różowy tynk widać dopiero przy bramie i w świetle latarek.
- Szyld HOTEL X jest martwy: rdza i śnieg na literach. Raz w grze, w ciszy przy bramie, litera T bzyczy, zapala się na sekundę i gaśnie z trzaskiem.
- Ekipa przy bramie: każdy zwalnia i staje w innym momencie, luźno wokół gracza, nikt nie biegnie i nikt nie przecina mu drogi. Rozpędzają się i hamują łagodnie na całej drodze.
- Scena przy bramie czeka, aż wszyscy dojdą.
- Okno w holu: blade światło nocy zamiast pomarańczowego neonu.
- Testy: zestaw `street gate` (prędkości, miejsca, litera, zapalniczka); `scripts/street-shots.js` fotografuje każdą fazę.

## [v0.20.2] 2026-12-26: Biuro nocą
- Za oknem biura jest noc od pierwszej sekundy: ta sama ulica co w następnej scenie, latarnie, śnieg, zaspy, kilka ciepłych okien. Godzina w biurze: 18:10–18:50.
- Nowak ma dwie prawdziwe dłonie: pięć palców, stawy, te same rękawy. Ruszają się płynnie i nic nie znika na oczach.
- Papieros: druga dłoń podnosi zużytą zapalniczkę i zapala, bez żadnej ikonki. Gaszenie to trzy dociśnięcia; zgięty pet zostaje w popielniczce i chwilę dymi.
- Telefon: papieros czeka na brzegu popielniczki, jedna dłoń trzyma słuchawkę przez całą rozmowę, palec drugiej kręci tarczą w rytm dźwięku, kabel wisi. Na końcu słuchawka wraca na widełki. Tak samo z żoną.
- Wybór ekipy: jeden ruch głowy do tego samego monitora. Pożółkła obudowa, naklejka, lampka, linie obrazu, odbicie lampki i zarys gracza, szum i pisk.
- Program kadr jak z lat dziewięćdziesiątych: ramki, pasek klawiszy, zegar, kursor. Teczka wczytuje się linia po linii (pół sekundy), stuknięcie pokazuje ją od razu. Zdjęcia legitymacyjne z twarzy ekipy, ze stemplem. Kto jedzie, ten ma zielony wiersz.
- Testy: zestaw `office hands`, ruch do monitora, noc od startu; `scripts/office-shots.js` fotografuje każdą fazę.

## [v0.20.1] 2026-12-26: Nowak mówi
- Wybrana odpowiedź jest mówiona na głos: okienko znika, Nowak mówi zdanie, krótka pauza, dopiero potem ktoś reaguje. We wszystkich scenach i w odpowiedziach przez krótkofalówkę.
- Czynności (na przykład „Podnieś kartkę”, „Pomóż jej”) zostają bez słów. Gdy gracz odejdzie od pytania, Nowak milczy.
- Przy podziale zadań Nowak mówi imię osoby, którą wysyła do piwnicy.
- Nowak ma własny głos zastępczy (cichy pomruk), dopóki nie ma nagrań.
- Szef w biurze mówi „Chcę to dzisiaj.”, zanim Nowak odpowie „Nie dzisiaj”.
- Pięć małych poprawek w tekstach, żeby pytanie, odpowiedź i reakcja do siebie pasowały.
- Kaseta zapisana w połowie odpowiedzi pamięta wybór i nie pyta drugi raz.
- Testy: każda odpowiedź w grze z każdym składem, z bliska i przez radio; zestaw `answers` na telefonie.

## [v0.20] 2026-12-26: Zaległe życzenia
- Przed drzwiami strychu śpiewają wszystkie krótkofalówki naraz, także ta, która została w windzie. 6 sekund, potem 4 sekundy ciszy. Raz w grze.
- Ktoś przebiega, dwa razy w ciągu nocy: raz same kroki, raz coś po kolei zasłania cztery okna piętro wyżej.
- Wrota sali balowej: zwęglone krawędzie, jęzory sadzy, spieczona skóra, złoto, które spłynęło i zastygło. Od środka więcej i wyraźniejszych śladów małych dłoni.
- Krótkofalówka w dłoni: zużyty model z lat dziewięćdziesiątych z anteną, pokrętłami, taśmą z czyimś pismem i diodą. Taka sama leży w windzie.
- Monitor kamer jak stary kineskop: wypukłe szkło, linie, wędrujący pas, obraz, który czasem przeskakuje.
- Każdą z tych rzeczy wyłącza jedna liczba w `src/tuning.js`.
- Testy: zestaw `omens`, głośność kroków i śpiewu.

## [v0.19] 2026-12-26: Ludzie
- Ekipa zbudowana od nowa: proporcje, szyja i ramiona, dłonie z palcami, włosy, fałdy ubrań. Zmęczone twarze w różnym wieku. Stroje te same.
- Każdy rusza się po swojemu: Tomek przygarbiony, Zbyszek wolny, Magda niespokojna, Ewa skulona z zimna. Oddech, przenoszenie ciężaru, rozglądanie się, latarka w dłoni.
- Strach widać po ciele i rośnie z wydarzeniami nocy.
- Okienko z twarzą, gdy ktoś mówi przez krótkofalówkę: spokój, strach, krzyk. Po zniknięciu osoby sam szum. Wyłącznik w ustawieniach.
- Latarka z bliska nie wypala już twarzy na biało.
- Gra przyjmuje prawdziwe modele `.glb` (instrukcja: `docs/MODELE.md`). Bez pliku zostaje postać z kodu.
- Testy: zestaw `people` z własnym plikiem testowym, który nie trafia na stronę.

## [v0.18.1] 2026-12-26: Dialogi dla Szymona
- `npm run dialogi` tworzy `docs/DIALOGI.md`: wszystkie kwestie, wybory i napisy przy ✋ w jednym czytelnym pliku.
- `npm run dialogi:wczytaj` przenosi zmiany z tego pliku do gry. Przy każdym błędzie podaje numer linii i niczego nie zmienia.
- W samej grze nic się nie zmieniło.

## [v0.18] 2026-12-26: Szybki start
- Menu jest od razu, biuro po ułamku sekundy. Hotel i ulica powstają w tle małymi porcjami, gdy gracz siedzi w biurze.
- Pasek w stylu kasety („PRZEWIJANIE TAŚMY”), gdy ktoś pomija prolog, wczytuje kasetę z hotelu albo jest szybszy niż gra. Pokazuje prawdziwy postęp.
- Plik gry podzielony: najpierw mały plik z menu, potem reszta. Gdy reszta się nie wczyta (brak internetu), gra to mówi.
- Składanie brył dwa razy szybsze, obraz ten sam.
- Kaseta zapisana w biurze, zanim powstał hotel, wczytuje się normalnie. Uszkodzona część hotelowa nie psuje biura.
- Testy: zestaw `start` (bez trybu debug, jak u gracza), pomiar `node scripts/start-time.js 1 4`.

## [v0.17.1] 2026-12-24: Szlif całości
- Wczytywanie krótsze o ok. jedną trzecią: światło liczone oszczędniej, shadery ruszają wcześniej. Obraz identyczny.
- Biuro: „ZADZWOŃ DO TRZECH” na liście, drugi i trzeci numer wybiera się krócej. Meldunki kamer idą szybciej.
- Trzy wybory z biura wracają po jednym zdaniu (Ewa, Magda, Zbyszek).
- Jaśniej tam, gdzie na telefonie nic nie było widać: sala balowa, krąg lalek, strych, piwnica. Wyraźniejsze mokre ślady, szron na piecu wygląda jak szron.
- Dźwięk: ogranicznik na wyjściu, więc żaden huk nie charczy w głośniku telefonu. Twarz na K4 i cios są cichsze od szafy (wcześniej nie były). Słychać pękającą żarówkę, cisza przed śmiechem dziewczynki naprawdę zapada.
- Telefon: napisy nad przyciskiem, większe suwaki, pauza, gdy iPhone przerwie dźwięk.
- Usunięty martwy kod: dzwonek recepcji i jego odliczanie.
- Testy: głośność pierwszej połowy, wersja w grze zgodna z tym plikiem.

## [v0.17] 2026-12-24: Szafa i bunkier (sceny 29–30)
- Mokre ślady z różnych stron magazynu, wszystkie do szafy. Pojawiają się tylko tam, gdzie gracz nie patrzy.
- „Zapukaj”: trzy stuknięcia, cztery sekundy ciszy, to samo z drugiej strony. „Pchnij” to osobna decyzja, bez popędzania.
- Tunel szeroki na metr: kurz, coraz wyraźniejsza melodia i małe kroki nad głową, które stają razem z graczem.
- Bunkier: szafy sterownicze, worki, wosk, stary znak, jedna paląca się świeca, dwadzieścia pustych wieszaków z imionami.
- Zdjęcie z otwarcia hotelu, które bierze się do rąk: twarz zasłania flesz, na dłoni sygnet szefa.
- Cios w ciemności. Tu jest teraz napis „Ciąg dalszy nastąpi…”.
- Strzałka w tunelu prowadzi za zakręt, a nie przez ścianę.
- Panel debug: 5 skoków „A5”. Nowe testy `bunker …`, także głośności.

## [v0.16] 2026-12-24: Klatka (sceny 24–28 i telefon)
- Upadek na strychu: śmiech i kroki za plecami. Gra nie obraca kamery, a upadku nikt nie widzi.
- Głos z dołu klatki, urwane zdanie, latarka, but i ślad, który kończy się przy pustej szafie.
- Cztery nagrania, które gracz sam przewija: K2, K3, K1, K4. Na K4 jedyny nagły strach w grze.
- Osoba z bazy znika. Na krześle zostaje jej rzecz, w krótkofalówce jest tylko szum.
- Telefon na ladzie: odebrać albo przejść obok. Kabel jest ucięty.
- Lalka przed przestawioną kamerą w piwnicy. Tu jest teraz napis „Ciąg dalszy nastąpi…”.
- Czytelniejsza krata z drabiną, lalka na nagraniu z K1 widoczna od razu.
- Panel debug: 6 skoków „A4”. Nowe testy `fall …`, także głośności.

## [v0.15] 2026-12-24: Dzieci (sceny 17–23)
- Gra nie kończy się już po balonie: ekipa wraca do bazy, kłóci się i szuka innego wyjścia. Stare kasety z końca pierwszej połowy grają dalej.
- Pokój 101: łóżka, plecaki, puste worki po kostiumach, rysunki dzieci. Okno z drabiną pożarową ma kratę.
- Znaki, których nikt nie malował: na ścianach i suficie, zawsze tam, gdzie nikt nie patrzy.
- Płacz w pokoju 102: „Pomóż jej” albo „Zostaw ją”. Śmiech, trzy sekundy ciemności, lalki za plecami.
- Lalka w holu na nagraniu z K1. Apartament 203 z wypalonymi znakami.
- Winda działa: drzwi, kabina, światło. Pierwsza osoba znika.
- Mokre ślady po schodach na strych, K2 przeniesiona na strych.
- Panel debug: 12 skoków „A3”. Nowe testy `kids …`.

## [v0.14.1] 2026-12-24: Przejście całości
- `docs/PRZEBIEG.md`: cała pierwsza połowa minuta po minucie, z napięciem 1–5, dla czterech składów.
- Bez przycięcia przy pierwszym spojrzeniu do sali balowej: cały hotel trafia do karty graficznej podczas wczytywania.
- Ustawienia w pauzie mieszczą się na telefonie, a za nimi widać grę i nową jasność. W sali balowej oczy przyzwyczajają się do ciemności.
- Kwestie zgodne z tym, co kto wie: „Zostaję przy kamerach. Ktoś musi was widzieć.”, „A my ci wmawialiśmy rury”.
- Naprawione: stare kasety utykały w sali balowej; start na iOS 15.0–15.3; ustawienia nie mieściły się na małych telefonach; uszkodzona kaseta przepadała przy pierwszym zapisie.
- Usunięte: licznik „obejrzane” przy kasetach i nieużywane dźwięki (pukanie, walc, dawne drapanie).

## [v0.14] 2026-12-24: Akt II: Sala balowa
- Do sali idą z graczem dwie osoby. Od progu wolniej i ciszej, bez biegu. Cisza, dopóki latarka nie znajdzie pierwszej lalki.
- Drzwi ewakuacyjne za kurtyną, zaspawane. Trzy sposoby: bark, kopnięcie, pomoc drugiej osoby. Flaga `exit_try`.
- Balon: pisk gumy za plecami, chłopiec stoi tak samo, a balon wisi nad nim. Każda osoba reaguje po swojemu.
- W drodze do wyjścia jedna lalka patrzy na wrota, choć wcześniej patrzyła gdzie indziej.
- Koniec pierwszej połowy: „Ciąg dalszy nastąpi…”, zapis, „Zostań w hotelu” albo menu.
- Zniknęły stare komunikaty radiowe z v0.5 i czekanie na północ.
- Panel debug: sala, drzwi, balon, wyjście. Nowe testy `ballroom …`.

## [v0.13.3] 2026-12-23: Akt I, cz. 3: Gazeta, okno, ogień, wrota
- Gazeta pod wrotami: widać ją na K2, gracz trzyma ją w dłoniach i sam odkłada. Zdjęcie z balu ma stroje naszych lalek.
- Ekipa przychodzi do holu i kłóci się, czyj to żart. Wracają wybory `fake_signs` i `heard`, nowa flaga `paper`.
- Okno holu zabite osmalonymi deskami, skutek sposobu wejścia przez płot (krew, drut, łańcuch).
- Trzask żaru z piwnicy, światło spod drzwi kotłowni, które znika po otwarciu. Zimny piec, szron, korona w popiele.
- Wrota otwierają się poza wzrokiem gracza, a on ogląda to na nagraniu.
- Mokre ślady w piwnicy wyglądają jak osobne stopy dziecka.
- Zapis w wersji 9, starsze kasety wczytują się dalej. Autozapis po każdej scenie. Panel debug: gazeta, kłótnia, okno, ogień, kotłownia, wrota.

## [v0.13.2] 2026-12-23: Akt I, cz. 2: Niepokój
- Drzwi na K3: „Znowu przeciąg?”, „…Pewnie tak.”. Spotkanie przy recepcji usunięte. Potem ok. 34 s spokoju i dopiero wtedy K4 zaczyna śnieżyć.
- Gracz idzie do piwnicy sam: „Ja tam drugi raz nie schodzę. Twoja kolej.”
- Magazyn w piwnicy urządzony: spiętrzone krzesła, składane łóżka, walizki, kartony z ozdobami karnawałowymi, zwinięte dywany, regały, rury. Żarówka nad schodami gaśnie, gdy gracz ją mija.
- Mokre ślady bosych stóp dziecka: pojawiają się tylko za plecami, zaczynają się na środku i kończą przy szafie.
- Szafa: zawahanie dłoni, szarpnięcie, pusto, kołyszący się wieszak, cisza. Tunel za nią dalej jest zamknięty.
- Drapanie po ścianie, papieros, w świetle zapalniczki ślady dłoni i paznokci na ścianie, dmuchnięcie przy uchu. Ślady zostają.
- Śpiew zza wrót: melodia z magnetofonu, wolniejsza i stłumiona, urywa się 3 m przed wrotami. Rozmowa przez radio, wybór `heard` (insist albo doubt). Magnetofon leży na ladzie i milczy.
- Znak w holu większy, a K1 niżej i w węższym kadrze: w siatce 2 × 2 widać gwiazdę.
- Zapis w wersji 8, starsze kasety wczytują się dalej. Autozapis przed piwnicą, po szafie i po śpiewie. Panel debug: K3, śnieżenie, kabel, szafa, papieros, śpiew.
- Nowe testy (`cellar …`), widoki piwnicy w `scripts/views.js` nie są już czarne.

## [v0.13.1] 2026-12-23: Akt I, cz. 1: Wejście i sprzęt
- Szef w biurze każe sfałszować nawiedzenie: „Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie”.
- Drzwi główne zatrzaskują się po kilku krokach i zostają zamknięte do końca gry. Wybór: sprawdzić albo zostawić. Próba wyważenia barkiem z drugą osobą, kurz, huk, lekki ruch obrazu. Do drzwi można wracać i szarpać.
- Okno obok wiatrołapu: śnieg, płot, światło neonu. Stan „zabite osmalonymi deskami” czeka na flagę `window_boarded`.
- Rozmowa w holu o luksusie i o dzieciach. Ekipa stoi, świeci latarkami na to, o czym mówi, patrzy na mówiącego i schodzi graczowi z drogi. Latarki naprawdę oświetlają ściany.
- Torba na ladzie, magnetofon z własną melodią dziecięcą, czerwony spray. Wybór: malować albo nie. Znak zostaje na zachodniej ścianie i widać go na K1.
- Gracz wybiera, kto idzie do piwnicy. Role w hotelu wynikają z tego wyboru. Ekipa odchodzi na miejsca, potem słychać ją przez krótkofalówkę.
- Rozstawianie kamer i machanie dopasowane do nowego podziału, nowa kwestia o znaku.
- Okienko wyboru w prawym dolnym rogu: nie zasłania ludzi ani środka obrazu.
- Usunięte: scenki „demo”, „Też to słyszysz?”, stare zadania z oglądaniem drzwi, recepcji, zegara i baru oraz stare komunikaty radiowe z wejścia.
- Zapis w wersji 7, starsze kasety wczytują się dalej. Panel debug: wejście, torba, podział, kamery. Nowe testy (`hall …`) i zdjęcia `scripts/hall-shots.js`.

## [v0.12] 2026-12-23: Prolog: ulica i płot
- Ulica: osobne małe miejsce między biurem a hotelem. Bloki z wielkiej płyty, latarnie, zaspy, padający śnieg, zakręt, garaże i działki. Światło latarni policzone raz.
- Hotel X z zewnątrz według szkicu: wieżyczki, szczyt, złote szyby, daszek na kolumnach, neon z trzema działającymi literami, spalona sala z tyłu. Wychodzi z mgły w kolejności: neon, sala, front.
- Ekipa idzie z graczem: czeka, nadrabia, nie wchodzi w niego, mówi, odwraca głowy, ma parę z ust. Nowe sylwetki czterech osób, te same w hotelu.
- Siedem rozmów w marszu dla każdego z czterech składów, dwa wybory (zapalniczka, „Zawracamy?”), postać w oknie.
- Płot: znicze i pluszaki, latarki, trzy wejścia (brama, siatka, dostawy), każde zostawia ślad. Flagi `lighter`, `turn_back`, `entry`, `hurt`.
- Dźwięki z kodu: śnieg pod butami, buczenie latarni, telewizor, pies, pociąg, neon, taśmy, łańcuch.
- Autozapis na ulicy, za zakrętem i po płocie. Stare kasety działają jak dotąd. Panel debug: ulica, zakręt, brama, skład.
- Nowe testy (`street …`) i zdjęcia `scripts/street-shots.js`.

## [v0.11] 2026-12-23: Prolog: biuro
- Cz. 1, „miejsce i szef”:
  - Biuro w TV.pl jako osobne małe miejsce: gracz siedzi przy biurku, pali, rozgląda się w ograniczonym zakresie. Za oknem zmierzch przechodzi w noc.
  - Scena P1: radio, szef bez twarzy, dwa wybory, „DZISIAJ!”, spadająca kartka od córki. Scena P2: telefon od żony, można nie odebrać.
  - Dźwięki z kodu: zapalniczka, wydech, świetlówka, kroki, drzwi, telefon, szum radia. Kwestie mają id, więc nagrania głosu wystarczy dołożyć do folderu.
  - Nowa taśma zaczyna się w biurze. „Pomiń prolog” po pierwszym przejściu. Stare kasety wczytują się w hotelu jak dotąd.
  - Panel debug: P1, P2, P3, hotel. Nowy zestaw testów „office” i zdjęcia `scripts/office-shots.js`.
- Cz. 2, „Zbieraj ekipę”:
  - Komputer na biurku: ✋ przybliża ekran, lista pięciu osób, teczki z rozmazanym zdjęciem, „ZADZWOŃ”, licznik 0/3. Dopisek ołówkiem w teczce Ewy.
  - Pięć rozmów telefonicznych. Tomek może odmówić, Paweł jest chory, trzy osoby zawsze się znajdą.
  - Zakończenie: trzy nazwiska, papieros, kartka od córki, ciemność z krokami, drzwiami auta i silnikiem.
  - Skład w hotelu zależy od wyboru: imię, kurtka i kwestie. Zbyszek zastępuje nieobecną osobę i mówi po swojemu. Kwestie osobiste tylko od właściciela.
  - Jeden wpis na osobę w `src/content/people.js` (miejsce na modele i zdjęcia).
  - Testy: cztery składy od nowej taśmy do końca Aktu I, komputer na czterech rozmiarach telefonu, dwa palce naraz.

## [v0.10] 2026-12-23: Lalki
- Cz. 1, „wygląd”:
  - 20 lalek szmacianych w różnych nadpalonych strojach zamiast zastępników: nowe ciała, twarze, pozy i miejsca w sali. Głowa każdej obraca się osobno, balon to osobny obiekt.
  - Guziki odbijają latarkę z daleka. Sadza pod nogami. Kamera K1 ma wyblakłe kolory, więc lalkę w holu widać na niej bez podświetlania.
  - Na talerzach zwęglone resztki, ściany sali bardziej osmalone, złota krawędź sceny ciemniejsza.
- Cz. 2, „zachowanie”:
  - Lalki zmieniają się tylko wtedy, gdy od sekundy nie widzi ich gracz ani włączona kamera: obrót głowy do gracza, balon puszczony za jego plecami, strażak w holu z klipem na K1.
  - Sala balowa prawie bez dźwięku: szmer żyrandola i rzadki skrzyp deski, który urywa się przy odwróceniu.
  - Klipy monitora mogą mieć szum (`snow`). Zapis pamięta stan lalek, starsze kasety się wczytują.
  - Przyciski zdarzeń w panelu debug. Nowe testy, w tym 10 minut losowego rozglądania.

## [v0.9] 2026-12-22: Setup i monitor 4 kamer
- Cz. 1 (2026-12-22), „plan i koniec kamery w ręku”:
  - Usunięta kamera gracza: REC, noktowizja, wizjer, nagrywanie ujęć, przyciski i klawisze C / N.
  - Zadania Aktu I: podejdź do rzeczy i popatrz na nią przez sekundę. Nowe teksty zadań i podpowiedzi, poprawione kwestie o filmowaniu.
  - Zegar nocy w `clock.js`. Zapis w wersji 6, starsze kasety się wczytują.
  - Plan monitora: `docs/ETAP-MONITOR.md`. `views.js` umie zdjęcia z miejsc wszystkich kamer (50–54).
- Cz. 2 (2026-12-22), „monitor, przewijanie i scenki”:
  - Cztery kamery na monitorze w bazie, siadanie przed nim, powiększanie, stany kamer (brak sygnału, działa, śnieży, brak obrazu), K2 na strych z panelu debug.
  - Przewijanie ◀◀ / ▶▶ z krótkich klipów zamiast nagranego obrazu.
  - Sceny 3, 4, 5 i test sceny 13 w jednej drodze z zadaniami Aktu I. Wrota otwierają się dopiero w scenie 13. Ruchome drzwi pokoju 101. Tomek umie machać.
  - Poprawka: przycisk ✋ nie znika już po rozmowie przez radio albo wyborze.
- Cz. 3 (2026-12-22), „sprawdzenie i scalenie”:
  - Poprawki z niezależnego przeglądu: nieodebrane radio nie zatrzymuje gry, zadanie z komputerem nie znika, zegar nie przeskakuje 23:20, taśma jest prawdziwa po wczytaniu, stara kaseta z sali balowej nie zamyka w niej gracza.
  - Płynne pierwsze wejście do bazy i siadanie; kamery rysują się tylko, gdy widać monitor.
  - Lalka z klipu działa na każdej kamerze. Instrukcja „Jak dodać własne nagranie” w `STATUS.md`.
  - Długi test: dodatkowe 5 minut przed monitorem.

## [v0.8] 2026-12-22: Nowy hotel
- Cz. 1 (2026-12-22), tylko dokumenty: hotel w wariancie C z wielkimi wrotami sali na wprost wejścia, sceny dopasowane do nowego układu, plan zmian w kodzie (`docs/ETAP-HOTEL.md`). Gra bez zmian.
- Cz. 2 (2026-12-22), „szara bryła”:
  - Cały hotel do przejścia: piwnica, parter, piętro 1, piętro 2, strych, bunkier. Schody główne w holu i klatka służbowa od piwnicy po strych, barierki przy pustkach, scena w sali.
  - Wielkie wrota sali na wprost wejścia; wrota, balkon, szafa i drzwi główne chodzą na flagi. Drzwi główne nie zatrzaskują się po wejściu. Winda zamknięta.
  - Ekipa chodzi po schodach (Tomek schodzi z galerii). Strzałka prowadzi do najbliższych schodów z napisem „w górę” / „w dół”; ma nowy kształt, bo równy trójkąt obrócony o 30° wyglądał, jakby pokazywał w drugą stronę.
  - Akt I i demo w nowych miejscach (bar w jadalni, ujęcie „baza” zamiast plakatu).
  - Zapis w wersji 5 pamięta piętro; starsze kasety zaczynają w holu nowego hotelu.
  - Rysowane jest tylko to, co widać. Panel debug: wybór piętra, drzwi.
  - Testy: `check-map.js` bez przeglądarki (2 s), `check.js` w częściach naraz.
- Cz. 3 (2026-12-22), „wygląd”:
  - Hol: bordowe wrota 5 m ze złotym szczytem i zegarem, okrągłe złote klamki, dwa biegi schodów z czerwonym chodnikiem, żyrandol z kryształami, złote balustrady, kolumny, recepcja. Wrota widać od progu.
  - Sala balowa: sadza, parkiet, długi stół z talerzami, scena z kurtyną i zieloną poświatą wyjścia w szparze, 20 lalek w miejscach z planu, chłopiec z czerwonym balonem.
  - Piętra w swoich kolorach (bordo, zieleń, fiolet), umeblowane pokoje, baza z monitorem, szatnia, jadalnia, kuchnia, klatka, piwnica z szafą, kotłownia, strych; bunkier pusty.
  - Stany wrót na fladze `gates_look`: taśma, urwany pas, ruszająca się klamka, gazeta, lalka w holu. Zmieniają się tylko, gdy gracz nie patrzy. Przycisk w panelu debug.
  - Światło nieruchome liczone raz przy starcie. `node scripts/views.js` robi pary „projekt | gra”.
  - Po przeglądzie: zmiana mebli na mapie nie zatrzymuje startu gry, start na iOS 15.0–15.3, skrzydło wrót nie odrzuca gracza, bez przycięcia przy pierwszym otwarciu wrót.
- Cz. 4 (2026-12-22), „poprawki i scalenie”:
  - Jasność: z progu sali widać chłopca i czerwony balon, najbliższe lalki są czytelne; jaśniejsze pokoje 101–103, piwnica i strych. Reszta hotelu bez zmian.
  - Po przeglądzie: „Też to słyszysz?” przed otwarciem wrót, łóżka dorosłych w 104 i apartamentach (plecaków równo 20), uszkodzona kaseta nie zatrzymuje startu, pauza puszcza joystick, zamykane drzwi wypychają gracza prosto, pokój 203 zamiast 214 w radiu, data na kamerze 14.01.2000, usunięty martwy kod.
  - `node scripts/route.js`: symulowany gracz przechodzi sceny 1–29 (12:39 marszu, najdłuższy odcinek 57 s). `views.js` robi zdjęcia kilka razy szybciej i umie „przed | po”.

## [v0.7] 2026-12-22: Krótkofalówka, zadania, prowadzenie, ekipa
- Krótkofalówka przy pasku: sygnał i migający 📻, „▶ Posłuchaj” / „🎙 Odpowiedz”, odpowiedzi zmieniają dalszy ciąg, ważne wiadomości odzywają się same. Jedna kolejka kwestii: nigdy nie mówią dwie osoby naraz.
- Zadania zamiast notesu 📓: jedno zdanie u góry, strzałka przy krawędzi, dźwięk z kierunku celu, „?” po 2 minutach bez postępu. Ujęcia Aktu I przychodzą po kolei jako zadania.
- Ekipa: Ewa, Magda, Tomek; sylwetki z latarkami chodzą do punktu i za graczem. Demo z Tomkiem (recepcja, bar).
- Zapis w wersji 4 z migracją starszych kaset.
- Po przeglądzie: odpowiedź przez radio w trakcie sceny nie blokuje gry, pytanie bez odpowiedzi czeka (także po zapisie), zapis w scenie wejścia nie gubi rozmowy ekipy, ważne wiadomości nie czekają za nieodebranymi.

## [v0.6.1] 2026-12-13: Stabilność
- Ruch: limit klatek nie liczy czasu podwójnie (gra nie biegnie za szybko); chód 1,2 m/s, bieg dalej na joysticku z histerezą.
- Mniej wyrzucania z gry: zapis co 30 s i przy wyjściu z karty, „▶ KONTYNUUJ” po przeładowaniu, „wstecz” i pion pauzują, utrata obrazu bez przeładowania, błąd w klatce nie zatrzymuje gry, zakończenie zapisywane.
- Dziennik zdarzeń w telefonie (błędy, utraty WebGL, przeładowania z powodem, zapisy, pauzy, najdłuższa klatka, przeglądarka i ekran); panel debug z zakładką „Dziennik”, FPS średnim i najgorszym z 10 s, pamięcią GPU i przyciskiem „Kopiuj raport”.
- `npm run soak`: 20 minut gry przyspieszonym krokiem z asercjami na geometrie, tekstury, zadania zegara, połączenia dźwięku, wywołania rysowania i błędy konsoli.
- Naprawiony wyciek węzłów dźwięku (kroki, trzaski, dzwonek, muzyka zza drzwi nie odłączały się po wybrzmieniu).
- Sterowanie: obręcz joysticka idzie za daleko odjechanym kciukiem; 📻 📓 ❚❚ i menu pauzy działają po podniesieniu palca (muśnięcie nic nie robi, działa przy trzymanym joysticku); „Wznów” wraca do pełnego ekranu (Android).
- Po przeglądzie: „Menu główne” naprawdę kasuje „KONTYNUUJ”, scena z błędem się kończy zamiast blokować grę, czarny ekran po utracie obrazu mówi, że gra jest zapisana, i przez 3 s czeka na obraz, drugi „wstecz” na Androidzie też tylko pauzuje.

## [v0.6] 2026-12-11: A2 Silnik scenek
- Scenki jako dane (`src/content/scenes.js`, teksty w `pl.js`): kwestie, pauzy, dźwięki, wybory, „patrz na”, ✋, flagi i warunki. Silnik w `src/scenes.js` na zegarze gry (staje w pauzie), jedna scena naraz z kolejką.
- Wyzwalacze: pomieszczenie, odległość od punktu, flaga, koniec innej sceny, przycisk ✋.
- Wybory na ekranie: duże przyciski po prawej, działają, gdy drugi kciuk trzyma joystick, i nie zasłaniają rozglądania; na komputerze klawisze 1/2/3. ✋ tylko przy obiekcie, na który patrzysz (komputer: E).
- Napisy z wyróżnionym imieniem mówiącego.
- Autozapis na początku każdej sceny; zapis per moduł (wersja 3) z migracją kaset v0.4 i v0.5; zegar gry czyszczony przy wczytaniu.
- Demo w holu: „Też to słyszysz?” (wybór w marszu, dwa różne ciągi dalsze) i księga gości przy recepcji.
- Panel debug: skok do sceny, wybór 1–3, ustawianie flag.

## [v0.5] 2026-12-11: A1 Porządki
- Bez baterii: nic się nie zbiera, kamera i noktowizja działają bez limitu.
- Klauny zastąpione nieruchomymi lalkami szmacianymi (25 sztuk, model zastępczy, 2 wywołania rysowania). Nie ma pościgu, ataku ani ekranu „KONIEC TAŚMY”. Usunięte straszaki zależne od klaunów (odwrócony manekin, liczenie widowni 23 → 24); po wyjściu z sali zostaje sam komunikat przez krótkofalówkę.
- Jeden zegar gry (`src/clock.js`): napisy, cisza i podpowiedzi stają w pauzie.
- Limit klatek: 30 kl./s na telefonie, 60 na komputerze (`T.fpsCap`).
- Utrata obrazu (WebGL) na iPhonie: zapis, „Dotknij, aby wznowić”, powrót do tej samej kasety. Bez WebGL 2 gra mówi to wprost zamiast czarnego ekranu.
- Zapis w wersji 2: stare kasety z v0.4 wczytują się (migracja), uszkodzone pokazują się jako puste.
- Drobne: przyciski u góry 48 px i nie zasłaniają licznika taśmy, bez `structuredClone` (starsze iOS), liczby autozapisu i końca Aktu I w `tuning.js`.
- W holu 10 wywołań rysowania zamiast ok. 25. Build 641 kB (było 666 kB).

## [dokumentacja] 2026-12-11: Nowy kierunek
- Dokumentacja przebudowana pod `docs/SCENARIUSZ-ROBOCZY.md` (Szymon i Daria): Hotel X, pożar sali balowej z dziećmi w sylwestra 1999/2000, akcja ok. 14.01.2000, złe lalki szmaciane w strojach karnawałowych, okultyści, brak ekwipunku, krótkofalówka, setup z 4 kamerami i przewijaniem, scenki z wyborami.
- Nowe: `SCENY.md`, `POSTACIE.md`, `HOTEL.md` z rzutami (`docs/hotel-projekt/`), `DO-DECYZJI.md`, `PLAN-PRZEBUDOWY.md`. Przepisane: `FABULA.md`, `SWIAT.md`, `GDD.md`, `WIZJA.md`, `STRACH.md`, `ROADMAP.md`, `STATUS.md`, `CLAUDE.md`.
- Kod gry bez zmian (nadal v0.4).

## [v0.4] 2026-12-10: Reportaż
- Notes (📓 / J): papierowy zeszyt z odręcznym pismem, lista 7 ujęć Aktu I i 3 ukrytych. Ujęcie zalicza się, gdy cel jest w środku kadru, w zasięgu i niezasłonięty, a ty nagrywasz go 3 s (ramka i pasek w wizjerze, sygnał, wpis z godziną i notatką).
- Krótkofalówka (📻 / R powtarza ostatnią wiadomość): kolejka wiadomości, trzaski, napisy. Ekipa: Realizatorka i Kierowca przy busie, Dźwiękowiec na piętrze; kwestie zgodne z charakterami z SWIAT.md, przypisane do id postaci.
- Głosy: jeśli plik `public/assets/voice/<id>.mp3` jest na liście `index.json`, gra go odtwarza. `docs/GLOSY.md`: wszystkie kwestie z id i wskazówkami do nagrania.
- 23:40: radio milknie w pół zdania na 10 s, potem rozmowa toczy się dalej bez wyjaśnienia.
- Zapis: 3 kasety w menu magnetowidu („Nowa taśma” / „Wczytaj kasetę”), autozapis w bezpiecznych punktach i przy ważnych zdarzeniach; „Przewiń taśmę” po śmierci wczytuje ostatni zapis.
- Pauza (❚❚ / P / Esc / utrata myszy): Wznów, Ustawienia (czułość, jasność, głośność, rozmiar napisów), Menu główne (zapisuje).
- Akt I od wejścia do sali balowej; po zebraniu ujęć i przed północą: „Ciąg dalszy nastąpi…”.
- Testy: wykrywanie ujęć (w środku kadru tak, obok nie), kolejka i powtórka radia, 23:40, zapis → zmiany → wczytanie, wczytanie kasety po przeładowaniu strony, pauza, zakończenie.

## [v0.3] 2026-12-10: Klauny
- Sala balowa (dobudówka na północ od holu, 6 m wysokości): scena z czerwoną kurtyną, galeria widowni, żyrandole, 4 rzędy krzeseł, 22 manekiny-klauny + „Bez tabliczki”. Drzwi z holu otwierają się ze skrzypieniem, gdy podejdziesz.
- Manekiny budowane w kodzie: porcelanowe twarze z pęknięciami i wyblakłym makijażem, szklane oczy łapiące światło latarki, kryzy, rękawiczki, kostiumy w romby i grochy, czapki, meloniki, cylinder; tabliczki z imionami; teatralne pozy. 6 wariantów dekoracyjnych (instancje) + Bombel (gruby, czerwony nos) + „Bez tabliczki” (frak, cylinder, bez uśmiechu) + stojący manekin w holu.
- Zasada widzenia: w Akcie I zatrzymuje je wzrok gracza i kadr nagrywającej kamery; w Akcie II (flaga) tylko nagrywająca kamera. Ruch skokowy po siatce tylko poza wzrokiem, zmiana pozy i obrót głowy w twoją stronę, gdy nie patrzysz.
- Bombel: czujny na zapleczu przy kuchni, poluje po twoim pierwszym wyjściu z sali balowej. Bliskość: zakłócenia obrazu, pomruk, migotanie latarki.
- Atak: kamera upada, obraz się sypie, cisza, ekran „KONIEC TAŚMY”, przewinięcie do ostatniego punktu kontrolnego.
- Zdarzenia: strefy pomieszczeń, licznik odwróceń, globalny cooldown. Straszaki: dzwonek recepcji dzwoni sam, manekin w holu odwrócony po powrocie, liczenie widowni przez kamerę 23 → 24, zakłócenia przy klaunie.
- Debug: przełącznik Aktu II, „Bombel: łowca”, „Straszak teraz”, stany klaunów, klauny na mapie.
- Testy: klaun stoi w kadrze, rusza się poza wzrokiem, Akt II, atak → KONIEC TAŚMY → przewinięcie, drzwi sali, widownia 23/24, dzwonek, manekin w holu; draw calls ≤ 25.

## [v0.2] 2026-12-10: Kamera i dźwięk
- Ekran startowy jak menu magnetowidu: „Włóż kasetę” → Nowa taśma / Ustawienia, prośba o ciemny pokój i słuchawki, kalibracja jasności (zapisywana). Pierwsze dotknięcie odblokowuje dźwięk, „Graj” próbuje włączyć pełny ekran i orientację poziomą.
- Kamera w ręku: przycisk 🎥 / C / prawy przycisk myszy; wizjer z narożnikami, REC z licznikiem taśmy, bateria, data „GRU 17 1999” i zegar gry od 21:30; REC (przycisk / lewy przycisk myszy); noktowizja (NV / N).
- Bateria: zużycie przy REC i NV (3× szybciej), 2 baterie do znalezienia (recepcja, kuchnia), rozładowana kamera gaśnie z zakłóceniami.
- Efekt VHS jako shader: szum, linie, przesunięcie kolorów, pasek „trackingu”, zakłócenia zależne od baterii i parametru disturbance, noktowizja, winieta.
- Dźwięk z syntezy (`src/audio.js`): wiatr i morze, skrzypienia budynku, pomruk, kroki zależne od podłogi (parkiet, kafle, marmur, beton, dywan), dźwięki kamery, pozytywka w menu; pogłos; wyciszenie, gdy karta jest w tle.
- Scena pierwszego wejścia: drzwi wejściowe zatrzaskują się za graczem (huk, wstrząs, mrugająca latarka, wibracja), z sali balowej gra stary walc, za ścianą coś drapie i się przesuwa, potem pełna cisza. Drzwi zostają zamknięte.
- Nowe znaki mapy: `W` (drzwi wejściowe), `+` (bateria), `~` (dywan).
- Testy: odblokowanie dźwięku po tapnięciu, zużycie baterii przy REC i NV, wyczerpanie i podniesienie baterii, scena wejścia i zamknięte drzwi.

## [v0.1] 2026-12-10: Spacer po holu
- Parter hotelu z mapy tekstowej `src/levels/ground.txt` (44×24 m, legenda w `docs/MAPY.md`): wiatrołap, hol z recepcją, bar, jadalnia, kuchnia, zaplecze z drzwiami do piwnicy, toalety, korytarz służbowy, biuro, portiernia, magazyn, przechowalnia bagażu. Zamknięte: wejście, piwnica, sala balowa, winda, schody.
- Tekstury rysowane w kodzie: tapety, boazeria, kafle, lamperia, parkiet, szachownica, terakota, sufity z zaciekami, okna z księżycem (część zabita deskami).
- Rekwizyty: lada recepcji z dzwonkiem i księgą gości, tablica z kluczami, kolumny, zgaszony żyrandol, meble pod prześcieradłami, bar ze stołkami i butelkami, stoły z obrusami i przewróconymi krzesłami, blaty i piec, zegar zatrzymany na 23:58, plakat „Cyrk Nocy”, zabite schody.
- Sterowanie: joystick pod lewym kciukiem (mocne wychylenie = bieg), rozglądanie prawym, oba naraz; WASD + mysz + Shift. Bujanie kamery.
- Kolizje po siatce ze ślizganiem wzdłuż ścian.
- Latarka z opóźnieniem, mgła, zimne światło otoczenia, poświata księżyca z okien.
- Tryb debug (`?debug`, potrójne stuknięcie w lewy górny róg albo klawisz `): FPS, draw calls, mapa z teleportem, przełączniki.
- `npm run check`: testy kolizji, dotyku, klawiatury, osiągalności pomieszczeń, rozdzielczości, draw calls, konsoli + 15 zrzutów ekranu.
- Tryb autonomiczny w `CLAUDE.md`, nowe dokumenty: `docs/MAPY.md`, `docs/DECYZJE.md`, `docs/STATUS.md`.

## [Etap 0] 2026-12-10
- Vite + Three.js: obracający się sześcian, render 300 px wysokości skalowany bez wygładzania, szum i linie VHS (CSS).
- Ekran „Obróć telefon” w pionie.
- Wdrożenie na GitHub Pages przez GitHub Actions po każdym pushu na `main`.
- `npm run check`: zrzuty ekranu (844×390, 390×844, 1280×720), błędy konsoli, draw calls.

## [docs] 2026-12-10
- Dokumentacja startowa: GDD, fabuła, roadmapa, prompty, setup, research.
