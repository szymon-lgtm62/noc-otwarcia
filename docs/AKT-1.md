# Akt I: od wejścia do otwartych wrót (v0.13)

Źródło: głosówki Szymona z 23.12.2026. **Ten plik ma pierwszeństwo przed starszym opisem scen 1–13 w `SCENY.md` i przed zasadą „drzwi główne zostają otwarte”.**
**[ustalone]** = decyzja Szymona. **[propozycja]** = budujemy tak, dopóki nie zmieni. **Wszystkie dialogi są [robocze]**: najpierw napisy na ekranie, głosy później. Każda kwestia ma id i trafia do `GLOSY.md`.

| Część | Zawartość |
|---|---|
| **v0.13 cz. 1** | słowa szefa, wejście, drzwi, magnetofon i spray, podział zadań, kamery (rozdz. 1–4) |
| **v0.13 cz. 2** | pierwszy niepokój, piwnica, śpiew (rozdz. 5–7) |
| **v0.13 cz. 3** | gazeta, okno, ogień, otwarte wrota (rozdz. 8–9) |
| później | rozdz. 10 |

## Zasada całego aktu [ustalone]
**Nikt nie wierzy w duchy.** To jest praca, którą trzeba skończyć. Każdy znak ma zwykłe wytłumaczenie (przeciąg, stary mechanizm, przesłyszałeś się). Boi się najwyżej jedna osoba. Dopiero po gazecie boją się wszyscy.

Kolejność osób przy kwestii: mówi pierwsza, która jest w ekipie. Składów jest cztery.

---

## 0. Biuro: szef zleca fałszywkę [ustalone]
Obecna kwestia `office_bomb_plan` („Policja milczy…”) dostaje ciąg dalszy. Szef **sam nie wierzy w duchy** i niczym nie zdradza, że ma z hotelem związek. Nie mówi „jeśli tam nic nie ma”.

> **SZEF:** Policja milczy, nikt nie ma zdjęć ze środka. Wchodzicie, rozstawiacie kamery.
> **SZEF:** Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie. Szmery, cienie, znaki na ścianach. Do rana ma być bomba.

Reszta sceny bez zmian (wybór „Tam zginęły dzieci.” / „Jeszcze dziś?”). Wiadomość w radiu nadal mówi tylko o zwykłej tragedii.

## 1. Wejście [ustalone]
Latarki wchodzą w ciemny hol: złoto, żyrandol, bordowe zasłony, a na wprost wielkie wrota z taśmą i sadzą.
- Magda → Zbyszek: „O kurwa. Ale luksus.”
- Zbyszek: „Tyle złota i ani jednego sprawnego grzejnika.” / Tomek: „Kto to wszystko odkurzał?”
- Ewa → Tomek: „Tu zginęły dzieci. Dwa tygodnie temu.”
- Magda → Tomek → Zbyszek (kto jeszcze nie mówił dwa razy): „Dobra. Robimy swoje i do domu.”

## 2. Drzwi [ustalone]
1. Po kilku krokach, **zanim zacznie się rozmowa z rozdz. 1**, drzwi za plecami zatrzaskują się. Jeden mocny huk, echo, cisza. To drugi mały znak po postaci w oknie.
2. Zbyszek → Magda: „Przeciąg.” Osoba lękliwa (Ewa → Tomek): „Jaki przeciąg? Przecież nie wieje.”
3. **WYBÓR:**
   - *„Sprawdźmy je.”* → `door_try = true`. Gracz podchodzi i szarpie: ani drgną. Tomek → Zbyszek: „Zacięło się. Musimy spróbować je wyważyć.” „Na trzy.” Gracz stuka ✋ i uderza **razem z tą osobą, trzy razy** (v0.20.5): głuchy huk; trzask drewna i kurz; głośne pęknięcie, skrzydło uchyla się i na chwilę zapada cisza. Potem drzwi same wracają. „Stary mechanizm. Zaklinowało się na amen.” Kto nie stuka, słyszy ponaglenia („No dalej. Razem ze mną.”, „Jeszcze raz!”, „Puszcza! Jeszcze raz!”), a po ok. 20 s ekipa kończy sama.
   - *„Zostaw. Do roboty.”* → `door_try = false`. Kto potem sam podejdzie do drzwi, może szarpnąć: to samo, krócej.
