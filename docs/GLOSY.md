# Głosy: jak nagrywać kwestie

Każda kwestia w grze ma **id**. Nagraj ją (np. w ElevenLabs), zapisz jako `public/assets/voice/<id>.mp3` i dopisz id do listy w `public/assets/voice/index.json`, np. `["cams_online_k1", "first_unease_saw"]`. Gra odtworzy nagranie zamiast trzasków; napisy zostają. Bez nagrania gra puszcza stłumiony szum radia i napisy (tak działa już kod).

**Stan (11.12.2026):** kwestie z wersji v0.4 dotyczyły poprzedniego kierunku i **nie należy ich nagrywać**. Nowa lista powstanie z `SCENY.md` w etapach v0.11–v0.14 (`PLAN-PRZEBUDOWY.md`): każda scena dopisze tu swoje kwestie z id, postacią, tekstem i wskazówką „jak powiedzieć”.

Wskazówki ogólne: to krótkofalówka z 2000 roku. Nagrywaj „czysto”: trzaski i filtr radia dodaje gra. MP3 mono, 64–96 kb/s wystarczy. Postacie mają być **bardzo ludzkie, bez cukierkowości**.

## Kwestie: prolog w biurze (v0.11 cz. 1)
Tekst jest [robocze]: nagrywać dopiero, gdy Szymon i Daria go zatwierdzą. **Nagrywaj czysto:** filtr radia, telefonu i ściany dodaje gra.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `office_boss_bars` | Szef | Widziałeś słupki? Bo ja widziałem. Przegrywamy z powtórką serialu. | spokojnie, bez powitania |
| `office_boss_bomb` | Szef | Potrzebuję bomby. Czegoś, o czym w poniedziałek będzie gadał cały kraj. | ciszej, to nie prośba |
| `office_boss_want` | Szef | Chcę to dzisiaj. | spokojnie, bez podnoszenia głosu |
| `office_boss_tonight` | Nowak | Nie dzisiaj. Żona już się do mnie nie odzywa. Miałem odebrać małą od teściowej. Godzinę temu. | zmęczony, tłumaczy się |
| `office_boss_small` | Szef | Każdy ma jakąś małą. | obojętnie |
| `office_bomb_news1` | Radio | …dwa tygodnie po tragedii w Hotelu X. | lektor wiadomości, w pół zdania |
| `office_bomb_news2` | Radio | W noc sylwestrową, podczas balu karnawałowego, w pożarze sali balowej zginęły dzieci ze szkolnej wycieczki. | rzeczowo |
| `office_bomb_news3` | Radio | Policja nadal prowadzi śledztwo. Przyczyna pożaru nie jest… | urywa się |
| `office_bomb_crew` | Szef | No i masz. Zbieraj ekipę. I zabierasz się za to. | zadowolony |
| `office_bomb_plan` | Szef | Policja milczy, nikt nie ma zdjęć ze środka. Wchodzicie, rozstawiacie kamery. | szybko, rzeczowo |
| `office_bomb_ghosts` | Szef | Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie. Szmery, cienie, znaki na ścianach. Do rana ma być bomba. | spokojnie, jak o ramówce; sam w to nie wierzy, już wychodzi |
| `office_bomb_because` | Szef | Właśnie dlatego. | bez zająknięcia |
| `office_slam_today` | Szef | DZISIAJ! | krzyk zza ściany |
| `office_phone_coat` | Żona | Siedzi w kurtce przy drzwiach. Od godziny. | spokojnie, zimno |
| `office_phone_stay` | Nowak | Muszę zostać. Tylko dziś. | cicho |

## Kwestie: „Zbieraj ekipę” (v0.11 cz. 2)
Wszystko przez słuchawkę: nagrywaj czysto, filtr telefonu dodaje gra.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `office_call_ewa_today` | Ewa | Dzisiaj? Nie mam go z kim zostawić… | zaskoczona, już liczy |
| `office_call_ewa_fine` | Ewa | …Dobra. Ale jak będzie marudził, to twoja wina. | po chwili, pół żartem |
| `office_call_ewa_nobody` | Ewa | Nie mam nikogo. Wezmę go. | sucho, bez żalu |
| `office_call_magda_plans` | Magda | Spalony hotel w nocy? I tak nie miałam planów. | obojętnie |
| `office_call_magda_about_me` | Magda | Pytasz o hotel czy o mnie? | ciszej |
| `office_call_magda_long_ago` | Magda | Dawno nikt mi tego nie mówił. | po ciszy, bez żartu |
| `office_call_tomek_refuse` | Tomek | …A mogę odmówić? | po długiej ciszy, grzecznie |
| `office_call_tomek_thanks` | Tomek | Dziękuję. | z ulgą |
| `office_call_tomek_coming` | Tomek | …Rozumiem. Będę. | przegrał |
| `office_call_zbyszek_opening` | Zbyszek | Hotel X? Byłem tam. Na otwarciu. | wolno, za cicho |
| `office_call_zbyszek_gold` | Zbyszek | Złoto. Dużo złota. Dobra, będę. | ucina temat |
| `office_call_zbyszek_friday` | Zbyszek | Jest piątek, szefie. Będę. | bez urazy |
| `office_call_pawel_fever` | Paweł | (kaszel) Szefie, mam czterdzieści stopni. Dziś nie dam rady. | gorączka, kaszel nagraj też |

**Hotel, gdy Zbyszek zastępuje kogoś:** jego nagranie ma to samo id z dopiskiem `_zbyszek`, np. `cams_online_k2` (Magda) i `cams_online_k2_zbyszek`. Dotyczy to **każdej** kwestii roli, którą przejął, także tych z jednym wspólnym tekstem (np. `wrapUp_wrap_zbyszek`). Teksty: `pl.js`; tam, gdzie jest wpis `zbyszek:`, mówi inaczej.

## Kwestie: ulica i płot (v0.12)
Na dworze, twarzą w twarz: **bez radia i bez telefonu**, nagrywaj czysto i blisko. Końcówka id to osoba: tę samą kwestię mówi ktoś inny, gdy pierwszej osoby nie ma w ekipie, więc niektóre teksty nagrywa kilka osób. Przycisków gracza nie nagrywamy.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `street_snow_q_magda` | Magda | Ale najebało tego śniegu. | idąc, lekko zdyszany głos |
| `street_snow_q_zbyszek` | Zbyszek | Ale najebało tego śniegu. | idąc, lekko zdyszany głos |
| `street_snow_q_tomek` | Tomek | Ale najebało tego śniegu. | idąc, lekko zdyszany głos |
| `street_snow_a_tomek` | Tomek | Mam go już w butach. | idąc, lekko zdyszany głos |
| `street_snow_a_ewa` | Ewa | Dzisiaj nawet pługi mają wolne. | idąc, lekko zdyszany głos |
| `street_snow_a_zbyszek` | Zbyszek | To jest śnieg? W siedemdziesiątym dziewiątym był śnieg. | idąc, lekko zdyszany głos |
| `street_lighter_q_zbyszek` | Zbyszek | Ma ktoś ogień? Moja zdechła. | papieros w ustach, luźno |
| `street_lighter_q_magda` | Magda | Ma ktoś ogień? Moja zdechła. | papieros w ustach, luźno |
| `street_lighter_thanks_zbyszek` | Zbyszek | Ratujesz życie. | papieros w ustach, luźno |
| `street_lighter_thanks_magda` | Magda | Ratujesz życie. | papieros w ustach, luźno |
| `street_lighter_smell_zbyszek` | Zbyszek | Taa. Cały pokój ci się dymi. | papieros w ustach, luźno |
| `street_lighter_smell_magda` | Magda | Taa. Cały pokój ci się dymi. | papieros w ustach, luźno |
| `street_plan_cams` | Nowak | Kamery masz? | rzeczowo, w marszu |
| `street_plan_four_zbyszek` | Zbyszek | Cztery, magnetofon i akumulator. Plecy mi wysiadają. | stęka pod ciężarem torby |
| `street_plan_four_magda` | Magda | Cztery, magnetofon i akumulator. Ręka mi zaraz odpadnie. | stęka pod ciężarem torby |
| `street_plan_why_ewa` | Ewa | Po co akumulator? | zdziwienie |
| `street_plan_why_tomek` | Tomek | Po co akumulator? | zdziwienie |
| `street_plan_power` | Nowak | Tam nie ma prądu. W ochronie za recepcją są stare monitory, podepniemy się. | jak przy każdej robocie |
| `street_plan2_radios` | Nowak | Będziemy się rozdzielać, więc każdy ma krótkofalówkę. A spray? | odhacza listę |
| `street_plan2_ghosts_zbyszek` | Zbyszek | W kieszeni. Szef chce znaków na ścianach, będzie miał znaki. | z przekąsem |
| `street_plan2_ghosts_magda` | Magda | W kieszeni. Szef chce znaków na ścianach, będzie miał znaki. | z przekąsem |
| `street_boss_q_tomek` | Tomek | Szef pewnie już w domu. Pod kocem. | złośliwie, bez złości |
| `street_boss_q_ewa` | Ewa | Szef pewnie już w domu. Pod kocem. | złośliwie, bez złości |
| `street_boss_a_magda` | Magda | On nawet nie wie, jaki dziś dzień. | złośliwie, bez złości |
| `street_boss_a_zbyszek` | Zbyszek | Mój szósty szef. Każdy siedzi pod kocem. | złośliwie, bez złości |
| `street_self_q_ewa` | Ewa | Mały został u sąsiadki. W ostatniej chwili się zlitowała. | ciszej, sam z siebie |
| `street_self_q_tomek` | Tomek | Chcę zdążyć zadzwonić do szpitala. | ciszej, sam z siebie |
| `street_self_q_magda` | Magda | Rok temu o tej porze… Nieważne. Zimno. | ciszej, sam z siebie |
| `street_self_forced_tomek` | Tomek | Skoro już muszę tu być. | ciszej, sam z siebie |
| `street_corner_q_magda` | Magda | Kto stawia hotel na takim zadupiu? | zmarznięty głos |
| `street_corner_q_tomek` | Tomek | Kto stawia hotel na takim zadupiu? | zmarznięty głos |
| `street_corner_q_ewa` | Ewa | Kto stawia hotel na takim zadupiu? | zmarznięty głos |
| `street_corner_a_zbyszek` | Zbyszek | Ktoś, kto dostał ziemię za grosze. | zmarznięty głos |
| `street_corner_a_tomek` | Tomek | Ktoś, kto chciał przyoszczędzić. | zmarznięty głos |
| `street_hotel_here` | Nowak | To chyba tu. | prawie szeptem |
| `street_hotel_sure_tomek` | Tomek | …Nie. To na pewno tu. | prawie szeptem |
| `street_hotel_sure_zbyszek` | Zbyszek | …Nie. To na pewno tu. | prawie szeptem |
| `street_hotel_sure_magda` | Magda | …Nie. To na pewno tu. | prawie szeptem |
| `street_back_q_magda` | Magda | Wracamy. Powiemy, że było zamknięte. | pół żartem, pół serio |
| `street_back_q_ewa` | Ewa | Wracamy. Powiemy, że było zamknięte. | pół żartem, pół serio |
| `street_back_q_tomek` | Tomek | Wracamy. Powiemy, że było zamknięte. | pół żartem, pół serio |
| `street_back_fired_a_magda` | Magda | Nas też. Dobra, chodź. | pół żartem, pół serio |
| `street_back_fired_a_ewa` | Ewa | Nas też. Dobra, chodź. | pół żartem, pół serio |
| `street_back_fired_a_tomek` | Tomek | Nas też. Dobra, chodź. | pół żartem, pół serio |
| `street_back_hour_a_magda` | Magda | Trzymam cię za słowo. | pół żartem, pół serio |
| `street_back_hour_a_ewa` | Ewa | Trzymam cię za słowo. | pół żartem, pół serio |
| `street_back_hour_a_tomek` | Tomek | Trzymam cię za słowo. | pół żartem, pół serio |
| `street_back_home_a_magda` | Magda | No to wchodźmy, zanim zamarzniemy. | pół żartem, pół serio |
| `street_back_home_a_ewa` | Ewa | No to wchodźmy, zanim zamarzniemy. | pół żartem, pół serio |
| `street_back_home_a_tomek` | Tomek | No to wchodźmy, zanim zamarzniemy. | pół żartem, pół serio |
| `fence_a_cut_magda` | Magda | Kurwa… Nic mi nie jest. | przez zęby, z bólu |
| `fence_a_cut_ewa` | Ewa | Kurwa… Nic mi nie jest. | przez zęby, z bólu |
| `fence_a_cut_tomek` | Tomek | Kurwa… Nic mi nie jest. | przez zęby, z bólu |
| `fence_a_lift` | Zbyszek | Podsadźcie dziadka. | przez zęby, z bólu |
| `fence_c_ask` | Magda | Nie pytaj, skąd umiem. | sucho |
| `fence_c_locked_ewa` | Ewa | Ona w ogóle była zamknięta? | sucho |
| `fence_c_locked_zbyszek` | Zbyszek | Ona w ogóle była zamknięta? | sucho |
| `fence_c_locked_tomek` | Tomek | Ona w ogóle była zamknięta? | sucho |

