# Decyzje (dziennik)

Każda decyzja podjęta w trybie autonomicznym: data, co, dlaczego, jak cofnąć. Najnowsze na górze.

## 31.12.2026 (v0.20.14.1: PROMPT 1, nikt nie stoi w przejściu)
- **Numer v0.20.14.1 zamiast v0.20.12.** *Dlaczego:* na stronie jest już v0.20.14, a v0.20.15 czeka na kotłownię. Gałąź `etap-v0.20.12` zostaje nietknięta.
- **Osoba idąca z graczem staje w pokoju z jednym wyjściem z boku drzwi,** a gdy tam nie ma miejsca, na zewnątrz z boku. Kto jest na drodze gracza, robi krok w bok, zanim ten go dotknie; w wąskim przejściu cofa się do miejsca, gdzie jest szerzej. Liczby: `T.crew.give`.
- **Kotłownia zamyka się po papierosie, gdy gracz jest już na parterze.** Cofnięcie: warunek `boiler_due` w `fear.js`.
- **Kwestia „Sala ma z tyłu wyjście ewakuacyjne.” pada teraz przy wyjściu do sali, a nie po nagraniu.** *Dlaczego:* nagranie jest nieobowiązkowe, a bez tego zdania nie wiadomo, po co tam iść. Słowa bez zmian.
- **Usunięta kwestia „Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne.”** (`ballroom_alone`). *Dlaczego:* ekipa idzie z graczem od razu, więc nikt już nie wchodzi sam.
- **„Sprawdź 4 kamery” kończy się, gdy działa czwarta kamera,** potem jest „Obserwuj kamery” aż do trzasku. *Dlaczego:* licznik pokazywał 4/4, a zadanie dalej wisiało.
- **Zadania przy oknie, drzwiach i piecu znikają po dojściu, bez dźwięku „odhaczenia”.** *Dlaczego:* cel był już spełniony, a tam ma być cisza.
- **Stara kaseta z zadaniem „Cofnij nagranie z kamery K2”** dostaje zadanie „Idź do sali balowej”.

## 28.12.2026 (v0.20.14: Dłoń na drzwiach)
- **Osobna scena `door_hand` zamiast końcówki sceny przy oknie.** *Dlaczego:* kaseta zapisana przy drzwiach zaczyna od drzwi, a nie od desek. Cofnięcie: przenieś kroki z powrotem do `boarded_window`.
- **Lewa dłoń, nie prawa.** *Dlaczego:* w prawej każdy trzyma latarkę. Dzięki temu światło zostaje na odcisku.
- **Odcisk jest rysowany z tych samych stawów, co przykładana dłoń,** a jego wielkość zależy od osoby (Ewa i Magda mniejsza, Tomek i Zbyszek większa od dłoni gracza). *Dlaczego:* musi pasować u każdego. Strojenie: `SIZE` i `CROOK` w `print.js`.
- **Na drzwi świeci ktoś z bazy albo piwnicy, nigdy osoba z rozciętą kostką ani `pietro`.** *Dlaczego:* `pietro` ma podejść nieproszony.
- **Krew prawie czarna, z małymi mokrymi błyskami.** *Dlaczego:* drzwi są bordowe i jaśniejsza krew znikała w świetle latarki.
- **Kto odejdzie od drzwi, temu gra nie ucieka:** scena czeka na niego, zadanie zostaje.
- **Odcisk na podeście jest obok namalowanego znaku, nie pod nim,** od niego smuga idzie do podłogi. Cofnięcie: `WALL` w `fallmaker.js`.
- **Od „Odsuń się od tego” do trzasku żaru ok. 4 s** (było 13 s po oknie). Strojenie: `delay` przy `embers`.
- **Starsza kaseta, w której już słychać żar, nie dostaje tej sceny.** Odcisk i tak jest na drzwiach.

## 28.12.2026 (v0.20.13: Ślady, papieros, melodia)
- **PROMPT 1 przerwany, PROMPT 2 zrobiony pierwszy,** bo o to prosiła nowsza wiadomość Szymona. Zaczęta część 1 leży na gałęzi `etap-v0.20.12` (nieprzetestowana) i nie ma jej w tej wersji.
- **Ślady trwają ok. 12 s zamiast 8–10 s** (w granicy 30%). *Dlaczego:* przy krótszym czasie pierwsze trzy zlewały się w jedno. Pierwsze kroki są krótsze, potem coraz dłuższe. Cofnięcie i strojenie: `T.cellar.found`.
- **Pod dmuchnięciem w świeczkę (326561) został dawny oddech (465250).** *Dlaczego:* samo nagranie świeczki trwa 0,3 s i nie słychać w nim człowieka. Cofnięcie: `out` w `cellarsound.js`.
- **Głowa odwraca się w lewo jeszcze przed iskrą,** żeby czysta ściana i rysy były w tym samym kadrze.
- **Szafa uchylona o 3 cm to tylko wygląd,** nie zapis gry. Stare kasety też ją tak zobaczą. Cofnięcie: `T.cellar.ajar`.
- **Echo melodii słabnie z odległością wolniej niż sama melodia.** Końcówka jest głównie echem sali. Strojenie: `T.cellar.song`.

## 28.12.2026 (v0.20.11: Piwnica, wrota i ściany)
- **Rysy zamiast dłoni zostają na ścianie na stałe**; ekipa w drodze do kotłowni dalej je zauważa („…Mówiłeś, że nic tu nie ma.”). Cofnięcie: `paintMarks` w `cellarmaker.js`.
- **Melodia oddala się także temu, kto nie podejdzie do wrót** (6 s po wyjściu z holu albo po 75 s). Cofnięcie: `T.cellar.song`.
- **Zniszczenia ścian rozkłada gra według zasad**, zawsze tak samo (stałe ziarno), a nie losowo przy każdym uruchomieniu. Przy znakach, rysach i kamerach ściana jest czysta. Cofnięcie i strojenie: `T.stains`.
- **Trzy miejsca przypominające człowieka:** galeria piętra 1 (twarz w rozdarciu), korytarz piętra 1 i piwnica (sylwetka w zacieku). Cofnięcie: `T.stains.odd`.

## 28.12.2026 (v0.20.10: Recepcja i kamery)
- **Kolejność kamer K1, K4, K2, K3.** K3 jest ostatnia, bo na niej dzieje się huk, a po niej gracz ma zobaczyć zgasłą K4. Cofnięcie: kolejność kroków w `cams_online`.
- **Osoba z torbą rusza do lady sama**, nie czeka na resztę; gdy po 16 s jeszcze nie doszła, gra stawia ją przy ladzie. Cofnięcie: `T.hall.hurry`.
- **Po huku kwestie „Kurwa! Co to było?!” mówi osoba z K3**, bo to ona stała przy drzwiach. Cofnięcie: `first_unease` w `content/scenes.js`.
- **Uchylone drzwi pokoju 101 przy późniejszych scenach** są prawie zamknięte (0,12), żeby skrzydło nie zagradzało korytarza. Gracz może je popchnąć. Cofnięcie: `room101` w `cable`.

## 28.12.2026 (v0.20.9: Dźwięki, brama i drzwi)
- **Nagrania z Freesound, także nie-CC0** (zgoda Szymona, lista w `KOLEJKA-2.md`). Trzy z licencją NC trzeba wymienić, jeśli gra ma zarabiać. *Jak cofnąć:* usuń plik z `public/assets/sfx`, wróci dźwięk z kodu.
- **Wejście do hotelu nie czeka na ekipę ani torbę.** Kto jeszcze jest przy płocie, wchodzi po kolei za graczem. Kto nie zdąży w 6 s, jest już w holu.
- **Litera T na szyldzie zapala się w trakcie rozmowy przy bramie,** a nie w ciszy przed nią. *Dlaczego:* nic ma nie wstrzymywać wyboru.
- **Kulenie kończy się przy podziale zadań,** rozdarta nogawka zostaje na całą noc.
- **Złote klamki drzwi głównych od zewnątrz są mniejsze,** żeby mieściły się w dłoni.

## 28.12.2026 (v0.20.8: Napisy z kamery)
- **Jasna kreska po lewej znaczy „można stuknąć”.** Zadanie, napisy dialogów i podpowiedź jej nie mają. Małe kwadraty (radio, pauza, ◀◀ ▶▶) mają samą ikonę.
- **Kafelek jest ciemniejszy niż we wzorze tam, gdzie jest tekst** (od 80% do 67% czerni), a do 27% schodzi dopiero za ostatnią literą. *Dlaczego:* na śniegu i gazecie jasny tekst na 27% czerni był nieczytelny.
- **Napisy dialogów dostały ciemne tło pod każdą linią.** *Dlaczego:* to samo, czytelność na jasnym.
- **Rozszczepienie kolorów mają tylko większe napisy** (wybory, menu). Drobne mają zwykły cień.
- **Teksty w `pl.js` zostały ze zwykłymi znakami** (✋ 📻 ▶). Gra kładzie na nie własne ikony (`src/icons.js`), więc na każdym telefonie wyglądają tak samo.
- **Przy monitorze odpowiedzi stoją jedna pod drugą,** a nie obok siebie. *Dlaczego:* w trzech wąskich kolumnach łamały się na 4 linie. Litery mają tam najwyżej 23 px, także przy dużych napisach.
- **Odpowiedzi mogą sięgać trochę bliżej środka ekranu** (test układu: od 45% szerokości, dawniej 55%), bo litery są większe. Na małym telefonie litery odpowiedzi i napisów mają wtedy najwyżej 22 px.
- **Podpisy na obrazie kamer (K1 HOL, data) bez zmian,** bo należą do obrazu z kamery.
- **Pierwszy wiersz menu jest podświetlony od razu** jak w magnetowidzie. „WŁÓŻ KASETĘ” mruga 5 razy i zostaje.
- *Cofnięcie całości:* tag `v0.20.7`.

## 27.12.2026 (v0.20.7: Piwnica, gazeta, okno)
- **Od naprawy kabla do końca ruchu widoku gracz stoi przy kablu** (ok. 17 s, może się lekko rozglądać). *Dlaczego:* tylko tak na pewno zobaczy pierwszy ślad z bliska. *Strojenie:* `T.cellar.found`.
- **Kaseta sprzed tej wersji** z naprawionym kablem działa po staremu: ślady pokazują się przy wyjściu z magazynu.
- **Papieros i zapalniczka to te same dłonie, co w biurze** (`src/smoke.js` bierze je z `office.js`). Zapalanie trwa 10 s zamiast 8. *Strojenie:* `T.cellar.smoke`, oddech i serce: `T.cellar.panic`.
- **Zasłony przy tym oknie to dwie ruchome tkaniny,** stan trzyma flaga `curtains` (`shut` / `open`). Stara kaseta z deskami, ale bez tej flagi, ma zasłony odsłonięte.
- **Rozrywa je osoba, która chciała wyjść oknem.** Przy szoku ona się cofa, druga łapie się za głowę, trzecia zasłania usta. *Strojenie:* `T.fear.shock`.
- **Do krwi trzeba podejść na 2 m.** Kto nie podejdzie, po 25 s i tak usłyszy „Na klamce jest krew.” *Dlaczego:* gra nie może utknąć. *Strojenie:* `T.fear.blood`.
- **Dłoń jest na skrzydle drzwi, a smuga schodzi z niej na klamkę.** *Dlaczego:* sama klamka z 4 metrów ma na telefonie kilka pikseli.
- **Pionowa deska między szybami.** *Dlaczego:* w szparze świecił czerwony pas tapety i wyglądał jak ogień.
- **Łańcuch na drzwiach dostaw narysowany od nowa** (uchwyty, dwa rzędy, kłódka): stary wisiał do góry nogami.
- **„Mokre ślady małych butów” w `AKT-1.md` zmienione na bose stopy,** tak jak jest w grze i w kolejce.
- *Cofnięcie całości:* tag `v0.20.6`.

## 27.12.2026 (v0.20.6: Kamery i strzałka)
- **Usunięte 34 s spokoju przed awarią K4.** *Dlaczego:* Szymon: „nie wiem, do czego to zmierza”. Napięcie robi teraz uchylona szafa. *Cofnięcie:* sceny `first_unease` i `k4_snow` w `src/content/scenes.js`, tag `v0.20.5`.
- **Małe kroki w holu słychać po awarii K4,** w drodze do piwnicy, a nie w tamtej ciszy, której już nie ma. *Strojenie:* `T.omens.wait`.
- **Kto nie odpowiada na K3,** po 9 s słyszy „Halo? …Dobra, nieważne.” i scena idzie dalej.
- **Akumulator można podłączyć dopiero, gdy ktoś wniesie torbę.** Kto dobiegnie wcześniej, chwilę czeka. *Dlaczego:* inaczej gra mogła utknąć.
- **„Zostań jeszcze chwilę”:** osoba stoi już poza kadrem K3. *Dlaczego:* inaczej byłaby na obrazie dłużej niż 20 s. „Wystarczy. Idę na galerię.” mówi 8 s po rozmowie o kablu.
- **Taśma cofa się aż do drzwi na K3,** choć K4 włączyła się później.
- **Strzałka na schodach** pokazuje się dopiero, gdy patrzysz w złą stronę. Napis „w górę” / „w dół” jest wtedy, gdy po drodze są schody. *Strojenie:* `T.guide` (`hold` = o ile stopni druga strona musi być bliższa).
- **Stary test „strzałka celuje prosto w cel” zmieniony** na „celuje w widoczne miejsce drogi”, bo tak ma teraz działać.

## 27.12.2026 (v0.20.5: Plan i wejście)
- **Torbę niesie Zbyszek, a bez niego Magda.** Tak samo jak magnetofon w holu. *Cofnięcie:* `bagOwner` w `src/bag.js`.
- **Plan zajął na ulicy miejsce rozmowy o szefie.** Kto idzie bez przystanku, tamtej rozmowy już nie usłyszy. *Dlaczego:* przed człowiekiem w oknie mieści się tylko jedna z nich, a cisza przy oknie zostaje. *Cofnięcie:* metry w `road` w `src/content/scenes.js`.
- **Kto biegnie, słyszy plan na końcu ulicy,** jeszcze przed bramą.
- **Po trzecim uderzeniu uchyla się jedno skrzydło drzwi** i przez chwilę widać noc. *Dlaczego:* przy dwóch nie było widać szpary, a gracz ma uwierzyć, że puściły. *Strojenie:* `T.hall.crack`.
- **Spray jest w kieszeni także po podziale zadań,** nigdy w torbie.
- **Test krótkofalówek** robi Magda, a bez niej Tomek. Bez reakcji gracza scena sama idzie dalej po ok. 30 s.
- **Podział zadań zaczyna się zaraz po teście,** nawet gdy gracz stoi dalej od ekipy. *Dlaczego:* inaczej scena czekałaby bez powodu.
- **Dopisane po uwagach czytelnika, który nie zna gry:** magnetofon w torbie i „Będziemy się rozdzielać” przy krótkofalówkach. Kwestii z listy Szymona nie ruszałem, choć część uznał za sztywne (STATUS, „Do decyzji Szymona”).

## 27.12.2026 (v0.20.4-momenty: Momenty i notatki)
- **Po skoku gra przechodzi na osobną taśmę testową.** *Dlaczego:* zwykłe zapisy co 30 s działają dalej, a kaseta gracza zostaje taka, jaka była. Wraca się przyciskiem „Wróć do kasety” albo „KONTYNUUJ” w menu. Skoki z zielonego panelu robią to samo.
- **Jest 45 momentów**, a dawna lista w panelu miała 49 pozycji. Pominięte są te, które leżą kilkanaście sekund od innych (np. „krok przed wyjściem z sali”). Panel nadal ma wszystkie.
- **Nazwy momentów są w `src/content/moments.js`, nie w `pl.js`.** *Dlaczego:* numer, nazwa i miejsce skoku w jednej linii. Gracz ich nie widzi.
- **Powrót w środek sceny:** gra odtwarza scenę po cichu od jej początku do zapisanego kroku. *Dlaczego:* tylko tak przedmioty, dłonie i światła są takie jak wtedy. W trakcie przechodzenia przez płot może to trwać do 1 s.
- **Zapis z innej wersji gry** wczytuje się jak zwykła kaseta, czyli od początku sceny. Gdy się nie da, gra skacze do momentu o tym numerze.
- **Pełna pamięć przeglądarki:** najpierw znika taśma testowa, potem najstarsze dokładne miejsca. Tekst notatek zostaje.
- **Wejście „Przez płot” i dwa pozostałe to osobne momenty (9, 10, 11).** „Poprzedni moment” idzie przez to, które wybrałeś.
- *Cofnięcie całości:* wyłącz „Tryb testera”; w kodzie to `src/tester.js` i jedna linia w `game.js`.