4. **Okno jako złudna droga ucieczki [ustalone].** Ktoś świeci na okno obok wiatrołapu. Magda → Tomek: „Jest okno. Najwyżej wyjdziemy oknem.” Gracz musi to okno zobaczyć i zapamiętać: całe, zwykłe, widać przez nie śnieg i płot. **W części 3 będzie zabite deskami.**
5. Ktoś kończy: „Jebać to. Rozstawiamy kamery, a wyjście się znajdzie.”

Drzwi są od tej chwili zamknięte do końca gry. Nie da się wyjść i gracz wie dlaczego.

## 3. Magnetofon i spray [ustalone]
Lada recepcji jest pusta. Po oknie wszyscy od razu ruszają do recepcji i rozmawiają w marszu, przy wrotach ktoś świeci na taśmę: „Tu zginęły dzieci. Dwa tygodnie temu.” Właściciel torby (Zbyszek, a bez niego Magda) dochodzi pierwszy i stawia ją na ladzie na oczach gracza. Kto biegnie przodem, nie czeka: ta osoba przyspiesza (v0.20.10).
1. Zbyszek → Magda wyjmuje mały magnetofon i bez uprzedzenia włącza: kilka sekund dziecięcej piosenki, stara taśma, lekko rozstrojona. **Własna melodia, napisana w kodzie, bez słów.** To ta sama melodia, która później gra naprawdę.
2. Osoba, która nie wiedziała (Ewa → Tomek): „Kurwa! Co to jest?!”
   - Właściciel sam jest zaskoczony: „To nie moje. Ta kaseta miała być pusta.” Po chwili: „Dobra. Podłożymy pod nagranie. Szef chciał duchów.”
3. Z kieszeni kurtki wyjmuje czerwony spray. „A tym machniemy jakiś znak na ścianie. Pentagram albo coś.”
4. Sprzeciw. Tomek (wierzący): „Ja tego nie maluję. I wy też nie powinniście.” / bez Tomka Ewa: „Tu zginęły dzieci. Serio chcecie po tym mazać?”
5. **WYBÓR [ustalone]:**
   - *„Malujemy. Taka robota.”* → `fake_signs = true`. Syk sprayu, na zachodniej ścianie holu, w polu kamery K1, zostaje **jeden** nierówny znak ze świeżą farbą. Kto maluje, robi to „z głowy”, bez zastanowienia.
   - *„Nie. Bez tego.”* → `fake_signs = false`. Spray wraca do kieszeni.
6. Znak: **jeden stały wzór na całą grę** (pentagram z jednym własnym, łatwym do zapamiętania szczegółem [propozycja: jedno ramię przedłużone i zagięte]). Ten sam wróci na piętrze dzieci i w bunkrze.

7. **Rozmowa po znaku i po odmowie [robocza, v0.20.5].** Ewa → Tomek: „Skąd się wzięła melodia na pustej kasecie?” Zbyszek: „Nie wiem. Sam ją dziś odpakowałem z folii.” / Magda: „Nie wiem. Sama ją dziś odpakowałam z folii.” Ktoś: „Dziwne to jest.” Nowak: „Rozstawiamy kamery i spadamy stąd.”

## 4. Podział zadań i kamery
**Test krótkofalówek [robocze, v0.20.5].** Tuż przed podziałem Magda → Tomek → Zbyszek odchodzi kilka kroków i mówi przez radio: „Raz, dwa. Słychać mnie?” Miga 📻, zadanie „Odpowiedz przez krótkofalówkę”. Po stuknięciu Nowak: „Słychać.”, a tamta osoba lekko żartuje. Po 15 s ktoś przypomina: „Nowak, radio ci miga.”, po 30 s scena idzie dalej bez odpowiedzi.

