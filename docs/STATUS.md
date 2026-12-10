# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 10.12.2026, po v0.4.

## Gdzie jesteśmy
- **Wersja:** v0.4 „Reportaż” (tagi v0.1–v0.4). Gra: https://szymon-lgtm62.github.io/noc-otwarcia/
- **Następny etap:** v0.5 „Kamery statyczne i monitor”.
- Akt I na parterze jest grywalny od wejścia do „Ciąg dalszy nastąpi…” (ok. 15 minut).

## Co działa (skrót)
- Menu magnetowidu z 3 kasetami, kalibracja jasności, ustawienia, pauza.
- Parter hotelu + sala balowa, chodzenie dwoma kciukami, kolizje, latarka, mgła, księżyc.
- Kamera: wizjer, REC, noktowizja, bateria i zapasowe baterie.
- Dźwięk z syntezy, scena pierwszego wejścia.
- Klauny: Bombel, „Bez tabliczki”, 22 manekiny w widowni, manekin w holu; zasada „patrzysz = stoi”; atak i „KONIEC TAŚMY”.
- Notes z ujęciami, krótkofalówka z ekipą (napisy; głosy po dograniu plików), 23:40, zakończenie Aktu I.
- `npm run check`: 59 asercji i 34 zrzuty ekranu.

---

## PEŁNA LISTA KONTROLNA TESTU NA TELEFONIE (v0.1–v0.4)

**Przygotowanie:** telefon naładowany, **słuchawki**, ciemny pokój. iPhone: przełącznik wyciszenia z boku na „dźwięk” (Safari 16.4+ gra też przy wyciszeniu, starsze nie). Otwórz link, obróć telefon poziomo.
Przy każdym punkcie zanotuj: ✅ działa / ❌ nie działa (co dokładnie) / 😐 działa, ale słabo. Na końcu wpisz wyniki do `docs/PLAYTEST.md` (szablon jest w pliku) albo podyktuj je na początku następnej sesji.

### A. Start i menu (v0.2, v0.4)
1. **Pion:** trzymaj telefon pionowo. *Spodziewane:* czarny ekran z napisem „Obróć telefon”.
2. **Poziom:** obróć. *Spodziewane:* menu jak w magnetowidzie: „▶ PLAY” w rogu, licznik, „NOC OTWARCIA”, migające „WŁÓŻ KASETĘ”, trzy przyciski.
3. Stuknij **„▶ NOWA TAŚMA”**. *Spodziewane:* zaczyna cicho grać pozytywka (lekko rozstrojona). Lista 3 kaset („KASETA 1: pusta”).
4. Wybierz kasetę 1. *Spodziewane:* „Zagraj w ciemnym pokoju, w słuchawkach”, znak (twarz klauna) i suwak jasności. Ustaw tak, by znak był **ledwo** widoczny.
5. **„▶ GRAJ”**. *Spodziewane:* Android przechodzi na pełny ekran; iPhone nie (to normalne). Pozytywka cichnie, słychać wiatr i morze. Na dole podpowiedź sterowania, znika po chwili.
- **Zgłoś:** czy był dźwięk (pozytywka, wiatr)? Czy pasek przeglądarki przeszkadza?

### B. Chodzenie i wygląd (v0.1)
6. **Lewy kciuk** gdziekolwiek na lewej połowie: pojawia się okrąg joysticka. Przesuń w górę: idziesz. Przeciągnij daleko poza okrąg: obręcz pomarańczowa = bieg.
7. **Prawy kciuk** na prawej połowie: rozglądanie. **Oba kciuki naraz** muszą działać.
8. Wejdź w ścianę, ladę, kolumnę. *Spodziewane:* nie da się przejść; przy skośnym naciskaniu ślizgasz się wzdłuż ściany.
9. Rozejrzyj się po holu: szachownica, kolumny, recepcja, zegar, zabite deskami schody, plakat „Cyrk Nocy”, okna z księżycem.
10. **FPS:** stuknij **3 razy szybko w lewy górny róg**: panel debug. Odczytaj FPS (cel: 30+). Zamknij panel („Zamknij”).
- **Zgłoś:** FPS w holu i w sali balowej, czy sterowanie jest płynne, czy jest za ciemno albo za jasno, czy coś wygląda źle.