## 27.12.2026 (v0.20.4: Trzy wejścia)
- **Kolejność przy bramie (A):** gracz wchodzi zaraz po rannej osobie, reszta za nim. Zbyszka podsadza druga osoba. *Dlaczego:* tak gracz widzi świeżą krew obok swojej dłoni, a po odwróceniu się widzi, jak reszta zeskakuje.
- **Siatka (B):** gracz cofa się o krok, gdy siatka się odgina. Kto ciął, trzyma ją dla innych i wchodzi ostatni.
- **Kłódka (C):** druciki są cofnięte 1,3 s przed jej puszczeniem. Otwierający wchodzi pierwszy. Nikt nie komentuje dlaczego.
- **Na terenie hotelu gracz idzie o 17% szybciej** (1,4 zamiast 1,2 m/s, zwykły krok). *Dlaczego:* droga od siatki do drzwi ma ok. 55 m i trwała 45 s, a miała najwyżej 40 s. Teraz 38,5 s bez ściemnienia i bez przenoszenia. *Cofnięcie:* `T.street.fence.pace: 1`.
- **Drzwi hotelu czekają na całą ekipę.** Kto jest jeszcze za płotem, czeka na swoją kolej na miejscu.
- **Przy bocznej ścianie stoją kontener, skrzynki i deski**, bo z bliska była pusta.
- **Niższe osoby chwytają pręty niżej.** *Dlaczego:* Magda i Ewa sięgały za wysoko i dłoń wisiała obok pręta.
- **Zapis w trakcie przejścia** wraca do bramy i zaczyna wybrane wejście od początku.
- *Cofnięcie całości:* tag `v0.20.3`.

## 27.12.2026 (v0.20.3: Droga do hotelu)
- **Świecący neon zniknął** (uwaga Szymona, zmienia wcześniejsze ustalenie). Szyld jest martwy, zardzewiały i zaśnieżony. Litera T zapala się raz. *Cofnięcie:* całość w tagu `v0.20.2`; samą literę wyłącza `T.street.sign.wait: 0`.
- **Hotel z daleka jest czarny dzięki jaśniejszemu niebu za nim**, a nie dzięki jaśniejszej fasadzie. Tynk wychodzi od 102. do 117. metra. *Cofnięcie:* `T.street.night`, `T.street.sky`, `T.street.reveal`.
- **Litera czeka na wzrok gracza 6 s.** Jedna osoba z ekipy bez słowa podnosi głowę w stronę dźwięku. *Dlaczego:* szyld jest wysoko, a bez tego gracz nie wiedziałby, gdzie spojrzeć. Nikt nic nie mówi.
- **„Raz w całej grze” znaczy raz na kasetę.** Nowa taśma to nowa gra, więc litera zapali się znowu. Kto wczyta kasetę z chwili samego bzyczenia, usłyszy je jeszcze raz, bo litery jeszcze nie widział.
- **Zapalniczka zmienia właściciela w powietrzu między dłońmi**, a osoba podchodzi na niecały metr. Całość trwa 7–8 s zamiast 5–6 s. *Dlaczego:* szybsze podejście wyglądało na nerwowe. *Cofnięcie:* `T.street.lighter`.
- **Światło płomienia pożycza lampę zniczy**, które są wtedy 100 m dalej, za zakrętem. *Dlaczego:* dodatkowe światło spowalnia telefon.
- **Papieros leci w śnieg na 44. metrze**, przed oknem z postacią. Kto poda zapalniczkę później, zobaczy to na 54. albo 97. metrze. Niedopałek zostaje.
- **Kaseta zapisana podczas podawania** zaczyna scenę od pytania o ogień, jak każda inna rozmowa.
- **Przy bramie nikt nie biegnie, nawet gdy biegnie gracz.** Ekipa idzie wtedy najwyżej szybkim krokiem (1,6 m/s). Osoba, która może wejść na płot, staje najbliżej bramy, żeby potem nie musiała do niej biec.
- **Gdy gracz zawraca:** do 5 m ekipa stoi i czeka, dalej idzie za nim krokiem. Wcześniej zostawała na miejscu na zawsze.
- **Wspinaczka na płot zaczyna się ok. 1 s później**, bo ta osoba podchodzi teraz krokiem. Poza tym trzy wejścia są bez zmian.
- **Okno w holu** ma blade światło nocy (`T.hall.window.night`). Reszta światła w holu bez zmian.

## 26.12.2026 (v0.20.2: Biuro nocą)
- **Noc od pierwszej sekundy, bez zmierzchu** (uwaga Szymona, zmienia wcześniejsze ustalenie). Godziny w biurze 18:10–18:50, ulica dalej o 20:45. *Dlaczego:* biuro i ulica mają być jednym miastem jednego wieczoru. *Cofnięcie:* `T.office.clock`; widok z okna rysuje `outside()` w `officemaker.js`.
- **Dłonie to teraz dwie siatki z kośćmi w palcach**, a nie jedna sztywna bryła. *Dlaczego:* tylko tak ta sama dłoń może trzymać papierosa, zapalniczkę, słuchawkę i kręcić tarczą bez podmiany na oczach.
- **Papieros przy zapalaniu jest w ustach.** Prawa dłoń go tam wkłada i odchodzi, lewa podaje ogień. *Dlaczego:* dwie dłonie naraz przed oczami zasłaniały i ogień, i siebie.
- **Słuchawkę trzyma lewa dłoń, tarczą kręci prawa.** Papieros leży wtedy na brzegu popielniczki. Po wybraniu numeru prawa dłoń bierze go z powrotem.
- **Płomień i odbicie światła na dłoni przy uchu pożyczają lampę z korytarza**, która świeci tylko przy otwartych drzwiach. *Dlaczego:* każde dodatkowe światło spowalnia telefon.
- **Monitor z bliska to prawdziwy monitor z biurka** plus ostra strona położona dokładnie na jego szybie. *Dlaczego:* sam obraz 3D z niskiej rozdzielczości byłby nieczytelny. Kineskop z kamer (v0.20) to efekt na obrazie wideo i na tekst się nie nadawał; przejęty jest jego wygląd: linie, pas, wypukłe rogi.
- **Pola do stukania mają co najmniej 44 px** (było 48). *Dlaczego:* tak chciał Szymon, a dzięki temu widać obudowę także na małym telefonie.
- **Paweł dostał własną twarz na zdjęciu.** Reszta zdjęć powstaje z tych samych twarzy, które chodzą po ulicy, a on w grze nie występuje.
- **Nowe napisy:** tylko „KADRY” na stemplu. Treść teczek bez zmian.
- **Czego nie ma:** wyłącznika efektów monitora. Migotanie i pas gasną same, gdy telefon ma włączone „ogranicz ruch”.

## 26.12.2026 (v0.20.1: Nowak mówi)
- **Wybrana odpowiedź jest mówiona na głos** (uwaga Szymona, `PLAYTEST.md`): 0,3 s po stuknięciu Nowak mówi zdanie, potem 0,5 s ciszy, dopiero wtedy ktoś reaguje. Zrobione raz, w silniku scen, więc każda nowa scena ma to od razu. Czynności mają w danych `silent: true`.
- **Odpowiedź trwa krócej niż inne kwestie** (najkrócej ok. 1 s, zwykłe kwestie co najmniej 2,5 s). *Dlaczego:* gracz przed chwilą przeczytał ją na przycisku, a dłuższa psułaby tempo.
- **Nowak ma cichy głos zastępczy** przy wszystkich swoich kwestiach. Wcześniej mówił samym napisem. *Dlaczego:* bez dźwięku nie czuć, że to on mówi.
- **Kanał:** Nowak odpowiada tak, jak go zapytano. Pytanie z krótkofalówki: odpowiedź przez krótkofalówkę.
- **Zapis w połowie odpowiedzi:** wybór jest na kasecie od razu. Po wczytaniu scena zaczyna się od początku, jak zawsze, ale gra nie pyta drugi raz: Nowak sam mówi to samo zdanie.
- **Bieg do rannego:** Nowak kończy zdanie, nawet gdy gracz jest już na schodach. Dopiero potem słychać kwestię, która się urywa.
- **Podział zadań:** Nowak mówi samo imię („Magda.”). To osobne teksty w `DIALOGI.md`.
- **Pięć małych zmian w tekstach** tam, gdzie wypowiedziany wybór zgrzytał (lista: `STATUS.md`). Pozostałe uwagi czytelnika czekają na Szymona, bo sam przepisuje dialogi. `{seer}` w tekście to osoba, która widziała dziecko.
- **Cztery stare kwestie Nowaka idą teraz przez krótkofalówkę** („Wyłącz to.”, „Magnetofon.”, „Byłem odwrócony.”, „Latarka. I but.”). *Dlaczego:* padają w środku rozmowy przez radio, a obok nich wybrana odpowiedź już szła tą drogą.
- **Odejście od pytania na strychu** zapisuje teraz odpowiedź, którą przewidywały dane („Idę po niego/nią”). Wcześniej przez kolejność w kodzie nie zapisywało się nic. Dziś nic z tego nie korzysta; przyda się w zakończeniu.
- **Podwójne stuknięcie:** drugie stuknięcie w ciągu 0,3 s jest pomijane, żeby nie trafiło w przycisk, który pojawi się w tym samym miejscu.
- *Cofnięcie:* czasy `T.scenes.answer`, głośność Nowaka `T.audio.mine` (0 = sam napis) w `src/tuning.js`. Całość: tag `v0.20`.

## 26.12.2026 (v0.20: zaległe życzenia)
- **Śpiew zaczyna się 3 m od drzwi strychu**, po śladach na schodach. Nikt go nie komentuje. *Dlaczego:* słowa zepsułyby ciszę, która po nim następuje.
- **Pierwszy bieg to same kroki** w spokojnych 34 s przed monitorem, 13 s po ich początku. Na kamerze K1 nikogo nie widać, choć kroki słychać w holu.
- **Drugi bieg to cień**, który po kolei zasłania cztery okna piętro wyżej, gdy gracz idzie galerią do okna z drabiną. *Dlaczego nie cień na ścianie:* na tapecie był na telefonie niewidoczny. Kto idzie z drugiej strony, widzi go na zachodniej ścianie. Pojawia się tylko, gdy gracz patrzy w tę stronę.
- **Odciski dłoni** są tylko po wewnętrznej stronie skrzydeł, więc widać je dopiero po otwarciu wrót.
- **Krótkofalówka to zdjęcie modelu 3D**, robione raz przy starcie. *Dlaczego:* wygląda dokładnie, a nie kosztuje ani jednego wywołania rysowania.
- **Kroki tylko w tamtej ciszy:** gdy gracz ją przegapi (jest gdzie indziej), pierwszego biegu tej nocy nie będzie. Na starych kasetach zapisanych później też nie. *Dlaczego:* później ta sama rzecz trafiałaby w oddech po szczycie.
- *Cofnięcie (`src/tuning.js`):* biegi `T.omens.run: 0`, śpiew `T.omens.song: 0`, wrota `T.gates.fire: 0`, krótkofalówka `T.walkie.model: 0`, kineskop `T.monitor.tube: 0`. Całość: tag `v0.19`.

## 26.12.2026 (v0.19: ludzie)
- **Postacie dalej powstają w kodzie, ale dokładniej:** ok. 12 000 trójkątów na osobę (wcześniej 2 400). *Dlaczego:* w kadrze są najwyżej cztery osoby, a liczba wywołań rysowania się nie zmieniła. Gra na laptopie dalej ma 60 kl./s, hotel powstaje w tle o ok. 0,7 s dłużej.
- **Strach idzie za wydarzeniami, nie za zegarem** (`T.crew.fear`): deski w oknie 0,25 → otwarte wrota 0,4 → sala 0,65 → płacz 0,75 → pierwsze zniknięcie 0,9 → upadek 1. Rośnie powoli, w kilka sekund.
- **Okienko z twarzą** jest w lewym górnym rogu, a przy monitorze pod zadaniem. Krzyk pojawia się tylko przy kwestii z wykrzyknikiem i dużym strachu. Szum widać 1,6 s po zniknięciu osoby i zawsze, gdy wzywasz kogoś, a nie ma już komu odpowiedzieć.
- **Latarka z metra** wypalała twarz na białą plamę, więc mocne światło na ludziach jest przygaszone (`T.crew.glare`, 0 = jak dawniej).
- **Model z pliku** zastępuje całą postać razem z ruchem. Nie skuli się i nie oprze barkiem o drzwi: to potrafi tylko postać z kodu.
- **Modele tylko z planu płatnego** Meshy albo Tripo: darmowe nie spełniają zasady „własne albo CC0” (szczegóły: `MODELE.md`).
- *Cofnięcie:* okienko `faces: 0` w `src/save.js` (domyślnie wyłączone), strach `fear: []` w `src/tuning.js`, całość: tag `v0.18.1`.

## 26.12.2026 (v0.18.1: dialogi w jednym pliku)
- **Źródłem tekstów zostaje `src/content/pl.js`**, a `docs/DIALOGI.md` to jego czytelna kopia. Każda linia kończy się znacznikiem, na przykład `[office_boss.bars]`. *Dlaczego:* po znaczniku komputer bez zgadywania wie, gdzie wstawić tekst.
- **Wczytanie jest „wszystko albo nic”**: jeden błąd w pliku i gra zostaje bez zmian. Po udanym wczytaniu plik sam się odświeża.
- **`npm run dialogi` nie nadpisze Twoich zmian**, których gra jeszcze nie ma. Żeby je porzucić: `npm run dialogi -- --od-nowa`.
- **Granice długości:** kwestia 120 znaków, wybór 40, napis przy ✋ 24. Sprawdzone na telefonie 844×390 z największymi napisami. Najdłuższa dzisiejsza kwestia ma 113 znaków.
- **Poza plikiem są** zadania i podpowiedzi, teczki pracowników, gazeta i menu: to nie dialogi. Dalej są w `src/content/pl.js`.
- **Opisy scen** („Co się dzieje”) są w `scripts/dialogi-opisy.js`. Nowa scena bez opisu zatrzyma `npm run dialogi`.
- *Cofnięcie:* usunąć `scripts/dialogi*.js` i dwie linie w `package.json`; gra z nich nie korzysta.

## 26.12.2026 (v0.18: szybki start)
Laptop na zasilaczu, emulacja telefonu 844×390, mediana z kilku uruchomień. „×4” = procesor sztucznie zwolniony cztery razy (mniej więcej słabszy telefon). Pomiar: `node scripts/start-time.js 1 4`.

| Co | przed (v0.17.1) | po (v0.18) | przed ×4 | po ×4 |
|---|---|---|---|---|
| menu na ekranie | 2,3–3,0 s (pierwszy raz 6,8 s) | **0,1–0,3 s** | 19–24 s | **0,3–0,7 s** |
| biuro po „GRAJ” | 0,5–0,6 s | **0,1–0,3 s** | 3,9–4,5 s | **0,3–0,8 s** |
| hotel gotowy w tle | (przed menu) | po ok. 4–10 s | (przed menu) | po ok. 14–25 s |
| najdłuższe przycięcie w biurze | brak | 0,03 s, a gdy ktoś stuka od razu: 0,13 s | brak | 0,15–0,37 s |

Co trwało najdłużej przed zmianą (jeden start, 6,8 s): karta graficzna 3,4 s, pierwsze narysowanie wszystkiego 1,0 s, ściany i światło 0,8 s, dźwięk 0,3 s, lalki 0,3 s, bunkier, pokoje dzieci, gazeta i postacie razem 0,5 s.