**Podział [ustalone].** Gracz wybiera **tylko, kto rozstawi kamerę w piwnicy**. Reszta dzieli się sama. Wybór z trzech imion, każda osoba reaguje po swojemu:
- Ewa: „Jasne. Samotna matka do piwnicy.” · Magda: „Zawsze chciałam zobaczyć hotel od zaplecza.” · Tomek: „…Dobra. Tylko mówcie do mnie przez radio.” · Zbyszek: „Trzydzieści jeden lat i znowu piwnica.”
- Flaga `cellar = <osoba>`. Ta osoba dostaje w tej grze rolę {PIWNICA}, dwie pozostałe dzielą się {BAZA} i {PIĘTRO}. Kwestie osobiste nadal idą za osobą, nie za rolą. Na przycisku jest samo imię, a Nowak mówi na głos imię i miejsce: „Ewa, piwnica.” (v0.20.5).

**Sprzęt (v0.20.6).** Zadanie: „Rozstaw sprzęt w pokoju ochrony”. Pokój za recepcją to dawna ochrona hotelu: stary monitor, tabliczka na drzwiach, haczyki na klucze, kubek. W hotelu nie ma prądu, więc ✋ „Podłącz akumulator”, potem ✋ „Uruchom monitor”: cztery pola „BRAK SYGNAŁU”.

**Kamery po kolei (v0.20.10).** Zadanie „Sprawdź 4 kamery” z licznikiem 0/4: stuknięcie obrazu powiększa kamerę i ją zalicza. K1, K4 i K2 po jednym krótkim zdaniu; na K4 pusta piwnica i zamknięta szafa. Na K3 {PIĘTRO} przykręca kamerę z twarzą przy szkle, obraz drga i się prostuje, potem ta osoba naprawdę chodzi po korytarzu, świeci i zagląda do otwartego pokoju. „Trójka wisi. Widać mnie?” Wybór *„Widzę cię.”* / *„Pomachaj.”* → macha tylko wtedy, krótko [ustalone]. Ma być ciepło i trochę śmiesznie: to ostatnia dobra chwila. Kto nie stuka, słyszy ponaglenie po 4 s.
Gdy `fake_signs = true`, {BAZA} patrzy na K1: „Znak wygląda jak prawdziwy.”

---

## 5. Pierwszy niepokój (cz. 2)
**[ustalone]** (v0.20.10, uwagi Szymona z 28.12.2026) Na K3 drzwi pokoju dzieci stoją szeroko otwarte na korytarz i trzaskają tuż za plecami osoby, która je minęła.

- {PIĘTRO} mija otwarte drzwi. Pół sekundy wszystkie obrazy lekko śnieżą, potem **huk**: z góry przez budynek i jednocześnie przez krótkofalówkę. Ta osoba podskakuje, odwraca się i świeci na drzwi. Gdy gracz patrzy na inną kamerę, gra sama pokazuje K3, a po huku wraca do czterech obrazów.
- W tej samej chwili gaśnie K4. {BAZA}: „Kurwa! Co to było?!” {PIĘTRO}: „Drzwi. Same.” {BAZA}: „…Przeciąg?” Potem ten sam wybór co dotąd (wracaj / zostań, nagrywa się / nic nie widziałem).
- **Szafa tylko na taśmie.** Na żywo jest cały czas zamknięta. Na nagraniu K4, w ostatniej sekundzie przed śniegiem, jest **uchylona**. Nikt o tym nie mówi.
- Później drzwi na piętrze są znowu uchylone. Nikt nie widział, kto je otworzył, i nikt tego nie komentuje.
- {BAZA}: „Czwórka padła. Chujowy sprzęt.” „Trzeba ruszyć kabel.” Wybór: *„Ja pójdę.”* → {PIWNICA} z ulgą / *„Niech ktoś zejdzie.”* → {BAZA}: „Ty tu jesteś szefem. Ty idziesz.” Gracz idzie **sam**.
- Od pierwszej kamery do huku: ok. 20–25 s, całość do 45 s, gdy gracz od razu stuka.
- Małe kroki w holu (v0.20) słychać teraz po awarii K4, w drodze do piwnicy. Nikt o tym nie mówi.
- Zadanie: *Popraw kabel kamery w piwnicy*, strzałka przez klatkę służbową. **Autozapis.**

