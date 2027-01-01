# Przebieg pierwszej połowy (v0.14.1, 24.12.2026)

Czasy zmierzone od nowa w v0.20.1 (Nowak mówi wybrane odpowiedzi). Czasy w tabeli są ze składu Ewa, Magda, Zbyszek.
Zmierzone na symulowanym graczu, który idzie prosto do celu i od razu odpowiada, dla wszystkich czterech składów. Pierwsza połowa trwa wtedy **ok. 24–25 minut**. Prawdziwy gracz ogląda i się waha, więc licz **30–40 minut**.

Dokładny zapis co do sekundy, z każdą kwestią, robi `npm run check`: `screenshots/przebieg-<skład>.txt`. Kolumna „napięcie”: 1 = spokój, 5 = szczyt.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:00–0:33 | biuro | zapalniczka, papieros, zwykły piątek | 1 |
| 0:33–2:17 | biuro | szef bez twarzy, radio o pożarze, „DZISIAJ!” | 2 |
| 2:17–5:06 | biuro | telefon żony, teczki, trzy telefony, kartka | 2 |
| 5:06–6:32 | ulica | śnieg, plan (kamery, akumulator, monitory, krótkofalówki, spray), żarty, pierwszy widok hotelu | 2 |
| 6:32–7:47 | płot | trzy sposoby wejścia oczami gracza, ktoś się kaleczy, droga do drzwi (tu: przez bramę; przez siatkę i od dostaw ok. 20 s dłużej) | 2 |
| 7:49–8:40 | hol | huk drzwi, wyważanie, okno | 3 |
| 8:41–9:08 | hol | „Ale luksus”, dzieci zginęły dwa tygodnie temu | 2 |
| 9:09–10:14 | hol | torba na ladę, melodia z kasety, która miała być pusta, znak sprayem, „spadamy stąd”, test krótkofalówek (+ok. 40 s od v0.20.5) | 2 |
| 10:14–11:24 | hol, baza | podział, akumulator, kamery po kolei (0/4), twarze przy obiektywach, machanie | 1 |
| 11:24–11:44 | baza | K3: drzwi trzaskają za plecami, K4 gaśnie, „…Przeciąg?” | 3 |
| 11:44–12:16 | baza | „Czwórka padła”, „Ty tu jesteś szefem.” (od v0.20.6 całość krótsza o ok. 50 s: dalsze godziny w tej tabeli są o tyle zawyżone) | 3 |
| 13:06–14:11 | klatka, piwnica | „Twoja kolej”, droga w dół, gaśnie żarówka | 3 |
| 14:11–14:35 | magazyn | kabel, mokre ślady pojawiają się po kolei aż do szafy, pusta szafa | 4 |
| 14:35–14:53 | magazyn | „Cały czas byłeś tam sam.”, Nowak myśli, że to żart ekipy | 3 |
| 14:53–15:27 | magazyn | papieros (chwila spokoju), ktoś zdmuchuje płomień, zostaje żar, iskra i czysta ściana, pazury krążą w ciemności, cztery rysy, oddech i serce, „Nic się nie stało.” (od v0.20.13 ok. 8 s dłużej) | 4 |
| 15:27–16:34 | hol | melodia zza wrót, dłoń na gałce, melodia urywa się i odchodzi, nikt nie wierzy | 3 |
| 16:34–17:17 | baza, hol | gazeta pod wrotami, zdjęcie w dłoniach | 3 |
| 17:17–18:49 | hol | ekipa przychodzi, kłótnia, „To kiedy oni to wydrukowali?” | 3 |
| 18:49–19:47 | hol | zaciągnięte zasłony, za nimi deski, szok, dłoń na drzwiach, która pasuje do osoby obok (od v0.20.7 ten odcinek ok. 60 s dłuższy, od v0.20.14 o kolejne ok. 50 s; późniejsze minuty w tabeli przesuwają się o tyle) | 4 |
| 19:47–20:38 | hol, klatka | cisza, trzask żaru, droga w dół | 3–4 |
| 20:38–20:55 | kotłownia | rysy na ścianie, światło i dźwięk znikają | 4 |
| 20:55–21:39 | klatka, hol | cisza, droga na górę | 2 |
| 21:39–22:30 | baza | „Nikt ich nie otwierał.” (od v0.20.14.1 od razu do sali, ok. 40 s krócej; nagranie tylko dla chętnych) | 3 |
| 22:32–23:07 | hol | droga do sali, próg | 3 |
| 23:07–23:51 | sala | pierwsze lalki, cisza, przejście między nimi | 4 |
| 23:51–24:00 | scena | zaspawane drzwi | 3 |
| 24:00–24:26 | scena | cisza, pisk gumy, balon | 5 |
| 24:26–25:02 | sala | reakcje, coraz szybsze wyjście, księżniczka | 4 |
| 25:05 | hol | „Ciąg dalszy nastąpi…” | 1 |

