# Prolog: biuro TV.pl (sceny P1–P3)

Stan: 23.12.2026. Źródło: opis Szymona. **Zastępuje sceny P1, P2 i P3 w `SCENY.md`** oraz stary powód wyjazdu („zdementować plotki”).
Oznaczenia: **[ustalone]** · **[propozycja]** · **[robocze]** = tekst zastępczy. Wszystkie dialogi są [robocze]: Szymon napisze ostateczne później, z wulgaryzmami dla realizmu. Muszą dać się podmienić w `pl.js` bez zmian w kodzie.

## Zasady [ustalone]

- Piątek 14.01.2000, **ok. 18:10–18:50, za oknem jest już noc** (zmiana Szymona, 26.12.2026, v0.20.2; wcześniej ok. 16:00 i zmierzch). Zwykły, zmęczony dzień. **Nikt nie wspomina o niczym nadprzyrodzonym.** Radio mówi o zwykłej tragedii i śledztwie.
- Bohater: **Nowak** (robocze nazwisko), kierownik działu. Żona, córka, brak czasu. Widzimy jego dłoń i biurko, nigdy twarzy.
- **Szef bez twarzy:** cień w mlecznej szybie drzwi, fragment marynarki, dłoń z **sygnetem**. [propozycja] Sygnet wraca w bunkrze okultystów.
- Głosy powstaną na końcu. Na razie napisy z imieniem.
- Twarze w teczkach i modele ludzi powstaną w osobnym etapie. Na razie: rozmazane zdjęcie i proste sylwetki.
- Całość ok. 5 minut. Gracz siedzi, rozgląda się i dotyka rzeczy na biurku.

## Miejsce [ustalone]

Brudna, stara klitka z PRL-u:
- lamperia w kolorze starej musztardy, wyżej szare zacieki, świetlówka, która brzęczy i czasem mruga;
- drzwi z mleczną szybą, za nimi korytarz;
- okno: **noc od pierwszej sekundy**, ta sama okolica co na ulicy: ciemne niebo, pomarańczowe latarnie, padający śnieg widoczny w ich świetle, bloki z kilkoma ciepłymi oknami, zaspy, ani jednego auta;
- światło: lampka, monitor, żar papierosa i słaba, mrugająca świetlówka;
- biurko: gruby beżowy monitor CRT, klawiatura, stosy papierów i teczek, pełna popielniczka, papieros w dłoni, kubek z zaschniętą kawą, telefon z kablem, radio, lampka;
- na monitorze kartka pismem dziecka: **„Tato, pamiętasz o piątku?”**.

Mało rzeczy, ale każda dopracowana. To pierwsze wrażenie z gry.

---

## P1 · Bomba

1. **Czerń.** Trzask zapalniczki, płomień, wydech. Obraz się rozjaśnia.
2. **Chwila spokoju (ok. 20–30 s).** Gracz może: strzepnąć popiół, przejrzeć papiery, spojrzeć na kartkę. Radio cicho gra.
3. **Wchodzi szef.** Kroki, kaszel, cień na szybie. Drzwi otwierają się bez pukania.

> **SZEF:** Widziałeś słupki? Bo ja widziałem. Przegrywamy z powtórką serialu.
> **SZEF:** Potrzebuję bomby. Czegoś, o czym w poniedziałek będzie gadał cały kraj.

**Wybór 1:**
- „Dam ci coś na poniedziałek.” → `boss = loyal`
- „Ludzie robią, co mogą.” → `boss = cold`
- (zaciągnij się i milcz) → `boss = silent`

> **SZEF:** Chcę to dzisiaj. *(po każdej z trzech odpowiedzi, v0.20.1)*
> **NOWAK:** Nie dzisiaj. Żona już się do mnie nie odzywa. Miałem odebrać małą od teściowej. Godzinę temu.
> **SZEF:** Każdy ma jakąś małą.

4. **Cisza.** Słychać tylko świetlówkę. I radio.

> **RADIO:** …dwa tygodnie po tragedii w Hotelu X. W noc sylwestrową, podczas balu karnawałowego, w pożarze sali balowej zginęły dzieci ze szkolnej wycieczki. Policja nadal prowadzi śledztwo. Przyczyna pożaru nie jest…

