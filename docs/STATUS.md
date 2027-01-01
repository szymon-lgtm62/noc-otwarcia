# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 1.01.2027. **v0.18, v0.18.1, v0.19, v0.20, v0.20.1, v0.20.2, v0.20.3, v0.20.4, v0.20.5, v0.20.6, v0.20.7, v0.20.8, v0.20.9, v0.20.10, v0.20.11, v0.20.13, v0.20.14 i v0.20.14.1 „Wolna droga” gotowe i scalone** (każda ma swój tag). Kolejne zadania: `KOLEJKA-3.md` (PROMPTY 1–3 gotowe, następny: 4). Gra idzie od biura do ciosu w bunkrze (sceny 1–30). Następny krok: uwagi z telefonu do `PLAYTEST.md` i **wybór zakończenia** (trzy propozycje niżej).

## Wznowienie w styczniu
Przerwa od 28.12.2026, wznowione 31.12.2026 PROMPTEM 1. Nic nie jest w trakcie.

**Na stronie:** v0.20.14.1 „Wolna droga, otwarta kotłownia” (gałąź `main`): <https://szymon-lgtm62.github.io/noc-otwarcia/>. Gra idzie od biura do ciosu w bunkrze (sceny 1–30), bez zakończenia.

**Gałąź `etap-v0.20.12`:** jej zmiany są przeniesione i dokończone w v0.20.14.1. Gałąź zostaje, dopóki Szymon nie pozwoli jej usunąć.

**Kolejność:**
1. **Uwagi Szymona z telefonu** (do `PLAYTEST.md`): momenty 18 „Kabel i mokre ślady”, 20 „Papieros i pazury”, 21 „Melodia zza wrót”, 24a „Dłoń na drzwiach”, 40 „Barierka” (potem odcisk na podeście).
2. ~~PROMPT 1~~: zrobiony w v0.20.14.1.
3. **PROMPT 4, 5 i 6** z `KOLEJKA-3.md`, każdy osobno. `npm run soak` na końcu PROMPTU 6.
4. **Decyzje Szymona:** klucz w kotłowni (pomysł w PROMPCIE 4), zakończenie A, B albo C (niżej w tym pliku).
5. **Potem:** ostateczne dialogi, głosy, za cicha krótkofalówka (`hotel loudness`) i szelest zdjęcia (`bunker loudness`). Jeśli gra ma zarabiać, także wymiana dźwięków niekomercyjnych (CC BY-NC, lista w `ASSETS.md`).

**Testy:** po jednym zestawie naraz (`AT_ONCE=1`), bo na laptopie kończy się pamięć.

## v0.20.14.1 „Wolna droga, otwarta kotłownia” (1.01.2027, tag `v0.20.14.1`)
PROMPT 1 z `KOLEJKA-3.md` (dawniej planowany jako v0.20.12).
- **Ekipa schodzi z drogi** w całym hotelu. Pomiar przy wejściu do pokoju, odwróceniu się i wyjściu: najbliższa osoba ok. 1 m przed graczem, wcześniej do 0,36 m. Liczby: `T.crew.give`, kod: `crew.js`, `map.js` (`mouth`, `nook`, `aside`).
- **Kotłownia** stoi otworem przy pierwszym zejściu, zamyka się po papierosie, gdy gracz jest na parterze.
- **Od wrót prosto do sali:** bez siadania do monitora. Nagranie K2 tylko dla chętnych.
- **Przegląd wszystkich zadań od recepcji do wyjścia z sali:** poprawione cztery: „Sprawdź 4 kamery” (wisiało z 4/4), „Idź z ekipą do okna” (ok. 30 s za długo), „Podejdź do drzwi” (ok. 50 s), „Zajrzyj do kotłowni” (ok. 8 s). Pozostałe bez zmian.

- **Testy:** 100 zestawów, po jednym naraz. Nie przechodzą dwa stare (`hotel loudness`: krótkofalówka, `bunker loudness`: szelest zdjęcia). `fall loudness` raz nie przeszedł, a powtórzony przeszedł: szum w słuchawce telefonu leży na granicy słyszalności (też do poprawienia przy dźwiękach).
- **Płynność** (procesor ×4, dwie osoby idą za graczem): pokój 101 i hol po ok. 50–56 klatek, tyle samo co przed zmianą.

### Test na telefonie (3 kroki)
1. Moment 18: w piwnicy zajrzyj do kotłowni, zanim poprawisz kabel. Otwarta i zwyczajna?
2. Moment 26: wejdź do kotłowni, odwróć się i wyjdź. Czy ktoś stoi Ci na drodze?
3. Po powrocie do recepcji: czy od razu wiesz, że masz iść do sali balowej?

## v0.20.14 „Dłoń na drzwiach” (28.12.2026, tag `v0.20.14`)
- **Drzwi wejściowe:** krwawy odcisk we wszystkich trzech wejściach, osobna scena `door_hand` zaraz po oknie (ok. 50 s). Kod: `src/print.js`, liczby: `T.fear.hand`.
- **Podest po upadku:** ten sam odcisk; Nowak odzywa się tylko, gdy na niego poświecisz.
- **Po powrocie z kotłowni** krew jest zaschnięta.
- **Płynność** (komputer, procesor spowolniony 4×): przy drzwiach 57 kl./s (przed zmianą 58), na podeście 57 (58). Wywołania rysowania: 24 i 34 (było 18 i 33).
- **Znany problem, sprzed v0.20.13:** szelest zdjęcia w bunkrze jest tak cichy jak tło (test `bunker loudness`, „every sound behind the wardrobe can be heard”). W wersji v0.20.11 pomiar jest taki sam. Nie poprawiałem, bo zadanie tego nie wymienia.
- **Wyszło słabiej:** rękaw jest gładki, bez fałd, a dłoń na drzwiach nie rzuca cienia. Na podeście odcisk jest mały i namalowany obok znak mocniej przyciąga wzrok. Wskazał to ktoś, kto nie zna gry i widział same zrzuty.

### Test na telefonie (3 kroki, w słuchawkach)
1. Moment 24a: podejdź do drzwi. Czy od razu widzisz dłoń? Czy krzywy mały palec rzuca się w oczy?
2. Przyłóż dłoń, potem patrz. Czy dłoń drugiej osoby naprawdę trafia w odcisk? Czy cisza potem jest za długa?
3. Moment 40, potem zejdź na podest i poświeć na ścianę obok znaku. Czy rozpoznajesz ten palec?

## v0.20.13 „Ślady, papieros, melodia” (28.12.2026, tag `v0.20.13`)
- **Ślady:** jeden za plecami, potem 13 kolejnych na oczach gracza, odstępy od 1,2 do 0,35 s, ok. 12 s. Liczby: `T.cellar.found`.
- **Papieros:** ok. 22 s (było 14). Żar, iskra na czystej ścianie, dwa krótkie skrobnięcia, zupełna ciemność, długie pociągnięcie za plecami, rysy. Liczby: `T.cellar.smoke`.
- **Melodia:** urywa się przy pierwszym szarpnięciu, sekunda ciszy, 15 s odchodzenia (1,3 m/s). Liczby: `T.cellar.song`.
- **Dźwięki dobrane z wykresów, bez odsłuchu.** Skąd wycięty jest każdy: `DZWIEKI.md`.
- **Znany problem, sprzed tej wersji:** test „the radio can be heard over the hotel” (`hotel loudness`) nie przechodzi: szmer krótkofalówki bez nagranego głosu jest prawie tak cichy jak tło hotelu. Pomiar przed zmianami i po nich jest taki sam.

### Test na telefonie (3 kroki, w słuchawkach)
1. Moment 18: popraw kabel i nic nie rób. Czy każdy krok słychać tam, gdzie pojawia się ślad? Czy pierwsze trzy to od razu stopy?
2. Moment 20: zapal papierosa. Czy zdążyłeś się uspokoić? Czy słychać, że pazury przechodzą za plecami?
3. Moment 21: podejdź do wrót i szarpnij. Czy masz wrażenie, że ktoś Cię usłyszał i odszedł?

## v0.20.11 „Piwnica, wrota i ściany” (28.12.2026, tag `v0.20.11`)
- **Kabel:** za plecami trzy mokre kroki, potem widok sam opada na dwa ślady tuż za butami gracza i idzie po kolejnych do szafy. Gdy gracz odwróci się od pustej szafy, podłoga jest sucha.
- **Papieros:** ✋ „Zapal papierosa”, chuchnięcie, ciemność, pazury, widok sam pokazuje cztery świeże rysy.
- **Wrota:** ✋ „Otwórz”, dłoń szarpie gałkę. Melodia oddala się w głąb sali.
- **Ściany:** ok. 500 zniszczeń z 16 kształtów, jedno wywołanie rysowania na część hotelu. Kod: `src/stains.js`, liczby: `T.stains`, zasady: `STRACH.md`.

### Test na telefonie (3 kroki, w słuchawkach)
1. Moment 18: popraw kabel i nic nie rób. Czy ślady tuż za Tobą straszą? Potem otwórz szafę i się odwróć.
2. Przy wyjściu zapal papierosa. Czy chuchnięcie słychać przy lewym uchu, a pazury z lewej?
3. Moment 21: podejdź do wrót i otwórz. Czy melodia odchodzi w głąb, a nie urywa się? Po drodze popatrz na ściany.

## v0.20.10 „Recepcja i kamery” (28.12.2026, tag `v0.20.10`)
- **Torba:** rozmowa o pożarze w marszu, torba na ladzie od razu po dojściu. Od podejścia gracza do lady do melodii ok. 2 s idąc, ok. 3 s biegiem (było 11 s).
- **Kamery:** K1, K4, K2, na końcu K3. K4 gaśnie po ok. 20 s (było 66 s), całość trwa ok. 43 s (było 82 s).
- **K3:** osoba z piętra wiesza kamerę (twarz z rysami), chodzi, świeci do pokoju 101, odchodzi. Drzwi trzaskają za jej plecami. Kod: `src/k3.js`, liczby: `T.k3`.
- **Pokój 101:** drzwi otwierają się na korytarz. Potem są uchylone, gracz może je popchnąć.
- **Szafa** uchylona tylko na taśmie, w ostatniej sekundzie przed śniegiem.
- **Płynność:** powiększona kamera ok. 28 obrazów na sekundę (było 10).
- **Przegląd kodu** znalazł, że większość nagrań zamilkła (błąd tej wersji). Poprawione, pilnuje tego test w `hotel loudness`.

### Test na telefonie (3 kroki)
1. Moment 13: idź do recepcji, raz spokojnie, raz biegiem. Czy na coś czekasz?
2. Moment 15: podłącz monitor i stukaj w kamery. Czy huk Cię przestraszył? Czy od razu widać, że czwórka nie działa?
3. Potem przewiń nagranie K4 do chwili tuż przed śniegiem. Czy zauważasz szafę?

## v0.20.9 „Dźwięki, brama i drzwi” (28.12.2026, tag `v0.20.9`)
- **Nagrania:** `public/assets/sfx`, wczytują się w tle po pierwszym dotknięciu. Który fragment skąd: `docs/DZWIEKI.md`. Głośność: `T.audio.files`. Podłączone: tła, drzwi główne, szarpanie, klamka, skrzypienie, monitor, zasłony. Pazury, chuchnięcie i zakłócenia czekają na v0.20.10–11.
- **Brama:** od ok. 105. metra rozmowa w marszu, najwyżej 8 s do wyboru.
- **Kostka:** noga na drucie, kucanie, rozdarta nogawka, kulenie do podziału zadań.
- **Drzwi:** dłoń gracza na złotej klamce, opór, śnieg z daszku, próg. Potem ekipa wchodzi po kolei.

Sekundy od 85. metra (gracz odpowiada od razu):

| | wybór przy bramie | przejście przez drzwi | zatrzaśnięcie |
|---|---|---|---|
| A idąc | 44 → 29 | 76 → 61 | 80 → 70 |
| B idąc | 44 → 29 | 98 → 82 | 102 → 90 |
| C idąc | 44 → 29 | 99 → 83 | 103 → 91 |
| A biegiem | 41 → 29 | 73 → 58 | 76 → 66 |
| B biegiem | 41 → 29 | 78 → 65 | 81 → 73 |
| C biegiem | 41 → 29 | 95 → 70 | 98 → 78 |

### Test na telefonie (3 kroki)
1. Moment 8: idź prosto przed siebie. Czy bez szukania wiesz, co wybrać i gdzie to jest?
2. Wybierz „Przez płot.” Czy widzisz, co się stało w nogę? Czy kulenie nie wygląda śmiesznie?
3. Podejdź do drzwi hotelu. Czy reagują od razu, brzmią ciężko i czy huk za plecami przestraszył?

## v0.20.8 „Napisy z kamery” (28.12.2026, tag `v0.20.8`)
- **Wybory:** ciemny kafelek z jasną kreską po lewej, żółty numer, ikona mówi, co to jest: dymek (rozmowa), krótkofalówka, dłoń (czynność). Pojawiają się w 0,15 s z jednym drgnięciem taśmy, stuknąć można od razu. Wybrany robi się jasny i zostaje na 0,25 s, reszta gaśnie.
- **Reszta ekranu w tym samym stylu:** zadanie, komunikat ✓, podpowiedź, napisy, przyciski u góry i przy monitorze, menu, ustawienia, kasety, pauza, koniec, „Obróć telefon”, wczytywanie, MOMENTY i NOTATKA.
- **Menu jak magnetowid:** lista, wybrany wiersz odwrócony kolorami, licznik taśmy.
- **Własne ikony** w grubych pikselach zamiast emoji (`src/icons.js`). Czcionka VT323 (35 KB) z naszej strony.
- **Bez zmian:** komputer w biurze (poza ikonami), gazeta, odręczne notatki, obraz z kamer, strzałka.
- Wygląd zmienia się w jednym miejscu: początek stylów w `index.html` (`:root`). Zrzuty wszystkich ekranów: `node scripts/ui-shots.js`.

### Test na telefonie (5 kroków)
1. Menu główne: czy od razu wiadomo, co stuknąć? Wejdź w ustawienia i wróć.
2. Moment 8: trzy odpowiedzi na śniegu. Czy łatwo je przeczytać i trafić kciukiem?
3. Moment 16: odpowiedz przez krótkofalówkę przy monitorze. Czy kafelki nie zasłaniają tego, na co patrzysz?
4. Moment 28: tu odpowiedzi to czynności. Czy dłoń zamiast dymka to mówi?
5. Ustawienia → Napisy: duże. Powtórz moment 16 i sprawdź, czy wszystko się mieści.

## v0.20.7 „Piwnica, gazeta, okno” (27.12.2026, tag `v0.20.7`)
- **Kabel i ślady:** po „Jest obraz.” widok sam odwraca się, zbliża do pierwszego śladu i idzie po kolejnych aż do szafy. Ślady to ciemne, mokre odciski małych bosych stóp.
- **Podejrzenie:** Nowak myśli, że to żart osoby z bazy. Inaczej brzmi, gdy gracz nie powiedział jej o śladach.
- **Ogień:** papieros w ustach, zapalniczka w dłoni z biura, na ścianie małe dłonie. Płomień kładzie się w bok i gaśnie, potem same iskry, drżąca ręka, szybki oddech i serce. „Nic. Nic się nie stało.”
- **Gazeta:** zwykła pamiątka z balu i duża data. Rozmowa o tym, że w Nowy Rok gazety nie wychodzą.
- **Okno:** zasłony zaciągnięte, choć nikogo nie było. Ktoś je rozrywa, za nimi deski, ok. 3 s nikt nic nie mówi. Zostają odsłonięte.
- **Krew (wejście „Przez płot”):** odcisk dłoni na drzwiach i smuga na klamkę. Zadanie „Podejdź do drzwi”, z bliska widok się zbliża.
- **Zadania nazywają piętro:** „Wróć na parter”, „Zejdź na parter”.
- **Ktoś, kto nie zna gry,** z samych obrazków rozpoznał bose stopy, zdmuchnięty płomień, datę, deski i krew. Pomylił się przy trzech rzeczach (dłonie za chude, papieros jak rurka, czerwony pas w szparze): poprawione.
- Kod: `src/smoke.js`, `cellar.js`, `fear.js`, `hallwindow.js`. Liczby: `T.cellar`, `T.fear`.

### Test na telefonie (5 kroków)
1. Moment 18: popraw kabel i nic nie rób. Czy wiadomo, co jest na podłodze?
2. Moment 20: patrz na ścianę, gdy płonie zapalniczka. Czy widać, czyje to dłonie, i że ktoś zdmuchnął płomień?
3. Moment 22: podnieś gazetę. Czy data jest czytelna?
4. Moment 24: stój z ekipą przy oknie. Czy szok jest wystarczająco mocny?
5. Zaraz potem podejdź do drzwi (wejście „Przez płot”): czy krew widać już z daleka?

### Do decyzji Szymona
Drugi czytelnik dostał same rozmowy. Napięcie rośnie do okna, a potem spada. Tych kwestii nie było na Twojej liście, więc zostały:
- **Po oknie** „Wracam do kamer. Ale nie w pojedynkę.” brzmi za spokojnie: właśnie odkryli, że są zamknięci.
- **W kotłowni** „…Mówiłeś, że nic tu nie ma.”: Nowak w grze tego nie mówi.
- **Przy gazecie** „Szef faksu nie umie obsłużyć.” to żart zaraz po najmocniejszym odkryciu.
- **„Drzwi dostaw!”:** nikt tak nie krzyknie.

## v0.20.6 „Kamery i strzałka” (27.12.2026, tag `v0.20.6`)
- **Pokój ochrony:** nasz akumulator na podłodze, stary monitor, haczyki, kubek. Dwa stuknięcia ✋ jak dotąd.
- **Zadanie „Sprawdź 4 kamery” 0/4.** Stuknięcie obrazu zalicza kamerę. Od pierwszej kamery do awarii K4 mija 68–76 s (było ok. 120 s), osoba stoi na K3 18–19 s (było 60 s).
- **K4:** zamknięta szafa, mignięcie, szafa uchylona, po 3 s kamera pada. Potem wybór, kto schodzi. Zawsze schodzi gracz.
- **Ludzie na kamerach** ruszają się ok. 10 razy na sekundę.
- **Strzałka** prowadzi drogą. Symulowany gracz, który zna tylko strzałkę, przeszedł hotel i ulicę (dwa składy, 3 wejścia) bez ani jednego przeskoku stron.
- **Oglądający, który nie zna gry,** zauważył uchyloną szafę i wiedział, że ma zejść poprawić kabel. Przycisk zasłaniający godzinę poprawiony.
- **Przegląd kodu:** 6 uwag. Dwie poważne (gra mogła utknąć po wczytaniu kasety z chwili awarii K4 i po biegu do pokoju ochrony przed torbą) poprawione, z testami.
- Liczby: `T.monitor`, `T.guide`, `T.omens.wait` w `src/tuning.js`.

