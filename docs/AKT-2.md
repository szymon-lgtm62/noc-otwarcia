# Akt II i początek finału: od kłótni po sali do ciosu (v0.15–v0.17)

Źródło: prompt Szymona z 24.12.2026, `SCENARIUSZ-ROBOCZY.md`, `SCENY.md` 17–30. **Dla scen 17–30 ten plik ma pierwszeństwo przed `SCENY.md`.**
**[ustalone]** = decyzja Szymona. **[propozycja]** = budujemy tak, dopóki nie zmieni. **Wszystkie dialogi są [robocze]**: teksty w `src/content/pl.js`, każda kwestia ma id w `GLOSY.md`.

| Etap | Sceny | Cel |
|---|---|---|
| **v0.15 „Dzieci”** | 17–23 | współczucie staje się niebezpieczne, ekipa się rozpada |
| **v0.16 „Klatka”** | 24–28 | najsilniejsza część gry; na końcu gracz jest sam |
| **v0.17 „Szafa i bunkier”** | 29–30 | tunel, bunkier, cios |

## Zasady
- **Szczyt, potem 40–60 s spokoju.** Im dalej, tym mniej ludzi i mniej słów.
- Lalki nigdy nie ruszają się na oczach gracza ani kamery. Nikt nikogo nie goni. Gracz nie ginie.
- **Kto zniknął, ten milczy:** nie mówi, nie stoi nigdzie i nie widać go na kamerach (flagi `gone_piwnica`, `gone_pietro`, `gone_baza`).
- Role wynikają z podziału w holu. {BAZA}: Ewa, Zbyszek albo Magda. {PIĘTRO}: Zbyszek, Magda albo Tomek. {PIWNICA}: każdy z czwórki.
- „Kto jest z graczem” = {PIĘTRO} i {PIWNICA}. {BAZA} zostaje przy monitorach i zna tylko to, co widzi na nich albo słyszy przez radio.
- Kolejność osób przy kwestii: mówi pierwsza, która jest na miejscu.

## Flagi
| Flaga | Kiedy | Skutek |
|---|---|---|
| `base_stays` | 17, wybór | ton odpowiedzi {BAZA} |
| `seer`, `believed_2` | 18, kto widział dziecko i czy gracz uwierzył | 22: wyrzut albo nic |
| `cry` (`help` / `leave`) | 19 | 19: śmiech, ciemność i lalki / płacz idzie korytarzem |
| `checked_hall` | 20 | ton odpowiedzi |
| `filmed_signs` | 21 | na później (zakończenia) |
| `lost`, `let_go` | 22, kto zniknął i czy gracz go puścił | rzecz osobista, wyrzut |
| `k2_attic` | 23 | K2 pokazuje strych |
| `went_down` (`for_them` / `base_stays`), `wardrobe_checked` | 25, 26, wybory | na później (zakończenia) |
| `gone_pietro`, `gone_baza` | 25, 27 | kto zniknął, nie mówi i nigdzie nie stoi |
| `alone` | 27 | nikt już nie mówi |
| `hotel_phone` (`answered` / `ignored`), `told_child` (`soon` / `who`) | 27a | na później (zakończenia) |
| `answered`, `wardrobe: true` | 29 | tył szafy uchylony, potem otwarty |
| `song_over`, `photo_seen` | 29a, zdjęcie | melodia ucichła na dobre; czy gracz widział sygnet |
| `struck`, `woken` | 30 | cios; czy ktoś po napisie został w hotelu |

---

# ETAP A: „Dzieci”

