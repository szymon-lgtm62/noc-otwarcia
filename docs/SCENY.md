# Sceny: pełna lista w kolejności gry

> **Sceny 17–30:** dokładny przebieg, dialogi i flagi są w `AKT-2.md`. Tam, gdzie się różni, pierwszeństwo ma `AKT-2.md`.

Źródło: `docs/SCENARIUSZ-ROBOCZY.md` (ma pierwszeństwo). Fabuła w skrócie: `FABULA.md`. Miejsca i kamery: `HOTEL.md` (wariant C; numery scen są też na rzutach w `docs/hotel-projekt-C/plany/`). Postacie i role: `POSTACIE.md`.
Oznaczenia: **[ustalone]** decyzja Szymona i Darii · **[propozycja]** pomysł Claude'a do akceptacji · **[otwarte]** do rozstrzygnięcia (zebrane w `DO-DECYZJI.md`).

## Jak czytać (i jak to zakodujemy)

Każda scena ma te same pola. W kodzie staną się obiektem w `src/content/scenes.js` (jeden obiekt = jedna scena, pola o tych samych nazwach):

| Pole | Znaczenie | W kodzie |
|---|---|---|
| `id` | krótka nazwa angielska | `id` |
| Miejsce | pomieszczenie z `HOTEL.md` | `place` (strefa mapy) |
| Wyzwalacz | co uruchamia scenę | `trigger` (strefa, flaga, koniec innej sceny, przycisk) |
| Mówią | kto i co (sens, nie gotowy dialog) | `lines` (id kwestii → `pl.js`, nagrania w `GLOSY.md`) |
| Wybory | opcje i skutki | `choices` (tekst, ustawiane flagi, następna scena) |
| Dźwięk | co słychać i skąd | `sound` |
| Kamery | co widać na monitorze K1–K4 | `cams` |
| Strach | czego gracz ma się bać (sprawdzian z `STRACH.md`) | komentarz |
| Dalej | flagi i następna scena | `sets`, `next` |

**Role ekipy w hotelu [propozycja].** Sceny mówią o rolach, a nie o konkretnych postaciach, bo skład wybiera gracz (3 osoby):
- **{BAZA}**: rozstawia K1, wraca do pokoju z setupem i pilnuje monitorów. Znika ostatnia (scena 27).
- **{PIWNICA}**: rozstawia K2 i K4. Znika pierwsza (scena 22).
- **{PIĘTRO}**: rozstawia K3 („sprawdź, czy mnie widać”), w scenie 23 przenosi K2 na strych. Spada ze strychu (scena 24).
- **Od v0.13 kto idzie do piwnicy, wybiera gracz** (`cellar`) [ustalone]. Domyślny skład (stare kasety): postać 1 = {BAZA} (zostaje z dzieckiem w bazie), postać 2 = {PIWNICA}, postać 3 = {PIĘTRO}. **Zbyszek przejmuje rolę osoby, której nie ma w składzie** [propozycja] (`PROLOG-BIURO.md`).
- **{LĘKLIWY}** to postać 3, a bez niej najbardziej lękliwa osoba ze składu [ustalone]. **{SCEPTYK}** to ta, która uspokaja i racjonalizuje.

**Zasady dla wszystkich scen [ustalone]:** brak ekwipunku, latarka zawsze świeci, krótkofalówka przy pasku (sięgasz po nią przyciskiem), podczas większości rozmów można chodzić joystickiem, gracz zawsze wie, dokąd iść (zadanie na ekranie + strzałka). Wybór to 2–3 duże przyciski; bez limitu czasu [propozycja], chyba że scena mówi inaczej.

## Wrota sali balowej: stan w każdym etapie

**[ustalone]** Wielkie wrota sali są na wprost wejścia do hotelu. Gracz mija je kilkanaście razy.
**[propozycja]** Za każdym razem jest jeden nowy szczegół, bez dźwięku i bez komentarza postaci (`STRACH.md` zasady 8 i 9). Wyjątek: muzyczka w scenie 7. W kodzie to jeden stan zależny od flag i ukończonych scen, a zmiana następuje tylko wtedy, gdy gracz nie patrzy na wrota.

| Kiedy | Stan wrót |
|---|---|
| sceny 1–5 | zamknięte, taśma policyjna na krzyż, sadza od dołu |
| po scenie 6 | jeden pas taśmy wisi urwany |
| scena 7 | muzyczka zza wrót; na K2 klamka rusza się od środka |
| sceny 8–12 | przed wrotami leży gazeta |
| od sceny 13 | gazety nie ma; otwarte na oścież (skrzydła do holu), w środku ciemno; po wewnętrznej stronie skrzydeł ślady małych dłoni w sadzy |
| po scenie 20 | w holu stoi lalka, a w sali jest o jedną mniej |

Wszystkie stany są już w grze (v0.8 cz. 3) i czekają na sceny: flaga `gates_look` = `sealed`, `torn`, `knob`, `paper`, `shut`, `doll` (opis: `MAPY.md`, „Drzwi”). Od sceny 13 dochodzi `gates: true`.

---

# PROLOG (8–10 min) [ustalone: szkielet]

**P1–P3 (biuro): źródłem prawdy jest `PROLOG-BIURO.md`** (opis Szymona, 23.12.2026): pełny przebieg, dialogi [robocze], miejsce. Tu tylko skrót i miejsce w kodzie. Całe biuro trwa ok. 5 minut. **Nikt w nim nie wspomina o niczym nadprzyrodzonym** [ustalone].

