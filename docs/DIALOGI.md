# Dialogi gry

1. To są wszystkie kwestie, wybory gracza i napisy na przycisku ✋, scena po scenie, w kolejności z gry.
2. Zmieniaj tylko słowa między dwukropkiem a nawiasem kwadratowym na końcu linii.
3. Nawiasów kwadratowych, na przykład `[office_boss.bars]`, nie zmieniaj i nie usuwaj żadnej linii: po nich gra poznaje, gdzie wstawić tekst.
4. Kwestia musi zostać w jednej linii i mieć najwyżej 120 znaków (wybór gracza 40, napis na przycisku ✋ 24).
5. Na koniec zapisz plik i wpisz w terminalu `npm run dialogi:wczytaj`: jeśli coś jest nie tak, zobaczysz numer linii, a gra zostanie bez zmian.

**Słowa w klamrach** gra zamienia na imię osoby, która akurat jest w bazie, w piwnicy albo na piętrze. Dla piętra: `{pietro}` = Tomek, `{pietro kogo}` = Tomka, `{pietro kim}` = z Tomkiem, `{pietro o}` = wołanie „Tomek!”, `{pietro go|ją}` = pierwsze słowo dla mężczyzny, drugie dla kobiety. Tak samo `{baza}` i `{piwnica}`. `{seer}` to osoba, która widziała dziecko na korytarzu (tylko w tamtej scenie i później).

**Kto mówi:** „OSOBA W BAZIE”, „OSOBA OD PIWNICY” i „OSOBA OD PIĘTRA” to ta osoba z ekipy, która dostała to zadanie. „MAGDA albo TOMEK” znaczy: mówi pierwsza z nich, która jest w ekipie i nie odezwała się przed chwilą. Taką kwestię może więc powiedzieć i kobieta, i mężczyzna: unikaj w niej słów typu „byłam” i „widziałem”.

**Wybory gracza:** wybrane zdanie Nowak mówi na głos, zanim ktoś mu odpowie. Wybór z dopiskiem „czynność, bez słów” to coś, co robi, a nie mówi.


## 1. Biuro (`office_boss`)

Co się dzieje: Szef wchodzi bez pukania. Jego twarzy nigdy nie widać.

- SZEF: Widziałeś słupki? Bo ja widziałem. Przegrywamy z powtórką serialu. [office_boss.bars]
- SZEF: Potrzebuję bomby. Czegoś, o czym w poniedziałek będzie gadał cały kraj. [office_boss.bomb]
- GRACZ WYBIERA:
  - wybór 1: Dam ci coś na poniedziałek. [office_boss.loyal]
  - wybór 2: Ludzie robią, co mogą. [office_boss.cold]
  - wybór 3 (czynność, bez słów): (zaciągnij się i milcz) [office_boss.silent]
- SZEF: Chcę to dzisiaj. [office_boss.want]
- TY (NOWAK): Nie dzisiaj. Żona już się do mnie nie odzywa. Miałem odebrać małą od teściowej. Godzinę temu. [office_boss.tonight]
- SZEF: Każdy ma jakąś małą. [office_boss.small]

## 2. Biuro (`office_bomb`)

Co się dzieje: W radiu mówią o pożarze. Szef każe sfałszować nawiedzenie.

- RADIO: …dwa tygodnie po tragedii w Hotelu X. [office_bomb.news1]
- RADIO: W noc sylwestrową, podczas balu karnawałowego, w pożarze sali balowej zginęły dzieci ze szkolnej wycieczki. [office_bomb.news2]
- RADIO: Policja nadal prowadzi śledztwo. Przyczyna pożaru nie jest… [office_bomb.news3]
- SZEF: No i masz. Zbieraj ekipę. I zabierasz się za to. [office_bomb.crew]
- SZEF: Policja milczy, nikt nie ma zdjęć ze środka. Wchodzicie, rozstawiacie kamery. [office_bomb.plan]
- SZEF: Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie. Szmery, cienie, znaki na ścianach. Do rana ma być bomba. [office_bomb.ghosts]
- GRACZ WYBIERA:
  - wybór 1: Tam zginęły dzieci. [office_bomb.children]
    - SZEF: Właśnie dlatego. [office_bomb.because]
  - wybór 2: Jeszcze dziś? [office_bomb.when]

## 3. Biuro (`office_slam`)

Co się dzieje: Szef wychodzi, trzaska drzwiami i krzyczy zza ściany.

- SZEF (zza ściany): DZISIAJ! [office_slam.today]

## 4. Biuro (`office_phone`)

Co się dzieje: Dzwoni telefon: żona. Można odebrać albo nie.

- PRZYCISK ✋: Odbierz [office_phone.hand]
- ŻONA (w słuchawce): Siedzi w kurtce przy drzwiach. Od godziny. [office_phone.coat]
- TY (NOWAK): Muszę zostać. Tylko dziś. [office_phone.stay]
- ŻONA (tylko napis): (odkłada słuchawkę) [office_phone.hangs]

## 5. Biuro (`office_crew`)

Co się dzieje: Pora zebrać ekipę. Zadanie: popatrzeć na monitor.

- PRZYCISK ✋: Popatrz na monitor [office_crew.screen]

## 6. Biuro, telefon (`office_call_ewa`)

Co się dzieje: Rozmowa z Ewą. Nie ma z kim zostawić dziecka.

- EWA (w słuchawce): Dzisiaj? Nie mam go z kim zostawić… [office_call_ewa.today]
- GRACZ WYBIERA:
  - wybór 1: Weź go ze sobą. [office_call_ewa.bring]
    - EWA (w słuchawce): …Dobra. Ale jak będzie marudził, to twoja wina. [office_call_ewa.fine]
  - wybór 2: Znajdź kogoś, masz godzinę. [office_call_ewa.find]
    - EWA (w słuchawce): Nie mam nikogo. Wezmę go. [office_call_ewa.nobody]

## 7. Biuro, telefon (`office_call_magda`)

Co się dzieje: Rozmowa z Magdą. Od roku nie pije.

- MAGDA (w słuchawce): Spalony hotel w nocy? I tak nie miałam planów. [office_call_magda.plans]
- GRACZ WYBIERA:
  - wybór 1: Dasz radę? [office_call_magda.manage]
    - MAGDA (w słuchawce): Pytasz o hotel czy o mnie? [office_call_magda.about_me]
  - wybór 2: Potrzebuję cię. [office_call_magda.need]
    - MAGDA (w słuchawce): Dawno nikt mi tego nie mówił. [office_call_magda.long_ago]

## 8. Biuro, telefon (`office_call_tomek`)

Co się dzieje: Rozmowa z Tomkiem. Nie chce jechać.

- TOMEK (w słuchawce): …A mogę odmówić? [office_call_tomek.refuse]
- GRACZ WYBIERA:
  - wybór 1: Możesz. [office_call_tomek.may]
    - TOMEK (w słuchawce): Dziękuję. [office_call_tomek.thanks]
  - wybór 2: Szef pyta o etaty, Tomek. [office_call_tomek.jobs]
    - TOMEK (w słuchawce): …Rozumiem. Będę. [office_call_tomek.coming]

## 9. Biuro, telefon (`office_call_zbyszek`)

Co się dzieje: Rozmowa ze Zbyszkiem. Rok do emerytury.

- ZBYSZEK (w słuchawce): Hotel X? Byłem tam. Na otwarciu. [office_call_zbyszek.opening]
- GRACZ WYBIERA:
  - wybór 1: I jak było? [office_call_zbyszek.how]
    - ZBYSZEK (w słuchawce): Złoto. Dużo złota. Dobra, będę. [office_call_zbyszek.gold]
  - wybór 2: Jesteś trzeźwy? [office_call_zbyszek.sober]
    - ZBYSZEK (w słuchawce): Jest piątek, szefie. Będę. [office_call_zbyszek.friday]

## 10. Biuro, telefon (`office_call_pawel`)

Co się dzieje: Rozmowa z Pawłem. Jest chory i nie pojedzie.

- PAWEŁ (w słuchawce): (kaszel) Szefie, mam czterdzieści stopni. Dziś nie dam rady. [office_call_pawel.fever]

## 11. Biuro (`office_note`)

Co się dzieje: Z monitora spadła żółta kartka. Można ją podnieść albo zostawić.

- GRACZ WYBIERA:
  - wybór 1 (czynność, bez słów): Podnieś kartkę [office_note.take]
  - wybór 2 (czynność, bez słów): Zostaw ją [office_note.leave]

## 12. Ulica (`street_snow`)

Co się dzieje: Początek drogi do hotelu. Wszyscy brną w śniegu.

- MAGDA albo ZBYSZEK albo TOMEK: Ale najebało tego śniegu. [street_snow.q]
- TOMEK albo EWA albo ZBYSZEK, każdy po swojemu:
  - TOMEK: Mam go już w butach. [street_snow.a.tomek]
  - EWA: Dzisiaj nawet pługi mają wolne. [street_snow.a.ewa]
  - ZBYSZEK: To jest śnieg? W siedemdziesiątym dziewiątym był śnieg. [street_snow.a.zbyszek]

## 13. Ulica (`street_lighter`)

Co się dzieje: Ktoś z ekipy prosi o ogień.

- ZBYSZEK albo MAGDA: Ma ktoś ogień? Moja zdechła. [street_lighter.q]
- GRACZ WYBIERA:
  - wybór 1: Trzymaj. [street_lighter.give]
    - TA SAMA OSOBA: Ratujesz życie. [street_lighter.thanks]
  - wybór 2: Rzuciłem. [street_lighter.quit]
    - TA SAMA OSOBA: Taa. Cały pokój ci się dymi. [street_lighter.smell]