### C. Scena pierwszego wejścia (v0.2)
11. Zaraz po starcie **nie ruszaj się 5 s**: nic się nie dzieje (drzwi za tobą są otwarte, za nimi noc). Możesz się obejrzeć.
12. Zrób **2–3 kroki do przodu**. *Spodziewane:* huk drzwi za plecami, wstrząs, latarka mruga, Android wibruje. Cisza, potem **z głębi hotelu cichy walc**, po ok. 20 s **drapanie za ścianą z lewej, które się przesuwa**, potem **całkowita cisza** (nawet wiatr) przez kilka sekund.
13. Po scenie: **radio**, czyli trzy wiadomości z napisami (Realizatorka, Kierowca, Dźwiękowiec) i trzaski.
14. Wróć do drzwi wejściowych: są zamknięte, nie da się wyjść.
- **Zgłoś:** czy scena straszy? Czy dźwięki są „z właściwej strony” (w słuchawkach)? Czy coś brzmi sztucznie (napisz co)?

### D. Kamera (v0.2)
15. Stuknij **🎥** (prawy dół). *Spodziewane:* wizjer z narożnikami, data „GRU 17 1999” i godzina, licznik, bateria.
16. **REC**: czerwona kropka miga, licznik taśmy rośnie. **NV**: zielony obraz, więcej ziarna, widać ciemne kąty.
17. Patrz na baterię: przy REC spada powoli, przy NV szybko. Znajdź **baterię za ladą recepcji** (zielona dioda na podłodze) i drugą w kuchni: „+ BATERIA” (wkłada się sama, gdy pierwsza się skończy).
- **Zgłoś:** czy przyciski są wygodne, czy nie zasłaniają, czy kamera daje poczucie „nagrywania”.

### E. Notes i ujęcia (v0.4)
18. Stuknij **📓** (prawy górny róg): papierowy notes z listą 7 ujęć. Stuknij notes, żeby zamknąć.
19. Podnieś kamerę, włącz REC i skieruj **środek kadru** na zegar w holu (stanął na 23:58). *Spodziewane:* ramka w wizjerze z paskiem, po 3 s sygnał i napis „UJĘCIE: …”; w notesie ✔ z godziną i notatką.
20. Zrób pozostałe: zamknięte drzwi wejściowe, recepcja z księgą gości (z bliska), plakat przy drzwiach sali balowej, bar, sala balowa, policzenie widowni.
- **Zgłoś:** czy łatwo zrozumieć, co jest „ujęciem”? Czy 3 s to dobrze? Czy któreś ujęcie trudno złapać?

### F. Sala balowa i klauny (v0.3)
21. Podejdź do drzwi sali balowej (północ holu). *Spodziewane:* powoli się otwierają ze skrzypieniem. Wejdź: scena z kurtyną, galeria, rzędy manekinów.
22. Nagrywaj widownię 3 s: napis „…dwadzieścia trzy.”, potem radio.
23. Podejdź do widowni i przyjrzyj się twarzom (pęknięta porcelana, szklane oczy błyszczą w latarce). Odwróć się kilka razy: **„Bez tabliczki” (frak, cylinder) po chwili patrzy na ciebie**, nie na scenę.
24. **Wyjdź z sali.** Od teraz Bombel (gruby, czerwony nos) poluje. Idź w stronę zaplecza (drzwi obok windy): obraz się sypie, pomruk, latarka mruga.
25. **Patrz na Bombla:** stoi. Odwróć się na kilka sekund i spójrz: jest bliżej i w innej pozie.
26. Daj mu podejść od tyłu: kamera upada, obraz się sypie, cisza, **„KONIEC TAŚMY”**. Stuknij **„◀◀ PRZEWIŃ TAŚMĘ”**: wracasz do ostatniego zapisu.
27. Wyjdź z sali na ponad pół minuty, wróć i policz widownię jeszcze raz.
28. Zajrzyj do holu po dłuższej nieobecności: manekin przy schodach może być **odwrócony do ciebie**. Kręcąc się w holu, możesz usłyszeć **dzwonek recepcji**.
- **Zgłoś (najważniejsze!):** czy klauny są niepokojące? Czy kiedykolwiek widziałeś, jak się ruszają (nie powinny)? Czy Bombel jest za szybki albo za wolny? Czy śmierć była uczciwa?

