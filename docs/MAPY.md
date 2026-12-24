# Mapy pięter: jak je czytać i edytować

Hotel to **5 plików tekstowych** w `src/levels/`, od dołu: `cellar.txt` (piwnica), `ground.txt` (parter), `floor1.txt` (piętro 1), `floor2.txt` (piętro 2, nad wschodem), `attic.txt` (strych, nad zachodem). Układ pochodzi z projektu, wariant C (`hotel-projekt-C/PLAN-HOTELU-C.md`, opis: `HOTEL.md`). Możesz otworzyć je w dowolnym edytorze (nawet na GitHubie: plik → ikona ołówka), zmienić znaki i zapisać. Po wdrożeniu hotel zbuduje się według nowej mapy.

## Zasady
- **1 znak = 1 metr.** Góra pliku to północ. Gracz na starcie patrzy w górę mapy, prosto na wrota sali.
- **Ten sam wiersz i kolumna = to samo miejsce na każdym piętrze.** Wszystkie mapy mają 59 × 43 znaki.
- Piętro ma 3,5 m wysokości. Podłogi: piwnica −3,5 m, parter 0, piętro 1 +3,5 m, piętro 2 i strych +7 m.
- Sufit jest tam, gdzie piętro wyżej ma podłogę albo ścianę. Pod pustką (`o`) sufitu nie ma, dlatego hol ma 3 kondygnacje, a sala balowa 2.
- Mapa kończy się na **pierwszej pustej linii**. Pod nią jest lista nazw pomieszczeń.
- Znak spoza legendy (literówka, spacja, tabulator) staje się ścianą, a gra zgłasza błąd z numerem kolumny i wiersza.
- Po zmianie uruchom `node scripts/check-map.js` (ok. 10 sekund, bez przeglądarki) albo `npm run check`. Test pilnuje, że układ jest taki jak w projekcie C, więc po **celowej** zmianie ściany zmień ten sam znak w `docs/hotel-projekt-C/mapy/`.

## Podłogi (decydują też o ścianach wokół i o dźwięku kroków)
| Znak | Gdzie | Uwagi |
|---|---|---|
| `,` | hol, wiatrołap | marmurowa szachownica, bordowe ściany ze złotem (w holu aż po dach) |
| `.` | piętro 1, piętro 2, szatnia, balkon | dywan w złote romby; kolor zależy od piętra: szatnia bordo, piętro 1 zieleń, piętro 2 fiolet. Balkon jest osmalony jak sala |
| `:` | sala balowa | parkiet i ściany w sadzy |
| `;` | jadalnia z barem | ciemne deski, brązowa tapeta |
| `_` | kuchnia | terakota, kafle do 2 m |
| `~` | baza za recepcją | brązowy dywan w romby, żółtawa tapeta |
| `-` | klatka służbowa, piwnica | beton; w piwnicy ściany z wilgocią i grzybem |
| `d` | strych | deski |
| `u` | tunel (szeroki na 1 pole, wysoki na 2,1 m) | surowy beton |
| `U` | bunkier | surowy beton |

## Schody i wysokości
| Znak | Co to |
|---|---|
| `A` | schody główne: całe piętro na 7 polach, wznoszą się w górę mapy |
| `/` | klatka: pół piętra, w górę mapy |
| `%` | klatka: półpiętro (+1,75 m) |
| `\` | klatka: drugie pół piętra, w dół mapy |
| `v` | klatka na strychu: zejście (bieg należy do mapy piętra 1) |
| `^` | scena, 1 m wyżej |
| `z` | schodki na scenę, 0,5 m wyżej |

**Reguła chodzenia** (gracz i ekipa): z pola na pole przechodzi się, gdy wysokość różni się najwyżej o 0,6 m. Na bieg schodów wchodzi się tylko z jego końców. Wszędzie indziej przy krawędzi stoi barierka, więc nie da się spaść. Barierki rysują się same.

## Pustki
| Znak | Co to |
|---|---|
| `o` | pustka: widać piętro niżej, przy brzegu barierka |
| `q` | szyb klatki przykryty deskami (piętro 1), nie da się wejść |

## Ściany, okna, zamknięte drzwi
| Znak | Co to |
|---|---|
| `#` | ściana |
| `O` | okno (świeci księżycem) |
| `K` | okno z kratą, zabite |
| `F` | okno z drabiną na końcu korytarza piętra 1 |
| `E` | wyjście ewakuacyjne za sceną |
| `X` | drzwi dostaw w kuchni |
| `Z` | zamknięte skrzydło (piętro 1) |
| `L` | drzwi windy; `w` = kabina (na razie zamknięta) |

