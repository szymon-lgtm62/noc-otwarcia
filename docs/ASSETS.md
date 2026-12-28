# Assety: źródła i licencje

Zasada: tylko CC0 (domena publiczna) albo nasze własne. Wyjątki, za zgodą Szymona: czcionka VT323 (OFL) i nagrania z listy w `KOLEJKA-2.md` (część CC BY i CC BY-NC). Każdy plik dopisujemy tutaj w momencie dodania.

| Plik | Źródło (link) | Autor | Licencja | Etap |
|---|---|---|---|---|
| `drzwi-huk` (przycięte i zgłośnione) | https://freesound.org/s/547945/ „Slam_Heavy_Metal_Door” | 81120889 | CC BY-NC 4.0. **Wymienić, jeśli gra ma zarabiać** | v0.20.9 |
| `pazury`, `pazur-2` (przycięte i zgłośnione) | https://freesound.org/s/408212/ „Nails on a Chalkboard” | Idalize | CC BY-NC 4.0. **Wymienić, jeśli gra ma zarabiać** | v0.20.9 |
| `mokry-krok-1` do `mokry-krok-4` (przycięte i zgłośnione) | https://freesound.org/s/122651/ „110502-017-0722-4_1” | Spleencast | CC BY-NC 3.0. **Wymienić, jeśli gra ma zarabiać** | v0.20.13 |
| `zdmuchniecie`, `skwierczenie` (przycięte i zgłośnione) | https://freesound.org/s/326561/ „CANDLE BLOW” | Bee09 | CC BY-NC 3.0. **Wymienić, jeśli gra ma zarabiać** | v0.20.13 |
| `wiatr` (przycięte i zgłośnione) | https://freesound.org/s/490526/ „Dark Post Apocalyptic Background 2” | SolarPhasing | CC BY 4.0 | v0.20.9 |
| `zaslony` (przycięte i zgłośnione) | https://freesound.org/s/23534/ „Opening Curtains” | Percy Duke | CC BY 3.0 | v0.20.9 |
| `zamkniete-drzwi` (przycięte i zgłośnione) | https://freesound.org/s/829092/ „locked door” | -+Fugu+- | CC0 | v0.20.9 |
| `klamka, drzwi-skrzyp` (przycięte i zgłośnione) | https://freesound.org/s/710510/ „Door Opening Creaking” | dleverett | CC0 | v0.20.9 |
| `ekran-start, zaklocenia` (przycięte i zgłośnione) | https://freesound.org/s/881761/ „CRT TV Turn On” | Qvantor | CC0 | v0.20.9 |
| `chuchniecie` (przycięte i zgłośnione) | https://freesound.org/s/465250/ „breathing on your right side” | P_Chester | CC0 | v0.20.9 |
| `cisza-hotelu` (przycięte i zgłośnione) | https://freesound.org/s/568023/ „abyss_ ambience1” | krotlitn | CC0 | v0.20.9 |
| `pazur-1`, oryginał w `docs/dzwieki-na-pozniej` (przycięte i zgłośnione) | https://freesound.org/s/786915/ „Scratching The Door Sound Effect” | adaws05 | CC0 | v0.20.9 |
| `vt323-latin-400-normal.woff2`, `vt323-latin-ext-400-normal.woff2` (z paczki npm `@fontsource/vt323`, 35 KB) | https://fontsource.org/fonts/vt323 | The VT323 Project Authors (Peter Hull) | SIL OFL 1.1, tekst: `public/licenses/VT323-OFL.txt` | v0.20.8 |
| (brak plików) | Ikony na przyciskach: własne, 12 × 12 pikseli (`src/icons.js`) | własne | — | v0.20.8 |
| (brak plików) | Grafika: tekstury rysowane w kodzie (`src/textures.js`). Dźwięk: synteza Web Audio (`src/audio.js`). | własne | — | v0.1–v0.2 |
| (brak plików) | Ulica, hotel z zewnątrz, ekipa i ich dźwięki: wszystko z kodu (`src/streetskins.js`, `src/streetmaker.js`, `src/hotelfront.js`, `src/figure.js`, `src/streetsound.js`). Szkice w `docs/ulica/`: Szymon, tylko do wglądu, nie trafiają do gry. | własne | — | v0.12 |

Sprawdzone źródła CC0:
- Quaternius: https://quaternius.com (modele low-poly)
- Kenney: https://kenney.nl (modele, m.in. Retro Urban Kit; dźwięki)
- KayKit: https://kaylousberg.itch.io (meble, rekwizyty)
- Freesound: https://freesound.org (dźwięki, **tylko z filtrem licencji CC0**)
- Poly Pizza: https://poly.pizza (sprawdzaj licencję każdego modelu, nie wszystkie są CC0)

**Modele ludzi:** na razie zbudowane w kodzie (`src/figuremaker.js`), bez plików z zewnątrz. Każdy `.glb` z `public/assets/people/` wpisz do tabeli (`MODELE.md`).