## Czym różnią się składy
- **Ewa, Magda, Tomek** i **Ewa, Tomek, Zbyszek:** Tomek jest pierwszym, który odpowiada „rury”, więc to on zaczyna Ci wierzyć w kłótni.
- **Ewa, Magda, Zbyszek** i **Magda, Tomek, Zbyszek:** to samo robi Magda.
- Długość różni się o ok. minutę (24–25 min). Kto kaleczy się na płocie, ten mówi przy drzwiach „To nie moja krew.”

## Co było nie tak i co poprawiłem
| Miejsce | Problem | Poprawka |
|---|---|---|
| 22:32 | „Nikt sam”, a osoba przy kamerach zostaje sama, choć wcześniej nie chciała wracać „w pojedynkę” | „Nie idziesz tam bez nas.” i „Zostaję przy kamerach. Ktoś musi was widzieć.” |
| 18:16 | „A my ci wmawialiśmy rury” mówiła osoba, która sama słyszała śpiew | mówi to ta, która wtedy powiedziała „rury” |
| 23:07 | na wolnym telefonie gra stawała na ok. 0,3 s przy pierwszym spojrzeniu do sali | cały hotel trafia do karty graficznej podczas wczytywania |
| 23:07 | sylwetki lalek ginęły w ciemności | w sali oczy przyzwyczajają się do ciemności przez 3 s |
| 17:12 | dymek zadania zasłaniał datę gazety | znika, gdy trzymasz gazetę |
| 20:48 | papierowa korona w popiele wyglądała jak płomyk | blade, przykurzone złoto |
| 23:07 | „✓” i sygnał zadania przy pierwszym spojrzeniu na lalki | cisza |
| pauza | ustawienia nie mieściły się na telefonie | mieszczą się, a za nimi widać grę i nową jasność |

## Co sprawdziłem i zostawiłem
- **Pół minuty spokoju przed K4:** usunięte w v0.20.6 (uwaga Szymona: „za długo trwa obserwowanie tych kamer”). Od v0.20.10 K4 gaśnie razem z hukiem drzwi.
- **14:11–15:27, najgęstsze miejsce:** cztery zdarzenia w 70 s. Zostaje, bo każde jest cichsze od szafy, a potem idzie się w ciszy na górę. Jeśli na telefonie męczy, pierwsze do usunięcia jest drapanie (14:53).
- **20:55–21:39, droga z kotłowni w ciszy:** oddech przed wrotami.