## 17. Kłótnia w bazie (`argument`)
Po wyjściu z sali nie ma napisu: zadanie „Wróć z ekipą do bazy”. Wszyscy troje w bazie. Kilka sekund nikt nic nie mówi.
- {BAZA}: „Na dwójce był sam śnieg. Trzy minuty.”
- Magda → Zbyszek → Ewa: „Ktoś te lalki przyniósł. Ubrał. Ustawił.”
- flaga `paper`: *boss* → Ewa → Magda → Zbyszek: „Dalej myślisz, że to szef?” / *nobody* → „Mówiłeś, że to nikt z nas. Dalej tak myślisz?” – Nowak: „Nie wiem.”
- flaga `heard`: *insist* → Tomek → Magda: „Od początku mówiłeś, że tam ktoś jest.” / *doubt* → „Rury. Sam mówiłeś, że rury.”
- flaga `turn_back`: *promise* → „«Godzina i nas nie ma». Która jest?” / *honest* → „Bałeś się, że szef cię wywali. Gratuluję, pracę masz.” / *human* → „Mówiłeś, że też wolisz do domu. Trzeba było zawrócić.”
- Ewa → Tomek → Zbyszek: „Dzwonimy na policję.” – Zbyszek → Magda → Tomek: „Czym? Komórkę ma tylko szef.” – {BAZA}: „Telefon na recepcji głuchy. Sprawdzałam/-łem.”
- Magda → Tomek → Ewa: „To wybijamy okno. Pierwsze lepsze.” – Zbyszek → Ewa → Tomek: „Na parterze są kraty. Tylko to w holu ich nie miało.” (dlatego nikt nie próbuje innych okien [propozycja, pytanie z testu])
- {PIĘTRO}: „Na piętrze, tam gdzie wisi trójka, jest okno. Za nim drabina pożarowa.”
- **Wybór:** „Idziemy wszyscy.” → {BAZA}: „Nie. Ktoś musi widzieć, co macie za plecami.” / „Ty zostań przy monitorach.” → {BAZA}: „Zostanę. Tylko mówcie do mnie. Cały czas.”
- Zadanie: „Idź z ekipą na piętro 1, do okna z drabiną”. Idą {PIĘTRO} i {PIWNICA}.

## 18. Pokoje dzieci (`kids_corridor`, `kids_room`, `child_seen`, `ladder`, `signs_seen`)
**Korytarz jest czysty.** Droga ok. 50 s, w ciszy.
1. **Pokój 101.** {PIWNICA} staje w progu i świeci do środka: „Zaczekajcie. To ich pokój.” Zadanie „Zajrzyj do pokoju 101”. W środku pościelone łóżka, plecaki, na hakach puste worki po kostiumach, między nimi **rysunki**: bal, rycerz z czerwonym balonem, księżniczka, dom, i kartka „MAMO WRACAM W NIEDZIELĘ” (2 stycznia 2000 to niedziela).
   - Ewa → Tomek → Magda → Zbyszek (kto jest z graczem) czyta: „«Mamo, wracam w niedzielę».” Trzy sekundy ciszy.
   - Magda → Tomek → Zbyszek → Ewa: „Spakowani do domu.” / Ewa (jeśli jest z graczem) zamiast tego: „Mój ma taki sam plecak.” (żeby gracz pamiętał o jej synu przed windą)
2. **Ktoś widzi dziecko.** Z korytarza, zza pleców gracza. Widzi je Magda, a bez niej Tomek (kto z nich jest z graczem) → flaga `seer`.
   - Magda: „Ktoś tam stoi. Na końcu korytarza.” / Tomek: „Tam jest dziecko. Na końcu korytarza. W przebraniu.”
   - Gracz wychodzi: korytarz pusty.
   - Druga osoba nie słucha. Do Magdy: Zbyszek „Magda. Piłaś coś?”, Tomek „Magda… tam nikogo nie ma.”, Ewa „Nikogo tam nie ma. Oddychaj.” Do Tomka: Ewa „Nikogo tam nie ma. Oddychaj.”, Zbyszek „Cień od latarki. Widziałem takich setki.”, Magda (nie występuje: gdy jest Magda, widzi ona).
   - **Wybór:** „Magda/Tomek, wierzę ci.” (`believed_2 = true`) → Magda „…Dzięki. Serio.” / Tomek „…Dziękuję.” · „Magda/Tomek, uspokój się.” (`false`) → Magda „Jasne. Mnie nikt nigdy nie wierzy.” / Tomek „Jestem spokojny. Wiem, co widziałem.”
   - {BAZA}, radio: „Widzę was na trójce. Tylko was.”
