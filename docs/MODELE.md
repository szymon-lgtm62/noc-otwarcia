# Prawdziwe modele ludzi: instrukcja krok po kroku

Dziś ekipa jest zbudowana w kodzie. Jeśli zrobisz model w Meshy albo Tripo, gra użyje go zamiast postaci z kodu. Bez pliku albo z zepsutym plikiem **nic się nie psuje**: zostaje postać z kodu. Rób po jednej osobie, zacznij od **Ewy** (zostaje w bazie, więc widać ją najczęściej).

## Zanim zapłacisz
- **Licencja:** nasza zasada to „tylko własne albo CC0”. Meshy pisze, że modele z darmowego planu są na licencji CC BY 4.0 (trzeba podpisać Meshy), a z płatnego należą do Ciebie. Tripo na stronie z cennikiem podaje, że darmowy plan jest niekomercyjny. Potrzebny jest więc **jeden miesiąc planu płatnego** w jednym z nich. Sprawdź warunki przed zakupem, bo się zmieniają.
- **Szkielet i ruch:** w darmowych planach pobieranie bywa ograniczone, w tym eksport szkieletu. Bez szkieletu model w grze się nie poruszy.
- **Twarze:** nie używaj zdjęć prawdziwych ludzi. Twarz ma być wymyślona przez generator.

## Krok 1. Zdjęcie osoby
Wygeneruj obraz w dowolnym generatorze zdjęć. Opisy są po angielsku, bo tak działają najlepiej. **Do każdego dopisz na końcu ten sam fragment:**

> Full body, standing straight in an A-pose, arms slightly away from the body, empty hands with visible separate fingers, legs slightly apart, facing the camera, neutral tired face with closed mouth, eyes open. Plain light grey background, flat even light, no shadows. Realistic photo, natural skin with pores, not a model, not pretty, no make-up, Polish person in January 2000. The whole body from head to shoes in the frame.

| Osoba | Opis |
|---|---|
| **Ewa** | A 33 year old woman, exhausted single mother, 166 cm, slim, dark brown hair tied in a messy low bun, dark circles under the eyes, a sharp nose, thin lips. A long light beige wool coat down to the calves, buttoned, a thick red knitted scarf wrapped around the neck with one end hanging in front, brown leather gloves, dark trousers, worn brown boots. |
| **Magda** | A 26 year old woman, former addict, 162 cm, thin, pale, short black hair with a ragged fringe, hollow cheeks, tired grey eyes. A green army parka far too big for her with two chest pockets and a small cloth name tape without letters, a hood with a worn fur edge lying on the back, dark grey jeans, black heavy boots. |
| **Tomek** | A 38 year old man, 184 cm, stooped shoulders, long tired face, three-day stubble, brown hair showing from under a grey knitted hat with a pompom. A puffy navy blue down jacket with a high collar, faded grey jeans, brown winter shoes, dark gloves. |
| **Zbyszek** | A 62 year old man, 175 cm, grey thinning hair, grey moustache, deep wrinkles, reddish nose, calm eyes. An old beige sheepskin coat with a light fur collar and cuffs, a dark leather bag strap across the chest, brown trousers, black shoes, brown gloves. |

- **Kaptur Magdy** na zdjęciu ma leżeć na plecach. Naciągnięty na głowę często zlewa się w modelu z twarzą.
- **Dobry obraz:** widać całe buty, palce się nie stykają, ręce nie dotykają płaszcza. Jeśli nie, wygeneruj jeszcze raz.
- Możesz dorobić drugi obraz z tyłu (`the same person seen from behind, same pose`). Model będzie wtedy lepszy z tyłu, a w grze często idziesz za kimś.

## Krok 2. Model
Nazwy w menu mogą się trochę różnić, bo oba programy często się zmieniają.

| Ustawienie | Meshy | Tripo |
|---|---|---|
| Rodzaj | Image to 3D (z tyłem: Multi-view) | Image to 3D (z tyłem: Multi-view) |
| Poza | A-Pose | A-Pose, jeśli jest do wyboru |
| Liczba trójkątów | **10 000** (Smart Topology albo Remesh, Triangle) | **10 000** (Smart Low Poly, Face limit) |
| Tekstura | włączona, sam kolor. **PBR wyłączone** | włączona, sam kolor. **PBR wyłączone** |
| Rozmiar tekstury | **1024 px** | **1024 px** (jeśli nie da się wybrać: najmniejszy) |
| Szkielet | Rig / Animate → Humanoid, wzrost z tabeli wyżej | Auto Rig (najpierw tekstura, potem szkielet) |
| Ruchy | zwykły **chód** (Walking), spokojne **stanie** (Idle), jeśli jest: **mówienie** (Talking) | to samo |
| Eksport | **GLB**, z teksturą i szkieletem | **GLB**, z teksturą i szkieletem |