## Kwestie: wejście do hotelu (v0.13 cz. 1)
W holu, twarzą w twarz: **bez radia**, nagrywaj czysto i blisko; pogłos dużego holu dodaje gra. Końcówka id to osoba: gdy pierwszej nie ma w ekipie, tę samą kwestię mówi ktoś inny, więc niektóre teksty nagrywa kilka osób. Przycisków gracza nie nagrywamy.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `enter_hall_draught_magda` | Magda | Przeciąg. | wzrusza ramionami |
| `enter_hall_wind_ewa` | Ewa | Jaki przeciąg? Przecież nie wieje. | spięcie, szeptem i szybko |
| `enter_hall_draught_zbyszek` | Zbyszek | Przeciąg. | wzrusza ramionami |
| `enter_hall_wind_tomek` | Tomek | Jaki przeciąg? Przecież nie wieje. | spięcie, szeptem i szybko |
| `door_try_stuck_tomek` | Tomek | Stary mechanizm. Zaklinowało się na amen. | zdyszany głos, po trzech uderzeniach barkiem |
| `door_try_stuck_zbyszek` | Zbyszek | Stary mechanizm. Zaklinowało się na amen. | zdyszany głos, po trzech uderzeniach barkiem |
| `door_try_jammed_tomek` | Tomek | Zacięło się. Musimy spróbować je wyważyć. | zdyszany głos |
| `door_try_jammed_zbyszek` | Zbyszek | Zacięło się. Musimy spróbować je wyważyć. | zdyszany głos |
| `door_try_three_tomek` | Tomek | Na trzy. | mobilizuje |
| `door_try_three_zbyszek` | Zbyszek | Na trzy. | mobilizuje |
| `door_try_hurry_tomek` | Tomek | No dalej. Razem ze mną. | ponagla |
| `door_try_hurry_zbyszek` | Zbyszek | No dalej. Razem ze mną. | ponagla |
| `door_try_again_tomek` | Tomek | Jeszcze raz! | z wysiłkiem |
| `door_try_again_zbyszek` | Zbyszek | Jeszcze raz! | z wysiłkiem |
| `door_try_once_tomek` | Tomek | Puszcza! Jeszcze raz! | nadzieja |
| `door_try_once_zbyszek` | Zbyszek | Puszcza! Jeszcze raz! | nadzieja |
| `window_plan_window_magda` | Magda | Jest okno. Najwyżej wyjdziemy oknem. | lekko, bez strachu |
| `window_plan_work_ewa` | Ewa | Jebać to. Rozstawiamy kamery, a wyjście się znajdzie. | machnięcie ręką, koniec tematu |
| `window_plan_work_zbyszek` | Zbyszek | Jebać to. Rozstawiamy kamery, a wyjście się znajdzie. | machnięcie ręką, koniec tematu |
| `window_plan_window_tomek` | Tomek | Jest okno. Najwyżej wyjdziemy oknem. | lekko, bez strachu |
| `hall_talk_luxury_magda` | Magda | O kurwa. Ale luksus. | szczery podziw, na wdechu |
| `hall_talk_gold_tomek` | Tomek | Kto to wszystko odkurzał? | sucho, pod nosem |
| `hall_talk_children_ewa` | Ewa | Tu zginęły dzieci. Dwa tygodnie temu. | cicho, poważnie; nikt się nie śmieje |
| `hall_talk_home_magda` | Magda | Dobra. Robimy swoje i do domu. | żeby przerwać ciszę |
| `hall_talk_gold_zbyszek` | Zbyszek | Tyle złota i ani jednego sprawnego grzejnika. | sucho, pod nosem |
| `hall_talk_luxury_zbyszek` | Zbyszek | O kurwa. Ale luksus. | szczery podziw, na wdechu |
| `hall_talk_home_tomek` | Tomek | Dobra. Robimy swoje i do domu. | żeby przerwać ciszę |
| `hall_talk_children_tomek` | Tomek | Tu zginęły dzieci. Dwa tygodnie temu. | cicho, poważnie; nikt się nie śmieje |
| `tape_what_ewa` | Ewa | Kurwa! Co to jest?! | nagły strach, potem złość |
| `tape_calm_magda` | Magda | Dobra. Podłożymy pod nagranie. Szef chciał duchów. | otrząsa się, już po robocie |
| `tape_spray_magda` | Magda | A tym machniemy jakiś znak na ścianie. Pentagram albo coś. | jak o drobiazgu |
| `tape_no_tomek` | Tomek | Ja tego nie maluję. I wy też nie powinniście. | spokojnie, ale twardo |
| `tape_calm_zbyszek` | Zbyszek | Dobra. Podłożymy pod nagranie. Szef chciał duchów. | otrząsa się, już po robocie |
| `tape_not_mine_zbyszek` | Zbyszek | To nie moje. Ta kaseta miała być pusta. | szczere zaskoczenie, cicho |
| `tape_not_mine_magda` | Magda | To nie moje. Ta kaseta miała być pusta. | szczere zaskoczenie, cicho |
| `tape_spray_zbyszek` | Zbyszek | A tym machniemy jakiś znak na ścianie. Pentagram albo coś. | jak o drobiazgu |
| `tape_no_ewa` | Ewa | Tu zginęły dzieci. Serio chcecie po tym mazać? | spokojnie, ale twardo |
| `tape_what_tomek` | Tomek | Kurwa! Co to jest?! | nagły strach, potem złość |
| `tune_talk_where_ewa` | Ewa | Skąd się wzięła melodia na pustej kasecie? | nie daje spokoju |
| `tune_talk_where_tomek` | Tomek | Skąd się wzięła melodia na pustej kasecie? | nie daje spokoju |
| `tune_talk_foil_zbyszek` | Zbyszek | Nie wiem. Sam ją dziś odpakowałem z folii. | sam głos nie wierzy |
| `tune_talk_foil_magda` | Magda | Nie wiem. Sama ją dziś odpakowałam z folii. | sam głos nie wierzy |
| `tune_talk_odd_tomek` | Tomek | Dziwne to jest. | cicho |
| `tune_talk_odd_ewa` | Ewa | To jest bardzo dziwne. | cicho |
| `tune_talk_odd_magda` | Magda | Dziwne to jest. | cicho |
| `tune_talk_quick` | Nowak | Rozstawiamy kamery i spadamy stąd. | ucina temat |
| `radio_test_test_magda` | Magda | Raz, dwa. Słychać mnie? | przez krótkofalówkę |
| `radio_test_test_tomek` | Tomek | Raz, dwa. Słychać mnie? | przez krótkofalówkę |
| `radio_test_test_zbyszek` | Zbyszek | Raz, dwa. Słychać mnie? | przez krótkofalówkę |
| `radio_test_yes` | Nowak | Słychać. | przez krótkofalówkę, sucho |
| `radio_test_joke_magda` | Magda | Ciebie też. Nawet bez radia. | przez krótkofalówkę, lekko |
| `radio_test_joke_tomek` | Tomek | Ciebie też. W stereo. | przez krótkofalówkę, lekko |
| `radio_test_joke_zbyszek` | Zbyszek | No. Droższe niż mój pierwszy samochód, a działa. | przez krótkofalówkę, lekko |
| `radio_test_remind_ewa` | Ewa | Nowak, radio ci miga. | z boku, półgłosem |
| `radio_test_remind_zbyszek` | Zbyszek | Nowak, radio ci miga. | z boku, półgłosem |
| `radio_test_remind_tomek` | Tomek | Nowak, radio ci miga. | z boku, półgłosem |
| `radio_test_remind_magda` | Magda | Nowak, radio ci miga. | z boku, półgłosem |
| `split_ewa` | Ewa | Jasne. Samotna matka do piwnicy. | gorzki żart |
| `split_magda` | Magda | Zawsze chciałam zobaczyć hotel od zaplecza. | ironia |
| `split_tomek` | Tomek | …Dobra. Tylko mówcie do mnie przez radio. | boi się i nie ukrywa |
| `split_zbyszek` | Zbyszek | Trzydzieści jeden lat i znowu piwnica. | sucho, z westchnieniem |

## Kwestie: kamery po kolei (v0.13 cz. 1)
Przez krótkofalówkę (trzaski dodaje gra). Kto mówi, zależy od tego, kogo gracz wysłał do piwnicy.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `cams_online_k1_magda` | Magda | Jedynka stoi. Hol w kadrze, złoto aż kapie. | rzeczowo |
| `cams_online_k2_ewa` | Ewa | Dwójka patrzy prosto na wrota sali. Taśmę policyjną zostawiłam w spokoju. | rzeczowo |
| `k4_snow_k4_ewa` | Ewa | Czwórka też stoi. Piwnica, kurz i nic więcej. | z piwnicy, lekki pogłos |
| `cams_online_k3` | Tomek | Trójka wisi. Pierwsze piętro, korytarz z pokojami. | rzeczowo |
| `cams_online_visible` | Tomek | Sprawdź, czy mnie widać. | ciepło |
| `cams_online_good` | Tomek | To dobrze. Głupio tu tak stać samemu. | ciepło, z uśmiechem |
| `cams_online_waving` | Tomek | Macham. Jak na weselu u kuzyna. | żart, uśmiech słychać w głosie |
| `cams_online_sign_magda` | Magda | Znak wygląda jak prawdziwy. | z zadowoleniem, trochę za długo patrzy |
| `k4_snow_watch_magda` | Magda | Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży. | spokojnie |
| `cams_online_k1` | Ewa | Jedynka stoi. Powinieneś widzieć hol. | rzeczowo |
| `cams_online_k2` | Magda | Dwójka patrzy prosto na wrota sali. Taśma policyjna gratis. | rzeczowo |
| `k4_snow_k4` | Magda | Czwórka też stoi. Piwnica jak piwnica. | z piwnicy, lekki pogłos |
| `cams_online_sign` | Ewa | Znak wygląda jak prawdziwy. | z zadowoleniem, trochę za długo patrzy |
| `k4_snow_watch` | Ewa | Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży. | spokojnie |
| `cams_online_k2_tomek` | Tomek | Dwójka stoi, patrzy na wrota sali. Wolałbym, żeby patrzyła gdzie indziej. | rzeczowo |
| `k4_snow_k4_tomek` | Tomek | Czwórka też stoi. Piwnica jak piwnica. Powtarzam to sobie od schodów. | z piwnicy, lekki pogłos |
| `cams_online_k3_magda` | Magda | Trójka wisi. Pierwsze piętro, korytarz z pokojami. | rzeczowo |
| `cams_online_visible_magda` | Magda | Sprawdź, czy mnie widać. | ciepło |
| `cams_online_good_magda` | Magda | No i dobrze. Drugi raz się nie czeszę. | ciepło, z uśmiechem |
| `cams_online_waving_magda` | Magda | Macham. Pozdrawiam całą redakcję i pana kierownika. | żart, uśmiech słychać w głosie |
| `cams_online_k1_zbyszek` | Zbyszek | Jedynka stoi, hol w kadrze. Ostrość taka, na jaką ten sprzęt pozwala. | rzeczowo |
| `cams_online_sign_zbyszek` | Zbyszek | Znak wygląda jak prawdziwy. | z zadowoleniem, trochę za długo patrzy |
| `k4_snow_watch_zbyszek` | Zbyszek | Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży. | spokojnie |
| `cams_online_k3_zbyszek` | Zbyszek | Trójka wisi. Pierwsze piętro, korytarz z pokojami. | rzeczowo |
| `cams_online_visible_zbyszek` | Zbyszek | Sprawdź, czy mnie widać. | ciepło |
| `cams_online_good_zbyszek` | Zbyszek | No. Całe życie za kamerą, a teraz przed. | ciepło, z uśmiechem |
| `cams_online_waving_zbyszek` | Zbyszek | Macham, macham. Trzydzieści jeden lat pracy i na co mi przyszło. | żart, uśmiech słychać w głosie |
| `cams_online_k2_zbyszek` | Zbyszek | Dwójka stoi, patrzy prosto na wrota sali. Taśmy policyjnej nie ruszałem. | rzeczowo |
| `k4_snow_k4_zbyszek` | Zbyszek | Czwórka też stoi. Kręciłem w gorszych piwnicach. | z piwnicy, lekki pogłos |

