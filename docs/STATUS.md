# Status projektu (przekazanie między sesjami)

Ostatnia aktualizacja: 10.12.2026, po v0.3.

## Gdzie jesteśmy
- **Wersja:** v0.3 „Klauny”. Gra: https://szymon-lgtm62.github.io/noc-otwarcia/
- **Następny etap:** v0.4 „Reportaż”.

## Co działa
- Wszystko z v0.1–v0.2 (menu magnetowidu, chodzenie, kamera z REC/NV/baterią, dźwięk, scena wejścia).
- Sala balowa na północ od holu: scena z kurtyną, galeria, 23 „widzów”. Drzwi otwierają się, gdy podejdziesz.
- Klauny: Bombel (zaplecze przy kuchni, obok drzwi do piwnicy), „Bez tabliczki” (siedzi w widowni), manekin w holu.
- Zasada: patrzysz albo nagrywasz = klaun stoi. Odwrócisz się = zmienia pozę, obraca głowę, a łowca przeskakuje bliżej.
- Bombel zaczyna polować po twoim pierwszym wyjściu z sali balowej. Gdy dopadnie cię od tyłu: „KONIEC TAŚMY” → „Przewiń taśmę”.
- Straszaki: dzwonek recepcji, odwrócony manekin w holu, liczenie widowni kamerą (23, potem 24).

## Jak przetestować na telefonie (w słuchawkach)
1. Wejdź do holu, idź do drzwi sali balowej (północ). Wejdź, podnieś kamerę i nagrywaj widownię przez 3 s: napis „…dwadzieścia trzy.”
2. Wyjdź z sali. Od teraz Bombel poluje. Idź w stronę zaplecza (drzwi obok windy): obraz zaczyna się sypać, latarka mruga.
3. Patrz na Bombla: stoi. Odwróć się na kilka sekund i spójrz znowu: jest bliżej.
4. Daj mu podejść od tyłu: „KONIEC TAŚMY”, potem „Przewiń taśmę”.
5. Po ok. pół minucie poza salą wróć i policz widownię jeszcze raz.

## Co możesz stroić w `src/tuning.js`
- `clowns.jumpEvery`: co ile sekund łowca przeskakuje (mniej = groźniej). `clowns.jumpTiles`: ile pól na skok.
- `clowns.unseenBeforeMove`: ile sekund musi być niewidziany, zanim ruszy.
- `clowns.attackDistance`: z jakiej odległości atakuje (1,3 m = sąsiednie pole).
- `clowns.senseDistance`: od jakiej odległości sypie się obraz i mruga latarka.
- `clowns.poseEvery`: jak często zmienia pozę, gdy nie patrzysz.
- `clowns.act2`: `true` = zasady Aktu II (wystarcza tylko nagrywająca kamera).
- `scares.cooldown`: spokój między straszakami (s). `scares.bellTurns`, `scares.awayFor`, `scares.countSeconds`.
- Wcześniejsze: jasność (`ambient`, `flashlight`, `fog`), bateria (`camera.batterySeconds`), scena wejścia (`entrance`).

## Znane problemy
- Wszystko sprawdzone w emulacji; prawdziwy test robisz na telefonie.
- Kolizje „kafelkowe” (kolumna blokuje cały metr kwadratowy).
- Manekiny dekoracyjne powtarzają 6 imion na tabliczkach (patrz DECYZJE.md).

## Do decyzji Szymona
- **Czy klauny są straszne?** To najważniejsze pytanie po teście. Napisz, co działa, a co nie (wygląd, pozy, tempo).
- **Agresja Bombla:** domyślnie skok co 2,5–4,5 s. Za łatwo albo za trudno? Strojenie w `clowns`.
- Dźwięki z syntezy czy nagrania (patrz v0.2).

## Co dalej
- v0.4: notes z listą ujęć, krótkofalówka i ekipa, zapis, Akt I do północy.
