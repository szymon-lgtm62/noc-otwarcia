# Etap v0.10 „Lalki”

Gałąź `etap-v0.10`. Cz. 1: wygląd (rozdz. 1–6). Cz. 2: zachowanie poza wzrokiem (rozdz. 7). Obie gotowe 23.12.2026.
Pierwszeństwo: `SCENARIUSZ-ROBOCZY.md` rozdz. 3 i 4c, potem `STRACH.md`, potem reszta.

## 1. Co biorę ze skilli

Wszystkie siedem było dostępnych.

| Skill | Biorę | Nie biorę |
|---|---|---|
| `worldview-game-horror-experience-rhythm` | Najpierw porządek, potem **jedna** sprzeczność: sala wygląda jak zwykły bal, a dopiero z bliska widać, co jest nie tak. Zmieniające się pytanie gracza: „kto to?” → „co one robią?” → „na kogo patrzy ta jedna?”. W jednej chwili jedna rzecz do patrzenia (z progu: chłopiec i balon). Ślad zostaje po zmianie (plama sadzy tam, gdzie lalka stała). | Pościgi, koszty, zegary: lalki stoją [ustalone]. |
| `threejs-geometry` | Własne `BufferGeometry` (miękka „rura” z pierścieni zamiast kul i walców), scalanie w jedną geometrię. | `BatchedMesh`: zależy od rozszerzenia, którego nie każdy telefon ma. |
| `threejs-materials` | `Phong` z mapą połysku: błyszczą tylko guziki i folia, płótno jest matowe. | `Standard` i `Physical`: za drogie na telefon. |
| `threejs-textures` | Jeden atlas 512 px z canvasa, `sRGB`, `NearestFilter`, bez mipmap. | Osobna tekstura na lalkę. |
| `threejs-lighting` | Tani cień pod stopami (ciemna plama) zamiast map cieni. Bez nowych świateł. | Cienie czasu rzeczywistego. |
| `threejs-performance` | Mało wywołań rysowania; najpierw mierzyć; kula widoczności ustawiona z góry; nic nowego w pamięci co klatkę. | LOD: przy 300 liniach obrazu nic nie daje. |
| `build-mobile-threejs-games` | Zrzuty 844 × 390, próg 30 klatek/s, limit 100 wywołań. | Sterowanie: bez zmian. |

## 2. Skąd ma się brać lęk

1. **To dziecko, tylko zatrzymane.** Pozy z prawdziwego balu: kółko, taniec, chowany, zgłaszanie się do odpowiedzi. Każdy zna te gesty, a tu nikt ich nie kończy.
2. **Każda grupa ma jedno puste miejsce:** luka w kółku, taniec bez partnera, puste krzesło, wyciągnięta ręka. Gracz sam dopowiada, dla kogo.
3. **Twarz nie odpowiada.** Prawie puste płótno, guziki, szew zamiast ust. Bez uśmiechu, nosa i rumieńców.
4. **Oczy przed resztą.** Guziki łapią latarkę z daleka, zanim widać sylwetkę.
5. **Strój ktoś kiedyś zrobił z miłością.** Folia, bibuła, tektura, koszula taty. Potem przeszedł pożar.
6. **Trzy patrzą na drzwi, reszta jest zajęta sobą.** Gdyby patrzyły wszystkie, byłoby to przedstawienie dla gracza.

**Zakazane:** uśmiech, wielkie oczy, okrągła głowa jak piłka, różowe policzki, żywe kolory, ręce w T, symetria, krew, rany, spalone ciało.

## 3. Budowa

- **Wzrost** 1,12–1,32 m. Głowa ok. 29 cm (niecała ¼ wzrostu; większa robiła z lalki zabawkę), podłużna jak worek związany przy szyi, zawsze przekrzywiona. Ręce sięgają prawie do kolan. Stawy przewiązane, więc kończyny są w nich cieńsze.
- **Płótno:** brudne, z szwem przez środek twarzy, zaciekami sadzy pod guzikami i plamami.
- **Oczy:** guziki z czterema dziurkami i nitką. Bywa jeden inny, większy, zwisający na nitce albo sam krzyżyk po urwanym.
- **Sadza** gęstnieje ku ziemi, dolny brzeg każdego stroju jest postrzępiony i czarny.
- **Plama sadzy** pod każdą lalką: stawia ją na podłodze i odcina od szachownicy w holu.