3. **Okno z drabiną.** Za szybą drabina i śnieg, przed szybą krata. {PIĘTRO}: „Wieszałem/-łam tu kamerę. Tej kraty nie było.” Próba szarpnięcia. Druga osoba: „Przyspawana.”
4. **Znaki, których nikt nie malował [ustalone].** Gdy wszyscy patrzą w kratę, na ścianach korytarza, którym przed chwilą przeszli, pojawia się świeża czerwona farba. Ten sam wzór (`signs.js`). K3 na chwilę śnieży.
   - `fake_signs = true`: jest ich dużo (ściany, sufit, potem pokoje, podest i galeria). Druga osoba: „Ile tego namalowałeś?” – Nowak: „Jeden.”
   - `false`: kilka. Druga osoba: „Przecież nic nie malowaliśmy.”
   - {PIĘTRO} dotyka ściany: „Mokra.”
   - Kolejne pojawiają się w miejscach, które gracz minął i na które nie patrzy.
   - Magda → Tomek → Zbyszek → Ewa: „Wracamy. Już.”
   - Kto uciekł spod okna na dół, zanim zobaczył znaki, omija znaki i płacz. Gra idzie dalej od „Chodźcie szybko!” (`signs_missed`).

## 19. Płacz (`crying`, `cry_help`, `cry_leave`)
Pięć sekund ciszy po „Wracamy. Już.”, potem (albo gdy gracz sam mija pokój) cichy płacz dziecka z **pokoju 102** [propozycja]. Dziewczynka-lalka (aniołek) stoi w rogu przy drzwiach, twarzą do ściany, z rękami przy oczach. Żeby do niej podejść, trzeba stanąć tyłem do reszty pokoju.
- Tomek → Ewa → Magda: „Tam ktoś płacze.” Druga osoba: „Nie wchodź tam.” Zadanie „Sprawdź, kto płacze”. Ekipa zostaje w korytarzu.
- **Wybór** przy niej: „Pomóż jej” / „Zostaw ją”. Kto nie wejdzie i dojdzie na klatkę, wybrał „Zostaw”.
- **Pomóż** (`cry = help`): Nowak „Hej. Już dobrze.” Płacz cichnie. Dwie sekundy nic. Zaczyna się cichy śmiech. **Wszystkie latarki gasną na 3 s.** Światło wraca: róg jest pusty, a za plecami gracza stoi pięć lalek, wszystkie twarzą do niego. Żadna nie zagradza drzwi, nikt się nie rusza. Z korytarza: „Wyłaź stamtąd! Już!”
- **Zostaw** (`cry = leave`): płacz idzie za graczem korytarzem, kilka metrów za plecami. Kto się odwróci, słyszy ciszę i widzi pusty korytarz. Urywa się dopiero na schodach. Druga osoba: „Nie odwracaj się. Idź.”
- Gracz nie ginie.

