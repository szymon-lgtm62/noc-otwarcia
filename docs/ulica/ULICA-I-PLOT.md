# Ulica i płot (P5–P6), etap v0.12

Źródło: głosówki Szymona z 23.12.2026. **Ten plik ma pierwszeństwo przed starszym opisem P5–P6 w `SCENY.md`.**
Obrazy: `plan-ulicy.png` (układ), `hotel-front.png` (front hotelu, zaakceptowany szkic: kompozycja i detale, nie styl rysunku).
**[ustalone]** = decyzja Szymona. **[propozycja]** = budujemy tak, dopóki nie zmieni. **Wszystkie dialogi są [robocze]**: Szymon napisze własne, więc każda kwestia ma być łatwa do podmiany w `pl.js`.

## 1. Po co jest ta scena

Ostatnie minuty normalnego świata. Gracz ma polubić ekipę i zapamiętać, kto jest kto, zanim zacznie ją tracić. Potem świat powoli cichnie, a hotel pojawia się nagle, zza zakrętu.
Jest styczeń 2000, piątek, ok. 20:45. Śnieg, mgła, mróz, ponuro. **Nic nadprzyrodzonego się nie dzieje.**

## 2. Miejsce

- **[ustalone]** Obrzeża miasta. Jedna droga, **jeden zakręt**, ok. 120 m: 60 m między blokami, zakręt w lewo, 60 m wzdłuż działek do bramy. Marsz ok. 1,5 min.
- **[ustalone]** Pierwsza prosta: komunistyczne bloki z wielkiej płyty. Za zakrętem zabudowa maleje: garaże, działki po jednej stronie, pusto. Na jezdni **żadnych aut**.
- **[ustalone]** Śnieg leży i lekko pada. Latarnie stoją w odstępach. Gracz **nie ma jeszcze latarki**.
- **[ustalone]** Nie da się zejść z drogi, ale blokady są naturalne: bloki, garaże, zaspy, płoty, żywopłot. Żadnej niewidzialnej ściany na pustym miejscu.
- **[ustalone]** Bez minimapki.
- **[propozycja]** Za plecami na starcie wysoka zaspa po pługu: dalej nieodśnieżone, auto zostało za nią. To tłumaczy, czemu idą pieszo i czemu nie można zawrócić.
- **[propozycja]** Pomarańczowe latarnie sodowe, każda z kręgiem światła, w którym widać śnieg. Kilka zapalonych okien, w jednym niebieska poświata telewizora. Trzepak, budka telefoniczna, śmietnik, anteny. W oknach resztki świątecznych lampek.
- **[propozycja]** Ostatnia latarnia przed hotelem nie świeci.

## 3. Hotel z zewnątrz [ustalone: szkic zaakceptowany]

Nie kloc. Bogaty kicz z lat 90. („nowe pieniądze”), a za nim czarna, spalona dziura.

- **Front:** łososiowy tynk, kremowe gzymsy, dwie narożne wieżyczki ze spiczastymi blaszanymi hełmami i złotą kulą, trójkątny szczyt z okrągłym oknem, pionowy pas złotych, lustrzanych szyb nad wejściem, okna w kilku kształtach (łukowe, prostokątne, okrągłe), półokrągły złoty daszek na gipsowych kolumnach, dwuskrzydłowe drzwi z okrągłymi złotymi klamkami. Śnieg na dachach i gzymsach.
- **Neon HOTEL X** na dachu: świecą tylko H, T i X, jedna z nich mruga i brzęczy.
- **Spalona sala balowa** wystaje z tyłu, na lewo od frontu, i widać ją najlepiej **idąc od zakrętu**: czarna, bez dachu, sterczą belki, okna zabite deskami, sadza nad nimi. W środku sala nie ma okien, więc z zewnątrz okna są zabite na głucho.
- **Płot:** wysoka siatka na słupkach, metalowa brama na łańcuchu z kłódką, zerwane taśmy policyjne ruszające się na wietrze.
- **Pod bramą [ustalone]:** zasypane śniegiem **zapalone znicze i pluszaki**. [propozycja] Zniczy jest dokładnie 20, tyle co dzieci. Nikt tego nie mówi.
- **Układ musi pasować do wnętrza** (`hotel-projekt-C/plany/1-parter.png`): wejście na osi, jadalnia i kuchnia z prawej (wschód), drzwi dostaw na wschodzie, sala balowa z tyłu.

