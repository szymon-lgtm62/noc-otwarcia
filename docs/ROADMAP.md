# Roadmapa: etapy i kryteria ukończenia

Zasady:
- Jeden etap = jedna sesja Claude Code (czasem 2) = jedna gałąź = jeden PR = jedna wersja (tag `v0.x`).
- Po każdym etapie gra działa i jest wdrożona na GitHub Pages. Szymon testuje na telefonie i wpisuje uwagi do `PLAYTEST.md`.
- Gotowe polecenia do wklejenia są w `PROMPTY.md`.
- Szacunek: 1–3 godziny pracy na etap, czyli całość to około 2–3 tygodni pracy po godzinie lub dwie dziennie.

Legenda: [ ] do zrobienia, [x] zrobione.

---

## Etap 0: Fundament (repo, build, wdrożenie)
Cel: link na telefonie otwiera stronę z obracającym się sześcianem w stylu VHS.
- [x] Vite + Three.js, `npm run dev` i `npm run build`
- [x] GitHub Actions: wdrożenie na GitHub Pages po każdym pushu na `main`
- [x] Render w niskiej rozdzielczości skalowany do ekranu (pixelated)
- [x] Ekran „Obróć telefon” w pionie
- [x] Skrypt testowy: zrzuty ekranu (telefon w poziomie i desktop) + błędy z konsoli
- [x] `CHANGELOG.md`

**Gotowe, gdy:** Szymon otwiera link na telefonie i widzi scenę bez błędów.

## v0.1: Spacer po holu
Cel: chodzisz po ciemnym holu hotelu z latarką. Już jest klimatycznie.
- [x] Mapa tekstowa parteru (`src/levels/ground.txt`) zamieniana na ściany, podłogę i sufit (scalona geometria)
- [x] Sterowanie dotykowe (lewy kciuk ruch, prawy rozglądanie, wielodotyk) + WASD/mysz
- [x] Kolizje ze ścianami (siatka mapy, bez silnika fizyki)
- [x] Latarka (SpotLight), mgła, słabe światło otoczenia
- [x] Kilka rekwizytów z prostych brył (lada recepcji, kanapy, kolumny)
- [x] Licznik FPS i wywołań rysowania (ukryty, włączany np. potrójnym dotknięciem)
- [x] Tryb debug: mapa z góry, teleport, przełączniki mgły i latarki; `npm run check` z testami rozgrywki

**Gotowe, gdy:** 30+ FPS na telefonie Szymona, płynne sterowanie, nie da się przejść przez ścianę.

## v0.2: Kamera i dźwięk
Cel: podnosisz kamerę, nagrywasz, słyszysz hotel.
- [x] Ekran startowy „Włóż kasetę” (odblokowanie dźwięku, pełny ekran)
- [x] Kamera w ręku: wizjer, REC, licznik czasu, bateria, data i godzina
- [x] Efekt VHS (szum, linie, lekka aberracja) mocniejszy przy niskiej baterii
- [x] Noktowizja (zielony obraz, szybsze zużycie baterii)
- [x] Dźwięki: wiatr i morze (pętla), kroki, skrzypienia, dźwięk kamery (CC0, wpisane do `ASSETS.md`)
- [x] Baterie do podniesienia
- [x] Scena pierwszego wejścia (trzask drzwi, walc z sali balowej, drapanie, cisza)
- [x] Kalibracja jasności, `npm run check` z testami kamery, baterii i sceny

**Gotowe, gdy:** na iPhonie i Androidzie działa dźwięk, a bateria realnie się kończy.

## v0.3: Klauny (test rdzenia strachu)
Cel: pierwszy raz się boisz. Rdzeń gry jest sprawdzony.
- [x] Model manekina-klauna z prostych brył (2–3 warianty kolorów/póz), bez nawiązań do znanych postaci
- [x] Logika „widziany/niewidziany” (stożek widzenia + raycast + kadr nagrywającej kamery)
- [x] Stany: uśpiony → czujny → łowca → atak; ruch tylko poza wzrokiem
- [x] Koniec gry (ekran „KONIEC TAŚMY”) i restart
- [x] System zdarzeń: strefa/czas → dźwięk lub zmiana świata; 3 pierwsze straszaki z `FABULA.md`
- [x] Zakłócenia obrazu, gdy klaun jest blisko

