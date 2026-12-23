# Etap v0.11 „Prolog: biuro” (plan i przebieg)

Stan: cz. 1 gotowa (23.12.2026), gałąź `etap-v0.11`, nie scalona. Cz. 2 przed nami. Źródło prawdy: `PROLOG-BIURO.md`.
Oznaczenia: **[ustalone]** · **[propozycja]** · **[otwarte]**.

- **Cz. 1, miejsce i szef:** biuro jako miejsce, P1 „Bomba”, P2 telefon od żony. Po P2 od razu hotel.
- **Cz. 2, „Zbieraj ekipę”:** P3 teczki, telefony, trzy osoby z pięciu, role w hotelu według składu, czarny ekran. Osobny prompt.

## 1. Co gracz ma poczuć

Zwykły, zmęczony piątek. Duszno, nie strasznie (`STRACH.md` zasada 1). Jedno pytanie na raz:

| Czas (szacunek) | Co się dzieje | O czym gracz myśli | Co może zrobić |
|---|---|---|---|
| 0:00–0:08 | czerń, zapalniczka, wydech, obraz | gdzie jestem? | nic, słucha |
| 0:08–0:35 | spokój: radio, papiery, kartka | kim jestem, kto napisał kartkę? | ✋ popiół, papiery, kartka |
| 0:35–1:20 | szef chce „bomby” | co mu powiedzieć? | wybór 1 |
| 1:20–2:20 | cisza, wiadomość o Hotelu X, dłoń z sygnetem | on zaraz to powie | rozgląda się, wybór 2 |
| 2:20–2:40 | „DZISIAJ!”, spada kartka | piątek… | patrzy |
| 2:40–3:20 | dzwoni żona | odebrać? | ✋ telefon albo nic |
| 3:20–3:30 | gaśnie światło | | hotel |

Czasy są **szacowane** z długości napisów. Zmierzone przez skrypt: rozdz. 5.

## 2. Jak to jest zbudowane

- **Osobne, małe miejsce** (`src/office.js`, bryły i rysunki: `src/officemaker.js`, dźwięki: `src/officesound.js`). Hotel się wtedy nie rysuje i nie działa: bez lalek, straszaków, zadań, ekipy i zegara nocy. Biuro powstaje przy wejściu, a po wyjściu zwalnia pamięć.
- **Gracz siedzi.** Rozgląda się w ograniczonym zakresie, obiema połowami ekranu. Bez chodzenia, latarki i krótkofalówki. ✋ pokazuje się na rzeczy, na którą patrzysz.
- **Sceny na istniejącym silniku** (`src/content/scenes.js`). Dwa nowe rodzaje kroków: `stage` (jak ma wyglądać biuro na początku sceny; dzięki temu wczytanie w środku zawsze się zgadza) i `act` (coś się dzieje: wchodzi szef, spada kartka). Do tego `within` + `late` przy ✋: jeśli gracz nie odbierze telefonu, idzie druga scena.
- **Biuro kończy się samo, gdy skończą się jego sceny.** Nie ma stanu „siedzę w biurze i nic się nie dzieje”.
- **Zapis:** kaseta dostaje pole `office`. Gdy go nie ma (stare kasety), gra jest w hotelu, jak dotąd.
- **Głosy:** każda kwestia ma id (`office_boss_bars`…, lista w `GLOSY.md`). Nagranie wystarczy dodać do folderu i listy. Kwestia ma `voice`: `set` (z radia), `phone` (ze słuchawki), `wall` (zza ściany), bez niej: normalny głos.

## 3. Testy (`npm run check`, zestaw „office”)