### P1 · Biuro: bomba
`id: office_fire` → `office_calm` → `office_boss` → `office_bomb` → `office_slam` · [ustalone] · **w grze od v0.11 cz. 1**
- **Miejsce:** klitka z PRL-u w TV.pl, piątek 14.01.2000, ok. 18:10. Gracz (**Nowak** [robocze]) siedzi przy biurku; widać jego dłoń i biurko, nigdy twarzy.
- **Wyzwalacz:** nowa taśma (start gry). Czerń, trzask zapalniczki, płomień, wydech.
- **Chwila spokoju (20–30 s):** strzepnij popiół, przejrzyj papiery, spójrz na kartkę „Tato, pamiętasz o piątku?”. Radio cicho gra.
- **Mówią:** szef **bez twarzy** (cień na mlecznej szybie, marynarka, dłoń z sygnetem). Chce „bomby” na poniedziałek. Potem radio: dwa tygodnie po tragedii w Hotelu X. Szef pogłaśnia radio: „Zbieraj ekipę”.
- **Wybór 1:** „Dam ci coś na poniedziałek.” (`boss = loyal`) / „Ludzie robią, co mogą.” (`boss = cold`) / zaciągnij się i milcz (`boss = silent`). Potem zawsze szef: „Chcę to dzisiaj.”
- **Wybór 2:** „Tam zginęły dzieci.” → „Właśnie dlatego.” (`asked_children`) / „Jeszcze dziś?” (szef już wychodzi).
- **Koniec:** drzwi trzaskają, zza ściany „DZISIAJ!”, kartka spada z monitora na klawiaturę.
- **Dźwięk:** zapalniczka, świetlówka, radio z szumem, kroki, kaszel, drzwi.
- **Kamery:** brak. Za oknem noc od pierwszej sekundy: śnieg w świetle latarni, bloki.
- **Strach:** żaden. Zwyczajnie i duszno (`STRACH.md` zasada 1).
- **Dalej:** P2.

### P2 · Biuro: telefon od żony
`id: office_phone` (odebrany) albo `office_silence` (nieodebrany) → `office_crew` · [ustalone] · **w grze od v0.11 cz. 1**
- **Wyzwalacz:** koniec P1. Dzwoni telefon na biurku, ok. 8 dzwonków.
- **Wybór:** odbierz (`wife_call = answered`: „Siedzi w kurtce przy drzwiach. Od godziny.”) albo pozwól mu dzwonić (`wife_call = ignored`).
- **Wraca:** gdy w nocy zadzwoni telefon na recepcji (późniejszy etap; na razie tylko flaga).
- **Dalej:** P3.

### P3 · Biuro: „Zbieraj ekipę”
`id: office_crew` → `office_list` ⇄ `office_call_<osoba>` → `office_note` → `office_end` · [ustalone] · **w grze od v0.11 cz. 2**
- **Wyzwalacz:** koniec P2. Za oknem jest już ciemno. Monitor mruga i pokazuje listę **PRACOWNICY / DYŻUR PIĄTEK**.
- **Przebieg:** otwierasz teczkę → czytasz → dzwonisz → krótka scenka z wyborem. Trzeba zebrać **trzy** osoby z pięciu: **Ewa, Magda, Tomek, Zbyszek, Paweł** (Paweł jest chory i nie jedzie, Tomka można puścić). Na teczce Ewy dopisek ołówkiem „nie bierz jej tam”.
- **Ustawia:** skład i role (niżej w `PROLOG-BIURO.md`), `ewa_child`, `trust_magda`, `tomek`, `asked_zbyszek`, `note`.
- **Strach:** poczucie odpowiedzialności: „to ja ich wybrałem”.
- **Dalej:** P4.

### P4 · Czarny ekran
`id: office_end` · [ustalone] · **w grze od v0.11 cz. 2**
- Sam dźwięk: kroki na klatce, drzwi samochodu, silnik. 14 s. **Dalej:** P5.

### P5 · Ulica, marsz z ekipą
`id: street_*` · [ustalone], dialogi [robocze] · **pełny opis: `ulica/ULICA-I-PLOT.md`** (ma pierwszeństwo), plan: `ETAP-ULICA.md`
- **Miejsce:** 60 m między blokami, zakręt w lewo, 60 m wzdłuż działek do bramy. Śnieg, pomarańczowe latarnie, ostatnia nie świeci. Hotelu nie widać przed zakrętem.
- **Wyzwalacz:** koniec P4. Rozmowy uruchamia miejsce na drodze, zawsze po kolei.
- **Mówią:** wybrana trójka obok gracza. Śnieg → **zapalniczka (wybór)** → szef → coś o sobie → okno (cisza) → za zakrętem → widać hotel → **„zawracamy?” (wybór)**.
- **Wybory:** `lighter = shared | lied`, `turn_back = honest | promise | human`. Każda odpowiedź prowadzi dalej.
- **Okno [ustalone]:** na pierwszym piętrze ktoś patrzy w stronę hotelu, zasłania zasłonę, gaśnie światło. Nikt tego nie komentuje, kamera się nie obraca.
- **Dźwięk:** śnieg pod butami, buczenie latarni, telewizor za ścianą, pies (milknie w pół szczeknięcia za zakrętem), daleki pociąg, dalej sam wiatr.
- **Zapalniczka:** po „Trzymaj.” widać całe podanie z ręki do ręki (`ulica/ULICA-I-PLOT.md` rozdz. 5).
- **Hotel z daleka:** czarna sylwetka na odrobinę jaśniejszym niebie, martwy szyld [ustalone, v0.20.3].
- **Strach:** normalność, która powoli cichnie. Nic nadprzyrodzonego.
- **Dalej:** P6 przy bramie.

### P6 · Płot: jak wchodzimy
`id: fence_*` · [ustalone], skutki [propozycja] · **pełny opis: `ulica/ULICA-I-PLOT.md` rozdz. 6**
- **Miejsce:** wysoka siatka, brama na łańcuchu, taśmy na wietrze, 20 zapalonych zniczy w śniegu, pluszaki (wejścia A, B, C: `HOTEL.md` rozdz. 1).
- **Wyzwalacz:** ok. 105. metra, w marszu [ustalone, v0.20.9]: „Zamknięte. Musimy tu jakoś wejść.”, trzy pomysły z latarką na danym miejscu i od razu wybór (najwyżej 8 s). Znicze i litera T są tłem, na nic się nie czeka.
- **Wybory:** **A** „Przez płot.” (noga zaczepia o drut i ktoś rozcina kostkę, krew tylko na bramie, `hurt = magda | ewa | tomek`, nigdy Zbyszek) / **B** „Tniemy siatkę.” (dziura od wschodu, przy oknach jadalni) / **C** „Od tyłu, przez dostawy.” (uchylona brama, kłódka na śniegu).
- **Skutki [propozycja, jeszcze nie w grze]:** A = krew na klamce w scenie 11; B = dziurę ktoś zastawił; C = drzwi dostaw są zamknięte na łańcuch od środka [otwarte: gdzie to widać, odkąd nie ma sceny szukania wyjścia].
- **Przebieg [ustalone, v0.20.4]:** każde wejście widać w całości, z dłońmi gracza, bez czarnego ekranu w trakcie.
- **Dalej:** gracz sam idzie po terenie do uchylonych drzwi (z A kilkanaście metrów, z B i C wzdłuż wschodniego boku hotelu, do 40 s) i od razu otwiera je własną dłonią. Ekipa wchodzi za nim, potem scena 1. Ustawia `entry = A | B | C`, `hurt`.