## 6. Piwnica (cz. 2) [ustalone]
1. K4 śnieży, gracz idzie sam poprawić kabel. Rury, kapanie, szczury, żarówka gaśnie.
2. Po naprawie widzi **mokre ślady małych bosych stóp**. Kończą się przy szafie.
3. Podchodzi. Chwila ciszy. Szarpnięcie, drzwi szafy otwarte w sekundę: **pusto**, zwykły tył. Gracz odruchowo sprawdza, co ma za sobą. Nic.
4. **Papieros** (od v0.20.11): bohater chce się uspokoić. Płomień gaśnie, jakby ktoś dmuchnął mu przy uchu. Nie ma tu okien. Druga próba: sama iskra.
5. W ciemności, po lewej, słychać pazury na ścianie. Gdy wraca światło, są tam **cztery długie, świeże rysy**, których wcześniej nie było.
6. Szafa ma za tyłem ukryty tunel. **Nic go teraz nie zdradza.**

**Przebieg po kolei [propozycja]** (z promptu v0.13 cz. 2; w nawiasach moje dopowiedzenia)
- **Magazyn:** spiętrzone krzesła z sali balowej, składane łóżka, stare walizki, kartony z ozdobami karnawałowymi, zwinięte dywany, regały, rury. Między nimi ciemne przejścia. Do kamery i do szafy zawsze widać drogę.
- **Żarówka** nad schodami gaśnie spokojnie, gdy gracz ją mija. Bez huku.
- **a) Kabel.** Gracz stoi w rogu, tyłem do magazynu. Daleko za plecami słychać jedno bardzo ciche, mokre plaśnięcie bosej stopy (od v0.20.13). Nowak przez radio: „Sprawdź, czy teraz widać obraz.” {BAZA}: „Jest obraz.” Chwila ciszy.
- **b) Ślady po kolei.** (od v0.20.13) Gdy wraca obraz: jedno mokre plaśnięcie tuż za plecami. Widok sam odwraca się i opada: na podłodze jest jeden mały ślad **bosej** stopy, **palcami do gracza**. 1,5 s ciszy. Plask i drugi ślad, dalej. Plask, trzeci. Coraz szybciej, każdy dźwięk z miejsca swojego śladu, aż do szafy; latarka ledwo nadąża. Ostatni jest w połowie pod jej drzwiami. 1,5 s zupełnej ciszy, potem jedno skrzydło szafy cicho skrzypi i uchyla się o 3 cm. Nikogo nie widać. Nowak, cicho: „Co to jest…” Całość ok. 12 s. To **jedyne miejsce w hotelu, gdzie coś pojawia się na oczach gracza**. (Kamera śladów nie widzi, i dlatego nikt mu nie uwierzy.) Zadanie: *Zobacz, dokąd prowadzą ślady*.
- **c) Szafa.** Im bliżej, tym ciszej w tle, słychać oddech bohatera. Przycisk *Otwórz*. Gdy gracz się potem odwróci, **podłoga jest sucha, śladów nie ma**. Dłoń się waha, potem szarpnięcie: drzwi otwarte w ułamku sekundy. **Pusto.** Kilka wieszaków, jeden jeszcze się kołysze. To najgłośniejszy dźwięk całej części i robi go sam gracz.
- **d) Cisza** przez 2–3 s. Za graczem nie ma nikogo.
- **e) Radio.** {BAZA}: „Po co otwierałeś tę szafę?” Wybór: „Były tu ślady.” → „Jakie ślady? Nic nie widzę.” / „Sprawdzam.” → „Sprawdzaj szybciej.” Zawsze potem: „Cały czas byłeś tam sam.” Nowak: „Nie rób sobie jaj. Wiem, że to ty je {baza zrobiłeś|zrobiłaś}.” (kto wybrał „Sprawdzam.”: „Nie rób sobie jaj. Ktoś tu był.”) {BAZA}: „Przysięgam, że nie.” Nowak: „Taa. Skończ pierdolić, nie pora na żarty.” **Autozapis.**
- **f) Papieros** (od v0.20.13). Zadanie *Wróć na parter*. Przy wyjściu przycisk *Zapal papierosa*; kto go omija, po 6 s i tak się zatrzymuje. Widok sam obraca się lekko w prawo od drzwi, na czystą ścianę. Płomień dotyka papierosa, bohater się zaciąga, końcówka żarzy się i oświetla palce. Wydech, dym. Pierwszy spokojny moment od dawna.
- **g) Zdmuchnięte.** Ktoś dmucha tuż przy lewym uchu, płomień kładzie się w prawo i gaśnie. Zostaje **tylko czerwony punkt żaru**. Bohater wstrzymuje oddech i odwraca głowę w lewo. W ciszy jedno pstryknięcie: iskra na ułamek sekundy pokazuje ścianę. Jest **czysta**.
- **h) Pazury.** Jedno krótkie skrobnięcie, ok. 3 m w lewo. Drugie, bliżej i dłuższe, sypie się tynk, żar drży. Żar gaśnie z sykiem, jakby ktoś ścisnął go palcami. Zupełna ciemność. Długie, głośne pociągnięcie przechodzi z lewej strony za plecami aż na wprost i urywa się w pół ruchu. 1,2 s ciszy. Latarka się podnosi: **cztery długie, równoległe, świeże rysy** na wysokości ramienia dziecka, tam, gdzie przed chwilą ściana była czysta. Zbliżenie, 2 s bez ruchu. Potem szybki oddech i serce, które uspokajają się przez kilkanaście sekund; bohater wyjmuje z ust zgaszonego papierosa i go wyrzuca. {BAZA}: „Co się dzieje? Słyszę, jak dyszysz.” Nowak: „Nic. Nic się nie stało.” Rysy zostają na zawsze. Zdarza się zawsze: bohater nie wyjdzie z magazynu, zanim nie sięgnie po papierosa.
- Kto ucieknie przed otwarciem szafy, ma zadanie i strzałkę z powrotem. Ślady czekają.

