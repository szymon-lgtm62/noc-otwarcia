# Sceny: pełna lista w kolejności gry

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
- Domyślny skład: postać 1 = {BAZA} (zostaje z dzieckiem w bazie), postać 2 = {PIWNICA}, postać 3 = {PIĘTRO}. **Zbyszek przejmuje rolę osoby, której nie ma w składzie** [propozycja] (`PROLOG-BIURO.md`).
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
| scena 8 | spod wrót wysunięta gazeta |
| sceny 9–12 | zamknięte |
| od sceny 13 | otwarte na oścież (skrzydła do holu), w środku ciemno; po wewnętrznej stronie skrzydeł ślady małych dłoni w sadzy |
| po scenie 20 | w holu stoi lalka, a w sali jest o jedną mniej |

Wszystkie stany są już w grze (v0.8 cz. 3) i czekają na sceny: flaga `gates_look` = `sealed`, `torn`, `knob`, `paper`, `shut`, `doll` (opis: `MAPY.md`, „Drzwi”). Od sceny 13 dochodzi `gates: true`.

---

# PROLOG (8–10 min) [ustalone: szkielet]

**P1–P3 (biuro): źródłem prawdy jest `PROLOG-BIURO.md`** (opis Szymona, 23.12.2026): pełny przebieg, dialogi [robocze], miejsce. Tu tylko skrót i miejsce w kodzie. Całe biuro trwa ok. 5 minut. **Nikt w nim nie wspomina o niczym nadprzyrodzonym** [ustalone].

### P1 · Biuro: bomba
`id: office_fire` → `office_calm` → `office_boss` → `office_bomb` → `office_slam` · [ustalone] · **w grze od v0.11 cz. 1**
- **Miejsce:** klitka z PRL-u w TV.pl, piątek 14.01.2000, ok. 16:00. Gracz (**Nowak** [robocze]) siedzi przy biurku; widać jego dłoń i biurko, nigdy twarzy.
- **Wyzwalacz:** nowa taśma (start gry). Czerń, trzask zapalniczki, płomień, wydech.
- **Chwila spokoju (20–30 s):** strzepnij popiół, przejrzyj papiery, spójrz na kartkę „Tato, pamiętasz o piątku?”. Radio cicho gra.
- **Mówią:** szef **bez twarzy** (cień na mlecznej szybie, marynarka, dłoń z sygnetem). Chce „bomby” na poniedziałek. Potem radio: dwa tygodnie po tragedii w Hotelu X. Szef pogłaśnia radio: „Zbieraj ekipę”.
- **Wybór 1:** „Dam ci coś na poniedziałek.” (`boss = loyal`) / „Ludzie robią, co mogą.” (`boss = cold`) / zaciągnij się i milcz (`boss = silent`).
- **Wybór 2:** „Tam zginęły dzieci.” → „Właśnie dlatego.” (`asked_children`) / „Kiedy?” (szef już wychodzi).
- **Koniec:** drzwi trzaskają, zza ściany „DZISIAJ!”, kartka spada z monitora na klawiaturę.
- **Dźwięk:** zapalniczka, świetlówka, radio z szumem, kroki, kaszel, drzwi.
- **Kamery:** brak. Za oknem mokry śnieg, zmierzch przechodzi w noc, zapalają się latarnie.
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
- **Dźwięk:** śnieg pod butami, buczenie latarni, telewizor za ścianą, pies (milknie w pół szczeknięcia za zakrętem), daleki pociąg, brzęczenie neonu.
- **Strach:** normalność, która powoli cichnie. Nic nadprzyrodzonego.
- **Dalej:** P6 przy bramie.

### P6 · Płot: jak wchodzimy
`id: fence_*` · [ustalone], skutki [propozycja] · **pełny opis: `ulica/ULICA-I-PLOT.md` rozdz. 6**
- **Miejsce:** wysoka siatka, brama na łańcuchu, taśmy na wietrze, 20 zapalonych zniczy w śniegu, pluszaki (wejścia A, B, C: `HOTEL.md` rozdz. 1).
- **Wyzwalacz:** dojście do bramy i koniec rozmów. Najpierw cisza, potem wszyscy włączają latarki.
- **Wybory:** **A** „Przez płot.” (ktoś rozcina dłoń, krew na bramie i śniegu, `hurt = magda | ewa | tomek`, nigdy Zbyszek) / **B** „Tniemy siatkę.” (dziura od wschodu, przy oknach jadalni) / **C** „Od tyłu, przez dostawy.” (uchylona brama, kłódka na śniegu).
- **Skutki [propozycja, jeszcze nie w grze]:** A = krew na klamce w scenie 11; B = w scenie 12 dziurę ktoś zastawił; C = w scenie 12 drzwi dostaw są zamknięte na łańcuch od środka.
- **Dalej:** z każdej strony kilkanaście metrów po terenie do uchylonych drzwi, potem scena 1. Ustawia `entry = A | B | C`, `hurt`.