## Drzwi
| Znak | Co to | Flaga | Kiedy się otwierają |
|---|---|---|---|
| `D` | otwarte przejście z framugą | | zawsze otwarte |
| `G` | wielkie wrota sali balowej (5 pól, jedne drzwi) | `gates` | scena 13, gdy gracz wraca do bazy z piwnicy i na nie nie patrzy |
| `B` | drzwi balkonu nad salą | `balcony` | gdy gracz wejdzie do sali balowej |
| `N` | szafa w piwnicy, za jej tyłem ukryty tunel i bunkier | `wardrobe` | `0.6` = szarpnięta i **pusta**, przejścia nie ma (scena `wardrobe_open`); `true` = prawa połowa tyłu pchnięta, przejście przez pole (8, 23) (scena `push_back`) |
| `D` w (7, 35) piwnicy | drzwi kotłowni [propozycja] | `boiler` | na początku otwarte; zamykają się poza wzrokiem, zanim K4 zaśnieży; gracz otwiera je w scenie 12 |
| `W` | drzwi główne | `front` | zatrzaskują się po kilku krokach i zostają zamknięte do końca gry |

**Wygląd wrót** zmienia flaga `gates_look`, zawsze wtedy, gdy gracz na nie nie patrzy:
| Wartość | Co widać | Kiedy (`SCENY.md`) |
|---|---|---|
| `sealed` | zamknięte, taśma na krzyż (tak jest na początku) | sceny 1–5 |
| `torn` | jeden pas taśmy wisi urwany | po scenie 6 |
| `knob` | co kilka sekund klamka rusza się od środka | scena 7 |
| `paper` | przed wrotami leży gazeta | sceny 8–12 |
| `shut` | zamknięte, bez gazety | nieużywany od v0.13 cz. 3 |
| `doll` | (razem z `gates: true`) lalka stoi w holu, w sali jest o jedną mniej | po scenie 20 |

Otwarte wrota (`gates: true`) mają zerwaną taśmę i ślady małych dłoni od środka przy każdej wartości. Przykład kroku: `{ set: { gates_look: 'torn' } }`. W panelu debug: przycisk „Wygląd wrót”.

W scenie drzwi otwiera krok `{ set: { gates: true } }`, a zamyka `{ set: { gates: false } }`.

## Meble i lalki (nie da się przez nie przejść)
| Znak | Co to |
|---|---|
| `R` | lada recepcji (na środku dzwonek i księga gości) |
| `g` | zegar stojący (zatrzymany na 23:58) |
| `b` / `h` | lada baru / stołek barowy |
| `t` | stół z obrusem i krzesłami |
| `l` | długi stół w sali balowej |
| `m` | krzesło z lalką, twarzą do stołu |
| `n` / `Y` | puste krzesło / krzesło z lalką |
| `C` / `M` | stojąca lalka: przodem do dołu / do góry mapy |
| `c` | kolumna |
| `s` / `f` | kanapa / fotel pod prześcieradłem |
| `k` / `p` | blat / piec kuchenny |
| `e` | łóżko dziecka: dwie litery obok siebie = jedno łóżko, z plecakiem i pustym workiem po kostiumie (20 sztuk, tyle co lalek) |
| `a` | łóżko dorosłego (pokój wychowawczyni 104, apartamenty): też dwie litery |
| `y` | szafa |
| `x` | stół albo biurko; kilka liter w rzędzie = jeden długi blat |
| `r` | skrzynie |
| `I` | regał z gratami; kilka liter w rzędzie = jeden długi regał |
| `J` | łóżka składane, postawione na sztorc; dwie litery obok siebie = jedna para |
| `Q` | stare walizki, jedna na drugiej |
| `V` | zwinięte dywany oparte o ścianę |
| `=` | kartony z ozdobami karnawałowymi |
| `j` | krzesła ułożone jedno na drugim |
| `H` | wieszak z kurtkami dzieci (szatnia) |
| `i` | kocioł: prostokąt z liter = jeden kocioł |

## Znaczniki (podłoga pod nimi jest taka jak wokół)
| Znak | Co to |
|---|---|
| `S` | start gracza (tylko parter) |
| `*` | żyrandol pod sufitem |
| `T` / `P` | tablica z kluczami / portret na sąsiedniej ścianie |
| `0`–`9` | punkt pomieszczenia: nazwa z listy pod mapą, przycisk w panelu debug, strefa dla scen (`enter: 'Baza'`). Strefa = wszystkie pola połączone z cyfrą bez przechodzenia przez drzwi, na tym samym piętrze. |

## Lista pomieszczeń (pod mapą, po pustej linii)
```
1 Wiatrołap
2 Hol
```
Cyfra, spacja, nazwa. Najwyżej 10 na piętro. Nazwy nie mogą się powtarzać między piętrami, bo po nazwie szukają ich sceny.

## Inne litery niż w projekcie
W `hotel-projekt-C/mapy/` pięć znaków ma inne litery, bo w grze były już zajęte: `t` → `u` (tunel), `b` → `U` (bunkier), `s` → `z` (schodki na scenę), `p` → `q` (szyb pod deskami), `S` → `N` (szafa).