### Test na telefonie (5 kroków)
1. Moment 15: podłącz akumulator, uruchom monitor i stukaj w obrazy. Czy wiesz, co robić, i czy się nie dłuży?
2. Patrz na ludzi na kamerach. Czy ruszają się płynnie?
3. Moment 17: patrz na K4. Czy zauważyłeś, co się zmieniło, zanim padła?
4. Wybierz „Niech ktoś zejdzie.”, potem idź tylko za strzałką do piwnicy.
5. Wróć do monitora i przewiń taśmę: na K4 widać to samo.

### Znane słabości
- Po „Zostań jeszcze chwilę” osoby na K3 już nie widać, choć mówi, że stoi (jest poza kadrem).
- Szafa uchyla się na 3 sekundy. Kto akurat nie patrzy, zobaczy ją tylko na taśmie.
- FPS na prawdziwym telefonie nie był mierzony.

## v0.20.5 „Plan i wejście” (27.12.2026, tag `v0.20.5`)
- **Torba ze sprzętem jest cały czas w czyichś rękach** (Zbyszek, bez niego Magda): od pierwszej sekundy na ulicy, przez płot, aż na ladę w holu.
- **Plan pada na ulicy:** cztery kamery, magnetofon, akumulator, stare monitory w ochronie, krótkofalówki, spray w kieszeni. Także w biegu.
- **Drzwi wyważa gracz:** trzy stuknięcia ✋, trzy różne uderzenia, po trzecim drzwi na chwilę się uchylają.
- **Kaseta miała być pusta,** a po znaku ekipa wraca do tej melodii i chce szybko skończyć.
- **Test krótkofalówek** uczy: gdy 📻 miga, stuknij.
- Kod: `src/bag.js`, liczby: `T.bag`, `T.hall` w `src/tuning.js`. Nowe momenty: 5a i 13a.
- **Czytelnik, który nie zna gry,** z samych rozmów wiedział, co niosą, skąd monitory i prąd, po co spray i co jest nie tak z nagraniem.
- **Przegląd kodu:** 6 uwag, wszystkie poprawione. Najważniejsze: w biurze zamiast „Szef” pojawiało się obce słowo, a puszka sprayu zostawała w dłoni po malowaniu. Testy znalazły jeszcze jeden błąd: przy wyjściu ewakuacyjnym gra przenosiła gracza pod drzwi wejściowe. Też poprawiony.

### Test na telefonie (5 kroków)
1. Moment 5a: idź za ekipą. Czy widać, kto niesie torbę, i czy rozumiesz plan?
2. Moment 5a jeszcze raz, biegiem do bramy. Czy plan i tak pada przed wejściem?
3. Wejdź do hotelu i szarpnij drzwi. Czy przy trzecim uderzeniu uwierzyłeś, że puściły?
4. Podejdź do recepcji. Czy widać, jak torba ląduje na ladzie, a spray wychodzi z kieszeni?
5. Moment 13a: czy bez instrukcji wiesz, że trzeba stuknąć 📻?

### Znane słabości
- Rozmowę o szefie na ulicy słyszy teraz tylko ktoś, kto po drodze przystaje.
- Kto stoi twarzą do znaku, słyszy rozmowę o melodii, ale nie widzi mówiących.
- FPS na telefonie nie był mierzony.

### Do decyzji Szymona
- Czytelnik uznał za sztywne: „Musimy spróbować je wyważyć.”, „To nie moje.” (kaseta czy melodia?) i „Rozstawiamy kamery i spadamy stąd.”, skoro drzwi są zacięte. To kwestie z Twojej listy, więc zostały.

## v0.20.4-momenty „Momenty i notatki” (27.12.2026, tag `v0.20.4-momenty`)
- **Narzędzie do testowania** dla Szymona: skok do jednego z 45 momentów, zapisane miejsca, notatki. Instrukcja i lista: `MOMENTY.md`.
- Skok w hotelu trwa poniżej 0,1 s, na ulicę ok. 0,5 s (komputer; na telefonie nie mierzone).
- Kod: `src/tester.js`, `src/content/moments.js`; skoki to dalej `toOffice`, `toStreet`, `toHall` w `game.js`. Dokładny krok sceny: `mark` i `hurry` w `scenes.js`.

### Test na telefonie (3 kroki)
1. Ustawienia → „Tryb testera” na „tak”. Zagraj chwilę, pauza → MOMENTY → wpisz „okno” → Enter.
2. Pauza → NOTATKA, napisz zdanie, ZAPISZ. Skocz gdzie indziej, potem NOTATKI → „Wróć tutaj”: ma być to samo miejsce.
3. Menu główne → KONTYNUUJ: Twoja kaseta ma być tam, gdzie była przed skokami.

### Znane słabości
- Zdanie, które ktoś mówił w chwili zapisu, zaczyna się od nowa.
- Pierwszy skok na ulicę zaraz po włączeniu gry czeka, aż ulica się zbuduje (kaseta się przewija).

## v0.20.4 „Trzy wejścia” (27.12.2026, tag `v0.20.4`)
- **Każde wejście przez płot to prawdziwa czynność** z dłońmi gracza, bez czarnego ekranu w trakcie (`src/fence.js`, `src/arms.js`). Opis: `ulica/ULICA-I-PLOT.md` rozdz. 6.
- **Potem gracz sam idzie do drzwi.** Z bramy ok. 12 s, od siatki 38,5 s, od dostaw 30 s. Ekipa wchodzi za nim po kolei i dogania go krokiem.
- **Od wyboru do środka:** A 22 s, B 16 s, C 22–26 s. Samo przejście gracza: 3,5–4,8 s.
- **Wywołania rysowania:** najwyżej 37 (limit 60). FPS na telefonie nie był mierzony.
- Liczby do strojenia: `T.street.fence` w `src/tuning.js`.
- **Oglądający, który nie zna gry,** z samych zdjęć poprawnie opisał wszystkie trzy wejścia. Zauważył osobę przechodzącą przez pręty; to był błąd, już poprawiony.
- **Przegląd kodu:** 4 uwagi, wszystkie poprawione. Najważniejsze: obraz szarpał, gdy gracz rozglądał się podczas wspinania, a ekipa utykała na rogu hotelu.

### Test na telefonie (5 kroków)
1. Wybierz „Przez płot.”. Czy Twoje dłonie trzymają pręty i czy widzisz krew obok nich? Rozejrzyj się w trakcie.
2. Zaraz po wylądowaniu odwróć się. Czy widać, jak reszta przechodzi? Najlepiej ze Zbyszkiem w ekipie.
3. Nowa taśma, „Tniemy siatkę.”. Czy widać cięcie i czy siatka mija Cię blisko, ale nie robi się niedobrze?
4. Nowa taśma, „Od tyłu, przez dostawy.”. Czy zauważasz, że kłódka puszcza sama?
5. Z siatki i z dostaw dojdź do drzwi za strzałką. Czy droga się nie dłuży? W trakcie przejścia zamknij kartę i wróć przez „Kontynuuj”: masz stać przy bramie.

### Znane słabości
- W siatce z daleka słabo widać pojedyncze przecięte druty. Najlepiej widać samo odginanie.
- Przy zeskoku z bramy gracz nie widzi już swoich dłoni, bo patrzy przed siebie.
- Kto od bramy idzie prosto do drzwi, czeka przy nich ok. 3 s (biegnąc dłużej), aż ostatnia osoba przejdzie przez bramę.
- Kto idzie od siatki bez zatrzymywania się, ma ostatnią osobę ok. 15 m za sobą.

## v0.20.3 „Droga do hotelu” (27.12.2026, tag `v0.20.3`)
- **Zapalniczka z ręki do ręki:** po „Trzymaj.” widać całe podanie, ogień, pierwszy dym i oddanie. Papieros jest potem palony w marszu i gaszony w śniegu (`src/lighter.js`).
- **Hotel z daleka to czarna bryła** na jaśniejszym niebie, szyld jest martwy. Raz w grze, przy bramie, zapala się litera T.
- **Ekipa dochodzi do bramy krokiem**, każdy staje w innym momencie, 3,5–5 m od gracza.
- **Okno w holu:** blade światło nocy zamiast neonu.
- Liczby do strojenia: `T.street` (`lighter`, `sign`, `sky`, `night`, `reveal`, `crew`) i `T.hall.window` w `src/tuning.js`.
- **Oglądający, który nie zna gry,** z samych zdjęć opisał podanie zapalniczki obu osobom, literę i spokojne dojście. Hotel nazwał groźnym i opuszczonym, najbardziej z daleka.
- **Przegląd kodu:** 7 uwag, 6 poprawionych. Najważniejsza: na iPhone'ach z iOS 15.0–15.3 gra zatrzymałaby się w biurze; test pilnuje teraz, żeby to nie wróciło. Siódma dotyczy przyszłych modeli `.glb` (opis w `MODELE.md`).

### Test na telefonie (5 kroków)
1. Na ulicy odpowiedz „Trzymaj.” i patrz na ręce. Czy widać, kto trzyma zapalniczkę i kiedy ją oddaje? Rozejrzyj się w trakcie.
2. Idź dalej i zerkaj na osobę z papierosem. Czy pali go po drodze i rzuca w śnieg przed zakrętem?
3. Za zakrętem, przy małej jasności ekranu: czy przy „To chyba tu.” widzisz czarny hotel na tle nieba?
4. Dojdź do bramy i zatrzymaj się. Czy wszyscy podchodzą spokojnie? Gdy usłyszysz bzyczenie, spójrz w górę na szyld.
5. Powtórz podejście biegiem. Potem w holu popatrz przez okno: czy światło jest blade, a hol nadal czytelny?

### Znane słabości
- Podanie zapalniczki trwa 7–8 s zamiast 5–6 s, bo osoba musi dojść do gracza.
- W ciemnych rękawiczkach Zbyszka zapalniczkę widać słabiej niż u Magdy.
- Szyld wisi wysoko: kto nie podniesie wzroku w ciągu 6 s, nie zobaczy litery.
- Z bliska różowy tynk i złoto nadal są trochę bajkowe. Najgroźniejszy jest hotel z 75–95 metrów.

## v0.20.2 „Biuro nocą” (26.12.2026, tag `v0.20.2`)
- **Noc za oknem** od pierwszej sekundy, ta sama ulica co później. W biurze 18:10–18:50.
- **Dwie prawdziwe dłonie:** zapalniczka, gaszenie, pet w popielniczce, słuchawka przy uchu, tarcza, kartka.
- **Monitor z ekipą:** jeden ruch głowy do tego samego monitora, program kadr, teczki ze zdjęciami i stemplem.
- Liczby do strojenia: `T.office` w `src/tuning.js`.
- **Oglądający, który nie zna gry,** z samych zdjęć dobrze odczytał porę dnia, papierosy, rozmowy i monitor.
- **Przegląd kodu:** 12 uwag, żadnej groźnej, 10 poprawionych. Zostały dwie: na ekranach węższych niż 640 px pola w teczce mają ok. 39 px, a dźwięk wybierania numeru gra dalej po przeskoku z panelu testowego (gracz tego nie usłyszy).

### Test na telefonie (5 kroków)
1. Nowa taśma. Zaraz po zapaleniu papierosa popatrz w okno: czy to ta sama noc co na ulicy? Czy biurko nie jest za ciemne?
2. Porozmawiaj z żoną. Czy dłoń ze słuchawką wygląda naturalnie i nie przeszkadza w czytaniu?
3. Drugi papieros zapala się sam. Czy żaden przycisk nie wyskakuje i czy pet zostaje w popielniczce?
4. Podejdź do monitora i otwórz wszystkie teczki. Czy wszystko da się przeczytać i trafić palcem? Obróć na chwilę telefon.
5. Zadzwoń do trzech osób. Czy tarcza kręci się w rytm dźwięku? W połowie rozmowy zamknij kartę i wróć przez „Kontynuuj”.

### Znane słabości
- Papieros w ustach, widziany z góry, jest gruby. Tak wygląda coś trzymanego tuż przed oczami.
- Gdy lewa ręka odkłada słuchawkę, rękaw na chwilę zasłania dłoń i telefon.
- Zdjęcia w teczkach są rysowane, więc pięć osób ma podobne kołnierzyki.

## v0.20.1 „Nowak mówi” (26.12.2026, tag `v0.20.1`)
- **Wybierasz odpowiedź, Nowak ją mówi**, chwila ciszy, dopiero potem ktoś reaguje. We wszystkich scenach, przez krótkofalówkę i przy telefonie. Czynności zostają bez słów.
- **Szef** mówi „Chcę to dzisiaj.”, zanim Nowak odpowie „Nie dzisiaj…”.
- **Testy:** 65 różnych odpowiedzi, każda z każdym składem, z bliska i przez radio, także po wczytaniu kasety z połowy zdania. Niezależny przegląd kodu: 8 uwag, wszystkie poprawione.

### Test na telefonie (3 kroki)
1. Nowa taśma: w biurze odpowiedz szefowi. Czy słychać kolejno: Ciebie, „Chcę to dzisiaj.”, „Nie dzisiaj…”?
2. W holu podziel zadania i odpowiedz przez krótkofalówkę przy kamerach. Czy tempo jest naturalne, czy za wolne? (`T.scenes.answer` w `src/tuning.js`)
3. Wybierz odpowiedź i od razu zamknij kartę. Po powrocie i „Kontynuuj” gra nie powinna pytać drugi raz.

### Teksty, które zmieniłem (najmniejsza możliwa zmiana)
| Scena | Było | Jest | Dlaczego |
|---|---|---|---|
| `child_seen` | „Wierzę ci.” / „Uspokój się.” | „Magda, wierzę ci.” / „Magda, uspokój się.” (albo Tomek) | tuż przed tym ktoś mówi „tam nikogo nie ma” i nie było wiadomo, komu Nowak wierzy |
| `first_unease` | „To przeciąg, wracaj.” | „To przeciąg, wracaj do roboty.” | odpowiedź brzmi „Dobra. Idę na galerię…” |
| `occult_signs` | „Nagrajmy to.” | „Nagrajmy te znaki.” | „to” wskazywało na pustą szafkę na klucze |
| `street_back` | „No to chodź, zanim zamarzniemy.” | „No to wchodźmy, zanim zamarzniemy.” | po „Też bym wolał do domu” brzmiało jak zgoda na powrót |
| `lift_plan` | „Dwa piętra. Co się może stać.” | „Dwa piętra windą. Co się może stać.” | po „Chodź z nami schodami” brzmiało jak zgoda na schody |

### Do decyzji Szymona: miejsca, które budzą wątpliwości (nie ruszałem)
Wskazał je czytelnik, który nie zna projektu.
1. `wardrobe_ask`: po „Sprawdzam.” kwestia „Cały czas byłeś tam sam.” wisi w powietrzu, bo o śladach nikt nie mówił.
2. `rewind_seen`: najpierw „I tak musicie. Innej drogi nie ma.”, dopiero potem, że chodzi o klucze w 203.
3. `lift_plan`: „Nie idę drugi raz obok tamtej.” brzmi, jakby chodziło o windę, a chodzi o lalkę.
4. `embers`: dwie osoby mówią „idę z tobą” i „idę za tobą”, ale do kogo innego: jedna wraca do kamer, druga schodzi z Nowakiem.
5. `argument`: „Sam mówiłeś, że rury” mówi czasem ta sama osoba, która pierwsza powiedziała o rurach.
6. `phone`: „Tato?” pada jako drugie zdanie dziecka, choć brzmi jak pierwsze.

## v0.20 „Zaległe życzenia” (26.12.2026, tag `v0.20`)
- **Śpiew z krótkofalówek** przed strychem, **dwa przebiegnięcia**, **spalone wrota**, **nowa krótkofalówka** i **monitor jak stary kineskop**.
- Każdą rzecz wyłącza jedna liczba w `src/tuning.js` (lista: `DECYZJE.md`, v0.20).
- **Przegląd kodu:** 6 uwag, wszystkie poprawione. Najważniejsze: kroki mogły zabrzmieć o złej porze (nawet pod salą balową), a śpiew zostawał za plecami, gdy gracz szedł dalej.

### Test na telefonie (5 kroków)
1. Usiądź przy monitorze. Czy obraz wygląda jak stary telewizor i nadal widać, co jest na każdej kamerze?
2. Zostań w bazie po pierwszych kamerach i nic nie rób przez pół minuty. Czy słyszysz kroki w holu?
3. Podejdź do zamkniętych wrót, a po otwarciu obejrzyj ich drugą stronę. Czy widać ogień i małe dłonie?
4. W drugiej połowie idź galerią do okna z drabiną i patrz przed siebie. Czy coś mignęło w oknach piętro wyżej?
5. Idź po śladach na strych. Czy śpiew przed drzwiami straszy i czy cisza po nim nie jest za długa?

### Do decyzji Szymona
- Czy ktoś z ekipy ma później wspomnieć o śpiewie? (★ nie)

## v0.19 „Ludzie” (26.12.2026, tag `v0.19`)
- **Ekipa z bliska wygląda jak ludzie:** twarze, dłonie, fałdy, każdy stoi i chodzi inaczej. Im dalej w noc, tym bardziej się kulą.
- **Okienko z twarzą** przy krótkofalówce. Wyłącznik: Ustawienia → „Twarz w krótkofalówce”.
- **Prawdziwe modele:** instrukcja krok po kroku w `docs/MODELE.md`.
- **Przegląd kodu:** 8 uwag, wszystkie poprawione. Najważniejsza: przy każdym wzroście strachu głowy przez sekundę szarpały.

### Test na telefonie (5 kroków)
1. W holu podejdź do każdej osoby na metr. Czy twarz wygląda jak ludzka i zmęczona?
2. Stań i popatrz na nich 20 sekund. Czy każdy stoi inaczej i nic nie szarpie?
3. Odbierz krótkofalówkę w piwnicy. Czy okienko z twarzą jest czytelne i niczego nie zasłania?
4. Porównaj ekipę po sali balowej z początkiem nocy. Czy widać, że się boją?
5. Czy gra dalej jest płynna, gdy cała ekipa stoi blisko?

