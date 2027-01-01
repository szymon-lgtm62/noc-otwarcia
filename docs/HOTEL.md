# Hotel X: plan budynku (wariant C)

Źródło: `docs/SCENARIUSZ-ROBOCZY.md` (ma pierwszeństwo) i `docs/hotel-projekt-C/PLAN-HOTELU-C.md` (pełny plan z uzasadnieniem). Oznaczenia: **[ustalone]** · **[propozycja]** · **[otwarte]**.

- **[ustalone] Wielkie wrota sali balowej są na wprost wejścia do hotelu.**
- **[ustalone] (22.12.2026, `DO-DECYZJI.md` nr 32–35):** bunkier dokładnie pod salą balową; kamera K2 trafia w scenie 23 na strych; pokoje dzieci 101–103 i 104, apartamenty 201 i 203 bez 202; piętro 2 fioletowe.
- Reszta układu to **[propozycja]**: tak budujemy, dopóki Szymon i Daria nie zdecydują inaczej. Układ pokoi jest wciąż do edycji [ustalone].
- Zmiany: najpierw tu i na mapach w `hotel-projekt-C/mapy/`, potem w kodzie. Jak to trafi do gry: `ETAP-HOTEL.md`.

## Rzuty i widoki

| Plik | Co pokazuje |
|---|---|
| [`plany/1-parter.png`](hotel-projekt-C/plany/1-parter.png) | parter: hol, wrota, sala balowa, baza, droga w scenie 12, kamery K1 i K2 |
| [`plany/2-pietro-1.png`](hotel-projekt-C/plany/2-pietro-1.png) | piętro 1: pokoje dzieci, galeria, balkon nad salą, kamera K3 |
| [`plany/3-pietro-2-i-strych.png`](hotel-projekt-C/plany/3-pietro-2-i-strych.png) | piętro 2 z apartamentami, strych, kamera K2 od sceny 23 |
| [`plany/4-piwnica.png`](hotel-projekt-C/plany/4-piwnica.png) | piwnica, tunel, bunkier pod salą, kamera K4, ślad krwi |
| [`plany/5-przekroj.png`](hotel-projekt-C/plany/5-przekroj.png) | przekrój wzdłuż osi: scena, wrota, schody, wejście |
| [`widoki/01`](hotel-projekt-C/widoki/01-hol-wrota-zamkniete.jpg), [`02`](hotel-projekt-C/widoki/02-hol-z-galerii.jpg) | hol z wejścia i z galerii |
| [`widoki/03`](hotel-projekt-C/widoki/03-wrota-otwarte.jpg), [`04`](hotel-projekt-C/widoki/04-sala-z-progu.jpg), [`05`](hotel-projekt-C/widoki/05-sala-zza-chlopca.jpg) | otwarte wrota, sala z progu, sala zza chłopca (scena 16) |
| [`widoki/06`](hotel-projekt-C/widoki/06-baza-monitor.jpg), [`07`](hotel-projekt-C/widoki/07-obraz-4-kamer.jpg) | baza i obraz 4 kamer |
| [`widoki/08`](hotel-projekt-C/widoki/08-pietro-1-korytarz.jpg), [`09`](hotel-projekt-C/widoki/09-klatka-z-gory.jpg), [`10`](hotel-projekt-C/widoki/10-piwnica-kamera-k4.jpg) | korytarz dzieci, klatka z góry, piwnica z K4 |

![Parter](hotel-projekt-C/plany/1-parter.png)
![Piętro 1](hotel-projekt-C/plany/2-pietro-1.png)
![Piętro 2 i strych](hotel-projekt-C/plany/3-pietro-2-i-strych.png)
![Piwnica](hotel-projekt-C/plany/4-piwnica.png)
![Przekrój](hotel-projekt-C/plany/5-przekroj.png)

Obrazy są **jaśniejsze niż gra**, żeby było widać układ; w grze zostaje ciemność, mgła i niska rozdzielczość. Lalki na obrazach pokazują miejsca i pozy, nie gotowy wygląd.