---

# AKT I: ROZSTAWIENIE (12–15 min)

### 1 · Wejście do holu
`id: enter_hall` · [ustalone]
- **Miejsce:** wiatrołap → hol.
- **Obraz:** **na wprost wejścia, między dwoma biegami schodów, wielkie wrota sali balowej** [ustalone]: zamknięte, taśma na krzyż, sadza od dołu [propozycja]. Kompozycja: `hotel-projekt-C/widoki/01-hol-wrota-zamkniete.jpg`.
- **Wyzwalacz:** przejście przez drzwi główne.
- **Mówią:** ekipa komentuje przepych: złote klamki, żyrandol, bordowe zasłony, taśmy policyjne. **Nikt nie wierzy**, że coś tu jest. Żarty, zwykła rozmowa.
- **Wybory:** brak (albo jedna odpowiedź na żart).
- **Dźwięk:** echo holu, wiatr przez otwarte drzwi. **Drzwi główne zostają otwarte** [ustalone].
- **Strach:** żaden. Kicz i smutek miejsca. Złoto błyszczy w latarce, reszta tonie w ciemności.
- **Dalej:** scena 2. Zadanie: „Porozmawiaj z ekipą przy recepcji”.

### 2 · Odprawa: kamery
`id: briefing` · [ustalone: gracz daje zadania; przydział otwarty]
- **Miejsce:** lada recepcji.
- **Wyzwalacz:** podejście do recepcji.
- **Mówią:** gracz rozdziela 4 kamery na 3 osoby: {BAZA} K1 (hol, z galerii piętra 1), {PIWNICA} K2 (wrota sali balowej) i K4 (róg piwnicy), {PIĘTRO} K3 (korytarz piętra 1, widok na klatkę). Gracz rozstawia setup.
- **Wybory [propozycja]:** uproszczony przydział: gracz wybiera tylko, **kto idzie do piwnicy** (najbardziej samotne miejsce). Reszta ról ustawia się sama. Pełny przydział (kierunek 1 ze scenariusza) w `DO-DECYZJI.md`.
- **Dźwięk:** kroki rozchodzącej się ekipy, potem cisza holu.
- **Strach:** pierwsze „wysłałem ich”.
- **Dalej:** scena 3. Zadanie: „Rozstaw sprzęt w pokoju za recepcją” + strzałka.

### 3 · Setup w bazie
`id: setup` · [ustalone]
- **Miejsce:** baza (pokój za recepcją).
- **Wyzwalacz:** wejście do bazy.
- **Mówią:** nikt; krótkofalówka cicho trzeszczy.
- **Wybory:** brak. Proste czynności przyciskiem „ręka”: włącz komputer → uruchom program → (stuknięcie) monitor dzieli się na 4 pola „BRAK SYGNAŁU”.
- **Dźwięk:** buczenie starego komputera, piski monitora CRT.
- **Strach:** żaden. Plecami do drzwi: gracz pierwszy raz stoi tyłem do ciemnego holu.
- **Dalej:** scena 4.

### 4 · Kamery po kolei
`id: cams_online` · [ustalone]
- **Miejsce:** baza, monitor.
- **Wyzwalacz:** koniec sceny 3.
- **Mówią:** przez krótkofalówkę, kolejno: „K1 stoi” ({BAZA}, potem wraca do bazy i staje w drzwiach), „K2 stoi”, „K4 stoi, piwnica jak piwnica” ({PIWNICA}), na końcu {PIĘTRO}: „Sprawdź, czy mnie widać”.
- **Wybory:** sięgnij po krótkofalówkę → *„Widzę cię”* / *„Pomachaj”* ({PIĘTRO} macha na K3, uśmiech w głosie).
- **Dźwięk:** trzask + sygnał przy każdym zgłoszeniu.
- **Kamery:** pola zapalają się po kolei: K1 hol (kolor), K2 wrota sali z taśmą, K4 spokojny składzik, K3 długi korytarz z {PIĘTRO} na końcu (K2, K3 i K4 w zielonej noktowizji [ustalone]).
- **Strach:** ciepło i spokój, które potem stracimy.
- **Dalej:** scena 5 po ok. 20 s.