### Do decyzji Szymona
- Czy okienko z twarzą zostaje domyślnie włączone? (★ tak)
- Czy robisz modele w Meshy albo Tripo? Potrzebny jest płatny miesiąc, bo darmowa licencja nie pasuje do naszej zasady.

## v0.18.1 „Dialogi dla Szymona” (26.12.2026, tag `v0.18.1`)
**Jak przepisać dialogi:**
1. Otwórz `docs/DIALOGI.md` (instrukcja jest na górze) i zmieniaj kwestie. Plik jest gotowy, nic nie trzeba uruchamiać.
2. Zapisz i wpisz w terminalu, w folderze gry: `npm run dialogi:wczytaj`. Jeśli coś jest nie tak, dostaniesz numer linii, a gra zostanie bez zmian.
3. Obejrzyj wynik w grze (`npm run dev`). Żeby zmiany trafiły na stronę, napisz do mnie „wyślij dialogi”.

W grze na telefonie nic się nie zmieniło.

## v0.18 „Szybki start” (26.12.2026, tag `v0.18`)
- **Menu jest od razu**, biuro po ułamku sekundy (tabela przed i po: `DECYZJE.md`). Hotel i ulica powstają w tle.
- **Pasek kasety** widać, gdy pomijasz prolog, wczytujesz kasetę z hotelu albo stukasz szybciej, niż gra się wczytuje.
- **Kod:** `src/main.js` to teraz tylko menu i pasek, gra jest w `src/game.js`, praca porcjami w `src/loader.js`, liczby w `T.start`.
- **Przegląd kodu:** niezależny recenzent znalazł 7 błędów, wszystkie poprawione. Najważniejsze: cisza do końca nocy po utracie obrazu w trakcie wczytywania, mignięcie monitora w biurze, przycięcie na początku ulicy.

### Test na telefonie (5 kroków)
1. Otwórz stronę. Czy menu jest od razu?
2. Nowa taśma, stukaj najszybciej, jak umiesz. Ile sekund mija do biura?
3. W biurze rozglądaj się przez pierwsze pół minuty. Czy obraz się nie zacina?
4. Dojdź na ulicę i do hotelu. Czy przejścia są płynne?
5. Wyjdź do menu i wczytaj kasetę z hotelu. Czy pasek idzie równo do końca?

### Znane problemy
- Na słabym telefonie w pierwszych sekundach biura mogą być pojedyncze krótkie przycięcia, bo w tle powstaje hotel. Jeśli przeszkadzają, zmniejsz `T.start.play` (teraz 6): przycięć będzie mniej, a hotel będzie gotowy później.
- Czasy są z laptopa. Na telefonie dochodzi pobranie gry z internetu (ok. 0,4 MB).

## v0.17.1 „Szlif całości” (24.12.2026, tag `v0.17.1`)
Bez nowych scen i bez zmian w fabule.

- **Wczytywanie** krótsze o ok. jedną trzecią (na laptopie na baterii ok. 17 → 12 s).
- **Biuro i kamery:** „ZADZWOŃ DO TRZECH” na liście, drugi i trzeci numer wybiera się krócej, meldunki kamer idą szybciej.
- **Wybory wracają:** Ewa („Weź go ze sobą”), Magda („Dasz radę?”), Zbyszek („Jesteś trzeźwy?”), po jednym zdaniu w drugiej połowie.
- **Obraz:** 10 najsłabszych miejsc poprawionych, lista przed i po w `PRZEBIEG.md`. Zrzuty leżą na laptopie w `screenshots/v171-przed` i `screenshots/v171-po`.
- **Dźwięk:** szafa i trzaski drzwi charczały (przekraczały zakres głośnika), a twarz na K4 była głośniejsza od szafy. Jest ogranicznik na wyjściu, twarz i cios są cichsze od szafy, pilnują tego testy.
- **Telefon:** napisy nad przyciskiem, większe suwaki, pauza, gdy iPhone przerwie dźwięk.
- **Tempo:** cała gra z napięciem 1–5, oddechami i listą straszaków w `PRZEBIEG.md`. Prosto do celu ok. 43 minuty.
- **Przegląd kodu:** niezależny recenzent przejrzał całość przed szlifem. Najważniejsze poprawione: cisza przed śmiechem dziewczynki nigdy nie zapadała, a skrzypienie drzwi ucinały kroki. Martwy kod usunięty (dzwonek recepcji). Późniejsze zmiany światła i dźwięku sprawdziły testy i mój własny przegląd, już nie osobny recenzent.

**Testy (na ostatniej wersji):** `npm run check` 835 sprawdzeń bez błędu (w 9 częściach), najwięcej 79 wywołań rysowania (limit 100); `npm run soak` bez wycieków; build 1192 kB (gzip 375 kB).

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Nowa taśma. Zmierz, ile trwa wczytywanie, i zadzwoń do trzech osób. Czy telefony się nie dłużą?
2. Wejdź do hotelu. Czy trzask drzwi jest mocny, ale nie charczy w głośniku?
3. Sala balowa: czy przy „To są te dzieci z gazety” widzisz krąg lalek? Czy nie zrobiło się za jasno?
4. Nagranie z K4: czy twarz nadal straszy, choć jest cichsza?
5. Szafa: zapukaj i poczekaj. Potem w tunelu stań i posłuchaj, czy kroki nad głową też stają.

### Do decyzji Szymona
- **Zakończenie:** A, B czy C (niżej). Moja rekomendacja: A.
- **Jasność** sali balowej, strychu i piwnicy: `T.baked` w `src/tuning.js` (teraz 3,2 / 1,7 / 1,4; było 1,6 / 1 / 1).
- **Trzy wracające zdania** z biura: czy brzmią jak Ewa, Magda i Nowak (`GLOSY.md`, ostatnia tabela).
- Sprawy z wcześniejszych etapów niżej są nadal otwarte.

## v0.17 „Szafa i bunkier” (24.12.2026, tag `v0.17`)
Sceny 29–30, ok. 2 minuty prosto do celu, zwykły gracz ok. 4. Przebieg: `AKT-2.md`, minuta po minucie: `PRZEBIEG.md`.

- **Ślady:** mokre stopy z różnych stron, wszystkie do szafy.
- **Pukanie:** trzy stuknięcia, cztery sekundy ciszy, to samo z drugiej strony. Dopiero wtedy tył jest uchylony. Wejście to osobna decyzja.
- **Tunel:** metr szerokości, kurz, melodia i małe kroki nad głową. Stajesz, one też.
- **Bunkier:** świeca, worki, znak, dwadzieścia pustych wieszaków z imionami, zdjęcie z otwarcia hotelu z sygnetem szefa.
- **Cios:** jeden krok za plecami, ciemność, trzask taśmy, „Ciąg dalszy nastąpi…”.
- **Kod:** `src/bunker.js` (co się dzieje), `src/bunkermaker.js` (bryły, zdjęcie), `src/bunkersound.js` (dźwięki), sceny od `all_prints` w `src/content/scenes.js`, liczby w `T.bunker` w `src/tuning.js`.

**Testy (na ostatniej wersji):** `npm run check` ponad 800 sprawdzeń bez błędu (w 9 częściach, bo laptopowi brakuje pamięci na całość), najwięcej 79 wywołań rysowania (limit 100); `npm run soak` 20 minut bez wycieków; build 1192 kB (gzip 375 kB). Cios zmierzony: nie głośniejszy niż szafa.

### Ocena osoby, która nie zna projektu
Najbardziej bała się odpowiedzi zza szafy („sama to wywołałam i muszę pchnąć”), kroków, które stają razem z nią, i światła świecy na końcu tunelu. Najbardziej szkoda jej było dzieci, przez imiona na karteczkach. Szefa na zdjęciu rozpoznała po sygnecie. Poprawione:
- strzałka w tunelu pokazywała w bok, teraz prowadzi za zakręt,
- wieszaki są większe i jaśniejsze, karteczki przy ścianach da się przeczytać,
- na zdjęciu tylko szef nie ma twarzy, ręka jest częścią ciała, nożyczki wyglądają jak nożyczki,
- „Dwadzieścia.” nic jej nie mówiło, więc Nowak dodaje „Tyle co lalek.”,
- świeca gaśnie razem z krokiem za plecami, ściana na zakręcie tunelu nie świeci.
Zostawiłem: znak na podłodze i worki bez wyjaśnienia (tak chciałeś) oraz cios bez pokazywania kogokolwiek.

### Przegląd kodu
Dwóch recenzentów znalazło dwanaście błędów w tym etapie, wszystkie poprawione. Najważniejsze:
- kto po napisie został w hotelu i podszedł do wieszaków, dostawał koniec drugi raz,
- w „czterech sekundach ciszy” kapała woda i stukały rury,
- kaseta zapisana tuż po pchnięciu szafy blokowała dalszą historię,
- melodia nad tunelem co 8 s skakała na pełną głośność,
- krok za plecami był niemy (błąd z ostatniej poprawki, teraz pilnuje go test).

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Wczytaj kasetę z końca v0.16 albo stuknij 3 razy w lewy górny róg i wybierz „A5 szafa”.
2. Zapukaj i nic nie rób. Czy cisza jest wystarczająco długa? Czy odpowiedź słychać zza desek?
3. W tunelu idź, stań, idź. Czy słyszysz, że kroki nad głową stają razem z Tobą?
4. Weź zdjęcie. Czy od razu poznajesz sygnet z biura?
5. Czytaj karteczki, aż będzie po wszystkim. Czy krok za plecami było słychać z właściwej strony?

### Znane problemy
- Płynności, jasności i głośności na prawdziwym telefonie nikt jeszcze nie sprawdził.

### Trzy propozycje zakończeń (nic z tego nie jest w grze)
**A. „Czekam przy drzwiach”.** Nowak budzi się w sali balowej, w kręgu dwudziestu lalek, a z telefonu na ladzie dzwoni jego córka. Drzwi główne otwierają się tylko wtedy, gdy powie prawdę do kamery: kto kazał malować i kto zginął. Kto był szczery przez całą noc (powiedział o śladach, uwierzył w dziecko, pomógł przy płaczu), wychodzi o świcie i niesie na rękach jedną lalkę, coraz lżejszą. Kto kłamał, wychodzi do pustego domu: jest piątek, tylko o wiele lat za późno.

**B. „Materiał miesiąca”.** Szef stoi w bunkrze, tyłem, z sygnetem na dłoni, i proponuje umowę: Nowak odda taśmy i wróci do pracy. To, co ma na taśmach, zależy od gry: sfałszowany znak, nagrane prawdziwe znaki, cztery nagrania ze zniknięciami. Jeśli odda, widzimy reportaż w TV.pl z dopisanym happy endem i nową ekipę jadącą do hotelu. Jeśli odmówi, zostaje, a taśmę ktoś znajduje w śniegu przy płocie: to jest gra, w którą właśnie graliśmy.

**C. „Dwudziesty pierwszy”.** Nowak budzi się przy wieszakach i widzi nową karteczkę: imię swojej córki, a obok imiona zaginionych z ekipy. Może zdjąć tylko jedną. Każde imię, które zawiódł (posłał windą, zostawił na strychu, nie odebrał telefonu), jest przybite mocniej i zajmuje więcej czasu, a kroki na górze zbliżają się do szafy. Kogo zdejmie, ten stoi rano przy drzwiach; na wieszaku, który został pusty, wisi kurtka Nowaka.

**Moja rekomendacja: A.** Spina telefon od dziecka, sfałszowane nawiedzenie i ratunek jednej duszy (`DO-DECYZJI.md` nr 6). Z B można wziąć ostatni obraz: taśmę w śniegu.

### Wszystkie wybory zapisane na kasecie i co mogłyby zmienić
| Flaga | Skąd | Co mogłaby zmienić |
|---|---|---|
| `boss` (`loyal` / `cold` / `silent`) | biuro, rozmowa z szefem | jak szef mówi do Nowaka na końcu i czy proponuje umowę |
| `asked_children` | biuro, „Tam zginęły dzieci.” | czy Nowak może powiedzieć, że wiedział |
| `note` (`taken` / `left`) | kartka od córki | czy ma ją w kieszeni; dowód dla dziecka, że pamiętał |
| `wife_call` (`answered` / `ignored`) | telefon od żony | czy ktoś czeka w domu, pierwsze zdanie w słuchawce |
| `with_ewa`, `with_magda`, `with_tomek`, `with_zbyszek` | wybór ekipy | czyje imiona i rzeczy wracają w finale |
| `ewa_child`, `trust_magda`, `tomek`, `asked_zbyszek` | telefony do ekipy | czy dana osoba wybacza, czy oskarża |
| `lighter` (`shared` / `lied`) | ulica | drobny gest: zapalniczka jako ostatnie światło |
| `turn_back` (`honest` / `promise` / `human`) | ulica | złamana obietnica „godzina i nas nie ma” |
| `entry` (`A` / `B` / `C`), `hurt` | płot | którędy ktoś mógłby wejść albo wyjść; kto był ranny od początku |
| `door_try` | hol | czy ktoś próbował drzwi: kto pyta „czemu nie sprawdziliśmy?” |
| `fake_signs` | malowanie znaku | wina: znak w holu jest Nowaka albo nie |
| `cellar` | podział | kto pierwszy poszedł sam w dół |
| `pushed_pietro`, `lied` | pierwszy niepokój | czy ekipa wierzy w jego słowa |
| `told_prints` | mokre ślady | uczciwość: czy powiedział, co widział |
| `heard` (`insist` / `doubt`) | śpiew w holu | uczciwość, zaufanie do siebie |
| `paper` (`boss` / `nobody`) | gazeta | czy od początku podejrzewał szefa |
| `exit_try` (`shoulder` / `kick` / `call`) | zaspawane drzwi | czy umie prosić o pomoc |
| `base_stays` (`refused` / `asked`) | kłótnia | kto ponosi winę za zniknięcie z bazy |
| `believed_2` | „Widziałam dziecko” | czy dzieci mu ufają |
| `cry` (`help` / `leave`) | płacz w 102 | najważniejsza: czy da się uratować jedno dziecko |
| `checked_hall` | lalka na nagraniu | odwaga: czy lalki w finale patrzą na niego, czy stoją tyłem |
| `filmed_signs` | znaki w 203 | czy ma dowód na taśmie |
| `lost`, `let_go` | winda | kto zniknął pierwszy i czy sam go posłał |
| `went_down` (`for_them` / `base_stays`) | po upadku | czy pobiegł od razu |
| `wardrobe_checked` | koniec smugi | czy szukał rannej osoby do końca |
| `hotel_phone` (`answered` / `ignored`), `told_child` (`soon` / `who`) | telefon na ladzie | obietnica „Zaraz będę.”: dotrzymana albo nie |
| `photo_seen` | bunkier | czy rozpoznaje szefa |

### Do decyzji Szymona
- Które zakończenie: A, B, C czy mieszanka? (nic nie jest zakodowane)
- Czy Nowak ma mówić „Tyle co lalek”? (tak; można zostawić samo „Dwadzieścia.”)
- Czy świeca może gasnąć razem z krokiem za plecami? (tak)
- Czy 20 s spokoju po zdjęciu wystarczy? (`soon` w `T.bunker`)

## v0.16 „Klatka” (24.12.2026, tag `v0.16`)
Sceny 24–28 i telefon, ok. 6,5 minuty (zwykły gracz ok. 10). Na końcu gracz jest zupełnie sam. Przebieg i dialogi: `AKT-2.md`, minuta po minucie: `PRZEBIEG.md`.

- **Upadek:** za plecami śmiech i małe kroki. Gracz odwraca się sam, wtedy to się dzieje. Kto uparcie patrzy, temu na sekundę gaśnie światło.
- **Ranny i ślad:** głos z dołu urywa się w pół zdania. Leży latarka, but i smuga aż do pustej szafy.
- **Cztery nagrania:** gracz sam przewija. Na K4 długo nic, potem twarz. W tym czasie znika osoba z bazy.
- **Telefon na ladzie:** odebrać albo przejść obok.
- **Piwnica:** lalka patrzy w obiektyw. Gdy odwrócisz wzrok, już jej nie ma. Tu jest napis „Ciąg dalszy nastąpi…”.
- **Poprawki z v0.15:** krata z drabiną i lalka na nagraniu z K1 są czytelne od razu.
- **Kod:** `src/fall.js` (co się dzieje), `src/fallmaker.js` (bryły), `src/fallsound.js` (dźwięki), sceny od `attic_fall` w `src/content/scenes.js`, nagrania `fall_…` w `src/content/cameras.js`, liczby w `T.fall` w `src/tuning.js`.

**Testy (na ostatniej wersji):** `npm run check` 764 sprawdzenia bez błędu (puszczone w 8 częściach, bo laptopowi brakło pamięci; jedno przestarzałe sprawdzenie napisu końcowego poprawione i powtórzone osobno), najwięcej 73 wywołań rysowania (limit 100); `npm run soak` 20 minut bez wycieków; build 1167 kB (gzip 365 kB). Twarz na K4 zmierzona: nie głośniejsza niż szafa.

### Ocena osoby, która nie zna projektu
Najbardziej bała się twarzy na K4 i świecących oczu na miejscu Tomka. Najbardziej szkoda jej było Tomka („Tylko nie mówcie mojej mamie”) i siebie jako ojca („Jest piątek”). „Byłem odwrócony” działa. Poprawione:
- lalka za skrzynką wyglądała jak sprzedawca, więc kamera stoi teraz na statywie i widać całą lalkę,
- szalik na krześle wyglądał jak ucięte dłonie, teraz wisi na oparciu,
- ucięty kabel było widać przed odebraniem telefonu, teraz jego koniec leży na podłodze,
- pchnięcie na K2, ręka na K3 i drzwi na K1 są wyraźniejsze.
Zostawiłem: 50 s cichej drogi z piwnicy do bazy (tak chciałeś) i znak na ścianie podestu.

### Przegląd kodu
Dziewięć błędów, wszystkie poprawione. Najważniejsze:
- w sekundzie ciemności świeciła druga latarka i było widać, jak ktoś znika,
- lalka w piwnicy znikała na oczach gracza, który się cofał,
- kto przebiegł obok latarki, dostawał strzałkę z powrotem na górę,
- po wczytaniu kasety upadek mógł się zdarzyć w środku rozmowy.

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Wczytaj kasetę z końca v0.15 albo stuknij 3 razy w lewy górny róg i wybierz „A3 strych”.
2. Przy barierce posłuchaj. Czy odwróciłeś się sam, zanim to się stało?
3. Zbiegnij na dół najszybciej, jak umiesz. Czy urwane zdanie Cię ruszyło?
4. Obejrzyj cztery nagrania. Czy na każdym od razu wiesz, co widzisz? Czy twarz na K4 nie jest za głośna?
5. Odbierz telefon w holu, potem zejdź do piwnicy.