---

# AKT I: ROZSTAWIENIE (12–15 min)

**Sceny 1–13: dokładny przebieg i dialogi są w `AKT-1.md`, który ma pierwszeństwo.** Tu zostaje skrót, miejsca i kamery.

### 1 · Wejście, drzwi i okno
`id: enter_hall, door_*, window_plan, hall_talk` · [ustalone] · `AKT-1.md` rozdz. 1–2
- **Miejsce:** wiatrołap → hol.
- **Obraz:** **na wprost wejścia, między dwoma biegami schodów, wielkie wrota sali balowej** [ustalone]: zamknięte, taśma na krzyż, sadza od dołu [propozycja]. Kompozycja: `hotel-projekt-C/widoki/01-hol-wrota-zamkniete.jpg`.
- **Wyzwalacz:** kilka kroków w głąb. **Drzwi główne zatrzaskują się: jeden huk, echo, cisza. Są zamknięte do końca gry** [ustalone].
- **Wybory:** *„Sprawdźmy je.”* (`door_try = true`, szarpanie, potem trzy uderzenia barkiem razem z drugą osobą, po trzecim drzwi na chwilę się uchylają) / *„Zostaw. Do roboty.”* (`door_try = false`; do drzwi można wrócić i szarpnąć).
- **Okno** obok wiatrołapu jest całe, widać śnieg, płot i blade światło nocy: „Najwyżej wyjdziemy oknem.” Zapamiętać na scenę 11.
- **Mówią:** ekipa komentuje przepych i tragedię. **Nikt nie wierzy** w duchy.
- **Strach:** mały drugi znak (po postaci w oknie na ulicy). Ma zwykłe wytłumaczenie: przeciąg, stary mechanizm.
- **Dalej:** scena 2. **Autozapis.**

### 2 · Magnetofon, spray i podział zadań
`id: tape, spray_*, tune_talk, radio_test, split` · [ustalone] · `AKT-1.md` rozdz. 3–4
- **Miejsce:** lada recepcji. Ekipa rozmawia w drodze od okna, właściciel torby dochodzi pierwszy i stawia ją na ladzie.
- **Mówią:** magnetofon gra dziecięcą melodię z kasety, która miała być pusta. Czerwony spray wychodzi z kieszeni: szef chciał duchów. Jedna osoba się sprzeciwia. Potem ktoś wraca do pustej kasety, a jedna osoba sprawdza krótkofalówki (gracz odpowiada 📻).
- **Wybory:** *„Malujemy. Taka robota.”* (`fake_signs = true`: jeden znak na zachodniej ścianie holu, w polu K1) / *„Nie. Bez tego.”* (`fake_signs = false`). Potem: **kto rozstawi kamerę w piwnicy** (`cellar = <osoba>`, rola {PIWNICA}); dwie pozostałe osoby dzielą się {BAZA} i {PIĘTRO}.
- **Kamery:** {BAZA} K1 (hol, z galerii piętra 1), {PIWNICA} K2 (wrota sali balowej) i K4 (róg piwnicy), {PIĘTRO} K3 (korytarz piętra 1).
- **Dźwięk:** melodia z taśmy: ta sama wróci zza wrót (scena 7). Syk sprayu. Kroki rozchodzącej się ekipy.
- **Strach:** pierwsze „wysłałem ich”. Nastrój jest dobry.
- **Dalej:** scena 3. Zadanie: „Rozstaw sprzęt w pokoju ochrony” + strzałka. **Autozapis.**

### 3 · Setup w bazie
`id: setup` · [ustalone]
- **Miejsce:** baza (pokój za recepcją, dawna ochrona hotelu).
- **Wyzwalacz:** wejście do bazy.
- **Mówią:** nikt; krótkofalówka cicho trzeszczy.
- **Wybory:** brak. Proste czynności przyciskiem „ręka”: podłącz akumulator (w hotelu nie ma prądu) → uruchom monitor → (stuknięcie) ekran dzieli się na 4 pola „BRAK SYGNAŁU”.
- **Dźwięk:** buczenie starego monitora, piski monitora CRT.
- **Strach:** żaden. Plecami do drzwi: gracz pierwszy raz stoi tyłem do ciemnego holu.
- **Dalej:** scena 4.

### 4 · Kamery po kolei
`id: cams_online` · [ustalone]
- **Miejsce:** baza, monitor.
- **Wyzwalacz:** koniec sceny 3.
- **Zadanie (v0.20.6):** „Sprawdź 4 kamery” 0/4. Stuknięcie obrazu powiększa kamerę i ją zalicza. Kto nie stuka, słyszy ponaglenie.
- **Mówią:** przez krótkofalówkę, po jednym krótkim zdaniu: K1 ({BAZA}, potem wraca do bazy), K4 ({PIWNICA}: pusta piwnica, szafa zamknięta), K2 (ta sama osoba przy wrotach), K3 {PIĘTRO}: „Trójka wisi. Widać mnie?”. Na K3 widać, jak przykręca kamerę i odchodzi korytarzem.
- **Wybory:** sięgnij po krótkofalówkę → *„Widzę cię”* / *„Pomachaj”* ({PIĘTRO} macha na K3, uśmiech w głosie). To ostatnia dobra chwila.
- Gdy `fake_signs = true`, {BAZA} patrzy na K1: „Znak wygląda jak prawdziwy.”
- **Dźwięk:** trzask + sygnał przy każdym zgłoszeniu.
- **Kamery:** pola zapalają się po kolei: K1 hol (kolor), K2 wrota sali z taśmą, K3 długi korytarz z {PIĘTRO} na końcu (K2, K3 i K4 w zielonej noktowizji [ustalone]).
- **Strach:** ciepło i spokój, które potem stracimy.
- **Dalej:** scena 5 od razu, na tym samym obrazie.