Dłoń szefa z sygnetem pogłaśnia radio. Papieros w dłoni gracza wypala się sam.

> **SZEF:** No i masz. Zbieraj ekipę. I zabierasz się za to.
> **SZEF:** Policja milczy, nikt nie ma zdjęć ze środka. Wchodzicie, rozstawiacie kamery.
> **SZEF:** Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie. Szmery, cienie, znaki na ścianach. Do rana ma być bomba.

[ustalone, 23.12.2026, `AKT-1.md` rozdz. 0] Szef sam nie wierzy w duchy i niczym nie zdradza, że ma z hotelem związek. Radio nadal mówi tylko o zwykłej tragedii.

**Wybór 2:**
- „Tam zginęły dzieci.” → **SZEF:** „Właśnie dlatego.” → `asked_children = true`
- „Jeszcze dziś?” → szef już wychodzi

5. Drzwi trzaskają. Zza ściany:

> **SZEF:** DZISIAJ!

6. Kartka odkleja się od monitora i spada na klawiaturę.

## P2 · Telefon od żony

Dzwoni telefon na biurku. Gracz odbiera albo pozwala mu dzwonić (ok. 8 dzwonków, potem cisza).

- **Odbierasz** → `wife_call = answered`
  > **ŻONA:** Siedzi w kurtce przy drzwiach. Od godziny.
  > **NOWAK:** Muszę zostać. Tylko dziś.
  > **ŻONA:** *(odkłada słuchawkę)*
- **Nie odbierasz** → `wife_call = ignored`

[ustalone] Ten wybór wraca w hotelu, gdy w nocy zadzwoni telefon na recepcji (osobny, późniejszy etap; teraz tylko flaga).

## P3 · „Zbieraj ekipę”

**Obraz:** Monitor mruga i pokazuje listę **PRACOWNICY / DYŻUR PIĄTEK** z pięcioma nazwiskami. Od v0.17.1 pod nagłówkiem stoi „ZADZWOŃ DO TRZECH” zamiast „DYŻUR PIĄTEK” [propozycja], żeby było wiadomo, co zrobić. Drugi i trzeci numer wybiera się krócej.

**Przebieg [ustalone]:** otwierasz teczkę → czytasz → dzwonisz do tej osoby z telefonu na biurku → krótka scenka z wyborem. Trzeba zebrać **trzy** osoby. Do każdej można zajrzeć bez dzwonienia. Zgody nie da się cofnąć.

### Ewa, montażystka
- **Teczka:** samotna matka. 11 spóźnień, przy każdym ten sam powód: „dziecko”. **Dopisek ołówkiem: „nie bierz jej tam”.** Nie wiadomo, kto to napisał, i nikt o tym nie mówi.
- **Rozmowa:** „Dzisiaj? Nie mam go z kim zostawić…”
  - „Weź go ze sobą.” → „…Dobra. Ale jak będzie marudził, to twoja wina.” → jedzie, `ewa_child = your_idea` (wraca w pokoju dzieci: „A ty kazałeś mi go tu zabrać.” [propozycja])
  - „Znajdź kogoś, masz godzinę.” → „Nie mam nikogo. Wezmę go.” → jedzie, `ewa_child = her_idea`

### Magda, asystentka
- **Teczka:** rok przerwy w życiorysie. Dopisek: „druga szansa, ostatnia”.
- **Rozmowa:** „Spalony hotel w nocy? I tak nie miałam planów.”
  - „Dasz radę?” → „Pytasz o hotel czy o mnie?” → jedzie, `trust_magda = doubt` (wraca po upadku, gdy spadnie Magda: „A pytałeś, czy dam radę.” [propozycja])
  - „Potrzebuję cię.” → *(cisza)* „Dawno nikt mi tego nie mówił.” → jedzie, `trust_magda = trust`

### Tomek, technik
- **Teczka:** trzy prośby o zaliczkę. Powód: leczenie matki. Wszystkie odrzucone.
- **Rozmowa:** *(długa cisza)* „…A mogę odmówić?”
  - „Możesz.” → „Dziękuję.” → **nie jedzie**, `tomek = let_go`
  - „Szef pyta o etaty, Tomek.” → „…Rozumiem. Będę.” → jedzie, `tomek = forced` [ustalone: będzie to pamiętał w hotelu]