- **Biuro powstaje, gdy gracz jest w menu, a hotel zaraz po nim.** Ulica dopiero wtedy, gdy gracz siedzi w biurze i hotel jest gotowy: wcześniej tylko zajmowałaby pamięć. *Ile pracy na klatkę:* `T.start` w `src/tuning.js`.
- **Pasek liczy prawdziwe kroki budowania**, a nie czas. Pilnuje tego test: gdy hotel urośnie, trzeba poprawić liczby kroków w `T.start.jobs`.
- **Plik gry jest podzielony na dwa**: menu (97 kB) i resztę (1,1 MB). Dalszy podział nic nie dawał, bo prawie wszystko jest potrzebne w hotelu.
- **Tryb debug (`?debug`) buduje hotel od razu**, jak dawniej, żeby skoki z panelu działały natychmiast.
- **Każdy przedmiot jest raz narysowany poza ekranem**, zanim gracz go zobaczy. Dzięki temu pierwsze spojrzenie do sali balowej dalej nie przycina. Kolejne części budowania wpisuje się jako `yield` w plikach `*maker.js`.
- *Cofnięcie całości:* tag `v0.17.1`.

## 24.12.2026 (v0.17.1: szlif całości)
- **Trzy wybory z biura wracają po jednym zdaniu** [propozycja]. Po „Weź go ze sobą” Ewa mówi w pokoju dzieci: „A ty kazałeś mi go tu zabrać.” Po „Dasz radę?” Magda mówi po upadku: „A pytałeś, czy dam radę.” Po „Jesteś trzeźwy?” Nowak przy pełnej piersiówce: „Pytałem go, czy jest trzeźwy.” *Cofnięcie:* `your_idea`, `doubted`, `sober` w `src/content/scenes.js`.
- **Drugi i trzeci telefon z biura wybiera się krócej** (jeden numer, jeden sygnał). *Dlaczego:* trzy razy to samo czekanie nudziło. *Cofnięcie:* `dial_again` w `src/content/scenes.js`.
- **Na liście pracowników jest „ZADZWOŃ DO TRZECH”.** *Dlaczego:* „EKIPA 0/3” nie mówiło, co zrobić.
- **Dzwonek recepcji, który dzwonił sam, jest usunięty z kodu.** *Dlaczego:* od v0.13 nie miał już kiedy zadzwonić, a przez błąd mógł się odezwać tuż po balonie.
- **Na końcu toru dźwięku jest ogranicznik.** *Dlaczego:* szafa i trzaski drzwi przekraczały zakres głośnika i charczały. Dokładniejszy pomiar pokazał też, że twarz na K4 była głośniejsza od szafy, wbrew ustaleniu; jest ściszona. *Cofnięcie:* blok „the last thing before the loudspeaker” w `src/audio.js`, liczby w `T.audio` w `src/tuning.js`.
- **W sali balowej jest druga, słabsza smuga księżyca, nad kręgiem lalek.** *Dlaczego:* na telefonie nie było widać dzieci, o których mówi ekipa. *Cofnięcie:* wpis „the ring of dancers” w `src/light.js`.
- **Gra sama staje, gdy iPhone przerwie dźwięk** (połączenie, alarm, Siri).

## 24.12.2026 (v0.17: szafa i bunkier, sceny 29–30)
Szczegóły: `AKT-2.md`. Wszystko poniżej to [propozycja], chyba że napisano inaczej.
- **Tył szafy uchyla się na oczach gracza**, od ostatniego stuknięcia z drugiej strony. *Dlaczego:* wypycha go stuknięcie, a nie lalka, i gracz sam to wywołał. *Cofnięcie:* `answer` w `src/bunker.js`.
- **Tunel ma metr szerokości i 2,1 m wysokości** (na mapie była szerokość dwóch metrów). *Cofnięcie:* `src/levels/cellar.txt` i `docs/hotel-projekt-C/mapy/piwnica.txt`.
- **Otwiera się tylko prawa połowa tyłu szafy**, lewa zostaje. Wieszaki wiszą dalej.
- **Jedna świeca się pali.** Prowadzi wzrok do stołu i mówi, że ktoś tu był przed chwilą. Gaśnie razem z krokiem za plecami.
- **Twarz na zdjęciu zasłania odbity flesz.** *Dlaczego:* wygląda na przypadek, a nie na potwora. Sygnet: ten sam kształt i kolor co w biurze (złote kółko, ciemny romb).
- **Na zdjęciu nie ma roku**, bo w żadnym dokumencie nie jest ustalony.
- **„Dwadzieścia. Tyle co lalek.”** *Dlaczego:* osoba, która nie zna projektu, nie wiedziała, o jaką liczbę chodzi.
- **Cios** najwcześniej 20 s po odłożeniu zdjęcia, najpóźniej po 45 s w bunkrze, tylko w bunkrze. Kto nie tknie zdjęcia, ale obejdzie pokój, też go dostanie. *Zmiana czasów:* `T.bunker` w `src/tuning.js`.
- **Kto po napisie zostaje w hotelu, budzi się w bunkrze.** Światło wraca przez 3 s, droga z powrotem jest otwarta, nic więcej się nie dzieje.
- **Zakończenia nie są w grze** (prośba Szymona). Trzy propozycje i lista flag: `STATUS.md`.

## 24.12.2026 (v0.16: klatka, sceny 24–28)
Szczegóły i dialogi: `AKT-2.md`. Wszystko poniżej to [propozycja], chyba że napisano inaczej.
- **Gra nie obraca kamery przy upadku** (prośba Szymona). Kto uparcie patrzy, temu po 18 s gaśnie na sekundę latarka. *Zmiana czasu:* `T.fall` w `src/tuning.js`.
- **Ranny znika, zanim podest wejdzie w pole widzenia**, w którąkolwiek stronę gracz patrzy. Jego słowa słychać jeszcze ok. 1,5 s, żeby zdanie zawsze się urwało.
- **Nagrania są przybliżone** (jak cyfrowe zbliżenie). *Dlaczego:* bez tego na telefonie widać tylko plamy. *Cofnięcie:* `zoom` przy klipach `fall_…` w `src/content/cameras.js`.
- **K2 na strychu stoi metr bliżej drzwi**, bo słup zasłaniał barierkę.
- **Taśma sama staje przed zdarzeniem także przy przewijaniu do przodu.** Dawniej tylko do tyłu.
- **Każdą taśmę ogląda się osobno**, następna pojawia się po kwestii. Twarz na K4 wychodzi po 5,6 s pustego obrazu bez przewijania. Wstanie od monitora liczy ten czas od nowa.
- **Drzwi między holem a klatką** dostały dwa skrzydła, otwarte przez całą grę. Zamykają się tylko na nagraniu.
- **Kamera K4 stoi potem na statywie**, a lalka tuż przed nią. *Dlaczego:* za skrzynką lalka wyglądała jak sprzedawca za ladą.
- **Kabel telefonu sięga podłogi** i dopiero tam widać, że jest ucięty. *Dlaczego:* wcześniej koniec było widać przed odebraniem.
- **Gdy gracz jest sam, nie da się już usiąść do monitora.** *Dlaczego:* przycisk odciągał od zadania.
- **Dwie rzeczy obok siebie (telefon, księga gości):** przycisk dotyczy tej, na którą gracz patrzy.

## 24.12.2026 (v0.15: dzieci, sceny 17–23)
Szczegóły i dialogi: `AKT-2.md`. Wszystko poniżej to [propozycja], chyba że napisano inaczej.
- **Napis „Ciąg dalszy nastąpi…” wędruje** na koniec ostatniego gotowego etapu. Jedno miejsce: `PART` w `src/content/scenes.js` i flaga `title` w ostatniej scenie. *Dlaczego:* prośba Szymona. Stare kasety z końca pierwszej połowy grają dalej od „Wróć z ekipą do bazy”.
- **Dlaczego nie inne okno:** w kłótni pada „Na parterze są kraty. Tylko to w holu ich nie miało.” *Dlaczego:* prośba Szymona, wcześniej pytał o to tester. *Cofnięcie:* usuń linię `bars` w scenie `argument`.
- **Okno z drabiną jest zakratowane** (nie: urwana drabina). *Dlaczego:* krata to „ktoś to zrobił”, tak jak deski, zadrutowana siatka i spaw.
- **Dziecko w korytarzu widzi Magda, bez niej Tomek**, a gracz nie widzi nikogo. *Dlaczego:* Magdzie nikt nie wierzy przez nałóg, Tomkowi przez wiarę.
- **Płacze aniołek w pokoju 102, w rogu za drzwiami.** *Dlaczego:* żeby do niego podejść, trzeba stanąć tyłem do całego pokoju.
- **Po „Pomóż jej” za plecami stoi pięć lalek**, zwróconych do gracza. Żadna nie zagradza drzwi, a z sali na ten czas znikają. *Cofnięcie:* lista `UPSTAIRS` w `src/content/dolls.js`.
- **Po co na piętro 2:** spis kluczy w recepcji: klucze do krat są w apartamencie 203. Szafka jest pusta.
- **Wypalone znaki są w sypialni 203** od końca pierwszej połowy. Wzór ten sam co wszędzie, czarny.
- **Winda staje otwarta na piętrze 2**, gdy ekipa jest w apartamencie. Osoba z piwnicy wsiada sama i mówi zwyczajne zdanie z tego, co gracz o niej wie. Zdanie urywa się w połowie, bez krzyku.
- **Rzeczy osobiste w windzie:** szalik Ewy, żeton „Rok bez alkoholu” Magdy, różaniec Tomka, pełna piersiówka Zbyszka. Są trochę większe niż naprawdę, żeby poznać je na telefonie.
- **Kto ucieknie spod kraty na dół, omija znaki i płacz**, a gra idzie dalej. *Dlaczego:* zmuszanie do powrotu wyglądałoby sztucznie, a gracz nie może się zablokować.

## 24.12.2026 (v0.14.1: przejście całości)

**Cały hotel rysuje się raz podczas wczytywania.** Dlaczego: inaczej wolny telefon stawał na ok. 0,3 s przy pierwszym spojrzeniu do sali. Koszt: ok. 0,5 s dłuższe wczytywanie. Jak cofnąć: blok po `warm(scene)` w `src/main.js`.

**W sali balowej oczy przyzwyczajają się do ciemności (3 s).** Dlaczego: na małym ekranie sylwetki lalek ginęły, potwierdziła to osoba, która nie zna projektu. Próg zostaje tak ciemny jak był. Jak zmienić: `ballroom.eyes` i `ballroom.adapt` w `src/tuning.js`.

**„Idziemy razem. Nikt sam.” → „Nie idziesz tam bez nas.”, a osoba przy kamerach dodaje „Ktoś musi was widzieć.”** Dlaczego: zostaje sama, choć wcześniej nie chciała wracać „w pojedynkę”. Jak cofnąć: `ballroom_walk` w `src/content/pl.js`.

## 24.12.2026 (v0.14: sala balowa)

**W sali do końca sceny z balonem nie zmienia się nic poza balonem i jedną głową.** Dlaczego: jedna zmiana w dobrym momencie straszy bardziej niż pięć przypadkowych. Potem lalki wracają do dawnych, rzadkich zmian. Jak cofnąć: warunek `first_half` w `src/haunt.js`.

**Głowę ku wyjściu obraca księżniczka** [propozycja]. Dlaczego: stoi przy drodze powrotnej i wcześniej wyraźnie patrzy w inną stronę, a mały strażak od początku patrzy na wrota. Jak zmienić: `ballroom.turns` w `src/tuning.js`.

**Od progu do balonu nie da się biegać, a krok jest wolniejszy i cichszy.** Dlaczego: bieg między lalkami psuje pierwszy widok. Po balonie bieg wraca. Jak cofnąć: `ballroom.slow` = 1.

**Obie osoby stają za kurtyną, plecami do sali.** Dlaczego: nikt nie może widzieć, jak chłopiec puszcza balon. K2 patrzy na niego przez otwarte wrota, więc w tej chwili śnieży.

**Pierwsza połowa kończy się po wyjściu z sali, a nie o północy.** Dlaczego: finałem jest balon. Znikają stare komunikaty radiowe z v0.5 (klaskanie, kroki pod podłogą, pokój 214, cisza o 23:40, „północ”), bo przeczyły temu, gdzie kto stoi. Zegar staje o 23:50. Jak cofnąć: tag `v0.13.3`.

**Po napisie „Ciąg dalszy nastąpi…” można zostać w hotelu.** Dlaczego: prompt dopuszczał menu albo swobodne chodzenie, a dwa przyciski dają jedno i drugie.

**Przy drzwiach ewakuacyjnych gracz stoi do pisku balonu, może się tylko rozglądać.** Dlaczego: kto odszedł z otwartym wyborem, przegapiał balon. Najwyżej 14 s. Jak cofnąć: `ballroom.hold` = 0.

**Druga osoba idąca za graczem trzyma się 1,4 m dalej niż pierwsza.** Dlaczego: szły w tym samym miejscu. Jak zmienić: `crew.behind` w `src/tuning.js`.

**Stare rozmowy radiowe z v0.5 są usunięte z kodu.** Jak cofnąć: tag `v0.13.3`.

**Flaga `paper` nadal niczego nie zmienia.** Dlaczego: jej skutek należy do Aktu III.

## 23.12.2026 (v0.13 cz. 3: gazeta, okno, ogień, wrota)

**W obiektyw na zdjęciu patrzy mały strażak** [propozycja]. Dlaczego: to jego lalka stoi najbliżej wrót i to ona patrzy na każdego, kto wchodzi do sali. Wszystkie stroje na zdjęciu są takie jak u lalek. Jak zmienić: `KIDS` w `src/fearmaker.js` (`null` = patrzy w obiektyw).

**Tytuł gazety jest rozmazany, a pod zdjęciem stoi „Dzieci bawiły się do samego końca.”** [robocze]. Dlaczego: nikt nie ma wiedzieć, kto to wydrukował, a podpis brzmi niewinnie dopiero przy pierwszym czytaniu. Jak cofnąć: `newspaper.caption` w `src/content/pl.js`.

**Okno zostaje zabite, gdy gracz czyta gazetę.** Dlaczego: stoi wtedy twarzą do wrót, a ekipa jest na swoich miejscach, więc naprawdę nikt nie patrzy. Gdyby jednak patrzył, deski czekają na odwrócenie wzroku. K1 na chwilę śnieży.

**Gazetę można znaleźć także bez monitora.** Dlaczego: kto po śpiewie zawróci do holu, nie może się zablokować.

**Dziurę w siatce (wejście B) widać z okna, w stronę drzwi głównych.** Dlaczego: w `street.js` leży dalej z boku hotelu i z okna nie byłoby jej widać. To małe oszustwo, którego z gry nie da się zauważyć. Jak cofnąć: `HOLE` w `src/hallwindow.js`.

**Z graczem do piwnicy idzie osoba z piętra.** Dlaczego: osoba od piwnicy powiedziała, że drugi raz tam nie zejdzie, a baza musi patrzeć na kamery.

**Drzwi kotłowni zamykają się same, gdy zaczyna śnieżyć K4** (poza wzrokiem gracza). Dlaczego: światło ma bić spod zamkniętych drzwi. Na początku gry stoją otworem.

**Wrota otwierają się dopiero, gdy gracz wraca do bazy i na nie nie patrzy.** Dlaczego: pierwszy raz ma je zobaczyć otwarte na monitorze. Kto uparcie stoi w holu i patrzy, widzi zamknięte. Liczby: `fear` w `src/tuning.js`.

**Korony nikt nie komentuje, ale zadanie prowadzi do pieca.** Dlaczego: w ciemnej kotłowni łatwo ją przeoczyć. Obraz raz, łagodnie, kieruje się na popiół.

**Zapis w wersji 9.** Kasety z otwartymi wrotami mają całą tę część za sobą, pozostałe ją zagrają.

## 23.12.2026 (v0.13 cz. 2: niepokój)

**Spotkanie przy recepcji (`meet_pietro`) usunięte.** Dlaczego: kazało wstać od monitora tylko po to, żeby usłyszeć to samo jeszcze raz, i zabierało spokój przed śnieżeniem K4. Osoba z piętra od razu idzie po mikrofony na galerię. Jak cofnąć: historia gita, commit `b1f0251`.

**Kto rozstawił kamerę w piwnicy, idzie potem do kuchni na parterze.** Dlaczego: „Cały czas byłeś tam sam” ma być prawdą. Jak zmienić: `kitchen` w `SPOTS` (`src/content/scenes.js`).

