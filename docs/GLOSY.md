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
| `street_back_home_a_magda` | Magda | No to chodź, zanim zamarzniemy. | pół żartem, pół serio |
| `street_back_home_a_ewa` | Ewa | No to chodź, zanim zamarzniemy. | pół żartem, pół serio |
| `street_back_home_a_tomek` | Tomek | No to chodź, zanim zamarzniemy. | pół żartem, pół serio |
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
| `door_try_stuck_tomek` | Tomek | Stary mechanizm. Zaklinowało się na amen. | zdyszany głos, po dwóch uderzeniach barkiem |
| `door_try_stuck_zbyszek` | Zbyszek | Stary mechanizm. Zaklinowało się na amen. | zdyszany głos, po dwóch uderzeniach barkiem |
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
| `tape_calm_magda` | Magda | Spokojnie. Podłożymy pod nagranie. Szef chciał duchów. | z uśmiechem, wyłącza taśmę |
| `tape_spray_magda` | Magda | A tym machniemy jakiś znak na ścianie. Pentagram albo coś. | jak o drobiazgu |
| `tape_no_tomek` | Tomek | Ja tego nie maluję. I wy też nie powinniście. | spokojnie, ale twardo |
| `tape_calm_zbyszek` | Zbyszek | Spokojnie. Podłożymy pod nagranie. Szef chciał duchów. | z uśmiechem, wyłącza taśmę |
| `tape_spray_zbyszek` | Zbyszek | A tym machniemy jakiś znak na ścianie. Pentagram albo coś. | jak o drobiazgu |
| `tape_no_ewa` | Ewa | Tu zginęły dzieci. Serio chcecie po tym mazać? | spokojnie, ale twardo |
| `tape_what_tomek` | Tomek | Kurwa! Co to jest?! | nagły strach, potem złość |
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
| `cams_online_k4_ewa` | Ewa | Czwórka też stoi. Piwnica, kurz i nic więcej. | z piwnicy, lekki pogłos |
| `cams_online_k3` | Tomek | Trójka wisi. Pierwsze piętro, korytarz z pokojami. | rzeczowo |
| `cams_online_visible` | Tomek | Sprawdź, czy mnie widać. | ciepło |
| `cams_online_good` | Tomek | To dobrze. Głupio tu tak stać samemu. | ciepło, z uśmiechem |
| `cams_online_waving` | Tomek | Macham. Jak na weselu u kuzyna. | żart, uśmiech słychać w głosie |
| `cams_online_sign_magda` | Magda | Znak wygląda jak prawdziwy. | z zadowoleniem, trochę za długo patrzy |
| `cams_online_watch_magda` | Magda | Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży. | spokojnie |
| `cams_online_k1` | Ewa | Jedynka stoi. Powinieneś widzieć hol. | rzeczowo |
| `cams_online_k2` | Magda | Dwójka patrzy prosto na wrota sali. Taśma policyjna gratis. | rzeczowo |
| `cams_online_k4` | Magda | Czwórka też stoi. Piwnica jak piwnica. | z piwnicy, lekki pogłos |
| `cams_online_sign` | Ewa | Znak wygląda jak prawdziwy. | z zadowoleniem, trochę za długo patrzy |
| `cams_online_watch` | Ewa | Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży. | spokojnie |
| `cams_online_k2_tomek` | Tomek | Dwójka stoi, patrzy na wrota sali. Wolałbym, żeby patrzyła gdzie indziej. | rzeczowo |
| `cams_online_k4_tomek` | Tomek | Czwórka też stoi. Piwnica jak piwnica. Powtarzam to sobie od schodów. | z piwnicy, lekki pogłos |
| `cams_online_k3_magda` | Magda | Trójka wisi. Pierwsze piętro, korytarz z pokojami. | rzeczowo |
| `cams_online_visible_magda` | Magda | Sprawdź, czy mnie widać. | ciepło |
| `cams_online_good_magda` | Magda | No i dobrze. Drugi raz się nie czeszę. | ciepło, z uśmiechem |
| `cams_online_waving_magda` | Magda | Macham. Pozdrawiam całą redakcję i pana kierownika. | żart, uśmiech słychać w głosie |
| `cams_online_k1_zbyszek` | Zbyszek | Jedynka stoi, hol w kadrze. Ostrość taka, na jaką ten sprzęt pozwala. | rzeczowo |
| `cams_online_sign_zbyszek` | Zbyszek | Znak wygląda jak prawdziwy. | z zadowoleniem, trochę za długo patrzy |
| `cams_online_watch_zbyszek` | Zbyszek | Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży. | spokojnie |
| `cams_online_k3_zbyszek` | Zbyszek | Trójka wisi. Pierwsze piętro, korytarz z pokojami. | rzeczowo |
| `cams_online_visible_zbyszek` | Zbyszek | Sprawdź, czy mnie widać. | ciepło |
| `cams_online_good_zbyszek` | Zbyszek | No. Całe życie za kamerą, a teraz przed. | ciepło, z uśmiechem |
| `cams_online_waving_zbyszek` | Zbyszek | Macham, macham. Trzydzieści jeden lat pracy i na co mi przyszło. | żart, uśmiech słychać w głosie |
| `cams_online_k2_zbyszek` | Zbyszek | Dwójka stoi, patrzy prosto na wrota sali. Taśmy policyjnej nie ruszałem. | rzeczowo |
| `cams_online_k4_zbyszek` | Zbyszek | Czwórka też stoi. Kręciłem w gorszych piwnicach. | z piwnicy, lekki pogłos |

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
| `first_unease_enough` | Tomek | Wystarczy. Idę na galerię, do mikrofonów. | z ulgą, że może odejść |
| `first_unease_enough_magda` | Magda | Starczy tych atrakcji. Idę na galerię, do mikrofonów. | z ulgą, że może odejść |
| `first_unease_enough_zbyszek` | Zbyszek | Starczy tego. Idę na galerię, do mikrofonów. | z ulgą, że może odejść |
| `first_unease_ajar` | Tomek | Nie? Przecież stoją otworem. Idę na galerię, do mikrofonów. | zdziwienie |
| `first_unease_ajar_magda` | Magda | Nie? To przetrzyj ekran, stoją otworem. Idę na galerię, do mikrofonów. | zdziwienie |
| `first_unease_ajar_zbyszek` | Zbyszek | Nie? To przetrzyj ekran, bo stoją otworem. Idę na galerię, do mikrofonów. | zdziwienie |
| `k4_snow_snow_magda` | Magda | Piwnica śnieży. Ktoś musi ruszyć kabel. | rzeczowo, trochę znudzone |
| `k4_snow_snow` | Ewa | Piwnica śnieży. Ktoś musi ruszyć kabel. | rzeczowo, trochę znudzone |
| `k4_snow_snow_zbyszek` | Zbyszek | Piwnica śnieży. Ktoś musi ruszyć kabel. | rzeczowo, trochę znudzone |
| `k4_snow_turn_ewa` | Ewa | Ja tam drugi raz nie schodzę. Twoja kolej. | stanowczo, bez wyjaśnień |
| `k4_snow_turn` | Magda | Ja tam drugi raz nie schodzę. Twoja kolej. | stanowczo, bez wyjaśnień |
| `k4_snow_turn_tomek` | Tomek | Ja tam drugi raz nie schodzę. Twoja kolej. | stanowczo, bez wyjaśnień |
| `k4_snow_turn_zbyszek` | Zbyszek | Ja tam drugi raz nie schodzę. Twoja kolej, szefie. | stanowczo, bez wyjaśnień |
| `cable_picture_magda` | Magda | Jest obraz. | rzeczowo, zadowolenie |
| `cable_picture` | Ewa | Jest obraz. | rzeczowo, zadowolenie |
| `cable_picture_zbyszek` | Zbyszek | Jest obraz. | rzeczowo, zadowolenie |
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
| `whose_joke_you_sign_ewa` | Ewa | To ty, prawda? Znak na ścianie to też był twój pomysł. | cicho, patrzy prosto na gracza |
| `whose_joke_you_sign_magda` | Magda | To ty, prawda? Znak na ścianie to też był twój pomysł. | cicho, patrzy prosto na gracza |
| `whose_joke_you_plain_ewa` | Ewa | To ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego. | cicho, patrzy prosto na gracza |
| `whose_joke_you_plain_magda` | Magda | To ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego. | cicho, patrzy prosto na gracza |
| `whose_joke_not_me` | Nowak | Nie ja. | od razu |
| `whose_joke_insist_tomek` | Tomek | Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury. | niechętnie, zaczyna wierzyć |
| `whose_joke_insist_magda` | Magda | Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury. | niechętnie, zaczyna wierzyć |
| `whose_joke_doubt_tomek` | Tomek | Sam mówiłeś, że to rury. Rury nie roznoszą gazet. | gorzko |
| `whose_joke_doubt_zbyszek` | Zbyszek | Sam mówiłeś, że to rury. Rury nie roznoszą gazet. | gorzko |
| `whose_joke_burning_ewa` | Ewa | Patrzcie na zdjęcie. Tam już się pali. | powoli, dopiero to widzi |
| `whose_joke_burning_magda` | Magda | Patrzcie na zdjęcie. Tam już się pali. | powoli, dopiero to widzi |
| `whose_joke_burning_tomek` | Tomek | Patrzcie na zdjęcie. Tam już się pali. | powoli, dopiero to widzi |
| `whose_joke_who_magda` | Magda | Kto by zrobił zdjęcie w trakcie pożaru? | szeptem, nikt nie odpowie |
| `whose_joke_who_tomek` | Tomek | Kto by zrobił zdjęcie w trakcie pożaru? | szeptem, nikt nie odpowie |
| `whose_joke_who_ewa` | Ewa | Kto by zrobił zdjęcie w trakcie pożaru? | szeptem, nikt nie odpowie |
| `whose_joke_boss` | Nowak (wybór) | To szef nas wkręca. | chce w to wierzyć |
| `whose_joke_fax_zbyszek` | Zbyszek | Szef faksu nie umie obsłużyć. | próba żartu, nikt się nie śmieje |
| `whose_joke_fax_magda` | Magda | Szef faksu nie umie obsłużyć. | próba żartu, nikt się nie śmieje |
| `whose_joke_fax_ewa` | Ewa | Szef faksu nie umie obsłużyć. | próba żartu, nikt się nie śmieje |
| `whose_joke_nobody` | Nowak (wybór) | Nikt z nas tego nie zrobił. | poważnie |
| `whose_joke_then_who_tomek` | Tomek | To kto? | głos się łamie |
| `whose_joke_then_who_ewa` | Ewa | To kto? | głos się łamie |
| `whose_joke_then_who_zbyszek` | Zbyszek | To kto? | głos się łamie |
| `window_out_out_tomek` | Tomek | Wychodzę. Oknem. | już idzie |
| `window_out_out_ewa` | Ewa | Wychodzę. Oknem. | już idzie |
| `boarded_window_were_not_magda` | Magda | Tu nie było desek. | nie rozumie |
| `boarded_window_were_not_ewa` | Ewa | Tu nie było desek. | nie rozumie |
| `boarded_window_inside_zbyszek` | Zbyszek | Przybite. Od środka. | rzeczowo |
| `boarded_window_inside_tomek` | Tomek | Przybite. Od środka. | rzeczowo |
| `boarded_window_inside_ewa` | Ewa | Przybite. Od środka. | rzeczowo |
| `boarded_window_delivery_zbyszek` | Zbyszek | Drzwi dostaw! | krzyk przez ramię, biegnie |
| `boarded_window_delivery_magda` | Magda | Drzwi dostaw! | krzyk przez ramię, biegnie |
| `boarded_window_stuck_tomek` | Tomek | Ani drgną. | zadyszka po szarpaniu |
| `boarded_window_stuck_ewa` | Ewa | Ani drgną. | zadyszka po szarpaniu |
| `boarded_window_burnt_ewa` | Ewa | Osmalone. Jak z pożaru. | cicho |
| `boarded_window_burnt_magda` | Magda | Osmalone. Jak z pożaru. | cicho |
| `boarded_window_blood_zbyszek` | Zbyszek | Na klamce jest krew. | świeci na klamkę |
| `boarded_window_blood_tomek` | Tomek | Na klamce jest krew. | świeci na klamkę |
| `boarded_window_blood_magda` | Magda | Na klamce jest krew. | świeci na klamkę |
| `boarded_window_mine` | Magda | Moja. Z płotu. Tylko że ja tej klamki nie dotykałam. | zaczyna rzeczowo, kończy przestraszonym głosem |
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
| `fire_exit_shoulder` | Nowak (wybór) | Pchnij barkiem | przycisk, bez nagrania |
| `fire_exit_kick` | Nowak (wybór) | Kopnij | przycisk, bez nagrania |
| `fire_exit_call` | Nowak (wybór) | Zawołaj kogoś do pomocy | przycisk, bez nagrania |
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

