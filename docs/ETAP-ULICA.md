# Etap v0.12: „Prolog: ulica i płot” (P5–P6). Plan

Źródło: `docs/ulica/ULICA-I-PLOT.md` i dwa obrazy obok niego. Ten opis ma pierwszeństwo przed starszym P5–P6. Oznaczenia: **[ustalone]** = Szymon, **[propozycja]** = budujemy tak, dopóki nie zmieni.

## Po co
Ostatnie normalne minuty. Gracz ma polubić ekipę i zapamiętać, kto jest kto. Potem świat cichnie i zza zakrętu wychodzi hotel.

## Układ (metry, te same współrzędne co mapa parteru: x na wschód, z na południe)

| Miejsce | Gdzie |
|---|---|
| Oś drogi | od (−28,5; 1) na południe, zakręt w lewo przy (−28,5; 61), na wschód do (31,5; 61) |
| Wejście do hotelu | na osi x = 31,5 jak na rzucie; drzwi z = 42 |
| Płot | prostokąt x 4…67, z −6…56; brama **A** (31,5; 56) |
| **B**, dziura w siatce | wschód, x = 67, z ≈ 27 (na wysokości okien jadalni) |
| **C**, brama dostaw | wschód, x = 67, z ≈ 38 (na wprost drzwi dostaw kuchni) |
| Spalona sala | x 21…42, z 0…19 (z tyłu, na lewo od frontu) |
| Okno z postacią | blok na wprost pierwszej prostej, pierwsze piętro |

Fasada jest symetryczna jak na szkicu (x 14…49), a na wschód od niej stoi niższe skrzydło jadalni i kuchni (x 49…59).

## Rytm marszu (metry drogi od startu; liczby w `T.street`)

| Droga | Co się dzieje | Uwaga gracza |
|---|---|---|
| 0 | 1. Śnieg | kto tu jest |
| 9 | 2. Zapalniczka, **wybór** | odpowiedź |
| 22 | 3. Szef | słucha |
| 34 | 4. Coś o sobie | słucha |
| 41–60 | **Okno**: od 41 m nikt nie zaczyna nowej rozmowy, od 48 m postać zasłania zasłonę; dźwięki o połowę ciszej | patrzy przed siebie |
| 59 | pies milknie; 5. Za zakrętem | słucha |
| 62–114 | jaśniejsze niebo → czarna spalona sala → czarna sylwetka hotelu → front dopiero przy bramie; od 85 m 6. Widać hotel (martwy szyld, żadne okno nie świeci) | patrzy na hotel |
| 93 | 7. Zawracamy?, **wybór** | odpowiedź |
| 100–114 | ekipa po kolei zwalnia i staje przy bramie, nikt nie biegnie | podchodzi |
| 114 | Brama: cisza, **raz zapala się litera T**, potem latarki, **wybór A / B / C** | wybór |
| teren | kilkanaście metrów do uchylonych drzwi | wejście |

Rozmowy idą zawsze po kolei przez jedną kolejkę (`radio.speak`). Kto biegnie, usłyszy ważne (2, 4, 6, 7) później, a drobne (1, 3, 5) może minąć. Przy bramie wybór płotu czeka na koniec rozmów.

## Pliki
- `street.js`: miejsce jak `office.js` (wejście buduje, wyjście zwalnia wszystko), ekipa w marszu, okno, płot.
- `streetmaker.js`: ulica (bryły, tekstury, światło policzone raz). `hotelfront.js`: hotel z zewnątrz i płot. `streetsound.js`: dźwięki.
- `figure.js`: sylwetki czterech osób, **te same na ulicy i w hotelu** (`crew.js`); tu wejdą kiedyś modele `.glb`.
- `player.js` umie chodzić po innej mapie (`travel`). `scenes.js`: wyzwalacz `road`, mówi pierwsza obecna osoba z listy.

## Części i commity
0. Dokumenty. 1. Miejsce. 2. Hotel i płot. 3. Ekipa, rozmowy, okno. 4. Wejście, zapis, panel debug. 5. Testy, zrzuty, przeglądy, wdrożenie.

## Budżet
Cel do 60 wywołań rysowania (nigdy ponad 100), tekstury do 512 px, bez świateł na latarniach i bez cieni.

## Ukończone, gdy
4 składy × 3 wejścia przechodzą w testach (marsz, bieg, stanie, schodzenie z drogi, zapis w rozmowie, stare kasety); wielokrotne wejście i wyjście nie zwiększa pamięci; zrzuty obejrzane i poprawione co najmniej dwa razy; dwa niezależne przeglądy; wdrożone.