## 20. Hol (`hurry`, `rewind_1`, `rewind_seen`)
Oddech na schodach, ok. 20 s bez słowa. Potem {BAZA}, radio: „Chodźcie szybko! Coś się stało z kamerą w holu.” Gracz przechodzi przez hol: pusty.
- W bazie zadanie „Cofnij nagranie z kamery K1”. Na taśmie: hol, szum, w holu stoi lalka. Na żywo stoi tam nadal.
- {BAZA}: „Szliście tamtędy minutę temu.” Długa cisza. {PIWNICA}: „Ona tam dalej jest.”
- **Wybór:** „Idę sprawdzić.” (`checked_hall`) → {BAZA}: „Tylko jej nie dotykaj.” / „Nikt tam nie idzie.” → {BAZA}: „I tak musicie. Innej drogi nie ma.”
- **Po co na piętro 2 [propozycja]:** {BAZA}: „Klucze do krat są w apartamencie 203. Tak jest w spisie na recepcji.” Zadanie „Znajdź klucze w apartamencie 203”.
- Droga prowadzi przez hol, ok. 5 m od lalki. Nikt nic nie mówi. W sali jest o jedną mniej (nikt tego nie mówi). Gdy ekipa jest na piętrze 2, lalka znika z holu.

## 21. Apartament 203 (`occult_signs`)
Ok. 55 s drogi w ciszy. Sypialnia: na boazerii **wypalone** znaki, ten sam wzór, czarne. Szafka na klucze pusta.
- Ewa → Magda → Zbyszek → Tomek (z graczem): „To nie farba. To jest wypalone.”
- `fake_signs = true`: Ewa → Tomek → Magda: „Ten sam, co na dole. Ten, który namalowaliśmy.” – właściciel sprayu (Zbyszek → Magda): „Wymyśliłem/-łam go na poczekaniu.” / `false`: „Ten sam, co na korytarzu.”
- **Pierwszy raz pada słowo:** Tomek: „Widziałem taki znak. Na religii, na zdjęciach. Okultyści.” / bez Tomka Zbyszek (także przez radio): „Robiłem o takich materiał, w osiemdziesiątym szóstym. Okultyści.”
- {PIĘTRO}: „Szafka na klucze. Pusta.”
- **Wybór:** „Wychodzimy stąd.” / „Nagrajmy te znaki.” (`filmed_signs`) → {PIWNICA}: „Do rana ma być bomba, tak?”

## 22. Winda (`lift_plan`, `lift_ride`, `lift_empty`)
Na galerii piętra 2 winda stoi otwarta, w kabinie pali się światło.
- {PIWNICA} nie chce już schodami obok lalki: Ewa „Winda działa. Nie idę drugi raz obok tej lalki.” · Magda „O, winda. Nie idę drugi raz obok tamtej.” · Tomek „Winda jest. Ja drugi raz koło niej nie przejdę.” · Zbyszek „Winda działa. Moje kolana mówią: dość.”
- {PIĘTRO}: „Przecież tu nie ma prądu.”
- **Wybór:** „Jedź. Spotkamy się na dole.” (`let_go = true`) → „Będę pierwsza/pierwszy.” / „Chodź z nami schodami.” (`false`) → „Dwa piętra windą. Co się może stać.”
- Drzwi się zasuwają, winda rusza. Gracz schodzi z {PIĘTRO} schodami. W radiu zwyczajna rozmowa, najpierw „Jadę. Powoli, ale jadę.”, potem **urwane w pół zdania**, bez krzyku:
  - Ewa: „Jak wrócę, zrobię małemu naleśniki. Obiecałam mu, że w sobotę…”
  - Magda: „Wiesz, że dzisiaj mija rok? Równy rok. Chciałam wam powiedzieć przy…”
  - Tomek: „Mama na pewno nie śpi. Rano zadzwonię i powiem jej, że za tę noc to już…”
  - Zbyszek: „Kupiłem działkę nad jeziorem. Podobno jest tam tak cicho, że…”
- Stuk, zgrzyt, szum radia, cisza. {PIĘTRO} woła po imieniu, dwa razy. Nic. Zadanie „Idź do windy na parterze”.
- Na parterze drzwi rozsuwają się same, gdy gracz podejdzie: kabina pusta, pali się światło, na podłodze krótkofalówka i **rzecz osobista**. ✋ „Podnieś”:
  - Ewa: „Jej szalik.” · Magda: „Żeton. «Rok bez alkoholu».” · Tomek: „Jego różaniec.” · Zbyszek: „Piersiówka. Pełna.”
