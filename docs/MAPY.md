# Mapy pięter: jak je czytać i edytować

> **Uwaga (11.12.2026):** ten plik opisuje mapę i legendę **obecnego kodu (v0.4, poprzedni kierunek)**. W przebudowie (`PLAN-PRZEBUDOWY.md`, etap v0.7) powstanie nowy plan według `HOTEL.md` i nowa legenda (złoto, zasłony, sadza, klatka schodowa, winda, lalki). Znaki starych przeciwników, baterii i plakatu znikną.

Każde piętro to zwykły plik tekstowy w `src/levels/` (parter: `src/levels/ground.txt`). Możesz go otworzyć w dowolnym edytorze (nawet na GitHubie: plik → ikona ołówka), zmienić znaki i zapisać. Po wdrożeniu hotel zbuduje się według nowej mapy.

## Zasady
- **1 znak = 1 metr.** Góra pliku to północ. Gracz na starcie patrzy w górę mapy.
- Ściany mają 3 m wysokości, przejścia (`D`) 2,2 m.
- Wszystkie wiersze najlepiej trzymać tej samej długości. Brakujące znaki na końcu wiersza gra traktuje jak ścianę.
- Mapa kończy się na **pierwszej pustej linii**. Pod nią jest lista nazw pomieszczeń.
- Znak spoza legendy (literówka, spacja, tabulator) gra zamienia w ścianę i zgłasza błąd z numerem kolumny i wiersza (widać go w `npm run check`).
- Brzeg mapy powinien być ścianą (`#`, `O`, `Z`), żeby nie dało się wyjść w pustkę.
- Po zmianie mapy warto uruchomić `npm run check`: test sprawdzi, czy da się dojść do każdego ponumerowanego pomieszczenia.

## Legenda

### Podłogi (decydują też o wyglądzie ścian pomieszczenia)
| Znak | Podłoga | Ściany wokół |
|---|---|---|
| `,` | marmurowa szachownica | bordowa tapeta ze wzorem + boazeria (hol, wiatrołap) |
| `.` | parkiet | zielona tapeta w paski + boazeria (jadalnia, korytarze, pokoje) |
| `;` | ciemne deski | drewniana boazeria do sufitu (bar) |
| `_` | terakota | białe kafle do 2 m (kuchnia, toalety) |
| `-` | beton | lamperia olejna, wybielone ściany (zaplecze, magazyny) |
| `~` | wytarty czerwony dywan | jak przy parkiecie (korytarz służbowy, biuro) |

Podłoga decyduje też o dźwięku kroków: parkiet i deski stukają, marmur i kafle klikają, beton chrzęści, dywan tłumi.

### Ściany i drzwi
| Znak | Co to | Przejście |
|---|---|---|
| `#` | ściana | nie |
| `O` | okno (świeci księżycem; część jest zabita deskami, losowo) | nie |
| `D` | otwarte przejście z framugą | **tak** |
| `Z` | drzwi zamknięte (piwnica) | nie |
| `W` | drzwi wejściowe: na starcie otwarte (widać noc), zatrzaskują się w scenie pierwszego wejścia; jedne na mapę | nie |
| `B` | drzwi sali balowej (3 pola obok siebie: środek = drzwi z łańcuchem, boki = pilastry) | nie |
| `E` | winda (nieczynna) | nie |
| `=` | schody główne (wchodzą w górę mapy, zabite deskami od dołu) | nie |

### Meble i rekwizyty
| Znak | Co to | Przejście |
|---|---|---|
| `R` | lada recepcji (na środkowym polu dzwonek i księga gości) | nie |
| `T` | tablica z kluczami (wisi na sąsiedniej ścianie) | tak |
| `P` | plakat „Cyrk Nocy” (wisi na sąsiedniej ścianie) | tak |
| `g` | zegar stojący (zatrzymany na 23:58) | nie |
| `c` | kolumna | nie |
| `*` | żyrandol (zgaszony, pod sufitem) | tak |
| `s` | kanapa pod prześcieradłem (kilka `s` obok siebie = dłuższa kanapa) | nie |
| `f` | fotel pod prześcieradłem | nie |
| `t` | stół z obrusem i krzesłami (część krzeseł przewrócona) | nie |
| `b` | lada baru (z butelkami) | nie |
| `h` | stołek barowy | nie |
| `k` | blat kuchenny | nie |
| `p` | piec kuchenny z rurą do sufitu | nie |

Meble stojące przy ścianie same się do niej obracają plecami. Meble na środku pokoju (fotele, kanapy) dostają losowy obrót, jakby ktoś je przesunął.
Rzeczy wiszące (`P`, `T`) szukają ściany w kolejności: północ, wschód, południe, zachód.

### Sala balowa i klauny
| Znak | Co to | Przejście |
|---|---|---|
| `:` | podłoga sali balowej (parkiet w jodełkę; pomieszczenie ma 6 m wysokości i galerię wzdłuż bocznych ścian) | tak |
| `^` | scena (podest 0,8 m, z tyłu czerwona kurtyna) | nie |
| `G` | drzwi sali balowej: otwierają się, gdy podejdziesz | po otwarciu |
| `m` | krzesło widowni z manekinem-klaunem (dekoracja, patrzy na scenę) | nie |
| `n` | puste krzesło widowni (na jednym z nich później ktoś usiądzie) | nie |
| `Y` | klaun „Bez tabliczki” na krześle widowni | nie |
| `C` | miejsce startowe Bombla | tak |
| `M` | stojący manekin-klaun (dekoracja; w holu bierze udział w straszaku) | nie |

### Punkty specjalne
| Znak | Co to |
|---|---|
| `S` | start gracza (jeden na mapę) |
| `+` | bateria do kamery (leży na podłodze, ma zieloną diodę; podnosi się sama, gdy przejdziesz obok) |
| `0`–`9` | punkt pomieszczenia: teleport w trybie debug, strefa dla straszaków; nazwa z listy pod mapą. Strefa = wszystkie pola połączone z cyfrą bez przechodzenia przez drzwi. |

Podłoga pod meblami, `S`, cyframi i `D` przyjmuje styl najczęstszej podłogi dookoła.

## Lista pomieszczeń (pod mapą, po pustej linii)
```
1 Wiatrołap
2 Hol
```
Cyfra, spacja, nazwa. Nazwy pojawiają się jako przyciski teleportu w trybie debug.

## Parter (stan v0.1)
- **Wiatrołap** (start) → **Hol** z recepcją, kolumnami, żyrandolem, zegarem i zabitymi schodami.
- Z holu: **jadalnia** (zachód) → **kuchnia** → **zaplecze** z drzwiami do piwnicy → z powrotem do holu (pętla).
- Z jadalni: **bar** → **toalety** → hol (druga pętla).
- Za recepcją: drzwi do **korytarza służbowego** (długi, wąski, ciemny), z którego wchodzi się do biura, portierni i magazynu, a na końcu do **przechowalni bagażu** i z powrotem do holu.
- **Sala balowa** (północ holu, drzwi `G`): scena z kurtyną, 4 rzędy krzeseł, 23 „widzów”, galeria.
- Zamknięte: drzwi wejściowe, drzwi do piwnicy, winda, schody.