# Druga połowa, sceny 17–23 (v0.15, 24.12.2026)
Czasy od nowa z v0.20.1. Zmierzone tak samo: gracz idzie prosto do celu i od razu odpowiada. **Ok. 11,5 minuty**, dla zwykłego gracza 15–18. Skład w tabeli: Ewa, Magda, Tomek, a w piwnicy była Ewa. Dokładny zapis dla wszystkich składów: `screenshots/przebieg-2-<skład>.txt` (robi go `npm run check`). Czas liczony od napisu, który był dawniej końcem.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:02–1:07 | baza | kłótnia, „To wybijamy okno”, plan: okno z drabiną | 2 |
| 1:07–1:55 | schody, piętro 1 | cisza | 2 |
| 1:55–2:26 | pokój 101 | „Mamo, wracam w niedzielę”, plecaki, 8 s bez słowa | 2 (smutek) |
| 2:26–2:53 | korytarz | ktoś widzi dziecko, „Tylko was” | 3 |
| 2:53–3:12 | okno | krata, „Przyspawana” | 3 |
| 3:12–3:36 | korytarz | znaki, których nie było | 4 |
| 3:36–4:10 | pokój 102 | płacz, śmiech, ciemność, lalki | 5 |
| 4:10–4:55 | schody, hol | cisza, potem „Chodźcie szybko!” | 2 |
| 4:55–5:42 | baza | nagranie K1: w holu ktoś stoi | 4 |
| 5:42–6:42 | hol, piętro 2 | przejście obok lalki, cisza | 3 |
| 6:42–7:30 | apartament 203 | wypalone znaki, „Okultyści” | 3 |
| 7:30–8:05 | galeria | winda | 2 |
| 8:05–8:36 | schody | zwyczajna rozmowa urywa się w pół zdania | 5 |
| 8:36–9:06 | hol | pusta kabina, rzecz osobista | 4 (żal) |
| 9:06–9:48 | baza | 40 s, dwie osoby, „To gdzie jest Ewa?” bez odpowiedzi | 2 |
| 9:48–11:26 | klatka, strych | ślady bosych stóp w górę | 3 |

**Co zmieniłem po pomiarze i ocenie:** 5 s ciszy między znakami a płaczem (wcześniej płacz zaczynał się od razu); dłuższa cisza po kartce do mamy, po kracie i po pokoju 102; żart „Windą się nie znika” zamieniony na szukanie zaginionej osoby.

# Druga połowa, sceny 24–28 (v0.16, 24.12.2026)
Czasy od nowa z v0.20.1; pierwsze 10 s to śpiew krótkofalówek. Zmierzone tak samo: gracz idzie prosto do celu i od razu odpowiada. **Ok. 6,5 minuty**, dla zwykłego gracza ok. 10. Skład w tabeli: Ewa, Magda, Tomek; w windzie zniknęła Ewa. Dokładny zapis dla wszystkich składów: `screenshots/przebieg-3-<skład>.txt`.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:26–0:52 | strych | „Stań przy barierce”, „Widać mnie?” | 2 |
| 0:52–1:01 | strych | śmiech, małe kroki, trzask, łomot, cisza | 5 |
| 1:01–1:34 | strych | głos z dołu, „Byłem odwrócony” | 4 |
| 1:34–1:45 | klatka | urwane zdanie, szuranie, śmiech w radiu | 5 |
| 1:45–1:55 | podest, piętro 1 | latarka, but, smuga | 4 |
| 1:55–2:45 | klatka, magazyn | ślad do pustej szafy | 4 |
| 2:45–3:37 | droga do bazy | cisza | 2 |
| 3:37–5:10 | baza | nagrania K2, K3, K1 | 4 |
| 5:10–5:24 | baza | K4: długo nic, twarz | 5 |
| 5:24–5:36 | baza | puste krzesło, „Magda?” | 4 (żal) |
| 5:36–6:12 | hol | telefon | 4 (ściska w gardle) |
| 6:12–6:40 | schody, magazyn | sam, potem lalka przed kamerą | 5 |