## 14. Ulica (`street_plan`)

Co się dzieje: Nowak sprawdza sprzęt: co jest w torbie i skąd wezmą prąd.

- TY (NOWAK): Kamery masz? [street_plan.cams]
- ZBYSZEK albo MAGDA, każdy po swojemu:
  - ZBYSZEK: Cztery, magnetofon i akumulator. Plecy mi wysiadają. [street_plan.four.zbyszek]
  - MAGDA: Cztery, magnetofon i akumulator. Ręka mi zaraz odpadnie. [street_plan.four.magda]
- TOMEK albo EWA: Po co akumulator? [street_plan.why]
- TY (NOWAK): Tam nie ma prądu. W ochronie za recepcją są stare monitory, podepniemy się. [street_plan.power]

## 15. Ulica (`street_plan2`)

Co się dzieje: Druga część planu: krótkofalówki i spray w kieszeni.

- TY (NOWAK): Będziemy się rozdzielać, więc każdy ma krótkofalówkę. A spray? [street_plan2.radios]
- ZBYSZEK albo MAGDA: W kieszeni. Szef chce znaków na ścianach, będzie miał znaki. [street_plan2.ghosts]

## 16. Ulica (`street_boss`)

Co się dzieje: Rozmowa o szefie.

- TOMEK albo EWA: Szef pewnie już w domu. Pod kocem. [street_boss.q]
- MAGDA albo ZBYSZEK, każdy po swojemu:
  - MAGDA: On nawet nie wie, jaki dziś dzień. [street_boss.a.magda]
  - ZBYSZEK: Mój szósty szef. Każdy siedzi pod kocem. [street_boss.a.zbyszek]

## 17. Ulica (`street_self`)

Co się dzieje: Ktoś mówi coś o sobie.

- EWA albo TOMEK albo MAGDA, każdy po swojemu:
  - EWA: Mały został u sąsiadki. W ostatniej chwili się zlitowała. [street_self.q.ewa]
  - TOMEK: Chcę zdążyć zadzwonić do szpitala. [street_self.q.tomek]
  - MAGDA: Rok temu o tej porze… Nieważne. Zimno. [street_self.q.magda]
- TOMEK (gdy Tomek usłyszał o etatach): Skoro już muszę tu być. [street_self.forced.tomek]

## 18. Ulica, zakręt (`street_corner`)

Co się dzieje: Za rogiem bloki się kończą.

- MAGDA albo TOMEK albo EWA: Kto stawia hotel na takim zadupiu? [street_corner.q]
- ZBYSZEK albo TOMEK, każdy po swojemu:
  - ZBYSZEK: Ktoś, kto dostał ziemię za grosze. [street_corner.a.zbyszek]
  - TOMEK: Ktoś, kto chciał przyoszczędzić. [street_corner.a.tomek]

## 19. Ulica (`street_hotel`)

Co się dzieje: Z mgły wychodzi hotel.

- TY (NOWAK): To chyba tu. [street_hotel.here]
- TOMEK albo ZBYSZEK albo MAGDA: …Nie. To na pewno tu. [street_hotel.sure]

## 20. Ulica (`street_back`)

Co się dzieje: Ktoś z ekipy chce zawracać.

- MAGDA albo EWA albo TOMEK: Wracamy. Powiemy, że było zamknięte. [street_back.q]
- GRACZ WYBIERA:
  - wybór 1: Szef mnie za to wywali. [street_back.fired]
    - TA SAMA OSOBA: Nas też. Dobra, chodź. [street_back.fired_a]
  - wybór 2: Godzina i nas nie ma. [street_back.hour]
    - TA SAMA OSOBA: Trzymam cię za słowo. [street_back.hour_a]
  - wybór 3: Też bym wolał do domu. [street_back.home]
    - TA SAMA OSOBA: No to wchodźmy, zanim zamarzniemy. [street_back.home_a]

## 21. Brama (`fence_gate`)

Co się dzieje: Znicze i maskotki przy zamkniętej bramie. Gracz wybiera, którędy wejść.

- MAGDA albo TOMEK: Zamknięte. Musimy tu jakoś wejść. [fence_gate.shut]
- EWA albo TOMEK: Górą się da. [fence_gate.top]
- ZBYSZEK albo TOMEK: Siatka ledwo się trzyma. [fence_gate.mesh]
- MAGDA albo TOMEK: Z tyłu są dostawy. [fence_gate.rear]
- GRACZ WYBIERA:
  - wybór 1: Przez płot. [fence_gate.over]
    - (dalej: scena `fence_a`)
  - wybór 2: Tniemy siatkę. [fence_gate.cut]
    - (dalej: Wejście bokiem, przez przeciętą siatkę. Bez słów.)
  - wybór 3: Od tyłu, przez dostawy. [fence_gate.back]
    - (dalej: scena `fence_c`)
- INNY NAPIS W TEJ SCENIE: Gdzie idziesz? Tędy! [fence_gate.here]

## 22. Brama (`fence_a`)

Co się dzieje: Wejście górą, przez bramę. Ktoś kaleczy sobie rękę.

- MAGDA albo EWA albo TOMEK: Ała! Kurwa, kostka! [fence_a.cut]
- ZBYSZEK albo TOMEK albo EWA: Pokaż. [fence_a.show]
- MAGDA albo EWA albo TOMEK: Nic mi nie jest. [fence_a.fine]
- ZBYSZEK: Podsadźcie dziadka. [fence_a.lift]

## 23. Brama dostaw (`fence_c`)

Co się dzieje: Wejście od tyłu. Kłódkę otwiera się wytrychem.

- MAGDA: Nie pytaj, skąd umiem. [fence_c.ask]
- EWA albo ZBYSZEK albo TOMEK: Ona w ogóle była zamknięta? [fence_c.locked]

## 24. Hol (`enter_hall`)

Co się dzieje: Drzwi zatrzaskują się za ekipą.

- ZBYSZEK albo MAGDA: Przeciąg. [enter_hall.draught]
- EWA albo TOMEK: Jaki przeciąg? Przecież nie wieje. [enter_hall.wind]
- GRACZ WYBIERA:
  - wybór 1: Sprawdźmy je. [enter_hall.check]
    - (dalej: scena `door_try`)
  - wybór 2: Zostaw. Do roboty. [enter_hall.leave]
    - (dalej: Gracz zostawia drzwi w spokoju. Bez słów.)

## 25. Wiatrołap (`door_try`)

Co się dzieje: Gracz szarpie drzwi, potem dwie osoby napierają barkami, trzy uderzenia. Kto nie stuka, słyszy ponaglenia.

- PRZYCISK ✋: Szarpnij za klamkę [door_try.hand]
- TOMEK albo ZBYSZEK: Zacięło się. Musimy spróbować je wyważyć. [door_try.jammed]
- TA SAMA OSOBA: Na trzy. [door_try.three]
- PRZYCISK ✋: Naprzyj barkiem [door_try.push]
- TA SAMA OSOBA (gdy gracz długo nic nie robi): No dalej. Razem ze mną. [door_try.hurry]
- PRZYCISK ✋: (ta sama kwestia co wyżej, „Naprzyj barkiem”)
- TA SAMA OSOBA (gdy gracz długo nic nie robi): Jeszcze raz! [door_try.again]
- PRZYCISK ✋: (ta sama kwestia co wyżej, „Naprzyj barkiem”)
- TA SAMA OSOBA (gdy gracz długo nic nie robi): Puszcza! Jeszcze raz! [door_try.once]
- TA SAMA OSOBA: Stary mechanizm. Zaklinowało się na amen. [door_try.stuck]

## 26. Wiatrołap (`door_tug`)

Co się dzieje: Gracz wraca do drzwi i szarpie jeszcze raz. Można to powtarzać do końca gry.

- PRZYCISK ✋: Szarpnij za klamkę [door_tug.hand]

## 27. Hol, okno (`window_plan`)

Co się dzieje: Ekipa znajduje całe okno: tędy się wyjdzie.

- MAGDA albo TOMEK: Jest okno. Najwyżej wyjdziemy oknem. [window_plan.window]
- ZBYSZEK albo EWA albo TOMEK: Jebać to. Rozstawiamy kamery, a wyjście się znajdzie. [window_plan.work]

## 28. Hol (`hall_talk`)

Co się dzieje: Latarki chodzą po złocie, żyrandolu i zaklejonych wrotach.

- MAGDA albo ZBYSZEK: O kurwa. Ale luksus. [hall_talk.luxury]
- ZBYSZEK albo TOMEK, każdy po swojemu:
  - ZBYSZEK: Tyle złota i ani jednego sprawnego grzejnika. [hall_talk.gold.zbyszek]
  - TOMEK: Kto to wszystko odkurzał? [hall_talk.gold.tomek]
- EWA albo TOMEK: Tu zginęły dzieci. Dwa tygodnie temu. [hall_talk.children]
- MAGDA albo TOMEK albo ZBYSZEK: Dobra. Robimy swoje i do domu. [hall_talk.home]

## 29. Recepcja (`tape`)

Co się dzieje: Właściciel torby stawia ją na ladzie i wyjmuje magnetofon. Kaseta miała być pusta, a gra. Potem spray z kieszeni.

- EWA albo TOMEK: Kurwa! Co to jest?! [tape.what]
- ZBYSZEK albo MAGDA: To nie moje. Ta kaseta miała być pusta. [tape.not_mine]
- TA SAMA OSOBA: Dobra. Podłożymy pod nagranie. Szef chciał duchów. [tape.calm]
- TA SAMA OSOBA: A tym machniemy jakiś znak na ścianie. Pentagram albo coś. [tape.spray]
- TOMEK albo EWA, każdy po swojemu:
  - TOMEK: Ja tego nie maluję. I wy też nie powinniście. [tape.no.tomek]
  - EWA: Tu zginęły dzieci. Serio chcecie po tym mazać? [tape.no.ewa]