**Śladów na podłodze i na ścianie nie widać na żadnej kamerze** [propozycja]. Dlaczego: osoba w bazie patrzy na K4 i mówi „Jakie ślady? Nic nie widzę.”, a gracz zostaje z tym sam. Jak cofnąć: `offTape` w `src/cellar.js`.

**Ślady to bose stopy, nie buciki** [propozycja, prompt pozwalał na jedno i drugie]. Dlaczego: palce od razu mówią, że to dziecko, a podeszwa buta z daleka wygląda jak plama.

**Szafę można otworzyć dopiero, gdy gracz zobaczy ślady.** Dlaczego: otwarta wcześniej nie znaczyłaby nic. Flaga `wardrobe: 0.6` = otwarta i pusta, `true` = przejście do tunelu.

**Kto otworzył szafę, nie wyjdzie z magazynu, zanim nie sięgnie po papierosa.** Dlaczego: scena ma zdarzyć się zawsze. Bohater sam przystaje w progu, trwa to najwyżej 10 s.

**Ślady na ścianie zrobione są sadzą i paznokciami i ciągną się od wyjścia w głąb magazynu** [propozycja]. Dlaczego: dzieci zginęły w pożarze, a kierunek mówi, że ktoś je stąd wciągał. Bez krwi.

**Magnetofon zostaje na ladzie, reszta torby jedzie do bazy.** Dlaczego: „Leży na ladzie” ma dać się sprawdzić własnymi oczami.

**Od rozstawienia kamer do końca śpiewu nie dzwoni dzwonek w recepcji i nikt nie zagaduje przez radio.** Dlaczego: nic nie dzieje się w dwóch miejscach naraz.

**Nikt nie wyjdzie z magazynu, zanim nie zobaczy śladów.** Dlaczego: kto po poprawieniu kabla od razu biegnie do schodów, ominąłby najważniejszy moment. Przy samym wyjściu wzrok sam wraca na podłogę. Potem można uciec na górę i wrócić później.

**Kamera K1 wisi niżej (3,95 m zamiast 4,4 m) i ma węższy kadr, a znak ma 2,3 m.** Dlaczego: w siatce 2 × 2 była to czerwona plamka, teraz widać gwiazdę. Lalka, która później stanie w holu, przesunęła się przez to o metr na zachód (x 31,4), żeby była w kadrze cała. Jak zmienić: `k1` w `src/content/cameras.js`, `sign.size` w `src/tuning.js`.

**Wrota otwierają się na K2 dopiero, gdy gracz usiądzie przed monitorem.** Dlaczego: przedtem rusza się na nich klamka od środka i ktoś ma szansę to zobaczyć. Tak będzie do części 3.

**Druga próba zapalniczki to sama iskra: słaba, na ułamek sekundy.** Dlaczego: ścianę ma być widać raz, porządnie, przez ok. 2,4 s.

**W piwnicy widać w ciemności trochę więcej niż gdzie indziej.** Dlaczego: na telefonie magazyn był za ciemny. Jak zmienić: `cellar.eyes` w `src/tuning.js` (0 = tak samo jak w reszcie hotelu).

**Szafa ma dwie okrągłe złote gałki.** Dlaczego: bez nich nie było widać, za co bohater szarpie, a złote gałki to znak tego hotelu.

**Zapis w wersji 8.** **Stare kasety:** kto miał już otwarte wrota, omija nową część; kto zapisał wcześniej, przechodzi ją całą.

## 23.12.2026 (v0.13 cz. 1: wejście i sprzęt)

**Drzwi zatrzaskują się po wejściu do holu, ok. 3 s marszu od startu.** Dlaczego: gracz ma już przed sobą złoto i wrota, a huk słyszy za plecami. Jak zmienić: scena `enter_hall` w `src/content/scenes.js`.

**Rolę w piwnicy wybiera gracz, resztę dzieli gra** [propozycja]: bazę bierze pierwsza wolna osoba z kolejności Ewa, Zbyszek, Magda, Tomek, a ostatnia idzie na piętro. Dlaczego: Tomek na piętrze i Ewa w bazie to układ, pod który pisane są dalsze sceny. Jak zmienić: `BASE_FIRST` w `src/cast.js`.

**W rozmowie twarzą w twarz głos słychać z miejsca osoby do 14 m; kto odszedł dalej, dostaje ją przez krótkofalówkę. Zgłoszenie radiowe od kogoś, kto stoi do 6 m od gracza, leci bez radia.** Dlaczego: nikt nie używa radia, stojąc obok, a odejście nie może uciszyć rozmowy. Jak zmienić: `T.crew.torch.hear` i `call`.

**Znak to pentagram z jednym ramieniem przedłużonym i zagiętym w hak** [propozycja z `AKT-1.md`]. Jeden rysunek w `src/signs.js`; stan stary i wyblakły oraz sufit są gotowe, ale nieużywane.

**Kamera K1 jest przesunięta i ma węższy kadr.** Dlaczego: z poprzedniego miejsca barierka galerii zasłaniała zachodnią ścianę i znaku nie było widać. Na obrazie z K1 farba jest trochę rozjaśniona (`T.monitor.sign`). Jak cofnąć: `k1` w `src/content/cameras.js`.

**Obraz z kamer ma 208×156 punktów zamiast 160×120.** Dlaczego: przy mniejszym znak na K1 był plamą, teraz widać gwiazdę. Koszt jest mały, bo jedna kamera rysuje się raz na sekundę. Jak cofnąć: `T.monitor.width` i `height`.

**Kanapy w holu stoją dalej na północ.** Dlaczego: zasłaniały ścianę na znak i drogę do niej. Jak cofnąć: `src/levels/ground.txt`.

**Znak maluje osoba, która przyniosła spray, a nie gracz.** Dlaczego: gracz ma widzieć, jak ktoś robi to bez zastanowienia (`AKT-1.md` rozdz. 3).

**Okienko wyboru jest w prawym dolnym rogu, napisy przesuwają się w lewo.** Dlaczego: kciuk sięga tam bez zmiany chwytu, a środek obrazu zostaje wolny.

**Dzwonek w recepcji dzwoni sam dopiero po rozstawieniu kamer.** Dlaczego: do tej chwili nastrój ma być dobry, a jedynym znakiem jest zatrzaśnięcie drzwi.

**Zniknęły zadania „obejrzyj drzwi, recepcję, zegar, bar” i scenki „demo”.** Dlaczego: nowe wejście prowadzi gracza rozmową. Jak cofnąć: historia gita, commit `3164753`.

**Stare kasety zapisane w hotelu omijają nowe wejście** i zaczynają od „Rozstaw sprzęt”, z zamkniętymi drzwiami. Zapisane przed pierwszym krokiem przechodzą je całe.

## 23.12.2026 (v0.12: ulica i płot)

**Układ i wygląd: tabela metrów w `ETAP-ULICA.md` rozdz. „Układ”** [propozycja]. Współrzędne są te same co na mapie parteru, więc hotel z zewnątrz pasuje do wnętrza. Jak cofnąć: liczby na górze `src/streetmaker.js`.

**Hotel wychodzi z mgły według przebytej drogi, a nie odległości.** Dlaczego: kolejność „neon, sala, front” jest wtedy zawsze taka sama, na każdym telefonie i dla każdego tempa. Jak stroić: `T.street.reveal`.

**Spalona sala ma z zewnątrz mury do 15 m i jeszcze wyższe belki, a garaże są trzy.** Dlaczego: na rzucie sala stoi za hotelem, więc z drogi widać ją tylko między garażami a narożnikiem budynku, na odcinku ok. 65–90 m. Sprzed bramy jej nie widać (na szkicu widać, ale rzut ma pierwszeństwo). Jak cofnąć: `ruin` w `src/hotelfront.js`.

**Ekipa ogląda się na spaloną salę, gdy wychodzi z mgły** [propozycja]. Dlaczego: sala jest po lewej, poza środkiem ekranu, a widoku gracza nie obracamy. Jak cofnąć: `HALL` w `src/street.js`.

**Ważne rozmowy (2, 4, 6, 7) nigdy nie przepadają, drobne (1, 3, 5) może minąć ktoś, kto biegnie** [propozycja]. Jak cofnąć: usuń `until` w scenach `street_…`.

**Przy oknie nikt nie zaczyna nowej rozmowy, dopóki nie zgaśnie światło** (od 41. do ok. 60. metra). Jak stroić: `T.street.window`.

**B i C mają krótkie ściemnienie i osobny kawałek za płotem od wschodu.** Gracz zostaje przy siatce i patrzy, jak ktoś tnie albo otwiera kłódkę. Kłódka C puszcza po kwestii Magdy. Gdy Magdy nie ma, Tomek robi to bez słowa, bo opis nie daje mu tekstu.

**„Ona w ogóle była zamknięta?” mówi Ewa, a bez niej Zbyszek** [propozycja]. Opis nie mówi, kto. Jak zmienić: `fence_c` w `src/content/scenes.js`.

**Rady „każdy radzi co innego” są bez słów:** każdy patrzy w inną stronę (brama, siatka, tył), a warianty czyta gracz. Dlaczego: opis nie podaje kwestii, a nie chciałem dopisywać tekstu za was.

**Na ulicy ekipa ma nowe sylwetki, te same w hotelu.** Jedna osoba = jeden obiekt z ruchomymi kośćmi, najwyżej 4 wywołania rysowania na ekipę (było 3). Model `.glb` wejdzie później w `makeFigure` w `src/figure.js`.

**Obraz ściemnia się przed płotem i przed drzwiami hotelu, a hotel wyłania się z ciemności.** Dlaczego: bez skoku jasności między śniegiem a wiatrołapem. Jak stroić: `T.street.fade`.

**Za spaloną salą jest blada łuna miasta.** Dlaczego: czarna sala na czarnym niebie ginęła na telefonie. Jak stroić: `T.street.town`.

**Przy wspinaniu gra sama cofa gracza o dwa–trzy kroki od bramy.** Dlaczego: z bliska nie widać było, kto się wspina. Jak cofnąć: `climb` w `src/street.js`.

**Twarze z bliska: Ewa ma szalik, a Tomek kołnierz prawie do ust, wnętrze kaptura Magdy jest ciemne.** Dlaczego: otwarte usta wyglądały śmiesznie (zgodnie z poleceniem: chować w ubraniu).

**Pominięty prolog = wejście przez bramę (`entry = A`) i skaleczona Magda (`hurt = magda`)**, zgodnie z domyślną ekipą.

## 23.12.2026 (v0.11 cz. 2: „Zbieraj ekipę”)

**Następny etap to ulica i płot (v0.12); Akt I to teraz v0.13, Akt II v0.14** [ustalone przez Szymona]. Starsze dokumenty etapów mają dawne numery. Jak cofnąć: kolejność w `ROADMAP.md` i `PLAN-PRZEBUDOWY.md`.

**Role w hotelu według `PROLOG-BIURO.md`: Zbyszek przejmuje rolę osoby, której nie ma** [propozycja z pliku, włączona poleceniem Szymona]. Bez trzech wybranych osób (pominięty prolog, stara kaseta) jadą Ewa, Magda i Tomek. Jak cofnąć: `role` w `src/content/people.js`.

**Zbyszek mówi te same informacje własnymi słowami; są dwa teksty obok siebie w `pl.js`** [propozycja, teksty robocze]. Dlaczego: żarty Magdy i lęk Tomka w jego ustach brzmiały obco, a „miałam” byłoby błędem. Dostał też jedną własną kwestię w ciszy (emerytura). Jak cofnąć: usunąć `zbyszek:` i zostawić jeden tekst dla wszystkich.

**Komputer przybliża się jak monitor w bazie, ale jest zrobiony z przycisków strony.** Dlaczego: ostre litery i duże przyciski na małym telefonie. Jak cofnąć: nie ma potrzeby.

**Ewa ma w teczce wypisane wszystkie 11 spóźnień z datami** [propozycja]. Dlaczego: jedenaście razy słowo „dziecko” mówi więcej niż liczba. Jak cofnąć: `facts` w `PL.office.files.ewa`.

**Dopisek w teczce Magdy jest długopisem, w teczce Ewy ołówkiem i inną ręką** [propozycja]. Dlaczego: ołówek ma się nie zgadzać z resztą, ale nikt o nim nie mówi.

**Kartka od córki leży na klawiaturze, nie na podłodze** [propozycja]. `PROLOG-BIURO.md` mówi w P1 „na klawiaturę”, a na końcu P3 „na podłodze”. Z fotela podłogi nie widać. Podnieś albo zostaw to zwykły wybór, żeby nikt nie czekał w niepewności. Jak zmienić: `office_note` w `src/content/scenes.js`.

**Nowak zapala drugiego papierosa przed listą.** Dlaczego: pierwszy wypala się przy szefie, a na końcu ma co zgasić.

**Czarny ekran trwa ok. 14 s i nie da się go przewinąć.** Kto widział prolog, ma „Pomiń prolog”. Jak stroić: `wait: 15.8` w `office_end`.

**Modele .glb i zdjęcia: tylko puste pola `model` i `photo` w `people.js`, bez wczytywania** (polecenie Szymona).

## 23.12.2026 (v0.11 cz. 1: biuro)

**Nowy prolog w biurze zastępuje „zdementować plotki”** [ustalone przez Szymona, `PROLOG-BIURO.md`]. Dalsze etapy przesunięte o jeden.

**Biuro to osobne małe miejsce, budowane przy wejściu i zwalniane przy wyjściu** [ustalone]. Hotel się wtedy nie rysuje i nic w nim nie działa. Jak cofnąć: `toOffice` w `src/main.js` zamienić na `toHotel`.

**Lampka na biurku rzuca prawdziwy cień, policzony raz, a nie w każdej klatce.** Wyjątek od zasady „bez cieni”. Dlaczego: bez niego rzeczy na biurku wyglądały jak naklejone. Cień jest liczony ponownie tylko wtedy, gdy coś dużego zmieni miejsce. Jak cofnąć: `castShadow` przy lampce w `src/office.js`.

**Głowa szefa to tylko czarna sylwetka, a przy biurku nie da się podnieść wzroku tak wysoko, żeby ją zobaczyć.** Dlaczego: „nigdy twarz” [ustalone]. Pilnuje tego test. Jak cofnąć: `bossPitch` w `T.office`.

**Gdy dzwoni telefon, widok sam obraca się w jego stronę** [propozycja]. Dlaczego: na telefonie łatwo nie zauważyć, skąd dzwoni. Potem gracz znowu patrzy, gdzie chce. Jak cofnąć: krok `look` w `office_phone` (`src/content/scenes.js`).

**Nieodebrany telefon to też wybór: po ok. 8 dzwonkach milknie i gra idzie dalej** [ustalone w opisie]. Zapamiętane w fladze `wife_call`.

**Wczytanie w środku sceny w biurze zaczyna ją od początku.** Tak samo działają sceny w hotelu. Sceny są krótkie, więc traci się najwyżej kilkadziesiąt sekund.

**„Pomiń prolog” pojawia się pod „Graj” dopiero, gdy ktoś raz doszedł z biura do hotelu.** Pamięta to telefon, nie kaseta. Jak cofnąć: `prologueSeen` w `src/save.js`.

**Po biurze zegar gry skacze na godzinę startu w hotelu, bez ulicy i płotu.** Tymczasowe, do etapu „ulica i płot”.

## 23.12.2026 (v0.10 cz. 2: zachowanie lalek)

**Lalki zmieniają się tylko poza wzrokiem gracza i włączonych kamer, bez pościgów** [ustalone przez Szymona, `DO-DECYZJI.md` nr 11B]. Szczegóły: `ETAP-LALKI.md` rozdz. 7.

**Kamera, która widziałaby zmianę, na 2,5 s zamienia się w szum** [propozycja]. Dlaczego: K1 patrzy prosto na hol, a K2 na chłopca, więc inaczej przy włączonych kamerach lalka nigdy nie weszłaby do holu, a balon by nie odleciał. Jak cofnąć: `noise` w `T.dolls` (długość) albo `disturb` w `src/haunt.js`.

**Obrócona głowa po chwili wraca, też niewidziana** [propozycja]. Dlaczego: przy drugim spojrzeniu gracz nie ma dowodu, że mu się nie wydawało. Jak cofnąć: bardzo duże `headStays` w `T.dolls`.