### Znane problemy
- Płynności, jasności i głośności na prawdziwym telefonie nikt jeszcze nie sprawdził.
- Wczytywanie na laptopie na baterii trwa ok. 10–14 s.

### Do decyzji Szymona
- Czy telefon ma dzwonić u każdego, czy tylko u tego, kto w prologu nie odebrał od żony? (u każdego)
- Ile czekać, zanim uparcie patrzącemu zgaśnie światło? (18 s, `stare` w `T.fall`)
- Czy ostatnie, urwane zdania osób na klatce pasują? (`dragged.talk` w `src/content/pl.js`)

## v0.15 „Dzieci” (24.12.2026, tag `v0.15`)
Sceny 17–23, ok. 11 minut (zwykły gracz 15–18). Przebieg i dialogi: `AKT-2.md`, minuta po minucie: `PRZEBIEG.md`.

- **Po balonie gra idzie dalej.** Napis „Ciąg dalszy nastąpi…” jest teraz na strychu. Kaseta z końca pierwszej połowy zaczyna od „Wróć z ekipą do bazy”.
- **Piętro 1:** pokój 101 dzieci z rysunkami, okno z drabiną za kratą, znaki, których nikt nie malował, płacz w pokoju 102 (pomóc albo zostawić).
- **Hol i piętro 2:** lalka w holu na nagraniu, wypalone znaki w apartamencie 203.
- **Winda i klatka:** pierwsza osoba znika. Mokre ślady na strych, K2 przeniesiona na strych.
- **Kod:** `src/kids.js` (co się dzieje), `src/kidsmaker.js` (bryły, rysunki, winda), `src/kidssound.js` (dźwięki), sceny od `regroup` w `src/content/scenes.js`, liczby w `T.kids` w `src/tuning.js`.

**Testy (na ostatniej wersji):** `AT_ONCE=2 npm run check` 674 sprawdzenia bez błędu, najwięcej 69 wywołań rysowania (limit 100); `npm run soak` 20 minut bez wycieków; build 1141 kB (gzip 356 kB). Zrzuty scen 17–23 zrobione od nowa po poprawkach i obejrzane.

### Ocena osoby, która nie zna projektu
Dostała zrzuty, napisy i opis dźwięków. Najbardziej bała się śmiechu po „Hej. Już dobrze.” i postaci w kącie. Najbardziej szkoda jej było dzieci i Tomka. Poprawione:
- żart po zniknięciu („Windą się nie znika”) → „To gdzie jest Ewa?” i cisza; ekipa idzie na strych szukać zaginionej osoby,
- Ewa wspomina syna już w pokoju dzieci, a nie dopiero w windzie,
- szalik, szafka na klucze i drabina za kratą są czytelniejsze,
- prostsze słowa przy kamerach i kluczach.
Zostawiłem: dużo znaków po „Maluj” (tak chciałeś) i wchodzenie do windy mimo braku prądu.

### Przegląd kodu
Niezależny recenzent znalazł dziewięć błędów, wszystkie poprawione i z testem:
- zaginioną osobę dało się jeszcze odsłuchać w krótkofalówce,
- kto czekał na klatce, ten blokował pojawienie się śladów,
- pytanie „Pomóż jej / Zostaw ją” otwierało się przez ścianę albo zostawało po odejściu,
- po wczytaniu kasety gra drugi raz prosiła o rzecz z windy, a „Ktoś tam stoi” traciło sens,
- lalka znikała z holu, zanim ktoś ją zobaczył, a przez lalki w pokoju 102 dało się przejść.

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Wczytaj kasetę z końca pierwszej połowy albo stuknij 3 razy w lewy górny róg i wybierz „A3 kłótnia”.
2. Idź na piętro 1. Czy znaki naprawdę pojawiły się za Twoimi plecami?
3. W pokoju 102 wybierz „Pomóż jej”. Drugi raz (panel debug: „A3 płacz”) wybierz „Zostaw ją” i idź korytarzem. Co straszy bardziej?
4. Obejrzyj nagranie z K1 i przejdź przez hol. Czy widać, kto tam stoi?
5. Wyślij kogoś windą. Czy zniknięcie Cię obeszło? Czy poznajesz rzecz na podłodze?

### Znane problemy
- Płynności, jasności i głośności na prawdziwym telefonie nikt jeszcze nie sprawdził.

### Do decyzji Szymona
- Kto ma pierwszy widzieć dziecko? (Magda, bez niej Tomek)
- Krata w oknie czy urwana drabina? (krata)
- Czy pięć lalek za plecami w pokoju 102 to dobra liczba? (pięć; lista `UPSTAIRS` w `src/content/dolls.js`)
- Czy słowo „okultyści” ma paść już tutaj? (tak, mówi je Tomek, a bez niego Zbyszek)
- Ostatnie zdanie każdej osoby w windzie: `lift_ride.talk` w `src/content/pl.js`. (moje, robocze)

## v0.14.1 „Przejście całości” (24.12.2026, tag `v0.14.1`)
Bez nowych scen. Cała pierwsza połowa od biura do balonu przejrzana dla czterech składów. Minuta po minucie, z napięciem 1–5: `PRZEBIEG.md`.

- **Tempo:** 23–24 minuty, gdy idzie się prosto do celu, 30–40 dla zwykłego gracza. Najgęściej jest w magazynie, zaraz potem jest cisza.
- **Spójność:** osoba przy kamerach tłumaczy, czemu zostaje sama. „A my ci wmawialiśmy rury” mówi teraz ta osoba, która to naprawdę mówiła.
- **Telefon:** gra nie staje już przy pierwszym spojrzeniu do sali (na spowolnionym komputerze 0,37 s → 0,04 s). Wczytywanie trwa tam o ok. 0,5 s dłużej.
- **Jasność:** suwak jest w pauzie, w ustawieniach. Teraz wszystkie suwaki mieszczą się na telefonie, a za nimi od razu widać, jak zmienia się gra. W sali balowej oczy po trzech sekundach przyzwyczajają się do ciemności.
- **Porządki:** usunięte licznik „obejrzane” przy kasetach i stare dźwięki, których nic już nie grało (pukanie, walc, dawne drapanie).

**Testy:** `AT_ONCE=2 npm run check` 608 sprawdzeń bez błędu, najwięcej 61 wywołań rysowania; `npm run soak` bez wycieków.

### Przegląd całego kodu
Zrobił go niezależny recenzent, tylko czytając kod. Poprawione:
- **Stare kasety (v0.12–v0.13.2):** kto wszedł wtedy do sali bez oglądania nagrania, po wczytaniu utykał bez zadania. Teraz ekipa dobiega i gra idzie dalej.
- **iPhone z iOS 15.0–15.3:** gra prawdopodobnie w ogóle by nie ruszyła. Usunięte polecenie, którego te wersje nie znają (na takim telefonie nie sprawdzone).
- **Ustawienia:** mieszczą się też na najmniejszych telefonach, a suwaki są wyższe pod kciuk.
- **Obrót telefonu w pauzie:** obraz gry za ustawieniami nie znika.
- **Uszkodzona kaseta:** jej kopia zostaje w pamięci telefonu, zamiast przepaść przy pierwszym zapisie.

### Ocena osoby, która nie zna projektu
Zrozumiała, po co ekipa tu jest i czemu nie wychodzi. Najbardziej bała się dmuchnięcia przy uchu, desek w oknie i pisku za plecami.
- **Poprawione:** data gazety schowana pod dymkiem zadania, korona w popiele podobna do płomyka, za ciemna sala, „✓” przy pierwszym spojrzeniu na lalki.
- **Zostawione do Twojego testu:** nudziły ją telefony w biurze (2:07–4:40) i sprawdzanie kamer (10:29–11:30). Mokre ślady przypominały jej wycinanki z papieru. Pytała też, czemu nikt nie próbuje innego okna.

### Znane problemy
- **Zablokowana albo pełna pamięć przeglądarki:** gra działa, ale „Menu główne” kasuje noc bez ostrzeżenia. Rzadkie.
- **Siri, budzik albo telefon w trakcie gry (iPhone):** dźwięki z tej przerwy mogą zagrać naraz przy następnym dotknięciu. To przypuszczenie, do sprawdzenia na telefonie.
- **Wybory, których gra jeszcze nie wykorzystuje:** m.in. pytanie o dzieci, telefon żony, książka. Zostają, bo mogą wrócić w drugiej połowie.
- Płynności, jasności i głośności na prawdziwym telefonie nie sprawdziłem.

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Nowa kaseta. Zagraj całość bez panelu debug, od biura do napisu. Ile minut to trwało?
2. Zapisz, gdzie się nudzisz i gdzie jest tego za dużo.
3. W sali balowej otwórz pauzę → ustawienia i przesuń jasność. Która wartość pasuje do Twojego telefonu?
4. Czy gra gdzieś przycina, zwłaszcza przy wejściu do sali?
5. Zamknij kartę w połowie i wróć przez „Kontynuuj”.

### Do decyzji Szymona
- **Inne wyjścia:** ★ zostaje jak jest. Można dodać jedną kwestię, że reszta okien na parterze ma kraty.
- **Domyślna jasność:** ★ zostaje 1. Podaj swoją wartość z kroku 3, a zmienię.
- **Najgęstsze miejsce w piwnicy (ślady, szafa, drapanie, papieros w 70 s):** ★ zostaje. Gdyby męczyło, wypada drapanie.

## v0.14 „Sala balowa” (24.12.2026, tag `v0.14`)
Największy strach pierwszej połowy i jej koniec. Opis i dialogi: `SCENY.md` 14–16, decyzje: `DECYZJE.md`, nagrania: `GLOSY.md`.

- **Próg:** z graczem idą dwie osoby, trzecia zostaje przy kamerach. Między lalkami nie da się biegać, kroki są cichsze.
- **Pierwszy widok:** cisza, dopóki latarka nie znajdzie lalki. Potem trzy krótkie kwestie z pauzami i zadanie „Dojdź do wyjścia za kurtyną”.
- **Drzwi ewakuacyjne** mają gruby spaw. Trzy sposoby (bark, kopnięcie, pomoc drugiej osoby) różnią się obrazem i dźwiękiem, wynik jest ten sam.
- **Balon:** cisza, dwa piski gumy za plecami. Chłopiec stoi tak samo, a balon wisi nad nim. Nikt nie widzi, jak to się dzieje.
- **Wyjście:** każdy reaguje po swojemu, ekipa idzie coraz szybciej. Księżniczka patrzy teraz na wrota.
- **Koniec:** trzy sekundy ciszy w holu, zapis i „Ciąg dalszy nastąpi…”. Można zostać w hotelu albo wrócić do menu.

**Przebieg w czasie** (idąc spokojnie, od końca nagrania z K2):

| Czas | Co się dzieje |
|---|---|
| 0:00–0:33 | „Idziemy razem”, droga przez hol, próg |
| 0:33–0:50 | pierwsze lalki, trzy kwestie i cisza między nimi |
| 0:50–1:15 | droga między lalkami, scena, kurtyna |
| 1:18–1:28 | drzwi, uderzenia, „Zaspawane.” |
| 1:28–1:36 | cisza, pisk gumy, gracz się odwraca |
| 1:36–2:05 | reakcje, radio, wyjście coraz szybciej |
| 2:26 | „Ta księżniczka…” |
| 2:33 | „Ciąg dalszy nastąpi…” |

**Dwa niezależne przeglądy.** Kod: dwie osoby z ekipy szły w tym samym miejscu, kto cofnął się z progu, tracił zadanie, po końcu połowy żadna lalka nie obracała już głowy, a stare kasety przynosiły rozmowy radiowe z v0.5. Wszystko naprawione i dopisane do testów. Osoba, która nie zna gry: najbardziej straszył ją chłopiec z balonem i krąg lalek w ciemności. Nie rozpoznała spawu i nie była pewna, co się zmieniło z balonem. Drzwi mają teraz stalowe płaskowniki, balon najpierw jest nisko przy chłopcu, potem metr wyżej, a gracz mówi „On go trzymał. Kto to zrobił?”. Cztery kwestie brzmią naturalniej.

| | v0.13 cz. 3 | v0.14 |
|---|---|---|
| Wywołania rysowania, najwięcej | 61 | 61 |
| Rozmiar builda | 1090 kB (gzip 339 kB) | 1099 kB (gzip 341 kB) |
| Asercje w `npm run check` | 540 | 593 |

**Testy:** nowe zestawy `ballroom …` (4 składy, każda osoba w piwnicy, trzy sposoby przy drzwiach, bieg, ucieczka, wejście bez oglądania nagrania, nieodwracanie się, zapis w każdym kroku, stare kasety, skoki z panelu). Balon i głowa zmieniają się tylko poza wzrokiem gracza. `npm run soak` przechodzi teraz także scenę z balonem aż do napisu.

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Panel debug (3 stuknięcia w lewy górny róg) → „A2 sala”. Wejdź do sali. Czy widzisz lalki jedna po drugiej, czy jest za ciemno?
2. Przejdź między nimi na scenę, za kurtynę. Czy masz ochotę się cofnąć?
3. Spróbuj otworzyć drzwi. Czy widać, że są zaspawane? Czy uderzenia niosą się po sali?
4. Poczekaj. Czy słychać pisk za plecami i czy od razu wiesz, co się zmieniło?
5. Wyjdź z sali i spójrz na lalkę, na którą świeci ekipa. Na końcu wybierz „Zostań w hotelu”.

### Znane problemy
- Głośność pisku i uderzeń oraz jasność sali na prawdziwym telefonie są nieznane. Liczby: `audio.ballroom` i `ballroom` w `src/tuning.js`.
- Flaga `paper` niczego jeszcze nie zmienia. Jej skutek należy do Aktu III.

### Do decyzji Szymona
- **Kto się obraca:** ★ księżniczka, bo stoi przy drodze powrotnej.
- **Koniec pierwszej połowy zaraz po wyjściu z sali:** ★ tak, zamiast czekania do północy.
- **Po napisie można zostać w hotelu:** ★ tak, obok przycisku „Menu”.

## v0.13 cz. 3 „Gazeta, okno, ogień, wrota” (23.12.2026, tag `v0.13.3`)
Tu kończy się „to tylko praca”. Od gazety boją się wszyscy. Opis i dialogi: `AKT-1.md` rozdz. 8–9, decyzje: `DECYZJE.md`, nagrania: `GLOSY.md`.

- **Gazeta** leży pod wrotami, najpierw widać ją na K2. Gracz trzyma ją w dłoniach: tytuł, data i zdjęcie dzieci w tych samych strojach, co lalki. Mały strażak patrzy prosto w obiektyw. Milknie nawet wiatr, a odłożyć może ją tylko gracz.
- **Kłótnia:** ekipa naprawdę przychodzi. Podejrzany jest najpierw właściciel magnetofonu, potem gracz. Wracają wybory ze znaku (`fake_signs`) i ze śpiewu (`heard`). Wybór zapisuje flagę `paper` (`boss` albo `nobody`).
- **Okno** jest zabite osmalonymi deskami od środka. Skutek płotu: krew na klamce (A), zadrutowana dziura widoczna przez szparę (B) albo łańcuch na drzwiach dostaw (C).
- **Ogień:** cisza, trzask żaru z dołu, pomarańczowe światło spod drzwi kotłowni. Osoba, która schodzi z graczem, widzi dłonie na ścianie. Po otwarciu drzwi światło i dźwięk znikają. Piec jest zimny, na drzwiczkach szron, w popiele korona z papieru.
- **Wrota** otwierają się za plecami. Gracz widzi to pierwszy raz na nagraniu z K2.
- **Mokre ślady** w piwnicy to teraz osobne stopy dziecka: lewa, prawa, palce i połysk.

**Przebieg w czasie** (idąc spokojnie, od końca śpiewu):

| Czas | Co się dzieje |
|---|---|
| 0:00–0:20 | droga do bazy, spokój |
| 0:20–0:30 | gazeta na K2 |
| 0:55 | gazeta w dłoniach, zupełna cisza (tak długo, jak chce gracz) |
| 1:05–2:15 | ekipa przychodzi, kłótnia, 6 s ciszy po „W Nowy Rok gazety nie wychodzą.” |
| 2:20–2:55 | okno zabite deskami, szarpanie |
| 2:55–3:15 | cisza bez wiatru, potem ledwo słyszalny trzask |
| 3:15–3:35 | „Coś się pali”, podział |
| 3:35–4:05 | droga na dół, coraz głośniej, dłonie na ścianie |
| 4:05 | drzwi kotłowni: światło i dźwięk znikają |
| 4:10–5:00 | zimny piec, korona, spokojna droga na górę |
| 5:00–5:45 | „Drzwi od sali balowej są otwarte”, nagranie |

**Dwa niezależne przeglądy.** Kod: stare kasety zapisane po naprawie kabla blokowały grę przy kotłowni, ekipa pojawiała się przy gazecie zamiast przyjść, osoba towarzysząca do końca patrzyła na ścianę w piwnicy, a wiatr nie wracał. Wszystko naprawione i dopisane do testów. Osoba, która nie zna gry: najbardziej straszyła ją cisza po otwarciu kotłowni i czerń w otwartych wrotach. Nie poznawała pieca, popiołu, krwi i desek, więc zostały narysowane od nowa. Cztery kwestie brzmią teraz naturalniej.

| | v0.13 cz. 2 | v0.13 cz. 3 |
|---|---|---|
| Wywołania rysowania, najwięcej | 61 | 61 |
| Rozmiar builda | 1060 kB (gzip 328 kB) | 1090 kB (gzip 339 kB) |
| Asercje w `npm run check` | 490 | 540 |

**Testy:** nowe zestawy `fear …` (4 składy, każda osoba w piwnicy, trzy wejścia przez płot, oba wybory, ucieczka, bieg, zapis w każdym kroku, stare kasety; nic nie zmienia się na oczach gracza). `npm run soak` przechodzi teraz także od gazety do otwartych wrót. Przebieg całego aktu z czasem zapisuje się w `screenshots/przebieg.txt`.

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Panel debug (3 stuknięcia w lewy górny róg) → „A1 gazeta”. Usiądź przed monitorem, a potem podnieś gazetę. Czy czytasz tytuł bez mrużenia oczu? Które dziecko patrzy na Ciebie?
2. Odłóż ją i zostań z ekipą. Czy kłótnia brzmi jak prawdziwi ludzie?
3. Idź za nimi do okna. Czy od razu widać, że jest zabite?
4. Zejdź do piwnicy. Czy słychać ogień coraz bliżej i czy widać światło pod drzwiami? Otwórz je. Czy ta cisza działa?
5. Wróć na górę i obejrzyj nagranie z K2.