## 7. Śpiew (cz. 2) [ustalone]
Gdy gracz wraca przez hol, zza wrót słychać tę samą melodię co z magnetofonu. Słyszała to jeszcze najwyżej jedna osoba. Reszta mówi, że się przesłyszał.

**[propozycja]** (z promptu v0.13 cz. 2; zmienia miejsce magnetofonu: **leży na ladzie recepcji**, nie w bazie)
- Gracz wychodzi z klatki do holu. Zza wrót cicho i głucho gra melodia z magnetofonu, trochę wolniej. Na K2 klamka wrót rusza się od środka. **Nikt tego nie komentuje.**
- Im bliżej wrót, tym wyraźniej (od v0.20.11). Przy nich ✋ *Otwórz*: dłoń sięga między taśmami, chwyta gałkę i szarpie dwa razy. Zamknięte. (od v0.20.13) Przy pierwszym szarpnięciu melodia **urywa się w pół nuty**, jakby ktoś usłyszał gracza. Sekunda ciszy. Potem gra dalej, ale już z głębi, i **odchodzi krokiem dziecka** przez ok. 15 s: coraz więcej echa sali, coraz mniej wysokich tonów. Na końcu urywa się w pół nuty. (Kto nie podejdzie: odchodzi tak samo, tylko bez urwania na początku, gdy gracz wyjdzie z holu albo po minucie.)
- Przez radio, bez wyboru. Gracz: „Wyłącz to.” Właściciel magnetofonu (Zbyszek, a bez niego Magda): „Co mam wyłączyć?” Gracz: „Magnetofon.” Właściciel: „To nie ja. Leży na ladzie.” Gracz: „Co, kurwa…”
- Magnetofon naprawdę leży na ladzie: szpulki stoją, dioda nie świeci. Można podejść i popatrzeć.
- Osoba lękliwa (Ewa: „Ja też to słyszałam.” / bez niej Tomek: „Ja też to słyszałem.”). Ktoś trzeci: „Przesłyszeliście się. Stary budynek, rury.”
- Wybór: „To było za tymi drzwiami.” → `heard = insist` / „Może i rury.” → `heard = doubt`. Obie drogi prowadzą dalej. **Autozapis.**
- Potem gracz wraca do bazy, a na K2 pod wrotami coś leży (rozdz. 8).