- `seer` to zniknięta osoba i `believed_2 = false`: {PIĘTRO}: „Mówiła, że kogoś widziała. Nie uwierzyliśmy jej.” / o Tomku „Mówił, że kogoś widział. Nie uwierzyliśmy mu.” · `seer` to {PIĘTRO} i `false`: „Teraz mi wierzysz?”
- {BAZA}, radio: „Kto tam jest? Czemu nic nie mówicie?” – Nowak: imię i „Nie ma jej./Nie ma go.”
- Zadanie „Wróć do bazy”. **45 s spokoju.**

## 23. Ślady w górę (`stairs_prints`, `to_attic`)
W bazie zostały dwie osoby. {BAZA}: „To gdzie jest (imię)?” Nikt nie odpowiada, 12 s. {BAZA}: „Mam coś na trójce. Drzwi na klatkę. Ktoś szedł na górę.” {PIĘTRO}: „Może to (imię). Idziemy.” Zadanie „Sprawdź klatkę służbową”.
- Na schodach mokre ślady małych bosych stóp, **w górę**, aż na strych.
- {PIĘTRO} przy śladach: „To nie (imię). Małe. I boso.” … „Na strych.”
- {PIĘTRO} zabiera po drodze K2 spod wrót: „Jak coś tu łazi, chcę to mieć na taśmie.”
- Zadanie „Idź po śladach na strych”. Ślady kończą się przed drzwiami strychu.
- **[ustalone, v0.20] Śpiew:** przed samymi drzwiami wszystkie krótkofalówki naraz śpiewają melodię dzieci: Twoja, {PIĘTRO} i ta, która została w windzie, z głębi szybu. **6 s, potem 4 s ciszy.** Nikt tego nie komentuje. Raz w grze (`radios_sing`).
- {PIĘTRO} ustawia K2 w środku, `k2_attic = true`. {BAZA}: „Mam strych. Tylko belki i kurz.”
- Chwila ciszy. **(v0.15) Napis „Ciąg dalszy nastąpi…”.** Od v0.16 gra idzie dalej bez napisu.

### Przebieg etapu A
| Czas od wyjścia z sali | Co | Napięcie |
|---|---|---|
| 0:00–0:20 | droga do bazy | 3 → 2 |
| 0:20–1:30 | kłótnia, plan | 2 |
| 1:30–2:20 | schody, korytarz dzieci | 2 |
| 2:20–3:00 | pokój 101, rysunki | 2 (smutek) |
| 3:00–3:35 | „Ktoś tam stoi”, „Tylko was” | 3 |
| 3:35–4:00 | krata | 3 |
| 4:00–4:35 | znaki na ścianach, które przed chwilą były czyste | 4 |
| 4:35–5:20 | płacz, pokój 102 | 4–5 |
| 5:20–6:15 | schody, hol, bez słowa | 2 |
| 6:15–7:10 | baza, nagranie K1 | 4 |
| 7:10–8:10 | hol obok lalki, schody na piętro 2 | 3 |
| 8:10–8:55 | 203, „okultyści” | 3 |
| 8:55–9:20 | winda, „Dwa piętra” | 2 |
| 9:20–10:10 | rozmowa w radiu, urwane zdanie, pusta kabina | 5 |
| 10:10–11:00 | droga do bazy, dwie osoby | 2 |
| 11:00–12:15 | ślady w górę, strych | 3 |

---

# ETAP B: „Klatka” [ustalone, dialogi robocze]

Zostali {BAZA} i {PIĘTRO}.