## Kwestie: niepokój (v0.13 cz. 2)
Od drzwi na K3 do melodii zza wrót (`AKT-1.md` rozdz. 5–7). Wszystko poza Nowakiem przez krótkofalówkę, tylko osoba w bazie mówi do gracza wprost, gdy siedzi obok niego. Kto mówi, zależy od składu i od tego, kto rozstawiał kamerę w piwnicy. Nikt tu nie straszy: im zwyczajniej to brzmi, tym lepiej.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `first_unease_again` | Tomek | Znowu przeciąg? | lekko, pół żartem |
| `first_unease_again_magda` | Magda | Znowu przeciąg? | lekko, pół żartem |
| `first_unease_again_zbyszek` | Zbyszek | Znowu przeciąg? | lekko, pół żartem |
| `first_unease_draught_magda` | Magda | …Pewnie tak. | chwila wahania, pierwszy raz niepewnie |
| `first_unease_draught` | Ewa | …Pewnie tak. | chwila wahania, pierwszy raz niepewnie |
| `first_unease_draught_zbyszek` | Zbyszek | …Pewnie tak. | chwila wahania, pierwszy raz niepewnie |
| `first_unease_coming` | Tomek | Dobra. Idę na galerię, do mikrofonów. | chce już stamtąd iść |
| `first_unease_coming_magda` | Magda | Już mnie tu nie ma. Idę na galerię, do mikrofonów. | chce już stamtąd iść |
| `first_unease_coming_zbyszek` | Zbyszek | Idę, szefie. Na galerię, do mikrofonów. | chce już stamtąd iść |
| `first_unease_staying` | Tomek | Dobra. Chwilę. Tylko mów coś do mnie. | nie jest mu ani jej do śmiechu |
| `first_unease_staying_magda` | Magda | Dobra, stoję. Ale jak mnie coś zje, to na twój rachunek. | nie jest mu ani jej do śmiechu |
| `first_unease_staying_zbyszek` | Zbyszek | Dobra, postoję. Ale chwilę, szefie. Nie dłużej. | nie jest mu ani jej do śmiechu |
| `stayed_enough` | Tomek | Wystarczy. Idę na galerię, do mikrofonów. | z ulgą, że może odejść |
| `stayed_enough_magda` | Magda | Starczy tych atrakcji. Idę na galerię, do mikrofonów. | z ulgą, że może odejść |
| `stayed_enough_zbyszek` | Zbyszek | Starczy tego. Idę na galerię, do mikrofonów. | z ulgą, że może odejść |
| `first_unease_ajar` | Tomek | Nie? Przecież stoją otworem. Idę na galerię, do mikrofonów. | zdziwienie |
| `first_unease_ajar_magda` | Magda | Nie? To przetrzyj ekran, stoją otworem. Idę na galerię, do mikrofonów. | zdziwienie |
| `first_unease_ajar_zbyszek` | Zbyszek | Nie? To przetrzyj ekran, bo stoją otworem. Idę na galerię, do mikrofonów. | zdziwienie |
| `cams_online_nobody` | Tomek | Halo? …Dobra, nieważne. | czeka na odpowiedź, macha ręką |
| `cams_online_nobody_magda` | Magda | Halo? …Dobra, nieważne. | czeka na odpowiedź, macha ręką |
| `cams_online_nobody_zbyszek` | Zbyszek | Halo? …Dobra, nieważne. | czeka na odpowiedź, macha ręką |
| `cams_online_tap` | Ewa | Nowak, jedynka. Stuknij w obraz i sprawdź. | ponaglenie, bez złości |
| `cams_online_tap_magda` | Magda | Nowak, jedynka. Stuknij w obraz i sprawdź. | ponaglenie, bez złości |
| `cams_online_tap_zbyszek` | Zbyszek | Nowak, jedynka. Stuknij w obraz i sprawdź. | ponaglenie, bez złości |
| `cams_online_tap2` | Magda | Szefie, dwójka. Stuknij i powiedz, czy ostro. | ponaglenie, bez złości |
| `cams_online_tap2_ewa` | Ewa | Szefie, dwójka. Stuknij i powiedz, czy ostro. | ponaglenie, bez złości |
| `cams_online_tap2_tomek` | Tomek | Szefie, dwójka. Stuknij i powiedz, czy ostro. | ponaglenie, bez złości |
| `cams_online_tap2_zbyszek` | Zbyszek | Szefie, dwójka. Stuknij i powiedz, czy ostro. | ponaglenie, bez złości |
| `first_unease_look` | Tomek | Halo, patrzysz na trójkę? | ponaglenie, lekko |
| `first_unease_look_magda` | Magda | Halo, patrzysz na trójkę? | ponaglenie, lekko |
| `first_unease_look_zbyszek` | Zbyszek | Halo, patrzysz na trójkę? | ponaglenie, lekko |
| `first_unease_tap3` | Ewa | Stuknij jeszcze w trójkę. Została niesprawdzona. | zza pleców, przypomina |
| `first_unease_tap3_magda` | Magda | Stuknij jeszcze w trójkę. Została niesprawdzona. | zza pleców, przypomina |
| `first_unease_tap3_zbyszek` | Zbyszek | Stuknij jeszcze w trójkę. Została niesprawdzona. | zza pleców, przypomina |
| `k4_snow_tap4` | Ewa | Czwórka doszła. Stuknij, zobacz, jak wygląda. | zza pleców, przypomina |
| `k4_snow_tap4_magda` | Magda | Czwórka doszła. Stuknij, zobacz, jak wygląda. | zza pleców, przypomina |
| `k4_snow_tap4_zbyszek` | Zbyszek | Czwórka doszła. Stuknij, zobacz, jak wygląda. | zza pleców, przypomina |
| `k4_snow_dead` | Ewa | Czwórka padła. Chujowy sprzęt. | zirytowanie, nie strach |
| `k4_snow_dead_magda` | Magda | Czwórka padła. Chujowy sprzęt. | zirytowanie, nie strach |
| `k4_snow_dead_zbyszek` | Zbyszek | Czwórka padła. Chujowy sprzęt. | zirytowanie, nie strach |
| `k4_snow_cable` | Ewa | Trzeba ruszyć kabel. | rzeczowo |
| `k4_snow_cable_magda` | Magda | Trzeba ruszyć kabel. | rzeczowo |
| `k4_snow_cable_zbyszek` | Zbyszek | Trzeba ruszyć kabel. | rzeczowo |
| `k4_snow_relief` | Magda | I za to cię lubię, szefie. | ulga, której nie umie ukryć |
| `k4_snow_relief_ewa` | Ewa | Dzięki. Mnie tam drugi raz nie ciągnie. | ulga, której nie umie ukryć |
| `k4_snow_relief_tomek` | Tomek | Dzięki. Naprawdę, dzięki. | ulga, której nie umie ukryć |
| `k4_snow_relief_zbyszek` | Zbyszek | I dobrze. Moje kolana mają dość tych schodów. | ulga, której nie umie ukryć |
| `k4_snow_boss` | Ewa | Ty tu jesteś szefem. Ty idziesz. | krótko, bez dyskusji |
| `k4_snow_boss_magda` | Magda | Ty tu jesteś szefem. Ty idziesz. | krótko, bez dyskusji |
| `k4_snow_boss_zbyszek` | Zbyszek | Ty tu jesteś szefem. Ty idziesz. | krótko, bez dyskusji |
| `cable_check` | Nowak | Sprawdź, czy teraz widać obraz. | przez radio, zwyczajnie |
| `cable_picture_magda` | Magda | Jest obraz. | rzeczowo, zadowolenie |
| `cable_picture` | Ewa | Jest obraz. | rzeczowo, zadowolenie |
| `cable_picture_zbyszek` | Zbyszek | Jest obraz. | rzeczowo, zadowolenie |
| `wet_prints_what` | Nowak | Co to jest… | bardzo cicho, do siebie |
| `wardrobe_ask_why_magda` | Magda | Po co otwierałeś tę szafę? | zdziwienie, bez pretensji |
| `wardrobe_ask_why` | Ewa | Po co otwierałeś tę szafę? | zdziwienie, bez pretensji |
| `wardrobe_ask_why_zbyszek` | Zbyszek | Po co otwierałeś tę szafę? | zdziwienie, bez pretensji |
| `wardrobe_ask_what_prints_magda` | Magda | Jakie ślady? Nic nie widzę. | patrzy na monitor, naprawdę nic nie widzi |
| `wardrobe_ask_what_prints` | Ewa | Jakie ślady? Nic nie widzę. | patrzy na monitor, naprawdę nic nie widzi |
| `wardrobe_ask_what_prints_zbyszek` | Zbyszek | Jakie ślady? Nic nie widzę. | patrzy na monitor, naprawdę nic nie widzi |
| `wardrobe_ask_faster_magda` | Magda | Sprawdzaj szybciej. | niecierpliwie |
| `wardrobe_ask_faster` | Ewa | Sprawdzaj szybciej. | niecierpliwie |
| `wardrobe_ask_faster_zbyszek` | Zbyszek | Sprawdzaj szybciej. | niecierpliwie |
| `wardrobe_ask_alone_magda` | Magda | Cały czas byłeś tam sam. | spokojnie, bez cienia groźby |
| `wardrobe_ask_alone` | Ewa | Cały czas byłeś tam sam. | spokojnie, bez cienia groźby |
| `wardrobe_ask_alone_zbyszek` | Zbyszek | Cały czas byłeś tam sam. | spokojnie, bez cienia groźby |
| `wardrobe_ask_you_made` | Nowak | Nie rób sobie jaj. Wiem, że to ty je zrobiłaś. / …zrobiłeś. | zły, chce w to wierzyć (dwie wersje) |
| `wardrobe_ask_somebody` | Nowak | Nie rób sobie jaj. Ktoś tu był. | zły, ogląda się |
| `wardrobe_ask_swear_ewa` | Ewa | Przysięgam, że nie. | poważnie, pierwszy raz bez żartu |
| `wardrobe_ask_swear_magda` | Magda | Przysięgam, że nie. | poważnie, pierwszy raz bez żartu |
| `wardrobe_ask_swear_zbyszek` | Zbyszek | Przysięgam, że nie. | poważnie, pierwszy raz bez żartu |
| `wardrobe_ask_enough` | Nowak | Taa. Skończ pierdolić, nie pora na żarty. | ucina |
| `smoke_panting_ewa` | Ewa | Co się dzieje? Słyszę, jak dyszysz. | zaniepokojenie |
| `smoke_panting_magda` | Magda | Co się dzieje? Słyszę, jak dyszysz. | zaniepokojenie |
| `smoke_panting_zbyszek` | Zbyszek | Co się dzieje? Słyszę, jak dyszysz. | zaniepokojenie |
| `smoke_fine` | Nowak | Nic. Nic się nie stało. | za szybko, jeszcze bez tchu |
| `hall_song_stop` | Nowak | Wyłącz to. | cicho, zmęczenie, hamuje złość |
| `hall_song_what_magda` | Magda | Co mam wyłączyć? | szczere zdziwienie |
| `hall_song_what_zbyszek` | Zbyszek | Co mam wyłączyć? | szczere zdziwienie |
| `hall_song_recorder` | Nowak | Magnetofon. | przez zęby |
| `hall_song_counter_magda` | Magda | To nie ja. Leży na ladzie. | krótko; to nie żart |
| `hall_song_counter_zbyszek` | Zbyszek | To nie ja. Leży na ladzie. | krótko; to nie żart |
| `hall_song_damn` | Nowak | Co, kurwa… | szeptem, do siebie |
| `hall_song_too_ewa` | Ewa | Ja też to słyszałam. | cicho, po chwili |
| `hall_song_too_tomek` | Tomek | Ja też to słyszałem. | cicho, po chwili |
| `hall_song_pipes_tomek` | Tomek | Przesłyszeliście się. Stary budynek, rury. | pewnym głosem, ucina temat |
| `hall_song_pipes_magda` | Magda | Przesłyszeliście się. Stary budynek, rury. | pewnym głosem, ucina temat |
| `tape_look_off` | Nowak | Szpulki stoją. Lampka się nie świeci. | szeptem |

Oddech, dmuchnięcie przy uchu i drapanie są zrobione w kodzie (`src/cellarsound.js`), nie trzeba ich nagrywać.