- GRACZ WYBIERA:
  - wybór 1: Malujemy. Taka robota. [tape.paint]
    - (dalej: Ekipa maluje znak na ścianie. Bez słów.)
  - wybór 2: Nie. Bez tego. [tape.leave]
    - (dalej: Spray wraca do kieszeni, nikt nic nie maluje. Bez słów.)

## 30. Hol (`tune_talk`)

Co się dzieje: Po znaku albo po odmowie: ktoś wraca do melodii z pustej kasety.

- EWA albo TOMEK: Skąd się wzięła melodia na pustej kasecie? [tune_talk.where]
- ZBYSZEK albo MAGDA, każdy po swojemu:
  - ZBYSZEK: Nie wiem. Sam ją dziś odpakowałem z folii. [tune_talk.foil.zbyszek]
  - MAGDA: Nie wiem. Sama ją dziś odpakowałam z folii. [tune_talk.foil.magda]
- TOMEK albo MAGDA albo EWA, każdy po swojemu:
  - TOMEK: Dziwne to jest. [tune_talk.odd.tomek]
  - EWA: To jest bardzo dziwne. [tune_talk.odd.ewa]
  - MAGDA: Dziwne to jest. [tune_talk.odd.magda]
- TY (NOWAK): Rozstawiamy kamery i spadamy stąd. [tune_talk.quick]

## 31. Hol (`radio_test`)

Co się dzieje: Jedna osoba odchodzi i sprawdza krótkofalówki. Gracz odpowiada przyciskiem 📻.

- MAGDA albo TOMEK albo ZBYSZEK (z bliska albo przez radio): Raz, dwa. Słychać mnie? [radio_test.test]
- EWA albo ZBYSZEK albo TOMEK albo MAGDA (gdy gracz długo nic nie robi): Nowak, radio ci miga. [radio_test.remind]
- TY (NOWAK) (gdy gracz odpowiedział przez krótkofalówkę, z bliska albo przez radio): Słychać. [radio_test.yes]
- MAGDA albo TOMEK albo ZBYSZEK (gdy gracz odpowiedział przez krótkofalówkę, z bliska albo przez radio), każdy po swojemu:
  - MAGDA: Ciebie też. Nawet bez radia. [radio_test.joke.magda]
  - TOMEK: Ciebie też. W stereo. [radio_test.joke.tomek]
  - ZBYSZEK: No. Droższe niż mój pierwszy samochód, a działa. [radio_test.joke.zbyszek]
  - EWA: Ciebie też. Nawet za dobrze. [radio_test.joke.ewa]

## 32. Hol (`split`)

Co się dzieje: Gracz wybiera, kto pójdzie sam do piwnicy.

- GRACZ WYBIERA OSOBĘ, Nowak mówi jej imię, a ona odpowiada:
  - TY (NOWAK): Ewa, piwnica. [split.call_ewa]
    - EWA: Jasne. Samotna matka do piwnicy. [split.ewa]
  - TY (NOWAK): Magda, piwnica. [split.call_magda]
    - MAGDA: Zawsze chciałam zobaczyć hotel od zaplecza. [split.magda]
  - TY (NOWAK): Tomek, piwnica. [split.call_tomek]
    - TOMEK: …Dobra. Tylko mówcie do mnie przez radio. [split.tomek]
  - TY (NOWAK): Zbyszek, piwnica. [split.call_zbyszek]
    - ZBYSZEK: Trzydzieści jeden lat i znowu piwnica. [split.zbyszek]

## 33. Recepcja (`tape_look`)

Co się dzieje: Po melodii zza wrót gracz ogląda magnetofon na ladzie.

- PRZYCISK ✋: Magnetofon [tape_look.hand]
- TY (NOWAK): Szpulki stoją. Lampka się nie świeci. [tape_look.off]

## 34. Recepcja (`guestbook`)

Co się dzieje: Księga gości. Można do niej zajrzeć, kiedy się chce.

- PRZYCISK ✋: Księga gości [guestbook.hand]
- TY (NOWAK): Ostatni wpis: 31 grudnia 1999. „Wycieczka szkolna, bal karnawałowy, 24 osoby”. [guestbook.last]
- TY (NOWAK): Pod spodem ktoś dopisał dziecięcym pismem: „Wrócimy”. [guestbook.below]

## 35. Baza (`computer_on`)

Co się dzieje: Gracz podłącza akumulator pod stołem.

- PRZYCISK ✋: Podłącz akumulator [computer_on.hand]

## 36. Baza (`program_on`)

Co się dzieje: Gracz uruchamia monitor z czterema kamerami.

- PRZYCISK ✋: Uruchom monitor [program_on.hand]

## 37. Baza, monitor (`cams_online`)

Co się dzieje: Kamery zapalają się po kolei. Przy każdej ktoś z ekipy poprawia obiektyw. Gracz stuka w obraz i zalicza go. Na końcu ktoś chodzi po korytarzu przed trójką.

- OSOBA W BAZIE (z bliska albo przez radio), każdy po swojemu:
  - EWA: Jedynka stoi. Hol w kadrze. [cams_online.k1.ewa]
  - MAGDA: Jedynka stoi. Złoto aż kapie. [cams_online.k1.magda]
  - ZBYSZEK: Jedynka stoi. Hol, ostro. [cams_online.k1.zbyszek]
- OSOBA W BAZIE (gdy gracz długo nic nie robi): Nowak, jedynka. Stuknij w obraz i sprawdź. [cams_online.tap]
- OSOBA W BAZIE (gdy ekipa namalowała znak, z bliska albo przez radio): Znak wygląda jak prawdziwy. [cams_online.sign]
- OSOBA OD PIWNICY (z bliska albo przez radio), każdy po swojemu:
  - EWA: Czwórka stoi. Kurz i pusto. [cams_online.k4.ewa]
  - TOMEK: Czwórka stoi. Piwnica jak piwnica. [cams_online.k4.tomek]
  - MAGDA: Czwórka stoi. Pusto i brudno. [cams_online.k4.magda]
  - ZBYSZEK: Czwórka stoi. Pusta piwnica. [cams_online.k4.zbyszek]
- OSOBA OD PIWNICY (gdy gracz długo nic nie robi): Czwórka czeka. Stuknij, zobacz, jak wygląda. [cams_online.tap4]
- OSOBA OD PIWNICY (z bliska albo przez radio), każdy po swojemu:
  - EWA: Dwójka patrzy na wrota sali. [cams_online.k2.ewa]
  - TOMEK: Dwójka stoi. Niestety, na wrota. [cams_online.k2.tomek]
  - MAGDA: Dwójka stoi. Wrota i taśma gratis. [cams_online.k2.magda]
  - ZBYSZEK: Dwójka stoi. Wrota sali, ostro. [cams_online.k2.zbyszek]
- OSOBA OD PIWNICY (gdy gracz długo nic nie robi): Szefie, dwójka. Stuknij i powiedz, czy ostro. [cams_online.tap2]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Trójka wisi. Widać mnie? [cams_online.k3]
- GRACZ WYBIERA:
  - wybór 1: Widzę cię. [cams_online.see]
    - OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
      - TOMEK: To dobrze. Głupio tu tak stać samemu. [cams_online.good.tomek]
      - MAGDA: No i dobrze. Drugi raz się nie czeszę. [cams_online.good.magda]
      - ZBYSZEK: No. Całe życie za kamerą, a teraz przed. [cams_online.good.zbyszek]
  - wybór 2: Pomachaj. [cams_online.wave]
    - OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
      - TOMEK: Macham. Jak na weselu u kuzyna. [cams_online.waving.tomek]
      - MAGDA: Macham. Pozdrawiam całą redakcję i pana kierownika. [cams_online.waving.magda]
      - ZBYSZEK: Macham, macham. Trzydzieści jeden lat pracy i na co mi przyszło. [cams_online.waving.zbyszek]
- INNY NAPIS W TEJ SCENIE: Halo? …Dobra, nieważne. [cams_online.nobody]

## 38. Baza, monitor (`first_unease`)

Co się dzieje: Ktoś mija na korytarzu otwarte drzwi, obrazy śnieżą i drzwi trzaskają mu za plecami. Razem z hukiem gaśnie kamera w piwnicy.

- OSOBA OD PIĘTRA (gdy gracz długo nic nie robi): Halo, patrzysz na trójkę? [first_unease.look]
- OSOBA OD PIĘTRA (gdy gracz długo nic nie robi): (ta sama kwestia co wyżej, „Halo, patrzysz na trójkę?”)
- OSOBA W BAZIE (z bliska albo przez radio): Kurwa! Co to było?! [first_unease.bang]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Drzwi. Same. [first_unease.door]
- OSOBA W BAZIE (z bliska albo przez radio): …Przeciąg? [first_unease.draught]
- GRACZ WYBIERA:
  - wybór 1: To przeciąg, wracaj do roboty. [first_unease.back]
    - OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
      - TOMEK: Dobra. Idę na galerię. [first_unease.coming.tomek]
      - MAGDA: Już mnie tu nie ma. [first_unease.coming.magda]
      - ZBYSZEK: Idę, szefie. Na galerię. [first_unease.coming.zbyszek]
  - wybór 2: Zostań jeszcze chwilę, nagrywa się. [first_unease.stay]
    - OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
      - TOMEK: Dobra. Tylko mów coś do mnie. [first_unease.staying.tomek]
      - MAGDA: Dobra, stoję. Na twój rachunek. [first_unease.staying.magda]
      - ZBYSZEK: Dobra, postoję. Ale chwilę. [first_unease.staying.zbyszek]
  - wybór 3: Nic nie widziałem. [first_unease.nothing]
    - OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
      - MAGDA: Nie? To przetrzyj ekran. [first_unease.ajar.magda]
      - TOMEK: Nie? Prawie mi plecy urwało. [first_unease.ajar.tomek]
      - ZBYSZEK: Nie? To przetrzyj ekran, szefie. [first_unease.ajar.zbyszek]