**Balon puszczony raz zostaje w górze na resztę nocy** [propozycja]. Jak cofnąć: `balloon` w `src/haunt.js`.

**Lalka w holu stoi na środku dywanu, przodem do kamery K1** [propozycja]. Dlaczego: na dywanie widać ją na kamerze bez podświetlania. Jak cofnąć: `HALL` w `src/dolls.js` i `hall_doll` w `src/content/cameras.js` (te same liczby).

**W sali balowej budynek nie trzeszczy sam z siebie, a wiatr prawie znika.** Dlaczego: skrzyp deski ma znaczyć coś innego niż zwykłe trzaski. Jak cofnąć: `hush` w `T.audio`.

**Zapis pamięta prawdziwy wygląd wrót, nie tylko to, na co się zanosi.** Dlaczego: po wczytaniu lalka stawała w holu na oczach gracza i bez klipu na taśmie. Jak cofnąć: `gates` w `src/haunt.js`.

**Lalka czeka z wejściem do holu, aż nikt z ekipy tam nie stoi ani nie idzie przez parter.** Dlaczego: stawała w kimś. Jak cofnąć: warunek `crew.list` w `gatesWatched` (`src/haunt.js`).

**Scalenie i wdrożenie v0.10 bez wcześniejszego testu na telefonie** (zgoda Szymona). Jak cofnąć: `git revert -m 1` na scaleniu v0.10, strona wraca do v0.9.

## 23.12.2026 (v0.10 cz. 1: wygląd lalek)

**Chłopiec z balonem to rycerz** [propozycja]. Dlaczego: folia odbija światło już z progu, a jej szarość nie konkuruje z czerwienią balonu. Strażak jest mocniejszy przy drzwiach, których nie dało się otworzyć. Jak cofnąć: litery na mapie parteru i `src/content/dolls.js`.

**Do holu wychodzi strażak** [propozycja], ta sama lalka, która w sali stoi najbliżej wrót. Zostaje po nim plama sadzy. Jak cofnąć: `LEAVES` w `src/dolls.js`.

**Lalki przestawione na mapie parteru** pod nowe pozy: kółko z luką od strony wejścia, dwa rzędy przy stole, oś wrota–scena pusta. Puste krzesło bez zmian.

**Ręce w kółku prawie się stykają, ale nie do końca** [propozycja]. Dlaczego: przerwa niepokoi bardziej niż uścisk i nic się nie przenika. Jak cofnąć: `hands` w `src/content/dolls.js`.

**Lalka na kamerze: plama sadzy pod nogami, jaśniejsze płótno, na nagraniu o 30% większa (poza holem, gdzie klip przechodzi w prawdziwą lalkę); kolory K1 wyblakłe.** Dlaczego: ginęła w szachownicy, a nie wolno jej podświetlać. Jak cofnąć: `pale` i `onTape` w `T.dolls`, `fade` w `T.monitor` (`src/tuning.js`).

**Guziki z daleka są rysowane trochę większe.** Dlaczego: inaczej z 5 m nie byłoby błysku, który ma być widać przed resztą. Jak cofnąć: `far` w `T.dolls`.

**Na talerzach zwęglone resztki zamiast tortu, część pusta.** Dlaczego: poprzednie wyglądały jak jajko sadzone. Jak cofnąć: `src/props.js`.

**Wszystkie lalki w sali to jedna siatka z dwiema kośćmi na lalkę.** Dlaczego: każda głowa obraca się osobno, a rysowanie kosztuje tyle co jedna lalka. Jak cofnąć: nie ma potrzeby.

## 22.12.2026 (v0.9 cz. 3: sprawdzenie i scalenie)

**Scalenie i wdrożenie v0.9 bez wcześniejszego testu na telefonie** (zgoda Szymona). Jak cofnąć: `git revert -m 1` na scaleniu v0.9, strona wraca do v0.8.

**Wiadomość ze scenki, której nikt nie odbierze przez 20 s, mówi sama** [propozycja]. Dlaczego: scenka czekała na odebranie bez końca i zatrzymywała Akt I. Zwykłe wiadomości dalej czekają na pasku. Jak cofnąć: `patience` w `T.radio` (`src/tuning.js`).

**Kamery rysują się tylko, gdy gracz widzi monitor.** Dlaczego: przedtem telefon rysował je też za plecami gracza. Jak cofnąć: `looked` w `src/monitor.js`.

## 22.12.2026 (v0.9 cz. 2: monitor, przewijanie, scenki)

**Stan monitora to zwykłe flagi scen** (`k1: 'live'`, `k2_attic: true`), bez osobnych kroków i wyzwalaczy z planu. Dlaczego: mniej kodu, zapis działa sam. Jak cofnąć: nie ma potrzeby.

**◀◀ zatrzymuje się 3 s przed ostatnim zdarzeniem** [propozycja]. Dlaczego: na telefonie trudno trafić palcem w sekundę. Jak cofnąć: `lead` w `T.monitor` (`src/tuning.js`).

**Droga Aktu I: pokój → komputer → kamery → drzwi na K3 → Tomek przy recepcji → powrót do bazy → wrota** [propozycja]. Spotkanie przy recepcji wyprowadza gracza z bazy, żeby wrota mogły otworzyć się dopiero po powrocie. Jak cofnąć: scena `meet_pietro` w `src/content/scenes.js`.

**Kamery zgłaszają na razie stałe osoby:** Ewa K1, Magda K2 i K4, Tomek K3 [propozycja, z `SCENY.md` 2]. Rozdzielanie przez gracza: v0.11.

**Drzwi pokoju 101 są zamknięte do sceny 5, potem uchylone na stałe; po podejściu otwierają się** [propozycja]. Dlaczego: na K3 musi być widać zmianę, a pokój ma zostać dostępny. Jak cofnąć: flaga `room101`.

**Zegar nocy czeka na 23:20, dopóki wrota są zamknięte, a po obejrzeniu wszystkiego biegnie szybciej.** Dlaczego: noc nie może skończyć się przed salą balową ani kazać czekać bez zadania. Jak cofnąć: `hold` i `rush` w `T.night`.

**Nagrania można nie oglądać:** wejście do sali kończy zadanie. Dlaczego: bez blokad. Jak cofnąć: scena `gates_skipped`.

**Stare kasety:** jeśli gracz był już w sali balowej, sceny monitora liczą się jako zakończone; jeśli nie, wrota są znowu zamknięte i idzie nową drogą. Jak cofnąć: krok 5 → 6 w `src/save.js`.

## 22.12.2026 (v0.9 cz. 1: plan monitora, koniec kamery w ręku)

**[ustalone] Gracz nie ma kamery w ręku** (decyzja Szymona): zniknęły REC, noktowizja, wizjer, nagrywanie ujęć i ich dźwięki. Dlaczego: w scenariuszu kamery są tylko statyczne. Jak cofnąć: `git revert` commita v0.9 cz. 1 (razem z nim wraca zapis w wersji 5).

**[ustalone] Obraz na monitorze: K1 hol w kolorze, K2, K3 i K4 w zielonej noktowizji** (decyzja Szymona, `DO-DECYZJI.md` nr 5C). Jak cofnąć: zanim powstanie monitor, wystarczy zmiana w `ETAP-MONITOR.md`.

**Zadania Aktu I to „podejdź i popatrz”:** 3–6 m od celu (zależnie od rzeczy), najwyżej 20° od środka obrazu, przez 1 s. Dlaczego: bez kamery nie ma czego wciskać, a sekunda wystarcza, żeby nie zaliczało się przypadkiem. Przedtem było 12° i 3 s, bo celowało się wizjerem. Jak cofnąć: `T.sights` w `src/tuning.js`, odległości `near` w `src/sights.js`.

**Liczy się tylko bieżące zadanie.** Przedtem można było nagrać dowolny cel w dowolnej kolejności. Dlaczego: przy samym patrzeniu cele zaliczałyby się po drodze i zadania znikałyby bez powodu. Jak cofnąć: `update` w `src/sights.js`.

**Zegar nocy jest w `clock.js`.** Reszta działa jak dotąd (start 21:30, 10 razy szybciej). Jak cofnąć: nie ma potrzeby.

**Zapis w wersji 6.** Stare kasety się wczytują: godzina, miejsce i radio zostają, a nagrane ujęcia liczą się jako obejrzane. Kaseta bez godziny zaczyna o 21:30. Jak cofnąć: krok 5 → 6 w `src/save.js`.

**Zmienione kwestie:** Ewa nie mówi już „kręć swoje”, tylko „rozejrzyj się”; przy muzyce zza wrót „Postawimy pod wrotami kamerę”. Dlaczego: gracz niczego nie nagrywa. Jak cofnąć: `src/content/pl.js`.

**Nagrania na monitorze będą zapisem położeń, a nie obrazów** [propozycja, cz. 3]. Dlaczego: minuta obrazu z 4 kamer to za dużo pamięci dla telefonu. Szczegóły: `ETAP-MONITOR.md` b.

## 22.12.2026 (v0.8 cz. 4: poprawki i scalenie)

**[ustalone] Kurtki dzieci w szatni oraz plecaki i puste worki po kostiumach w pokojach 101–103 zostają** (decyzja Szymona). Jak cofnąć: litery `H` i `e` na mapach.

**Scalenie i wdrożenie v0.8 bez wcześniejszego testu na telefonie** (zgoda Szymona): sprawdzi po wdrożeniu. Jak cofnąć: `git revert -m 1` na scaleniu v0.8, strona wraca do v0.7.

**Jaśniej tylko w sali, pokojach 101–103, piwnicy i na strychu.** Doszło światło policzone przy starcie (nic nie kosztuje w trakcie gry), a koce i plecaki mają jaśniejsze kolory. Latarka, mgła i reszta hotelu są bez zmian. Jak cofnąć: `boy`, `rooms`, `cellar`, `attic` w `T.baked` (`src/tuning.js`; 0 = jak przedtem).

**Chłopiec i balon są rysowani bez mgły, balon jest trochę większy, a zielone wyjście ciemniejsze.** Dlaczego: z progu (14 m) mgła zabierała im ponad połowę koloru i zieleń wygrywała. Jak cofnąć: `fog: false` przy balonie w `src/dolls.js`, `exit` w `T.baked`, znak `exit` w `src/textures.js`.

**„Też to słyszysz?” rusza już 12 m od wrót i tylko, gdy są zamknięte.** Dlaczego: muzyka ma dobiegać zza zamkniętych wrót, a gracz idący za zadaniami podchodził do nich dopiero po ich otwarciu. Jak cofnąć: wyzwalacz sceny `hear` w `src/content/scenes.js`.

**W radiu o 23:39 jest „dwieście trzy”, a na kamerze data 14.01.2000.** Dlaczego: pokoju 214 nie ma w hotelu, a akcja dzieje się ok. 14.01.2000 [ustalone]. Jak cofnąć: `room214` i `date` w `src/content/pl.js`.

## 22.12.2026 (v0.8 cz. 3: wygląd)

**Światło nieruchome (księżyc, zielone wyjście, monitor w bazie) jest policzone raz przy starcie i zapisane w ścianach.** Dlaczego: prawdziwe światła kosztują telefon w każdej klatce, a to nie kosztuje nic; start gry wydłuża się o ułamek sekundy. Jak cofnąć: `T.baked` w `src/tuning.js` (0 = bez tego światła), lista świateł w `src/light.js`.

**Wrota widać od progu dzięki trzem rzeczom:** pas księżyca na osi, chodnik i złote krawędzie bez mgły, złoto świecące ledwo samo z siebie. Dlaczego: 20 m to dalej niż sięga latarka. Jak cofnąć: `strip` i `gates` w `T.baked`.

**Latarka mocniejsza (22 → 36), mgła rzadsza (0,10 → 0,07), poświata otoczenia 1,9 → 2,6.** Dlaczego: nowe tekstury są ciemniejsze (bordo, fiolet, sadza) i bez tego pokoje były czarne. Gra jest nadal wyraźnie ciemniejsza niż obrazy projektu. Jak cofnąć: `flashlight`, `fog`, `ambient` w `src/tuning.js`.

**Stany wrót to jedna flaga `gates_look`, a nie warunki w scenach.** Zmiana następuje tylko wtedy, gdy gracz nie patrzy na wrota; po wczytaniu kasety od razu. Żadna scena jeszcze jej nie ustawia: sceny przychodzą w v0.11–v0.12. Treść stanów to nadal [propozycja]. Jak cofnąć: `dressGates` w `src/level.js`.

**Otwarte skrzydła wrót stoją w holu pod kątem ok. 96° i nie da się przez nie przejść** (wcześniej leżały płasko na ścianie). Dlaczego: tak jest na widoku 03, a od środka widać wtedy ślady dłoni. Jak cofnąć: `hinge`, `swing`, `blocks` przy wrotach w `src/level.js`.

**Lalki to nadal zastępniki:** te same sylwetki, tylko w różnych odcieniach i w miejscach z planu: 9 przy stole (jedno krzesło puste), 10 na parkiecie, chłopiec z czerwonym balonem na scenie. Modele i stroje są w v0.10. Jak cofnąć: `POSES` w `src/dolls.js`.

**Znaki na ścianach w apartamencie 203 pominięte.** Dlaczego: należą do scen Aktu II (v0.12), a ich wygląd nie jest ustalony. Kurtki w szatni, plecaki i puste worki po kostiumach w pokojach są dopisane [ustalone, decyzja Szymona z 22.12.2026]. Jak cofnąć: litery `H` i `e` na mapach.

**Plakat „Cyrk Nocy” usunięty z gry**, litera `P` to teraz portret. Dlaczego: to stara fabuła. Jak cofnąć: historia gita.

## 22.12.2026 (decyzje Szymona: hotel, nr 32–35)

**[ustalone] 32A, 33A, 34A, 35A** (`DO-DECYZJI.md`): bunkier dokładnie pod salą balową; kamera K2 trafia w scenie 23 na strych; trzy pokoje dzieci (101–103) i pokój wychowawczyni 104, na piętrze 2 apartamenty 201 i 203 bez 202; piętro 2 fiolet i ciemne drewno. Dlaczego: tak jest już zbudowana mapa, a obrazy wariantu C to pokazują. Jak cofnąć: nowa decyzja Szymona i Darii; zmieniają się mapy, kolory i opisy scen, nie silnik.

## 22.12.2026 (v0.8 cz. 2: szara bryła)

**Drzwi główne stoją otworem i nie zatrzaskują się po wejściu** (polecenie Szymona). Wyjść się nie da: za progiem jest namalowana noc. Dlaczego: „Zamknięci” to dopiero scena 10, a ulica przyjdzie z prologiem (v0.13). Jak cofnąć: krok `{ set: { front: false } }` w dowolnej scenie zatrzaskuje drzwi.

**Stare kasety zaczynają na środku holu, twarzą do wrót** (polecenie Szymona). Odpowiedzi, przeczytana księga, ujęcia i godzina zostają. Zadanie, scena w toku i miejsce ekipy znikają, a demo z Tomkiem zaczyna się od nowa, bo dawnego baru nie ma. To samo spotyka kasetę z miejscem poza mapą. Jak cofnąć: krok 4 → 5 w `src/save.js`.

**Do v0.12 wrota otwierają się po wejściu do bazy, a balkon po wejściu do sali.** Szafa ma na razie tylko przycisk w panelu debug. Dlaczego: ta sama reguła co w scenie 13, więc sala jest dostępna w Akcie I, a kod zostanie. Wrota otwiera `src/events.js`, a nie scena, żeby trwająca rozmowa nie mogła ich zablokować. Jak cofnąć: linia z `BASE` w `src/events.js` i scena `balcony_open` w `src/content/scenes.js`.

**Scena wejścia rusza także w holu.** Dlaczego: stara kaseta sprzed pierwszych kroków zaczyna w holu, a bez tej sceny Akt I nie miał końca. Jak cofnąć: warunek `here === HALL` w `src/events.js`.

**Gra budowana także dla starszych iPhone'ów (Safari 15).** Dlaczego: biblioteka 3D używa zapisu, którego Safari przed 16.4 nie rozumie. Jak cofnąć: `target` w `vite.config.js`.

**Ujęcie „baza” zamiast plakatu „Cyrk Nocy”.** Dlaczego: plakatu nie ma w nowym hotelu, a zadanie w bazie prowadzi gracza tam, gdzie otwierają się wrota. Jak cofnąć: lista `LIST` w `src/shots.js`.

