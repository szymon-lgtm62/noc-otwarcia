# Uwagi z testów (najnowsze na górze)

Szablon wpisu (wystarczą hasła, Claude dopyta):

```
## v0.x, [data], [telefon + przeglądarka]
Działa:
-
Nie działa / błędy:
-
Nudne / niestraszne:
-
Straszne / fajne (zostawić!):
-
Pomysły:
-
FPS (licznik): ~
Raport z panelu debug (wklej całość):
```

## Jak wysłać Claude'owi raport z telefonu (od v0.6.1)

Gra sama zapisuje w telefonie dziennik ostatnich 50 zdarzeń: błędy, utraty obrazu, przeładowania strony (z powodem), zapisy, pauzy gestem „wstecz”, wyjścia z gry, najdłuższe przycięcia. Dziennik zostaje też po zamknięciu karty.

1. Kiedy coś pójdzie źle (przycięcie, czarny ekran, gra wróciła do menu), **nie czyść danych przeglądarki**. Otwórz grę jeszcze raz.
2. Wejdź do gry („▶ KONTYNUUJ” albo dowolna kaseta) i stuknij **3 razy szybko w lewy górny róg** ekranu. Otworzy się zielony panel. (W menu panel się nie otwiera; dziennik czeka.)
3. Zakładka **„Dziennik”** pokazuje wpisy z godziną. Pierwsze linie panelu: FPS średni i najgorszy z ostatnich 10 s, wywołania rysowania i pamięć (geometrie, tekstury, zadania zegara).
4. Stuknij **„Kopiuj raport”**. Gdy pojawi się „Skopiowano ✓”, wklej tekst do PLAYTEST.md albo prosto do rozmowy z Claude'em, z jednym zdaniem: co działo się w grze, kiedy pojawił się problem.
5. Jeśli zamiast tego pojawi się „Zaznacz i skopiuj ręcznie”: raport jest zaznaczony w zakładce „Dziennik”; przytrzymaj palec na tekście i wybierz „Kopiuj”.

Uwaga, iPhone: gra z ikony na ekranie głównym i gra w Safari mają **osobne** kasety, „Kontynuuj” i dziennik. Raport kopiuj z tej wersji, w której wystąpił problem.

Panel zamykasz tymi samymi 3 stuknięciami. Raport zawiera model przeglądarki i rozmiar ekranu, nic więcej o telefonie.

---

## v0.20.11, 28.12.2026, uwaga Szymona (dłoń na drzwiach, zrobione w v0.20.14)
- „jest tam ręka z krwią, musimy spytać, co to jest za ręka. Musimy coś wymyślić, że to jest przerażające”

## v0.20.11, 28.12.2026, uwagi Szymona (ślady, papieros, melodia, zrobione w v0.20.13)
- „jeden się pojawia przy nas, potem je słyszymy, i pojawiają się kolejne po kolei”
- „papieros faktycznie się odpala […] jak ktoś zdmuchuje […] te pazury też muszą trochę bardziej zbudować ten strach”
- „powinna się oddalać z perspektywy, przestrzenią, ktoś daleko tam odchodził z tym dźwiękiem”

## v0.20.7, 28.12.2026, uwagi Szymona (piwnica, wrota i ściany, zrobione w v0.20.11)
- „ślady powinny być od razu i na nie kamera nam zbliża, i idziemy to sprawdzić”
- „mamy guzik zapal papierosa, postać obraca się w prawo kamerą lekko od drzwi, guzik pojawia się, jak do nich podchodzimy, i wtedy zapalamy papierosa, dźwięk, jakby ktoś nam chuchnął, i gasi się, i słyszymy zgrzytanie pazurami, i widok tych śladów bez rąk, tylko same pazury, np. 3/4 podłużne linie”
- „dobrze zrobiony dźwięk, jak chcemy odpalić peta i ktoś nam go zdmuchuje, i przybliżenie na lewo z wcześniejszym dźwiękiem pazurów”
- „musi być zbliżenie i gra sama nam to pokazuje, nie gracz”
- „tekstury podartych tapet albo plam bardziej nierównomierne, nie w równych odstępach i nie takie same”
- „niech poszuka o wyglądzie i strachu, żeby wyglądało to dobrze”
- „kiedy próbujemy otworzyć drzwi od sali balowej, wyciągamy do tego rękę, a melodia nie przestaje grać od razu, tylko słyszymy, jakby się oddalała tam w sali balowej”