## 4. Ekipa

- **[ustalone]** Idą **obok gracza i trochę z przodu**, żeby można było na nich spojrzeć, rozpoznać ich i się z nimi zżyć.
- **[ustalone]** Gdy ktoś mówi, widać to po nim: proste otwieranie ust wystarczy. [propozycja] Do tego para z ust i głowa zwrócona do rozmówcy.
- **[ustalone]** Szczegółowe modele 3D będą później. Teraz proste sylwetki, ale **każda rozpoznawalna z 5 m po ubraniu**:
  - **Ewa:** długi jasny płaszcz, czerwony szalik.
  - **Magda:** za duża kurtka wojskowa, kaptur, krótkie włosy.
  - **Tomek:** wysoki, przygarbiony, granatowa puchówka, czapka.
  - **Zbyszek:** stary beżowy kożuch, siwy, torba operatora na ramieniu.
- Twarze chowają szaliki, kaptury, czapki i półmrok. Lepiej mniej szczegółów niż śmieszna twarz.
- Na ulicy nikt nie trzyma latarki. Wszyscy zapalają je dopiero przy bramie.
- **[ustalone]** Dziecka Ewy jeszcze nie ma. Ponieważ w biurze Ewa mówi, że je weźmie, na ulicy pada jedno zdanie wyjaśnienia (rozdz. 5, rozmowa 4).

## 5. Rozmowy w marszu [robocze]

Odpalają się od **miejsca na drodze**, nie od czasu. Są cztery możliwe składy, więc przy każdej kwestii jest kolejność osób: mówi pierwsza, która jest w ekipie. Odpowiada zawsze ktoś inny niż pytający.

**1. Śnieg (start).**
- Magda → Zbyszek → Tomek: „Ale najebało tego śniegu.”
- Tomek: „Mam go już w butach.” / Ewa: „Dzisiaj nawet pługi mają wolne.” / Zbyszek: „To jest śnieg? W siedemdziesiątym dziewiątym był śnieg.”

**2. Zapalniczka (pierwsza latarnia), WYBÓR.**
- Zbyszek → Magda: „Ma ktoś ogień? Moja zdechła.”
  - *„Trzymaj.”* → „Ratujesz życie.” → `lighter = shared`
  - *„Rzuciłem.”* → „Taa. Cały pokój ci się dymi.” → `lighter = lied`

**3. Szef (druga latarnia).**
- Tomek → Ewa: „Szef pewnie już w domu. Pod kocem.”
- Magda: „On nawet nie wie, jaki dziś dzień.” / Zbyszek: „Mój szósty szef. Każdy siedzi pod kocem.”

**4. Coś o sobie (trzecia latarnia).** Jedna osoba, w tej kolejności: Ewa → Tomek → Magda.
- Ewa: „Mały został u sąsiadki. W ostatniej chwili się zlitowała.” (**zawsze, gdy Ewa jest w ekipie**)
- Tomek: `tomek = forced`: „Chcę zdążyć zadzwonić do szpitala. Skoro już muszę tu być.” / inaczej: „Chcę zdążyć zadzwonić do szpitala.”
- Magda: „Rok temu o tej porze… Nieważne. Zimno.”

**OKNO [ustalone].** Przed zakrętem, na pierwszym piętrze bloku, stoi nieruchoma postać. Patrzy **nie na was, tylko w stronę hotelu**. Gdy podejdziecie, zasłania zasłonę, a po chwili gaśnie światło. **Nikt tego nie komentuje**, gra też nie obraca kamery. W tym czasie nikt nie mówi, a okno jest na wprost kierunku marszu, więc uważny gracz je zobaczy.