## 24. Upadek (`attic_fall`)
Gracz i {PIĘTRO} są na strychu. {BAZA}, radio: „Stań przy barierce. Zobaczę, czy dwójka łapie schody.” {PIĘTRO} idzie do barierki nad klatką: „Stoję. Widać mnie?” {BAZA}: „Widać. Zostań tak chwilę.” (to {BAZA} go tam posłała [propozycja])
- Cisza. Z głębi strychu, zza pleców gracza, chichot dziecka. Drobne kroki na deskach. **Gracz się odwraca.**
- Wtedy, za jego plecami: trzask barierki, krótki krzyk, głuchy łomot, cisza. Gracz niczego nie widzi. K2 nagrało.
- **[propozycja, 24.12.2026] Gra nie obraca graczowi kamery.** Odwraca się sam, bo słyszy chichot i kroki za plecami. Jeśli się nie odwróci, po chwili kroki wracają, bliżej. Gdy dalej uparcie patrzy na barierkę, latarka przygasa na sekundę i wtedy to się dzieje. Upadku nigdy nie widać.
- **[propozycja] Dźwięk:** trzask, krótki krzyk, łomot, potem **co najmniej 3 s zupełnej ciszy**.

## 25. Ranny (`fall_voice`, `dragged`)
- {BAZA}: „Co to było? Co to był za huk?” Nowak woła imię. Z dołu, słabo: „…Jestem.”
  - Tomek: „Chyba noga. Tylko nie mówcie mojej mamie.” · Zbyszek: „Noga. Rok mi został, kurwa.” · Magda: „Noga. Trzeźwa spadłam ze schodów, wyobrażasz sobie.”
- {BAZA}: „Potknął/potknęła się. Prawda? Powiedz, że się potknął/potknęła.” – „Stałeś dwa metry dalej.” – Nowak: „Byłem odwrócony.”
- **Wybór:** „Idę po niego/nią.” / „Zostań przy kamerach, ja zejdę.”
- Gracz schodzi. {PIĘTRO} mówi dalej: Tomek „Zimno tu. Pospieszysz się? Bo chyba ktoś…” · Zbyszek „Siedzę, nigdzie nie idę. Weź jakąś deskę na nogę, to…” · Magda „Jak zejdziesz, to weź mi papierosa. Obiecuję, że to ostatni, jaki…” **Szuranie. Zdanie urywa się.** {BAZA} krzyczy imię. W radiu szelest, drapanie, ciche śmiechy, potem nic.
- Na podeście piętra 1: świecąca latarka, but, smuga krwi w dół.
- **[propozycja, 24.12.2026] Głos** dochodzi najpierw prawdziwie z dołu klatki, dopiero potem z radia. Urwane zdanie to najważniejszy moment etapu: żadnej muzyki, żadnego huku.
- **[propozycja] Gracz, który zbiega, nie zdąży** i nie zobaczy ciągnięcia: zdanie urywa się, zanim podest wejdzie w pole widzenia. Gdy dochodzi, latarka jeszcze się kołysze, obok but i smuga. Krew dyskretnie, bez zbliżeń ran. (od v0.20.14) Na ścianie, przy początku smugi, jest **ten sam odcisk dłoni** co na drzwiach wejściowych: ta sama wysokość, ten sam krzywy palec. Kto na niego poświeci, usłyszy Nowaka: „Ten sam palec.” Bez zadania i bez podpowiedzi.

## 26. Ślad (`trail_ends`)
Smuga prowadzi klatką do piwnicy, przez magazyn i **urywa się przy szafie**. Szafa jest pusta, tył zwyczajny.
- Nowak: „Przecież tu nie ma przejścia.” {BAZA}: „Wracaj. Proszę cię.”
- **Wybór:** „Zajrzyj do szafy” (pusto) / „Sprawdźmy kamery.” Zadanie „Wróć do bazy”. **50 s spokoju.**