## v0.20.7, 28.12.2026, uwagi Szymona (recepcja i kamery, zrobione w v0.20.10)
- „kiedy dajemy torbę w recepcji, niech postacie gadają i idą w stronę stołu, żeby ją położyć, bo idziemy i bezsensownie czekamy”
- „mogą lekko pokropkować się kamery i huk, i te drzwi mocno się zamykają, kiedy Tomek już odchodzi”
- „za długo czekamy, aż K4 przestanie działać”
- „gdy się zakropkuje ekran i na 3 drzwi trzasną, 4 już od razu będzie wyłączona”
- „Tomek nie może machać cały czas, tylko jak powiemy, żeby pomachał, niech chodzi, a nie stoi ciągle w jednym miejscu, niech jest widok, jak podpina tę kamerę, widzimy go i odchodzi”
- „drzwi mają być otwarte od zewnątrz, nie od wewnątrz, bo wtedy lepiej widzimy, i musi być faktyczny huk tych drzwi”

## v0.20.7, 28.12.2026, uwagi Szymona (brama i drzwi, zrobione w v0.20.9)
- „przy bramie, jak podchodzimy, coś gadamy, że musimy tu wejść, a nie podchodzić w różne miejsca, nie wiedząc gdzie, żeby otworzyły się dialogi do rodzajów wejścia”
- „przy przeskoczeniu przez płot musi być ała i jakoś inaczej, że rozetnie sobie kostkę, bo średnio idzie to zrozumieć, sam wygląd przeskoczenia jest dobry”
- „krew jest nie tylko na płocie, ale też na śniegu w drodze do hotelu: usunąć”
- „jak wybrałem 3 opcję przejścia, to jak podchodzi się do drzwi hotelu, od razu nie ma animacji, że wchodzimy do niego, sprawdzić, czy przy pozostałych też tak jest”
- „optymalizacja bezsensownego czekania”

## v0.20.4, 27.12.2026, uwagi Szymona (wygląd przycisków)
- „do poprawy na pewno wygląd tych kafelków, gdy coś wybieramy, żeby uestetycznić pod grę”
- Z trzech pokazanych stylów wybrał „Napisy z kamery”.

Zrobione w v0.20.8 „Napisy z kamery” (28.12.2026). Czeka na ocenę Szymona.

## v0.20.4, 27.12.2026, uwagi Szymona (piwnica, gazeta, okno)
- „po poprawieniu kabla od kamery mówimy najpierw: sprawdź, czy teraz widać obraz. Po tym kamera nam się zbliża na ślady i mówimy coś w stylu: co to jest”
- „nie rób sobie jaj, wiem, że je zrobiłaś, i ta osoba mówi: obiecuję, że nie, a my: taa, skończ pierdolić, nie pora na żarty”
- „trzeba będzie poprawić wygląd i animacje zobaczenia śladów i zgaszenie peta. Wtedy jesteśmy lekko przerażeni. Ktoś słyszy to przez krótkofalówkę, a my wtedy mówimy, że nic się nie stało”
- „zamiast wróć na górę ma być napisane wróć na parter”
- „gazeta zamiast się palić w tle ma być wątek o 1 stycznia, czyli dlaczego jest to wydane dzień po tragedii”
- „gdy wracamy, zasłony mają być zasłonięte i zastanawiamy się, dlaczego tak jest, i wtedy ktoś je odsłania i widzimy, że okno jest zabarykadowane. Ekipa bardziej w szoku”
- „nie widać krwi na klamce”