### Znane problemy
- Jasność kotłowni i głośność żaru na prawdziwym telefonie są nieznane. Liczby: `fear.glow` i `audio.fear` w `src/tuning.js`.
- Flaga `paper` niczego jeszcze nie zmienia.

### Do decyzji Szymona
- **Kto patrzy w obiektyw:** ★ strażak, bo jego lalka stoi najbliżej wrót i patrzy na wchodzących.
- **Podpis pod zdjęciem „Dzieci bawiły się do samego końca.”:** ★ zostaje [robocze].
- **Gazeta nie ma widocznej nazwy:** ★ tak, tytuł jest rozmazany.
- **Skąd widać zadrutowaną dziurę (wejście B):** ★ przez szparę w oknie, choć na ulicy jest dalej z boku.

## v0.13 cz. 2 „Niepokój” (23.12.2026, tag `v0.13.2`)
Gracz pierwszy raz naprawdę się boi, ale nikt mu się nie pokazuje, a ekipa mu nie wierzy. Opis i dialogi: `AKT-1.md` rozdz. 5–7, decyzje: `DECYZJE.md`, nagrania: `GLOSY.md`.

- **K3:** „Znowu przeciąg?”, „…Pewnie tak.” i praca idzie dalej. Spotkanie przy recepcji usunięte. Potem ok. 34 s spokoju i dopiero K4 śnieży.
- **Piwnica sam na sam:** „Ja tam drugi raz nie schodzę. Twoja kolej.” Żarówka nad schodami gaśnie za plecami.
- **Magazyn:** krzesła z sali, składane łóżka, walizki, kartony z ozdobami karnawałowymi, dywany, regały, rury.
- **Mokre ślady bosych stóp dziecka** pojawiają się tylko za plecami i prowadzą do szafy. Szafa jest pusta, jeden wieszak się kołysze. Tunel za nią zostaje zamknięty.
- **Papieros przy wyjściu:** w świetle zapalniczki widać na ścianie ślady małych dłoni i paznokci, potem ktoś dmucha w płomień. Ślady na ścianie zostają.
- **Melodia zza wrót:** ta z magnetofonu, wolniejsza. Urywa się 3 m przed wrotami. Magnetofon leży na ladzie i milczy. Wybór zapisuje flagę `heard` (`insist` albo `doubt`) dla części 3.
- **Kamery nie pokazują śladów** ani na podłodze, ani na ścianie: gracz zostaje z tym sam.
- **K1:** znak większy, kamera niżej. W siatce 2 × 2 widać gwiazdę.
- **Dalej jak dotąd:** wrota otwierają się na K2, gdy gracz siedzi przed monitorem, potem sala z lalkami.

**Przebieg w czasie** (idąc spokojnie, porównane z `STRACH.md`):

| Czas | Co się dzieje |
|---|---|
| 0:12 | K3: drzwi się uchylają, rozmowa |
| 0:35–1:08 | spokój, tylko szum monitora |
| 1:08 | K4 śnieży, „Twoja kolej” |
| 1:22–2:12 | droga do piwnicy, żarówka gaśnie |
| 2:14 | kabel, „Jest obraz.”, za plecami ciche plaśnięcia |
| 2:17–2:30 | ślady, coraz ciszej, oddech |
| 2:30 | szafa: szarpnięcie i 4 s ciszy |
| 2:34–2:49 | radio: „Cały czas byłeś tam sam.” |
| 2:51 | drapanie, 3 s |
| 2:59–3:07 | papieros, ściana, dmuchnięcie |
| 3:07–3:31 | spokój, droga na górę |
| 3:31–3:45 | melodia i cisza w pół nuty |
| 3:47–4:15 | rozmowa, nikt nie wierzy do końca |

**Dwa niezależne przeglądy** znalazły i pomogły naprawić:
- *Same zrzuty, napisy i opis dźwięków, oczami kogoś, kto nie zna gry:* zrozumiał wszystko („dziecko albo coś jego wzrostu”, „wciągany w głąb piwnicy”), najbardziej bał się plaśnięć za plecami przy kablu i dmuchnięcia przy uchu, a do piwnicy nie chce wracać. Śmieszyła dłoń z zapalniczką (wyglądała jak stopa), a śladów nie było widać zaraz po odwróceniu. Poprawione: nowa dłoń z zapalniczką i rękawem, ślady bliżej i wyraźniejsze, odciski na ścianie każdy inny i krótsze palce, gałki szafy, jaśniejsza piwnica, druga próba to sama iskra.
- *Kod:* kto po poprawieniu kabla biegł do wyjścia, patrząc w głąb magazynu, blokował się w progu na zawsze (najpoważniejszy błąd, teraz ma swój test); szafa otwierana z boku otwierała się poza obrazem; po melodii zza wrót hotel zostawał cichy do końca nocy; na kasetach sprzed v0.13 magnetofonu nie było na ladzie; papieros mógł mignąć na jedną klatkę.
- *Własne testy:* lalka, która później staje w holu, wychodziła z kadru K1; dwa widoki piwnicy w `scripts/views.js` były czarne.

| | v0.13 cz. 1 | v0.13 cz. 2 |
|---|---|---|
| Wywołania rysowania, najwięcej | 60 | 61 (piwnica: do 18, papieros: 17, hol: 42; limit 100) |
| Rozmiar builda | 1030 kB (gzip 311 kB) | 1060 kB (gzip 328 kB) |
| Asercje w `npm run check` | 427 | 490 |

**Testy:** `npm run check` (nowe zestawy `cellar …`: 4 składy, każda osoba w piwnicy, oba wybory, ucieczka, bieg, zapis w każdym kroku, stare kasety; ślady nigdy nie pojawiają się na oczach gracza, tunel zamknięty) przechodzi: 490 z 490. `npm run soak` przechodzi, od teraz z piwnicą w każdej minucie: po 20 minutach nic nie rośnie. Gdy komputerowi brakuje pamięci: `AT_ONCE=2 npm run check`.

### Test na telefonie (5 kroków, słuchawki, ciemny pokój)
1. Panel debug (3 stuknięcia w lewy górny róg) → „K3”. Usiądź przed monitorem i nic nie rób. Czy pół minuty spokoju jest dobre, czy nudzi?
2. Zejdź do piwnicy i popraw kabel. Czy słyszysz coś za plecami? Czy po odwróceniu od razu widzisz ślady i wiesz, czyje są?
3. Otwórz szafę. Czy to największy skok serca w całej grze? Czy wierzysz, że jest pusta?
4. Idź do wyjścia. Czy widać dłonie na ścianie i czy dmuchnięcie było przy uchu? Czy piwnica nie jest za ciemna?
5. W holu idź za melodią aż pod wrota, potem popatrz na magnetofon na ladzie. Na koniec przeczytaj FPS w piwnicy i w holu.

### Znane problemy
- Piwnicy nikt jeszcze nie widział na prawdziwym telefonie: jasność, FPS i głośność cichych dźwięków są nieznane. Jaśniej: `cellar.eyes` w `src/tuning.js`. Safari na iPhonie sprawdzone tylko z kodu.
- Bez nagrań głosy to pomruk albo trzaski krótkofalówki.
- Wybór `heard` niczego jeszcze nie zmienia. To przyjdzie w części 3.

### Do decyzji Szymona
- **Bose stopy czy buciki:** ★ bose, palce od razu mówią, że to dziecko.
- **Czy kamery mają widzieć ślady:** ★ nie, nikt poza graczem ich nie zobaczy.
- **„Sprawdzam.” po otwarciu szafy:** oceniający wolałby „Sprawdzałem.”, a zamiast „Przesłyszeliście się” proponuje „Zdawało wam się”. ★ Zostaje słowo w słowo tak, jak w Twoim opisie.
- **Pół minuty spokoju przed monitorem:** ★ 34 s. Liczba: `delay: 34` przy `k4_snow` w `src/content/scenes.js`.

## v0.13 cz. 1 „Wejście i sprzęt” (23.12.2026, tag `v0.13.1`)
Gracz wie, po co tu jest (szef kazał sfałszować nawiedzenie), wie, że nie wyjdzie drzwiami, i w dobrym nastroju rozstawia z ekipą kamery. Opis i dialogi: `AKT-1.md` rozdz. 0–4, decyzje: `DECYZJE.md`, nagrania: `GLOSY.md`.

- **Szef:** „Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie”.
- **Drzwi:** huk za plecami po wejściu do holu. Można je sprawdzić (barkiem, z drugą osobą) albo zostawić. Zamknięte do końca gry, zawsze da się podejść i szarpnąć.
- **Okno:** całe, za nim śnieg, płot i blade światło nocy (do v0.20.2: światło neonu). Deski czekają na flagę `window_boarded` (część 3).
- **Hol:** ekipa świeci na to, o czym mówi, odwraca głowy do mówiącego i ustępuje z drogi. Kto stoi obok, mówi bez krótkofalówki.
- **Magnetofon i spray:** własna melodia (`song()` w `src/hallsound.js`: głośność, odległość, rozstrojenie, tłumienie), która wróci zza wrót. Znak albo zostaje na zachodniej ścianie i na K1, albo spray wraca do torby.
- **Znak:** jeden rysunek w `src/signs.js`, gotowy do postawienia gdziekolwiek, także na suficie i w wersji starej.
- **Podział:** wybierasz, kto idzie do piwnicy, reszta dzieli się sama. Role w hotelu wynikają z tego wyboru.
- **Kamery:** zgłoszenia po kolei, „Pomachaj”, a po namalowaniu znaku „Znak wygląda jak prawdziwy”.
- **Dalej bez zmian:** drzwi na K3, spotkanie przy recepcji, otwarte wrota i sala z lalkami.
- **Usunięte:** scenki „demo”, „Też to słyszysz?”, zadania „obejrzyj drzwi, recepcję, zegar, bar” i radio, które się z tym kłóciło.

**Dwa niezależne przeglądy** znalazły i pomogły naprawić:
- *Same zrzuty, oczami kogoś, kto nie zna gry:* wiadomo, po co ekipa tu jest („nagrać duchy dla szefa, a w razie czego je podrobić”) i dlaczego nie wychodzi („drzwi się zatrzasnęły i zacięły”). Nieczytelne były: wyważanie (teraz uderza barkiem), magnetofon (teraz osoba przy ladzie trzyma go w górze) i znak na K1 (teraz widać gwiazdę).
- *Kod:* część rozmowy w holu była bez głosu, gdy gracz stał dalej niż 6 m; drzwi nie drgały pod barkiem; zapis tuż po namalowaniu znaku malował go od nowa; samotne pchnięcie drzwi było skokiem obrazu; na starszych iPhonach (iOS 15.0–15.3) napisy mogły wejść pod przyciski.
- *Własne testy:* po wczytaniu kasety na ekranie mógł zostać stary napis zadania.

| | v0.12 | v0.13 cz. 1 |
|---|---|---|
| Wywołania rysowania, najwięcej | 57 | 60 (hol z ekipą: 34; limit 100) |
| Rozmiar builda | 1000 kB (gzip 303 kB) | 1030 kB (gzip 311 kB) |
| Asercje w `npm run check` | 331 | 427 |

**Testy:** `npm run check` przechodzi (nowe zestawy `hall …`: 4 składy, każda osoba w piwnicy, oba wybory przy drzwiach i przy sprayu, odejście w środku rozmowy, bieg, zapis w każdej scenie, stare kasety). `npm run soak`: 20 minut gry i 5 minut przed monitorem, geometrie, dźwięki i zadania zegara nie rosną. Liczba tekstur waha się między 17 a 19 bez wzrostu. Oba testy przeszły w całości na wersji ze strony. Gdy komputerowi brakuje pamięci: `AT_ONCE=2 npm run check` (dwa zestawy naraz zamiast czterech). FPS na telefonie nie był mierzony.

### Test na telefonie (5 kroków, słuchawki)
1. „Nowa taśma” i biuro do końca, albo panel debug (3 stuknięcia w lewy górny róg) → „A1 wejście”. Wejdź do środka. Czy huk drzwi robi wrażenie i czy od razu wiesz, co się stało?
2. Wybierz „Sprawdźmy je” i szarpnij. Czy wyważanie wygląda na ciężkie? Potem podejdź do okna: czy je zapamiętasz?
3. Przy torbie posłuchaj melodii. Zanuć ją po minucie. Potem wybierz „Malujemy” i patrz na ścianę.
4. Wyślij kogoś do piwnicy, usiądź przed monitorem, wybierz „Pomachaj”. Czy to ciepła chwila? Czy na K1 widać znak?
5. Czy okienko wyboru nie zasłania ludzi i czy trafiasz kciukiem? Na koniec przeczytaj FPS w holu z całą ekipą (3 stuknięcia w lewy górny róg).

### Znane problemy
- Holu nikt jeszcze nie widział na prawdziwym telefonie: FPS i jasność są nieznane. Safari na iPhonie sprawdzone tylko z kodu.
- Na K1 znak jest mały (kamera stoi 16 m od ściany). Gwiazdę widać po powiększeniu kamery, w siatce 2 × 2 to czerwona plamka.
- Bez nagrań głosy to pomruk dochodzący od osoby.
- Znak i melodia jeszcze niczego nie zmieniają w dalszych scenach. To przyjdzie w częściach 2 i 3.

### Do decyzji Szymona
- **Kto dostaje bazę, a kto piętro:** ★ bazę bierze pierwsza wolna osoba z kolejności Ewa, Zbyszek, Magda, Tomek. Ostatnia idzie na piętro.
- **Szczegół znaku:** ★ jedno ramię pentagramu przedłużone i zagięte w hak, jak w propozycji z `AKT-1.md`.
- **Kto maluje:** ★ osoba, która wyjęła spray, gracz tylko decyduje i patrzy.
- **Kwestie przy kamerach dla nowych układów** (np. Ewa w piwnicy, Magda w bazie) są moje [robocze]. ★ Zostają, dopóki nie napiszesz swoich. Lista: `GLOSY.md`.

## v0.12 „Prolog: ulica i płot” (23.12.2026, tag `v0.12`)
Po ciemności na końcu biura gracz staje na zaśnieżonej ulicy i idzie z ekipą do hotelu. Opis: `ulica/ULICA-I-PLOT.md`, plan i metry: `ETAP-ULICA.md`, decyzje: `DECYZJE.md`.

- **Ulica:** osobne małe miejsce, hotel z wnętrzem się wtedy nie rysuje. 60 m między blokami, zakręt w lewo, 60 m do bramy. Latarnie, zaspy, koleiny, padający śnieg; za zakrętem garaże, działki, pustka.
- **Ekipa:** wybrana trójka idzie z graczem, czeka, gdy stoi, i nadrabia, gdy biegnie. Każdy ma swoją sylwetkę i ubranie, w hotelu wygląda tak samo.
- **Rozmowy:** siedem, dla każdego z czterech składów, z dwoma wyborami (zapalniczka, „Zawracamy?”). Ważnych nie da się zgubić, trzy drobne może minąć ktoś, kto biegnie.
- **Okno:** na końcu bloków ktoś patrzy w stronę hotelu, zasłania zasłonę i gasi światło. Nikt o tym nie mówi.
- **Hotel z zewnątrz:** najpierw jaśniejsze niebo, potem czarna spalona sala, czarna sylwetka hotelu, na końcu front (od v0.20.3; szyld jest martwy).
- **Płot:** znicze i pluszaki, cisza, latarki, wybór wejścia: przez bramę (krew na płocie), przez siatkę (wycięta dziura), przez dostawy (kłódka i uchylona brama).
- **Flagi:** `lighter`, `turn_back`, `entry` (A/B/C), `hurt` (kto się skaleczył). Hotel je pamięta, ale jeszcze na nie nie reaguje.
- **Zapis:** sam na starcie ulicy, za zakrętem, przy każdej rozmowie i po płocie. Stare kasety działają jak dotąd. „Pomiń prolog” = wejście przez bramę, skaleczona Magda.
- **Panel debug:** ulica, za zakręt, do bramy, wybór składu.

**Dwa niezależne przeglądy** znalazły i pomogły naprawić:
- *Kod:* pies i pociąg brzmiały tuż przy ekipie zamiast z oddali; po nagłym zamknięciu gry zaraz za płotem ekipa wracała bez latarek; na terenie hotelu były niewidzialne granice (teraz zaspy); skok z panelu debug zostawiał stary stan; „?” mogło się pokazać komuś, kto idzie dobrze.
- *Same zrzuty, oczami kogoś, kto nie zna gry:* czarne szczeliny w śniegu, kaptur jak rama drzwi, usta jak czarna dziura, akcje przy płocie nie do odczytania. Teraz widać, kto się wspina, kto tnie i kto pcha bramę.
- *Własne testy:* idąc wzdłuż płotu, można było stanąć na zniczach; rozmowa wchodziła w ciszę przy oknie.

| | v0.11 | v0.12 |
|---|---|---|
| Wywołania rysowania, najwięcej | 58 | 57 (ulica: 34; limit 100) |
| Rozmiar builda | 909 kB (gzip 267 kB) | 1000 kB (gzip 303 kB) |
| Asercje w `npm run check` | 328 | 331 |
| Długość ulicy i płotu | – | ok. 2–2,5 minuty marszem, 1,5 minuty biegiem |

**Testy:** `npm run check` przechodzi (nowe zestawy `street …`: 4 składy, 3 wejścia, oba wybory, bieg, stanie, schodzenie z drogi, zapis w każdej rozmowie, stare kasety, siedem wejść i wyjść bez wzrostu pamięci). `npm run soak` przechodzi (20 minut, od v0.12 także z ulicą). Nie puszczaj obu naraz: komputer nie nadąża i testy zgłaszają przekroczony czas. FPS na telefonie nie był mierzony.