> **Nieaktualne:** rzuty w `docs/hotel-projekt/` (z 11.12.2026: foyer, pięć pokoi dzieci, bunkier pod ogrodem) i skrypt `rysuj.mjs`. Zostają tylko jako historia. Nie buduj według nich.

## 1. Zasada układu

**Jedna oś:** wejście → hol → wrota → chłopiec z balonem na scenie. Gracz zapamiętuje trzy kierunki:
- **na wprost:** sala balowa,
- **w lewo:** klatka służbowa (piwnica, strych) i pokoje dzieci,
- **w prawo:** recepcja, baza, jadalnia, a na górze apartamenty.

Zasady, które obowiązują nadal:
- Hol z windą i schodami głównymi to centrum [ustalone]. Jest otwarty przez 3 kondygnacje, z galerii widać go z każdego piętra.
- **Pionowa klatka: strych → piętro 1 → parter → piwnica** [ustalone]. Piętro 2 leży tylko nad holem i prawą stroną, strych tylko nad lewym skrzydłem, dlatego klatka omija piętro 2.
- Baza jest za recepcją [ustalone wstępnie]. Piwnica otwarta od początku [ustalone].
- Kolory: parter bordo i złoto, piętro 1 butelkowa zieleń, piętro 2 fiolet i ciemne drewno, sala balowa sadza [ustalone].

**Teren [ustalone, `ulica/plan-ulicy.png`]:** ulica i brama na łańcuchu od południa, na osi wejścia (**A**), dziura w siatce po stronie **wschodniej**, na wysokości okien jadalni (**B**, żeby było ją widać w scenie 12), brama dostaw po stronie wschodniej, przy drzwiach dostaw kuchni (**C**). Z zewnątrz: `ulica/hotel-front.png`. Fasada z wieżyczkami jest symetryczna wokół osi wejścia (x 14–49), a jadalnia i kuchnia to niższe skrzydło na wschód od niej [propozycja]. Od B i C idzie się do drzwi wzdłuż wschodniego boku: stoją tam kontener, skrzynki i deski [ustalone, v0.20.4]. Spalona sala wystaje z tyłu, na lewo od frontu.

## 2. Pomieszczenia

Wysokości podłóg: piwnica −3,5 m; parter 0; piętro 1 +3,5; piętro 2 i strych +7; dach holu +10,5; dach sali balowej +7.

### Parter (czerwień i złoto)
| Pomieszczenie | Co tam jest | Sceny |
|---|---|---|
| **Wiatrołap** i drzwi główne | drzwi zatrzaskują się po kilku krokach i są zamknięte do końca gry [ustalone, `AKT-1.md`] | 1, 2 |
| **Hol** (19 × 17 m, 3 kondygnacje) | czerwony chodnik na osi, żyrandol, dwa biegi schodów po bokach wrót: **lewy na piętro 1 do pokoi dzieci, prawy na piętro 1 i dalej na piętro 2**. Foyer nie ma: sceny 7–9 są tu, przed wrotami | 1, 7–9, 11, 20 |
| Okno obok wejścia | na lewo od wiatrołapu; na wejściu całe (widać śnieg, płot, blade światło nocy), w scenie 11 zabite osmalonymi deskami | 1, 11 |
| Recepcja | lada z mosiężnym dzwonkiem po prawej, za nią drzwi do bazy; na ladzie torba i spray; **magnetofon zostaje na ladzie na całą noc** [propozycja] | 2 |
| Zachodnia ściana holu | miejsce na znak sprayem, w polu kamery K1 | 2, 4 |
| **Baza** | setup, monitor 4 kamer; **dwa wejścia: z recepcji i z kuchni** | 3–5, 13, 17, 20, 27 |
| **Sala balowa** (19 × 18 m, 7 m wysokości) | patrz niżej; wrota szerokie na 5 m | 14–16 |
| Jadalnia z barem | jedno pomieszczenie, okna z kratami | 12 |
| Kuchnia | połączona z zapleczem, drzwi dostaw na łańcuchu | 12 |
| Szatnia | kurtki dzieci na wieszakach, tuż obok wrót [ustalone] | (klimat) |
| Winda | naprzeciw szatni, drzwi na każdym piętrze | 22 |
| Klatka służbowa | na lewo od holu: **lewy bieg w górę, prawy w dół**, szyb w środku | 6, 23–26 |