### 5 · Pierwszy niepokój
`id: first_unease` · [ustalone]
- **Miejsce:** baza, monitor (obraz K3).
- **Wyzwalacz:** czas po scenie 4; {PIĘTRO} wraca korytarzem.
- **Mówią:** na K3 delikatnie uchylają się drzwi jednego z pokoi dzieci (albo drzwi szafy). {LĘKLIWY} przez radio: „Widziałeś? Ja tu nie zostaję”. {SCEPTYK} (zwykle {BAZA}): „Przeciąg. Stary hotel”. Zwykła, ludzka rozmowa.
- **Wybory:** odpowiedz {LĘKLIWY}: *„To przeciąg, wracaj”* / *„Zostań jeszcze chwilę, nagrywa się”* (`pushed_<postać>`: wróci w poczuciu winy) / *„Nic nie widziałem”* (kłamstwo, `lied = true`).
- **Dźwięk:** w ciszy bazy skrzypnięcie słychać przez radio, nie z monitora.
- **Kamery:** K3: drzwi się uchylają i stoją uchylone już do końca nocy.
- **Strach:** pierwszy raz „coś się ruszyło samo”. Gracz nie wie, czy mu się nie wydawało (`STRACH.md` zasada 8).
- **Dalej:** scena 6.

### 6 · Piwnica: popraw kabel
`id: cellar_first` · [ustalone: piwnica otwarta i pusta; zadanie: propozycja]
- **Miejsce:** hol → klatka służbowa (prawy bieg w dół) → piwnica (składzik).
- **Wyzwalacz:** obraz K4 zaczyna śnieżyć. {BAZA}: „Piwnica śnieży. Sprawdzisz kabel? Ja nie zostawię monitorów”.
- **Mówią:** prawie nikt. Gracz idzie sam. Komentarz bohatera (napis): „Śmierdzi jak na starym strychu”.
- **Wybory:** brak. Czynność: popraw kabel przy K4 (przycisk „ręka”).
- **Dźwięk:** rury, w których coś chodzi, kapanie, szczury, ciche drapanie. Żarówka nad schodami gaśnie, gdy gracz ją mija [ustalone].
- **Kamery:** po poprawieniu K4 znów pokazuje spokojny składzik.
- **Strach:** **nic się nie dzieje** i to jest celowe. Gracz poznaje miejsce finału, zanim stanie się straszne (aura tajemnicy). Szafa pod północną ścianą jest widoczna, ale zwykła.
- **Zmiana świata [propozycja]:** gdy gracz jest w piwnicy, jeden pas taśmy na wrotach zostaje urwany.
- **Dalej:** scena 7 w drodze powrotnej.

### 7 · Sala balowa zza wrót
`id: ballroom_sounds` · [ustalone: subtelnie i z gustem]
- **Miejsce:** hol przed zamkniętymi wrotami sali balowej [propozycja: foyer usunięte].
- **Wyzwalacz:** powrót z piwnicy przez hol po scenie 6. [propozycja] Muzyczka zaczyna się, gdy gracz wychodzi z klatki do holu: dźwięk sam prowadzi go pod wrota, 12 m w bok od drogi do bazy.
- **Mówią:** gracz (wybór) pyta przez radio.
- **Wybory:** *„Też to słyszysz?”* → {BAZA}: „Co mam słyszeć?” / nic nie mówić.
- **Dźwięk:** za wrotami cichy dziecięcy śmiech albo upiorna, karnawałowa muzyczka, ledwo słyszalna. Spod wrót wystaje sadza [propozycja].
- **Kamery:** K2: klamka porusza się od środka. Nikt o tym nie mówi; gracz ma to zauważyć sam, jeśli spojrzy później na monitor.
- **Strach:** sala jest „raną” hotelu. Coś tam jest, a nikt inny tego nie słyszy.
- **Dalej:** scena 8.

