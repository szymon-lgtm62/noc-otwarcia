# Przebieg pierwszej połowy (v0.14.1, 24.12.2026)

Czasy w tabeli są ze składu Ewa, Magda, Zbyszek.
Zmierzone na symulowanym graczu, który idzie prosto do celu i od razu odpowiada, dla wszystkich czterech składów. Pierwsza połowa trwa wtedy **ok. 23–24 minuty**. Prawdziwy gracz ogląda i się waha, więc licz **30–40 minut**.

Dokładny zapis co do sekundy, z każdą kwestią, robi `npm run check`: `screenshots/przebieg-<skład>.txt`. Kolumna „napięcie”: 1 = spokój, 5 = szczyt.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:00–0:33 | biuro | zapalniczka, papieros, zwykły piątek | 1 |
| 0:33–2:07 | biuro | szef bez twarzy, radio o pożarze, „DZISIAJ!” | 2 |
| 2:07–4:55 | biuro | telefon żony, teczki, trzy telefony, kartka | 2 |
| 4:55–6:27 | ulica | śnieg, żarty, pierwszy widok hotelu | 2 |
| 6:27–7:20 | płot | trzy sposoby wejścia, ktoś się kaleczy | 2 |
| 7:25–8:10 | hol | huk drzwi, wyważanie, okno | 3 |
| 8:13–8:40 | hol | „Ale luksus”, dzieci zginęły dwa tygodnie temu | 2 |
| 8:42–9:45 | hol | melodia z magnetofonu, znak sprayem | 2 |
| 9:45–11:30 | hol, baza | podział, kamery po kolei, machanie | 1 |
| 11:34–11:55 | baza | K3: drzwi się uchylają, „…Pewnie tak.” | 2 |
| 11:55–12:30 | baza | 34 s spokoju przed monitorem | 1–2 |
| 12:30–13:35 | klatka, piwnica | „Twoja kolej”, droga w dół, gaśnie żarówka | 3 |
| 13:35–14:00 | magazyn | kabel, mokre ślady, pusta szafa | 4 |
| 14:00–14:14 | magazyn | „Cały czas byłeś tam sam.” | 3 |
| 14:14–14:45 | magazyn | drapanie, papieros, dłonie na ścianie, dmuchnięcie | 4 |
| 14:45–15:50 | hol | melodia zza wrót, nikt nie wierzy | 3 |
| 15:50–16:35 | baza, hol | gazeta pod wrotami, zdjęcie w dłoniach | 3 |
| 16:35–18:04 | hol | ekipa przychodzi, kłótnia, „w trakcie pożaru?” | 3 |
| 18:04–19:02 | hol | okno zabite deskami | 3 |
| 19:02–19:54 | hol, klatka | cisza, trzask żaru, droga w dół | 3–4 |
| 19:54–20:10 | kotłownia | dłonie na ścianie, światło i dźwięk znikają | 4 |
| 20:10–20:54 | klatka, hol | cisza, droga na górę | 2 |
| 20:54–21:45 | baza | „Nikt ich nie otwierał.”, nagranie | 3 |
| 21:47–22:20 | hol | droga do sali, próg | 3 |
| 22:20–23:05 | sala | pierwsze lalki, cisza, przejście między nimi | 4 |
| 23:05–23:14 | scena | zaspawane drzwi | 3 |
| 23:14–23:40 | scena | cisza, pisk gumy, balon | 5 |
| 23:40–24:19 | sala | reakcje, coraz szybsze wyjście, księżniczka | 4 |
| 24:22 | hol | „Ciąg dalszy nastąpi…” | 1 |

## Czym różnią się składy
- **Ewa, Magda, Tomek** i **Ewa, Tomek, Zbyszek:** Tomek jest pierwszym, który odpowiada „rury”, więc to on zaczyna Ci wierzyć w kłótni.
- **Ewa, Magda, Zbyszek** i **Magda, Tomek, Zbyszek:** to samo robi Magda.
- Długość różni się o ok. minutę (23–24 min). Kto kaleczy się na płocie, ten rozpoznaje krew na klamce.