### G. Radio, 23:40 i zakończenie (v0.4)
29. Stuknij **📻**: powtarza ostatnią wiadomość.
30. Ok. 10 minut gry (zegar w wizjerze **23:39**): Dźwiękowiec mówi o drzwiach 214 i **urywa w pół słowa**. 10 s ciszy, potem rozmowa wraca jak gdyby nigdy nic.
31. Po zebraniu 7 ujęć i 23:50: ostatnie wiadomości ekipy i **„Ciąg dalszy nastąpi…”**.
- **Zgłoś:** czy postacie brzmią różnie (charakter)? Czy napisy są czytelne (rozmiar można zmienić w ustawieniach)?

### H. Zapis, pauza, ustawienia (v0.4)
32. Stuknij **❚❚**: pauza (wszystko staje, dźwięk cichnie). „Ustawienia”: czułość, jasność, głośność, napisy. Zmień czułość i sprawdź rozglądanie.
33. „Menu główne (zapisuje)” → „⏏ Wczytaj kasetę” → kaseta 1 (z godziną i liczbą ujęć) → gra wraca w to samo miejsce, z tymi samymi ujęciami.
34. Zamknij kartę przeglądarki, otwórz grę ponownie i wczytaj kasetę: stan zachowany.
35. Przejdź na chwilę do innej aplikacji i wróć: dźwięk i sterowanie działają (joystick nie „zacina się” w ruchu).
- **Zgłoś:** czy coś się nie zapisało albo wczytało inaczej.

### Co zgłosić w PLAYTEST.md
Model telefonu i przeglądarka · FPS (hol / sala) · punkty ❌ i 😐 z listy · co było **straszne** (zostawić!) · co było **nudne albo śmieszne** · pomysły.

---

## Znane problemy
- Wszystko sprawdzone w emulacji (bez karty graficznej); prawdziwe FPS i dźwięk zna dopiero telefon.
- iPhone: brak pełnego ekranu w przeglądarce (pasek Safari zostaje).
- Kolizje „kafelkowe” (kolumna blokuje cały metr kwadratowy).
- Głosy ekipy: na razie trzaski + napisy (pliki do nagrania wg `docs/GLOSY.md`).
- Manekiny dekoracyjne powtarzają 6 imion na tabliczkach.

## Co możesz stroić w `src/tuning.js`
- **Klauny:** `clowns.jumpEvery` (mniej = groźniej), `unseenBeforeMove`, `attackDistance`, `attackDelay`, `senseDistance`, `poseEvery`, `act2`.
- **Straszaki:** `scares.cooldown`, `bellTurns`, `awayFor`, `countSeconds`, `radioSilence`, `idleChat`.
- **Ujęcia:** `shots.seconds`, `shots.centerAngle`. **Radio:** `radio.minLength`, `radio.perChar` (czas napisu).
- **Kamera:** `camera.batterySeconds`, `nvDrain`, `clockSpeed` (tempo zegara gry), `clockStart`.
- **Obraz:** `ambient`, `flashlight`, `fog`, `vhs`. **Sterowanie:** `walkSpeed`, `runSpeed`, `touchLook`, `joyRunAt`.

## Do decyzji Szymona
- **Czy klauny straszą?** Najważniejsze pytanie po teście.
- **Głosy:** nagrać kwestie z `docs/GLOSY.md` (ElevenLabs) i wrzucić do `public/assets/voice/` (+ wpis w `index.json`).
- **Tempo nocy:** zegar 10× (Akt I ≈ 15 min). Za długo czy za krótko?
- **Dźwięki z syntezy czy nagrania?** Napisz, które brzmią sztucznie.
- **Agresja Bombla** (`clowns.jumpEvery`).

## Co dalej
- v0.5: kamery statyczne (stawianie, zbieranie, zatrzymują klauny), monitor z podglądem 1 kl./s, mini zakończenie.