### 8 · Gazeta
`id: newspaper` · [ustalone]
- **Miejsce:** hol, podłoga przed wrotami. [propozycja] Gazeta wysuwa się spod wrót (wcześniej jej nie było), bez dźwięku: gracz po prostu zauważa ją na podłodze.
- **Wyzwalacz:** podejście; przycisk „ręka”.
- **Mówią:** nikt. Potem gracz woła ekipę przez radio („Chodźcie do sali balowej”).
- **Wybory:** brak.
- **Obraz:** bohater bierze gazetę, widzimy ją na pierwszym planie, tło z boku. Nagłówek **„Najgorętsza noc karnawału”**, data 1 stycznia 2000 rano, a zdjęcie zrobiono **w trakcie pożaru**. Gazeta wygląda, jakby wydrukowano ją **przed** balem. Nikt nie wie, kto ją wydał. Przebrane dzieci w sali balowej; jedno dziecko patrzy prosto w obiektyw [ustalone].
- **Dźwięk:** szelest papieru, potem cisza (nawet wiatr).
- **Strach:** coś, co nie ma prawa istnieć. Gracz pierwszy raz widzi stroje, które za chwilę zobaczy na lalkach.
- **Dalej:** scena 9, gdy ekipa dojdzie.

### 9 · Strach naprawdę
`id: real_fear` · [ustalone: reakcja ekipy i wybór; co straszy: otwarte]
- **Miejsce:** hol przed wrotami.
- **Wyzwalacz:** ekipa przy graczu.
- **Mówią:** „Co się dzieje? Takiej gazety nie powinno być. Przecież te dzieci nie żyją.” Od tego momentu bohaterowie boją się naprawdę.
- **Co strasznego się dzieje [otwarte; propozycja]:** wszystkie krótkofalówki naraz łapią dziecięcy śpiew (piosenka z balu), choć nikt nie nadaje. Trwa 6 s i urywa się.
- **Wybory:** *„Wynosimy się stąd”* / *„Ktoś nas wkręca. Znajdę go”* (`stubborn = true`: w scenie 10 ekipa ma do gracza pretensje).
- **Dźwięk:** śpiew z trzech radiotelefonów naraz, rozstrojony; potem nagła cisza.
- **Strach:** pierwszy prawdziwy szczyt fali. Po nim 60–90 s bez straszaków.
- **Dalej:** scena 10. **Autozapis.**

---

# AKT II: ZAMKNIĘCI (8–10 min) → koniec pierwszej połowy

### 10 · Drzwi główne
`id: front_locked` · [ustalone]
- **Miejsce:** wiatrołap.
- **Wyzwalacz:** zadanie „Wyjdźcie z hotelu”, podejście do drzwi.
- **Mówią:** zdziwienie ekipy; {SCEPTYK} racjonalizuje („Zatrzasnęły się. Przeciąg”).
- **Wybory:** brak. Czynność: szarpnij drzwi (nie puszczają).
- **Dźwięk:** szarpanie, metal, echo w holu.
- **Kamery [propozycja]:** K1 pokazuje ekipę biegnącą przez środek holu w stronę drzwi. Samych drzwi głównych nie widać (zasłania je galeria), więc osoba w bazie pyta przez radio, co się stało.
- **Strach:** drzwi były otwarte, gdy wchodziliśmy (scena 1). Zasada „wyjście jest za plecami” pęka.
- **Dalej:** scena 11.

### 11 · Okno zabite deskami
`id: boarded_window` · [ustalone]
- **Miejsce:** okno w holu, na lewo od wiatrołapu dla kogoś, kto wchodzi (`HOTEL.md`).
- **Wyzwalacz:** ktoś mówi: „Oknem!”; gracz odwraca się do okna.
- **Mówią:** szok, przekleństwa. „Przecież tu nie było desek.”
- **Wybory:** brak.
- **Obraz [propozycja]:** deski są osmalone, jak drewno z sali balowej. Jeśli `entry = A`, na klamce drzwi jest rozmazana krew osoby, która rozcięła dłoń na płocie.
- **Dźwięk:** cisza, oddechy.
- **Strach:** to samo miejsce, mała zmiana (`STRACH.md` zasada 9). Hotel zamknął nas od środka.
- **Dalej:** scena 12.