### 5 · Pierwszy niepokój
`id: first_unease`, potem `k4_snow` · [ustalone] · `AKT-1.md` rozdz. 5
- **Miejsce:** baza, monitor (obraz K3).
- **Wyzwalacz:** czas po scenie 4, gdy gracz widzi K3.
- **Dzieje się [ustalone, v0.20.10]:** {PIĘTRO} mija szeroko otwarte drzwi pokoju dzieci, obrazy śnieżą, drzwi trzaskają tuż za plecami, razem z hukiem gaśnie K4. {BAZA}: „Kurwa! Co to było?!” {PIĘTRO}: „Drzwi. Same.” {BAZA}: „…Przeciąg?”
- **Wybory:** odpowiedz {PIĘTRO}: *„To przeciąg, wracaj do roboty”* / *„Zostań jeszcze chwilę, nagrywa się”* (`pushed_pietro`: wróci w poczuciu winy) / *„Nic nie widziałem”* (kłamstwo, `lied = true`). Potem {PIĘTRO} idzie po mikrofony na galerię. Spotkanie przy recepcji usunięte [propozycja].
- **Dźwięk:** pół sekundy zakłóceń, potem huk z góry i jednocześnie z krótkofalówki.
- **Kamery:** przed hukiem gra sama powiększa K3, po nim wraca do czterech obrazów. Później drzwi na K3 są znowu uchylone.
- **Strach:** pierwszy raz „coś się ruszyło samo”. Gracz nie wie, czy mu się nie wydawało (`STRACH.md` zasada 8).
- **Potem [ustalone, v0.20.10]:** {BAZA}: „Czwórka padła. Chujowy sprzęt.” „Trzeba ruszyć kabel.” Na taśmie K4, w ostatniej sekundzie przed śniegiem, szafa jest uchylona. Nikt tego nie komentuje.
- **Wybór:** *„Ja pójdę.”* ({PIWNICA} z ulgą) / *„Niech ktoś zejdzie.”* ({BAZA}: „Ty tu jesteś szefem. Ty idziesz.”). Oba prowadzą do tego samego zadania. **Autozapis.**
- **Dalej:** scena 6.

### 6 · Piwnica: popraw kabel
`id: cable → wet_prints → wardrobe_open → wardrobe_ask → smoke` · [ustalone] · dokładny przebieg: `AKT-1.md` rozdz. 6 [propozycja]
- **Miejsce:** hol → klatka służbowa (prawy bieg w dół) → magazyn w piwnicy.
- **Wyzwalacz:** obraz K4 śnieży. Gracz idzie **sam**.
- **Mówią:** prawie nikt. {BAZA} przez radio: „Jest obraz.”, a po szafie: „Po co otwierałeś tę szafę?”, „Cały czas byłeś tam sam.”
- **Wybory:** *„Były tu ślady.”* / *„Sprawdzam.”*
- **Dźwięk:** rury, kapanie, szczury. Przy szafie wszystko cichnie, zostaje oddech bohatera. Ślady słychać, jeden po drugim, każdy ze swojego miejsca. Przy papierosie ktoś dmucha tuż przy uchu, a w ciemności słychać pazury: dwa krótkie skrobnięcia i jedno długie, które przechodzi za plecami. Żarówka nad schodami gaśnie spokojnie, gdy gracz ją mija [ustalone].
- **Obraz:** mokre ślady bosych stóp dziecka: jeden tuż za plecami gracza, palcami do niego, a potem kolejne, po jednym, na jego oczach, aż do szafy (jedyny taki wyjątek, `STRACH.md`). Znikają poza wzrokiem. **Szafa jest pusta**, jeden wieszak jeszcze się kołysze. Gdy po zdmuchniętym płomieniu wraca światło, na ścianie przy wyjściu są cztery długie rysy.
- **Kamery:** po poprawieniu K4 znów pokazuje spokojny magazyn. Śladów na podłodze i na ścianie **nie widać na żadnej kamerze** [propozycja]. Tunelu za tyłem szafy **nic nie zdradza**.
- **Strach:** gracz poznaje miejsce finału i nie chce tu wracać. Nikt mu nie wierzy.
- **Flagi:** `k4`, `cable_fixed`, `prints`, `prints_seen`, `wardrobe: 0.6` (otwarta i pusta, przejścia nie ma), `marks`, `smoked`, `bulb_out`.
- **Dalej:** scena 7 w drodze powrotnej.

### 7 · Sala balowa zza wrót
`id: hall_song` · [ustalone: subtelnie i z gustem] · dokładny przebieg i dialog: `AKT-1.md` rozdz. 7 [propozycja]
- **Miejsce:** hol przed zamkniętymi wrotami sali balowej.
- **Wyzwalacz:** powrót z piwnicy przez hol po scenie 6. Melodia zaczyna się, gdy gracz wychodzi z klatki do holu: dźwięk sam prowadzi go pod wrota, 12 m w bok od drogi do bazy.
- **Mówią:** gracz przez radio: „Wyłącz to.” Magnetofon leży wyłączony **na ladzie recepcji**.
- **Wybory:** *„To było za tymi drzwiami.”* (`heard = insist`) / *„Może i rury.”* (`heard = doubt`).
- **Dźwięk:** ta sama melodia co z magnetofonu, stłumiona i wolniejsza. Gdy gracz szarpnie wrota, urywa się w pół nuty, a po sekundzie odchodzi w głąb sali krokiem dziecka, aż jej nie słychać.
- **Kamery:** K2: klamka porusza się od środka. Nikt o tym nie mówi; gracz ma to zauważyć sam, jeśli spojrzy później na monitor.
- **Zmiana świata:** po powrocie z piwnicy jeden pas taśmy na wrotach jest urwany (`gates_look: knob` ma go już w sobie).
- **Strach:** sala jest „raną” hotelu. Coś tam jest, a prawie nikt inny tego nie słyszy.
- **Dalej:** scena 8.