## 39. Baza, monitor (`k4_snow`)

Co się dzieje: Kamera w piwnicy nie działa. Ktoś musi zejść i poprawić kabel.

- OSOBA W BAZIE (z bliska albo przez radio): Czwórka padła. Chujowy sprzęt. [k4_snow.dead]
- OSOBA W BAZIE (z bliska albo przez radio): Trzeba ruszyć kabel. [k4_snow.cable]
- GRACZ WYBIERA:
  - wybór 1: Ja pójdę. [k4_snow.go]
    - OSOBA OD PIWNICY (z bliska albo przez radio), każdy po swojemu:
      - EWA: Dzięki. Mnie tam drugi raz nie ciągnie. [k4_snow.relief.ewa]
      - MAGDA: I za to cię lubię, szefie. [k4_snow.relief.magda]
      - TOMEK: Dzięki. Naprawdę, dzięki. [k4_snow.relief.tomek]
      - ZBYSZEK: I dobrze. Moje kolana mają dość tych schodów. [k4_snow.relief.zbyszek]
  - wybór 2: Niech ktoś zejdzie. [k4_snow.send]
    - OSOBA W BAZIE (z bliska albo przez radio): Ty tu jesteś szefem. Ty idziesz. [k4_snow.boss]

## 40. Hotel (`stayed`)

Co się dzieje: Tylko po odpowiedzi „Zostań jeszcze chwilę”: osoba z piętra ma dość i idzie do mikrofonów.

- OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
  - TOMEK: Wystarczy. Idę na galerię, do mikrofonów. [stayed.enough.tomek]
  - MAGDA: Starczy tych atrakcji. Idę na galerię, do mikrofonów. [stayed.enough.magda]
  - ZBYSZEK: Starczy tego. Idę na galerię, do mikrofonów. [stayed.enough.zbyszek]

## 41. Piwnica (`cable`)

Co się dzieje: Gracz poprawia wtyczkę pod kamerą i pyta bazę, czy widać obraz. Potem widok sam odwraca się do mokrych śladów.

- PRZYCISK ✋: Popraw kabel [cable.hand]
- TY (NOWAK) (z bliska albo przez radio): Sprawdź, czy teraz widać obraz. [cable.check]
- OSOBA W BAZIE (z bliska albo przez radio): Jest obraz. [cable.picture]

## 42. Piwnica (`wet_prints`)

Co się dzieje: Na podłodze są mokre ślady małych stóp. Prowadzą do szafy.

- TY (NOWAK): Co to jest… [wet_prints.what]

## 43. Piwnica (`wardrobe_open`)

Co się dzieje: Gracz otwiera szafę. Jest pusta.

- PRZYCISK ✋: Otwórz [wardrobe_open.hand]

## 44. Piwnica (`wardrobe_ask`)

Co się dzieje: Osoba z bazy widziała gracza na kamerze i pyta przez radio.

- OSOBA W BAZIE (z bliska albo przez radio): Po co otwierałeś tę szafę? [wardrobe_ask.why]
- GRACZ WYBIERA:
  - wybór 1: Były tu ślady. [wardrobe_ask.prints]
    - OSOBA W BAZIE (z bliska albo przez radio): Jakie ślady? Nic nie widzę. [wardrobe_ask.what_prints]
  - wybór 2: Sprawdzam. [wardrobe_ask.checking]
    - OSOBA W BAZIE (z bliska albo przez radio): Sprawdzaj szybciej. [wardrobe_ask.faster]
- OSOBA W BAZIE (z bliska albo przez radio): Cały czas byłeś tam sam. [wardrobe_ask.alone]
- TY (NOWAK) (gdy gracz powiedział o śladach, z bliska albo przez radio): Nie rób sobie jaj. Wiem, że to ty je {baza zrobiłeś|zrobiłaś}. [wardrobe_ask.you_made]
- TY (NOWAK) (gdy gracz nie powiedział o śladach, z bliska albo przez radio): Nie rób sobie jaj. Ktoś tu był. [wardrobe_ask.somebody]
- OSOBA W BAZIE (z bliska albo przez radio): Przysięgam, że nie. [wardrobe_ask.swear]
- TY (NOWAK) (z bliska albo przez radio): Taa. Skończ pierdolić, nie pora na żarty. [wardrobe_ask.enough]

## 45. Piwnica (`smoke`)

Co się dzieje: Gracz chce zapalić. Płomień pokazuje na ścianie ślady małych dłoni, po czym ktoś go zdmuchuje. Dwa razy sama iskra. Gracz dyszy, baza to słyszy.

- PRZYCISK ✋: Zapal papierosa [smoke.light]
- OSOBA W BAZIE (z bliska albo przez radio): Co się dzieje? Słyszę, jak dyszysz. [smoke.panting]
- TY (NOWAK) (z bliska albo przez radio): Nic. Nic się nie stało. [smoke.fine]

## 46. Hol (`hall_song`)

Co się dzieje: Zza zaklejonych wrót słychać dziecięcą melodię i cichnie.

- PRZYCISK ✋: Otwórz [hall_song.open]
- TY (NOWAK) (z bliska albo przez radio): Wyłącz to. [hall_song.stop]
- ZBYSZEK albo MAGDA (z bliska albo przez radio): Co mam wyłączyć? [hall_song.what]
- TY (NOWAK) (z bliska albo przez radio): Magnetofon. [hall_song.recorder]
- ZBYSZEK albo MAGDA (z bliska albo przez radio): To nie ja. Leży na ladzie. [hall_song.counter]
- TY (NOWAK): Co, kurwa… [hall_song.damn]
- EWA albo TOMEK (z bliska albo przez radio), każdy po swojemu:
  - EWA: Ja też to słyszałam. [hall_song.too.ewa]
  - TOMEK: Ja też to słyszałem. [hall_song.too.tomek]
- TOMEK albo MAGDA (z bliska albo przez radio): Przesłyszeliście się. Stary budynek, rury. [hall_song.pipes]
- GRACZ WYBIERA:
  - wybór 1: To było za tymi drzwiami. [hall_song.insist]
  - wybór 2: Może i rury. [hall_song.doubt]

## 47. Baza (`paper_seen`)

Co się dzieje: Na obrazie z kamery widać coś pod wrotami.

- OSOBA W BAZIE (z bliska albo przez radio): Co tam leży? Pod wrotami. [paper_seen.what]

## 48. Hol (`newspaper`)

Co się dzieje: Gracz podnosi gazetę z 1 stycznia 2000.

- PRZYCISK ✋: Podnieś [newspaper.hand]
- PRZYCISK ✋: Odłóż [newspaper.put]

## 49. Hol (`paper_call`)

Co się dzieje: Gracz woła wszystkich do siebie.

- TY (NOWAK): Wszyscy do holu. Natychmiast. [paper_call.all]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Idę. Co się stało? [paper_call.coming]

## 50. Hol, wrota (`whose_joke`)

Co się dzieje: Ekipa stoi nad gazetą i się kłóci.

- EWA albo TOMEK: „Najgorętsza noc karnawału”. Pierwszy stycznia. [whose_joke.read]
- TOMEK albo MAGDA: Czyj to głupi żart? [whose_joke.joke]
- EWA albo MAGDA albo TOMEK (gdy jest Zbyszek): Zbyszek, twój magnetofon. Twoja torba. Twoja gazeta? [whose_joke.yours_zbyszek]
- ZBYSZEK (gdy jest Zbyszek): Torba moja. Gazeta nie. Z dzieci nie robię żartów. [whose_joke.not_mine.zbyszek]
- EWA albo TOMEK (gdy nie ma Zbyszka): Magda, twój magnetofon. Twoja torba. Twoja gazeta? [whose_joke.yours_magda]
- MAGDA (gdy nie ma Zbyszka): Torba moja. Gazeta nie. Z martwych dzieci nawet ja nie żartuję. [whose_joke.not_mine.magda]
- EWA albo MAGDA (gdy ekipa namalowała znak): Nowak, to ty, prawda? Znak na ścianie to też był twój pomysł. [whose_joke.you_sign]
- EWA albo MAGDA (gdy ekipa nie malowała): Nowak, to ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego. [whose_joke.you_plain]
- TY (NOWAK): Nie ja. [whose_joke.not_me]
- TOMEK albo MAGDA (gdy gracz upierał się przy melodii, gdy jest Ewa): Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury. [whose_joke.insist]
- MAGDA albo TOMEK (gdy gracz upierał się przy melodii, gdy nie ma Ewy): (ta sama kwestia co wyżej, „Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury.”)
- TOMEK albo ZBYSZEK (gdy gracz przyznał rację rurom): Sam mówiłeś, że to rury. Rury nie roznoszą gazet. [whose_joke.doubt]
- EWA albo MAGDA albo TOMEK: Pierwszy stycznia. Przecież paliło się w sylwestra, w nocy. [whose_joke.first]
- MAGDA albo TOMEK albo EWA: To kiedy oni to wydrukowali? [whose_joke.when]
- ZBYSZEK albo TOMEK albo EWA: W Nowy Rok gazety nie wychodzą. [whose_joke.no_papers]
- GRACZ WYBIERA:
  - wybór 1: To szef nas wkręca. [whose_joke.boss]
    - ZBYSZEK albo MAGDA albo EWA: Szef faksu nie umie obsłużyć. [whose_joke.fax]
  - wybór 2: Nikt z nas tego nie zrobił. [whose_joke.nobody]
    - TOMEK albo EWA albo ZBYSZEK: To kto? [whose_joke.then_who]