## 27. Nagrania (`tapes`)
{BAZA}: „Nie oglądałam/-łem bez ciebie. Cofnij.” Gracz przewija sam, jedna kamera po drugiej:
1. **K2 strych:** {PIĘTRO} przy barierce, sam. Coś popycha go od tyłu. Obraz rwie się, jedna klatka: mała postać w kostiumie przy barierce. {BAZA}: „Cofnij. …Nie. Nie cofaj.”
2. **K3:** drzwi na klatkę, ktoś leży, wciąga go w dół mała ręka. {BAZA}: „Kto go ciągnie?”
3. **K1:** hol, przez kadr pusto; tylko drzwi na klatkę się zamykają. {BAZA}: „Do piwnicy. Przełącz na piwnicę!”
4. **K4:** pusty magazyn, smuga. Długo nic, cisza. **Twarz lalki tuż przed obiektywem. Zostaje.** Jedyny nagły strach w grze: bez pisku, stłumione uderzenie, nie głośniejsze niż szafa. Potem K4 gaśnie.
- **[propozycja, 24.12.2026]** Gracz sam przewija i sam decyduje, kiedy patrzeć dalej; każda taśma dopowiada jedną rzecz. Na K4 najpierw **co najmniej 5 s pustego obrazu**, potem twarz: zostaje i patrzy.
- **[propozycja]** Obraz jest przybliżony, żeby na telefonie było widać osobę, a nie plamę. Taśma sama staje tuż przed zdarzeniem.
- **[propozycja]** {BAZA} znika, gdy gracz patrzy w monitor. Po tej scenie **nikt nie odpowiada na radio**: gracz może wołać, słyszy tylko szum.
- Trzask drzwi za plecami. {BAZA} nie ma. Na krześle rzecz osobista. Gracz jest sam (`alone`).

## 27a. Telefon (`phone`) [propozycja, 24.12.2026]
Gracz idzie sam przez hol do piwnicy. Na ladzie dzwoni stary telefon, ten, o którym w bazie padło, że jest głuchy (scena 17). Zwykły dzwonek, nie za głośny.
- ✋ „Odbierz” albo przejść obok. Kto przejdzie, słyszy dzwonek aż do schodów, tam urywa się w połowie. Flaga `hotel_phone` = `answered` / `ignored`.
- Po odebraniu: szum. Gdy `wife_call = ignored`, najpierw dziecko: „Mama dzwoniła. Nie odebrałeś.” Potem zawsze: „Tato? Czekam przy drzwiach. Jest piątek.”
- **Wybór:** „Zaraz będę.” / „Kto mówi?” W obu przypadkach cisza, dwie nuty dziecięcej melodii z magnetofonu i koniec. Bohater patrzy w dół: kabel telefonu leży na podłodze, ucięty.
- Bez krzyku i bez potwora. Ma ścisnąć w gardle.

## 28. Piwnica (`cellar_doll`)
Zadanie „Sprawdź kamerę w piwnicy”. Kamera zdjęta ze ściany, na statywie [propozycja, 24.12.2026], tuż przed nią stoi lalka i patrzy w obiektyw. Nic się nie dzieje. Gdy gracz odwróci wzrok i spojrzy znowu, już jej nie ma. **(v0.16) Napis** (po v0.17 przechodzi do ciosu).

| Czas od strychu | Co | Napięcie |
|---|---|---|
| 0:00–0:40 | barierka, „Widać mnie?” | 2 → 3 |
| 0:40–0:55 | chichot, kroki, upadek | 5 |
| 0:55–1:50 | głos z dołu, wybór, schody | 4 |
| 1:50–2:05 | szuranie, urwane zdanie | 5 |
| 2:05–3:00 | podest, smuga, szafa | 4 |
| 3:00–4:00 | droga do bazy w ciszy | 2 |
| 4:00–5:40 | taśmy, K4 | 4 → 5 |
| 5:40–6:10 | trzask, pusto | 4 |
| 6:10–6:40 | pusta baza, radio szumi | 3 |
| 6:40–7:20 | telefon na ladzie | 4 |
| 7:20–8:00 | schody do piwnicy samemu | 3 |
| 8:00–8:30 | lalka przed kamerą | 5 |