## 4. 20 lalek

„Miejsce” = kolumna, wiersz mapy parteru. Pogrubione patrzą na wejście.

| # | Strój | Kolory | Znak rozpoznawczy | Uszkodzenie | Poza | Miejsce |
|---|---|---|---|---|---|---|
| 1 | **Rycerz** (chłopiec z balonem) | siwa folia, sprany błękit | hełm z folii z noskiem, miecz z tektury, czerwony balon | lewy guzik zwisa na nitce, miecz zwęglony i zgięty | trzyma sznurek przed piersią, ciężar na jednej nodze, głowa na bok | scena, 31,5 |
| 2 | **Strażak** | brudna ochra, wyblakła czerwień | kask z grzebieniem, zmatowiałe pasy z taśmy, **puste wiaderko** | osmalone rondo i grzebień kasku, nadpalony dół płaszcza | w pół kroku do wrót, ręka wyciągnięta, jakby szukała klamki. Był najbliżej drzwi | przy wrotach, 29,15 |
| 3 | Czarownica | czerń, szary len | złamany stożek kapelusza, suknia z worka na śmieci | rondo wypalone z boku | kółko, wychylona; głowa odwrócona do luki | kółko, 35,13 |
| 4 | Kowboj | spłowiała krata, brąz | zgnieciony kapelusz, chustka | dwa różne guziki, spalone rondo | kółko, zapiera się piętami | kółko, 35,12 |
| 5 | Biedronka | ceglasta czerwień, czerń | tekturowy pancerz w kropki na plecach | pół pancerza zwęglone, jeden czułek | kółko, tyłem do osi, kolana do środka | kółko, 36,11 |
| 6 | Krasnoludek | zgniła zieleń, rdzawy filc | opadła czapka, broda z waty zsunięta pod szyję | broda osmalona | kółko, głowa przechylona, czapka na oczach | kółko, 37,12 |
| 7 | Wróżka | popielaty fiolet | wysoki stożek z krepiny, strzęp firanki na pół twarzy | stożek nadpalony | kółko, ręka trzyma powietrze w luce | kółko, 37,13 |
| 8 | Astronauta | matowe srebro | kaptur z folii, skrzynka z tektury na piersi, rura od pralki | rura wyrwana | przed sceną, na palcach, sięga po balon | 30,6 |
| 9 | Aniołek | szare prześcieradło | tekturowe skrzydła, zgięty drut po aureoli | jedno skrzydło spalone do połowy | **twarzą do ściany, ręce na oczach, liczy** (chowany) | wschodnia ściana, 40,9 |
| 10 | Kotek | grafit | uszy z filcu, wąsy z kredki | jedno ucho wypalone | **schowany**: kuca za końcem stołu, obejmuje kolana | 25,8 |
| 11 | Księżniczka | zgaszony róż z zasłony | krzywa korona z folii, warkocze z włóczki | jeden warkocz spalony | tańczy walca, a partnera nie ma | 28,11 |
| 12 | Lekarz | poszarzała biel | **lusterko na czole**, fartuch taty z podwiniętymi rękawami | rozdarty rękaw | nachylony do sąsiedniego krzesła | stół wsch., 27,9 |
| 13 | Pielęgniarka | biel, zbrązowiały krzyż | czepek | zacieki, różne guziki | ręce na kolanach, głowa zwieszona | stół zach., 24,9 |
| 14 | Pirat | granatowe paski | chustka, opaska na oku | nadpalona chustka | **położył głowę na stole, jakby usnął** | stół zach., 24,11 |
| 15 | Diabełek | ciemna czerwień | rogi z tektury | jeden róg złamany | głowa odchylona, patrzy w sufit | stół zach., 24,14 |
| 16 | Pszczółka | brudna żółć, czerń | sweter w pasy, druciane czułki | skrzydła stopione do drutu | dłonie po obu stronach talerza, patrzy na puste krzesło | stół zach., 24,12 |
| 17 | **Policjant** | granat | czapka z odznaką z folii, biały pas | oderwany daszek | siedzi bokiem, patrzy przez ramię na wrota | stół wsch., 27,16 |
| 18 | Kominiarz | czerń | filcowy cylinder, zwój drutu | cylinder wgnieciony | dłonie płasko na stole, jakby czekał, aż ktoś pozwoli wstać | stół wsch., 27,14 |
| 19 | Kucharz | żółtawa biel | wysoka czapka z papieru, zapadnięta | czapka spalona z boku | dłonie na stole, patrzy w bok, na sąsiada | stół zach., 24,16 |
| 20 | Zamaskowany jeździec | czerń, wino | płaski kapelusz, maska z guzikami na wierzchu, peleryna | peleryna w strzępach | odwrócony do pustego krzesła obok | stół wsch., 27,11 |