### Sala balowa [ustalone: wyposażenie]
- parkiet z lalkami w pozach tańca; **środek pusty**, lalki po bokach [propozycja];
- długi stół po lewej, przy nim lalki i jedno puste krzesło;
- scena (1 m) z **małymi schodkami po prawej**, kurtyna ze szparą na środku, za nią **drzwi ewakuacyjne** z zieloną poświatą;
- **chłopiec-lalka z balonem** na osi, 14 m od wrót;
- **balkon** wzdłuż lewej ściany, na wysokości piętra 1.
- Lalek ma być 20 (`DO-DECYZJI.md` nr 23). Na rzucie i w modelu jest ich 19 (9 tańczy, 9 siedzi, chłopiec): dwudziestą, tę z miejsca dziecka patrzącego w obiektyw (scena 14), ustawi etap lalek.

Stany wrót scena po scenie: `SCENY.md`, rozdział „Wrota sali balowej”.

### Piętro 1 (butelkowa zieleń)
| Pomieszczenie | Co tam jest | Sceny |
|---|---|---|
| Pokoje dzieci **101, 102, 103** [ustalone] | po 6–7 łóżek (razem 20 dzieci = 20 lalek), plecaki i puste worki po kostiumach [ustalone] | 5, 18, 19 |
| **104** | pokój wychowawczyni | 18 |
| Korytarz | na zachodnim końcu okno z drabiną pożarową, zawsze zamknięte | 5, 17, 18 |
| Klatka | szyb na tym poziomie przykryty deskami | 24–26 |
| Galeria | wokół holu | |
| **Balkon nad salą** | wejście z podestu zachodnich schodów, **zamknięte do sceny 14** (inaczej zdradziłby lalki) | po 14 |
| Prawa strona | dwoje drzwi zaklejonych taśmą: zapas na przyszłe wątki | |

### Piętro 2 (fiolet i ciemne drewno)
Galeria i apartamenty **201** i **203** (salon i sypialnia; znaki okultystów w sypialni, scena 21). Pokoju 202 nie ma [ustalone]. Wejście prawymi schodami albo windą.

### Strych (nad lewym skrzydłem)
Jedno duże pomieszczenie: deski, skrzynie, meble pod prześcieradłami. Szczyt klatki z barierką to miejsce upadku (sceny 23, 24). Wejście tylko klatką.

### Piwnica (otwarta od początku)
- Klatka → **magazyn** (składzik: krzesła z sali balowej, składane łóżka, walizki, kartony z ozdobami karnawałowymi, zwinięte dywany, regały, **szafa pod północną ścianą**) → **kotłownia**. Pralni nie ma. Środek magazynu jest wolny: od wyjścia widać i szafę, i róg z kamerą K4.
- Nad dolnym biegiem klatki wisi goła **żarówka**. Gaśnie na zawsze, gdy gracz pierwszy raz ją minie [ustalone, `AKT-1.md` rozdz. 6].
- Na wschodniej ścianie, obok wyjścia, po scenie z papierosem zostają **cztery długie rysy** [propozycja].
- **Kotłownia:** przy pierwszym zejściu stalowe drzwi stoją otworem, w środku ciemno i zwykły zimny piec. Zamykają się bez dźwięku, gdy gracz po papierosie wyjdzie z piwnicy (od v0.20.14.1). W scenie 11 bije spod nich pomarańczowe światło, które znika w chwili otwarcia. W środku szron na drzwiczkach zimnego pieca, a w popiele nadpalona papierowa korona z balu [ustalone, `AKT-1.md` rozdz. 9].
- Szafę da się otworzyć już w scenie 6 i jest **pusta** (zwykły tył) [ustalone, `AKT-1.md` rozdz. 6]. Tunel jest ukryty za tyłem i nic go nie zdradza do sceny 29; za nią **tunel** (ok. 28 m, od 24.12.2026 szeroki na metr [propozycja]) i **bunkier z lat 80. dokładnie pod salą balową** [ustalone].
- Klimat: `SWIAT.md` rozdz. 8.