- [x] Sala balowa (scena, kurtyna, galeria, 23 widzów), klauny kluczowe: Bombel i „Bez tabliczki”, manekin w holu
- [x] Straszaki nr 2, 4, 10, 12; cooldown 60–90 s; punkt kontrolny i „Przewiń taśmę”

**Gotowe, gdy:** Szymon (albo ktoś inny) przechodzi hol z jednym klaunem i mówi, że było straszne. Jeśli nie, poprawiamy ten etap, zanim pójdziemy dalej.

## v0.4: Reportaż (zadania, radio, zapis)
Cel: gra ma cel i postęp.
- [x] Notes z listą ujęć; wykrywanie ujęcia (cel w kadrze + REC przez X s)
- [x] Krótkofalówka: wiadomości z napisami, kolejka wiadomości, przycisk powtórzenia
- [x] Teksty w `src/content/pl.js`
- [x] Zapis i wczytanie (sloty „kaset”), zapis automatyczny w bezpiecznych punktach
- [x] Akt I parteru grywalny od wejścia do sali balowej, zakończenie „Ciąg dalszy nastąpi…”
- [x] Ekipa przez radio (postacie 1, 3, 6), zdarzenie 23:40, menu pauzy i ustawienia, `docs/GLOSY.md`

## v0.5: Kamery statyczne i monitor („mała pełna gra”)
Cel: pełna pętla rozgrywki w jednym budynku, około 10 minut grania.
- [ ] Stawianie i zbieranie kamer (limit 3)
- [ ] Kamera statyczna zatrzymuje klauny w kadrze, ma baterię
- [ ] Monitor (podgląd 1 kl./s, małe tekstury) w busie lub przenośny
- [ ] Mini zakończenie: nagraj 5 ujęć i wróć do busa
- [ ] Pierwsze wdrożenie „dla znajomych” i zbieranie opinii

## v0.6: Cały hotel i Noc Otwarcia
- [ ] Piętra 1 i 2, apartament 214, sala balowa, piwnica (osobne mapy, ładowanie przez schody/windę)
- [ ] Drzwi, klucze, zamknięte przejścia
- [ ] Przejście Akt I → Akt II o północy: zmiana świateł, muzyka z sali, aktywne klauny
- [ ] Liczenie manekinów w sali balowej (straszak nr 10)

## v0.7: Ekipa i wybory
- [ ] 7 postaci (kwestie z głosem AI i napisami); w grze 3 wybrane, bez statystyk
- [ ] Sceny znikania zależne od składu, naśladowanie głosów zaginionych przez hotel
- [ ] Skryptowane zniknięcia i 2 wybory z `FABULA.md`
- [ ] Fałszywe wiadomości radiowe w Akcie II

## v0.8: Prolog (biuro TV.pl i ulica)
- [ ] Scenka w biurze: widok na biurko i ręce (papieros, kawa, CRT), szef zza kadru, napisy + opcjonalnie głos
- [ ] System dialogów z wyborami (3–4 decyzje), zapisywane flagi wpływające na dalszą grę
- [ ] Komputer w biurze: teczki 5 kandydatów, wybór 3 do ekipy
- [ ] Przejście przez czarny ekran z dźwiękami
- [ ] Ulica: bloki, garaże, kiosk, latarnie, mgła; jedna droga do hotelu; zablokowane wejścia
- [ ] Papierowa mapa (wyjmowana; zasłania widok)
- [ ] Modele z assetów CC0 (np. Kenney Retro Urban Kit), budżet wydajności zachowany

## v0.9: Zakończenia i dopracowanie
- [ ] 4 zakończenia + napisy końcowe
- [ ] Balans (bateria, agresja, czasy) na podstawie `PLAYTEST.md`
- [ ] Ustawienia: jakość (niska/średnia/wysoka), czułość, napisy, głośność
- [ ] Ikona i manifest (dodanie do ekranu początkowego)

## v1.0: Premiera
- [ ] Testy na 3+ telefonach (iPhone, Android tani i średni)
- [ ] Strona gry na itch.io (ZIP z `dist/`, opcja „Mobile friendly” dopiero po testach dotyku i skalowania), zrzuty ekranu, opis
- [ ] Tag `v1.0`, wpis w `CHANGELOG.md`

## Po 1.0 (pomysły, bez obietnic)
- Tryb „Druga noc” z losowym rozmieszczeniem klaunów
- Kooperacja 2 osób (jedna gra, druga patrzy na monitor przez drugi telefon)
- Nagrywanie prawdziwego klipu z rozgrywki do udostępnienia
