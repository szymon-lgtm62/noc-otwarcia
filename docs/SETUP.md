# Instalacja i sposób pracy (krok po kroku)

Wszystko da się zrobić z telefonu, choć pierwsze ustawienia są wygodniejsze na komputerze.

## 1. Repozytorium na GitHubie
1. Załóż nowe repozytorium, np. `noc-otwarcia`. Ustaw je jako **publiczne**: darmowe GitHub Pages działa dla publicznych repozytoriów, a dla prywatnych potrzebny jest płatny plan.
2. Wrzuć do niego pliki z tej paczki: `CLAUDE.md`, `README.md`, `CHANGELOG.md` i folder `docs/`.
   - Z komputera: na stronie repo **Add file → Upload files** i przeciągnij całość.
   - Albo poproś Claude'a w czacie, żeby wrzucił je za ciebie do pustego repo.

## 2. Claude Code w chmurze (działa z przeglądarki i aplikacji)
1. Wejdź na **claude.ai/code** (albo karta **Code** w aplikacji Claude) i zaloguj się.
2. Połącz GitHuba i zainstaluj aplikację **Claude GitHub App** na repo `noc-otwarcia`.
3. Środowisko: wystarczy **Default** z ograniczonym dostępem do sieci. Rejestr npm jest dozwolony, więc Three.js i Vite się zainstalują.
4. W sesji w chmurze są już Node.js 22 i Chrome (zmienna `CHROME_PATH`), więc Claude może sam testować grę w przeglądarce.

## 3. Pluginy
W sesjach w chmurze pluginy dodajesz na koncie: **claude.ai/customize/plugins**, a potem zaczynasz nową sesję.

**Dodaj teraz:**
- **Playwright** (Microsoft, oficjalny): Claude otwiera grę w przeglądarce, emuluje telefon, robi zrzuty ekranu i czyta błędy. Jeśli plugin nie zdoła pobrać własnej przeglądarki w chmurze, Claude użyje wbudowanego Chrome przez skrypt `npm run check` (opisane w `CLAUDE.md`).
- **ponytail** (masz już zainstalowany): pilnuje, żeby kod był krótki i bez zbędnych zależności. Zostaw włączony.

**Dodaj, gdy będzie potrzebny:**
- **Audiorective** (społecznościowy) przy v0.2/v0.9: narzędzia do Web Audio, dźwięk przestrzenny.
- **parallax-threejs** (społecznościowy) tylko wtedy, gdy pojawią się trudne błędy renderowania. Jest ciężki (kilka serwerów MCP), więc nie trzymaj go włączonego na stałe.

**Niepotrzebne w tym projekcie:** GitHub (sesja w chmurze sama robi push i PR), Vercel/Netlify (wystarczy GitHub Pages), SpriteCook (grafika 2D), „phaser” (to nie jest silnik Phaser), Reverse Engineering, xtool.

## 4. Pierwsze uruchomienie (Etap 0)
1. Nowa sesja w Claude Code → wybierz repo → wklej prompt **Etap 0** z `docs/PROMPTY.md`.
2. Claude otworzy PR. Na GitHubie: **Pull requests → Merge**.
3. **Settings → Pages → Source: GitHub Actions** (robisz tylko raz).
4. Po 1–2 minutach gra jest pod adresem `https://<twoj-login>.github.io/noc-otwarcia/`. Dodaj go do zakładek na telefonie.

## 5. Rytm pracy na każdy etap
1. Nowa sesja → prompt z `PROMPTY.md`.
2. Claude pracuje (możesz zamknąć aplikację i sprawdzić później).
3. Przeczytaj opis PR → Merge → odczekaj na wdrożenie.
4. Zagraj na telefonie i zapisz uwagi w `docs/PLAYTEST.md` (możesz je też podyktować Claude'owi na początku kolejnej sesji).
5. Przy dużym kroku poproś o tag wersji (`v0.3` itd.), żeby móc wrócić do działającej wersji.

## 6. Gdzie co robić
- **Claude Code**: kod, testy, wdrożenia, porządek w dokumentach.
- **Czat z Claude**: burze mózgów nad fabułą, nowe straszaki, nazwy, dialogi. Ustalenia przenosisz do `FABULA.md`/`GDD.md` (albo prosisz o to Claude Code).
- **Ty**: decyzje, testy na telefonie, ocena „czy to straszne”.

## 7. Publikacja na itch.io (przy v1.0)
1. Konto na itch.io → **Upload new project** → rodzaj projektu: **HTML**.
2. Wrzuć ZIP z zawartością `dist/` (w środku musi być `index.html`) i zaznacz „This file will be played in the browser”.
3. „Mobile friendly” zaznacz dopiero wtedy, gdy gra przeszła testy dotyku i skalowania na telefonach. Ustaw orientację poziomą.
4. Kategoria Horror, tagi: horror, found footage, 3D, Three.js, mobile.

## 8. Alternatywa: komputer lokalnie
Jeśli wolisz pracować na komputerze: aplikacja Claude (karta Code) albo terminal (`claude`) w sklonowanym repo. Pluginy instalujesz wtedy przez `/plugin install playwright@claude-plugins-official`. Grę testujesz pod `npm run dev`, a na telefonie przez adres w sieci lokalnej (`npm run dev -- --host`).