**Tomek stoi na galerii piętra 1 i schodzi głównymi schodami.** Pojawia się tylko wtedy, gdy gracz nie patrzy na galerię. Jak cofnąć: punkt `upstairs` i sceny `demo_upstairs`, `demo_meet`.

**Liczenie map jest w osobnym pliku `src/map.js`, bez grafiki.** Dlaczego: gracz, ekipa, strzałka i testy mają jedną regułę podłogi, a test sprawdza ją w 2 sekundy bez przeglądarki. Jak cofnąć: przenieść do `level.js`.

**Do map z projektu dopisane są tylko znaczniki i meble stojące na podłodze** (start, nazwy, bar, stoły, zegar, długi stół, lalki). Ściany, drzwi i schody są takie same; pilnuje tego test. Pięć liter zmienionych, bo były zajęte (`MAPY.md`). Jak cofnąć: skopiować mapy z `hotel-projekt-C/mapy/`.

**Dźwięki z innego piętra są na razie tylko cichsze.** Stłumienie filtrem dopiero, gdy na telefonie kierunek będzie mylił. Jak cofnąć: `place()` w `src/audio.js`.

**Strzałka przy podniesionej kamerze stoi nad kolumną REC / NV.** Dlaczego: przedtem zachodziła na przyciski. Jak cofnąć: `y` w `src/objectives.js`.

**Testy rysują obraz kartą graficzną i idą częściami naraz** (w chmurze nadal programowo). Dlaczego: szybciej i bez przeciążania komputera. Jak cofnąć: `chromium.launch` i `AT_ONCE` w `scripts/check.js`.

## 22.12.2026 (v0.8 cz. 1: dokumenty nowego hotelu, wariant C)

**Budujemy hotel w wariancie C.** [ustalone] są tylko wielkie wrota sali na wprost wejścia, reszta układu to [propozycja]. Dlaczego: jedna oś (wejście, wrota, chłopiec z balonem) i trzy proste kierunki z holu, więc gracz się nie gubi, a cel strachu ma przed oczami od pierwszej minuty. Jak cofnąć: poprzedni układ jest w historii gita (`HOTEL.md` sprzed 22.12.2026) i na rzutach w `docs/hotel-projekt/`, oznaczonych jako nieaktualne.

**Cztery sprawy z planu używają na razie opcji ★** (`DO-DECYZJI.md` nr 32–35; tego samego dnia zatwierdzone przez Szymona, [ustalone]): bunkier pod salą, K2 na strych w scenie 23, trzy pokoje dzieci bez 202, piętro 2 fioletowe. Jak cofnąć: wybrać inną opcję; zmieniają się mapy, kolory i opisy scen, nie silnik.

**Wrota otwierają się dopiero, gdy gracz wejdzie do bazy, a scena 12 prowadzi do niej przez kuchnię.** Dlaczego: [ustalone] otwarte wrota widać najpierw na kamerze, a z holu i z progu bazy widać je gołym okiem. Jak cofnąć: `SCENY.md` sceny 12–13.

**Ranny ze sceny 25 leży na podeście klatki, nie na deskach w szybie.** Dlaczego: sprawdzone na mapach, K3 widzi z korytarza podest, a desek nie, a w scenie 27 ma być widać, jak ręka go wciąga [ustalone]. Deski zostają jako powód, dla którego przeżył upadek.

**W mapach gry zmienimy 5 liter z planu** (tunel, bunkier, schodki sceny, deski, szafa), bo dziś oznaczają meble i start gracza. Układ się nie zmienia. Tabela: `ETAP-HOTEL.md` b).

**Winda w v0.8 tylko stoi** (zamknięte drzwi na każdym piętrze). Dlaczego: jazda jest potrzebna dopiero w scenie 22. **Stare kasety po cz. 2 zaczną w wiatrołapie:** dawne miejsca nie istnieją w nowym budynku; flagi i ukończone sceny zostają.

**Folder projektu przeniesiony o poziom wyżej** (`docs/hotel-projekt-C/`), bo był zagnieżdżony podwójnie. W `CLAUDE.md`, `AGENTS.md`, `README.md` i `FABULA.md` poprawiona tylko ścieżka do rzutów.

## 22.12.2026 (v0.7: przegląd i scalenie)

**Imiona Ewa, Magda, Tomek zaakceptowane przez Szymona** (`DO-DECYZJI.md` nr 31).

**Pytanie przez radio, na które gracz nie odpowiedział, zostaje otwarte:** po sięgnięciu znowu jest „Odpowiedz”, a po wczytaniu kasety pytanie sygnalizuje jeszcze raz. Dlaczego: 15 s bez reakcji zamykało demo na zawsze. Jak cofnąć: `open` w `src/radio.js`.

**Scena nie zaczyna się w środku rozmowy przez radio** (ktoś mówi, gracz wybiera odpowiedź, czeka ważna wiadomość). W trakcie sceny działa to, o co gracz sam poprosił (powtórzenie, reakcja na odpowiedź). Dlaczego: odpowiedź w trakcie sceny potrafiła zablokować grę na stałe. Jak cofnąć: `engaged` i `asked` w `src/radio.js`.

**Tomek przychodzi 20 s po rozmowie i tylko, gdy gracz nie patrzy na schody** (nowe wyzwalacze scen `delay` i `unseen`). Dlaczego: mówił „dziesięć minut” i pojawiał się od razu, na oczach gracza. Jak stroić: scena `demo_meet` w `src/content/scenes.js`.

**Ważna wiadomość wchodzi przed nieodebrane** (nie przerywa trwającej rozmowy); wiadomość o północy (`midnight`) też jest ważna, żeby Akt I kończył się słowami Ewy. **Strzałka zostaje widoczna przy radiu w ręku** (plan mówił, że znika): nie zasłania przycisków, a gracz może iść dalej w trakcie rozmowy. **W `CLAUDE.md` dopisane nowe skille i plugin** (`level-design`, dwa od horroru, `chrome-devtools-mcp`).

## 13.12.2026 (v0.7 cz. 3: ekipa jako postacie i demo, gałąź etap-v0.7)

**Ekipa w `src/crew.js`: zwykłe sylwetki z brył, bez twarzy, z włosami, w ciemnych kurtkach w 3 kolorach** (Ewa brązowoczerwony płaszcz, Magda oliwkowa parka, Tomek szaroniebieska kurtka), wzrost 1,66 / 1,62 / 1,84 m. Ciała to jedna `InstancedMesh`, snopy latarek druga: **2 wywołania rysowania na całą ekipę** (0, gdy nikogo nie widać). Snop to słaby, zanikający stożek bez mgły (mgła dodawała swój kolor i robiła z niego pełny klin), skierowany w podłogę, jak niesie się latarkę (wprost na gracza robił z postaci bladego manekina). Postać jest niewidoczna, dopóki scena jej nie postawi (scenariusz rozdz. 6: głównie ich słyszymy). Jak stroić: `T.crew`.

**Ruch: BFS po kafelkach mapy w 8 kierunkach** (po skosie tylko, gdy oba boki są wolne), cel na meblu = najbliższy wolny kafelek; bez przenikania przez ściany i zamknięte drzwi sali. „Za graczem”: staje 2,5 m za graczem, rusza, gdy jest dalej niż 3,5 m, przyspiesza powyżej 6 m, nie zatrzymuje się w drzwiach (staje przed nimi). Gracz przechodzi przez postać (bez kolizji): nikt nie zablokuje przejścia. Kroki ekipy słychać z ich miejsca. Bez wykrywania utknięcia: droga z BFS zawsze prowadzi po wolnych kafelkach, a nic innego się nie rusza.

**Demo gra Tomek, a włącza je odpowiedź „Zejdź do holu” po scenie wejścia** (zamiast Ewy ze szkicu planu: w starej treści Ewa i Magda są przed zatrzaśniętymi drzwiami). „Rozkładaj dalej” = Tomek zostaje na piętrze i demo się nie zaczyna. Szczegóły: `ETAP-RADIO-ZADANIA.md` e). Jak wyłączyć: usunąć sceny `demo_*` z `src/content/scenes.js`.

**Krok sceny `{ walk, to, wait: true }`** czeka, aż postać dojdzie; `{ follow }` / `{ stay }`. Położenie ekipy w zapisie (moduł `crew`, opcjonalny: starsze kasety zaczynają bez ekipy w hotelu).

## 13.12.2026 (v0.7 cz. 2: zadania i prowadzenie, gałąź etap-v0.7)

**Zadania i prowadzenie w jednym małym module `src/objectives.js`** (nazwa ze struktury w `CLAUDE.md`): zdanie u góry, kroki sceny `{ task, at, sound }` i `{ done }`, strzałka, dźwięk z celu, „?”. Bez zadania sceny zadaniem jest następne nienagrane ujęcie Aktu I (kolejność: drzwi, recepcja, plakat, zegar, bar, sala balowa). Jak cofnąć: `objectives.js`.

**Notes 📓 usunięty** (przycisk, ekran, klawisze J/Tab, teksty notatek). Na jego miejscu „?”, który pojawia się dopiero po `T.hintAfter` (120 s) bez postępu. **Postęp = nowe zadanie albo podejście do celu o 2 m** (`T.guide.progress`); stanie w miejscu albo krążenie daleko od celu nie zeruje licznika. Podpowiedź to jedno zdanie na środku ekranu przez 6 s. Komputer: H.

**Strzałka to mały bursztynowy trójkąt przy lewej albo prawej krawędzi**, obracany jak kompas (w górę = przed tobą, w bok = obok, w dół = za plecami); wyżej dla celów z przodu, niżej dla celów z tyłu, nigdy przy zadaniu u góry ani przy napisach na dole. Pokazuje się tylko, gdy cel jest poza kadrem (85% połowy szerokości ekranu) i dalej niż 2,5 m; znika na 10 s po mocnym straszaku, w scenie wejścia i w trakcie „patrz na”. Zasłonięcie ścianą nie liczy się jako „poza widokiem” (strzałka nie wskazuje przez ścianę na coś, co jest w kadrze). Jak stroić: `T.guide`.

**Napisy przesunięte: od 22% do 90% szerokości** (było 10–90%), przyciski wyborów kończą się 140 px nad dołem (było 116). Dlaczego: napisy nie wchodzą pod joystick lewego kciuka, a dwulinijkowy napis przy radiu w ręku nie wchodzi pod przyciski odpowiedzi (sprawdza to test układu 844×390).

## 13.12.2026 (v0.7 cz. 1: krótkofalówka 2.0, gałąź etap-v0.7)

**Kwestia sceny przez radio czeka, aż gracz sięgnie po krótkofalówkę, i do tego czasu scena trwa** (bez straszaków i beatów radia, jak przy każdej scenie). Sygnał co 6 s przypomina. Dlaczego: [ustalone] „gracz musi po nią sięgnąć”; scena 4 („sprawdź, czy mnie widać”) tak działa. Jak zmienić: `important: true` na kroku sceny.

**Demo „Też to słyszysz?”: pierwsza kwestia Tomka jest ważna (odzywa się sama)**, bo pada w chwili, gdy gra muzyka zza drzwi. Odpowiedź (wybór) i dalsze kwestie lecą w tej samej rozmowie, radio zostaje w ręku do końca sceny. Jak cofnąć: `important` w scenie `hear` (`src/content/scenes.js`).

**Ważne wiadomości: wejście (Ewa, Magda, Tomek po trzaśnięciu drzwi), ucięcie 23:39, koniec Aktu I.** Reszta czeka na sięgnięcie. Odpowiedzi w części 1: Tomek z piętra („Zejdź do holu” / „Rozkładaj dalej”, flaga `pietro_down`) i Magda przy dzwonku („To ja” / „Nie ja”, flaga `bell_lie`).

**Napisy wszystkich kwestii w jednym tempie (`T.radio.minLength`, `perChar`)**; `T.scenes.lineMin` i `perChar` usunięte (te same liczby). Nagrania głosu mają nowe nazwy plików `<wiadomość>_<klucz>` (np. `bell_bell.mp3`); nagrań jeszcze nie ma.

## 13.12.2026 (etap v0.7 „Krótkofalówka, zadania, prowadzenie, ekipa”: przygotowanie; plan: `ETAP-RADIO-ZADANIA.md`)

**Skład ekipy w hotelu na stałe 1–2–3, role według charakteru:** postać 1 = {BAZA}, postać 2 = {PIWNICA}, postać 3 = {PIĘTRO} (★ `DO-DECYZJI.md` nr 25 A). Dlaczego: wybór ekipy przyjdzie z prologiem (v0.13), a sceny piszemy pod role. Jak cofnąć: `PL.names` w `src/content/pl.js` (rola → postać).

**Robocze imiona: Ewa, Magda, Tomek** ([propozycja], `DO-DECYZJI.md` nr 31). Dlaczego: napisy przy krótkofalówce potrzebują imion; nazwy ról („Realizatorka”) brzmiały jak ze starej ekipy v0.4. Jak cofnąć: `PL.crew` w `src/content/pl.js`.

**Krótkofalówka: „Posłuchaj” i „Odpowiedz” to dwa przyciski po sięgnięciu**; „Odpowiedz” pojawia się tylko przy wiadomości, która czeka na odpowiedź, i można jej użyć bez słuchania. Wiadomość bez odpowiedzi: radio wraca do pasa samo. Sygnał powtarza się co 6 s, ważne wiadomości odzywają się same ([propozycje z GDD 6.3]). Dlaczego: najprostsze odczytanie [ustalonego] „posłuchać albo odpowiedzieć”. Jak cofnąć / stroić: `T.radio` w `tuning.js`, `important` w danych.

**Jedna kolejka kwestii w `radio.js`** (wiadomości radia i wszystkie kwestie scen); scena startuje, gdy nikt nie mówi, a nie gdy kolejka jest pusta. Dlaczego: znany problem nakładania się (`STATUS.md`) bez drugiego systemu. Jak cofnąć: `speak()` w `radio.js`.

**Notes z ujęciami znika, ujęcia Aktu I stają się zadaniami po kolei**; ręczna kamera zostaje. Dlaczego: `PLAN-PRZEBUDOWY.md` rozdz. 2, a Akt I musi dalej dać się przejść. Jak cofnąć: `shots.js`.

**Strzałka tylko, gdy celu nie widać; znika przy celu, w straszakach i scenie wejścia. Podpowiedź „?” po 120 s** ([propozycje z GDD 6.5]). Jak stroić: `T.guide`, `T.hintAfter`.

**Ekipa: sylwetki bez twarzy z latarką bez prawdziwego światła, 2 wywołania rysowania, chodzenie BFS po kafelkach.** Dlaczego: budżet telefonu (bez dodatkowych świateł), „widziani z daleka, w półmroku” ([propozycja], scenariusz rozdz. 6). Jak cofnąć: `crew.js`.

## 12.12.2026 (etap v0.6.1 „Stabilność”, gałąź etap-v0.6.1; audyt: `AUDYT-STABILNOSC.md`)

**Limit klatek liczy `dt` od ostatniej narysowanej klatki** (`createLimiter` w `src/clock.js`), a rytm limitu trzyma osobno. Stara pętla liczyła ten sam czas dwa razy: gra biegła 1,2–2,5× za szybko i nierówno (audyt A1). Krok gry najwyżej 0,1 s (`T.maxFrameTime`, było 0,05), więc słabszy telefon nie gra w zwolnionym tempie, a powrót z tła to jeden krótki krok. Jak cofnąć: nie cofać; strojenie w `tuning.js`.

**Chód 1,2 m/s (było 1,4), bieg 2,6 m/s (było 3,0).** Dlaczego: 1,4 m/s to tempo zwykłego spaceru, a w horrorze ostrożny krok buduje napięcie; bieg zostaje wyraźnie szybszy (ponad 2×). Jak cofnąć: `walkSpeed`, `runSpeed` w `src/tuning.js`.

**Bieg na joysticku: włącza się dalej (1,6 × promień, było 1,3), wyłącza dopiero po powrocie kciuka do 1,1 × promień** (histereza), a prędkość przechodzi chód → bieg płynnie (`T.runRamp`, ok. 1 s). Dlaczego: kciuk przy krawędzi przełączał chód i bieg co chwilę (audyt A2). Osobny przycisk biegu odrzucony: prawa strona ma już przyciski kamery, a lewy kciuk i tak trzyma joystick. Jak cofnąć: `joyRunAt`, `joyWalkAt`, `runRamp` w `src/tuning.js`.