## 8. Gazeta i okno (cz. 3) [ustalone]
1. Gazeta przed wrotami: „Najgorętsza noc karnawału”, zdjęcie przebranych dzieci w sali balowej, data 1 stycznia 2000. Paliło się w sylwestra w nocy, a w Nowy Rok gazety nie wychodzą.
2. Kłótnia: „Czyj to głupi żart?” Każdy podejrzewa kogoś innego (przecież mieli fałszować). Okazuje się, że nikt. Wszyscy milkną.
3. Ktoś ma dość: „Wychodzę. Oknem.” **Okno jest zabite osmalonymi deskami.** Scenka i rozmowa.

**[propozycja]** (z promptu v0.13 cz. 3; wszystkie kwestie [robocze]; „/” = kolejność osób: mówi pierwsza, która jest w ekipie i nie mówiła przed chwilą)

*Gazeta*
- Gracz wchodzi do bazy po śpiewie. **Gazeta pojawia się pod wrotami dopiero teraz**, gdy nikt na nie nie patrzy (ani gracz, ani K2 na monitorze). Gracz siada i widzi ją na K2. {BAZA}: „Co tam leży? Pod wrotami.” Kto zawróci do holu i sam ją zauważy, usłyszy to samo przez radio.
- ✋ „Podnieś”. Gracz trzyma ją w obu dłoniach przed sobą. Szelest, potem milknie nawet wiatr. Nagłówek „Najgorętsza noc karnawału”, „1 stycznia 2000”, wielkie zdjęcie. **Wydawcy nie ma**: tam, gdzie powinien być tytuł gazety, farba jest rozmazana. Jedno dziecko, **mały strażak**, patrzy prosto w obiektyw. W sali balowej ten sam strażak stoi najbliżej wrót i patrzy na wchodzącego.
- ✋ „Odłóż”: tylko gracz może ją odłożyć. **Autozapis.**

*Czyj to żart*
- Nowak: „Wszyscy do holu. Natychmiast.” Osoba z piętra: „Idę. Co się stało?” Przychodzą naprawdę, z latarkami, i stają przy gazecie.
- Ewa / Tomek czyta: „«Najgorętsza noc karnawału». Pierwszy stycznia.” Tomek / Magda: „Czyj to głupi żart?”
- Najpierw podejrzany jest **właściciel magnetofonu** (Zbyszek, bez niego Magda): „Zbyszek, twój magnetofon. Twoja torba. Twoja gazeta?” – Zbyszek: „Torba moja. Gazeta nie. Z dzieci nie robię żartów.” / Magda: „Torba moja. Gazeta nie. Z martwych dzieci nawet ja nie żartuję.”
- Potem **gracz**, Ewa / Magda: `fake_signs = true` „Nowak, to ty, prawda? Znak na ścianie to też był twój pomysł.” · `false` „Nowak, to ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego.” – Nowak: „Nie ja.”
- Śpiew: `heard = insist` (mówi ta osoba, która w holu powiedziała „rury”: Tomek albo Magda) ktoś zaczyna mu wierzyć: „Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury.” · `doubt` (Tomek / Zbyszek) „Sam mówiłeś, że to rury. Rury nie roznoszą gazet.”
- **Zwrot**, Ewa / Magda / Tomek: „Pierwszy stycznia. Przecież paliło się w sylwestra, w nocy.” · Magda / Tomek / Ewa: „To kiedy oni to wydrukowali?” · Zbyszek / Tomek / Ewa: „W Nowy Rok gazety nie wychodzą.” **6 sekund ciszy.** (od v0.20.7; na zdjęciu nic się nie pali)
- Wybór: „To szef nas wkręca.” → `paper = boss` → Zbyszek / Magda: „Szef faksu nie umie obsłużyć.” · „Nikt z nas tego nie zrobił.” → `paper = nobody` → Tomek / Ewa: „To kto?”