## Kwestie: gazeta, okno, ogień, wrota (v0.13 cz. 3)
Od gazety pod wrotami do nagrania, na którym wrota otwierają się same (`AKT-1.md` rozdz. 8–9). W holu wszyscy mówią normalnie, twarzą w twarz, dopiero z daleka przez krótkofalówkę. Tu kończą się żarty: im dalej, tym ciszej i krócej. Wszystkie teksty są [robocze].

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `paper_seen_what` | Ewa | Co tam leży? Pod wrotami. | spokojnie, zwykłe pytanie |
| `paper_seen_what_magda` | Magda | Co tam leży? Pod wrotami. | spokojnie, zwykłe pytanie |
| `paper_seen_what_tomek` | Tomek | Co tam leży? Pod wrotami. | spokojnie, zwykłe pytanie |
| `paper_seen_what_zbyszek` | Zbyszek | Co tam leży? Pod wrotami. | spokojnie, zwykłe pytanie |
| `paper_call_all` | Nowak | Wszyscy do holu. Natychmiast. | krótko, po szefowsku, już bez żartu |
| `paper_call_coming` | Tomek | Idę. Co się stało? | zdziwienie |
| `paper_call_coming_ewa` | Ewa | Idę. Co się stało? | zdziwienie |
| `paper_call_coming_magda` | Magda | Idę. Co się stało? | zdziwienie |
| `paper_call_coming_zbyszek` | Zbyszek | Idę. Co się stało? | zdziwienie |
| `whose_joke_read_ewa` | Ewa | „Najgorętsza noc karnawału”. Pierwszy stycznia. | czyta na głos, coraz ciszej |
| `whose_joke_read_tomek` | Tomek | „Najgorętsza noc karnawału”. Pierwszy stycznia. | czyta na głos, coraz ciszej |
| `whose_joke_joke_tomek` | Tomek | Czyj to głupi żart? | zły śmiech bez śmiechu |
| `whose_joke_joke_magda` | Magda | Czyj to głupi żart? | zły śmiech bez śmiechu |
| `whose_joke_yours_zbyszek_ewa` | Ewa | Zbyszek, twój magnetofon. Twoja torba. Twoja gazeta? | oskarżenie, po kolei |
| `whose_joke_yours_zbyszek_magda` | Magda | Zbyszek, twój magnetofon. Twoja torba. Twoja gazeta? | oskarżenie, po kolei |
| `whose_joke_yours_zbyszek_tomek` | Tomek | Zbyszek, twój magnetofon. Twoja torba. Twoja gazeta? | oskarżenie, po kolei |
| `whose_joke_not_mine` | Zbyszek | Torba moja. Gazeta nie. Z dzieci nie robię żartów. | twardo, obrażony ton |
| `whose_joke_yours_magda_ewa` | Ewa | Magda, twój magnetofon. Twoja torba. Twoja gazeta? | oskarżenie, po kolei |
| `whose_joke_yours_magda_tomek` | Tomek | Magda, twój magnetofon. Twoja torba. Twoja gazeta? | oskarżenie, po kolei |
| `whose_joke_you_sign_ewa` | Ewa | Nowak, to ty, prawda? Znak na ścianie to też był twój pomysł. | cicho, patrzy prosto na gracza |
| `whose_joke_you_sign_magda` | Magda | Nowak, to ty, prawda? Znak na ścianie to też był twój pomysł. | cicho, patrzy prosto na gracza |
| `whose_joke_you_plain_ewa` | Ewa | Nowak, to ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego. | cicho, patrzy prosto na gracza |
| `whose_joke_you_plain_magda` | Magda | Nowak, to ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego. | cicho, patrzy prosto na gracza |
| `whose_joke_not_me` | Nowak | Nie ja. | od razu |
| `whose_joke_insist_tomek` | Tomek | Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury. | niechętnie, zaczyna wierzyć |
| `whose_joke_insist_magda` | Magda | Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury. | niechętnie, zaczyna wierzyć |
| `whose_joke_doubt_tomek` | Tomek | Sam mówiłeś, że to rury. Rury nie roznoszą gazet. | gorzko |
| `whose_joke_doubt_zbyszek` | Zbyszek | Sam mówiłeś, że to rury. Rury nie roznoszą gazet. | gorzko |
| `whose_joke_first_ewa` | Ewa | Pierwszy stycznia. Przecież paliło się w sylwestra, w nocy. | powoli, dopiero teraz to liczy |
| `whose_joke_first_magda` | Magda | Pierwszy stycznia. Przecież paliło się w sylwestra, w nocy. | powoli, dopiero teraz to liczy |
| `whose_joke_first_tomek` | Tomek | Pierwszy stycznia. Przecież paliło się w sylwestra, w nocy. | powoli, dopiero teraz to liczy |
| `whose_joke_when_magda` | Magda | To kiedy oni to wydrukowali? | szeptem |
| `whose_joke_when_tomek` | Tomek | To kiedy oni to wydrukowali? | szeptem |
| `whose_joke_when_ewa` | Ewa | To kiedy oni to wydrukowali? | szeptem |
| `whose_joke_no_papers_zbyszek` | Zbyszek | W Nowy Rok gazety nie wychodzą. | rzeczowo, potem nikt się nie odzywa |
| `whose_joke_no_papers_tomek` | Tomek | W Nowy Rok gazety nie wychodzą. | rzeczowo, potem nikt się nie odzywa |
| `whose_joke_no_papers_ewa` | Ewa | W Nowy Rok gazety nie wychodzą. | rzeczowo, potem nikt się nie odzywa |
| `whose_joke_fax_zbyszek` | Zbyszek | Szef faksu nie umie obsłużyć. | próba żartu, nikt się nie śmieje |
| `whose_joke_fax_magda` | Magda | Szef faksu nie umie obsłużyć. | próba żartu, nikt się nie śmieje |
| `whose_joke_fax_ewa` | Ewa | Szef faksu nie umie obsłużyć. | próba żartu, nikt się nie śmieje |
| `whose_joke_then_who_tomek` | Tomek | To kto? | głos się łamie |
| `whose_joke_then_who_ewa` | Ewa | To kto? | głos się łamie |
| `whose_joke_then_who_zbyszek` | Zbyszek | To kto? | głos się łamie |
| `window_out_out_tomek` | Tomek | Wychodzę. Oknem. | już idzie |
| `window_out_out_ewa` | Ewa | Wychodzę. Oknem. | już idzie |
| `boarded_window_who_shut_magda` | Magda | Kto zasłonił okno? | staje w pół kroku |
| `boarded_window_who_shut_ewa` | Ewa | Kto zasłonił okno? | staje w pół kroku |
| `boarded_window_nobody_zbyszek` | Zbyszek | Nikt. Nikogo tu nie było. | bez przekonania, cicho |
| `boarded_window_nobody_tomek` | Tomek | Nikt. Nikogo tu nie było. | bez przekonania, cicho |
| `boarded_window_nobody_ewa` | Ewa | Nikt. Nikogo tu nie było. | bez przekonania, cicho |
| `boarded_window_were_not_magda` | Magda | …Tu nie było desek. | szeptem, po długiej ciszy |
| `boarded_window_were_not_ewa` | Ewa | …Tu nie było desek. | szeptem, po długiej ciszy |
| `boarded_window_inside_zbyszek` | Zbyszek | Przybite. Od środka. | z przerwą między zdaniami |
| `boarded_window_inside_tomek` | Tomek | Przybite. Od środka. | z przerwą między zdaniami |
| `boarded_window_inside_ewa` | Ewa | Przybite. Od środka. | z przerwą między zdaniami |
| `boarded_window_delivery_zbyszek` | Zbyszek | Drzwi dostaw! | krzyk przez ramię, biegnie |
| `boarded_window_delivery_magda` | Magda | Drzwi dostaw! | krzyk przez ramię, biegnie |
| `boarded_window_stuck_tomek` | Tomek | Ani drgną. Ani drgną! | zadyszka, drugi raz prawie krzyk |
| `boarded_window_stuck_ewa` | Ewa | Ani drgną. Ani drgną! | zadyszka, drugi raz prawie krzyk |
| `boarded_window_burnt_ewa` | Ewa | Osmalone. Jak… jak z pożaru. | urywa, cicho |
| `boarded_window_burnt_magda` | Magda | Osmalone. Jak… jak z pożaru. | urywa, cicho |
| `door_hand_blood` | Ewa | Na klamce jest krew. | świeci na klamkę |
| `door_hand_blood_magda` | Magda | Na klamce jest krew. | świeci na klamkę |
| `door_hand_blood_tomek` | Tomek | Na klamce jest krew. | świeci na klamkę |
| `door_hand_blood_zbyszek` | Zbyszek | Na klamce jest krew. | świeci na klamkę |
| `door_hand_blood_ewa` | Ewa | Na klamce jest krew. | świeci na klamkę |
| `door_hand_blood` | Magda | Na klamce jest krew. | świeci na klamkę |
| `door_hand_mine` | Magda | Ja mam rozciętą kostkę, nie rękę. To nie moja krew. | zaczyna rzeczowo, kończy przestraszonym głosem |
| `door_hand_mine` | Ewa | Ja mam rozciętą kostkę, nie rękę. To nie moja krew. | zaczyna rzeczowo, kończy przestraszonym głosem |
| `door_hand_mine` | Tomek | Ja mam rozciętą kostkę, nie rękę. To nie moja krew. | zaczyna rzeczowo, kończy przestraszonym głosem |
| `door_hand_whose` | Nowak | To czyja to dłoń? | cicho, naprawdę pyta |
| `door_hand_paint_ewa` | Ewa | To farba. Nasza, z torby. Tak? | z nadzieją; „Tak?” prosi o potwierdzenie |
| `door_hand_paint` | Magda | To farba. Nasza, z torby. Tak? | z nadzieją; „Tak?” prosi o potwierdzenie |
| `door_hand_paint_tomek` | Tomek | To farba. Nasza, z torby. Tak? | z nadzieją; „Tak?” prosi o potwierdzenie |
| `door_hand_paint_zbyszek` | Zbyszek | To farba. Nasza, z torby. Tak? | z nadzieją; „Tak?” prosi o potwierdzenie |
| `door_hand_paint` | Ewa | To farba. Nasza, z torby. Tak? | z nadzieją; „Tak?” prosi o potwierdzenie |
| `door_hand_paint_magda` | Magda | To farba. Nasza, z torby. Tak? | z nadzieją; „Tak?” prosi o potwierdzenie |
| `door_hand_own_ewa` | Ewa | To moja dłoń. | szeptem, bez strachu, stwierdza fakt |
| `door_hand_own_magda` | Magda | To moja dłoń. | szeptem, bez strachu, stwierdza fakt |
| `door_hand_own` | Tomek | To moja dłoń. | szeptem, bez strachu, stwierdza fakt |
| `door_hand_own_zbyszek` | Zbyszek | To moja dłoń. | szeptem, bez strachu, stwierdza fakt |
| `door_hand_clean_ewa` | Ewa | Nie mam nawet zadrapania. | szeptem, patrzy na swoją rękę |
| `door_hand_clean_magda` | Magda | Nie mam nawet zadrapania. | szeptem, patrzy na swoją rękę |
| `door_hand_clean` | Tomek | Nie mam nawet zadrapania. | szeptem, patrzy na swoją rękę |
| `door_hand_clean_zbyszek` | Zbyszek | Nie mam nawet zadrapania. | szeptem, patrzy na swoją rękę |
| `door_hand_away` | Ewa | Odsuń się od tego. | spokojnie i stanowczo |
| `door_hand_away_magda` | Magda | Odsuń się od tego. | spokojnie i stanowczo |
| `door_hand_away_tomek` | Tomek | Odsuń się od tego. | spokojnie i stanowczo |
| `door_hand_away_zbyszek` | Zbyszek | Odsuń się od tego. | spokojnie i stanowczo |
| `door_hand_away_ewa` | Ewa | Odsuń się od tego. | spokojnie i stanowczo |
| `door_hand_away` | Magda | Odsuń się od tego. | spokojnie i stanowczo |
| `boarded_window_wired_magda` | Magda | Przez szparę widać siatkę. Dziura jest zadrutowana. | z twarzą przy szparze |
| `boarded_window_wired_tomek` | Tomek | Przez szparę widać siatkę. Dziura jest zadrutowana. | z twarzą przy szparze |
| `boarded_window_wired_ewa` | Ewa | Przez szparę widać siatkę. Dziura jest zadrutowana. | z twarzą przy szparze |
| `boarded_window_our_hole_ewa` | Ewa | Przecież tamtędy weszliśmy. | ciszej niż poprzednia osoba |
| `boarded_window_our_hole_zbyszek` | Zbyszek | Przecież tamtędy weszliśmy. | ciszej niż poprzednia osoba |
| `boarded_window_chain_zbyszek` | Zbyszek | Łańcuch. Od środka. | zadyszka |
| `boarded_window_chain_magda` | Magda | Łańcuch. Od środka. | zadyszka |
| `embers_hear_tomek` | Tomek | Słyszycie? Coś się pali. | przerywa ciszę, nasłuchuje |
| `embers_hear_ewa` | Ewa | Słyszycie? Coś się pali. | przerywa ciszę, nasłuchuje |
| `embers_below_ewa` | Ewa | Z dołu. Z piwnicy. | pewność, której nie chce |
| `embers_below_magda` | Magda | Z dołu. Z piwnicy. | pewność, której nie chce |
| `embers_below_zbyszek` | Zbyszek | Z dołu. Z piwnicy. | pewność, której nie chce |
| `embers_cams` | Ewa | Wracam do kamer. Ale nie w pojedynkę. | udaje rozsądek |
| `embers_cams_magda` | Magda | Wracam do kamer. Ale nie w pojedynkę. | udaje rozsądek |
| `embers_cams_tomek` | Tomek | Wracam do kamer. Ale nie w pojedynkę. | udaje rozsądek |
| `embers_cams_zbyszek` | Zbyszek | Wracam do kamer. Ale nie w pojedynkę. | udaje rozsądek |
| `embers_with_you` | Zbyszek | Idę z tobą. Na dół drugi raz nie zejdę. | szybko, bez wstydu |
| `embers_with_you_ewa` | Ewa | Idę z tobą. Na dół drugi raz nie zejdę. | szybko, bez wstydu |
| `embers_with_you_magda` | Magda | Idę z tobą. Na dół drugi raz nie zejdę. | szybko, bez wstydu |
| `embers_with_you_tomek` | Tomek | Idę z tobą. Na dół drugi raz nie zejdę. | szybko, bez wstydu |
| `embers_behind` | Tomek | Idę za tobą. | mało przekonująco |
| `embers_behind_ewa` | Ewa | Idę za tobą. | mało przekonująco |
| `embers_behind_magda` | Magda | Idę za tobą. | mało przekonująco |
| `embers_behind_zbyszek` | Zbyszek | Idę za tobą. | mało przekonująco |
| `child_hands_nothing` | Tomek | …Mówiłeś, że nic tu nie ma. | szeptem, z wyrzutem |
| `child_hands_nothing_ewa` | Ewa | …Mówiłeś, że nic tu nie ma. | szeptem, z wyrzutem |
| `child_hands_nothing_magda` | Magda | …Mówiłeś, że nic tu nie ma. | szeptem, z wyrzutem |
| `child_hands_nothing_zbyszek` | Zbyszek | …Mówiłeś, że nic tu nie ma. | szeptem, z wyrzutem |
| `cold_furnace_cold` | Tomek | Zimny jak lód. | zdziwienie, ręka na piecu |
| `cold_furnace_cold_ewa` | Ewa | Zimny jak lód. | zdziwienie, ręka na piecu |
| `cold_furnace_cold_magda` | Magda | Zimny jak lód. | zdziwienie, ręka na piecu |
| `cold_furnace_cold_zbyszek` | Zbyszek | Zimny jak lód. | zdziwienie, ręka na piecu |
| `cold_furnace_cold_me` | Nowak | Zimny jak lód. |  |
| `ballroom_open_open` | Ewa | Drzwi od sali balowej są otwarte. | cicho, bez emocji |
| `ballroom_open_open_magda` | Magda | Drzwi od sali balowej są otwarte. | cicho, bez emocji |
| `ballroom_open_open_tomek` | Tomek | Drzwi od sali balowej są otwarte. | cicho, bez emocji |
| `ballroom_open_open_zbyszek` | Zbyszek | Drzwi od sali balowej są otwarte. | cicho, bez emocji |
| `ballroom_open_nobody` | Ewa | Nikt ich nie otwierał. | jeszcze ciszej |
| `ballroom_open_nobody_magda` | Magda | Nikt ich nie otwierał. | jeszcze ciszej |
| `ballroom_open_nobody_tomek` | Tomek | Nikt ich nie otwierał. | jeszcze ciszej |
| `ballroom_open_nobody_zbyszek` | Zbyszek | Nikt ich nie otwierał. | jeszcze ciszej |
| `gates_rewind_rewind` | Ewa | Cofnij nagranie. Sam zobacz. | pokazuje głową na monitor |
| `gates_rewind_rewind_magda` | Magda | Cofnij nagranie. Sam zobacz. | pokazuje głową na monitor |
| `gates_rewind_rewind_tomek` | Tomek | Cofnij nagranie. Sam zobacz. | pokazuje głową na monitor |
| `gates_rewind_rewind_zbyszek` | Zbyszek | Cofnij nagranie. Sam zobacz. | pokazuje głową na monitor |
| `gates_seen_nobody` | Nowak | Otwierają się same. Nikogo przy nich nie ma. | do siebie, patrzy na obraz |
| `gates_seen_paper_gone` | Zbyszek | Gazety też już nie ma. | dopiero teraz to widzi |
| `gates_seen_paper_gone_ewa` | Ewa | Gazety też już nie ma. | dopiero teraz to widzi |
| `gates_seen_paper_gone_magda` | Magda | Gazety też już nie ma. | dopiero teraz to widzi |
| `gates_seen_paper_gone_tomek` | Tomek | Gazety też już nie ma. | dopiero teraz to widzi |
| `gates_seen_exit` | Tomek | Sala ma z tyłu wyjście ewakuacyjne. | chwyta się tego jak deski |
| `gates_seen_exit_ewa` | Ewa | Sala ma z tyłu wyjście ewakuacyjne. | chwyta się tego jak deski |
| `gates_seen_exit_magda` | Magda | Sala ma z tyłu wyjście ewakuacyjne. | chwyta się tego jak deski |
| `gates_seen_exit_zbyszek` | Zbyszek | Sala ma z tyłu wyjście ewakuacyjne. | chwyta się tego jak deski |

