# Nagrania w grze

Skąd wycięty jest każdy dźwięk. Szymon może napisać np. „pazury: weź 5 s dalej”, a Claude zmienia czasy w `scripts/sfx.js` i tnie od nowa.
Głośność każdego nagrania: `T.audio.files` w `src/tuning.js`. Autorzy i licencje: `ASSETS.md`.

**Jak wybrane:** na podstawie wykresu głośności i spektrogramu, bez odsłuchu. Dlatego fragmenty wymagają przesłuchania przez Szymona.

| Nazwa w grze | Numer | Od–do (s) | Co tam jest | Gdzie w grze |
|---|---|---|---|---|
| `drzwi-huk` | 547945 | 1,88–3,30 | grzechot, po 0,3 s główne uderzenie, wybrzmienie | drzwi wejściowe za ekipą; drzwi 101 na K3 |
| `zamkniete-drzwi` | 829092 | 0,38–2,24 | dwa szarpnięcia (4 i 3 stuknięcia) | drzwi wejściowe, wrota sali |
| `klamka` | 710510 | 0,36–0,83 | klamka, potem zamek | wejście do hotelu |
| `drzwi-skrzyp` | 710510 | 1,76–2,64 | drugie skrzypienie, zwolnione do 1,6 s, żeby drzwi były cięższe | wejście do hotelu |
| `ekran-start` | 881761 | 0,00–1,20 | niski „bum” kineskopu, bez piszczenia | włączenie monitora |
| `zaklocenia` | 881761 | 0,02–0,42 | to samo, cztery razy pod rząd | śnieg na kamerach |
| `pazury` | 408212 | 12,92–15,90 | trzy pociągnięcia i drobne na końcu | piwnica, papieros |
| `chuchniecie` | 465250 | 2,30–3,60 | pierwszy oddech, bez cichego początku | piwnica, zdmuchnięcie |
| `mokre-kroki` | 122651 | – | **brak pliku w Pobranych**, gra dźwięk z kodu | piwnica, kabel |
| `cisza-hotelu` | 568023 | 36,0–72,0 | spokojna część bez dwóch głośnych fal, pętla 30 s | tło w hotelu |
| `wiatr` | 490526 | 36,0–70,0 | równy szum, pętla 30 s | tło na ulicy |
| `zaslony` | 23534 | 7,76–8,26 | jedno mocne szarpnięcie | zasłony przed deskami |
| (nieużywany) | 786915 | cały | drapanie w drzwi, oryginał w `dzwieki-na-pozniej/` | później: drzwi na piętrze |

**Jak ciąć od nowa** (Claude): `npm i ffmpeg-static` w dowolnym folderze poza projektem, potem
`FFMPEG=…/ffmpeg SRC=folder-z-oryginałami node scripts/sfx.js pazury`.