### 12 · Szukanie wyjścia
`id: find_exit` · [ustalone wstępnie: szczegóły do rozwinięcia]
- **Miejsce [propozycja]:** pętla **okno → jadalnia z barem (okna z kratami) → kuchnia (drzwi dostaw na łańcuchu) → tylne wejście do bazy**. Zadania i strzałka prowadzą tą pętlą, bo kończy się w bazie bez przechodzenia przez hol: otwarte wrota gracz ma zobaczyć najpierw na kamerze (scena 13 [ustalone]), a z holu widać je gołym okiem.
- **Wyzwalacz:** koniec sceny 11.
- **Mówią:** ekipa się boi i kłóci. Każda postać reaguje inaczej (`POSTACIE.md`).
- **Wybory [propozycja]:** *„Trzymamy się razem”* / *„Rozdzielamy się, szybciej znajdziemy”* (rozdzielenie: gracz idzie sam przez jadalnię i kuchnię, słyszy resztę tylko przez radio).
- **Dźwięk:** łańcuch na drzwiach dostaw, kraty.
- **Skutek wyboru z płotu:** patrz P6. Dziurę w płocie (`entry = B`) widać przez wschodnie, zakratowane okna jadalni [propozycja].
- **Strach:** zamknięcie i bezradność; pierwsze kłótnie.
- **Wrota:** cały czas zamknięte, także dla gracza, który zamiast kuchnią wróci przez hol.
- **Dalej:** wszyscy wracają do bazy → scena 13.

### 13 · Wrota sali są otwarte
`id: ballroom_open` · [ustalone]
- **Miejsce:** baza, monitor.
- **Wyzwalacz:** wejście do bazy, z kuchni albo z holu. **Dopiero w tej chwili otwierają się wrota** (flaga) [propozycja], więc nikt nie zobaczy ich otwartych przed monitorem.
- **Mówią:** ktoś krzyczy: „Drzwi od sali balowej są otwarte!”. {BAZA} przewija nagranie K2 (◀): wrota otwierają się same, powoli, nikogo przy nich nie ma. Ktoś przypomina: sala ma z tyłu drzwi ewakuacyjne.
- **Wybory:** gracz może sam przewinąć (◀ / ▶). Brak wyboru fabularnego.
- **Kamery:** K2 teraz: wrota otwarte na oścież i ciemność za nimi.
- **Strach:** jedyna droga prowadzi tam, gdzie słychać było dzieci.
- **Dalej:** scena 14. Zadanie: „Znajdź drzwi ewakuacyjne w sali balowej”.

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
- **Dalej:** scena 15 (zadanie prowadzi na scenę).

### 15 · Drzwi ewakuacyjne
`id: fire_exit` · [ustalone]
- **Miejsce:** schodki z prawej strony sceny, obok chłopca z balonem, za kurtyną (szpara na środku).
- **Wyzwalacz:** dojście do drzwi za kurtyną. Po drodze ze sceny widać z góry całą salę.
- **Wybory:** jak otworzyć: *„Pchnij barkiem”* / *„Kopnij”* / *„Zawołaj kogoś do pomocy”* (imię z ekipy).
- **Mówią:** jedno zdanie: zamknięte (np. „Zaspawane. Ktoś je zaspawał”).
- **Dźwięk:** uderzenia w metal niosą się po sali.
- **Strach:** ostatnie wyjście też zamknięte. Gracz stoi tyłem do sali pełnej lalek.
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
- **Dalej:** **koniec pierwszej połowy gry.** Autozapis. W wersji grywalnej pierwszej połowy: ekran „Ciąg dalszy nastąpi…”.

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
- **Wybory:** *„Wierzę ci”* / *„Uspokój się”* (`believed_2`).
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
- **Wybory:** *„Wychodzimy z tego pokoju”* / *„Nagrajmy to”*.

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
- Ślad krwi prowadzi klatką do piwnicy, przez środek składziku, i urywa się przy szafie pod północną ścianą. „Przecież tu nie ma przejścia.” Krótka rozmowa (wybór: *„Odsuńmy szafę”* → „nie da się ruszyć” / *„Sprawdźmy kamery”*). Idziemy do bazy.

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
- [ustalone] Bunkier leży **dokładnie pod salą balową**: rytuał odbywał się pod stopami tańczących dzieci. W tunelu z góry sypie się kurz i słychać cichą muzyczkę z sali [propozycja]. Szafa jest zamknięta do tej sceny.

### 30 · Cios
`id: the_blow` · [ustalone: cios w tył głowy i krótka scenka; reszta otwarta]
- Gracz dostaje w tył głowy, potem krótka scenka. Co dalej i zakończenia: `DO-DECYZJI.md`.