### Test na telefonie (5 kroków, słuchawki)
1. „Nowa taśma”, przejdź biuro (albo panel debug: 3 stuknięcia w lewy górny róg → „ulica”). Idź przed siebie. Czy od razu wiadomo, dokąd iść, i czy droga jest czytelna w jasnym pokoju?
2. Posłuchaj rozmów. Czy po minucie wiesz, kto jest kto? Zatrzymaj się na chwilę, potem pobiegnij. Czy ekipa zachowuje się naturalnie?
3. Na końcu bloków popatrz na okna przed sobą, potem skręć w lewo. Czy hotel robi wrażenie, gdy wychodzi z mgły?
4. Przy bramie wybierz wejście. Potem wczytaj kasetę sprzed bramy i sprawdź dwa pozostałe. Czy widać ślad i czy wejście do hotelu jest płynne?
5. W środku rozmowy schowaj grę, wróć i wybierz „Kontynuuj”. Potem 3 stuknięcia w lewy górny róg: przeczytaj FPS na starcie, za zakrętem i przy bramie.

### Znane problemy
- Ulicy nikt jeszcze nie widział na prawdziwym telefonie: FPS, jasność i czas wejścia są nieznane. Safari na iPhonie sprawdzone tylko z kodu.
- Bez nagrań głosy na ulicy to pomruk dochodzący od osoby.
- Oceniający zauważył postać w oknie dopiero przy porównaniu dwóch zrzutów. To celowo cichy moment; jeśli na telefonie nikt jej nie widzi, powiększymy okno.
- Sprzed samej bramy spalonej sali nie widać, bo według rzutu stoi za hotelem. Najlepiej widać ją zaraz za zakrętem.
- Skutków wyborów z płotu w hotelu jeszcze nie ma.

### Do decyzji Szymona
- **Rady przy płocie:** opis mówi „każdy radzi co innego”, ale nie podaje kwestii. ★ Na razie każdy tylko patrzy w swoją stronę. Jeśli chcesz słowa, napisz po jednym zdaniu na osobę.
- **„Ona w ogóle była zamknięta?”** (kłódka od dostaw): ★ mówi Ewa, a bez niej Zbyszek.
- **Kłódka, gdy nie ma Magdy:** ★ Tomek otwiera ją bez słowa.
- **Drobne rozmowy w biegu:** ★ śnieg, szef i „kto stawia hotel” mogą przepaść, gdy gracz biegnie. Pozostałe nigdy.

## v0.11 cz. 2 „Zbieraj ekipę” (23.12.2026, tag `v0.11`)
Prolog jest cały: od zapalniczki do wejścia do hotelu. Opis: `ETAP-BIURO.md` rozdz. 6, decyzje: `DECYZJE.md`.

- **Komputer:** monitor mruga, ✋ przybliża ekran. Lista pięciu osób, teczka z rozmazanym zdjęciem, „ZADZWOŃ”, licznik 0/3. W teczce Ewy ołówkiem „nie bierz jej tam”; nikt o tym nie mówi.
- **Pięć rozmów** słowo w słowo z `PROLOG-BIURO.md`. Tomka można puścić, Paweł jest chory, trzy osoby zawsze się znajdą.
- **Koniec:** trzy nazwiska, papieros, kartka (podnieś albo zostaw), 14 s ciemności z krokami, drzwiami auta i silnikiem, potem hotel.
- **Hotel według składu:** imię, kolor kurtki i kwestie zależą od osoby. Zbyszek przejmuje rolę nieobecnej osoby i mówi po swojemu. O matce mówi tylko Tomek, o trzeźwej nocy tylko Magda, o emeryturze tylko Zbyszek.
- **Miejsce na modele i zdjęcia:** `src/content/people.js`, jeden wpis na osobę, pola `model` i `photo` (na razie puste, gra ich nie wczytuje).

**Niezależny przegląd** znalazł i pomógł naprawić: teczka Ewy nie mieściła się na małych telefonach i dopisek był nieczytelny; „z Zbyszkiem” zamiast „ze Zbyszkiem”; kto odwrócił wzrok od monitora, nie dostawał żadnej podpowiedzi (teraz po 20 s wzrok sam wraca); dwa błędy dźwięku telefonu; podwójne stuknięcie w Pawła od razu do niego dzwoniło.

| | v0.10 | v0.11 |
|---|---|---|
| Wywołania rysowania, najwięcej | 58 | 58 (biuro: 37; limit 100) |
| Rozmiar builda | 811 kB (gzip 231 kB) | 909 kB (gzip 267 kB) |
| Asercje w `npm run check` | 265 | 328 |
| Długość prologu w grze | – | ok. 4–5 minut (232–284 s w testach, bez czytania teczek) |

**Testy:** `npm run check` przechodzi. `npm run soak`: przechodzi (20 minut rozgrywki i 5 minut przed monitorem, nic nie rośnie; biuro sprawdza osobny test pamięci). FPS na telefonie nie był mierzony.

### Test na telefonie (5 kroków, słuchawki)
1. „Nowa taśma”. Przejdź biuro do końca bez pośpiechu. Czy ani razu nie było niejasne, co teraz zrobić?
2. Przy komputerze otwórz wszystkie pięć teczek. Czy litery są czytelne, przyciski łatwo trafić i czy dopisek u Ewy wygląda na ręczny?
3. Zadzwoń do Tomka i pozwól mu odmówić, potem zbierz trzy osoby. Czy słychać tarczę telefonu, sygnał i głos w słuchawce? Czy ciemność na końcu nie jest za długa?
4. W hotelu posłuchaj krótkofalówki. Czy mówią tylko wybrane osoby i czy Zbyszek brzmi jak on?
5. W trakcie jednej rozmowy schowaj grę, wróć i wybierz „Kontynuuj”. Potem stuknij 3 razy w lewy górny róg i przeczytaj FPS w biurze.

### Znane problemy
- Biura nikt jeszcze nie widział na prawdziwym telefonie: FPS, jasność i czas wejścia są nieznane. Safari na iPhonie sprawdzone tylko z kodu.
- Bez nagrań głosy w słuchawce to stłumiony pomruk (każda osoba na innej wysokości).
- Postacie w hotelu to nadal te same proste sylwetki, różnią się wzrostem i kolorem kurtki.
- Hotel pamięta wybory z biura (`ewa_child`, `trust_magda`, `tomek`, `asked_zbyszek`, `wife_call`, `note`), ale jeszcze na nie nie reaguje. Dziecka Ewy jeszcze nie ma.
- Po czarnym ekranie gra przeskakuje prosto do hotelu, bez ulicy i płotu (v0.12).

### Do decyzji Szymona
- **Teksty Zbyszka w hotelu** są moje [robocze], tak samo daty w teczkach. ★ Zostają, dopóki nie napiszesz swoich.
- **Kartka od córki:** w opisie raz spada na klawiaturę, raz leży na podłodze. ★ Klawiatura, bo podłogi z fotela nie widać.
- **Ciemność na końcu:** ★ 14 s, bez przewijania.
- **Czas spokoju przed wejściem szefa:** ★ 24 s (`wait: 24` w `office_calm`).

## v0.11 cz. 1 „Biuro: miejsce i szef” (23.12.2026)
Nowa taśma zaczyna się teraz w biurze TV.pl. Cały opis: `ETAP-BIURO.md`.

- **Biuro:** osobne małe miejsce, hotel się wtedy nie rysuje. Gracz siedzi, pali i rozgląda się w ograniczonym zakresie. Za oknem zmierzch przechodzi w noc, zapalają się latarnie i okna.
- **✋ na rzeczach z biurka:** strzepnij popiół, przejrzyj papiery, kartka od córki.
- **P1 „Bomba”:** radio, cień szefa na szybie, wejście bez pukania, dwa wybory, wiadomość o Hotelu X, dłoń z sygnetem przy radiu, „DZISIAJ!”, kartka spada na klawiaturę. **Twarzy szefa nie da się zobaczyć** (pilnuje tego test).
- **P2 telefon od żony:** odbierz albo pozwól mu dzwonić.
- **Pomiń prolog:** przycisk pod „Graj”, dopiero gdy prolog raz przejdziesz. Skład domyślny: Ewa, Magda, Tomek.
- **Zapis:** działa w środku każdej sceny (scena zaczyna się od początku). Stare kasety wczytują się w hotelu jak dotąd.
- **Panel debug:** P1, P2, P3, hotel.
- **Głosy:** kwestie mają id (lista w `GLOSY.md`), nagrania wystarczy dołożyć do folderu.

**Wygląd:** cztery rundy oceny przez kogoś, kto nie zna gry (`ETAP-BIURO.md` rozdz. 5). **Niezależny przegląd kodu** znalazł i pomógł naprawić: cień lampki w ogóle się nie włączał; stary telefon dostałby pustą stronę zamiast komunikatu; kto schował grę w chwili ładowania biura, tracił cały prolog; słuchawka podniesiona w trakcie dzwonka skakała, a dzwonek brzmiał dalej.

| | v0.10 | v0.11 cz. 1 |
|---|---|---|
| Wywołania rysowania, najwięcej | 58 | 58 (biuro: 33; limit 100) |
| Rozmiar builda | 811 kB (gzip 231 kB) | 894 kB (gzip 258 kB) |
| Asercje w `npm run check` | 265 | 286 |
| Długość biura w grze (pierwsze wybory, bez czytania papierów) | – | ok. 2,5 minuty (147–162 s) |

**Testy:** `npm run check` przechodzi. `npm run soak`: przechodzi (20 minut rozgrywki w hotelu i 5 minut przed monitorem, nic nie rośnie; biuro sprawdza osobny test pamięci). FPS na telefonie nie był mierzony.

## v0.10 „Lalki” (23.12.2026, tag `v0.10`)
Scalone za zgodą Szymona bez wcześniejszego testu na telefonie. Cały opis: `ETAP-LALKI.md`. Plansza: `raport-zrzuty/9-lalki-20.jpg`.

- **20 lalek szmacianych**, każda w innym nadpalonym stroju, z własną pozą i twarzą: guziki zamiast oczu, prosty szew zamiast ust. Guziki błyskają w latarce, zanim widać resztę. Trzy rundy oceny przez kogoś, kto nie zna gry.
- **Zasada: nikt nigdy nie widzi, jak lalka się rusza**, ani gracz, ani włączona kamera. Zmiana następuje dopiero po sekundzie poza wzrokiem.
- **Głowy:** co jakiś czas jedna lalka patrzy na gracza, potem wraca do swojej pozy.
- **Balon:** gdy gracz minie chłopca i odwróci wzrok, balon wisi nad głową, a sznurek się kołysze.
- **Hol:** strażak znika z sali i stoi na dywanie w holu. Kamera K1 na chwilę szumi, a na taśmie zostaje klip. Lalkę na K1 widać bez podświetlania.
- **Dźwięk sali:** prawie cisza, szmer kryształów, rzadki skrzyp deski za plecami, który urywa się przy odwróceniu.
- **Panel debug:** „Lalka: głowa / balon / do holu / deska”. Trzy pierwsze czekają, aż przestaniesz patrzeć.

Po niezależnym przeglądzie (23.12.2026) naprawione: lalka mogła się zmienić na oczach kogoś patrzącego w dół z galerii albo balkonu; obrócona głowa w kadrze kamery zostawała tak na zawsze; zapis w chwili czekania stawiał lalkę w holu bez klipu; lalka mogła stanąć w członku ekipy; na taśmie K1 nagle malała; uszkodzony zapis głowy kasował całą kasetę.

| | v0.9 | v0.10 |
|---|---|---|
| Wywołania rysowania, najwięcej | 51 | 58 (limit 100) |
| Sala balowa z progu | nie mierzone | 30 |
| Rozmiar builda | 755 kB (gzip 211 kB) | 811 kB (gzip 231 kB) |
| Asercje w `npm run check` | 244 | 265 |

**Testy:** `npm run check` przechodzi. `npm run soak`: przechodzi (20 minut rozgrywki ze zdarzeniami lalek i 5 minut przed monitorem, nic nie rośnie). FPS na telefonie zmierzy dopiero Szymon.

### Test na telefonie (5 kroków, wieczorem, w słuchawkach)
1. „Nowa taśma”, przejdź Akt I aż wrota się otworzą. Stań w progu sali i poświeć w głąb. Co widzisz najpierw i czy masz ochotę wejść?
2. Podejdź do trzech lalek na mniej niż 2 metry (strażak przy wejściu, ktoś przy stole, krąg po prawej). Czy któraś jest śmieszna albo słodka? Napisz która.
3. Wejdź na scenę, obejdź chłopca, popatrz na zielone wyjście przez 3 sekundy i się odwróć. Czy widzisz, co się zmieniło?
4. Pochodź po sali 3–4 minuty i co chwilę się oglądaj. Czy któraś lalka patrzy inaczej niż przedtem? Czy słyszysz deskę za plecami i czy milknie, gdy się odwrócisz?
5. Stuknij 3 razy w lewy górny róg, wybierz „Monitor” i „Lalka: do holu”, idź do bazy i cofnij K1. Potem wyjdź do holu. Przy okazji przeczytaj FPS w sali balowej.

### Znane problemy
- Lalki i sala nie były jeszcze oglądane na prawdziwym telefonie: FPS w sali balowej to najważniejsza liczba z tego testu.
- Gra startuje trochę dłużej niż v0.9 (na komputerze ok. 0,5 s), bo rysuje 20 lalek w kodzie. Na telefonie możliwa ok. sekunda [szacunek, niezmierzone].
- Na cofniętej taśmie K2 sala wygląda tak jak teraz: nie pamięta, że chłopiec wcześniej trzymał balon.
- Klip lalki w holu powstaje tylko wtedy, gdy K1 działa w chwili zmiany. Pamiętać przy scenie 20.
- Uchylone wrota do połowy kąta liczą się jak ściana. Przy scenach 13–14 nie zmieniać nic w sali, gdy się otwierają.
- Bez panelu debug lalka w holu jeszcze się nie pojawi: wywoła ją scena 20 (późniejszy etap).

### Do decyzji Szymona
- **Szum na kamerze w chwili zmiany** [propozycja]: K1 i K2 na 2,5 s śnieżą, gdy lalka coś robi przed nimi. ★ Zostawić: bez tego przy włączonych kamerach nic się nie wydarzy.
- **Kto wychodzi do holu** [propozycja]: ★ strażak, najbardziej gorzki. Można wskazać inną stojącą lalkę.
- **Jak często obraca się głowa:** ★ mniej więcej raz na 1,5–3 minuty w sali. Po teście powiedz: rzadziej czy częściej (`headEvery` w `T.dolls`).

## v0.9 cz. 3 „Sprawdzenie i scalenie” (22.12.2026, tag `v0.9`)
Scalone za zgodą Szymona bez wcześniejszego testu na telefonie.

**Niezależny przegląd** (38 losowych przejść gry): bez blokad na zwykłej drodze. Poprawione:
- Nieodebrana wiadomość ze scenki mogła zatrzymać Akt I. Teraz po 20 s mówi sama (`patience` w `T.radio`).
- Zadanie „Włącz komputer” mogło zniknąć, gdy gracz późno zawołał Tomka na dół.
- Godzina potrafiła przeskoczyć 23:20 i wrócić. Teraz czeka także w trakcie scen.
- Kaseta wczytana po ruchu drzwi albo wrót nie fałszuje już taśmy.
- Stara kaseta zapisana w sali balowej nie zamyka w niej gracza.
- Na klawiaturze taśma nie przewija się już sama po pauzie.
- Drobne: Ewa nie obiecuje kamery, która już stoi; naprawiona kamera nie skasuje taśmy; nieaktualne opisy.

**Pomiar bazy z włączonym monitorem** (844×390, limit 30 klatek/s, komputer; „6×” = procesor spowolniony 6 razy, orientacyjnie słabszy telefon):

| | Zwykła klatka | Klatka z kamerą |
|---|---|---|
| Wywołania rysowania, patrząc na monitor | 12 | 47 |
| Wywołania rysowania, siedząc | 2 | 37 |
| Czas procesora, siedząc (środkowy) | 0,6 ms (6×: ok. 3 ms) | 1,5 ms (6×: ok. 6–12 ms) |

- **Najdłuższa klatka:** pierwsze wejście do bazy 162 → 11 ms pracy, pierwsze siadanie 117 → 34–52 ms. Przy 6× pierwsze siadanie to nadal jedno przycięcie ok. 0,2 s.
- **Pamięć stoi:** 26 MB, 56 geometrii, 10 tekstur.
- Kamery nie powodują przycięć częściej niż zwykły hol, więc ich obraz nie był upraszczany. Rysują się tylko, gdy gracz widzi monitor.

**Testy:** `npm run check` 244 asercje, wszystkie przechodzą, najwięcej 51 wywołań rysowania. `npm run soak` przechodzi (20 minut gry i dodatkowe 5 minut przed monitorem, nic nie rośnie). Build 755 kB (gzip 211 kB).

### Test na telefonie (5 kroków)
1. „Nowa taśma”, idź za zadaniami do pokoju za recepcją. Stuknij ✋ przy małym komputerze (dwa razy), potem przy dużym monitorze. Czy cztery obrazy są czytelne bez powiększania?
2. Patrz na kamery, aż Tomek pomacha na K3, i odpowiedz mu. Czy zauważasz, że drzwi obok niego same się uchylają?
3. Spotkaj się z Tomkiem przy recepcji i wróć do monitora. Po „Drzwi od sali balowej są otwarte!” stuknij K2, przytrzymaj ◀◀ i puść, gdy taśma sama stanie. Czy wiadomo, co robić?
4. Przy monitorze użyj radia i pauzy, powiększ każdą kamerę, trzymaj ◀◀ jednym palcem i stukaj drugim. Czy coś się zacina albo nakłada?
5. Stuknij 3 razy w lewy górny róg i sprawdź FPS w bazie, patrząc na monitor i siedząc. Wczytaj też starą kasetę.

### Znane problemy
- Zielony ekran komputera świeci w bazie także, zanim go włączysz (poświata jest policzona na stałe).
- Kto zapisze grę w środku sceny z monitorem, usłyszy ją po wczytaniu od początku.

## v0.9 cz. 2 „Monitor, przewijanie i scenki” (22.12.2026, gałąź `etap-v0.9`)
- **Monitor w bazie:** 4 kamery, każda odświeża się raz na sekundę, tylko gdy gracz jest w bazie. K1 w kolorze, K2–K4 w zielonej noktowizji, z podpisem, datą i godziną.
- **Siadanie:** ✋ „Usiądź przed monitorem”. Stuknięcie w pole powiększa kamerę, drugie wraca do czterech. „WSTAŃ” działa zawsze. Radio i pauza też. Komputer: 1–4, strzałki, Esc.
- **Przewijanie:** przytrzymaj ◀◀. Taśma sama zatrzymuje się 3 s przed ostatnim zdarzeniem i po puszczeniu gra. „TERAZ” wraca na żywo.
- **Sceny 3, 4, 5 i test 13** w jednej drodze ze starymi zadaniami Aktu I (tabela w `ETAP-MONITOR.md` c). Drzwi pokoju 101 są teraz ruchome: zamknięte do sceny 5, potem uchylone, po podejściu otwierają się.
- **Panel debug:** Monitor, stany K1–K4, K2 na strych.
- **Naprawione przy okazji:** przycisk ✋ potrafił zniknąć na dobre po rozmowie przez radio albo wyborze.
- **Testy:** `npm run check` przechodzi, najwięcej 51 wywołań rysowania. Nowe zestawy: `monitor`, `monitor saves`; Akt I przechodzony samymi zadaniami.