## 3. Kamery (4 sztuki) [ustalone: liczba, role i przeniesienie K2 na strych; dokładne pozycje: propozycja]

Współrzędne = kolumna / wiersz mapy, wysokość nad podłogą danego piętra. Widoczność sprawdzona na mapach promieniami (22.12.2026).

| Kamera | Gdzie | Kierunek | Widzi | Nie widzi | Rozstawia | Ważne sceny |
|---|---|---|---|---|---|---|
| **K1 hol** | galeria wschodnia piętra 1: 37,8 / 32,4, tuż nad podłogą galerii (3,95 m); od v0.13 cz. 2 niżej i w węższym kadrze, żeby na zachodniej ścianie było widać gwiazdę | zachód, w dół | środek holu, zachodnie schody, wejście na klatkę i zejście do piwnicy | drzwi głównych, windy | {BAZA} | 10, 20, 27 |
| **K2 wrota** | parter, przy prawych schodach: 34,3 / 29,3; 1,9 m | północny zachód | całe wrota | | {PIWNICA} | 7, 13 |
| **K2 od sceny 23** | strych: 2 / 36; 1,9 m | wschód | szczyt klatki i barierkę | | {PIĘTRO} | 24, 27 (popchnięcie) |
| **K3 korytarz** | piętro 1, zachodni koniec: 1,3 / 33; 2,25 m | wschód | drzwi pokoi i podest klatki | **desek na szybie i biegów schodów** | {PIĘTRO} | 4, 5, 27 |
| **K4 piwnica** | róg składziku: 1,4 / 34,4; 2,5 m | północny wschód | wyjście z klatki i szafę | | {PIWNICA} | 6, 27, 28 |

- **Wniosek dla scen 25 i 27:** ranny musi leżeć na podeście klatki, na wprost korytarza (wiersze 32–33), inaczej K3 go nie pokaże.
- Obraz: K1 w kolorze, K2, K3 i K4 w zielonej noktowizji **[ustalone]** (`DO-DECYZJI.md` nr 5C). K2 na strychu też w noktowizji.
- Kadry z tych miejsc sprawdzone w grze 22.12.2026 (`node scripts/views.js 50 51 52 53 54`) i zgodne z `widoki/07`. Jak to działa: `ETAP-MONITOR.md`.

## 4. Odległości

Ze znaczników na mapach, przy chodzie 1,2 m/s: wejście → baza ok. 25 s, baza → K4 w piwnicy ok. 50 s, pętla sceny 12 ok. 45 s, baza → pokoje dzieci ok. 55 s, baza → apartament 203 ok. 55 s, 203 → strych ok. 70 s, szafa → bunkier ok. 30 s. Cała trasa scen 1–29 to ok. 12 minut marszu (tabela w planie, rozdz. 6).

## 5. Mapy

`hotel-projekt-C/mapy/*.txt`: 5 pięter po 59 × 43 znaki, 1 znak = 1 m, te same współrzędne na każdym piętrze. Znaczenie znaków: plan, rozdz. 6. W grze są od v0.8 cz. 2 jako `src/levels/*.txt`, z dopisanym startem, nazwami pomieszczeń i kilkoma meblami; pięć liter jest innych (`MAPY.md`). Układ pilnuje test.