**5. Za zakrętem.** Szczekający w oddali pies milknie w pół szczeknięcia.
- Magda → Tomek → Ewa: „Kto stawia hotel na takim zadupiu?”
- Zbyszek: „Ktoś, kto dostał ziemię za grosze.” / Tomek: „Ktoś, kto chciał przyoszczędzić.”

**6. Widać hotel.** Rozmowa się urywa, kilka kroków ciszy. Najpierw z mgły wychodzi poświata neonu, potem czarna sala, na końcu cały front.
- Nowak: „To chyba tu.”
- Tomek → Zbyszek → Magda: „…Nie. To na pewno tu.”

**7. Zawracamy? WYBÓR [ustalone].** Wszystkim jest zimno, są źli na szefa i chcą do domu.
- Magda → Ewa → Tomek: „Wracamy. Powiemy, że było zamknięte.”
  - *„Szef mnie za to wywali.”* → `turn_back = honest` → „Nas też. Dobra, chodź.”
  - *„Godzina i nas nie ma.”* → `turn_back = promise` → „Trzymam cię za słowo.”
  - *„Też bym wolał do domu.”* → `turn_back = human` → *(krótki śmiech)* „No to wchodźmy, zanim zamarzniemy.”
- Każda odpowiedź prowadzi dalej. Flaga zostaje na później.

## 6. Płot, WYBÓR [ustalone]

Przy bramie wszyscy milkną. **Pierwszy raz w grze słychać sam wiatr**, taśmy i brzęczenie neonu. Ekipa widzi znicze i pluszaki, nikt nie żartuje. Potem zapalają latarki.

Każdy radzi co innego, a gracz wybiera:

| Wybór | Scenka [propozycja] | Zostaje w świecie | Flagi |
|---|---|---|---|
| **A. „Przez płot.”** | Ktoś idzie pierwszy, drut rozcina mu dłoń. „Kurwa… Nic mi nie jest.” Zbyszek: „Podsadźcie dziadka.” | kilka kropel krwi na śniegu i na bramie | `entry = A`, `hurt = <osoba>` |
| **B. „Tniemy siatkę.”** | Zbyszek → Tomek wyciąga nożyce z torby. Kilka cięć, siatka odskakuje, przeciskacie się. | dziura w siatce po wschodniej stronie, na wysokości okien jadalni | `entry = B` |
| **C. „Od tyłu, przez dostawy.”** | Magda → Tomek otwiera kłódkę drucikiem. Magda: „Nie pytaj, skąd umiem.” Kłódka puszcza od razu. „Ona w ogóle była zamknięta?” | uchylona brama dostaw, kłódka na śniegu | `entry = C` |

- `hurt`: Magda → Ewa → Tomek (nigdy Zbyszek).
- Skutki w hotelu (sceny 11–12) to **późniejszy etap**. Teraz tylko flagi i ślady na zewnątrz.
- Skaleczenie jest drobne: bez zbliżenia rany.

**Potem:** wszyscy są na terenie i idą kilkanaście metrów do głównych drzwi, bez względu na wybór. Drzwi są uchylone. Gracz wchodzi, zaczyna się obecna scena wejścia do hotelu.

## 7. Dźwięk

| Gdzie | Co słychać |
|---|---|
| bloki | skrzypienie śniegu pod butami każdej osoby, buczenie latarni, stłumiony telewizor, pies w oddali, daleki pociąg |
| okno | wszystko cichnie o połowę, bez muzyki |
| za zakrętem | pies milknie, telewizora już nie ma, zostają kroki i wiatr |
| widok hotelu | brzęczenie neonu, coraz głośniejsze |
| brama | sam wiatr, taśmy, łańcuch |

## 8. Czego tu nie ma

Duchów, lalek, nagłych huków, muzyki grozy, minimapki, nowych zadań do zbierania, dziecka Ewy, scen 1–9 w hotelu.
