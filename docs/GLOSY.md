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

## Głosy postaci (szkice z `POSTACIE.md`)
- **Szef:** ok. 55 lat. Niski, zachrypnięty, spokojny, nie znosi sprzeciwu. Kaszle. Mówi krótko, po nazwisku.
- **Postać 1 (samotna matka):** ok. 30–35 lat. Rzeczowa, szybka, ostra, gdy ktoś straszy dziecko; do dziecka miękko. Zmęczenie w głosie.
- **Dziecko postaci 1:** 6–7 lat. Ciche, przestraszone; mówi o „innych dzieciach”, które „chcą się bawić”.
- **Postać 2 (była uzależniona):** ok. 24–28 lat. Cynizm, czarny humor, obojętność; pod spodem lęk.
- **Postać 3 (wierzący, zbiera na leczenie matki):** 25–32 lata. Cichy, grzeczny, zmęczony; szept przy modlitwie.
- **Zbyszek:** ok. 64 lat. Wolno, sucho, papierosowy głos. **Paweł:** gorączka, kaszel, mówi przez telefon.
- **Nowak:** ok. 40 lat, zmęczony, krótko. **Żona:** spokojna i zimna, przez telefon.
- **Głosy z hotelu** (śmiech, płacz, śpiew dzieci): z daleka, zniekształcone, nigdy wyraźne zdania.