## Kwestie: sala balowa i balon (v0.14)
Ostatnie sceny pierwszej połowy (`SCENY.md` 14–16). W sali mówi się szeptem albo półgłosem. Wszystkie teksty są [robocze].

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `ballroom_walk_together` | Zbyszek | Nie idziesz tam bez nas. | krótko, bez dyskusji |
| `ballroom_walk_together_ewa` | Ewa | Nie idziesz tam bez nas. | krótko, bez dyskusji |
| `ballroom_walk_together_magda` | Magda | Nie idziesz tam bez nas. | krótko, bez dyskusji |
| `ballroom_walk_together_tomek` | Tomek | Nie idziesz tam bez nas. | krótko, bez dyskusji |
| `ballroom_walk_stay` | Ewa | Zostaję przy kamerach. Ktoś musi was widzieć. | spokojnie, trochę z ulgą |
| `ballroom_walk_stay_magda` | Magda | Zostaję przy kamerach. Ktoś musi was widzieć. | spokojnie, trochę z ulgą |
| `ballroom_walk_stay_tomek` | Tomek | Zostaję przy kamerach. Ktoś musi was widzieć. | spokojnie, trochę z ulgą |
| `ballroom_walk_stay_zbyszek` | Zbyszek | Zostaję przy kamerach. Ktoś musi was widzieć. | spokojnie, trochę z ulgą |
| `ballroom_alone_wait` | Tomek | Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne. | zadyszka, biegnie za graczem |
| `ballroom_alone_wait_ewa` | Ewa | Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne. | zadyszka, biegnie za graczem |
| `ballroom_alone_wait_magda` | Magda | Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne. | zadyszka, biegnie za graczem |
| `ballroom_alone_wait_zbyszek` | Zbyszek | Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne. | zadyszka, biegnie za graczem |
| `ballroom_dolls_what` | Nowak | Co tu się, kurwa, dzieje? | szeptem, z niedowierzaniem |
| `ballroom_dolls_kids` | Tomek | To są te dzieci z gazety. | bardzo cicho |
| `ballroom_dolls_kids_ewa` | Ewa | To są te dzieci z gazety. | bardzo cicho |
| `ballroom_dolls_kids_magda` | Magda | To są te dzieci z gazety. | bardzo cicho |
| `ballroom_dolls_kids_zbyszek` | Zbyszek | To są te dzieci z gazety. | bardzo cicho |
| `ballroom_dolls_only` | Zbyszek | To lalki. To tylko lalki. | szeptem, do siebie |
| `ballroom_dolls_only_ewa` | Ewa | To lalki. To tylko lalki. | szeptem, do siebie |
| `ballroom_dolls_only_magda` | Magda | To lalki. To tylko lalki. | szeptem, do siebie |
| `ballroom_dolls_only_tomek` | Tomek | To lalki. To tylko lalki. | szeptem, do siebie |
| `fire_exit_help` | Nowak | Pomóż mi. | krótko, przez ramię |
| `fire_exit_welded` | Tomek | Zaspawane. Ktoś je zaspawał. | zadyszka, potem rozumie, co mówi |
| `fire_exit_welded_ewa` | Ewa | Zaspawane. Ktoś je zaspawał. | zadyszka, potem rozumie, co mówi |
| `fire_exit_welded_magda` | Magda | Zaspawane. Ktoś je zaspawał. | zadyszka, potem rozumie, co mówi |
| `fire_exit_welded_zbyszek` | Zbyszek | Zaspawane. Ktoś je zaspawał. | zadyszka, potem rozumie, co mówi |
| `balloon_who` | Nowak | On go trzymał. Kto to zrobił? | szeptem, patrzy na balon |
| `balloon_react` | Tomek | Nikogo tam nie było. Przecież byśmy usłyszeli. | głos się łamie, każdy po swojemu |
| `balloon_react_ewa` | Ewa | Miał sznurek w ręce. Widziałam. | głos się łamie, każdy po swojemu |
| `balloon_react_magda` | Magda | Nie. Nie, nie. Wychodzimy stąd. | głos się łamie, każdy po swojemu |
| `balloon_react_zbyszek` | Zbyszek | Do wyjścia. Nie biegnij. | głos się łamie, każdy po swojemu |
| `balloon_react_too` | Zbyszek | Do wyjścia. Nie biegnij. | zaraz po poprzedniej osobie, ciszej |
| `balloon_react_too_ewa` | Ewa | Miał sznurek w ręce. Widziałam. | zaraz po poprzedniej osobie, ciszej |
| `balloon_react_too_magda` | Magda | Nie. Nie, nie. Wychodzimy stąd. | zaraz po poprzedniej osobie, ciszej |
| `balloon_react_too_tomek` | Tomek | Nikogo tam nie było. Przecież byśmy usłyszeli. | zaraz po poprzedniej osobie, ciszej |
| `balloon_noise` | Ewa | Co się tam dzieje? Na dwójce mam sam śnieg. | przez krótkofalówkę, zaniepokojony głos |
| `balloon_noise_magda` | Magda | Co się tam dzieje? Na dwójce mam sam śnieg. | przez krótkofalówkę, zaniepokojony głos |
| `balloon_noise_tomek` | Tomek | Co się tam dzieje? Na dwójce mam sam śnieg. | przez krótkofalówkę, zaniepokojony głos |
| `balloon_noise_zbyszek` | Zbyszek | Co się tam dzieje? Na dwójce mam sam śnieg. | przez krótkofalówkę, zaniepokojony głos |
| `doll_turned_she` | Tomek | Ta księżniczka… Wcześniej patrzyła w drugą stronę. | staje w progu, szeptem |
| `doll_turned_she_ewa` | Ewa | Ta księżniczka… Wcześniej patrzyła w drugą stronę. | staje w progu, szeptem |
| `doll_turned_she_magda` | Magda | Ta księżniczka… Wcześniej patrzyła w drugą stronę. | staje w progu, szeptem |
| `doll_turned_she_zbyszek` | Zbyszek | Ta księżniczka… Wcześniej patrzyła w drugą stronę. | staje w progu, szeptem |