# Druga połowa, sceny 29–30 (v0.17, 24.12.2026)
Zmierzone tak samo: gracz idzie prosto do celu. **Ok. 2 minuty**, dla zwykłego gracza ok. 4. Zapis dla wszystkich składów: `screenshots/przebieg-4-<skład>.txt`.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:02–0:26 | magazyn | lalki już nie ma, mokre ślady do szafy | 3 |
| 0:26–0:40 | szafa | pukanie, „Pusto.”, cztery sekundy ciszy, odpowiedź | 5 |
| 0:42 | szafa | „Pchnij”, kiedy gracz chce | 4 |
| 0:45–1:15 | tunel | melodia i małe kroki nad głową, „To jest pod salą.” | 3 |
| 1:17–1:33 | bunkier | świeca, zdjęcie, melodia się urywa | 4 |
| 1:33–1:50 | wieszaki | imiona, „Dwadzieścia.”, cisza | 2 |
| 1:50 | wieszaki | krok, świeca gaśnie, cios | 5 |

# Cała gra od biura do ciosu (v0.17.1, 24.12.2026)

Czasy to gra prosto do celu, mierzona testem dla wszystkich czterech składów. Zwykły gracz potrzebuje więcej, bo się rozgląda; ile dokładnie, pokaże dopiero test na telefonie.

| Część | Długość | Szczyty (napięcie 5) | Oddech zaraz potem |
|---|---|---|---|
| Biuro, ulica, płot | 7:47 | brak, nastrój 1–2 | – |
| Hol, kamery, piwnica, kotłownia | 13:50 | brak, najwyżej 4: szafa, rysy na ścianie, piec | po szafie rozmowa, po piecu 44 s ciszy i drogi na górę |
| Sala balowa | 2:35 | balon (24:00) | reakcje, wyjście, koniec pierwszej połowy |
| Dzieci i winda | 11:26 | pokój 102 (3:36), winda (8:05) | po pokoju 44 s schodów bez słowa, po windzie 40 s w bazie |
| Klatka | 6:40 | upadek (0:52), urwane zdanie (1:34), twarz na K4 (5:10), lalka (6:36) | po śladzie 46 s ciszy, po twarzy puste krzesło i samotna droga |
| Szafa i bunkier | 1:55 | odpowiedź zza szafy (0:26), cios (1:50) | po pukaniu gra czeka, aż gracz sam pchnie |

**Razem ok. 44 minuty prosto do celu** (od v0.20.1 o niecałą minutę dłużej).

## Czy straszaki się nie powtarzają
| Co straszy | Gdzie | Czym się różni |
|---|---|---|
| gaśnie światło | żarówka na schodach, kotłownia, pokój 102, barierka na strychu, świeca w bunkrze | pęka; znika razem z dźwiękiem; wraca i ktoś stoi; przygasa na sekundę tylko wtedy, gdy uparcie patrzysz; zdmuchuje ją krok |
| pusta szafa | magazyn, koniec śladu, pukanie | gracz otwiera z ciekawości; szuka w niej człowieka; tym razem szafa odpowiada |
| ślady stóp | magazyn, schody na strych, magazyn przed szafą | jedno dziecko; prowadzą w górę, wbrew rozsądkowi; wiele dzieci z różnych stron |
| śmiech dziecka | pokój 102, strych, radio po upadku | za plecami w ciemności; tuż przed trzaskiem; z urządzenia, które miał ktoś inny |
| lalka stoi tam, gdzie nie stała | sala, hol, magazyn | wiele z daleka; jedna, najpierw na nagraniu; jedna, przed samą kamerą |
| nagły huk | drzwi na początku, zaspawane drzwi | raz robi to hotel, raz ekipa sama |

## 10 najsłabszych obrazów, przed i po
| Miejsce | Przed | Po |
|---|---|---|
| próg sali balowej | czarna dziura, widać tylko balon | widać parkiet i zarys sali |
| pierwsze spojrzenie na salę | lalki giną w tle | najbliższe odcinają się od podłogi |
| „To są te dzieci z gazety” | krąg to kilka ciemnych plam | smuga księżyca, widać, że trzymają się za ręce |
| sala od strony sceny | sama ciemność | widać lalki, które trzeba minąć |
| strych | belka i czerń | widać deski i ściany, wiadomo, gdzie iść |
| drzwi magazynu | ściany zlewają się z podłogą | widać kształt pokoju |
| magazyn z kamerą | szafa ledwo widoczna | widać szafę w głębi |
| mokre ślady | szare plamki | czytelne małe stopy |
| piec w kotłowni | biała ramka jak błąd obrazu | żelazne drzwiczki obrośnięte szronem |
| lalka przed kamerą | drobna i ciemna | jaśniejsze tło, jej sylwetka się odcina |

