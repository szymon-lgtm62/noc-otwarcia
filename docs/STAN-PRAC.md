# Stan prac: ustalenia ze skończonych zadań

Pełne opisy: `STATUS.md`, `DECYZJE.md`, `CHANGELOG.md`.

## v0.20.2 „Biuro nocą” (scalone, wdrożone)
- Noc za oknem od pierwszej sekundy, to samo miasto co na ulicy. Biuro ok. 18:10–18:50, ulica 20:45.
- Drugi papieros zapala się bez ikonki, papieros jest wtedy w ustach. Zgięty pet zostaje w popielniczce.
- Słuchawkę trzyma lewa dłoń, tarczą kręci prawa. Paweł ma własną twarz tylko na zdjęciu w teczce.
- Słabiej wyszło: gruby papieros widziany z góry, rękaw zasłania telefon przy odkładaniu, na ekranach węższych niż 640 px pola monitora mają ok. 39 px zamiast 44.

## v0.20.3 „Droga do hotelu” (scalone, wdrożone, testy przeszły)
- Zapalniczka idzie z ręki do ręki i wraca. Prosi Zbyszek, a gdy go nie ma, Magda.
- Hotel z daleka to czarna bryła, szyld jest martwy. Litera T zapala się raz na kasetę, tylko gdy gracz na nią spojrzy.
- Przy bramie nikt nie biegnie, ekipa staje 3,5–5 m od gracza. Gdy gracz zawraca dalej niż 5 m, idzie za nim.
- Słabiej wyszło: podanie trwa 7–8 s zamiast 5–6 s, różowy tynk z bliska nadal wygląda trochę bajkowo.
- Czeka na test Szymona na telefonie (kroki w `STATUS.md`).

## v0.20.4 „Trzy wejścia” (scalone, wdrożone, testy przeszły)
- Czeka na test Szymona na telefonie (kroki w `STATUS.md`).
- Słabiej wyszło: z daleka słabo widać pojedyncze przecięte druty; przy bramie czeka się na ostatnią osobę ok. 3 s.

## Praca z testami
- `npm run check` i soak po kolei, nigdy naraz. Pełny check przerwał kiedyś brak pamięci: puszczać w częściach, np. `AT_ONCE=3 node scripts/check.js "nazwa"`.
- iPhone z iOS 15.0–15.3: w kodzie gry nie używać `.at(-1)` ani `findLast`.