## Co było nie tak i co poprawiłem
| Miejsce | Problem | Poprawka |
|---|---|---|
| 21:47 | „Nikt sam”, a osoba przy kamerach zostaje sama, choć wcześniej nie chciała wracać „w pojedynkę” | „Nie idziesz tam bez nas.” i „Zostaję przy kamerach. Ktoś musi was widzieć.” |
| 17:31 | „A my ci wmawialiśmy rury” mówiła osoba, która sama słyszała śpiew | mówi to ta, która wtedy powiedziała „rury” |
| 22:20 | na wolnym telefonie gra stawała na ok. 0,3 s przy pierwszym spojrzeniu do sali | cały hotel trafia do karty graficznej podczas wczytywania |
| 22:20 | sylwetki lalek ginęły w ciemności | w sali oczy przyzwyczajają się do ciemności przez 3 s |
| 16:28 | dymek zadania zasłaniał datę gazety | znika, gdy trzymasz gazetę |
| 20:03 | papierowa korona w popiele wyglądała jak płomyk | blade, przykurzone złoto |
| 22:20 | „✓” i sygnał zadania przy pierwszym spojrzeniu na lalki | cisza |
| pauza | ustawienia nie mieściły się na telefonie | mieszczą się, a za nimi widać grę i nową jasność |

## Co sprawdziłem i zostawiłem
- **11:55–12:30, pół minuty spokoju:** celowe. Bez niego śnieżenie K4 niczego nie znaczy. Czas: `delay` sceny `k4_snow` w `src/content/scenes.js`.
- **13:35–14:45, najgęstsze miejsce:** cztery zdarzenia w 70 s. Zostaje, bo każde jest cichsze od szafy, a potem idzie się w ciszy na górę. Jeśli na telefonie męczy, pierwsze do usunięcia jest drapanie (14:14).
- **20:10–20:54, droga z kotłowni w ciszy:** oddech przed wrotami.

# Druga połowa, sceny 17–23 (v0.15, 24.12.2026)
Zmierzone tak samo: gracz idzie prosto do celu i od razu odpowiada. **Ok. 11 minut**, dla zwykłego gracza 15–18. Skład w tabeli: Ewa, Magda, Tomek, a w piwnicy była Ewa. Dokładny zapis dla wszystkich składów: `screenshots/przebieg-2-<skład>.txt` (robi go `npm run check`). Czas liczony od napisu, który był dawniej końcem.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:02–1:05 | baza | kłótnia, „To wybijamy okno”, plan: okno z drabiną | 2 |
| 1:05–1:52 | schody, piętro 1 | cisza | 2 |
| 1:52–2:23 | pokój 101 | „Mamo, wracam w niedzielę”, plecaki, 8 s bez słowa | 2 (smutek) |
| 2:23–2:48 | korytarz | ktoś widzi dziecko, „Tylko was” | 3 |
| 2:48–3:07 | okno | krata, „Przyspawana” | 3 |
| 3:07–3:30 | korytarz | znaki, których nie było | 4 |
| 3:30–4:05 | pokój 102 | płacz, śmiech, ciemność, lalki | 5 |
| 4:05–4:49 | schody, hol | cisza, potem „Chodźcie szybko!” | 2 |
| 4:49–5:35 | baza | nagranie K1: w holu ktoś stoi | 4 |
| 5:35–6:33 | hol, piętro 2 | przejście obok lalki, cisza | 3 |
| 6:33–7:15 | apartament 203 | wypalone znaki, „Okultyści” | 3 |
| 7:15–7:50 | galeria | winda | 2 |
| 7:50–8:20 | schody | zwyczajna rozmowa urywa się w pół zdania | 5 |
| 8:20–8:50 | hol | pusta kabina, rzecz osobista | 4 (żal) |
| 8:50–9:32 | baza | 40 s, dwie osoby, „To gdzie jest Ewa?” bez odpowiedzi | 2 |
| 9:32–11:05 | klatka, strych | ślady bosych stóp w górę | 3 |

**Co zmieniłem po pomiarze i ocenie:** 5 s ciszy między znakami a płaczem (wcześniej płacz zaczynał się od razu); dłuższa cisza po kartce do mamy, po kracie i po pokoju 102; żart „Windą się nie znika” zamieniony na szukanie zaginionej osoby.