*Okno*
- **Deski pojawiają się, a zasłony w holu się zaciągają, gdy wszyscy stoją przy gazecie**, poza wzrokiem gracza i kamer (K1 na chwilę śnieży).
- Tomek / Ewa: „Wychodzę. Oknem.” i rusza. Reszta za tą osobą. Zadanie: „Idź z ekipą do okna”.
- Magda / Ewa: „Kto zasłonił okno?” – Zbyszek / Tomek / Ewa: „Nikt. Nikogo tu nie było.” Chwila wahania. Pierwsza osoba rozrywa zasłony, jedną po drugiej, kółka zgrzytają po karniszu. Za nimi osmalone deski.
- **Szok ciałem:** ok. 3 s nikt nic nie mówi. Ktoś się cofa, ktoś łapie się za głowę, latarki drżą, słychać oddechy. Potem szeptem: „…Tu nie było desek.” – „Przybite. Od środka.” Dwie osoby szarpią deski rozpaczliwie, bez rytmu. „Ani drgną. Ani drgną!” – „Osmalone. Jak… jak z pożaru.”
- Zasłony zostają odsłonięte do końca gry.
- **Skutek płotu:** `B`: „Przez szparę widać siatkę. Dziura jest zadrutowana.” – „Przecież tamtędy weszliśmy.” · `C`: „Drzwi dostaw!” Ktoś biegnie i wraca: „Łańcuch. Od środka.”
- **Autozapis.**

*Dłoń na drzwiach* (od v0.20.14, we wszystkich trzech wejściach; scena `door_hand`)
- Ktoś z bazy albo z piwnicy (nigdy osoba z rozciętą kostką) idzie do drzwi wejściowych i świeci na nie. Zadanie: „Podejdź do drzwi”. Na wewnętrznej stronie, na wysokości barku, jest krwawy odcisk dłoni dorosłego: cztery palce i kciuk, **mały palec krzywy**. Od dłoni smuga do klamki, na klamce krew, jedna kropla jeszcze spływa.
- Z bliska widok się zbliża: „Na klamce jest krew.” (kto nie podejdzie, usłyszy to po 25 s). Po wejściu A osoba z flagi `hurt`: „Ja mam rozciętą kostkę, nie rękę. To nie moja krew.”
- Nowak: „To czyja to dłoń?” 2 s ciszy. Ktoś trzeci, z nadzieją: „To farba. Nasza, z torby. Tak?” Nikt się nie śmieje i nikt nie odpowiada.
- ✋ *Przyłóż dłoń*: dłoń gracza zatrzymuje się 2 cm przed odciskiem. Jest inna. Kto nie naciśnie, po 8 s gra idzie dalej.
- `pietro`, nieproszony, powoli przykłada swoją. **Pasuje**, także krzywy mały palec. Latarki nieruchomieją, milknie wiatr, 3 s ciszy. Szeptem: „To moja dłoń.” Odwraca ją do światła: czysta. „Nie mam nawet zadrapania.”
- „Odsuń się od tego.” Ok. 4 s ciszy, potem trzask żaru z dołu (rozdz. 9). Nikt niczego nie tłumaczy.
- Odcisk zostaje do końca gry. Po powrocie z kotłowni jest zaschnięty i ciemny. **Spłata:** podest po upadku (`AKT-2.md`).
- **Autozapis.**