### 8 · Gazeta
`id: paper_seen` → `newspaper` → `paper_call` · [ustalone] · **w grze od v0.13 cz. 3**, dokładny przebieg i kwestie: `AKT-1.md` rozdz. 8
- **Miejsce:** baza (K2), potem hol, podłoga przed wrotami. [propozycja] Gazety wcześniej nie było. Pojawia się, gdy nikt nie patrzy.
- **Wyzwalacz:** powrót do bazy po śpiewie; potem ✋ przy gazecie.
- **Mówią:** {BAZA}: „Co tam leży? Pod wrotami.” Potem gracz: „Wszyscy do holu. Natychmiast.”
- **Wybory:** brak.
- **Obraz:** bohater bierze gazetę, widzimy ją na pierwszym planie, tło z boku. Nagłówek **„Najgorętsza noc karnawału”**, duża data 1 stycznia 2000, zdjęcie jak zwykła pamiątka z balu. Paliło się w sylwestra w nocy, a w Nowy Rok gazety nie wychodzą: wygląda, jakby wydrukowano ją **przed** balem. Nikt nie wie, kto ją wydał. Przebrane dzieci w sali balowej; jedno dziecko patrzy prosto w obiektyw [ustalone].
- **Dźwięk:** szelest papieru, potem cisza (nawet wiatr).
- **Strach:** coś, co nie ma prawa istnieć. Gracz pierwszy raz widzi stroje, które za chwilę zobaczy na lalkach.
- **Dalej:** scena 9, gdy ekipa dojdzie. Odłożyć gazetę może tylko gracz. **Autozapis.**

### 9 · Czyj to żart
`id: whose_joke` · [ustalone] · **w grze od v0.13 cz. 3** · `AKT-1.md` rozdz. 8 · flagi `fake_signs`, `heard`, `paper`
- **Miejsce:** hol przed wrotami.
- **Wyzwalacz:** ekipa przy graczu.
- **Mówią:** „Czyj to głupi żart?” Każdy podejrzewa kogoś innego, przecież mieli fałszować. Okazuje się, że nikt. Wszyscy milkną. „Wychodzę. Oknem.”
- **Strach:** pierwszy prawdziwy szczyt fali. Od gazety boją się wszyscy. Po nim 60–90 s bez straszaków.
- **Śpiew ze wszystkich krótkofalówek naraz [ustalone]** jest od v0.20 przed drzwiami strychu (`AKT-2.md` rozdz. 23), nie tutaj.
- **Dalej:** scena 11. **Autozapis.**

---

# AKT II: ZAMKNIĘCI (8–10 min) → koniec pierwszej połowy

### 10 · Drzwi główne
Przeniesione do sceny 1: drzwi są zamknięte od początku [ustalone, 23.12.2026].

### 11 · Okno zabite deskami
`id: window_out` → `boarded_window` · [ustalone] · **w grze od v0.13 cz. 3** · `AKT-1.md` rozdz. 8 · flagi `window_boarded`, `curtains`, `blood_seen`
- **Miejsce:** okno w holu, na lewo od wiatrołapu dla kogoś, kto wchodzi (`HOTEL.md`). W scenie 1 było całe i wszyscy je widzieli.
- **Wyzwalacz:** „Wychodzę. Oknem.”
- **Mówią:** „Kto zasłonił okno?” – „Nikt. Nikogo tu nie było.” Ktoś rozrywa zasłony. Długo nikt nic nie mówi, potem szeptem „…Tu nie było desek.” [od v0.20.7]
- **Obraz [propozycja]:** deski są osmalone, jak drewno z sali balowej. Potem dłoń na drzwiach, scena 11a.
- **Dźwięk:** kółka zasłon na karniszu, cisza, oddechy.
- **Strach:** to samo miejsce, mała zmiana (`STRACH.md` zasada 9). Hotel zamknął nas od środka.
- **Skutek płotu [propozycja]:** A „To nie moja krew.” przy drzwiach (11a), B zadrutowana dziura w siatce, C łańcuch na drzwiach dostaw.
- **Dalej:** scena 11a, od razu. **Autozapis.**

### 11a · Dłoń na drzwiach
`id: door_hand` · [ustalone, prośba Szymona] · **w grze od v0.20.14** · `AKT-1.md` rozdz. 8 · flagi `blood_seen`, `try_hand`, `hand_print`
- **Miejsce:** wewnętrzna strona drzwi wejściowych, we wszystkich trzech wejściach.
- **Gracz ma poczuć:** to się jeszcze nie stało, a już tu jest.
- **Obraz:** krwawy odcisk dłoni z krzywym małym palcem pasuje do dłoni osoby, która idzie z graczem (`pietro`). Ta osoba ma czyste ręce.
- **Mówią:** „To czyja to dłoń?” – „To farba. Nasza, z torby. Tak?” – „To moja dłoń.” – „Nie mam nawet zadrapania.” – „Odsuń się od tego.”
- **Strach:** hotel wie wcześniej, tak jak gazeta wydrukowana przed pożarem. Nikt tego nie tłumaczy.
- **Spłata:** po upadku ten sam odcisk na ścianie podestu, „Ten sam palec.” (`same_finger`).
- **Dalej:** scena 12, po ok. 4 s ciszy. **Autozapis.**

### 12 · Ogień
`id: embers` → `child_hands` → `boiler_open` → `cold_furnace` · [ustalone] · **w grze od v0.13 cz. 3** · `AKT-1.md` rozdz. 9 (zastępuje dawne „Szukanie wyjścia”)
- W ciszy słychać trzask żaru, gdzieś z dołu. Schodzą do piwnicy, dźwięk się urywa, piec w kotłowni jest zimny.
- [propozycja] W popiele leży nadpalona papierowa korona z balu. Nikt jej nie komentuje.
- **Dalej:** głos z bazy: „Drzwi od sali balowej są otwarte.” → scena 13.

### 13 · Wrota sali są otwarte
`id: ballroom_open` → `ballroom_walk` (`gates_seen` tylko dla tego, kto sam obejrzy nagranie) · [ustalone] · **w grze od v0.13 cz. 3** · `AKT-1.md` rozdz. 9
- **Miejsce:** baza, monitor.
- **Wyzwalacz:** powrót z piwnicy, u progu bazy. **Dopiero w tej chwili otwierają się wrota** (flaga) [propozycja], poza wzrokiem gracza.
- **Mówią:** {BAZA}, cicho: „Drzwi od sali balowej są otwarte.” Pauza. „Nikt ich nie otwierał.” Ktoś przypomina: sala ma z tyłu wyjście ewakuacyjne. Dwie osoby idą z graczem.
- **Wybory:** brak. Kto sam usiądzie do monitora, może cofnąć nagranie K2: wrota otwierają się same, powoli, nikogo przy nich nie ma. Bez zadania i bez przypominania.
- **Kamery:** K2 teraz: wrota otwarte na oścież i ciemność za nimi.
- **Strach:** jedyna droga prowadzi tam, gdzie słychać było dzieci.
- **Dalej:** scena 14. Zadanie od razu po tych słowach: „Idź do sali balowej”.