**Gest „wstecz” pauzuje grę:** przy starcie gry jeden dodatkowy wpis w historii przeglądarki, „wstecz” wraca na niego, pauzuje i dokłada go znowu. W menu „wstecz” działa normalnie. Wyjście z pełnego ekranu (Android) też pauzuje. Dotyk zaczęty w pasku 20 px przy lewej i prawej krawędzi nic nie robi (`T.edgeGuard`). Dodany manifest: po „Dodaj do ekranu głównego” gra startuje na pełnym ekranie, bez pasków i bez gestów krawędzi przeglądarki (iPhone: bez gestu Safari). Jak cofnąć: `trapBack` w `src/main.js`, `edgeGuard` w `tuning.js`.

**Zapis: co 30 s gry (`T.autosaveEvery`), przy ukryciu strony (z pauzą) i przy jej zamknięciu**, także w pauzie. Dlaczego: telefon potrafi wyrzucić kartę z grą w tle; najwyżej 30 s gry do powtórzenia. Zapis nigdy nie przerywa gry (bez `localStorage` zostaje w pamięci).

**„▶ KONTYNUUJ” w menu wskazuje ostatnio zapisaną kasetę**; znika po świadomym wyjściu („Menu główne”) i po zakończeniu. Zastępuje dawny powrót przez `sessionStorage` po utracie kontekstu (jedno rozwiązanie zamiast dwóch). Jak cofnąć: `setPlaying`/`playingSlot` w `src/save.js`.

**Utrata kontekstu WebGL:** gra czeka, aż przeglądarka odda obraz, i wraca do menu pauzy (gracz sam stuka „Wznów”). Stuknięcie w czarny ekran przed powrotem obrazu przeładowuje stronę (ostateczność, potem „Kontynuuj”).

**Przewinięcie bez zapisu zaczyna kasetę od początku nocy** (stan z chwili wczytania strony) zamiast przeładowania. Uszkodzona kaseta przy wczytaniu nie jest od razu nadpisywana (nadpisze ją dopiero autozapis po 30 s gry).

**„⏏ Menu główne” w pauzie i „Nowa taśma” na zajętej kasecie wymagają drugiego stuknięcia.** ❚❚ reaguje po podniesieniu palca na przycisku, nie na dotknięcie. Obrót telefonu do pionu pauzuje grę (z dźwiękiem).

**Zakończenie Aktu I jest zapisywane**; kaseta pokazuje się w menu jako „koniec Aktu I”, a po wczytaniu można chodzić dalej bez ponownego zakończenia. Dlaczego: wcześniej wczytana kaseta kończyła się znowu po kilku sekundach.

**13.12.2026: poprawki z niezależnego przeglądu v0.6.1.**
- „⏏ Menu główne” naprawdę kasuje „▶ KONTYNUUJ” (przeładowanie samo wywoływało zapis i przywracało znacznik).
- Krok sceny z błędem (brak dźwięku, punktu, tekstu) kończy scenę i trafia do dziennika; wcześniej otwarta scena blokowała radio, straszaki i zakończenie, także po wczytaniu.
- Czarny ekran po utracie obrazu przez pierwsze 3 s (od utraty i od powrotu do karty) czeka na powrót obrazu zamiast przeładowywać stronę po pierwszym stuknięciu.
- „Wstecz” wraca na wpis pułapki przez `history.forward()` zamiast dokładać nowy wpis bez stuknięcia (Chrome na Androidzie pomija takie wpisy, więc drugi „wstecz” wychodził ze strony).
- Menu pauzy reaguje po podniesieniu palca na przycisku (jak wybory), bo telefony nie wysyłają `click`, gdy drugi kciuk trzyma joystick; klawiatura dalej działa.
- „Wznów” wraca do pełnego ekranu na telefonie z Androidem, jeśli „wstecz” z niego wyszedł. Obrót do pionu pauzuje też na iOS starszym niż 14 (`addListener`).
- Zapis: przy pełnej pamięci gra czyta własny, nowszy zapis z tej sesji, nie starszy z `localStorage`. Raport w dzienniku da się zaznaczyć i skopiować palcem na iPhonie.
Jak cofnąć: każdą z osobna w `src/main.js`, `src/scenes.js`, `src/ui.js`, `src/save.js`.

**13.12.2026: czarny ekran po utracie obrazu mówi „Obraz zgasł. Gra jest zapisana. Dotknij, żeby wrócić”** (było „Dotknij, aby wznowić”; audyt, „Inne ważne”: czytelność). Dlaczego: gracz ma wiedzieć, że nic nie stracił, zanim stuknie. Jak cofnąć: `lost` w `src/content/pl.js`.

**13.12.2026: 📻 i 📓 reagują po podniesieniu palca na przycisku, jak ❚❚** (audyt, „Inne ważne”: sterowanie). Dlaczego: leżą w strefie rozglądania prawego kciuka; muśnięcie w przejściu otwierało notes albo powtarzało komunikat. Przyciski kamery (wizjer, REC, noktowizja) zostają „na dotknięcie”, bo są niżej i mają działać od razu. Jak cofnąć: pętla górnych przycisków w `src/input.js`.

**13.12.2026: obręcz joysticka idzie za kciukiem**, gdy ten odjedzie dalej niż 1,15 × próg biegu (audyt, „Inne ważne”: sterowanie). Dlaczego: kciuk, który przy długim marszu powoli odpływa, musiał potem wracać daleko, żeby przejść z biegu w chód. Teraz powrót do chodu to zawsze krótki ruch. Jak cofnąć / stroić: `joyFollow` w `src/tuning.js` (duża liczba, np. 99 = obręcz stoi).

**13.12.2026: dziennik zdarzeń w `localStorage` (50 wpisów, `src/log.js`).** Powtórzony ten sam wpis tylko zwiększa licznik (×38), więc błąd w każdej klatce albo zapis co 30 s nie zapycha dziennika. Najdłuższa klatka: wpis tylko przy nowym rekordzie powyżej 300 ms (kilka wpisów na sesję). Raport zawiera userAgent i rozmiar ekranu, nic więcej. Jak cofnąć: `log.js`, wywołania `log(...)` w `main.js`.

**13.12.2026: test wytrzymałości jako osobna komenda `npm run soak`**, nie część `npm run check` (trwa ~4 min; `check` zostaje krótkie). Asercje: geometrie +2, tekstury +1, zadania zegara +10, połączenia dźwięku +40 ponad stan z 3. minuty. Połączenia dźwięku liczy test sam (podmienia `connect`/`disconnect` w przeglądarce), bo Web Audio nie mówi, ile węzłów żyje. Jak cofnąć: usunąć `scripts/soak.js` i wpis w `package.json`.

**13.12.2026: jednorazowy dźwięk odłącza swoje węzły po wybrzmieniu** (`chain`/`play` w `src/audio.js`). Dlaczego: soak wykazał ~750 nowych połączeń na minutę gry; iPhone trzyma takie węzły w pamięci. Jak cofnąć: nie cofać.

**Panel debug dalej otwierają 3 stuknięcia w lewy górny róg** (audyt B10 proponował trudniejszy gest), bo Szymon ma z niego kopiować dziennik na telefonie. Do obserwacji w testach.

## 11.12.2026 (etap A2 „Silnik scenek”: wykonanie, gałąź etap-v0.6)

**Kolejność ze starymi zdarzeniami z `events.js`:** scena startuje dopiero, gdy krótkofalówka milczy, a w trakcie sceny nie odpala się dzwonek ani pogadanki ekipy. Scena „Też to słyszysz?” czeka na koniec sceny wejścia (flaga `entrance`) i startuje 6 m od drzwi sali, zanim same się otworzą (3 m). Dlaczego: demo nie może zepsuć Aktu I. Jak cofnąć: usunąć `if (ui.sceneBusy()) return;` w `events.js` i `radio.busy` w `scenes.js`.

**Punkty scen to lista `SPOTS` w `src/content/scenes.js`** (współrzędne jak na mapie debug), a nie znaczniki w kodzie. Dlaczego: Szymon dopisze nowy punkt bez szukania w kodzie.

**✋ i wybory są w tym samym miejscu** (prawa połowa, nad napisami, z lewej strony przycisków kamery), a nie nad przyciskami kamery, jak w planie. Nigdy nie widać ich naraz. Dlaczego: nad przyciskami kamery ✋ nachodził na napisy. Jak cofnąć: styl `#choices` w `index.html`.

**„Patrz na” wstrzymuje ruch i rozglądanie najwyżej na 1,5 s** (`T.scenes.lookMax`), potem sterowanie wraca samo.

**Zamiast wyzwalacza `event` jest flaga** (`flag: { entrance: true }`, ustawia ją `events.js` po scenie wejścia). Krok `do`, `repeat` i nagrania głosu zostają [propozycją] do etapu, który ich potrzebuje. Dlaczego: jedno pojęcie mniej, a flaga i tak przeżywa zapis.

**Po przeglądzie:** wybory i ✋ reagują na podniesienie palca na tym samym przycisku (nie na `click`, którego telefon nie wysyła, gdy drugi kciuk trzyma joystick); pole wyborów nie blokuje rozglądania; komunikaty radia z sali balowej czekają na koniec sceny; obrót „patrz na” nie liczy się jako odwrócenie się (dzwonek).

**Kwestie scen idą obok kolejki `radio.js`** (krótkofalówka 2.0 jest w v0.7). Scena startuje tylko przy ciszy w radiu, ale komunikat radia wywołany w trakcie sceny (np. po ujęciu) może nałożyć się na kwestię. Poprawka w v0.7.

## 11.12.2026 (etap A2 „Silnik scenek”: przygotowanie)

**A2 dostaje numer v0.6; dalsze etapy przesunięte o jeden** (v0.7 krótkofalówka i ekipa, v0.8 hotel, v0.9 monitor, v0.10 lalki, v0.11 akt I, v0.12 akt II, v0.13 prolog). Starsze wpisy w tym pliku używają starych numerów.

**Format scen: kroki po kolei** (kwestia, wybór z `then`/`next`, pauza, dźwięk, „patrz na”, „ręka”, akcja z argumentem, flagi, warunek `if`); teksty w `pl.js` pod nazwą sceny. Poprawiony po próbnym zapisie scen P2, 3 i 4 (`ETAP-SCENY.md` b). Jak cofnąć: nie dotyczy przed wykonaniem.

**Scena przerwana zapisem startuje od początku;** flagi z wyborów zostają. Dlaczego: najprostsze i nie da się zgubić wyboru.

**Stara treść (scena wejścia, dzwonek, 23:40, koniec Aktu I) zostaje w `events.js`** do etapów z nową treścią. Dlaczego: działa i jest przetestowana; przenosiny bez nowej treści to ryzyko bez zysku.

**Wybór przez radio w A2 to zwykły wybór z ikoną 📻;** „sięgnij po krótkofalówkę” dochodzi w v0.7 bez zmiany danych scen.

## 11.12.2026 (etap A1 „Porządki”: wykonanie, gałąź etap-v0.5)

**„Bombel budzi się” po wyjściu z sali → sam komunikat przez krótkofalówkę** („Pod podłogą coś chodzi…”) i autozapis, bez ruchu. Dlaczego: Akt I miał tu zwrot zależny od ruchu klauna; najprostsza wersja bez ruchu zostawia napięcie dźwiękiem. Jak cofnąć: zmienić beat `footsteps` w `src/events.js`.

**Ujęcie „Policz manekiny” i zwrot 23 → 24 usunięte;** koniec Aktu I wymaga 6 ujęć zamiast 7. Dlaczego: liczenie wymagało dostawiania lalki poza wzrokiem, czyli logiki widzenia, która w A1 znika. Jak cofnąć: historia gita (`src/events.js`, `src/shots.js` sprzed A1).

**Lalek jest 25, nie 26** (na mapie jest jeden znak `M`, nie dwa; drugi był w liście pomieszczeń). 23 siedzą na widowni, 2 stoją.

**Dron („pomruk” przy klaunie) usunięty razem z klaunami**: nic innego go nie używało. Wróci, jeśli będzie potrzebny do scen.

**Lalka stojąca na `C` blokuje przejście** (`C` przeniesione do znaków nieprzechodnich).

## 11.12.2026 (etap A1 „Porządki”: przygotowanie)

**Ręczna kamera (REC, noktowizja, ujęcia, notes) tymczasowo zostaje, bez baterii i bez limitu noktowizji.** Decyzja tymczasowa, **do potwierdzenia przez Szymona**.
Dlaczego: scenariusz zakłada tylko kamery statyczne, ale na ręcznej kamerze stoją dziś ujęcia, koniec Aktu I i zapis. Usunięcie jej w etapie sprzątania zostawiłoby grę bez celu do czasu monitora kamer.
Jak cofnąć: usunąć `src/camera-rec.js`, `src/shots.js` i przyciski 🎥 REC NV 📓 (`PLAN-PRZEBUDOWY.md` rozdz. 2). Najpóźniej razem z monitorem kamer.

**Stare kasety (zapis v1) są migrowane do v2, a nie zerowane.** Zmiana względem `PLAN-PRZEBUDOWY.md` rozdz. 1. Dlaczego: Szymon prosił, żeby stare kasety się wczytywały.

**Logika „widziany / niewidziany” znika razem z ruchem klaunów.** Lalki stoją, więc nic jej nie potrzebuje. Wróci w etapie lalek, jeśli zapadnie decyzja `DO-DECYZJI.md` nr 11 (kod w historii gita: `src/clowns.js`).

**Lalki-zastępniki: jeden prosty model, jeden `InstancedMesh`, 26 sztuk w miejscach klaunów.** Prawdziwe modele i stroje: etap lalek.

**Limit klatek: 30 na dotyku, 60 na komputerze** (`T.fpsCap`). Jak cofnąć: zmienić liczby w `tuning.js`.

## 11.12.2026 (dokumentacja: nowy kierunek)

**Źródłem prawdy jest `docs/SCENARIUSZ-ROBOCZY.md`; reszta dokumentów została do niego dopasowana.** Starsze wpisy niżej dotyczą poprzedniego kierunku i są historią.
Jak cofnąć: nie dotyczy (stare wersje dokumentów są w historii gita).

**Bryła hotelu: skrzydło (parter, piętro 1, strych) + korpus (parter, piętra 1–2, hol otwarty do dachu) + sala balowa na 2 kondygnacje.**
Dlaczego: scenariusz wymaga klatki „strych → piętro 1 → parter → piwnica” i jednocześnie piętra 2; to jedyny układ, w którym oba ustalenia są prawdziwe. Klatka przylega do holu, więc kamera w holu widzi, jak coś ściąga rannego w dół (scena 27).
Jak cofnąć: `DO-DECYZJI.md` nr 24, opcja B; poprawić `HOTEL.md` i `docs/hotel-projekt/rysuj.mjs`.

**Kamery: K1 hol (róg przy recepcji), K2 foyer przy drzwiach sali, K3 koniec korytarza pokoi dzieci na piętrze 1 (patrzy na klatkę), K4 róg składziku w piwnicy.** Wynika wprost z ustaleń scen 4d i 8a.

**Role ekipy {BAZA}, {PIWNICA}, {PIĘTRO} zamiast konkretnych postaci w scenach** [propozycja]. Dlaczego: skład wybiera gracz; role pozwalają napisać każdą scenę raz. Domyślnie 1 = {BAZA}, 2 = {PIWNICA}, 3 = {PIĘTRO}.

**Piętro 2: fiolet i ciemne drewno** (ustalenie z rozdz. 5 scenariusza ma pierwszeństwo przed wcześniejszą propozycją „granat”).

**Numeracja scen: P1–P6 (prolog) i 1–30 (hotel); pierwsza połowa kończy się na scenie 16 (balon).** Te same numery są na rzutach.

**Roadmapa: najpierw fundament (v0.5–v0.9: sceny, krótkofalówka i prowadzenie, piętra, monitor kamer, lalki), potem treść (v0.10 akt I, v0.11 akt II, v0.12 prolog).** Prolog na końcu, bo hotel to rdzeń gry, a prolog wymaga osobnych scen (biuro, ulica).
Jak cofnąć: zamienić kolejność v0.10–v0.12 w `PLAN-PRZEBUDOWY.md`.