## Kwestie: dzieci, znaki, winda (v0.15)
Sceny 17–23 (`AKT-2.md`). Im dalej, tym ciszej i krócej. Wszystkie teksty są [robocze].

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `argument_snow` | Ewa | Na dwójce był sam śnieg. Trzy minuty. | zmęczony głos, patrzy w monitor |
| `argument_snow_magda` | Magda | Na dwójce był sam śnieg. Trzy minuty. | zmęczony głos, patrzy w monitor |
| `argument_snow_zbyszek` | Zbyszek | Na dwójce był sam śnieg. Trzy minuty. | zmęczony głos, patrzy w monitor |
| `argument_placed_magda` | Magda | Ktoś te lalki przyniósł. Ubrał. Ustawił. | wylicza, coraz ciszej |
| `argument_placed_zbyszek` | Zbyszek | Ktoś te lalki przyniósł. Ubrał. Ustawił. | wylicza, coraz ciszej |
| `argument_placed_ewa` | Ewa | Ktoś te lalki przyniósł. Ubrał. Ustawił. | wylicza, coraz ciszej |
| `argument_boss_ewa` | Ewa | Dalej myślisz, że to szef? | zaczepnie |
| `argument_boss_magda` | Magda | Dalej myślisz, że to szef? | zaczepnie |
| `argument_boss_zbyszek` | Zbyszek | Dalej myślisz, że to szef? | zaczepnie |
| `argument_nobody_ewa` | Ewa | Mówiłeś, że to nikt z nas. Dalej tak myślisz? | zaczepnie |
| `argument_nobody_magda` | Magda | Mówiłeś, że to nikt z nas. Dalej tak myślisz? | zaczepnie |
| `argument_nobody_zbyszek` | Zbyszek | Mówiłeś, że to nikt z nas. Dalej tak myślisz? | zaczepnie |
| `argument_dunno` | Nowak | Nie wiem. | cicho |
| `argument_insist_tomek` | Tomek | Od początku mówiłeś, że tam ktoś jest. | bez pretensji, raczej ze strachem |
| `argument_insist_magda` | Magda | Od początku mówiłeś, że tam ktoś jest. | bez pretensji, raczej ze strachem |
| `argument_doubt_tomek` | Tomek | Rury. Sam mówiłeś, że rury. | gorzko |
| `argument_doubt_magda` | Magda | Rury. Sam mówiłeś, że rury. | gorzko |
| `argument_promise_magda` | Magda | „Godzina i nas nie ma”. Która jest? | cytuje gracza, bez uśmiechu |
| `argument_promise_ewa` | Ewa | „Godzina i nas nie ma”. Która jest? | cytuje gracza, bez uśmiechu |
| `argument_promise_zbyszek` | Zbyszek | „Godzina i nas nie ma”. Która jest? | cytuje gracza, bez uśmiechu |
| `argument_honest_magda` | Magda | Bałeś się, że szef cię wywali. Gratuluję, pracę masz. | ironia, która nie wychodzi |
| `argument_honest_ewa` | Ewa | Bałeś się, że szef cię wywali. Gratuluję, pracę masz. | ironia, która nie wychodzi |
| `argument_honest_zbyszek` | Zbyszek | Bałeś się, że szef cię wywali. Gratuluję, pracę masz. | ironia, która nie wychodzi |
| `argument_human_magda` | Magda | Mówiłeś, że też wolisz do domu. Trzeba było zawrócić. | z żalem |
| `argument_human_ewa` | Ewa | Mówiłeś, że też wolisz do domu. Trzeba było zawrócić. | z żalem |
| `argument_human_zbyszek` | Zbyszek | Mówiłeś, że też wolisz do domu. Trzeba było zawrócić. | z żalem |
| `argument_police_ewa` | Ewa | Dzwonimy na policję. | rzeczowo, jakby to było oczywiste |
| `argument_police_tomek` | Tomek | Dzwonimy na policję. | rzeczowo, jakby to było oczywiste |
| `argument_police_zbyszek` | Zbyszek | Dzwonimy na policję. | rzeczowo, jakby to było oczywiste |
| `argument_phone_zbyszek` | Zbyszek | Czym? Komórkę ma tylko szef. | sucho |
| `argument_phone_magda` | Magda | Czym? Komórkę ma tylko szef. | sucho |
| `argument_phone_tomek` | Tomek | Czym? Komórkę ma tylko szef. | sucho |
| `argument_deaf` | Ewa | Telefon na recepcji głuchy. Sprawdzałam. | cicho, unika wzroku |
| `argument_deaf_magda` | Magda | Telefon na recepcji głuchy. Sprawdzałam. | cicho, unika wzroku |
| `argument_deaf_zbyszek` | Zbyszek | Telefon na recepcji głuchy. Sprawdzałem. | cicho, unika wzroku |
| `argument_break_magda` | Magda | To wybijamy okno. Pierwsze lepsze. | głośniej, prawie krzyk |
| `argument_break_tomek` | Tomek | To wybijamy okno. Pierwsze lepsze. | głośniej, prawie krzyk |
| `argument_break_ewa` | Ewa | To wybijamy okno. Pierwsze lepsze. | głośniej, prawie krzyk |
| `argument_bars_zbyszek` | Zbyszek | Na parterze są kraty. Tylko to w holu ich nie miało. | spokojnie, gasi pomysł |
| `argument_bars_ewa` | Ewa | Na parterze są kraty. Tylko to w holu ich nie miało. | spokojnie, gasi pomysł |
| `argument_bars_tomek` | Tomek | Na parterze są kraty. Tylko to w holu ich nie miało. | spokojnie, gasi pomysł |
| `argument_ladder` | Tomek | Na piętrze, tam gdzie wisi trójka, jest okno. Za nim drabina pożarowa. | nagle z nadzieją |
| `argument_ladder_magda` | Magda | Na piętrze, tam gdzie wisi trójka, jest okno. Za nim drabina pożarowa. | nagle z nadzieją |
| `argument_ladder_zbyszek` | Zbyszek | Na piętrze, tam gdzie wisi trójka, jest okno. Za nim drabina pożarowa. | nagle z nadzieją |
| `argument_no` | Ewa | Nie. Ktoś musi widzieć, co macie za plecami. | stanowczo, choć się boi |
| `argument_no_magda` | Magda | Nie. Ktoś musi widzieć, co macie za plecami. | stanowczo, choć się boi |
| `argument_no_zbyszek` | Zbyszek | Nie. Ktoś musi widzieć, co macie za plecami. | stanowczo, choć się boi |
| `argument_talk` | Ewa | Zostanę. Tylko mówcie do mnie. Cały czas. | za spokojnie; w środku strach |
| `argument_talk_magda` | Magda | Zostanę. Tylko mówcie do mnie. Cały czas. | za spokojnie; w środku strach |
| `argument_talk_zbyszek` | Zbyszek | Zostanę. Tylko mówcie do mnie. Cały czas. | za spokojnie; w środku strach |
| `kids_corridor_theirs` | Zbyszek | Zaczekajcie. To ich pokój. | szeptem, w progu |
| `kids_corridor_theirs_ewa` | Ewa | Zaczekajcie. To ich pokój. | szeptem, w progu |
| `kids_corridor_theirs_magda` | Magda | Zaczekajcie. To ich pokój. | szeptem, w progu |
| `kids_corridor_theirs_tomek` | Tomek | Zaczekajcie. To ich pokój. | szeptem, w progu |
| `kids_room_sunday_ewa` | Ewa | „Mamo, wracam w niedzielę”. | czyta powoli, na końcu głos siada |
| `kids_room_sunday_zbyszek` | Zbyszek | „Mamo, wracam w niedzielę”. | czyta powoli, na końcu głos siada |
| `kids_room_sunday_tomek` | Tomek | „Mamo, wracam w niedzielę”. | czyta powoli, na końcu głos siada |
| `kids_room_sunday_magda` | Magda | „Mamo, wracam w niedzielę”. | czyta powoli, na końcu głos siada |
| `kids_room_packed_ewa` | Ewa | Mój ma taki sam plecak. | cicho, bez emocji |
| `kids_room_packed_magda` | Magda | Spakowani do domu. | cicho, bez emocji |
| `kids_room_packed_tomek` | Tomek | Spakowani do domu. | cicho, bez emocji |
| `kids_room_packed_zbyszek` | Zbyszek | Spakowani do domu. | cicho, bez emocji |
| `child_seen_there_magda` | Magda | Ktoś tam stoi. Na końcu korytarza. | szeptem, bez ruchu |
| `child_seen_there_tomek` | Tomek | Tam jest dziecko. Na końcu korytarza. W przebraniu. | szeptem, bez ruchu |
| `child_seen_calm_magda_ewa` | Ewa | Nikogo tam nie ma. Oddychaj. | zmęczenie, trochę wstydu |
| `child_seen_calm_magda_zbyszek` | Zbyszek | Magda. Piłaś coś? | zmęczenie, trochę wstydu |
| `child_seen_calm_magda_tomek` | Tomek | Magda… tam nikogo nie ma. | zmęczenie, trochę wstydu |
| `child_seen_calm_tomek_ewa` | Ewa | Nikogo tam nie ma. Oddychaj. | uspokaja, siebie też |
| `child_seen_calm_tomek_zbyszek` | Zbyszek | Cień od latarki. Widziałem takich setki. | uspokaja, siebie też |
| `child_seen_thanks_magda` | Magda | …Dzięki. Serio. | zaskoczenie, ulga |
| `child_seen_thanks_tomek` | Tomek | …Dziękuję. | zaskoczenie, ulga |
| `child_seen_fine_magda` | Magda | Jasne. Mnie nikt nigdy nie wierzy. | urażony głos, zimno |
| `child_seen_fine_tomek` | Tomek | Jestem spokojny. Wiem, co widziałem. | urażony głos, zimno |
| `child_seen_only_you` | Ewa | Widzę was na trójce. Tylko was. | przez krótkofalówkę, zwyczajnie; to przeraża |
| `child_seen_only_you_magda` | Magda | Widzę was na trójce. Tylko was. | przez krótkofalówkę, zwyczajnie; to przeraża |
| `child_seen_only_you_zbyszek` | Zbyszek | Widzę was na trójce. Tylko was. | przez krótkofalówkę, zwyczajnie; to przeraża |
| `ladder_was_not` | Tomek | Wieszałem tu kamerę. Tej kraty nie było. | szarpie, zadyszka |
| `ladder_was_not_magda` | Magda | Wieszałam tu kamerę. Tej kraty nie było. | szarpie, zadyszka |
| `ladder_was_not_zbyszek` | Zbyszek | Wieszałem tu kamerę. Tej kraty nie było. | szarpie, zadyszka |
| `ladder_welded` | Zbyszek | Przyspawana. | stwierdza |
| `ladder_welded_ewa` | Ewa | Przyspawana. | stwierdza |
| `ladder_welded_magda` | Magda | Przyspawana. | stwierdza |
| `ladder_welded_tomek` | Tomek | Przyspawana. | stwierdza |
| `signs_seen_how_many` | Zbyszek | Ile tego namalowałeś? | nie odrywa wzroku od ściany |
| `signs_seen_how_many_ewa` | Ewa | Ile tego namalowałeś? | nie odrywa wzroku od ściany |
| `signs_seen_how_many_magda` | Magda | Ile tego namalowałeś? | nie odrywa wzroku od ściany |
| `signs_seen_how_many_tomek` | Tomek | Ile tego namalowałeś? | nie odrywa wzroku od ściany |
| `signs_seen_one` | Nowak | Jeden. | bez głosu, prawie szeptem |
| `signs_seen_never` | Zbyszek | Przecież nic nie malowaliśmy. | cicho, wolno |
| `signs_seen_never_ewa` | Ewa | Przecież nic nie malowaliśmy. | cicho, wolno |
| `signs_seen_never_magda` | Magda | Przecież nic nie malowaliśmy. | cicho, wolno |
| `signs_seen_never_tomek` | Tomek | Przecież nic nie malowaliśmy. | cicho, wolno |
| `signs_seen_wet` | Tomek | Mokra. | patrzy na własne palce |
| `signs_seen_wet_magda` | Magda | Mokra. | patrzy na własne palce |
| `signs_seen_wet_zbyszek` | Zbyszek | Mokra. | patrzy na własne palce |
| `signs_seen_back_magda` | Magda | Wracamy. Już. | krótko, rozkaz |
| `signs_seen_back_tomek` | Tomek | Wracamy. Już. | krótko, rozkaz |
| `signs_seen_back_zbyszek` | Zbyszek | Wracamy. Już. | krótko, rozkaz |
| `signs_seen_back_ewa` | Ewa | Wracamy. Już. | krótko, rozkaz |
| `crying_someone_tomek` | Tomek | Tam ktoś płacze. | szeptem |
| `crying_someone_ewa` | Ewa | Tam ktoś płacze. | szeptem |
| `crying_someone_magda` | Magda | Tam ktoś płacze. | szeptem |
| `crying_dont_zbyszek` | Zbyszek | Nie wchodź tam. | szybko, szeptem |
| `crying_dont_magda` | Magda | Nie wchodź tam. | szybko, szeptem |
| `crying_dont_ewa` | Ewa | Nie wchodź tam. | szybko, szeptem |
| `crying_dont_tomek` | Tomek | Nie wchodź tam. | szybko, szeptem |
| `cry_help_hey` | Nowak | Hej. Już dobrze. | miękko, jak do dziecka |
| `cry_help_out_zbyszek` | Zbyszek | Wyłaź stamtąd! Już! | krzyk zza drzwi |
| `cry_help_out_magda` | Magda | Wyłaź stamtąd! Już! | krzyk zza drzwi |
| `cry_help_out_ewa` | Ewa | Wyłaź stamtąd! Już! | krzyk zza drzwi |
| `cry_help_out_tomek` | Tomek | Wyłaź stamtąd! Już! | krzyk zza drzwi |
| `cry_leave_dont_turn_tomek` | Tomek | Nie odwracaj się. Idź. | szeptem, przez zęby |
| `cry_leave_dont_turn_ewa` | Ewa | Nie odwracaj się. Idź. | szeptem, przez zęby |
| `cry_leave_dont_turn_zbyszek` | Zbyszek | Nie odwracaj się. Idź. | szeptem, przez zęby |
| `cry_leave_dont_turn_magda` | Magda | Nie odwracaj się. Idź. | szeptem, przez zęby |
| `hurry_quick` | Ewa | Chodźcie szybko! Coś się stało z kamerą w holu. | przez krótkofalówkę, zadyszka |
| `hurry_quick_magda` | Magda | Chodźcie szybko! Coś się stało z kamerą w holu. | przez krótkofalówkę, zadyszka |
| `hurry_quick_zbyszek` | Zbyszek | Chodźcie szybko! Coś się stało z kamerą w holu. | przez krótkofalówkę, zadyszka |
| `rewind_1_rewind` | Ewa | Hol. Cofnij nagranie i patrz. | bez wstępu |
| `rewind_1_rewind_magda` | Magda | Hol. Cofnij nagranie i patrz. | bez wstępu |
| `rewind_1_rewind_zbyszek` | Zbyszek | Hol. Cofnij nagranie i patrz. | bez wstępu |
| `rewind_seen_minute` | Ewa | Szliście tamtędy minutę temu. | wolno |
| `rewind_seen_minute_magda` | Magda | Szliście tamtędy minutę temu. | wolno |
| `rewind_seen_minute_zbyszek` | Zbyszek | Szliście tamtędy minutę temu. | wolno |
| `rewind_seen_still` | Zbyszek | Ona tam dalej jest. | szeptem |
| `rewind_seen_still_ewa` | Ewa | Ona tam dalej jest. | szeptem |
| `rewind_seen_still_magda` | Magda | Ona tam dalej jest. | szeptem |
| `rewind_seen_still_tomek` | Tomek | Ona tam dalej jest. | szeptem |
| `rewind_seen_touch` | Ewa | Tylko jej nie dotykaj. | cicho |
| `rewind_seen_touch_magda` | Magda | Tylko jej nie dotykaj. | cicho |
| `rewind_seen_touch_zbyszek` | Zbyszek | Tylko jej nie dotykaj. | cicho |
| `rewind_seen_must` | Ewa | I tak musicie. Innej drogi nie ma. | rzeczowo, ze współczuciem |
| `rewind_seen_must_magda` | Magda | I tak musicie. Innej drogi nie ma. | rzeczowo, ze współczuciem |
| `rewind_seen_must_zbyszek` | Zbyszek | I tak musicie. Innej drogi nie ma. | rzeczowo, ze współczuciem |
| `rewind_seen_keys` | Ewa | Klucze do krat są w apartamencie 203. Tak jest w spisie na recepcji. | łapie się planu |
| `rewind_seen_keys_magda` | Magda | Klucze do krat są w apartamencie 203. Tak jest w spisie na recepcji. | łapie się planu |
| `rewind_seen_keys_zbyszek` | Zbyszek | Klucze do krat są w apartamencie 203. Tak jest w spisie na recepcji. | łapie się planu |
| `occult_signs_burnt_ewa` | Ewa | To nie farba. To jest wypalone. | dotyka ściany |
| `occult_signs_burnt_magda` | Magda | To nie farba. To jest wypalone. | dotyka ściany |
| `occult_signs_burnt_zbyszek` | Zbyszek | To nie farba. To jest wypalone. | dotyka ściany |
| `occult_signs_burnt_tomek` | Tomek | To nie farba. To jest wypalone. | dotyka ściany |
| `occult_signs_same_tomek` | Tomek | Ten sam, co na dole. Ten, który namalowaliśmy. | ciszej z każdym słowem |
| `occult_signs_same_ewa` | Ewa | Ten sam, co na dole. Ten, który namalowaliśmy. | ciszej z każdym słowem |
| `occult_signs_same_magda` | Magda | Ten sam, co na dole. Ten, który namalowaliśmy. | ciszej z każdym słowem |
| `occult_signs_made_up_zbyszek` | Zbyszek | Wymyśliłem go na poczekaniu. | nie wierzy we własne słowa |
| `occult_signs_made_up_magda` | Magda | Wymyśliłam go na poczekaniu. | nie wierzy we własne słowa |
| `occult_signs_same_as_tomek` | Tomek | Ten sam, co na korytarzu. | cicho |
| `occult_signs_same_as_ewa` | Ewa | Ten sam, co na korytarzu. | cicho |
| `occult_signs_same_as_magda` | Magda | Ten sam, co na korytarzu. | cicho |
| `occult_signs_occult_tomek` | Tomek | Widziałem taki znak. Na religii, na zdjęciach. Okultyści. | pierwszy raz w grze pada to słowo; bez nacisku |
| `occult_signs_occult_zbyszek` | Zbyszek | Robiłem o takich materiał, w osiemdziesiątym szóstym. Okultyści. | pierwszy raz w grze pada to słowo; bez nacisku |
| `occult_signs_empty` | Tomek | Szafka na klucze. Pusta. | zrezygnowanie |
| `occult_signs_empty_magda` | Magda | Szafka na klucze. Pusta. | zrezygnowanie |
| `occult_signs_empty_zbyszek` | Zbyszek | Szafka na klucze. Pusta. | zrezygnowanie |
| `occult_signs_bomb` | Zbyszek | Do rana ma być bomba, tak? | czarny humor, nikt się nie śmieje |
| `occult_signs_bomb_ewa` | Ewa | Do rana ma być bomba, tak? | czarny humor, nikt się nie śmieje |
| `occult_signs_bomb_magda` | Magda | Do rana ma być bomba, tak? | czarny humor, nikt się nie śmieje |
| `occult_signs_bomb_tomek` | Tomek | Do rana ma być bomba, tak? | czarny humor, nikt się nie śmieje |
| `lift_plan_lift` | Zbyszek | Winda działa. Moje kolana mówią: dość. | lekko, prawie wesoło |
| `lift_plan_lift_ewa` | Ewa | Winda działa. Nie idę drugi raz obok tej lalki. | lekko, prawie wesoło |
| `lift_plan_lift_magda` | Magda | O, winda. Nie idę drugi raz obok tamtej. | lekko, prawie wesoło |
| `lift_plan_lift_tomek` | Tomek | Winda jest. Ja drugi raz koło niej nie przejdę. | lekko, prawie wesoło |
| `lift_plan_power` | Tomek | Przecież tu nie ma prądu. | nieufnie |
| `lift_plan_power_magda` | Magda | Przecież tu nie ma prądu. | nieufnie |
| `lift_plan_power_zbyszek` | Zbyszek | Przecież tu nie ma prądu. | nieufnie |
| `lift_plan_first` | Zbyszek | Będę pierwszy. | z uśmiechem |
| `lift_plan_first_ewa` | Ewa | Będę pierwsza. | z uśmiechem |
| `lift_plan_first_magda` | Magda | Będę pierwsza. | z uśmiechem |
| `lift_plan_first_tomek` | Tomek | Będę pierwszy. | z uśmiechem |
| `lift_plan_two` | Zbyszek | Dwa piętra windą. Co się może stać. | z uśmiechem |
| `lift_plan_two_ewa` | Ewa | Dwa piętra windą. Co się może stać. | z uśmiechem |
| `lift_plan_two_magda` | Magda | Dwa piętra windą. Co się może stać. | z uśmiechem |
| `lift_plan_two_tomek` | Tomek | Dwa piętra windą. Co się może stać. | z uśmiechem |
| `lift_ride_riding` | Zbyszek | Jadę. Powoli, ale jadę. | przez krótkofalówkę, spokojnie |
| `lift_ride_riding_ewa` | Ewa | Jadę. Powoli, ale jadę. | przez krótkofalówkę, spokojnie |
| `lift_ride_riding_magda` | Magda | Jadę. Powoli, ale jadę. | przez krótkofalówkę, spokojnie |
| `lift_ride_riding_tomek` | Tomek | Jadę. Powoli, ale jadę. | przez krótkofalówkę, spokojnie |
| `lift_ride_talk` | Zbyszek | Kupiłem działkę nad jeziorem. Podobno jest tam tak cicho, że… | ciepło, jak do przyjaciela; urwać w pół słowa, bez krzyku |
| `lift_ride_talk_ewa` | Ewa | Jak wrócę, zrobię małemu naleśniki. Obiecałam mu, że w sobotę… | ciepło, jak do przyjaciela; urwać w pół słowa, bez krzyku |
| `lift_ride_talk_magda` | Magda | Wiesz, że dzisiaj mija rok? Równy rok. Chciałam wam powiedzieć przy… | ciepło, jak do przyjaciela; urwać w pół słowa, bez krzyku |
| `lift_ride_talk_tomek` | Tomek | Mama na pewno nie śpi. Rano zadzwonię i powiem jej, że za tę noc to już… | ciepło, jak do przyjaciela; urwać w pół słowa, bez krzyku |
| `lift_ride_call` | Tomek | (imię zaginionej osoby)? | pytająco |
| `lift_ride_call_magda` | Magda | (imię zaginionej osoby)? | pytająco |
| `lift_ride_call_zbyszek` | Zbyszek | (imię zaginionej osoby)? | pytająco |
| `lift_ride_call2` | Tomek | (imię zaginionej osoby)! Odezwij się! | głośniej, głos pęka |
| `lift_ride_call2_magda` | Magda | (imię zaginionej osoby)! Odezwij się! | głośniej, głos pęka |
| `lift_ride_call2_zbyszek` | Zbyszek | (imię zaginionej osoby)! Odezwij się! | głośniej, głos pęka |
| `lift_empty_scarf` | Nowak | Jej szalik. | cicho |
| `lift_empty_token` | Nowak | Żeton. „Rok bez alkoholu”. | czyta napis |
| `lift_empty_rosary` | Nowak | Jego różaniec. | cicho |
| `lift_empty_flask` | Nowak | Piersiówka. Pełna. | rozumie, co to znaczy |
| `lift_empty_she_saw` | Tomek | Mówiła, że kogoś widziała. Nie uwierzyliśmy jej. | oskarża też siebie |
| `lift_empty_she_saw_magda` | Magda | Mówiła, że kogoś widziała. Nie uwierzyliśmy jej. | oskarża też siebie |
| `lift_empty_she_saw_zbyszek` | Zbyszek | Mówiła, że kogoś widziała. Nie uwierzyliśmy jej. | oskarża też siebie |
| `lift_empty_he_saw` | Tomek | Mówił, że kogoś widział. Nie uwierzyliśmy mu. | oskarża też siebie |
| `lift_empty_he_saw_magda` | Magda | Mówił, że kogoś widział. Nie uwierzyliśmy mu. | oskarża też siebie |
| `lift_empty_he_saw_zbyszek` | Zbyszek | Mówił, że kogoś widział. Nie uwierzyliśmy mu. | oskarża też siebie |
| `lift_empty_now` | Tomek | Teraz mi wierzysz? | bez złości |
| `lift_empty_now_magda` | Magda | Teraz mi wierzysz? | bez złości |
| `lift_empty_now_zbyszek` | Zbyszek | Teraz mi wierzysz? | bez złości |
| `lift_empty_who` | Ewa | Kto tam jest? Czemu nic nie mówicie? | przez krótkofalówkę, coraz szybciej |
| `lift_empty_who_magda` | Magda | Kto tam jest? Czemu nic nie mówicie? | przez krótkofalówkę, coraz szybciej |
| `lift_empty_who_zbyszek` | Zbyszek | Kto tam jest? Czemu nic nie mówicie? | przez krótkofalówkę, coraz szybciej |
| `lift_empty_she` | Nowak | (imię zaginionej osoby)… Nie ma jej. | dwie części, między nimi oddech |
| `lift_empty_he` | Nowak | (imię zaginionej osoby)… Nie ma go. | dwie części, między nimi oddech |
| `stairs_prints_where` | Ewa | To gdzie jest (imię zaginionej osoby)? | uparcie; nikt nie odpowiada |
| `stairs_prints_where_magda` | Magda | To gdzie jest (imię zaginionej osoby)? | uparcie; nikt nie odpowiada |
| `stairs_prints_where_zbyszek` | Zbyszek | To gdzie jest (imię zaginionej osoby)? | uparcie; nikt nie odpowiada |
| `stairs_prints_caught` | Ewa | Mam coś na trójce. Drzwi na klatkę. Ktoś szedł na górę. | nagle, prostuje się |
| `stairs_prints_caught_magda` | Magda | Mam coś na trójce. Drzwi na klatkę. Ktoś szedł na górę. | nagle, prostuje się |
| `stairs_prints_caught_zbyszek` | Zbyszek | Mam coś na trójce. Drzwi na klatkę. Ktoś szedł na górę. | nagle, prostuje się |
| `stairs_prints_maybe` | Tomek | Może to (imię zaginionej osoby). Idziemy. | z nadzieją, za szybko |
| `stairs_prints_maybe_magda` | Magda | Może to (imię zaginionej osoby). Idziemy. | z nadzieją, za szybko |
| `stairs_prints_maybe_zbyszek` | Zbyszek | Może to (imię zaginionej osoby). Idziemy. | z nadzieją, za szybko |
| `stairs_prints_tape` | Tomek | Biorę dwójkę. Jak coś tu łazi, chcę to mieć na taśmie. | twardo, już zdecydowane |
| `stairs_prints_tape_magda` | Magda | Biorę dwójkę. Jak coś tu łazi, chcę to mieć na taśmie. | twardo, już zdecydowane |
| `stairs_prints_tape_zbyszek` | Zbyszek | Biorę dwójkę. Jak coś tu łazi, chcę to mieć na taśmie. | twardo, już zdecydowane |
| `to_attic_feet` | Tomek | To nie (imię zaginionej osoby). Małe. I boso. | wolno, z latarką przy schodach |
| `to_attic_feet_magda` | Magda | To nie (imię zaginionej osoby). Małe. I boso. | wolno, z latarką przy schodach |
| `to_attic_feet_zbyszek` | Zbyszek | To nie (imię zaginionej osoby). Małe. I boso. | wolno, z latarką przy schodach |
| `to_attic_up` | Tomek | Na strych. | patrzy w górę |
| `to_attic_up_magda` | Magda | Na strych. | patrzy w górę |
| `to_attic_up_zbyszek` | Zbyszek | Na strych. | patrzy w górę |
| `attic_camera_have` | Ewa | Mam strych. Tylko belki i kurz. | przez krótkofalówkę, z ulgą |
| `attic_camera_have_magda` | Magda | Mam strych. Tylko belki i kurz. | przez krótkofalówkę, z ulgą |
| `attic_camera_have_zbyszek` | Zbyszek | Mam strych. Tylko belki i kurz. | przez krótkofalówkę, z ulgą |

