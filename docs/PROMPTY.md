# Prompty do Claude Code (kopiuj i wklejaj)

Każdy etap zaczynaj w **nowej sesji** w Claude Code. Claude sam przeczyta `CLAUDE.md` i pracuje w trybie autonomicznym (gałąź, testy, przegląd, scalenie, wdrożenie). Kolejność etapów i kryteria ukończenia: `docs/PLAN-PRZEBUDOWY.md` rozdz. 4 i `docs/ROADMAP.md`. Prompty do etapów v0.1–v0.4 są w historii gita.

---

## Szablon etapu

```
Realizujemy etap [v0.X NAZWA] z docs/PLAN-PRZEBUDOWY.md rozdz. 4 (tryb autonomiczny z CLAUDE.md).
Przeczytaj CLAUDE.md, docs/SCENARIUSZ-ROBOCZY.md, docs/STATUS.md, docs/PLAYTEST.md, docs/PLAN-PRZEBUDOWY.md i dokumenty potrzebne do etapu (SCENY, HOTEL, POSTACIE, GDD).
Napisz plan w 2–3 punktach i wykonaj go. Sprawy [otwarte] rozstrzygaj rekomendacją z docs/DO-DECYZJI.md i zapisuj w docs/DECYZJE.md.
Kryteria ukończenia etapu muszą być spełnione i sprawdzone w npm run check.
```

## Decyzje Szymona i Darii

```
Nie pisz kodu. Decyzje do docs/DO-DECYZJI.md: [np. 1: B, 2: A, 5: C, reszta jak rekomendujesz].
Przenieś je do docs/SCENARIUSZ-ROBOCZY.md jako [ustalone], usuń z DO-DECYZJI.md i popraw dokumenty, których dotyczą (SCENY, FABULA, POSTACIE, HOTEL, GDD). Commit na main.
```

## Nowe notatki do scenariusza

```
Nie pisz kodu. Nowe ustalenia (np. z notatki głosowej): [tekst].
Wpisz je do docs/SCENARIUSZ-ROBOCZY.md z oznaczeniami [ustalone]/[propozycja]/[otwarte], potem uspójnij resztę dokumentów. Commit na main.
```

## Poprawki po testach

```
Przeczytaj najnowszy wpis w docs/PLAYTEST.md i popraw zgłoszone problemy w kolejności ważności.
Najpierw wypisz, jak rozumiesz każdy problem i co planujesz. Jeśli czegoś nie da się zrobić w budżecie wydajności, zaproponuj alternatywę.
```

## Gdy coś się zepsuło

```
Na telefonie [opis: co robiłem, co się stało, jaki telefon i przeglądarka]. Znajdź przyczynę, zanim zaczniesz poprawiać.
Odtwórz błąd w emulacji, jeśli się da, popraw przyczynę, a nie objaw, i dodaj krótki test w skrypcie check, jeśli to możliwe.
```

## Burza mózgów (bez kodu)

```
Nie pisz kodu. Mam pomysł: [pomysł]. Oceń go względem filarów z GDD rozdz. 2, STRACH.md i budżetu wydajności,
zaproponuj najprostszą wersję i napisz, w którym etapie roadmapy by pasował. Po mojej akceptacji dopisz go do SCENARIUSZ-ROBOCZY i SCENY.
```