# Druga połowa, sceny 24–28 (v0.16, 24.12.2026)
Zmierzone tak samo: gracz idzie prosto do celu i od razu odpowiada. **Ok. 6,5 minuty**, dla zwykłego gracza ok. 10. Skład w tabeli: Ewa, Magda, Tomek; w windzie zniknęła Ewa. Dokładny zapis dla wszystkich składów: `screenshots/przebieg-3-<skład>.txt`.

| Czas | Miejsce | Co się dzieje | Napięcie |
|---|---|---|---|
| 0:14–0:44 | strych | „Stań przy barierce”, „Widać mnie?” | 2 |
| 0:44–0:53 | strych | śmiech, małe kroki, trzask, łomot, cisza | 5 |
| 0:53–1:24 | strych | głos z dołu, „Byłem odwrócony” | 4 |
| 1:24–1:38 | klatka | urwane zdanie, szuranie, śmiech w radiu | 5 |
| 1:38–1:50 | podest, piętro 1 | latarka, but, smuga | 4 |
| 1:50–2:43 | klatka, magazyn | ślad do pustej szafy | 4 |
| 2:43–3:29 | droga do bazy | cisza | 2 |
| 3:29–5:03 | baza | nagrania K2, K3, K1 | 4 |
| 5:03–5:18 | baza | K4: długo nic, twarz | 5 |
| 5:18–5:29 | baza | puste krzesło, „Magda?” | 4 (żal) |
| 5:29–6:00 | hol | telefon | 4 (ściska w gardle) |
| 6:00–6:26 | schody, magazyn | sam, potem lalka przed kamerą | 5 |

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
| Biuro, ulica, płot | 7:20 | brak, nastrój 1–2 | – |
| Hol, kamery, piwnica, kotłownia | 13:35 | brak, najwyżej 4: szafa, dłonie na ścianie, piec | po szafie rozmowa, po piecu 44 s ciszy i drogi na górę |
| Sala balowa | 2:35 | balon (23:14) | reakcje, wyjście, koniec pierwszej połowy |
| Dzieci i winda | 11:05 | pokój 102 (3:30), winda (7:50) | po pokoju 44 s schodów bez słowa, po windzie 40 s w bazie |
| Klatka | 6:26 | upadek (0:44), urwane zdanie (1:24), twarz na K4 (5:03), lalka (6:00) | po śladzie 46 s ciszy, po twarzy puste krzesło i samotna droga |
| Szafa i bunkier | 1:55 | odpowiedź zza szafy (0:26), cios (1:50) | po pukaniu gra czeka, aż gracz sam pchnie |

**Razem ok. 43 minuty prosto do celu.**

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
| kroki w holu | 12:08, pierwsza połowa | 1,5 s | 13 s zupełnego spokoju przy kamerach | 21 s spokoju, dopiero potem gaśnie K4 | 1–2 → 2 |
| coś zasłania okna | ok. 1:15, druga połowa | 1,4 s | kłótnia skończona, cicha droga przez hotel | ponad 30 s do kartki „Mamo, wracam w niedzielę” | 2 → 3 |
| śpiew krótkofalówek | ok. 10:50, przed strychem | 6 s | ponad minuta cichej drogi po śladach | 4 s ciszy, potem 30 s spokoju na strychu przed upadkiem | 3 → 4 |

- **Wybrane miejsca** to trzy najdłuższe spokojne fragmenty: 11:55–12:30, 1:05–1:52 i 9:32–11:05.
- **Ominięte** są oddechy zaraz po szczytach: droga po kotłowni (20:10), schody po pokoju 102 (4:05), 40 s w bazie po windzie (8:50) i cisza po śladzie (2:43 po upadku).
- **Szczytów (5) jest tyle samo co wcześniej.** Żadna z nowości nie ma nagłego huku, żadna nie jest głośniejsza od szafy, nikt o nich nie mówi.
- **Razem 9 sekund zdarzeń** i 4 s ciszy na ok. 43 minuty gry.
- Wrota, krótkofalówka i monitor nic nie dodają do przebiegu: to tylko wygląd.
- Jeśli na telefonie okaże się za dużo, pierwsze do wyłączenia są kroki w holu (`T.omens.run: 0` wyłącza oba biegi).