# Co doszło w v0.20 i dlaczego nie jest za gęsto (26.12.2026)

| Nowość | Kiedy | Ile trwa | Co było przed | Co jest po | Napięcie |
|---|---|---|---|---|---|
| kroki w holu | po awarii K4, w drodze do piwnicy (od v0.20.6) | 1,5 s | wybór, kto idzie | samotna droga w dół | 2 → 3 |
| coś zasłania okna | ok. 1:17, druga połowa | 1,4 s | kłótnia skończona, cicha droga przez hotel | ponad 30 s do kartki „Mamo, wracam w niedzielę” | 2 → 3 |
| śpiew krótkofalówek | ok. 11:00, przed strychem | 6 s | ponad minuta cichej drogi po śladach | 4 s ciszy, potem 30 s spokoju na strychu przed upadkiem | 3 → 4 |

- **Wybrane miejsca** to trzy najdłuższe spokojne fragmenty: 12:19–12:54, 1:07–1:55 i 9:48–11:26.
- **Ominięte** są oddechy zaraz po szczytach: droga po kotłowni (20:43), schody po pokoju 102 (4:10), 40 s w bazie po windzie (9:06) i cisza po śladzie (2:43 po upadku).
- **Szczytów (5) jest tyle samo co wcześniej.** Żadna z nowości nie ma nagłego huku, żadna nie jest głośniejsza od szafy, nikt o nich nie mówi.
- **Razem 9 sekund zdarzeń** i 4 s ciszy na ok. 44 minuty gry.
- Wrota, krótkofalówka i monitor nic nie dodają do przebiegu: to tylko wygląd.
- Jeśli na telefonie okaże się za dużo, pierwsze do wyłączenia są kroki w holu (`T.omens.run: 0` wyłącza oba biegi).

# Co zmieniło v0.20.1 „Nowak mówi” (26.12.2026)
- **Każda wypowiedziana odpowiedź trwa ok. 2–3 s:** 0,3 s po stuknięciu, samo zdanie (1–2 s), potem 0,5 s ciszy. Czynności nie dodają nic.
- **Najwięcej w biurze** (rozmowa z szefem i trzy telefony, z nową kwestią „Chcę to dzisiaj.” ok. 11 s) i w holu ze złotem (ok. 7 s). W drugiej połowie po 2–3 s na wybór.
- **Napięcie bez zmian.** Na szczytach (balon, pokój 102, winda, twarz na K4, cios) nie ma żadnej wypowiadanej odpowiedzi.
- **Urwane zdanie rannego:** Nowak kończy „Idę po niego.”, 0,5 s ciszy i dopiero wtedy odzywa się ranny. Urywa się w tym samym miejscu co wcześniej.
- **Telefon dziecka:** po „Zaraz będę.” albo „Kto mówi?” nikt nic nie mówi. Cisza przed dwiema nutami ma te same 2,8 s co wcześniej.

# Co zmieniło v0.20.4 „Trzy wejścia” (27.12.2026)
- Płot trwa ok. 20 s dłużej, bo wejście widać od początku do końca, a do drzwi gracz idzie sam. Od wyboru do środka: przez bramę 22 s, przez siatkę 16 s, od dostaw 22–26 s.
- Potem droga do drzwi: z bramy ok. 12 s, od siatki 38,5 s, od dostaw 30 s. To spokojny marsz wzdłuż ciemnego boku hotelu, bez rozmów: oddech przed zatrzaśnięciem drzwi.
- Czasy w tabeli pierwszej połowy są przesunięte o zmierzone 12 s. Napięcie bez zmian.