- **Puste krzesło** (27,12) zostaje puste. Dwie lalki na nie patrzą. Na talerzach leżą zwęglone resztki.
- **Luka w kółku** jest od strony wejścia (36,14). Można w nią wejść.
- **Do holu wychodzi strażak** (scena 20): ta sama wyciągnięta ręka, teraz w stronę gracza. W sali zostaje po nim plama sadzy.
- **Chłopiec = rycerz** [propozycja była: rycerz albo strażak]. Folia błyszczy z progu i nie konkuruje z czerwienią balonu, a strażak jest mocniejszy przy drzwiach, których nie dało się otworzyć.
- Litery lalek na mapie parteru są przestawione pod te pozy; oś wrota–scena jest pusta.

## 5. Technika

| Plik | Co robi |
|---|---|
| `src/content/dolls.js` | 20 lalek jako dane: miejsce, poza, twarz |
| `src/dollmaker.js` | bryły: ciało, głowa, ubrania, 20 strojów |
| `src/dollskins.js` | atlas 512 px (kolor i połysk): 20 twarzy i materiały |
| `src/dolls.js` | ustawia lalki, światło, głowy, balon, lalkę w holu |
| `src/eyes.js` | jedno sprawdzenie: czy widzi to gracz albo włączona kamera |
| `src/haunt.js` | kiedy i co się zmienia, gdy nikt nie patrzy (rozdz. 7) |

- **Wszystkie lalki w sali to jedna siatka ze „szkieletem”** (`SkinnedMesh`): każda lalka ma dwie kości, ciało i głowę. Każdą głowę da się więc obrócić osobno, a nadal jest to jedno wywołanie rysowania.
- Osobno: chłopiec (bez mgły, widać go z 14 m), balon (osobny obiekt), plamy sadzy, lalka w holu.
- Z bliska jasność płótna jest ściśnięta, żeby latarka nie zamieniała twarzy w białą plamę.

## 6. Rundy oceny

Za każdym razem 35 ponumerowanych zrzutów 844 × 390 (20 lalek z 2 m, sala z progu, widok zza chłopca, hol z 10 m i 3 m, K1–K4, noktowizja) ogląda ktoś, kto nie zna projektu. Pytanie: „Co czujesz? Co tu jest śmieszne, słodkie albo plastikowe?”.

### Runda 1

| Co usłyszeliśmy | Co zmienione |
|---|---|
| Lalki na monitorze nieczytelne, cień mocniejszy od postaci („dziura w podłodze”) | mniejsza i miększa plama, jaśniejsze płótno, na nagraniu lalka o 30% większa |
| Talerze jak „jajko sadzone z wiśnią”, z daleka jak mięso | przydymione talerze ze zwęgloną resztką, część pusta |
| Strażak słodki, „figurka z klocków” | brunatny kask z osmalonym rondem, zmatowiałe pasy, ręka sięga do patrzącego |
| Krasnal ogrodowy bez twarzy | twarz odsłonięta, czapka ciemna i opadła do tyłu, broda krótka i spalona |
| Komiczne czapki kucharza i kowboja | niska zapadnięta czapka, zgnieciony kapelusz |
| Ręka kominiarza zrośnięta z kapeluszem | dłonie na stole, niższy cylinder |
| Pirat „jak kiełbasa” | leży na skrzyżowanych rękach |
| Balon plastikowy, sznurek tęczowy | nierówna, przydymiona czerwień, ciemniejszy i grubszy sznurek |
| Nadpalenia jak cętki lamparta | drobna firanka ciemniejąca ku dołowi |
| Łyse „jajka” pod kapturami | każdy kaptur i włosy zachodzą na czoło |
| Kąciki ust w górę na 4 twarzach | końce ust zawsze lekko w dół |
| Czerwony krzyż jak rana, czerwone znaki na skrzynce | krzyż brunatny i mniejszy, skrzynka bez czerwieni |