## 51. Hol (`window_out`)

Co się dzieje: Ktoś ma dość i chce wyjść oknem.

- TOMEK albo EWA: Wychodzę. Oknem. [window_out.out]

## 52. Hol, okno (`boarded_window`)

Co się dzieje: Zasłony są zaciągnięte, choć nikt ich nie ruszał. Ktoś je rozsuwa: za nimi osmalone deski. Długo nikt nic nie mówi.

- MAGDA albo EWA: Kto zasłonił okno? [boarded_window.who_shut]
- ZBYSZEK albo TOMEK albo EWA: Nikt. Nikogo tu nie było. [boarded_window.nobody]
- MAGDA albo EWA: …Tu nie było desek. [boarded_window.were_not]
- ZBYSZEK albo TOMEK albo EWA: Przybite. Od środka. [boarded_window.inside]
- ZBYSZEK albo MAGDA (gdy weszli od dostaw): Drzwi dostaw! [boarded_window.delivery]
- TOMEK albo EWA: Ani drgną. Ani drgną! [boarded_window.stuck]
- EWA albo MAGDA: Osmalone. Jak… jak z pożaru. [boarded_window.burnt]
- MAGDA albo TOMEK albo EWA (gdy weszli przez siatkę): Przez szparę widać siatkę. Dziura jest zadrutowana. [boarded_window.wired]
- EWA albo ZBYSZEK (gdy weszli przez siatkę): Przecież tamtędy weszliśmy. [boarded_window.our_hole]
- ZBYSZEK albo MAGDA (gdy weszli od dostaw): Łańcuch. Od środka. [boarded_window.chain]

## 53. Hol, drzwi wejściowe (`door_hand`)

Co się dzieje: Na drzwiach jest krwawy odcisk dłoni z krzywym małym palcem, na klamce krew. Dłoń gracza nie pasuje. Osoba, która idzie z graczem, przykłada swoją: pasuje, a dłoń jest czysta.

- OSOBA W BAZIE (gdy ta osoba nie jest skaleczona): Na klamce jest krew. [door_hand.blood]
- OSOBA OD PIWNICY (gdy skaleczona jest osoba w bazie): (ta sama kwestia co wyżej, „Na klamce jest krew.”)
- MAGDA (gdy weszli przez bramę, gdy skaleczenie ma Magda): Ja mam rozciętą kostkę, nie rękę. To nie moja krew. [door_hand.mine]
- EWA (gdy weszli przez bramę, gdy skaleczenie ma Ewa): (ta sama kwestia co wyżej, „Ja mam rozciętą kostkę, nie rękę. To nie moja krew.”)
- TOMEK (gdy weszli przez bramę, gdy skaleczenie ma Tomek): (ta sama kwestia co wyżej, „Ja mam rozciętą kostkę, nie rękę. To nie moja krew.”)
- TY (NOWAK): To czyja to dłoń? [door_hand.whose]
- OSOBA OD PIWNICY (gdy ta osoba nie jest skaleczona): To farba. Nasza, z torby. Tak? [door_hand.paint]
- OSOBA W BAZIE (gdy skaleczona jest osoba w bazie): (ta sama kwestia co wyżej, „To farba. Nasza, z torby. Tak?”)
- PRZYCISK ✋: Przyłóż dłoń [door_hand.hand]
- OSOBA OD PIĘTRA: To moja dłoń. [door_hand.own]
- OSOBA OD PIĘTRA: Nie mam nawet zadrapania. [door_hand.clean]
- OSOBA W BAZIE (gdy ta osoba nie jest skaleczona): Odsuń się od tego. [door_hand.away]
- OSOBA OD PIWNICY (gdy skaleczona jest osoba w bazie): (ta sama kwestia co wyżej, „Odsuń się od tego.”)

## 54. Hol (`embers`)

Co się dzieje: Czuć spaleniznę. Coś się pali w piwnicy.

- TOMEK albo EWA (z bliska albo przez radio): Słyszycie? Coś się pali. [embers.hear]
- EWA albo MAGDA albo ZBYSZEK (z bliska albo przez radio): Z dołu. Z piwnicy. [embers.below]
- OSOBA W BAZIE (z bliska albo przez radio): Wracam do kamer. Ale nie w pojedynkę. [embers.cams]
- OSOBA OD PIWNICY (z bliska albo przez radio): Idę z tobą. Na dół drugi raz nie zejdę. [embers.with_you]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Idę za tobą. [embers.behind]

## 55. Piwnica (`child_hands`)

Co się dzieje: Na ścianie są odciski małych dłoni.

- OSOBA OD PIĘTRA (gdy gracz nie powiedział o śladach, z bliska albo przez radio): …Mówiłeś, że nic tu nie ma. [child_hands.nothing]

## 56. Piwnica, kotłownia (`boiler_open`)

Co się dzieje: Światło pod drzwiami gaśnie, gdy gracz je otwiera.

- PRZYCISK ✋: Otwórz [boiler_open.hand]

## 57. Piwnica, kotłownia (`cold_furnace`)

Co się dzieje: Piec jest lodowaty.

- OSOBA OD PIĘTRA (gdy ktoś jest obok, z bliska albo przez radio): Zimny jak lód. [cold_furnace.cold]
- TY (NOWAK) (gdy gracz jest sam): Zimny jak lód. [cold_furnace.cold_me]

## 58. Baza (`ballroom_open`)

Co się dzieje: Osoba z bazy widzi, że wrota sali balowej są otwarte.

- OSOBA W BAZIE (z bliska albo przez radio): Drzwi od sali balowej są otwarte. [ballroom_open.open]
- OSOBA W BAZIE (z bliska albo przez radio): Nikt ich nie otwierał. [ballroom_open.nobody]

## 59. Baza, monitor (`gates_rewind`)

Co się dzieje: Gracz siada, żeby cofnąć nagranie.

- OSOBA W BAZIE (z bliska albo przez radio): Cofnij nagranie. Sam zobacz. [gates_rewind.rewind]

## 60. Baza, monitor (`gates_seen`)

Co się dzieje: Na nagraniu wrota otwierają się same.

- TY (NOWAK): Otwierają się same. Nikogo przy nich nie ma. [gates_seen.nobody]
- OSOBA OD PIWNICY (z bliska albo przez radio): Gazety też już nie ma. [gates_seen.paper_gone]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Sala ma z tyłu wyjście ewakuacyjne. [gates_seen.exit]

## 61. Baza (`ballroom_walk`)

Co się dzieje: Dwie osoby idą z graczem, jedna zostaje przy kamerach.

- OSOBA OD PIWNICY (z bliska albo przez radio): Nie idziesz tam bez nas. [ballroom_walk.together]
- OSOBA W BAZIE (z bliska albo przez radio): Zostaję przy kamerach. Ktoś musi was widzieć. [ballroom_walk.stay]

## 62. Sala balowa (`ballroom_alone`)

Co się dzieje: Gracz wszedł sam, ekipa go dogania.

- OSOBA OD PIĘTRA (z bliska albo przez radio): Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne. [ballroom_alone.wait]

## 63. Sala balowa (`ballroom_dolls`)

Co się dzieje: W środku stoi dwadzieścia lalek w dziecięcych strojach.

- TY (NOWAK): Co tu się, kurwa, dzieje? [ballroom_dolls.what]
- OSOBA OD PIĘTRA (z bliska albo przez radio): To są te dzieci z gazety. [ballroom_dolls.kids]
- OSOBA OD PIWNICY (z bliska albo przez radio): To lalki. To tylko lalki. [ballroom_dolls.only]

## 64. Sala balowa, scena (`fire_exit`)

Co się dzieje: Wyjście ewakuacyjne za kurtyną nie chce się otworzyć.

- GRACZ WYBIERA:
  - wybór 1 (czynność, bez słów): Pchnij barkiem [fire_exit.shoulder]
  - wybór 2 (czynność, bez słów): Kopnij [fire_exit.kick]
  - wybór 3 (czynność, bez słów): Zawołaj kogoś do pomocy [fire_exit.call]
    - TY (NOWAK): Pomóż mi. [fire_exit.help]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Zaspawane. Ktoś je zaspawał. [fire_exit.welded]

## 65. Sala balowa (`balloon`)

Co się dzieje: Lalka puszcza balon. Nikt nie widział, jak.

- TY (NOWAK): On go trzymał. Kto to zrobił? [balloon.who]
- OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
  - EWA: Miał sznurek w ręce. Widziałam. [balloon.react.ewa]
  - MAGDA: Nie. Nie, nie. Wychodzimy stąd. [balloon.react.magda]
  - TOMEK: Nikogo tam nie było. Przecież byśmy usłyszeli. [balloon.react.tomek]
  - ZBYSZEK: Do wyjścia. Nie biegnij. [balloon.react.zbyszek]
- OSOBA OD PIWNICY (z bliska albo przez radio): (te same kwestie co wyżej)
- OSOBA W BAZIE (z bliska albo przez radio): Co się tam dzieje? Na dwójce mam sam śnieg. [balloon.noise]

## 66. Sala balowa (`doll_turned`)

Co się dzieje: Jedna lalka patrzy w inną stronę niż wcześniej.