## 9. Ogień i wrota (cz. 3) [ustalone]
1. W ciszy słychać trzask żaru, gdzieś z dołu.
2. Schodzą do piwnicy. Dźwięk się urywa. Piec w kotłowni jest zimny.
3. Głos z bazy: „Drzwi od sali balowej są otwarte.” Pierwszy raz widać to na kamerze.

**[propozycja]** (z promptu v0.13 cz. 3)

*Ogień*
- Ledwo słyszalny trzask żaru, z dołu. Tomek / Ewa: „Słyszycie? Coś się pali.” – Ewa / Magda / Zbyszek: „Z dołu. Z piwnicy.”
- Podział: {BAZA}: „Wracam do kamer. Ale nie w pojedynkę.” – {PIWNICA}: „Idę z tobą. Na dół drugi raz nie zejdę.” – {PIĘTRO} idzie z graczem i świeci obok niego. **W holu nie zostaje nikt.**
- Im niżej, tym głośniej. Drzwi kotłowni są zamknięte (przy pierwszym zejściu stały otworem: ciemno, cicho, zwykły zimny piec; zamknęły się, gdy gracz wyszedł z piwnicy), spod nich bije słabe, drgające pomarańczowe światło.
- Mokrych śladów już nie ma. Dłonie na ścianie są, {PIĘTRO} świeci na nie pierwszy raz: gdy gracz nic wcześniej nie powiedział (`told_prints = false`), „…Mówiłeś, że nic tu nie ma.”, a gdy mówił o śladach, tylko milknie.
- ✋ „Otwórz”. **W tej samej chwili światło i dźwięk znikają.** Ciemno. Na drzwiczkach pieca szron, w popiele nadpalona papierowa korona z balu. Nikt jej nie komentuje. {PIĘTRO}: „Zimny jak lód.” Zadanie: „Wróć do reszty”. **Autozapis.**

*Wrota*
- Gdy gracz dochodzi do pokoju za recepcją i nie patrzy na wrota, otwierają się. {BAZA}: „Drzwi od sali balowej są otwarte.” Pauza. „Nikt ich nie otwierał.” **Od razu zadanie: „Idź do sali balowej”**, strzałka pokazuje wrota, {PIĘTRO} i {PIWNICA} idą z graczem.
- {PIĘTRO}: „Sala ma z tyłu wyjście ewakuacyjne.” {PIWNICA}: „Nie idziesz tam bez nas.” {BAZA}: „Zostaję przy kamerach. Ktoś musi was widzieć.” **Autozapis.**
- **Dodatek dla tego, kto sam usiądzie do monitora** (bez zadania, nikt nie przypomina): {BAZA}: „Cofnij nagranie. Sam zobacz.” Na taśmie wrota otwierają się same, powoli, nikogo nie ma. **Nie ma już też gazety.** {PIWNICA}: „Gazety też już nie ma.”

## 10. Na później (nie robić, tylko nie zamknąć sobie drogi)
- **Znaki, których nikt nie malował [ustalone]:** po sali balowej, na piętrze dzieci, świeża farba. „Ile tego namalowałeś?” – „Jeden.” Gdy `fake_signs = false`, znaki i tak się pojawiają. Gdy `true`, jest ich dużo więcej, nawet na suficie.
- **Bunkier [ustalone]:** ten sam znak, ale stary, z lat 80.
- **Szafa w finale [ustalone]:** dużo śladów, wszystkie do szafy. Gracz sam albo z ostatnią osobą. Puka, brzmi pusto. Coś odpukuje z drugiej strony.
- Dziecko Ewy, głosy. (Śpiew ze wszystkich krótkofalówek, ktoś przebiega, ślady ognia przy wrotach, wygląd krótkofalówki i monitora: zrobione w v0.20. Twarze i modele: v0.19.)