### Runda 2

Najmocniejsze według oceny: korytarz na K3, sala z progu, krąg z pustym środkiem, twarz wróżki, kucharz.

| Co usłyszeliśmy | Co zmienione |
|---|---|
| Duża głowa, krótkie ciało i „kluski” zamiast rąk są słodkie | głowa o 12% mniejsza, kończyny dłuższe i chudsze, wąskie dłonie z osobnym kciukiem |
| Czapki śmieszne (grzybki, wiadra, bita śmietana) | niższe, oklapłe, nadpalone z jednej strony; stożek wróżki bez czubka; czepek z gładkiego filcu |
| Pozy „machanie, marsz, ręce na bokach” | rycerz i strażak stoją bez kroku, ręce opuszczone, astronauta zasłania usta |
| Stroje za czyste, mało śladów pożaru | przypalone dziury z brązowym brzegiem na wszystkich materiałach |
| K1 pstrokata, postać w niej ginie | kamera kolorowa ma wyblakłe kolory (`fade` w `T.monitor`), jaśniejsze płótno lalki |
| Skrzydło jak kartka papieru | osobne pióra z tektury, drugie skrzydło spalone |
| Złota krawędź sceny kradnie wzrok, plamy na ścianach jak duszki | przyciemnione |
| Strażak dalej jak figurka | podnosi głowę i patrzy na gracza, kask odsunięty z oczu |

### Runda 3

Ocena: niepokój 7/10. Bez uśmiechów, krwi i ran. Najmocniejsze: luka w kręgu, sala z progu, pielęgniarka, korytarz na K3.

| Co usłyszeliśmy | Co zmienione |
|---|---|
| Pozy jak taniec i „cześć” (księżniczka, kucharz, krąg) | jedna ręka opuszczona, dłonie kręgu wyraźnie sięgają do sąsiadów |
| Kapelusze zjeżdżają na oczy (jeździec, kominiarz, wiedźma, kowboj, kucharz) | ronda poziome i wyżej, oczy zawsze odsłonięte |
| Kot słodki | urwane ucho, wąsy tylko z jednej strony, ręka oparta o podłogę |
| Biedronka jak w pieluszce, pszczoła i pirat za czyste | dłuższa postrzępiona tunika, kolory brudniejsze |
| Drut kominiarza jak kabel od słuchawek | niżej, na piersi |
| Balon za czysty z bliska | ciemniejszy, o jedną piątą mniej widoczny w mroku |
| K1: lalki trzeba szukać. K4 i noktowizja prześwietlone | lalka w holu stoi na środku dywanu (32,4; 32,5), na jednolitym tle, twarzą do kamery; płótno o trzecią część ciemniejsze niż w rundzie 2 |

Plansza wszystkich lalek: `docs/raport-zrzuty/9-lalki-20.jpg`.

## 7. Zachowanie (cz. 2)

**Zasada nadrzędna [ustalone, Szymon 23.12.2026; `DO-DECYZJI.md` nr 11B]: lalka nigdy nie rusza się na oczach gracza ani włączonej kamery. Widać tylko skutek.** Bez pościgów i ataków.