- OSOBA OD PIĘTRA (z bliska albo przez radio): Ta księżniczka… Wcześniej patrzyła w drugą stronę. [doll_turned.she]

## 67. Baza (`argument`)

Co się dzieje: Kłótnia: skąd lalki i jak stąd wyjść.

- OSOBA W BAZIE (z bliska albo przez radio): Na dwójce był sam śnieg. Trzy minuty. [argument.snow]
- MAGDA albo ZBYSZEK albo EWA (z bliska albo przez radio): Ktoś te lalki przyniósł. Ubrał. Ustawił. [argument.placed]
- EWA albo MAGDA albo ZBYSZEK (gdy gracz obwinił szefa o gazetę, z bliska albo przez radio): Dalej myślisz, że to szef? [argument.boss]
- EWA albo MAGDA albo ZBYSZEK (gdy gracz powiedział, że to nikt z nich, z bliska albo przez radio): Mówiłeś, że to nikt z nas. Dalej tak myślisz? [argument.nobody]
- TY (NOWAK) (gdy gracz powiedział, że to nikt z nich): Nie wiem. [argument.dunno]
- TOMEK albo MAGDA (gdy gracz upierał się przy melodii, z bliska albo przez radio): Od początku mówiłeś, że tam ktoś jest. [argument.insist]
- TOMEK albo MAGDA (gdy gracz przyznał rację rurom, z bliska albo przez radio): Rury. Sam mówiłeś, że rury. [argument.doubt]
- MAGDA albo EWA albo ZBYSZEK (gdy obiecał „godzina i nas nie ma”, z bliska albo przez radio): „Godzina i nas nie ma”. Która jest? [argument.promise]
- MAGDA albo EWA albo ZBYSZEK (gdy przyznał, że boi się o pracę, z bliska albo przez radio): Bałeś się, że szef cię wywali. Gratuluję, pracę masz. [argument.honest]
- MAGDA albo EWA albo ZBYSZEK (gdy powiedział, że też wolałby do domu, z bliska albo przez radio): Mówiłeś, że też wolisz do domu. Trzeba było zawrócić. [argument.human]
- EWA albo TOMEK albo ZBYSZEK (z bliska albo przez radio): Dzwonimy na policję. [argument.police]
- ZBYSZEK albo MAGDA albo TOMEK (z bliska albo przez radio): Czym? Komórkę ma tylko szef. [argument.phone]
- OSOBA W BAZIE (z bliska albo przez radio), każdy po swojemu:
  - EWA: Telefon na recepcji głuchy. Sprawdzałam. [argument.deaf.ewa]
  - MAGDA: Telefon na recepcji głuchy. Sprawdzałam. [argument.deaf.magda]
  - TOMEK: Telefon na recepcji głuchy. Sprawdzałem. [argument.deaf.tomek]
  - ZBYSZEK: Telefon na recepcji głuchy. Sprawdzałem. [argument.deaf.zbyszek]
- MAGDA albo TOMEK albo EWA (z bliska albo przez radio): To wybijamy okno. Pierwsze lepsze. [argument.break]
- ZBYSZEK albo EWA albo TOMEK (z bliska albo przez radio): Na parterze są kraty. Tylko to w holu ich nie miało. [argument.bars]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Na piętrze, tam gdzie wisi trójka, jest okno. Za nim drabina pożarowa. [argument.ladder]
- GRACZ WYBIERA:
  - wybór 1: Idziemy wszyscy. [argument.all]
    - OSOBA W BAZIE (z bliska albo przez radio): Nie. Ktoś musi widzieć, co macie za plecami. [argument.no]
  - wybór 2: Ty zostań przy monitorach. [argument.stay]
    - OSOBA W BAZIE (z bliska albo przez radio): Zostanę. Tylko mówcie do mnie. Cały czas. [argument.talk]

## 68. Piętro 1 (`kids_corridor`)

Co się dzieje: Korytarz przed pokojem, w którym spały dzieci.

- OSOBA OD PIWNICY (z bliska albo przez radio): Zaczekajcie. To ich pokój. [kids_corridor.theirs]

## 69. Pokój 101 (`kids_room`)

Co się dzieje: Łóżka, plecaki, rysunki na ścianie.

- EWA albo ZBYSZEK albo TOMEK albo MAGDA (z bliska albo przez radio): „Mamo, wracam w niedzielę”. [kids_room.sunday]
- EWA albo MAGDA albo TOMEK albo ZBYSZEK (z bliska albo przez radio), każdy po swojemu:
  - EWA: Mój ma taki sam plecak. [kids_room.packed.ewa]
  - MAGDA: Spakowani do domu. [kids_room.packed.magda]
  - TOMEK: Spakowani do domu. [kids_room.packed.tomek]
  - ZBYSZEK: Spakowani do domu. [kids_room.packed.zbyszek]
- EWA (gdy jest Ewa, gdy gracz kazał jej wziąć synka ze sobą, z bliska albo przez radio): A ty kazałeś mi go tu zabrać. [kids_room.your_idea.ewa]

## 70. Piętro 1 (`child_seen`)

Co się dzieje: Ktoś z ekipy widzi dziecko na końcu korytarza. Gracz widzi tylko pusty korytarz.

- MAGDA albo TOMEK (z bliska albo przez radio), każdy po swojemu:
  - MAGDA: Ktoś tam stoi. Na końcu korytarza. [child_seen.there.magda]
  - TOMEK: Tam jest dziecko. Na końcu korytarza. W przebraniu. [child_seen.there.tomek]
- EWA albo ZBYSZEK albo TOMEK (gdy dziecko widzi Magda, z bliska albo przez radio), każdy po swojemu:
  - ZBYSZEK: Magda. Piłaś coś? [child_seen.calm_magda.zbyszek]
  - TOMEK: Magda… tam nikogo nie ma. [child_seen.calm_magda.tomek]
  - EWA: Nikogo tam nie ma. Oddychaj. [child_seen.calm_magda.ewa]
- EWA albo ZBYSZEK (gdy dziecko widzi Tomek, z bliska albo przez radio), każdy po swojemu:
  - EWA: Nikogo tam nie ma. Oddychaj. [child_seen.calm_tomek.ewa]
  - ZBYSZEK: Cień od latarki. Widziałem takich setki. [child_seen.calm_tomek.zbyszek]
- GRACZ WYBIERA:
  - wybór 1: {seer}, wierzę ci. [child_seen.believe]
    - MAGDA albo TOMEK (z bliska albo przez radio), każdy po swojemu:
      - MAGDA: …Dzięki. Serio. [child_seen.thanks.magda]
      - TOMEK: …Dziękuję. [child_seen.thanks.tomek]
  - wybór 2: {seer}, uspokój się. [child_seen.calm]
    - MAGDA albo TOMEK (z bliska albo przez radio), każdy po swojemu:
      - MAGDA: Jasne. Mnie nikt nigdy nie wierzy. [child_seen.fine.magda]
      - TOMEK: Jestem spokojny. Wiem, co widziałem. [child_seen.fine.tomek]
- OSOBA W BAZIE (z bliska albo przez radio): Widzę was na trójce. Tylko was. [child_seen.only_you]

## 71. Piętro 1, okno (`ladder`)

Co się dzieje: Okno z drabiną ma kratę, której wcześniej nie było.

- OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
  - MAGDA: Wieszałam tu kamerę. Tej kraty nie było. [ladder.was_not.magda]
  - TOMEK: Wieszałem tu kamerę. Tej kraty nie było. [ladder.was_not.tomek]
  - ZBYSZEK: Wieszałem tu kamerę. Tej kraty nie było. [ladder.was_not.zbyszek]
- OSOBA OD PIWNICY (z bliska albo przez radio): Przyspawana. [ladder.welded]

## 72. Piętro 1 (`signs_seen`)

Co się dzieje: Na ścianach są znaki, których nikt nie malował.

- OSOBA OD PIWNICY (gdy ekipa namalowała znak, z bliska albo przez radio): Ile tego namalowałeś? [signs_seen.how_many]
- TY (NOWAK) (gdy ekipa namalowała znak): Jeden. [signs_seen.one]
- OSOBA OD PIWNICY (gdy ekipa nie malowała, z bliska albo przez radio): Przecież nic nie malowaliśmy. [signs_seen.never]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Mokra. [signs_seen.wet]
- MAGDA albo TOMEK albo ZBYSZEK albo EWA (z bliska albo przez radio): Wracamy. Już. [signs_seen.back]

## 73. Piętro 1 (`crying`)

Co się dzieje: Z pokoju 102 słychać płacz.

- TOMEK albo EWA albo MAGDA (z bliska albo przez radio): Tam ktoś płacze. [crying.someone]
- ZBYSZEK albo MAGDA albo EWA albo TOMEK (z bliska albo przez radio): Nie wchodź tam. [crying.dont]

## 74. Pokój 102 (`cry_near`)

Co się dzieje: W kącie siedzi lalka i płacze. Pomóc czy zostawić?

- GRACZ WYBIERA:
  - wybór 1 (czynność, bez słów): Pomóż jej [cry_near.help]
    - (dalej: scena `cry_help`)
  - wybór 2 (czynność, bez słów): Zostaw ją [cry_near.leave]
    - (dalej: scena `cry_leave`)

## 75. Pokój 102 (`cry_help`)

Co się dzieje: Gracz pomaga. Płacz milknie, ktoś się śmieje, latarki gasną.

- TY (NOWAK): Hej. Już dobrze. [cry_help.hey]
- ZBYSZEK albo MAGDA albo EWA albo TOMEK (z bliska albo przez radio): Wyłaź stamtąd! Już! [cry_help.out]

## 76. Piętro 1 (`cry_leave`)