### 14 · Sala balowa: lalki
`id: ballroom_dolls` · [ustalone]
- **Miejsce:** sala balowa, zatrzymana w trakcie balu. Wchodzi się przez otwarte wrota, na osi hotelu.
- **Kompozycja [propozycja]:** `hotel-projekt-C/widoki/03` i `04`: chłopiec na końcu osi, lalki po bokach, środek pusty. Od wrót do chłopca jest 14 m, latarka ledwo go dosięga. **Celem dla oka jest chłopiec z czerwonym balonem** [ustalone 22.12.2026], w słabym świetle księżyca przez dziurę w spalonym dachu [propozycja]; zielona poświata wyjścia ewakuacyjnego w szparze kurtyny jest za nim i świeci słabiej.
- **Wyzwalacz:** wejście do sali.
- **Obraz:** lalki szmaciane w nadpalonych strojach karnawałowych (te same stroje co na zdjęciu z gazety): na parkiecie w pozach tańca i zabawy, przy długim stole przy talerzach z zastygłym, zakurzonym jedzeniem [propozycja: jedzenie], na scenie z przodu **chłopiec-lalka z balonem**. [propozycja] W miejscu dziecka, które na zdjęciu patrzyło w obiektyw, stoi lalka zwrócona w stronę gracza. Puste krzesło z kartką imienną [otwarte: czyje imię].
- **Mówią:** krótka scenka szoku, przekleństwa z niedowierzania („Co tu się, kurwa, dzieje?”). Pierwszy etap prawdziwej grozy.
- **Wybory:** brak. Gracz chodzi swobodnie.
- **Dźwięk:** cisza sali, chrzęst sadzy pod butami, szmer kryształów żyrandola.
- **Strach:** lalki **stoją** [ustalone: na razie bez ruchu]. Strach z bezruchu, strojów i tego, kogo przypominają. Ofiar nie pokazujemy.
- **Potem [propozycja]:** od tej sceny otwarte jest wejście na balkon nad salą (piętro 1, podest zachodnich schodów): widok na lalki z góry. Wcześniej jest zamknięte, żeby nie zdradzić lalek.
- **Przebieg w v0.14 [propozycja], kwestie [robocze]:**
  - Idą z graczem dwie osoby: {PIWNICA} i {PIĘTRO}. {PIWNICA}: „Nie idziesz tam bez nas.” {BAZA}: „Zostaję przy kamerach. Ktoś musi was widzieć.” Kto wejdzie do sali bez oglądania nagrania, słyszy przez radio „Czekaj na nas.” i ekipa go dogania.
  - Od progu idzie się wolniej i ciszej, bez biegu, aż do sceny z balonem. Krok ekipy też zwalnia.
  - Nikt się nie odzywa, dopóki latarka gracza nie oświetli pierwszej lalki. Potem: gracz „Co tu się, kurwa, dzieje?”, cisza, {PIĘTRO} „To są te dzieci z gazety.”, cisza, {PIWNICA} szeptem „To lalki. To tylko lalki.”
  - Dopiero wtedy zadanie „Dojdź do wyjścia za kurtyną”. Do końca sceny 16 żadna głowa się nie zmienia i żadna deska nie skrzypi: jedna zmiana w dobrym momencie jest lepsza niż pięć.
- **Dalej:** scena 15 (zadanie prowadzi na scenę).

### 15 · Drzwi ewakuacyjne
`id: fire_exit` · [ustalone]
- **Miejsce:** schodki z prawej strony sceny, obok chłopca z balonem, za kurtyną (szpara na środku).
- **Wyzwalacz:** dojście do drzwi za kurtyną. Po drodze ze sceny widać z góry całą salę.
- **Wybory:** jak otworzyć: *„Pchnij barkiem”* / *„Kopnij”* / *„Zawołaj kogoś do pomocy”* (imię z ekipy).
- **Mówią:** jedno zdanie: zamknięte (np. „Zaspawane. Ktoś je zaspawał”).
- **Dźwięk:** uderzenia w metal niosą się po sali.
- **Strach:** ostatnie wyjście też zamknięte. Gracz stoi tyłem do sali pełnej lalek.
- **W v0.14 [propozycja]:** obie osoby stają przy drzwiach, za kurtyną, plecami do sali, więc nikt nie patrzy na chłopca. Trzy sposoby różnią się obrazem i dźwiękiem, wynik jest ten sam. {PIĘTRO}: „Zaspawane. Ktoś je zaspawał.” Flaga `exit_try` = `shoulder` / `kick` / `call`.
- **Dalej:** scena 16.

### 16 · Balon
`id: balloon` · [ustalone]
- **Miejsce:** za kurtyną → scena.
- **Wyzwalacz:** koniec sceny 15. [propozycja] Przed odwróceniem cisza przerywana jednym dźwiękiem z tyłu: pisk gumy balonu albo dziecięcy chichot.
- **Kompozycja [propozycja]:** `hotel-projekt-C/widoki/05`: balon nad chłopcem, za nim cała sala i otwarte wrota.
- **Obraz:** gracz się odwraca: **chłopiec stoi w tej samej pozycji, ale nie trzyma balonu. Balon unosi się nad nim**, jakby go puścił. [propozycja] Sznurek jeszcze się kołysze, szmer o żyrandol. Przy drugim spojrzeniu na salę jedna lalka z parkietu ma głowę zwróconą do gracza.
- **Mówią:** scenka szoku: „Co się stało? Kto to zrobił?”.
- **Wybory:** brak.
- **W kodzie (od v0.10):** balon odlatuje sam, gdy gracz był za chłopcem i od sekundy na niego nie patrzy. Potem `game.haunt.state.balloon` jest prawdą.
- **Strach:** pierwszy dowód, że lalki „żyją”, a nikt nie widział ruchu.
- **Przebieg w v0.14 [propozycja], kwestie [robocze]:** 4 s ciszy, potem pisk gumy za plecami, dwa razy, krótko i cicho. Gdy gracz się nie odwraca, po 9 s robi to {PIĘTRO} i świeci na balon. Gracz: „On go trzymał. Kto to zrobił?” Każda osoba reaguje po swojemu:
  - Ewa: „Miał sznurek w ręce. Widziałam.”
  - Magda: „Nie. Nie, nie. Wychodzimy stąd.”
  - Tomek: „Nikogo tam nie było. Przecież byśmy usłyszeli.”
  - Zbyszek: „Do wyjścia. Nie biegnij.”
  - {BAZA} przez radio: „Co się tam dzieje? Na dwójce mam sam śnieg.”