## v0.9 cz. 1 „Plan monitora i koniec kamery w ręku” (22.12.2026, gałąź `etap-v0.9`)
- **Kamera z ręki usunięta w całości:** przyciski 🎥 REC NV, wizjer, klawisze C i N, dźwięki, teksty, liczby. Efekt VHS na obrazie zostaje taki sam. Noktowizja czeka w `render.js` na monitor.
- **Akt I to „podejdź i popatrz”:** drzwi, recepcja, zegar, bar, pokój za recepcją, sala balowa. Podejdź blisko, popatrz sekundę, pojawia się „✓”. Liczy się tylko bieżące zadanie.
- **Stare kasety działają:** godzina, miejsce i radio zostają, nagrane ujęcia liczą się jako obejrzane.
- **Plan monitora** w `ETAP-MONITOR.md`. Kadry wszystkich kamer sprawdzone w grze: wrota i korytarz widać świetnie, K1 w holu i K4 w piwnicy trzeba rozjaśnić w cz. 2.
- **Testy:** `npm run check` przechodzi (206 asercji), najwięcej 51 wywołań rysowania (bez zmian), build 733 kB (gzip 203 kB). Naprawiony test starych kaset: część z nich nie wczytywała się naprawdę, więc test przechodził bez sprawdzania.
- `npm run soak` (20 min gry) przechodzi.
- **Nie zrobione w tej części:** niezależny przegląd kodu. Będzie przed scaleniem (cz. 3).

### Jak sprawdzić
Na telefonie dopiero po scaleniu, bo strona pokazuje `main`. Wtedy:
1. „Nowa taśma”: na ekranie są tylko 📻 i pauza (czasem „?”), nie ma przycisków kamery.
2. Idź za zadaniami. Czy „✓” pojawia się, gdy naturalnie podejdziesz i spojrzysz, bez szukania właściwego miejsca?
3. Wczytaj kasetę sprzed zmiany: ta sama godzina i miejsce.

## v0.8 cz. 4 „Poprawki, sprawdzenie, scalenie” (22.12.2026)
- **Jaśniej, ale tylko w czterech miejscach.** Sala balowa: z progu (14 m) widać chłopca i czerwony balon mocniej niż zielone wyjście, najbliższe lalki są czytelne, brzegi w mroku. Pokoje 101–103: łóżka i plecaki. Piwnica i strych: widać ściany i przejścia. Reszta hotelu bez zmian. Regulacja: `boy`, `ballroom`, `rooms`, `cellar`, `attic` w `T.baked` (`src/tuning.js`).
- **Kurtki w szatni, plecaki i worki po kostiumach zostają** [ustalone].
- **Po niezależnym przeglądzie (bez blokad):** rozmowa „Też to słyszysz?” dzieje się, zanim wrota się otworzą (przedtem przy otwartych); pokój wychowawczyni 104 i apartamenty mają łóżka dorosłych (litera `a`), więc plecaków jest równo 20; uszkodzona stara kaseta nie zatrzymuje startu gry; pauza i obrót telefonu puszczają joystick; zamykające się drzwi wypychają gracza prosto, na bliższą stronę; w radiu pokój 203 zamiast nieistniejącego 214; data na kamerze 14.01.2000; usunięty martwy kod.
- **Liczby:** `npm run check` 207 asercji, wszystkie przechodzą. `npm run soak` przechodzi (20 min gry w 4,5 min: geometrie 60, tekstury 8, dźwięk 31–36 połączeń, bez wzrostu).

| | v0.7 | v0.8 |
|---|---|---|
| Wywołania rysowania, najwięcej | 14 | 51 (klatka na parterze), hol z otwartymi wrotami 40; limit 100 |
| Trójkąty, najwięcej | – | ok. 72 tys. |
| Rozmiar builda | 673 kB (gzip 184 kB) | 748 kB (gzip 207 kB) |

### Trasa scen 1–29 (symulowany gracz, `node scripts/route.js`)
Cała trasa: **12:39 marszu**, 6:27 biegiem (samo chodzenie, bez czytania i wyborów). **Żaden odcinek nie przekracza 80 s**, więc skróty nie są potrzebne. Najdłuższe:

| Sceny | Odcinek | Marsz | Bieg |
|---|---|---|---|
| 23 | winda na piętrze 2 → strych | 57 s | 29 s |
| 21 | baza → apartament 203 | 55 s | 29 s |
| 18 | baza → pokój 101 | 53 s | 27 s |
| 20 | pokój 102 → baza | 52 s | 26 s |
| 6, 28 | baza → kamera K4 w piwnicy | 51 s | 26 s |

- **Do pilnowania w v0.13+:** jeśli scena 22 (winda) wypadnie, 203 → strych robi się jednym ciągiem i trwa ok. 80 s. Skrót [propozycja]: scena 22 zostaje przystankiem w połowie drogi albo {BAZA} odzywa się na galerii piętra 1.
- Sceny 26–29 to trzy przejścia piwnica ↔ baza z rzędu (49 + 51 + 40 s). To nie jest za daleko, ale tą samą drogą. [propozycja] W scenie 28 zmienić coś na klatce (`STRACH.md` zasada 9).

### Test na telefonie (5 kroków)
1. Otwórz https://szymon-lgtm62.github.io/noc-otwarcia/ (gdy widać starą wersję, odśwież), „Nowa taśma”, zgaś światło. Czy od progu widać wielkie wrota na wprost?
2. Idź za zadaniami u góry ekranu: recepcja, zegar, bar, baza. Czy strzałka i dwa kciuki naraz działają bez zacięć?
3. Po wyjściu z bazy wrota są otwarte. Stań w progu sali: czy balon i chłopiec są pierwszą rzeczą, którą widzisz?
4. Idź do pokoi 101–103 (zachodnie schody w holu), potem klatką na strych i do piwnicy. Czy gdzieś nie widać, dokąd iść?
5. W holu, przodem do otwartych wrót, 3 stuknięcia w lewy górny róg → przeczytaj FPS. Wpisz go z uwagami do `PLAYTEST.md`.

### Znane problemy
- FPS, jasność i czas startu na prawdziwym telefonie niesprawdzone. Światło liczy się przy starcie ok. 0,4–0,7 s na komputerze, na telefonie może trwać kilka razy dłużej.
- Kamera gracza może musnąć koniec otwartego skrzydła wrót (kilka centymetrów).
- Drzwi zamknięte za plecami gracza mogą go odciąć w sali albo tunelu. Dziś zamyka je tylko panel debug; pilnować w v0.13, gdy zaczną to robić sceny.
- Przy patrzeniu w dół klatki ze strychu poręcz zasłania środek obrazu. Dźwięk z innego piętra jest cichszy, ale nie stłumiony. Światło księżyca nie zmienia się po otwarciu wrót.

## v0.8 cz. 3 „Wygląd” (22.12.2026)
- **Hol:** bordowe wrota 5 m ze złotym szczytem, zegarem (23:58) i okrągłymi klamkami, dwa biegi schodów z czerwonym chodnikiem, żyrandol z kryształami, złote balustrady, kolumny, recepcja ze złotymi ramami. **Wrota widać od progu**, z 20 m.
- **Sala balowa:** sadza, parkiet, długi stół z talerzami, scena z kurtyną, w szparze zielona poświata wyjścia, balkon, 20 lalek w miejscach z planu (zastępniki), chłopiec z czerwonym balonem na osi.
- **Piętra po kolorze:** parter bordo, piętro 1 zieleń, piętro 2 fiolet. Umeblowane: pokoje dzieci (20 łóżek), pokój 104, apartamenty, baza z dwoma ekranami, szatnia z kurtkami, jadalnia, kuchnia, piwnica z szafą, kotłownia, strych. Bunkier pusty.
- **Stany wrót** na fladze `gates_look` (tabela w `MAPY.md`). Zmieniają się tylko wtedy, gdy gracz nie patrzy. Żadna scena jeszcze ich nie włącza (teraz v0.12–v0.13), do obejrzenia jest przycisk „Wygląd wrót” w panelu debug.
- **Porównanie z projektem:** `node scripts/views.js` robi pary „projekt | gra” z miejsc `widoki/01–05` i `08–10`. Trzy rundy poprawek (jasność i latarka, kurtyna i skrzydła wrót, przepalone złoto).
- **Wydajność:** hol z otwartymi wrotami **40 wywołań rysowania** (ok. 67 tys. trójkątów), najgorsze miejsce 51 (klatka na parterze), limit 100. Trójkątów jest około dwa razy więcej niż w cz. 2.
- **Testy:** `npm run check` przechodzi (201 asercji: 23 map, 178 w grze), `npm run soak` przechodzi (20 min gry: geometrie 60, tekstury 8, bez wzrostu). Po niezależnym przeglądzie poprawione: zmiana mebli na mapie nie zatrzymuje już startu gry (sprawdza to `check-map.js`), start na iOS 15.0–15.3, wrota i lalka nie zmieniają się nawet na brzegu ekranu, otwierające się skrzydło nie odrzuca gracza, grafika sali przygotowana przed startem (bez przycięcia przy otwieraniu wrót).

## v0.8 cz. 2 „Piętra i schody: szara bryła” (22.12.2026)
- **Cały nowy hotel do przejścia:** piwnica, parter, piętro 1, piętro 2, strych, za szafą tunel i bunkier. Na wprost wejścia wielkie wrota sali między dwoma biegami schodów. Tekstury są stare, bez złota i świateł.
- **Schody i barierki:** gracz chodzi po prawdziwych schodach, przy pustkach stoją barierki, spaść się nie da. Jedna reguła dla gracza, ekipy i testów (`src/map.js`).
- **Drzwi na flagi:** `gates` (wrota), `balcony`, `wardrobe` (szafa), `front` (główne). Wrota otwierają się po wejściu do bazy, balkon po wejściu do sali, szafa tylko z panelu debug. Główne stoją otworem i się nie zatrzaskują. Winda zamknięta.
- **Prowadzenie:** gdy cel jest na innym piętrze, strzałka pokazuje najbliższe schody i pisze „w górę” albo „w dół”. Ekipa chodzi po schodach.
- **Akt I i demo** przeniesione: recepcja, zegar, bar w jadalni, baza, sala. Da się przejść pieszo samymi zadaniami (test).
- **Zapis** (wersja 5) pamięta piętro. Stare kasety zaczynają w holu.
- **Panel debug** (3 stuknięcia w lewy górny róg): lista pięter, mapa piętra (stuknięcie = teleport), pomieszczenia, przyciski drzwi, „jasno”.
- **Testy:** `npm run check` przechodzi (190 asercji, ok. 80 s), `npm run soak` przechodzi (20 min gry: geometrie 31, tekstury 6, dźwięk 31–36 połączeń, bez wzrostu). Najwyżej 34 wywołania rysowania (klatka na parterze). Po niezależnym przeglądzie poprawione: Akt I bez końca na starej kasecie sprzed pierwszych kroków, wrota blokowane przez nieodebrane radio, start na iOS 15.

## v0.8 cz. 1 „Nowy hotel: dokumenty” (22.12.2026, prosto na `main`, bez tagu)
- Hotel w wariancie C opisany w `HOTEL.md` (układ, kamery, nowe obrazy); stare rzuty oznaczone jako nieaktualne. `SCENY.md`: nowe miejsca i tabela stanów wrót.
- `ETAP-HOTEL.md`: plan zmian w kodzie, testy, ryzyka, podział na cz. 2 (szara bryła) i cz. 3 (wygląd).
- Mapy sprawdzone skryptem: schody działają, każde pomieszczenie jest osiągalne, kamery widzą to, co mają (wyjątek: K3 nie widzi desek na szybie, opisane w scenie 25). Wydajność i wygląd sprawdzimy dopiero w kodzie.
- Do przetestowania na telefonie: nic nowego, w grze jest nadal v0.7.

## v0.7 „Krótkofalówka, zadania, prowadzenie, ekipa” (tag `v0.7`, scalone 22.12.2026)
- **Po niezależnym przeglądzie (22.12.2026):** naprawiona blokada gry (odpowiedź przez radio w trakcie sceny), pytanie bez odpowiedzi nie przepada, rozmowa po wejściu nie ginie przy zapisie, ważne wiadomości nie czekają za nieodebranymi, scena nie wcina się w rozmowę, Tomek nie pojawia się na oczach gracza (szczegóły: `DECYZJE.md`). `npm run check`: 153 asercje, wszystkie przechodzą; `npm run soak` (20 min) po poprawkach przechodzi (geometrie 14, tekstury 5, najwyżej 14 wywołań rysowania).
- **Cz. 2, zadania i prowadzenie:** jedno zdanie zadania u góry; strzałka przy krawędzi ekranu tylko wtedy, gdy celu nie widać (znika przy celu, po straszaku i w „patrz na”); dźwięk z kierunku celu; „?” z podpowiedzią po 2 min bez postępu. Notes 📓 usunięty: ujęcia Aktu I przychodzą po kolei jako zadania, a Akt I przechodzi się samymi zadaniami (test).
- **Cz. 3, ekipa i demo:** Ewa, Magda i Tomek jako zwykłe sylwetki z latarkami (2 wywołania rysowania na całą trójkę), chodzą po mapie do punktu i za graczem, ich kroki słychać z ich miejsca, położenie jest w zapisie. Demo z Tomkiem (bar, dwie szklanki herbaty) używa naraz zadania ze strzałką, radia z odpowiedzią zmieniającą dalszy ciąg, chodzenia i podpowiedzi.
- Liczby: przed przeglądem `npm run check` 142 asercje; `npm run soak` przechodzi (20 min gry: geometrie 14, tekstury 5, dźwięk 31–36 połączeń, najwyżej 14 wywołań rysowania); build 660 kB (gzip 180 kB).

### Test na telefonie (v0.7)
1. Nowa taśma, wejście: po trzaśnięciu drzwi radio samo się podnosi; na końcu stuknij „🎙 Odpowiedz” → „Zejdź do holu”.
2. Wejdź do holu: u góry „Podejdź do Tomka przy recepcji”. Odwróć się: przy krawędzi pojawi się mała strzałka. Tomek z latarką idzie od schodów do recepcji (przychodzi ok. 20 s po rozmowie i tylko wtedy, gdy nie patrzysz na schody).
3. Przy recepcji Tomek idzie do baru. Gdy 📻 zacznie migać, stuknij go (trzymając joystick), „▶ Posłuchaj”, potem wybierz odpowiedź. „Czekaj, idę do ciebie”: idź na pukanie do baru, a Tomek pójdzie za tobą z powrotem.
4. Postój 2 minuty bez ruchu przy jakimś zadaniu: pojawi się „?”, stuknij go.
5. Sprawdź, czy u góry ekranu nic się nie nakłada (zadanie, przyciski, strzałka) i czy napisy nie wchodzą pod kciuki.

## v0.7 cz. 1 „Krótkofalówka 2.0” (w tej samej gałęzi)
- Plan etapu: `docs/ETAP-RADIO-ZADANIA.md` (cz. 1 radio ✓, cz. 2 zadania i prowadzenie, cz. 3 ekipa i demo).
- **Krótkofalówka przy pasku:** wiadomość = trzask + sygnał co 6 s i migający 📻, bez napisu. 📻 (albo R) = radio w ręku (rysunek na dole ekranu) z przyciskami „▶ Posłuchaj” i „🎙 Odpowiedz”. Odpowiedzi ustawiają flagi. Ważne wiadomości odzywają się same. Nieodebrana wiadomość czeka (także po zapisie i wczytaniu).
- **Jedna kolejka kwestii** (`radio.js`): sceny mówią przez nią, więc nigdy nie mówią dwie osoby naraz (znany problem z v0.6 rozwiązany).
- **Ekipa:** postacie 1–3 jako Ewa ({BAZA}), Magda ({PIWNICA}), Tomek ({PIĘTRO}); imiona robocze w jednym miejscu (`PL.crew` w `pl.js`). Wszystkie kwestie radia przepisane pod charaktery; wiadomości jako dane `RADIO` w `src/content/scenes.js` (ściąga na górze pliku).
- Zapis w wersji 4 (migracja v3 → v4). `npm run check`: 125 asercji, wszystkie przechodzą; `SOAK_MINUTES=5 npm run soak` przechodzi.

### Test na telefonie (v0.7 cz. 1, po scaleniu albo lokalnie)
1. Nowa taśma, przejdź scenę wejścia: po trzaśnięciu drzwi radio samo podnosi się i mówią Ewa, Magda i Tomek. Na końcu wybierz „🎙 Odpowiedz”, potem jedną z odpowiedzi.
2. Obróć się kilka razy w holu, aż zadzwoni dzwonek: po chwili 📻 miga i trzeszczy co kilka sekund, napisu nie ma.
3. Trzymając joystick lewym kciukiem, stuknij 📻 prawym: radio pojawia się na dole. „▶ Posłuchaj” → mówi Magda. „🎙 Odpowiedz” → „To ja” / „Nie ja”.
4. Podejdź pod drzwi sali balowej: „Też to słyszysz?” leci samo, wybór działa jak dawniej.