## Kwestie: druga połowa, sceny 24–28 (v0.16)
Opis scen: `AKT-2.md`. Tekst jest [robocze]. Od pustego krzesła w bazie mówi już tylko Nowak i dziecko w słuchawce.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `attic_fall_rail_magda` | Magda | Stań przy barierce. Zobaczę, czy dwójka łapie schody. | rzeczowo, przez krótkofalówkę |
| `attic_fall_rail` | Ewa | Stań przy barierce. Zobaczę, czy dwójka łapie schody. | rzeczowo, przez krótkofalówkę |
| `attic_fall_rail_zbyszek` | Zbyszek | Stań przy barierce. Zobaczę, czy dwójka łapie schody. | rzeczowo, przez krótkofalówkę |
| `attic_fall_seen` | Tomek | Stoję. Widać mnie? | spokojnie, plecami do gracza |
| `attic_fall_seen_magda` | Magda | Stoję. Widać mnie? | spokojnie, plecami do gracza |
| `attic_fall_seen_zbyszek` | Zbyszek | Stoję. Widać mnie? | spokojnie, plecami do gracza |
| `attic_fall_stay_magda` | Magda | Widać. Zostań tak chwilę. | zwyczajnie, bez napięcia |
| `attic_fall_stay` | Ewa | Widać. Zostań tak chwilę. | zwyczajnie, bez napięcia |
| `attic_fall_stay_zbyszek` | Zbyszek | Widać. Zostań tak chwilę. | zwyczajnie, bez napięcia |
| `fall_voice_what_magda` | Magda | Co to było? Co to był za huk? | nagle, podnosi się z krzesła |
| `fall_voice_what` | Ewa | Co to było? Co to był za huk? | nagle, podnosi się z krzesła |
| `fall_voice_what_zbyszek` | Zbyszek | Co to było? Co to był za huk? | nagle, podnosi się z krzesła |
| `fall_voice_name` | Nowak | (imię: osoba z piętra)! | krzyk w dół klatki |
| `fall_voice_here` | Tomek | …Jestem. | słabo, z daleka, po długiej pauzie |
| `fall_voice_here_magda` | Magda | …Jestem. | słabo, z daleka, po długiej pauzie |
| `fall_voice_here_zbyszek` | Zbyszek | …Jestem. | słabo, z daleka, po długiej pauzie |
| `fall_voice_leg` | Tomek | Chyba noga. Tylko nie mówcie mojej mamie. | przez zęby, próbuje żartować |
| `fall_voice_leg_magda` | Magda | Noga. Trzeźwa spadłam ze schodów, wyobrażasz sobie. | przez zęby, próbuje żartować |
| `fall_voice_leg_zbyszek` | Zbyszek | Noga. Rok mi został, kurwa. | przez zęby, próbuje żartować |
| `fall_voice_slipped_magda` | Magda | Potknął/Potknęła się. Prawda? Powiedz, że się potknął/potknęła. | szybko, prosi, żeby to była prawda |
| `fall_voice_slipped` | Ewa | Potknął/Potknęła się. Prawda? Powiedz, że się potknął/potknęła. | szybko, prosi, żeby to była prawda |
| `fall_voice_slipped_zbyszek` | Zbyszek | Potknął/Potknęła się. Prawda? Powiedz, że się potknął/potknęła. | szybko, prosi, żeby to była prawda |
| `fall_voice_near_magda` | Magda | Stałeś dwa metry dalej. | cicho, to nie jest pytanie |
| `fall_voice_near` | Ewa | Stałeś dwa metry dalej. | cicho, to nie jest pytanie |
| `fall_voice_near_zbyszek` | Zbyszek | Stałeś dwa metry dalej. | cicho, to nie jest pytanie |
| `fall_voice_turned` | Nowak | Byłem odwrócony. | bez usprawiedliwiania |
| `dragged_talk` | Tomek | Zimno tu. Pospieszysz się? Bo chyba ktoś… | ciepło, zmęczony głos; urwać w pół słowa, bez krzyku i bez hałasu |
| `dragged_talk_magda` | Magda | Jak zejdziesz, to weź mi papierosa. Obiecuję, że to ostatni, jaki… | ciepło, zmęczony głos; urwać w pół słowa, bez krzyku i bez hałasu |
| `dragged_talk_zbyszek` | Zbyszek | Siedzę, nigdzie nie idę. Weź jakąś deskę na nogę, to… | ciepło, zmęczony głos; urwać w pół słowa, bez krzyku i bez hałasu |
| `taken_name_magda` | Magda | (imię: osoba z piętra)! (imię: osoba z piętra)! | krzyk do krótkofalówki, za drugim razem głos pęka |
| `taken_name` | Ewa | (imię: osoba z piętra)! (imię: osoba z piętra)! | krzyk do krótkofalówki, za drugim razem głos pęka |
| `taken_name_zbyszek` | Zbyszek | (imię: osoba z piętra)! (imię: osoba z piętra)! | krzyk do krótkofalówki, za drugim razem głos pęka |
| `landing_what_magda` | Magda | Co tam jest? Mów do mnie. | szeptem, bardzo szybko |
| `landing_what` | Ewa | Co tam jest? Mów do mnie. | szeptem, bardzo szybko |
| `landing_what_zbyszek` | Zbyszek | Co tam jest? Mów do mnie. | szeptem, bardzo szybko |
| `landing_torch` | Nowak | Latarka. I but. | tępo, tylko to, co widzi |
| `same_finger_same` | Nowak | Ten sam palec. | ledwo słyszalnie, do siebie |
| `trail_ends_no_way` | Nowak | Przecież tu nie ma przejścia. | do siebie |
| `trail_ends_back_magda` | Magda | Wracaj. Proszę cię. | cicho, błaga |
| `trail_ends_back` | Ewa | Wracaj. Proszę cię. | cicho, błaga |
| `trail_ends_back_zbyszek` | Zbyszek | Wracaj. Proszę cię. | cicho, błaga |
| `tapes_waited_magda` | Magda | Nie oglądałam bez ciebie. Cofnij. | nie odrywa oczu od monitora |
| `tapes_waited` | Ewa | Nie oglądałam bez ciebie. Cofnij. | nie odrywa oczu od monitora |
| `tapes_waited_zbyszek` | Zbyszek | Nie oglądałem bez ciebie. Cofnij. | nie odrywa oczu od monitora |
| `tape_k2_no_magda` | Magda | Cofnij. …Nie. Nie cofaj. | pierwsze słowo rozkaz, reszta szeptem |
| `tape_k2_no` | Ewa | Cofnij. …Nie. Nie cofaj. | pierwsze słowo rozkaz, reszta szeptem |
| `tape_k2_no_zbyszek` | Zbyszek | Cofnij. …Nie. Nie cofaj. | pierwsze słowo rozkaz, reszta szeptem |
| `tape_k3_who_magda` | Magda | Kto go/ją ciągnie? | prawie bez głosu |
| `tape_k3_who` | Ewa | Kto go/ją ciągnie? | prawie bez głosu |
| `tape_k3_who_zbyszek` | Zbyszek | Kto go/ją ciągnie? | prawie bez głosu |
| `tape_k1_down_magda` | Magda | Do piwnicy. Przełącz na piwnicę! | nagle zrozumienie, coraz głośniej |
| `tape_k1_down` | Ewa | Do piwnicy. Przełącz na piwnicę! | nagle zrozumienie, coraz głośniej |
| `tape_k1_down_zbyszek` | Zbyszek | Do piwnicy. Przełącz na piwnicę! | nagle zrozumienie, coraz głośniej |
| `tape_k4_name` | Nowak | (imię: osoba z bazy)? | niegłośno, do pustego krzesła |
| `phone_mum` | Dziecko | Mama dzwoniła. Nie odebrałeś. | dziecko 5–6 lat, spokojnie, bez wyrzutu; przez telefon |
| `phone_friday` | Dziecko | Tato? Czekam przy drzwiach. Jest piątek. | dziecko 5–6 lat, ufnie, trochę sennie; nigdy strasznie |

