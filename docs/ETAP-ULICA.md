# Etap v0.12: „Prolog: ulica i płot” (P5–P6). Plan

Źródło: `docs/ulica/ULICA-I-PLOT.md` i dwa obrazy obok niego. Ten opis ma pierwszeństwo przed starszym P5–P6. Oznaczenia: **[ustalone]** = Szymon, **[propozycja]** = budujemy tak, dopóki nie zmieni.

## Po co
Ostatnie normalne minuty. Gracz ma polubić ekipę i zapamiętać, kto jest kto. Potem świat cichnie i zza zakrętu wychodzi hotel.

## Układ (metry, te same współrzędne co mapa parteru: x na wschód, z na południe)

| Miejsce | Gdzie |
|---|---|
| Oś drogi | od (−28,5; −1) na południe, zakręt w lewo przy (−28,5; 59), na wschód do (31,5; 59) |
| Wejście do hotelu | na osi x = 31,5 jak na rzucie; drzwi z = 43 |
| Płot | prostokąt x 6…67, z −5,5…55; brama **A** (31,5; 55) |
| **B**, dziura w siatce | wschód, x = 67, z ≈ 27 (na wysokości okien jadalni) |
| **C**, brama dostaw | wschód, x = 67, z ≈ 38 (na wprost drzwi dostaw kuchni) |
| Spalona sala | x 21…42, z 0…19 (z tyłu, na lewo od frontu) |
| Okno z postacią | blok na wprost pierwszej prostej, pierwsze piętro |

Fasada jest symetryczna jak na szkicu (x 14…49), a na wschód od niej stoi niższe skrzydło jadalni i kuchni (x 49…59).

## Rytm marszu (metry drogi od startu; liczby w `T.street`)

| Droga | Co się dzieje | Uwaga gracza |
|---|---|---|
| 0 | 1. Śnieg | kto tu jest |
| 8 | 2. Zapalniczka, **wybór** | odpowiedź |
| 22 | 3. Szef | słucha |
| 33 | 4. Coś o sobie | słucha |
| 46–54 | **Okno**: nikt nie mówi, dźwięki o połowę ciszej | patrzy przed siebie |
| 56 | pies milknie; 5. Za zakrętem | słucha |
| 62–90 | poświata neonu → czarna sala → front; 6. Widać hotel | patrzy na hotel |
| 90 | 7. Zawracamy?, **wybór** | odpowiedź |
| 113 | Brama: cisza, potem latarki, **wybór A / B / C** | wybór |
| teren | kilkanaście metrów do uchylonych drzwi | wejście |

Rozmowy idą zawsze po kolei przez jedną kolejkę (`radio.speak`). Kto biegnie, usłyszy je później, ale żadna nie przepadnie, a przy bramie wybór płotu czeka na koniec rozmów.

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