## v0.6.1 „Stabilność” (tag v0.6.1, scalone 13.12.2026)
- Audyt: `docs/AUDYT-STABILNOSC.md`.
- **v0.6.1: ruch naprawiony.** Limit klatek nie liczy już czasu podwójnie (gra biegła 1,2–2,5× za szybko i nierówno); chód 1,2 m/s, bieg dalej na joysticku (1,6 × promień) z histerezą i płynnym przejściem. Test w `check.js` symuluje ekrany 60/90/120/144 Hz.
- **Mniej wyrzucania z gry:** zapis co 30 s i przy wyjściu z karty, „▶ KONTYNUUJ”, gest „wstecz” i obrót do pionu pauzują, utrata obrazu bez przeładowania, błąd w jednej klatce nie zatrzymuje gry (szczegóły w `DECYZJE.md`).
- **Diagnostyka:** dziennik zdarzeń (`src/log.js`, 50 wpisów w `localStorage`): błędy JS, utraty WebGL, przeładowania z powodem, zapisy, pauzy „wstecz”, ukrycie strony, każda nowa najdłuższa klatka powyżej 300 ms, przeglądarka i ekran. Panel debug: zakładka „Dziennik”, FPS średni i najgorszy z 10 s, pamięć GPU, „Kopiuj raport”. Instrukcja dla Szymona w `PLAYTEST.md`.
- **Test wytrzymałości `npm run soak`:** 20 minut gry (ok. 26 min czasu gry w ~4 min) na emulowanym telefonie: wszystkie pomieszczenia parteru, sceny demo z wyborami, pauza prawdziwym stuknięciem, zapis i wczytanie, wejście i wyjście z sali balowej. Wynik: geometrie 12, tekstury 5, zadania zegara 0–1, połączenia dźwięku 28–35 przez całe 20 minut, najwyżej 12 wywołań rysowania, konsola czysta. `SOAK_MINUTES=3 npm run soak` = szybka wersja.
- **Naprawiony wyciek dźwięku** (znaleziony przez test): każdy krok, trzask i dzwonek zostawiał w grafie audio podłączone węzły (~750 połączeń na minutę gry); na iPhonie to rosnąca pamięć i trzaski po kilkunastu minutach. Teraz dźwięk po wybrzmieniu sam się odłącza. Bez poprawki test od razu pada (sprawdzone).
- **Sterowanie:** obręcz joysticka idzie za daleko odjechanym kciukiem; 📻 📓 ❚❚ i menu pauzy działają po podniesieniu palca na przycisku (muśnięcie nic nie robi, działa przy trzymanym joysticku).
- **Po niezależnym przeglądzie:** „Menu główne” kasuje „KONTYNUUJ”, scena z błędem się kończy, czarny ekran po utracie obrazu przez 3 s czeka na obraz, drugi „wstecz” na Androidzie też tylko pauzuje, „Wznów” wraca do pełnego ekranu.
- Liczby: `npm run check` 114 asercji, wszystkie przechodzą; `npm run soak` przechodzi (20 min gry w 3,5 min: geometrie 12, tekstury 5, zadania zegara 0–1, połączenia dźwięku 31–38 bez wzrostu); 5–12 wywołań rysowania; build 647 kB (gzip 175 kB). FPS z testu headless (~60) nie jest miarodajny: liczy się licznik w panelu debug na telefonie.

### Test na telefonie (v0.6.1)
1. Otwórz grę, Nowa taśma, pochodź 2–3 minuty. Przesuń palcem „wstecz” od krawędzi: gra ma się zatrzymać (pauza), a nie wyjść.
2. Zamknij kartę w trakcie gry i otwórz grę znowu: w menu ma być „▶ KONTYNUUJ”. „⏏ Menu główne” z pauzy (dwa stuknięcia): wtedy „KONTYNUUJ” ma zniknąć.
3. Przełącz aplikację na minutę i wróć: pauza, „Wznów” działa. Zablokuj ekran w trakcie gry: po odblokowaniu to samo.
4. Zagraj 15 minut bez przerwy (z dźwiękiem): nie powinno być rosnących przycięć ani trzasków.
5. Gdy coś się wysypie: wejdź do gry, 3 stuknięcia w lewy górny róg → „Dziennik” → „Kopiuj raport” i wklej do `PLAYTEST.md` (instrukcja tamże).

## Gdzie jesteśmy
- **Wdrożone:** v0.8 (nowy hotel, treść jak w v0.7): https://szymon-lgtm62.github.io/noc-otwarcia/.
- **Dokumentacja:** pod `docs/SCENARIUSZ-ROBOCZY.md` (Szymon i Daria). Plan prac: `PLAN-PRZEBUDOWY.md`, `ROADMAP.md`. Plan A1: `ETAP-PORZADKI.md`.
- **Następny etap: v0.9 Setup i monitor 4 kamer.** Plan v0.7: `ETAP-RADIO-ZADANIA.md`, plan A2: `ETAP-SCENY.md`.

## Co zrobiło A2
- `src/scenes.js`: silnik scen (dane w `src/content/scenes.js`, teksty w `pl.js` pod `scenes`, czasy w `tuning.js` pod `scenes`).
- Wybory na ekranie (prawa połowa, ≥ 48 px, bez limitu czasu, można chodzić), ✋ przy obiektach, „patrz na” (≤ 1,5 s), napisy z imieniem.
- Zapis per moduł, wersja 3, migracja v1 → v2 → v3; autozapis na początku sceny; po wczytaniu scena w toku zaczyna się od początku.
- Kolejność ze starym Aktem I: scena czeka na ciszę w radiu, a w trakcie sceny nie ma straszaków ani komunikatów z sali balowej (`DECYZJE.md`).
- Liczby: hol 10 wywołań rysowania, sala balowa 6 (jak w v0.5). Build 649 kB (JS 640 kB, gzip 172 kB; v0.5: 641 kB). `npm run check`: 89 asercji, wszystkie przechodzą.

## Test na telefonie (3–5 minut)
1. Nowa taśma → przejdź scenę wejścia (wiatrołap). Idź holem w stronę drzwi sali balowej: zagra muzyka, Dźwiękowiec zapyta „Też to słyszysz?”, po prawej pojawią się dwa przyciski.
2. Trzymaj joystick lewym kciukiem i stuknij odpowiedź prawym: postać idzie dalej, widok nie skacze. „Słyszę” → stukanie zza drzwi, „Nic nie słyszę” → drapanie tuż obok.
3. Podejdź do recepcji i spójrz na ladę: pojawi się ✋ „Księga gości”. Po stuknięciu kamera na chwilę opada na księgę i sama oddaje sterowanie.
4. Wciśnij pauzę w trakcie kwestii: napis i scena stoją do wznowienia.
5. Wyjdź do menu w środku sceny i wczytaj kasetę: scena zaczyna się od początku, a wcześniejsze odpowiedzi zostają.

Uwagi wpisz do `docs/PLAYTEST.md`.

## Jak dopisać własną scenkę
1. W `src/content/scenes.js` dopisz do listy `SCENES` nowy blok (ściąga kroków jest na górze pliku):
```js
{
  id: 'bar_glass', place: 'Bar', trigger: { enter: 'Bar', flag: { read_book: true } },
  steps: [
    { say: 'ty', line: 'glass' },
    { wait: 1 },
    { say: 'baza', line: 'where', radio: true },
  ],
},
```
2. W `src/content/pl.js`, w `scenes`, dopisz teksty pod tym samym `id`:
```js
bar_glass: { glass: 'Na barze stoi szklanka. Lód jeszcze się nie roztopił.', where: 'Gdzie jesteś? Nie widzę cię na żadnej kamerze.' },
```
3. Kto mówi: `ty`, `boss`, `baza`, `pietro`, `piwnica` (imiona w `PL.names`). Nowy punkt na mapie (dla ✋, dźwięku albo „patrz na”) dopisz do `SPOTS` (x = kolumna, z = wiersz mapy, plus 0,5; `f` = piętro, bez niego parter).
4. Uruchom `npm run check`: pierwsza linia powie, czego brakuje (tekstu, imienia, punktu, sceny). W grze z `?debug` scenę odpalisz od razu przyciskiem „▶ Scena”.

## Jak zmienić dialogi w biurze
Wszystkie teksty są w jednym pliku: `src/content/pl.js`. Zmieniasz tylko słowa między apostrofami, reszta gry dopasuje się sama (także czas napisu).

1. Znajdź osobę: `office_boss`, `office_bomb`, `office_slam` (szef), `office_phone` (żona), `office_call_ewa`, `office_call_magda`, `office_call_tomek`, `office_call_zbyszek`, `office_call_pawel`.
2. Podmień tekst. Przykład, Tomek:
```js
office_call_tomek: {
  refuse: '…A mogę odmówić?',                              // mówi Tomek
  may: 'Możesz.', jobs: 'Szef pyta o etaty, Tomek.',       // dwa przyciski gracza
  thanks: 'Dziękuję.', coming: '…Rozumiem. Będę.',         // odpowiedź na pierwszy i na drugi
},
```
   Po zmianie jednej kwestii:
```js
  refuse: '…Kurwa, dzisiaj? A mogę odmówić?',
```
3. Nie zmieniaj słowa przed dwukropkiem (`refuse`) ani przecinka na końcu. Jeśli w tekście ma być apostrof, napisz `\'`. Przycisk gracza niech ma do ok. 40 znaków.
4. **Teczki** są niżej, w `files`: `facts` to kolejne linie, `pencil` to dopisek ręczny. Dopisek jest rysowany, więc nowa litera może wymagać dorysowania; test powie która.
5. **Zbyszek w hotelu:** tam, gdzie widzisz `{ tomek: '…', zbyszek: '…' }`, każdy ma własną wersję. Jeden tekst w apostrofach = wszyscy mówią tak samo.
6. Uruchom `npm run check`. Nowa kwestia (dodatkowa linia) wymaga jeszcze jednego kroku w `src/content/scenes.js`: `{ say: 'tomek', line: 'nowa', voice: 'phone' }`.

## Jak zmienić dialogi na ulicy
Teksty są w tym samym pliku co biuro: `src/content/pl.js`. Zmieniasz tylko słowa między apostrofami.

1. Znajdź rozmowę: `street_snow` (śnieg), `street_lighter` (zapalniczka), `street_boss` (szef), `street_self` (coś o sobie), `street_corner` (za zakrętem), `street_hotel` (widać hotel), `street_back` (zawracamy?), `fence_gate` (trzy przyciski), `fence_a` i `fence_c` (przy płocie).
2. `q` to pierwsza kwestia, `a` to odpowiedź. Tam, gdzie widzisz `{ tomek: '…', ewa: '…' }`, każdy ma własną wersję, a gra bierze tę osobę, która jest w ekipie. Przykład:
```js
street_snow: {
  q: 'Ale najebało tego śniegu.',
  a: { tomek: 'Mam go już w butach.', ewa: 'Dzisiaj nawet pługi mają wolne.' },
},
```
3. **Kto mówi:** w `src/content/scenes.js` przy tej samej nazwie jest lista, np. `say: ['magda', 'zbyszek', 'tomek']`. Mówi pierwsza osoba z listy, która jest w ekipie. Zmień kolejność, żeby mówił ktoś inny. `'same'` znaczy „ta sama osoba co przed chwilą”.
4. **Gdzie zaczyna się rozmowa:** liczba w `trigger: { road: 22 }` to metr drogi od startu (zakręt jest na 60, brama na 120). `until: 56` znaczy: kto minął 56. metr, już jej nie usłyszy.
5. Przycisk gracza niech ma do ok. 40 znaków. Na końcu uruchom `npm run check`. Test ulicy porównuje kwestie z opisem słowo w słowo, więc po zmianie tekstu popraw też listę `SAY` w `scripts/check.js`.

## Jak zmienić dialogi w Akcie II (sceny 17–23)
Tak samo jak w Akcie I (niżej). Nazwy rozmów w `src/content/pl.js`: `argument` (kłótnia), `kids_corridor` i `kids_room` (pokój 101), `child_seen` (dziecko w korytarzu), `ladder` (krata), `signs_seen` (znaki), `crying`, `cry_help`, `cry_leave` (płacz), `hurry`, `rewind_1`, `rewind_seen` (nagranie K1), `occult_signs` (203), `lift_plan`, `lift_ride`, `lift_empty` (winda), `stairs_prints`, `to_attic`, `attic_camera` (ślady, strych). `{piwnica}` w tekście = imię osoby, która zniknęła, zawsze w mianowniku. Zmień to samo zdanie w `docs/AKT-2.md` i `docs/GLOSY.md`.

## Jak zmienić dialogi w sali balowej
Tak samo jak w Akcie I (niżej). Nazwy rozmów w `src/content/pl.js`: `ballroom_walk` („Idziemy razem”), `ballroom_alone` (kto wszedł sam), `ballroom_dolls` (pierwszy widok), `fire_exit` (drzwi), `balloon` (balon), `doll_turned` (księżniczka). Reakcja każdej osoby na balon jest w jednym miejscu: `REACT` na początku tego pliku. Zmień to samo zdanie w `docs/SCENY.md` i `docs/GLOSY.md`.

## Jak zmienić dialogi w Akcie I
Teksty są w `src/content/pl.js`. Zmieniasz tylko słowa między apostrofami.

1. Znajdź rozmowę: `enter_hall` (huk drzwi), `door_try` (wyważanie), `window_plan` (okno), `hall_talk` (luksus i dzieci), `tape` (magnetofon i spray), `split` (kto do piwnicy), `cams_online` (kamery i machanie), `first_unease` (drzwi na K3), `k4_snow` (śnieży piwnica), `cable` („Jest obraz.”), `wardrobe_ask` (po szafie), `hall_song` (melodia zza wrót), `tape_look` (magnetofon na ladzie), `paper_seen`, `newspaper` i `paper_call` (gazeta), `whose_joke` (kłótnia), `window_out` i `boarded_window` (okno), `embers` (coś się pali), `child_hands` (dłonie na ścianie), `cold_furnace` (piec), `ballroom_open` i `gates_seen` (wrota). Pierwsza strona gazety: `newspaper` na końcu pliku.
2. Jeden tekst w apostrofach = każdy mówi tak samo. `{ tomek: '…', zbyszek: '…' }` = każdy po swojemu. Przykład:
```js
hall_talk: {
  luxury: 'O kurwa. Ale luksus.',
  gold: { zbyszek: 'Tyle złota i ani jednego sprawnego grzejnika.', tomek: 'Kto to wszystko odkurzał?' },
},
```
3. **Kto mówi** ustala `src/content/scenes.js`, przy tej samej nazwie. W holu jest lista, np. `say: ['magda', 'zbyszek']`: mówi pierwsza osoba, która jest w ekipie. Od podziału zadań są tam role: `baza`, `piwnica`, `pietro`.
4. Tekst pod przyciskiem gracza niech ma do ok. 40 znaków. Gdy kobieta i mężczyzna mówią inaczej, daj obie wersje: `too: { ewa: 'Ja też to słyszałam.', tomek: 'Ja też to słyszałem.' }`.
5. Zmień to samo zdanie w `docs/AKT-1.md` i w `docs/GLOSY.md`, potem uruchom `npm run check`. Test porównuje rozdziały 0–7 `AKT-1.md` z grą słowo w słowo i pokaże zdanie, które się nie zgadza.

## Jak dodać własne nagranie
Nagranie (klip) to lista „co i kiedy było widać” przed jedną kamerą. Gracz zobaczy je po cofnięciu taśmy. Na „teraz” kamera pokazuje prawdę, więc po klipie ustaw to samo w grze.

1. W `src/content/cameras.js` dopisz do `CLIPS` jedną linię. Przykład: pusty korytarz, a po 6 sekundach stoi w nim lalka:
```js
corridor_doll: { cam: 'k3', seconds: 12, doll: [[0], [6, 5.5, 33]] },
```
   - `cam`: kamera (`k1` hol, `k2` wrota, `k3` piętro 1, `k4` piwnica), `seconds`: ile trwa.
   - `doll` i ekipa (`baza`, `piwnica`, `pietro`): `[sekunda, kolumna mapy, wiersz mapy]`; samo `[sekunda]` = nikogo nie ma. Między dwoma miejscami postać idzie.
   - drzwi (`gates`, `room101`): `[sekunda, otwarcie]`, od 0 (zamknięte) do 1 (na oścież), np. `gates: [[0, 0], [3, 0], [9, 1]]`.
2. W `src/content/scenes.js` połóż je na taśmę w chwili, gdy to się zaczyna:
```js
{
  id: 'doll_tape', place: 'Baza', trigger: { after: 'gates_seen', enter: 'Baza' },
  steps: [
    { clip: 'corridor_doll' },
    { wait: 12 },
    { task: 'rewind', at: 'monitor' },
  ],
},
{ id: 'doll_tape_seen', place: 'Baza', trigger: { after: 'doll_tape', flag: { seen_corridor_doll: true } }, steps: [{ done: 'rewind' }] },
```
   Flaga `seen_<nazwa klipu>` włącza się sama, gdy gracz obejrzy nagranie do końca. Zadanie `rewind` mówi o kamerze K2, więc do innej kamery dopisz własne w `tasks` w `src/content/pl.js`.
3. Uruchom `npm run check`: pierwsza linia powie, jeśli nazwa klipu, miejsce albo tekst nie istnieje.

## Znane problemy
- Wszystko sprawdzone tylko w emulacji (także dotyk dwoma palcami); ostateczny test na telefonie.
- Kwestie scen nie mają jeszcze nagranego głosu (tylko szum radia); krok „akcja” (`do`), `repeat` i wyzwalacz `event` czekają na etap, który ich potrzebuje.
- Nagrania głosu (gdy powstaną) mają nowe nazwy plików: `<wiadomość>_<klucz>.mp3` (np. `bell_bell.mp3`); `GLOSY.md` jest jeszcze ze starą ekipą v0.4.
- Strzałki nie ma, gdy cel jest w kadrze, ale za ścianą (decyzja niżej).
- Lalki to zastępniki; treść to wciąż stara fabuła (oglądanie miejsc po kolei, 23:40).

## Do decyzji Szymona
- **v0.9, cofanie:** taśma sama zatrzymuje się 3 s przed zdarzeniem. Zostawić (łatwiej, ★) czy gracz ma szukać sam (trudniej)?
- **v0.9, spotkanie z Tomkiem przy recepcji** między drzwiami na K3 a wrotami to nasz dodatek [propozycja], żeby gracz wyszedł z bazy i wrócił. Zostawić (★) czy zastąpić innym zadaniem?
- **v0.9, wiadomości ze scenek** po 20 s bez odebrania mówią same (★). Czy to za szybko?
- **v0.7:** czy strzałka ma się pokazywać także wtedy, gdy patrzysz w stronę celu, ale zasłania go ściana? Na razie nie.
- Reszta w `docs/DO-DECYZJI.md` (najważniejsze: nr 1–5). Bez odpowiedzi etapy używają rekomendacji (★).

## Co dalej
v0.7 ✓ → v0.8 nowy hotel ✓ → v0.9 setup i monitor 4 kamer ✓ → v0.10 lalki ✓ → v0.11 prolog: biuro ✓ → **teraz: v0.12 prolog: ulica i płot** → v0.13 akt I → v0.14 akt II. Szczegóły: `PLAN-PRZEBUDOWY.md` rozdz. 4.