---

# ETAP C: „Szafa i bunkier”

## 29. Szafa i tunel (`knock`, `push_back`, `tunnel`)
- Gdy lalka zniknie, na podłodze magazynu jest dużo mokrych śladów, z różnych stron, **wszystkie do szafy**. Pojawiają się tylko tam, gdzie gracz nie patrzy. Zadanie „Zobacz, dokąd prowadzą ślady”.
- ✋ „Zapukaj”: trzy stuknięcia, brzmi pusto. **Cztery sekundy zupełnej ciszy.** Coś odpukuje z drugiej strony, tak samo: trzy razy, w tym samym rytmie. Od ostatniego stuknięcia dwie deski tyłu odskakują o szerokość palca i widać czarną szparę. [propozycja, 24.12.2026] To jedyna rzecz, która rusza się na oczach gracza: wypycha ją stuknięcie, a nie lalka.
- ✋ „Pchnij” to osobna decyzja. Nikt nie popędza: nie ma licznika, dźwięku ani podpowiedzi, że trzeba szybko.
- **Tunel** [propozycja]: ok. 28 m, szeroki na metr, wysoki na 2,1 m. Rury i kable po bokach, z góry sypie się kurz. Im dalej, tym wyraźniejsza melodia nad głową i ledwo słyszalne kroki wielu małych stóp na parkiecie. **Gdy gracz stanie, one też stają**, o ułamek sekundy później. Nowak: „To jest pod salą.” Nic się za nim nie zatrzaskuje, zawsze można wrócić.

## 29a. Bunkier (`bunker`, `photo`, `hooks`)
- **[ustalone]** Betonowy pokój z lat 80. dokładnie pod salą balową, worki zwisające z sufitu (gra nie mówi, co w nich jest), stary wyblakły znak na podłodze.
- [propozycja, 24.12.2026] Szafy sterownicze, rury, stalowe biurko, krzesła z rurek, zgasła świetlówka, zegar, który stoi. Wokół znaku zastygły wosk i ogarki. Na stole **jedna świeca jeszcze się pali**: prowadzi wzrok do zdjęcia i mówi, że ktoś tu był przed chwilą. Jeden worek lekko się kołysze.
- **Zdjęcie na stole**, ✋ „Obejrzyj zdjęcie”. Otwarcie hotelu, kolorowe, wyblakłe. Mężczyzna przecina wstęgę. Twarzy nie ma: w tym miejscu odbił się flesz. Na dłoni **sygnet szefa z biura**: złoty, okrągłe oczko, ciemny romb. W chwili, gdy gracz podnosi zdjęcie, melodia nad głową urywa się i już nie wraca. Nikt nic nie mówi.
- **Dwadzieścia małych wieszaków** na wysokości dziecka, pod każdym karteczka z imieniem, wszystkie puste. Zadanie po zdjęciu: „Przeczytaj karteczki”. Nowak: „Dwadzieścia. Tyle co lalek.” To jego ostatnie zdanie.

## 30. Cios (`the_blow`)
- Najwcześniej 20 s po odłożeniu zdjęcia, gdy gracz czyta karteczki, a za plecami ma pokój. Kto nie podchodzi do wieszaków, ma 45 s. Kto nie tknął zdjęcia, ale obszedł cały pokój, też tu trafi. [propozycja, 24.12.2026]
- **Jeden krok za plecami**, dorosły but na betonie. W tej samej chwili gaśnie świeca. Gdy gracz zaczyna się odwracać (albo po sekundzie): cios, ciemność. Nikogo nie widać. Głuchy, nie głośniejszy niż szafa. Półtorej sekundy nic, trzask taśmy, **napis „Ciąg dalszy nastąpi…”.**
- Kto po napisie zostaje w hotelu, ocknie się w tym samym miejscu, sam. Zakończenia: [otwarte], trzy propozycje w `STATUS.md`.