- **Wyjście [propozycja]:** {PIĘTRO} idzie przodem, coraz szybciej, {PIWNICA} za graczem. W progu {PIĘTRO} świeci na księżniczkę: „Ta księżniczka… Wcześniej patrzyła w drugą stronę.” Jej głowa jest teraz zwrócona ku wrotom. Obróciła się poza wzrokiem.
- **Dalej:** **koniec pierwszej połowy gry.** W holu 3 s ciszy, autozapis, ekran „Ciąg dalszy nastąpi…”: „Zostań w hotelu” (swobodne chodzenie) albo „Menu”.

---

# DRUGA POŁOWA (szkic; większość to [propozycja] i [otwarte])

## AKT III: DZIECI

### 17 · Kłótnia w bazie
`id: argument` · [propozycja]
- Ucieczka z sali do bazy. Kłótnia: kto zostawił otwarte drzwi, czy to żart, czy dzwonić na policję (nie ma czym: telefony komórkowe ma tylko szef [propozycja]). Plan: na zachodnim końcu korytarza piętra 1 jest okno z **drabiną pożarową** (na górę lewym biegiem schodów z holu).
- **Wybory:** *„Idziemy wszyscy”* / *„{BAZA} zostaje przy monitorach”* (domyślne; daje „oczy” na hotel).
- **Strach:** ulga po szczycie, ale niższa niż poprzednio (`STRACH.md` zasada 10).

### 18 · Pokoje dzieci
`id: kids_rooms` · [propozycja na bazie ustaleń]
- **Miejsce [ustalone]:** piętro 1, pokoje dzieci 101, 102, 103 (po 6–7 łóżek: razem 20 dzieci = 20 lalek), pokój wychowawczyni 104.
- **Obraz:** łóżka, **plecaki i puste worki po kostiumach** [ustalone] (stroje „ściągnięte z dzieci”), rysunki. Okno z drabiną: drabina urwana / okno zakratowane.
- **Mówią:** postać 2 (jeśli jest) widzi dziecko na końcu korytarza; nikt inny go nie widzi („Znowu coś brałaś?”).
- **Wybory:** *„Magda/Tomek, wierzę ci”* / *„Magda/Tomek, uspokój się”* (`believed_2`).
- **Kamery:** K3 pokazuje ten korytarz z daleka; {BAZA} przez radio: „Widzę was. Tylko was”.

### 19 · Płacz w rogu pokoju (pułapka)
`id: crying_trap` · [ustalone: trik; szczegóły otwarte]
- **Miejsce:** jeden z pokoi dzieci ([propozycja] 102). Płacz dochodzi z rogu, do którego trzeba podejść tyłem do reszty pokoju [propozycja].
- **Obraz:** dziewczynka-lalka w rogu, tyłem.
- **Wybory:** *„Pomóż”* / *„Zostaw”*. Pomóż → płacz zamienia się w śmiech i dzieje się coś złego [otwarte; propozycja: latarka gaśnie na 3 s, za plecami trzask, po zapaleniu lalek w pokoju jest więcej]. Zostaw → płacz idzie za graczem korytarzem i cichnie dopiero na klatce.
- **Strach:** współczucie jest niebezpieczne. Gracz waha się przy każdym następnym płaczu.

### 20 · „Widziałem coś, chodźcie szybko!”
`id: rewind_1` · [ustalone: wątek przewijania; szczegóły propozycja]
- **Miejsce:** baza. {BAZA} woła przez radio.
- **Obraz:** {BAZA} cofa nagranie (◀): na K1 w holu staje lalka, której wcześniej nie było. Na obrazie „teraz” stoi dalej.
- **Wybory:** *„Idę sprawdzić”* / *„Nikt tam nie idzie”*. W obu przypadkach lalka jest w holu, gdy przez niego przechodzicie (pierwsza lalka poza salą balową).
- **Zmiana świata [propozycja]:** w sali balowej jest o jedną lalkę mniej. Nikt o tym nie mówi.
- **W kodzie (od v0.10):** flaga `gates_look: 'doll'`. Gdy nikt nie patrzy, K1 na chwilę zasypuje szum, potem strażak stoi na dywanie. Klip `hall_doll` sam trafia na taśmę; scena czeka na flagę `seen_hall_doll`.
- **Strach:** lalki „wychodzą” z sali. Kamery mówią prawdę, której nikt nie chce.

### 21 · Piętro 2: znaki
`id: occult_signs` · [ustalone: ślady okultystów; szczegóły propozycja]
- **Miejsce:** wschodnie schody główne (parter → piętro 1 → piętro 2), apartament 203; znaki są w sypialni [propozycja].
- **Obraz:** znaki okultystów (wypalone na boazerii, pod dywanem). [otwarte] W scenariuszu „widoczne w noktowizji”, a gracz nie nosi kamery: może je pokazać dopiero kamera.
- **Mówią:** postać 3 (jeśli jest) pierwsza rozpoznaje znaki, boi się, modli szeptem. Pierwsze słowo „okultyści”.
- **Wybory:** *„Wychodzimy z tego pokoju”* / *„Nagrajmy te znaki”*.

### 22 · Pierwsze zniknięcie
`id: first_gone` · [otwarte: jak; propozycja]
- **Kto:** {PIWNICA}.
- **Miejsce [propozycja]:** winda po wschodniej stronie holu, naprzeciw szatni; drzwi widać na każdym piętrze. Żadna kamera ich nie widzi: zostaje tylko głos w radiu.
- **Propozycja:** winda. {PIWNICA} zjeżdża windą („nie wejdę już na te schody”), winda staje między piętrami. Przez radio słychać jej głos, potem hałas, potem cisza. Gdy drzwi windy się otwierają, w środku jest pusto, zostaje jej rzecz (`POSTACIE.md`). Ktoś pyta: „Gdzie ona jest?”.
- **Strach:** strata osoby, którą gracz sam wysłał do piwnicy. Jeśli `believed_2 = false`, poczucie winy: nikt jej nie uwierzył.

