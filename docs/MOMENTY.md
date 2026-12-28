# Momenty i notatki (narzędzie do testowania)

Dla Szymona. Pozwala w kilka sekund wrócić do dowolnego miejsca gry i zapisać uwagę. Zwykły gracz tego nie widzi.

**Włączanie:** Ustawienia → „Tryb testera” (telefon to pamięta) albo adres z `?debug`.

| Co chcesz | Komputer | Telefon |
|---|---|---|
| Skoczyć do momentu | **M** | pauza → MOMENTY |
| Zapisać to miejsce | **Z** | pauza → MOMENTY → Zapisz to miejsce |
| Zapisać uwagę | **N** | pauza → NOTATKA |

- W pole wpisz `12`, `wróć 12`, `okno` albo samo `wróć` (ostatnie zapisane miejsce) i naciśnij Enter. Wielkość liter i brak polskich znaków nie przeszkadzają.
- „SKŁAD I WYBORY”: kto jedzie, którędy weszliście, co zostało powiedziane. Działa od następnego skoku.
- Zapis w środku sceny wraca na początek tego samego kroku.
- Po skoku gra toczy się na osobnej taśmie testowej. **Twoje kasety zostają nietknięte**; wracasz do nich przyciskiem „Wróć do kasety 1” albo „KONTYNUUJ” w menu.
- „NOTATKI” → „Kopiuj wszystkie”: czysty tekst do wklejenia na czacie. Notatki przetrwają zamknięcie karty i nową wersję gry.

**Numery są stałe.** Nowy moment między 12 a 13 dostaje numer 12a. Lista w kodzie: `src/content/moments.js`; tabelę niżej odświeża `node scripts/momenty.js`.

<!-- lista -->

## Biuro

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 1 | Papieros po ciemku | początek start zapalniczka |
| 2 | Szef wchodzi | słupki bomba rozmowa |
| 3 | Dzwoni żona | telefon kartka córka |
| 4 | Wybór ekipy | komputer teczki dzwonienie |

## Ulica

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 5 | Początek ulicy | śnieg zapalniczka latarnia |
| 5a | Plan | kamery akumulator krótkofalówki torba |
| 6 | Człowiek w oknie | blok firanka światło |
| 7 | Hotel z daleka | zakręt wracamy szyld |

## Płot

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 8 | Brama i wybór wejścia | litera neon świeczki |
| 9 | Przez płot | brama wspinaczka krew |
| 10 | Dziura w siatce | cięcie nożyce drut |
| 11 | Od tyłu, przez dostawy | kłódka wytrych Magda |

## Hol

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 12 | Drzwi się zatrzaskują | wejście przeciąg klamka |
| 13 | Torba na ladzie | magnetofon spray znak pentagram |
| 13a | Test krótkofalówek | radio melodia pusta kaseta |
| 14 | Kto idzie do piwnicy | podział zadania ekipa |

## Kamery

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 15 | Pokój ochrony | akumulator monitor komputer baza program |
| 16 | Drzwi na trójce | K3 huk trzask przeciąg |
| 17 | Czwórka pada | K4 awaria sprzęt kabel śnieży |

## Piwnica

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 18 | Kabel i mokre ślady | kamera K4 stopy |
| 19 | Szafa | pusta wieszaki |
| 20 | Papieros i pazury | zapalniczka chuchnięcie rysy ściana ogień |

## Gazeta i okno

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 21 | Melodia zza wrót | śpiew magnetofon rury |
| 22 | Gazeta pod wrotami | zdjęcie data nagłówek |
| 23 | Czyj to żart | kłótnia pierwszy stycznia |
| 24 | Zasłony i zabite okno | deski zasłony szok |
| 24a | Dłoń na drzwiach | krew klamka odcisk palec ręka |

## Kotłownia

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 25 | Coś się pali | żar piwnica ogień |
| 26 | Zimny piec | szron popiół drzwi |

## Sala balowa

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 27 | Droga do sali | wrota lalki wejście |
| 28 | Zaspawane wyjście | kurtyna scena drzwi |
| 29 | Balon | sznurek chłopiec pisk |

## Piętro i dzieci

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 30 | Kłótnia w bazie | policja drabina wina |
| 31 | Pokój 101 | plecaki rysunki dziecko |
| 32 | Krata w oknie | drabina przyspawana |
| 33 | Znaki na ścianach | mokra farba korytarz |
| 34 | Płacz | pokój 102 dziewczynka |
| 35 | Lalka w holu | nagranie K1 cofanie |

## Winda i strych

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 36 | Apartament 203 | klucze wypalony znak |
| 37 | Winda | zjazd druga osoba znika |
| 38 | Pusta winda | szalik żeton różaniec |
| 39 | Strych | dwójka belki kamera |

## Upadek

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 40 | Barierka | spada schody huk |
| 41 | Cztery nagrania | monitor cofanie twarz |
| 42 | Lalka przed kamerą | sam piwnica K4 |

## Bunkier

| Nr | Moment | Słowa, po których też go znajdziesz |
|---|---|---|
| 43 | Pukanie w szafę | tunel deski odpowiedź |
| 44 | Zdjęcie na stole | świeca otwarcie hotelu |
| 45 | Cios | wieszaki karteczki dwadzieścia koniec |