### Co bierzemy ze skilli
- `worldview-game-observation-gated-stalker`: tylko sprawdzanie wzroku. Kilka punktów na lalce zamiast jednego, kąt z zapasem, ściany i piętra, najpierw sprawdzenie, potem zmiana (w tym samym kroku gry), test na powtarzalnych krokach. Bez zbliżania się, ataku i przegranej.
- `worldview-game-horror-experience-rhythm`: zmiany mają stawiać pytanie („czy ona już tak patrzyła?”), a nie głośniej straszyć. Jedna rzecz naraz, długie przerwy.
- `threejs-performance`: lalka do zmiany jest wybierana raz, a potem sprawdzana tylko ona; powrót głowy sprawdzany jest dopiero, gdy przychodzi jego czas; żadnych nowych materiałów.

### Jedno pytanie: „czy ktoś to widzi?” (`src/eyes.js`)
- **Gracz:** obraz ze ścianami, drzwiami i piętrami, poszerzony o 9° z każdej strony. Do tego wszystko, co jest nad i pod obrazem, więc patrzenie w sufit nie pomaga lalkom. Wszystko bliżej niż 1,2 m liczy się jako widziane.
- **Kamera:** tylko działająca (nie zgasła, nie śnieży).
- Meble, kurtyny i poręcze niczego nie zasłaniają, czyli w razie wątpliwości „widzi”.
- **Lalka zmienia się dopiero po 1 s poza wzrokiem.** Spojrzenie w tym czasie zaczyna liczenie od nowa.
- **Gdy przeszkadza tylko kamera** (K1 patrzy na hol, K2 przez otwarte wrota na chłopca i kilka lalek), jej obraz na 2,5 s zamienia się w szum i zmiana dzieje się w szumie [propozycja]. Inaczej przy włączonych kamerach nic by się nie wydarzyło.

### Zdarzenia

| Co | Kiedy | Co widać |
|---|---|---|
| **Głowa** | pierwszy raz po 40–80 s w sali, potem co 70–140 s; lalka 2–9 m od gracza | jedna lalka patrzy na gracza. Po 25–60 s, też niewidziana, wraca do swojej pozy. Nigdy dwie naraz. Anioł (twarz do ściany) i pirat (śpi na stole) nie biorą udziału. |
| **Balon** | gracz był za plecami chłopca, a potem przez 1 s na niego nie patrzył | balon wisi nad głową, sznurek lekko się kołysze. Zostaje tak na zawsze. |
| **Lalka w holu** | flaga `gates_look: 'doll'` (scena 20) | w sali brakuje strażaka, stoi na dywanie w holu. Na K1 szum, potem lalka; klip `hall_doll` jest na taśmie. Czeka, aż nikt z ekipy nie stoi obok ani nie idzie przez parter. |
| **Deska** | pierwszy raz po 60–120 s w sali, potem co 180–320 s | skrzyp 2,5–4,5 m za plecami, urywa się przy odwróceniu |
| **Cisza sali** | zawsze w sali | wiatr przycięty do 15%, budynek nie trzeszczy, szmer kryształów żyrandola. Bez muzyki. |

- Liczby: `T.dolls` i `T.audio` w `src/tuning.js`. Przyciski w panelu debug: „Lalka: głowa / balon / do holu / deska”. Trzy pierwsze czekają, aż przestaniesz patrzeć.
- Zapis pamięta obróconą głowę, puszczony balon, lalkę w holu i czas do następnych zdarzeń.
- **Uproszczenie:** na cofniętej taśmie K2 sala wygląda tak jak teraz (bez klipu nie pamięta, że chłopiec trzymał balon). Z tej odległości i w szumie prawie tego nie widać.
- **Do pamiętania przy scenie 20:** klip powstaje tylko wtedy, gdy K1 działa w chwili zmiany. **Przy scenach 13–14:** uchylone wrota do połowy kąta liczą się jak ściana, więc nic nie zmieniać w sali, gdy się otwierają.

### Jak to sprawdzamy
`npm run check`, zestawy „dolls” i „dolls, ten minutes”: 10 minut gry z losowym chodzeniem i rozglądaniem, z włączonymi kamerami. Każda zmiana jest porównywana z prawdziwym obrazem gracza i kamer z ostatniej sekundy, liczonym inaczej niż w grze.