Zrobione w v0.20.7 „Piwnica, gazeta, okno” (27.12.2026). Czeka na ocenę Szymona.

## v0.20.4, 27.12.2026, uwagi Szymona (kamery i strzałka)
- „widok kamer jest super, ale postacie klatkują”
- „za długo stoi postać w K3”
- „za długo trwa obserwowanie tych kamer na początku, nie wiem, do czego to zmierza”
- „gdy kamera 4 przestaje działać, musi coś być o tym powiedziane, że chujowy sprzęt czy coś takiego, mamy do wyboru, czy wysyłamy kogoś, czy my idziemy; jeśli wybierzemy kogoś, to mówi, że my tu jesteśmy szefem i że my idziemy”
- „poprawić mechanizm strzałek, gdzie mamy iść, czasami przeskakuje prawo lewo i nie wiemy, gdzie iść, wyglądają dobrze”

Zrobione w v0.20.6 „Kamery i strzałka” (27.12.2026). Czeka na ocenę Szymona.

## v0.20.4, 27.12.2026, uwagi Szymona (plan i wejście)
- „Jak ktoś próbuje wyważyć drzwi, najpierw niech powie, że musimy spróbować je wyważyć, i gracz klika jakiś guzik, żeby myślał, że może je wyważyć”
- „spray mamy ze sobą i będzie to zawarte w rozmowie, kiedy idziemy do hotelu”
- „musi być rozmowa po pentagramie, że to audio jest dziwne, i wtedy chcemy jak najszybciej to załatwić”
- „musi być powiedziane o krótkofalówkach w drodze i musimy coś o nich powiedzieć w hotelu, np. sprawdzić, czy działają, żeby zaznajomić z tym gracza”
- „ktoś musi mieć tę torbę w ręce, kiedy idziemy”
- „musi być powiedziane o tym planie przed wejściem do hotelu”

Zrobione w v0.20.5 „Plan i wejście” (27.12.2026). Czeka na ocenę Szymona.

## v0.20.4, 27.12.2026, uwagi Szymona (testowanie)
- „trzeba dać mi opcje cofania się podczas gry do danego momentu i je sobie podzielić i stworzyć łatwy mechanizm, że jak zapiszę wróć do tego momentu, to cofnie szybko”

Zrobione w `v0.20.4-momenty` (27.12.2026): opis w `MOMENTY.md`.

## v0.20.3, 27.12.2026, uwaga Szymona z gry (płot)
- „Rozpatrzyć wygląd 3 opcji przedostania się przez płot, wygląda średno”

Zrobione w v0.20.4 „Trzy wejścia” (27.12.2026): każde wejście to prawdziwa czynność z dłońmi gracza, bez czarnego ekranu w trakcie. Czeka na ocenę Szymona.

## v0.20.2, 26.12.2026, uwagi Szymona z gry (ulica)
- „trzeba pokazać, jak dajemy zapalarę Magdzie”
- „render hotelu z daleka: bardziej ciemny i usunąć albo zmienić neon”
- „jak podchodzimy do bramy hotelu, postacie nagle szybko podchodzą”

Zrobione w v0.20.3 „Droga do hotelu” (27.12.2026): całe podanie zapalniczki z ręki do ręki, czarny hotel z martwym szyldem, ekipa dochodzi do bramy krokiem.

## v0.20.1, 26.12.2026, uwagi Szymona z gry (biuro)
„drugi papieros: ikonka jak przy zapalaniu na początku, niepotrzebna”
„wygląd monitora, kiedy wybieramy ekipę”
„wygląd dzwonienia i rozmowy”
„strzepujemy peta po wybraniu squadu i znika”
„za oknem jest jasno, a ma być ciemno tak jak kiedy idziemy z ekipą do hotelu”

Zrobione w v0.20.2 „Biuro nocą”.

## v0.20, 26.12.2026, uwaga Szymona z gry
„jeśli wybieramy jakąś opcję do rozmowy, ma być to mówione, a nie od razu coś kolejnego”

Zrobione w v0.20.1.

---