1. Nowa taśma zaczyna się w biurze, hotel się nie rysuje, chodzenie i latarka nie działają, zakres patrzenia jest ograniczony.
2. Oba wybory i wszystkie flagi: `boss` × 3, `asked_children` × 2, `wife_call` × 2.
3. Twarz (głowa) szefa nigdy nie jest w kadrze, gdy stoi przy biurku, przy każdym możliwym patrzeniu.
4. Zapis i wczytanie w środku każdej sceny: scena zaczyna się od początku i gra idzie dalej do hotelu.
5. Stare kasety z hotelu wczytują się w hotelu bez zmian.
6. „Pomiń prolog” pojawia się dopiero po przejściu prologu.
7. Panel debug: skok do P1, P2, P3 i do hotelu.
8. Wywołania rysowania < 100, po wyjściu pamięć grafiki wraca do poprzedniej wartości, brak błędów w konsoli.

## 4. Ryzyka

| Ryzyko | Co robimy |
|---|---|
| Dłoń wygląda jak plastelina | półcień, rękaw, mała na ekranie; w razie czego tylko dwa palce i żar |
| Szef bez głowy wygląda jak błąd | przy drzwiach jest czarną sylwetką, przy biurku kadr kończy się na kołnierzyku |
| Biuro wygląda jak pudełko | cień lampki policzony raz przy starcie, zacieki, brud, zaokrąglone krawędzie |
| Gracz nie znajdzie telefonu | widok sam obraca się na telefon przy pierwszym dzwonku |
| Prolog się dłuży za drugim razem | „Pomiń prolog” po pierwszym przejściu |
| Stare testy zakładają start w hotelu | testy wchodzą do hotelu skokiem z panelu debug |

## 5. Przebieg prac

**Zmierzone przez skrypt** (czas gry, pierwsze wybory, gracz nic nie ogląda): 147–162 s od czerni do hotelu. Szacunek z rozdz. 1 był dłuższy, bo liczył czas na rozglądanie się i wybory.

**Wygląd, rundy oceny** („Co tu wygląda sztucznie albo tanio?”, za każdym razem ktoś inny, bez wiedzy o projekcie):

| Runda | Najgorsze według oceny | Co zmienione |
|---|---|---|
| 1 | dłoń z sygnetem, cień jak awatar, papieros na sztorc, szew na rękawie, sztywny szef, konfetti w oknach | nowa dłoń i sygnet, nowa sylwetka, przechylony papieros, cienie pod rzeczami, bloki z niewieloma światłami, rzeczy na ścianach, kartka przyklejona taśmą |
| 2 | marynarka „na wieszaku”, ręka bez oparcia, sygnet zlany z pokrętłem, dym jak promień latarki | szyja i zwykłe ramiona szefa, ręka oparta przy popielniczce, dym się wije, półka z kasetami, tablica z papierami, niższa antena |
| 3 | dłoń przy radiu, gruby rękaw ze stawem, cień jak piktogram, drzewa jak marchewki | sygnet na palcu serdecznym, cieńszy rękaw jedną linią, rozmyty cień za szybą, balkony i prawdziwe gałęzie, stosy cienkich teczek, prawdziwy cień lampki |
| 4 (kontrolna) | palce obok pokrętła, czarna szyja, dym z bliska jak wąż, rękaw bez cienia | palce leżą na pokrętle, szyja w kolorze skóry, dym z bliska rzadszy, rękaw rzuca cień, wyraźniejsze bloki nocą |

**Najlepsze we wszystkich rundach:** monitor z „BRAK”, kartka od córki, biurko z czerwonym telefonem. Nastrój za każdym razem opisany jako zwyczajny i duszny, nie straszny.

**Niezależny przegląd kodu:** 8 uwag, wszystkie sprawdzone. Poprawione wszystkie poza jedną częściowo: czasy ruchów (drzwi, kroki, dłoń) zostały w `office.js` obok ruchów, bo zmienia się je razem. Najważniejsze liczby są w `T.office`.

**Zostaje do oceny Szymona:** zbliżenie dłoni z sygnetem było najsłabszym obrazem w trzech rundach z czterech. Jest dużo lepsze niż na początku, ale to nadal prosta bryła. Jeśli na telefonie razi, trzeba pokazać mniej: sam mankiet, dwa palce i sygnet w półcieniu.