## 10.12.2026 (v0.4)

**Gdzie jest ekipa (domyślny skład: postacie nr 1, 3, 6).**
- **Realizatorka (nr 1)** i **Kierowca (nr 6)** zostają przy busie przed hotelem. Drzwi zatrzasnęły się za reporterem; na zewnątrz próbują je otworzyć. Kierowca i tak nie chciał wchodzić (przesądny). Realizatorka prowadzi reportaż przez radio.
- **Dźwiękowiec (nr 3)** wszedł wcześniej tylnym wejściem od kuchni i rozkłada mikrofony na pierwszym piętrze. Słyszy rzeczy pierwszy (zgodnie z charakterem).
Dlaczego: na parterze nikogo nie widać (modele ekipy dopiero w v0.7), a fabularnie jest jasne, czemu. Rozdzielenie daje napięcie: dwoje „bezpiecznych” na zewnątrz, jeden w środku, którego słychać coraz ciszej.
Jak cofnąć: kwestie w `src/content/pl.js` (`radio.lines`) i `radio.squad`.

**Kwestie zapisane per postać (`lines[klucz][idPostaci]`), a sceny per rola w historii (`lead`, `inside`, `bus`).** Po prologu z wyborem ekipy wystarczy zmienić `squad` i dopisać kwestie pozostałych postaci.

**Głosy: lista `public/assets/voice/index.json` zamiast sprawdzania, czy plik istnieje.** Dlaczego: próba wczytania brakującego pliku daje błąd 404 w konsoli (i test go łapie). Dopóki nie ma nagrań, gra puszcza stłumiony, „sylabowy” szum radia + napisy.

**Zapis: 3 kasety; „Przewiń taśmę” po śmierci wczytuje ostatni autozapis tej kasety** (zastępuje dawny punkt kontrolny w pamięci). Autozapis: start, koniec sceny wejścia, każde ujęcie, pierwsze wyjście z sali balowej, 23:40, przy recepcji (najwyżej raz na minutę i tylko bez łowcy w pobliżu), wyjście do menu i zakończenie.
Zapis obejmuje: pozycję, kamerę (bateria, zapasy, licznik taśmy, zegar gry), ujęcia, flagi zdarzeń, odegrane wiadomości radia, klauny (pozycje, stany, pozy, głowy), manekin w holu, 24. widza, podniesione baterie, otwarte drzwi sali, Akt II.

**Autozapis nigdy przy łowcy w pobliżu** (w promieniu `clowns.senseDistance`) i nigdy poza zwykłą grą: zapis nie może „skazać” kasety. Po wczytaniu klauny stoją przez 10 s. Uszkodzona albo stara kaseta zaczyna się od nowa zamiast psuć grę; przy zmianie kształtu zapisu podbijamy `VERSION` w `src/save.js`.

**Nagrania głosów są dekodowane do Web Audio** (nie `<audio>`): działają na iPhonie po pierwszym dotknięciu, słuchają suwaka głośności i pauzy, przechodzą przez filtr radia.

**„Menu główne” w pauzie zapisuje (jeśli bezpiecznie) i przeładowuje stronę.** Dlaczego: najprostszy pewny sposób, żeby nowa gra lub inna kaseta zaczynały od czystego stanu.

**Ujęcie = cel w promieniu 12° od środka kadru, w zasięgu (3,5–12 m zależnie od celu), nic nie zasłania, REC przez 3 s.** W wizjerze pojawia się ramka, a pod nią czerwony pasek postępu. Strojenie: `shots` w `src/tuning.js`.

**Lista ujęć Aktu I:** drzwi wejściowe (po trzaśnięciu), recepcja i księga gości, plakat Wielkiego Otwarcia (ten przy sali balowej), zegar, bar, sala balowa, policzenie widowni. Ukryte: klaun w innym miejscu (Bombel poza swoim miejscem), odwrócony manekin w holu, „spojrzenie z widowni” (Bez tabliczki z głową obróconą do ciebie).

**Koniec Aktu I (na razie):** wszystkie 7 ujęć i zegar ≥ 23:50 → ostatnie wiadomości ekipy → „Ciąg dalszy nastąpi…”. O 23:59 koniec następuje zawsze. Zegar gry biegnie 10× szybciej niż realny, czyli od 21:30 do 23:50 mija ok. 14 minut.

**23:40:** Dźwiękowiec zaczyna mówić o świetle pod drzwiami 214, radio urywa się w pół słowa, 10 s ciszy, potem Realizatorka pyta zwyczajnie „Ile masz ujęć?”. Bez wyjaśnienia (FABULA pkt 9, STRACH.md: niedopowiedzenie).


## 10.12.2026 (v0.3)

**Bombel tymczasowo stoi na zapleczu przy kuchni (obok drzwi do piwnicy), nie w piwnicy.**
Dlaczego: polecenie Szymona. Piwnica to osobna mapa (v0.6), a rdzeń „patrz/nie patrz” trzeba sprawdzić już teraz. Zaplecze to korytarz przy kuchni, z drzwiami do piwnicy, więc fabularnie pasuje: „wyszedł z dołu”.
Jak cofnąć: przenieść znak `C` w `src/levels/ground.txt` (w v0.6 do mapy piwnicy).

**Bombel poluje dopiero po wyjściu z sali balowej** (pierwsze wyjście = wyzwalacz fabularny, zapisuje też punkt kontrolny). Wcześniej jest „czujny”: tylko zmienia pozę i obraca głowę, gdy nie patrzysz. Śmierć ma być rzadka (STRACH.md zasada 11).
Jak cofnąć: `bombelAwake` w `src/events.js`.

**„Bez tabliczki” w Akcie I tylko się odwraca** (czujny w sali). Poluje dopiero w Akcie II (flaga `clowns.act2` w `src/tuning.js` albo przycisk „Akt II” w trybie debug).

**Sala balowa to dobudówka na północ od holu: mapa urosła o 8 wierszy (44×32).** Wysokość 6 m (dwa piętra), galeria widowni na 3 m bez wejścia, scena z kurtyną. Ściany sali pożyczają tapetę holu (atlas ścian pełny), nad 3 m bez boazerii.

**Drzwi sali (`G`) otwierają się same, gdy podejdziesz** (po scenie wejścia), z długim skrzypieniem. Bez przycisku „ręka”; ten przyjdzie z interakcjami (v0.4+).

**Widownia: 22 manekiny + „Bez tabliczki” = 23. Dwudziesty czwarty siada na wolnym krześle**, gdy policzysz widownię kamerą, wyjdziesz i nie będzie cię przez 25 s. Liczenie: REC na widownię przez 3 s, wynik jako napis (szept reportera).

**Tabliczki na manekinach dekoracyjnych: 6 imion na 6 wariantów** (WESOŁY AUGUST, RUDY, PAN PIERROT, LUNA, MAŁY, GROSZEK), więc imiona się powtarzają. Dlaczego: manekiny dekoracyjne rysujemy instancjami (mało wywołań rysowania), a instancja nie może mieć własnego napisu. Kluczowe klauny mają unikalne tabliczki, „Bez tabliczki” nie ma żadnej.

**Klaun „widziany” = w kadrze kamery gracza (stożek widzenia = frustum kamery) i nic nie zasłania linii do głowy, piersi albo stóp** (ściany i zamknięte drzwi; meble i kolumny nie zasłaniają, ostrożnie na korzyść gracza). Ciemność nie ukrywa klauna: jeśli jest w kadrze, stoi.

**Atak: klaun-łowca na sąsiednim polu (≤ 1,3 m) i niewidziany.** Kamera upada, obraz się sypie, cisza, „KONIEC TAŚMY”, „Przewiń taśmę” wraca do punktu kontrolnego (start, koniec sceny wejścia, pierwsze wyjście z sali). Po przewinięciu klauny wracają na miejsca i przez 10 s stoją.

**Akt II świadomie łamie zasadę „nigdy nie widać ruchu”:** gdy nie nagrywasz, klaun może przeskoczyć na twoich oczach (GDD 6.1/6.4, STRACH.md zasada 4: „zasady, które się uczysz, a potem pękają”). W Akcie I nie rusza się nigdy, gdy widać choćby jego kawałek (kula 0,6 m wokół głowy, piersi i stóp, z marginesem na ramiona i czapki).

**Po skoku klaun czeka 0,7 s, zanim zaatakuje** (`clowns.attackDelay`), żeby gracz miał szansę się odwrócić. Gracz nie przechodzi przez klauny.

**Bliskość klauna** (do 7 m): zakłócenia obrazu (maks. 45%, żeby dało się go jeszcze zobaczyć), narastający pomruk, mruganie latarki.

**Straszaki z cooldownem 60–90 s:** dzwonek recepcji (po 2 odwróceniach w holu, po minucie gry, gdy nie patrzysz na ladę), manekin w holu zwrócony do ciebie po powrocie (stoi w holu od początku, plecami), liczenie widowni (23 → 24). Nr 12 (zakłócenia przy klaunie) działa cały czas.


## 10.12.2026 (v0.2)

**Wszystkie dźwięki z syntezy Web Audio, bez plików.**
Dlaczego: zero kwestii licencyjnych, zero pobierania (gra dalej waży ok. 160 kB), a dźwięki da się stroić liczbami. Nie pobierałem plików CC0 w tej sesji. Gdy będą lepsze nagrania, podmieniamy pojedyncze funkcje w `src/audio.js` (każdy dźwięk to osobna funkcja) i wpisujemy pliki do `docs/ASSETS.md`.
Jak cofnąć: nie dotyczy.

**Muzyka z sali balowej to nasz własny walc (8 taktów, a-moll), przepuszczony przez „gramofon” (wąskie pasmo, trzaski, falowanie tonu).** Pozytywka w menu to osobna, krótka melodia, lekko rozstrojona.

**Baterie: podniesiona bateria jest zapasowa i wkłada się sama, gdy obecna się wyczerpie.**
Dlaczego: zero dodatkowych przycisków na telefonie. Jeśli kamera już zgasła, nowa bateria od razu ją ożywia.
Jak cofnąć: `addBattery` w `src/camera-rec.js`.

**Zużycie baterii się sumuje: REC = 1×, NV = 3×, oba naraz = 4×.** Pełna bateria = 300 s nagrywania. Strojenie: `camera` w `src/tuning.js`.

**Noktowizja rozjaśnia świat (światło otoczenia ×6) i barwi obraz na zielono w shaderze.**
Dlaczego: noktowizja ma pokazywać to, czego nie widać latarką (GDD 6.1). Strojenie: `nvAmbient`.

**Efekt VHS to jeden shader na obrazie niskiej rozdzielczości; nakładki CSS usunięte.**
Dlaczego: tańsze niż warstwy CSS w pełnej rozdzielczości, a efekt może zależeć od baterii i „zakłóceń” (API `camcorder.disturbance` dla klaunów w v0.3). Render do bufora sRGB, żeby ciemne partie nie miały pasów.

**Kalibracja jasności = krzywa gamma w shaderze (0,6–1,8), zapis w localStorage.** Gra działa też bez zapisu.

**Drzwi wejściowe (`W`) są zawsze nieprzekraczalne.** Na starcie otwarte (widać noc i latarnię), ale wyjść się nie da: jeśli gracz cofa się do drzwi, scena odpala się wcześniej i drzwi trzaskają mu przed nosem.

**Scena wejścia (s od trzaśnięcia): 0 huk, wstrząs, mruganie latarki, wibracja · 2,5 walc zza drzwi sali balowej (15 s) · 19 drapanie za ścianą po lewej, przesuwa się do przodu (6 s) · 26 cisza totalna, nawet wiatr (5 s) · potem budynek powoli wraca.** Wiatr i morze po trzaśnięciu są stłumione (jesteśmy w środku). Czasy w `entrance` w `src/tuning.js`.

**Dywan (`~`) w korytarzu służbowym i biurze.** Potrzebny do kroków „dywan”. Ściany dywanu pożyczają styl parkietu (atlas ścian był pełny).

## 10.12.2026 (v0.1)

**Parter większy niż w prompcie: 44×24 zamiast ok. 40×20.**
Dlaczego: w 40×20 nie mieściły się wszystkie wymagane pomieszczenia (wiatrołap, hol, bar, jadalnia, kuchnia, zaplecze, schody, winda, sala balowa) razem z pętlami i ślepymi zaułkami.
Jak cofnąć: wyciąć kolumny/wiersze w `src/levels/ground.txt` (np. wschodnie skrzydło x 33–43).

**Sala balowa jest za drzwiami na północ od holu, ale w v0.1 jest pełną ścianą (`#`).**
Dlaczego: w SWIAT.md to osobna dobudówka na 2 piętra, budujemy ją w v0.6.
Jak cofnąć: nie dotyczy, w v0.6 sala trafi do osobnej mapy.

**Tekstury tylko generowane w kodzie (canvas), w dwóch atlasach 512×512.**
Dlaczego: zero plików do pobrania, zero kwestii licencyjnych, a cały poziom rysuje się w 4–6 wywołaniach rysowania. Ściany: komórki 64×168 px (1 m × 3 m), podłogi i rekwizyty: 64×64 px.
Jak cofnąć: podmienić funkcje rysujące w `src/textures.js` na wczytywanie obrazków.

**Styl ścian wynika z podłogi pomieszczenia.**
Dlaczego: Szymon edytuje tylko jeden znak podłogi, a ściany same dopasowują tapetę, boazerię, kafle albo lamperię. Prostsza mapa.
Jak cofnąć: dodać osobne znaki ścian w `src/level.js` (`WALLS`, wybór komórki).

**Szum VHS i winieta w CSS (tymczasowo, do v0.2).**
Dlaczego: najprostsze na start. Po przeglądzie kodu: warstwy CSS mają koszt (kompozycja w pełnej rozdzielczości ekranu), więc usunąłem tryb mieszania i animację tła (teraz tylko przesunięcie). W v0.2 zastąpi je jeden shader na obrazie niskiej rozdzielczości.
Jak cofnąć: `#vhs` i `#vignette` w `index.html`.

**Bieg na telefonie: palec dalej niż 1,3 × promień joysticka (obręcz robi się pomarańczowa).**
Dlaczego: „mocne wychylenie = bieg” z GDD. Próg wyżej niż krawędź joysticka, żeby przypadkiem nie biegać w horrorze.
Jak cofnąć / stroić: `joyRunAt` w `src/tuning.js`.

**Krzesła, stoły, kolumny i stołki jako InstancedMesh, reszta scalona z podłogą.**
Dlaczego: budżet wywołań rysowania (cel < 100, mamy 4–6).
Jak cofnąć: nie ma potrzeby.

**Ciemność: latarka 22, światło otoczenia 1,9 (niebieskie), mgła 0,1.**
Dlaczego: po pierwszych zrzutach było za ciemno („ciemno, ale czytelnie” w STRACH.md). Szymon może stroić w `src/tuning.js`, a w trybie debug jest przełącznik „Jasno”.
Jak cofnąć: wartości `flashlight`, `ambient`, `fog` w `src/tuning.js`.

**Drzwi sali balowej z pionowymi szybami zamiast okrągłych okienek.**
Dlaczego: dwa okrągłe okienka nad łańcuchem układały się w komiczną twarz z wąsem.
Jak cofnąć: `ballroom` w `src/textures.js`.

**Nieznane znaki na mapie stają się ścianą + błąd w konsoli.**
Dlaczego: literówka albo spacja w mapie nie może zrobić dziury w ścianie hotelu; `npm run check` od razu ją wyłapie (błąd konsoli).
Jak cofnąć: `parseMap` w `src/level.js`.

**Atlas ścian jest pełny (24 z 24 komórek).**
Nowy styl podłogi = 4 nowe komórki ścian, więc trzeba będzie powiększyć komórki albo dodać drugi atlas. Zapisane, żeby nie zaskoczyło.

**Tryb autonomiczny: scalanie bez PR, prosto do `main` z tagiem `v0.X`.**
Dlaczego: polecenie Szymona (KROK A). Opisane w `CLAUDE.md`.
Jak cofnąć: wrócić do PR-ów (sekcja „Tryb autonomiczny” w `CLAUDE.md`).