## Kwestie: druga połowa, sceny 29–30 (v0.17)
Opis scen: `AKT-2.md`. Tekst jest [robocze]. Mówi tylko Nowak, trzy razy. „Dwadzieścia.” to jego ostatnie zdanie.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `knock_hollow` | Nowak | Pusto. | !! |
| `under_hall_under` | Nowak | To jest pod salą. | !! |
| `hooks_twenty` | Nowak | Dwadzieścia. Tyle co lalek. | !! |

## Kwestie: wracające wybory z biura (v0.17.1)
| id | Kto | Tekst | Jak |
|---|---|---|---|
| `kids_room_your_idea_ewa` | Ewa | A ty kazałeś mi go tu zabrać. | cicho, bez pretensji, i to jest najgorsze |
| `fall_voice_doubted_magda` | Magda | A pytałeś, czy dam radę. | przez zęby, próbuje żartować |
| `lift_empty_sober` | Nowak | Pytałem go, czy jest trzeźwy. | do siebie, wstyd |

## Kwestie: odpowiedzi Nowaka (v0.20.1)
Każde zdanie, które gracz wybiera, Nowak mówi na głos, zanim ktoś zareaguje. Nagrywaj krótko i bez aktorzenia: to odpowiedzi w połowie rozmowy. Czynności („Podnieś kartkę”, „Pomóż jej”…) nie mają nagrań.

| id | Kto | Tekst | Jak |
|---|---|---|---|
| `office_boss_loyal` | Nowak | Dam ci coś na poniedziałek. | uspokajająco, z papierosem |
| `office_boss_cold` | Nowak | Ludzie robią, co mogą. | zmęczony, bez usprawiedliwiania |
| `office_bomb_children` | Nowak | Tam zginęły dzieci. | cicho, nie wierzy, że musi to mówić |
| `office_bomb_when` | Nowak | Jeszcze dziś? | krótko, sucho |
| `office_call_ewa_bring` | Nowak | Weź go ze sobą. | szybko, bez zastanowienia |
| `office_call_ewa_find` | Nowak | Znajdź kogoś, masz godzinę. | rzeczowo, trochę za twardo |
| `office_call_magda_manage` | Nowak | Dasz radę? | ostrożnie |
| `office_call_magda_need` | Nowak | Potrzebuję cię. | szczerze, po chwili |
| `office_call_tomek_may` | Nowak | Możesz. | spokojnie, mówi prawdę |
| `office_call_tomek_jobs` | Nowak | Szef pyta o etaty, Tomek. | miło, i to jest najgorsze |
| `office_call_zbyszek_how` | Nowak | I jak było? | z ciekawością |
| `office_call_zbyszek_sober` | Nowak | Jesteś trzeźwy? | zniżonym głosem |
| `street_lighter_give` | Nowak | Trzymaj. | mimochodem |
| `street_lighter_quit` | Nowak | Rzuciłem. | kłamie bez wysiłku |
| `street_back_fired` | Nowak | Szef mnie za to wywali. | szczerze, w kołnierz |
| `street_back_hour` | Nowak | Godzina i nas nie ma. | obiecuje za szybko |
| `street_back_home` | Nowak | Też bym wolał do domu. | cicho, z pół uśmiechem |
| `fence_gate_over` | Nowak | Przez płot. | krótko |
| `fence_gate_cut` | Nowak | Tniemy siatkę. | krótko |
| `fence_gate_back` | Nowak | Od tyłu, przez dostawy. | krótko |
| `enter_hall_check` | Nowak | Sprawdźmy je. | spokojnie, żeby uspokoić innych |
| `enter_hall_leave` | Nowak | Zostaw. Do roboty. | niecierpliwie |
| `tape_paint` | Nowak | Malujemy. Taka robota. | bez dumy |
| `tape_leave` | Nowak | Nie. Bez tego. | stanowczo, cicho |
| `split_call_ewa` | Nowak | Ewa, piwnica. | imię i miejsce, jak przy rozdawaniu roboty |
| `split_call_magda` | Nowak | Magda, piwnica. | jak wyżej |
| `split_call_tomek` | Nowak | Tomek, piwnica. | jak wyżej |
| `split_call_zbyszek` | Nowak | Zbyszek, piwnica. | jak wyżej |
| `cams_online_see` | Nowak | Widzę cię. | spokojnie |
| `cams_online_wave` | Nowak | Pomachaj. | pół żartem |
| `first_unease_back` | Nowak | To przeciąg, wracaj do roboty. | chce, żeby tak było |
| `first_unease_stay` | Nowak | Zostań jeszcze chwilę, nagrywa się. | prosi, ale brzmi jak polecenie |
| `first_unease_nothing` | Nowak | Nic nie widziałem. | za szybko |
| `k4_snow_go` | Nowak | Ja pójdę. | spokojnie, jakby to nic nie było |
| `k4_snow_send` | Nowak | Niech ktoś zejdzie. | od niechcenia, z nadzieją |
| `wardrobe_ask_prints` | Nowak | Były tu ślady. | niepewnie |
| `wardrobe_ask_checking` | Nowak | Sprawdzam. | zbywa |
| `hall_song_insist` | Nowak | To było za tymi drzwiami. | pewnie |
| `hall_song_doubt` | Nowak | Może i rury. | sam w to nie wierzy |
| `whose_joke_boss` | Nowak | To szef nas wkręca. | chce, żeby to była prawda |
| `whose_joke_nobody` | Nowak | Nikt z nas tego nie zrobił. | powoli, patrząc po twarzach |
| `argument_all` | Nowak | Idziemy wszyscy. | ostro |
| `argument_stay` | Nowak | Ty zostań przy monitorach. | prosi |
| `child_seen_believe_magda` | Nowak | Magda, wierzę ci. | cicho, od razu |
| `child_seen_believe_tomek` | Nowak | Tomek, wierzę ci. | cicho, od razu |
| `child_seen_calm_magda` | Nowak | Magda, uspokój się. | za ostro |
| `child_seen_calm_tomek` | Nowak | Tomek, uspokój się. | za ostro |
| `rewind_seen_check` | Nowak | Idę sprawdzić. | krótko |
| `rewind_seen_nobody` | Nowak | Nikt tam nie idzie. | ostro, ze strachu |
| `occult_signs_go` | Nowak | Wychodzimy stąd. | cicho, stanowczo |
| `occult_signs_film` | Nowak | Nagrajmy te znaki. | odruch z pracy |
| `lift_plan_go` | Nowak | Jedź. Spotkamy się na dole. | zmęczony, ustępuje |
| `lift_plan_come` | Nowak | Chodź z nami schodami. | prosi |
| `fall_voice_go` | Nowak | Idę po niego. | już w biegu, bez tchu |
| `fall_voice_go_she` | Nowak | Idę po nią. | już w biegu, bez tchu |
| `fall_voice_stay` | Nowak | Zostań przy kamerach, ja zejdę. | już w biegu, prosi |
| `trail_ends_cams` | Nowak | Sprawdźmy kamery. | szeptem |
| `phone_soon` | Nowak | Zaraz będę. | miękko, jak do własnego dziecka |
| `phone_who` | Nowak | Kto mówi? | szeptem |
| `bell_me` | Nowak | To ja. Zahaczyłem o ladę. | udaje rozbawienie |
| `bell_not_me` | Nowak | Nie ja. Byłem po drugiej stronie holu. | powoli, dopiero to do niego dociera |

## Głosy postaci (szkice z `POSTACIE.md`)
- **Szef:** ok. 55 lat. Niski, zachrypnięty, spokojny, nie znosi sprzeciwu. Kaszle. Mówi krótko, po nazwisku.
- **Postać 1 (samotna matka):** ok. 30–35 lat. Rzeczowa, szybka, ostra, gdy ktoś straszy dziecko; do dziecka miękko. Zmęczenie w głosie.
- **Dziecko postaci 1:** 6–7 lat. Ciche, przestraszone; mówi o „innych dzieciach”, które „chcą się bawić”.
- **Postać 2 (była uzależniona):** ok. 24–28 lat. Cynizm, czarny humor, obojętność; pod spodem lęk.
- **Postać 3 (wierzący, zbiera na leczenie matki):** 25–32 lata. Cichy, grzeczny, zmęczony; szept przy modlitwie.
- **Zbyszek:** ok. 64 lat. Wolno, sucho, papierosowy głos. **Paweł:** gorączka, kaszel, mówi przez telefon.
- **Nowak:** ok. 40 lat, zmęczony, krótko. **Żona:** spokojna i zimna, przez telefon.
- **Głosy z hotelu** (śmiech, płacz, śpiew dzieci): z daleka, zniekształcone, nigdy wyraźne zdania.