## Głosy postaci (szkice z `POSTACIE.md`)
- **Szef:** ok. 55 lat. Niski, zachrypnięty, spokojny, nie znosi sprzeciwu. Kaszle. Mówi krótko, po nazwisku.
- **Postać 1 (samotna matka):** ok. 30–35 lat. Rzeczowa, szybka, ostra, gdy ktoś straszy dziecko; do dziecka miękko. Zmęczenie w głosie.
- **Dziecko postaci 1:** 6–7 lat. Ciche, przestraszone; mówi o „innych dzieciach”, które „chcą się bawić”.
- **Postać 2 (była uzależniona):** ok. 24–28 lat. Cynizm, czarny humor, obojętność; pod spodem lęk.
- **Postać 3 (wierzący, zbiera na leczenie matki):** 25–32 lata. Cichy, grzeczny, zmęczony; szept przy modlitwie.
- **Zbyszek:** ok. 64 lat. Wolno, sucho, papierosowy głos. **Paweł:** gorączka, kaszel, mówi przez telefon.
- **Nowak:** ok. 40 lat, zmęczony, krótko. **Żona:** spokojna i zimna, przez telefon.
- **Głosy z hotelu** (śmiech, płacz, śpiew dzieci): z daleka, zniekształcone, nigdy wyraźne zdania.