Co się dzieje: Gracz zostawia płaczącą lalkę.

- TOMEK albo EWA albo ZBYSZEK albo MAGDA (z bliska albo przez radio): Nie odwracaj się. Idź. [cry_leave.dont_turn]

## 77. Klatka (`hurry`)

Co się dzieje: Baza woła przez radio: coś jest w holu.

- OSOBA W BAZIE (z bliska albo przez radio): Chodźcie szybko! Coś się stało z kamerą w holu. [hurry.quick]

## 78. Baza, monitor (`rewind_1`)

Co się dzieje: Gracz cofa nagranie z holu.

- OSOBA W BAZIE (z bliska albo przez radio): Hol. Cofnij nagranie i patrz. [rewind_1.rewind]

## 79. Baza, monitor (`rewind_seen`)

Co się dzieje: Na nagraniu w holu stoi lalka.

- OSOBA W BAZIE (z bliska albo przez radio): Szliście tamtędy minutę temu. [rewind_seen.minute]
- OSOBA OD PIWNICY (z bliska albo przez radio): Ona tam dalej jest. [rewind_seen.still]
- GRACZ WYBIERA:
  - wybór 1: Idę sprawdzić. [rewind_seen.check]
    - OSOBA W BAZIE (z bliska albo przez radio): Tylko jej nie dotykaj. [rewind_seen.touch]
  - wybór 2: Nikt tam nie idzie. [rewind_seen.nobody]
    - OSOBA W BAZIE (z bliska albo przez radio): I tak musicie. Innej drogi nie ma. [rewind_seen.must]
- OSOBA W BAZIE (z bliska albo przez radio): Klucze do krat są w apartamencie 203. Tak jest w spisie na recepcji. [rewind_seen.keys]

## 80. Piętro 2, apartament 203 (`occult_signs`)

Co się dzieje: Znak wypalony na ścianie i pusta szafka na klucze.

- EWA albo MAGDA albo ZBYSZEK albo TOMEK (z bliska albo przez radio): To nie farba. To jest wypalone. [occult_signs.burnt]
- TOMEK albo EWA albo MAGDA (gdy ekipa namalowała znak, z bliska albo przez radio): Ten sam, co na dole. Ten, który namalowaliśmy. [occult_signs.same]
- ZBYSZEK albo MAGDA (gdy ekipa namalowała znak, z bliska albo przez radio), każdy po swojemu:
  - ZBYSZEK: Wymyśliłem go na poczekaniu. [occult_signs.made_up.zbyszek]
  - MAGDA: Wymyśliłam go na poczekaniu. [occult_signs.made_up.magda]
- TOMEK albo EWA albo MAGDA (gdy ekipa nie malowała, z bliska albo przez radio): Ten sam, co na korytarzu. [occult_signs.same_as]
- TOMEK albo ZBYSZEK (z bliska albo przez radio), każdy po swojemu:
  - TOMEK: Widziałem taki znak. Na religii, na zdjęciach. Okultyści. [occult_signs.occult.tomek]
  - ZBYSZEK: Robiłem o takich materiał, w osiemdziesiątym szóstym. Okultyści. [occult_signs.occult.zbyszek]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Szafka na klucze. Pusta. [occult_signs.empty]
- GRACZ WYBIERA:
  - wybór 1: Wychodzimy stąd. [occult_signs.go]
  - wybór 2: Nagrajmy te znaki. [occult_signs.film]
    - OSOBA OD PIWNICY (z bliska albo przez radio): Do rana ma być bomba, tak? [occult_signs.bomb]

## 81. Piętro 2 (`lift_plan`)

Co się dzieje: Winda jedzie, choć nie ma prądu. Jedna osoba chce do niej wsiąść.

- OSOBA OD PIWNICY (z bliska albo przez radio), każdy po swojemu:
  - EWA: Winda działa. Nie idę drugi raz obok tej lalki. [lift_plan.lift.ewa]
  - MAGDA: O, winda. Nie idę drugi raz obok tamtej. [lift_plan.lift.magda]
  - TOMEK: Winda jest. Ja drugi raz koło niej nie przejdę. [lift_plan.lift.tomek]
  - ZBYSZEK: Winda działa. Moje kolana mówią: dość. [lift_plan.lift.zbyszek]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Przecież tu nie ma prądu. [lift_plan.power]
- GRACZ WYBIERA:
  - wybór 1: Jedź. Spotkamy się na dole. [lift_plan.go]
    - OSOBA OD PIWNICY (z bliska albo przez radio), każdy po swojemu:
      - EWA: Będę pierwsza. [lift_plan.first.ewa]
      - MAGDA: Będę pierwsza. [lift_plan.first.magda]
      - TOMEK: Będę pierwszy. [lift_plan.first.tomek]
      - ZBYSZEK: Będę pierwszy. [lift_plan.first.zbyszek]
  - wybór 2: Chodź z nami schodami. [lift_plan.come]
    - OSOBA OD PIWNICY (z bliska albo przez radio): Dwa piętra windą. Co się może stać. [lift_plan.two]

## 82. Piętro 2 (`lift_ride`)

Co się dzieje: Ta osoba jedzie sama i mówi przez radio, aż głos się urywa.

- OSOBA OD PIWNICY (z bliska albo przez radio): Jadę. Powoli, ale jadę. [lift_ride.riding]
- OSOBA OD PIWNICY (z bliska albo przez radio), każdy po swojemu:
  - EWA: Jak wrócę, zrobię małemu naleśniki. Obiecałam mu, że w sobotę… [lift_ride.talk.ewa]
  - MAGDA: Wiesz, że dzisiaj mija rok? Równy rok. Chciałam wam powiedzieć przy… [lift_ride.talk.magda]
  - TOMEK: Mama na pewno nie śpi. Rano zadzwonię i powiem jej, że za tę noc to już… [lift_ride.talk.tomek]
  - ZBYSZEK: Kupiłem działkę nad jeziorem. Podobno jest tam tak cicho, że… [lift_ride.talk.zbyszek]
- OSOBA OD PIĘTRA (z bliska albo przez radio): {piwnica}? [lift_ride.call]
- OSOBA OD PIĘTRA (z bliska albo przez radio): {piwnica}! Odezwij się! [lift_ride.call2]

## 83. Hol, winda (`lift_empty`)

Co się dzieje: Winda jest pusta. Leży w niej rzecz osoby, która zniknęła.

- PRZYCISK ✋: Podnieś [lift_empty.hand]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Ewa): Jej szalik. [lift_empty.scarf]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Magda): Żeton. „Rok bez alkoholu”. [lift_empty.token]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Tomek): Jego różaniec. [lift_empty.rosary]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Zbyszek): Piersiówka. Pełna. [lift_empty.flask]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Zbyszek, gdy gracz spytał przez telefon „Jesteś trzeźwy?”): Pytałem go, czy jest trzeźwy. [lift_empty.sober]
- OSOBA OD PIĘTRA (gdy gracz nie uwierzył tej osobie w dziecko na korytarzu, gdy w windzie znikła osoba, którą jest Magda, z bliska albo przez radio): Mówiła, że kogoś widziała. Nie uwierzyliśmy jej. [lift_empty.she_saw]
- OSOBA OD PIĘTRA (gdy gracz nie uwierzył tej osobie w dziecko na korytarzu, gdy w windzie znikła osoba, którą jest Tomek, z bliska albo przez radio): Mówił, że kogoś widział. Nie uwierzyliśmy mu. [lift_empty.he_saw]
- OSOBA OD PIĘTRA (gdy gracz nie uwierzył mówiącemu w dziecko na korytarzu, z bliska albo przez radio): Teraz mi wierzysz? [lift_empty.now]
- OSOBA W BAZIE (z bliska albo przez radio): Kto tam jest? Czemu nic nie mówicie? [lift_empty.who]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Ewa): {piwnica}… Nie ma jej. [lift_empty.she]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Magda): (ta sama kwestia co wyżej, „{piwnica}… Nie ma jej.”)
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Tomek): {piwnica}… Nie ma go. [lift_empty.he]
- TY (NOWAK) (gdy w windzie znikła osoba, którą jest Zbyszek): (ta sama kwestia co wyżej, „{piwnica}… Nie ma go.”)

## 84. Baza (`stairs_prints`)

Co się dzieje: Kamera na piętrze pokazała, że ktoś szedł na górę.

- OSOBA W BAZIE (z bliska albo przez radio): To gdzie jest {piwnica}? [stairs_prints.where]
- OSOBA W BAZIE (z bliska albo przez radio): Mam coś na trójce. Drzwi na klatkę. Ktoś szedł na górę. [stairs_prints.caught]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Może to {piwnica}. Idziemy. [stairs_prints.maybe]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Biorę dwójkę. Jak coś tu łazi, chcę to mieć na taśmie. [stairs_prints.tape]

## 85. Klatka (`to_attic`)

Co się dzieje: Mokre ślady małych stóp prowadzą na strych.

- OSOBA OD PIĘTRA (z bliska albo przez radio): To nie {piwnica}. Małe. I boso. [to_attic.feet]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Na strych. [to_attic.up]

## 86. Strych (`attic_camera`)

Co się dzieje: Druga osoba stawia tu kamerę K2.

- OSOBA W BAZIE (z bliska albo przez radio): Mam strych. Tylko belki i kurz. [attic_camera.have]

## 87. Strych (`attic_fall`)

Co się dzieje: Ta osoba staje przy barierce nad schodami i spada, gdy gracz nie patrzy.