### 23 · Ślady w górę klatki
`id: to_attic` · [propozycja]
- Na K3 (noktowizja) ślady małych stóp prowadzą na klatkę, w górę. Jeśli w ekipie jest dziecko postaci 1, to ono „widzi inne dzieci” i biegnie za nimi na strych; dorośli za nim. Ekipa: zostały 2 osoby.
- **Kamera na strychu [ustalone]:** {PIĘTRO} zdejmuje K2 spod wrót (nie trzeba ich już pilnować) i ustawia ją na strychu: „Jak coś tu łazi, chcę to mieć na taśmie”. Kamer jest nadal 4 i dalej są statyczne; bez tego żadna nie nagrałaby popchnięcia ze sceny 24, a widać je w scenie 27 [ustalone].

## AKT IV: KLATKA

### 24 · Strych: upadek
`id: attic_fall` · [ustalone: wersja C]
- **Miejsce:** strych, szczyt klatki schodowej z barierką.
- **Przebieg:** efekt 1: cichy szelest, chichot albo dziecko coś mówi. Efekt 2: drobne kroki po deskach za plecami. Gracz odwraca się w stronę dźwięku, a wtedy {PIĘTRO} spada w dół klatki. **Nie widzimy, co się stało** (wypadek czy coś go popchnęło).
- **Kamery [ustalone]:** K2 na strychu nagrywa szczyt klatki i barierkę (gracz zobaczy to dopiero w scenie 27).
- **Dźwięk:** łomot, krzyk urwany w pół, potem cisza.

### 25 · Ranny
`id: dragged` · [ustalone]
- **Przebieg:** konflikt z ostatnią osobą ({BAZA}): ona racjonalizuje („powiew, potknął się”), gracz chce iść w dół. Kłótnia (wybór: *„Idę po niego”* / *„Zostań, ja zejdę”*). Ranny spadł jedno piętro i żyje: odpowiada słabym głosem („nic mi nie jest… chyba noga…”), w połowie zdania szuranie, zdanie się urywa. {BAZA} krzyczy jego imię. Potem dźwięki: szelest, drapanie, śmiechy; słychać, że coś go wciąga w dół.
- **Dlaczego żyje [propozycja]:** szyb klatki na poziomie piętra 1 przykrywają deski. Zatrzymuje się na nich i zsuwa na podest.
- **Obraz:** na podeście piętra 1 zostaje jego latarka (nadal świeci) i but. Ślad krwi w dół klatki.
- **Ważne dla kamer:** ranny musi leżeć **na podeście, na wprost korytarza**. K3 widzi podest, ale nie widzi desek w szybie (sprawdzone na mapach), a w scenie 27 ma go być widać z daleka [ustalone].

### 26 · Piwnica: ślad się urywa
`id: trail_ends` · [ustalone]
- Ślad krwi prowadzi klatką do piwnicy, przez środek składziku, i urywa się przy szafie pod północną ścianą. „Przecież tu nie ma przejścia.” Krótka rozmowa (wybór: *„Odsuńmy szafę”* → otwiera się jak wtedy: pusto / *„Sprawdźmy kamery”*). Idziemy do bazy.

### 27 · Nagrania
`id: tapes` · [ustalone: wersja hybrydowa]
- **Miejsce:** baza.
- **Przebieg:** przewinięcie K2 (od sceny 23 stoi na strychu [ustalone]): {PIĘTRO} **został popchnięty**; w chwili popchnięcia obraz się sypie, a przez jedną klatkę przy barierce widać małą postać w stroju karnawałowym. K3: ranny leży daleko, na podeście klatki, **widać rękę**, która go ciągnie, i znika za krawędzią kadru, w dole. K1 (hol): coś wciąga go w dół klatki. Ktoś (albo sam gracz): „Przełącz na piwnicę!”. Przewinięcie K4: coś szybko ściąga go w głąb piwnicy, obraz się urywa. **Jumpscare:** twarz lalki z bliska przed obiektywem, zostaje tam cały czas. Po chwili K4 się wyłącza. Na innych kamerach w różnych miejscach stoją już lalki, zwrócone w stronę kamer.
- **Utrata ostatniej osoby [ustalone, pomysł Darii]:** coś przeszkadza (np. coś się zatrzaskuje), gracz się odwraca, a {BAZA}, która stała w drzwiach bazy, zniknęła. Gracz zostaje sam. [propozycja] Jeśli to postać 1, jej dziecko ucieka w stronę klatki i gracz biegnie za nim (dziecko jako przewodnik).

### 28 · Lalka przed kamerą
`id: cellar_doll` · [ustalone: obraz; dalszy ciąg otwarty]
- Zejście do piwnicy: kamera K4 jest obrócona, a lalka stoi tuż przed nią i patrzy. [do dopracowania] Jak kamera została obrócona. Dalej: do opracowania.

## FINAŁ

### 29 · Szafa i tunel
`id: tunnel` · [ustalone: miejsce; jak otworzyć: otwarte]
- Ukryte wejście za szafą w ścianie piwnicy → tunel (ok. 28 m) → **bunkier z lat 80.**, pokój okultystów: worki zwisające do góry nogami, znaki.
- [ustalone] Bunkier leży **dokładnie pod salą balową**: rytuał odbywał się pod stopami tańczących dzieci. W tunelu z góry sypie się kurz i słychać cichą muzyczkę z sali [propozycja]. Szafa otwiera się od sceny 6 i jest pusta; tunel jest ukryty za jej tyłem do tej sceny. W finale wszystkie ślady prowadzą do szafy, w środku brzmi pusto i coś odpukuje [ustalone].

### 30 · Cios
`id: the_blow` · [ustalone: cios w tył głowy i krótka scenka; reszta otwarta]
- Gracz dostaje w tył głowy, potem krótka scenka. Co dalej i zakończenia: `DO-DECYZJI.md`.