### Zbyszek, operator
- **Teczka:** 31 lat pracy, rok do emerytury. Nagana za alkohol.
- **Rozmowa:** „Hotel X? Byłem tam. Na otwarciu.” *(cisza)*
  - „I jak było?” → „Złoto. Dużo złota. Dobra, będę.” → jedzie, `asked_zbyszek = true`
  - „Jesteś trzeźwy?” → „Jest piątek, szefie. Będę.” → jedzie, `asked_zbyszek = false` (wraca przy pełnej piersiówce: „Pytałem go, czy jest trzeźwy.” [propozycja])

### Paweł, dźwiękowiec
- **Teczka:** najlepsze oceny w dziale.
- **Rozmowa:** *(kaszel)* „Szefie, mam czterdzieści stopni. Dziś nie dam rady.” → **nie jedzie**, teczka szarzeje. [propozycja] W nocy w hotelu słychać w radiu jego głos (późniejszy etap).

**Bez ślepej uliczki:** nie jedzie Paweł i najwyżej Tomek, więc zawsze zostają trzy osoby.

### Koniec
Trzy nazwiska na ekranie. Dłoń gasi papierosa. Na podłodze leży kartka „Tato, pamiętasz o piątku?”: można ją podnieść (`note = taken`) albo zostawić (`note = left`). Gaśnie światło. **Czarny ekran:** kroki na klatce, drzwi samochodu, silnik (10–15 s). Potem ulica (osobny etap); do tego czasu gra przechodzi od razu do wejścia do hotelu.

---

**Ręce i monitor w grze (v0.20.2) [ustalone]:**
- **Zapalanie:** papieros w ustach, lewa dłoń podnosi starą zapalniczkę, dwie iskry, płomień z jej końcówki, zaciągnięcie. Prawa dłoń zabiera papierosa. Żaden przycisk nie pojawia się w trakcie ani przez chwilę po.
- **Gaszenie:** trzy dociśnięcia, iskra, palce się prostują i cofają. Zgięty pet zostaje w popielniczce i kilka sekund dymi.
- **Telefon (każda rozmowa):** papieros na brzeg popielniczki, lewa dłoń trzyma słuchawkę przy uchu, palec prawej kręci tarczą, prawa bierze papierosa z powrotem, słuchawka wraca na widełki. Gdy żona się rozłącza, Nowak chwilę patrzy na słuchawkę.
- **Monitor:** głowa pochyla się do tego samego monitora. Program kadr: ramki, zegar, pasek klawiszy, teczka linia po linii. Zielony wiersz „√ JEDZIE”, wyszarzony i przekreślony, kto nie jedzie.

**W grze (v0.11 cz. 2):** kartka leży na klawiaturze, bo tam spada w P1; podniesienie albo zostawienie to wybór z dwóch odpowiedzi [propozycja]. Daty i drobne wpisy w teczkach (np. „14.09 dziecko”) są [robocze], w `pl.js`.

## Role w hotelu [propozycja], w grze od v0.11 cz. 2

Hotel używa ról {BAZA}, {PIWNICA}, {PIĘTRO}. **Od v0.13 kto idzie do piwnicy, wybiera gracz** (flaga `cellar`) [ustalone]; dwie pozostałe osoby dzielą się bazą i piętrem [propozycja: Ewa, potem Zbyszek, potem Magda zostają w bazie]. Do wyboru (i na starych kasetach) domyślnie: Ewa = BAZA, Magda = PIWNICA, Tomek = PIĘTRO, a Zbyszek przejmuje rolę osoby, której nie ma.
Kwestie osobiste (np. Tomek o matce) mówi tylko ta osoba. Gdy jej nie ma, kwestia przepada, a scena idzie dalej.
Tę samą kwestię w tej samej roli Zbyszek mówi po swojemu (w `pl.js` dwa teksty obok siebie: `{ tomek: '…', zbyszek: '…' }`) [propozycja].
Dziecko Ewy w hotelu to osobny, późniejszy etap.

## Dalej

- Ostateczne dialogi Szymona, potem głosy.
- Twarze w teczkach, modele ludzi, okienko z twarzą przy rozmowie.
- Ulica, płot, telefon na recepcji, głos Pawła w radiu.