**Granice dla telefonu:** do 12 000 trójkątów, tekstura do 1024 px, jeden plik do ok. 3 MB (cała gra ma mieć poniżej 20 MB). Za ciężki model zadziała, ale gra zapisze ostrzeżenie w dzienniku.

- Wybieraj ruchy **zwykłe i spokojne**. Bez „catwalk”, „zombie”, „happy”.
- Jeśli postać w ruchu idzie do przodu, to nic. Gra trzyma ją w miejscu i sama przesuwa.
- Latarki nie dodawaj. Gra sama wkłada ją do prawej dłoni.

## Krok 3. Wrzuć plik
1. Zrób folder `public/assets/people/` (w folderze gry) i wrzuć tam plik, na przykład `ewa.glb`.
2. Jeśli ruchy są w osobnych plikach, wrzuć je obok i nazwij tak, żeby w nazwie było słowo **walk**, **idle** albo **talk**: `ewa-walk.glb`, `ewa-idle.glb`, `ewa-talk.glb`.
3. Otwórz `src/content/people.js` i w linii tej osoby zamień `model: null` na:
   - jeden plik: `model: 'people/ewa.glb'`
   - kilka plików: `model: ['people/ewa.glb', 'people/ewa-walk.glb', 'people/ewa-idle.glb']` (sam model pierwszy)
4. Dopisz plik do `docs/ASSETS.md`: skąd jest, jaki plan i kiedy.

Możesz też po prostu wrzucić pliki do folderu i napisać do mnie „podłącz model Ewy”.

## Krok 4. Sprawdź
1. `npm run dev` i otwórz grę z `?debug` w adresie. W panelu wybierz z listy skład, w którym ta osoba jest, i stuknij „A1 torba”: cała ekipa stoi w holu.
2. Podejdź na 1 m, potem odsuń się na 3 i 6 m.
3. Idź za nią przez hol i zatrzymaj się.
4. Otwórz panel debug → „Dziennik”. Wpisy **model** mówią po polsku, co jest nie tak.

| Co widzisz | Co zrobić |
|---|---|
| Wciąż postać z kodu | Zajrzyj do dziennika. Najczęściej literówka w nazwie pliku |
| Stoi jak słup, nie rusza nogami | Eksport bez szkieletu albo bez ruchów |
| W dzienniku „nie ma chodu (walk)” | Nazwij plik z chodem tak, żeby miał w nazwie `walk` |
| Idzie tyłem | Napisz do mnie: obrócę ją jedną liczbą |
| Stopy ślizgają się po podłodze | Napisz do mnie: długość kroku to jedna liczba w `src/figure.js` (`stride`) |
| Jest za jasna albo świeci | Wyłącz PBR i wyeksportuj jeszcze raz |
| Gra zwalnia | Za dużo trójkątów albo za duża tekstura (dziennik poda liczby) |

**Czego model nie zrobi tak jak postać z kodu:** nie skuli się ze strachu, nie oprze się o drzwi barkiem i nie pomacha. Ma chód, stanie, mówienie, obrót głowy i latarkę. Okienko z twarzą w krótkofalówce zostaje z kodu.

**Jak wrócić do postaci z kodu:** wpisz z powrotem `model: null`.

## Czego model na razie nie umie
- **Podanie zapalniczki na ulicy** (v0.20.3): osoba, która prosi o ogień (Zbyszek, a bez niego Magda), sięga dłonią w wybrane miejsce, a to potrafią tylko postacie z kodu. Gdy dodasz model jednej z tych dwóch osób, poproś Claude o dopisanie tego ruchu, inaczej zapalniczka i papieros zawisną obok dłoni.
- **Trzy wejścia przez płot** (v0.20.4): wspinanie, cięcie siatki, kłódka, podsadzanie Zbyszka. Dłonie i stopy trzymają się tam konkretnych miejsc, a to potrafią tylko postacie z kodu. Model przeszedłby przez płot sztywno.

## Źródła (sprawdzone 26.12.2026)
- Meshy, licencja: <https://intercom.help/meshy/en/articles/16102098-can-i-use-meshy-assets-commercially>
- Meshy, plany: <https://docs.meshy.ai/en/webapp/pricing>
- Meshy, modele do gier: <https://docs.meshy.ai/en/webapp/guides/use-cases/game-assets>
- Tripo, limit trójkątów: <https://docs.scenario.com/docs/3d-model-generation-tripo-ai>
- Tripo, szkielet i eksport: <https://www.tripo3d.ai/blog/tripo-studio-tutorial-english>
- Tripo, licencja (przegląd, źródła Tripo są niespójne): <https://marcandrews.com/tripo-commercial-use-2026-can-you-sell-a-game-with-tripo-models/>