- OSOBA W BAZIE (z bliska albo przez radio): Stań przy barierce. Zobaczę, czy dwójka łapie schody. [attic_fall.rail]
- OSOBA OD PIĘTRA (z bliska albo przez radio): Stoję. Widać mnie? [attic_fall.seen]
- OSOBA W BAZIE (z bliska albo przez radio): Widać. Zostań tak chwilę. [attic_fall.stay]

## 88. Strych (`fall_voice`)

Co się dzieje: Głos z dołu klatki: żyje, ma złamaną nogę.

- OSOBA W BAZIE (z bliska albo przez radio): Co to było? Co to był za huk? [fall_voice.what]
- TY (NOWAK): {pietro o}! [fall_voice.name]
- OSOBA OD PIĘTRA (z dołu, z daleka): …Jestem. [fall_voice.here]
- OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
  - TOMEK: Chyba noga. Tylko nie mówcie mojej mamie. [fall_voice.leg.tomek]
  - ZBYSZEK: Noga. Rok mi został, kurwa. [fall_voice.leg.zbyszek]
  - MAGDA: Noga. Trzeźwa spadłam ze schodów, wyobrażasz sobie. [fall_voice.leg.magda]
- MAGDA (gdy gracz spytał przez telefon „Dasz radę?”, z bliska albo przez radio): A pytałeś, czy dam radę. [fall_voice.doubted.magda]
- OSOBA W BAZIE (z bliska albo przez radio): {pietro Potknął|Potknęła} się. Prawda? Powiedz, że się {pietro potknął|potknęła}. [fall_voice.slipped]
- OSOBA W BAZIE (z bliska albo przez radio): Stałeś dwa metry dalej. [fall_voice.near]
- TY (NOWAK) (z bliska albo przez radio): Byłem odwrócony. [fall_voice.turned]
- GRACZ WYBIERA:
  - wybór 1: Idę po {pietro niego|nią}. [fall_voice.go]
  - wybór 2: Zostań przy kamerach, ja zejdę. [fall_voice.stay]

## 89. Klatka (`dragged`)

Co się dzieje: Ranna osoba mówi do gracza, który po nią schodzi. Zdanie się urywa.

- OSOBA OD PIĘTRA (z bliska albo przez radio), każdy po swojemu:
  - TOMEK: Zimno tu. Pospieszysz się? Bo chyba ktoś… [dragged.talk.tomek]
  - ZBYSZEK: Siedzę, nigdzie nie idę. Weź jakąś deskę na nogę, to… [dragged.talk.zbyszek]
  - MAGDA: Jak zejdziesz, to weź mi papierosa. Obiecuję, że to ostatni, jaki… [dragged.talk.magda]

## 90. Klatka (`taken`)

Co się dzieje: Coś ją odciąga. Baza woła jej imię.

- OSOBA W BAZIE (z bliska albo przez radio): {pietro o}! {pietro o}! [taken.name]

## 91. Klatka, piętro 1 (`landing`)

Co się dzieje: Została latarka i but.

- OSOBA W BAZIE (z bliska albo przez radio): Co tam jest? Mów do mnie. [landing.what]
- TY (NOWAK) (z bliska albo przez radio): Latarka. I but. [landing.torch]

## 92. Podest pod strychem (`same_finger`)

Co się dzieje: Kto poświeci na ścianę przy smudze krwi, widzi ten sam odcisk dłoni co na drzwiach wejściowych.

- TY (NOWAK): Ten sam palec. [same_finger.same]

## 93. Piwnica (`trail_ends`)

Co się dzieje: Ślad kończy się przy szafie.

- TY (NOWAK): Przecież tu nie ma przejścia. [trail_ends.no_way]
- OSOBA W BAZIE (z bliska albo przez radio): Wracaj. Proszę cię. [trail_ends.back]
- GRACZ WYBIERA:
  - wybór 1 (czynność, bez słów): Zajrzyj do szafy [trail_ends.look]
  - wybór 2: Sprawdźmy kamery. [trail_ends.cams]

## 94. Baza, monitor (`tapes`)

Co się dzieje: Cztery nagrania z tego, co się stało.

- OSOBA W BAZIE (z bliska albo przez radio), każdy po swojemu:
  - EWA: Nie oglądałam bez ciebie. Cofnij. [tapes.waited.ewa]
  - MAGDA: Nie oglądałam bez ciebie. Cofnij. [tapes.waited.magda]
  - TOMEK: Nie oglądałem bez ciebie. Cofnij. [tapes.waited.tomek]
  - ZBYSZEK: Nie oglądałem bez ciebie. Cofnij. [tapes.waited.zbyszek]

## 95. Baza, monitor (`tape_k2`)

Co się dzieje: Nagranie ze strychu.

- OSOBA W BAZIE (z bliska albo przez radio): Cofnij. …Nie. Nie cofaj. [tape_k2.no]

## 96. Baza, monitor (`tape_k3`)

Co się dzieje: Nagranie z piętra.

- OSOBA W BAZIE (z bliska albo przez radio): Kto {pietro go|ją} ciągnie? [tape_k3.who]

## 97. Baza, monitor (`tape_k1`)

Co się dzieje: Nagranie z holu.

- OSOBA W BAZIE (z bliska albo przez radio): Do piwnicy. Przełącz na piwnicę! [tape_k1.down]

## 98. Baza, monitor (`tape_k4`)

Co się dzieje: Nagranie z piwnicy. Na końcu trzaskają drzwi bazy.

- TY (NOWAK): {baza o}? [tape_k4.name]

## 99. Recepcja (`phone`)

Co się dzieje: Dzwoni telefon, który nie działa. Słychać dziecko.

- PRZYCISK ✋: Odbierz [phone.pick]
- DZIECKO (gdy gracz nie odebrał telefonu żony, w słuchawce): Mama dzwoniła. Nie odebrałeś. [phone.mum]
- DZIECKO (w słuchawce): Tato? Czekam przy drzwiach. Jest piątek. [phone.friday]
- GRACZ WYBIERA:
  - wybór 1: Zaraz będę. [phone.soon]
  - wybór 2: Kto mówi? [phone.who]

## 100. Piwnica, szafa (`knock`)

Co się dzieje: Gracz puka w tył szafy. Coś odpukuje.

- PRZYCISK ✋: Zapukaj [knock.hand]
- TY (NOWAK): Pusto. [knock.hollow]

## 101. Piwnica, szafa (`push_back`)

Co się dzieje: Tył szafy jest uchylony.

- PRZYCISK ✋: Pchnij [push_back.hand]

## 102. Tunel (`under_hall`)

Co się dzieje: Nad głową słychać melodię i małe kroki.

- TY (NOWAK): To jest pod salą. [under_hall.under]

## 103. Bunkier (`photo`)

Co się dzieje: Zdjęcie z otwarcia hotelu. Szef ma na dłoni sygnet, twarz zasłania flesz.

- PRZYCISK ✋: Obejrzyj zdjęcie [photo.hand]
- PRZYCISK ✋: Odłóż [photo.put]

## 104. Bunkier (`hooks`)

Co się dzieje: Dwadzieścia pustych wieszaków z imionami dzieci.

- TY (NOWAK): Dwadzieścia. Tyle co lalek. [hooks.twenty]

## Krótkofalówka: rozmowy poza scenami


### Ktoś słyszał dzwonek z recepcji i pyta, czy to gracz. (`bell`)

- OSOBA OD PIWNICY: Coś u ciebie dzwoniło. Taki dzwonek jak w recepcji. Powiedz, że to ty. [radio.bell.bell]
- GRACZ ODPOWIADA:
  - wybór 1: To ja. Zahaczyłem o ladę. [radio.bell.me]
    - OSOBA OD PIWNICY, każdy po swojemu:
      - EWA: To dobrze. Mam dość wrażeń jak na jeden wieczór. [radio.bell.calm.ewa]
      - TOMEK: Aha. To dobrze. Tak tylko pytałem. [radio.bell.calm.tomek]
      - MAGDA: No i super. Bo już miałam się zacząć bać. [radio.bell.calm.magda]
      - ZBYSZEK: No to dobrze. Bo już myślałem, że ktoś chce się zameldować. [radio.bell.calm.zbyszek]
  - wybór 2: Nie ja. Byłem po drugiej stronie holu. [radio.bell.not_me]
    - OSOBA OD PIWNICY, każdy po swojemu:
      - EWA: Aha. To przeciąg. Takie dzwonki są lekkie. [radio.bell.rat.ewa]
      - TOMEK: Nie ty? To pewnie przeciąg. Prawda? [radio.bell.rat.tomek]
      - MAGDA: Aha. To pewnie szczur z talentem. [radio.bell.rat.magda]
      - ZBYSZEK: Aha. No to przeciąg. Dzwonki są lekkie. [radio.bell.rat.zbyszek]

### Magda odzywa się sama z siebie. (`idle1`)

- MAGDA: Rok temu nie przesiedziałabym takiej nocy na trzeźwo. Patrz, jaki postęp. [radio.idle1.sober]

### Ewa odzywa się sama z siebie. (`idle2`)

- EWA: Kto wymyślił robić to w nocy? W dzień ten hotel byłby po prostu brzydki. [radio.idle2.daylight]

### Tomek odzywa się sam z siebie. (`idle3`)

- TOMEK: Mama pytała, czemu biorę nocki. Powiedziałem, że płacą podwójnie. Nie powiedziałem gdzie. [radio.idle3.mum]

### Zbyszek odzywa się sam z siebie. (`idle4`)

- ZBYSZEK: Został mi rok do emerytury. Myślałem, że w tym ostatnim roku to już będą same teleturnieje. [radio.idle4.retire]

## Pozostałe napisy

- NAPIS: ▶ Posłuchaj [radio.listen]
- NAPIS: 🎙 Odpowiedz [radio.answer]
