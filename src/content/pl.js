// All in-game Polish text lives here.
// The balloon hangs in the air: what each of them says
const REACT = { ewa: 'Miał sznurek w ręce. Widziałam.', magda: 'Nie. Nie, nie. Wychodzimy stąd.', tomek: 'Nikogo tam nie było. Przecież byśmy usłyszeli.', zbyszek: 'Do wyjścia. Nie biegnij.' };

export const PL = {
  rotate: 'Obróć telefon',
  // The people of TV.pl (POSTACIE.md; everything about them that is not a word: people.js). Change a name only here, in all three forms:
  // kto? Tomek · (podejdź do) kogo? Tomka · (spotkaj się) z kim? z Tomkiem, ze Zbyszkiem
  crew: {
    ewa: { kto: 'Ewa', kogo: 'Ewy', kim: 'z Ewą' },
    magda: { kto: 'Magda', kogo: 'Magdy', kim: 'z Magdą' },
    tomek: { kto: 'Tomek', kogo: 'Tomka', kim: 'z Tomkiem' },
    zbyszek: { kto: 'Zbyszek', kogo: 'Zbyszka', kim: 'ze Zbyszkiem' },
    pawel: { kto: 'Paweł', kogo: 'Pawła', kim: 'z Pawłem' },
  },
  // Who speaks (subtitle "Name: text")
  get names() { return { ty: 'Ty', boss: 'Szef', nowak: 'Nowak', wife: 'Żona', radio: 'Radio', ...Object.fromEntries(Object.entries(this.crew).map(([id, n]) => [id, n.kto])) }; },
  // Scene texts: PL.scenes.<scene id>.<key> (src/content/scenes.js)
  // In the hotel there are three people of four, and you decide who goes to the cellar: almost everybody may have to say anything. So a line is either
  // one text for everybody, or { tomek: '…', zbyszek: '…' }: each says it in their own words (cast.js)
  scenes: {
    // The prologue (PROLOG-BIURO.md). Working texts: change them here only, nothing else needs to know
    office_boss: {
      bars: 'Widziałeś słupki? Bo ja widziałem. Przegrywamy z powtórką serialu.',
      bomb: 'Potrzebuję bomby. Czegoś, o czym w poniedziałek będzie gadał cały kraj.',
      loyal: 'Dam ci coś na poniedziałek.', cold: 'Ludzie robią, co mogą.', silent: '(zaciągnij się i milcz)',
      tonight: 'Nie dzisiaj. Żona już się do mnie nie odzywa. Miałem odebrać małą od teściowej. Godzinę temu.',
      small: 'Każdy ma jakąś małą.',
    },
    office_bomb: {
      news1: '…dwa tygodnie po tragedii w Hotelu X.',
      news2: 'W noc sylwestrową, podczas balu karnawałowego, w pożarze sali balowej zginęły dzieci ze szkolnej wycieczki.',
      news3: 'Policja nadal prowadzi śledztwo. Przyczyna pożaru nie jest…',
      crew: 'No i masz. Zbieraj ekipę. I zabierasz się za to.',
      plan: 'Policja milczy, nikt nie ma zdjęć ze środka. Wchodzicie, rozstawiacie kamery.',
      ghosts: 'Duchów nie ma. Ale ludzie chcą duchów, więc im je dacie. Szmery, cienie, znaki na ścianach. Do rana ma być bomba.',
      children: 'Tam zginęły dzieci.', when: 'Kiedy?',
      because: 'Właśnie dlatego.',
    },
    office_slam: { today: 'DZISIAJ!' },
    office_phone: { hand: 'Odbierz', coat: 'Siedzi w kurtce przy drzwiach. Od godziny.', stay: 'Muszę zostać. Tylko dziś.', hangs: '(odkłada słuchawkę)' },
    office_crew: { screen: 'Popatrz na monitor' },
    office_call_ewa: {
      today: 'Dzisiaj? Nie mam go z kim zostawić…',
      bring: 'Weź go ze sobą.', find: 'Znajdź kogoś, masz godzinę.',
      fine: '…Dobra. Ale jak będzie marudził, to twoja wina.', nobody: 'Nie mam nikogo. Wezmę go.',
    },
    office_call_magda: {
      plans: 'Spalony hotel w nocy? I tak nie miałam planów.',
      manage: 'Dasz radę?', need: 'Potrzebuję cię.',
      about_me: 'Pytasz o hotel czy o mnie?', long_ago: 'Dawno nikt mi tego nie mówił.',
    },
    office_call_tomek: {
      refuse: '…A mogę odmówić?',
      may: 'Możesz.', jobs: 'Szef pyta o etaty, Tomek.',
      thanks: 'Dziękuję.', coming: '…Rozumiem. Będę.',
    },
    office_call_zbyszek: {
      opening: 'Hotel X? Byłem tam. Na otwarciu.',
      how: 'I jak było?', sober: 'Jesteś trzeźwy?',
      gold: 'Złoto. Dużo złota. Dobra, będę.', friday: 'Jest piątek, szefie. Będę.',
    },
    office_call_pawel: { fever: '(kaszel) Szefie, mam czterdzieści stopni. Dziś nie dam rady.' },
    office_note: { take: 'Podnieś kartkę', leave: 'Zostaw ją' },
    // The street and the fence (docs/ulica/ULICA-I-PLOT.md). Working texts. { tomek: '…', ewa: '…' } = each in their own words
    street_snow: {
      q: 'Ale najebało tego śniegu.',
      a: { tomek: 'Mam go już w butach.', ewa: 'Dzisiaj nawet pługi mają wolne.', zbyszek: 'To jest śnieg? W siedemdziesiątym dziewiątym był śnieg.' },
    },
    street_lighter: { q: 'Ma ktoś ogień? Moja zdechła.', give: 'Trzymaj.', thanks: 'Ratujesz życie.', quit: 'Rzuciłem.', smell: 'Taa. Cały pokój ci się dymi.' },
    street_boss: { q: 'Szef pewnie już w domu. Pod kocem.', a: { magda: 'On nawet nie wie, jaki dziś dzień.', zbyszek: 'Mój szósty szef. Każdy siedzi pod kocem.' } },
    street_self: {
      q: { ewa: 'Mały został u sąsiadki. W ostatniej chwili się zlitowała.', tomek: 'Chcę zdążyć zadzwonić do szpitala.', magda: 'Rok temu o tej porze… Nieważne. Zimno.' },
      forced: { tomek: 'Skoro już muszę tu być.' }, // right after his line, when he was forced to come
    },
    street_corner: { q: 'Kto stawia hotel na takim zadupiu?', a: { zbyszek: 'Ktoś, kto dostał ziemię za grosze.', tomek: 'Ktoś, kto chciał przyoszczędzić.' } },
    street_hotel: { here: 'To chyba tu.', sure: '…Nie. To na pewno tu.' },
    street_back: {
      q: 'Wracamy. Powiemy, że było zamknięte.',
      fired: 'Szef mnie za to wywali.', fired_a: 'Nas też. Dobra, chodź.',
      hour: 'Godzina i nas nie ma.', hour_a: 'Trzymam cię za słowo.',
      home: 'Też bym wolał do domu.', home_a: 'No to chodź, zanim zamarzniemy.',
    },
    fence_gate: { over: 'Przez płot.', cut: 'Tniemy siatkę.', back: 'Od tyłu, przez dostawy.' },
    fence_a: { cut: 'Kurwa… Nic mi nie jest.', lift: 'Podsadźcie dziadka.' },
    fence_c: { ask: 'Nie pytaj, skąd umiem.', locked: 'Ona w ogóle była zamknięta?' },
    // Act I, the beginning (docs/AKT-1.md ch. 1–4): the exact words of Szymon. Working texts; how to change them: docs/STATUS.md
    enter_hall: { draught: 'Przeciąg.', wind: 'Jaki przeciąg? Przecież nie wieje.', check: 'Sprawdźmy je.', leave: 'Zostaw. Do roboty.' },
    door_try: { hand: 'Szarpnij za klamkę', stuck: 'Stary mechanizm. Zaklinowało się na amen.' },
    door_tug: { hand: 'Szarpnij za klamkę' },
    window_plan: { window: 'Jest okno. Najwyżej wyjdziemy oknem.', work: 'Jebać to. Rozstawiamy kamery, a wyjście się znajdzie.' },
    hall_talk: {
      luxury: 'O kurwa. Ale luksus.',
      gold: { zbyszek: 'Tyle złota i ani jednego sprawnego grzejnika.', tomek: 'Kto to wszystko odkurzał?' },
      children: 'Tu zginęły dzieci. Dwa tygodnie temu.',
      home: 'Dobra. Robimy swoje i do domu.',
    },
    tape: {
      what: 'Kurwa! Co to jest?!',
      calm: 'Spokojnie. Podłożymy pod nagranie. Szef chciał duchów.',
      spray: 'A tym machniemy jakiś znak na ścianie. Pentagram albo coś.',
      no: { tomek: 'Ja tego nie maluję. I wy też nie powinniście.', ewa: 'Tu zginęły dzieci. Serio chcecie po tym mazać?' },
      paint: 'Malujemy. Taka robota.', leave: 'Nie. Bez tego.',
    },
    // who goes to the cellar: each takes it in their own way
    split: { ewa: 'Jasne. Samotna matka do piwnicy.', magda: 'Zawsze chciałam zobaczyć hotel od zaplecza.', tomek: '…Dobra. Tylko mówcie do mnie przez radio.', zbyszek: 'Trzydzieści jeden lat i znowu piwnica.' },
    // v0.9: the monitor in the base (SCENY.md 3, 4, 5 and a test of 13)
    computer_on: { hand: 'Włącz komputer' },
    program_on: { hand: 'Uruchom program' },
    cams_online: {
      k1: { ewa: 'Jedynka stoi. Powinieneś widzieć hol.', magda: 'Jedynka stoi. Hol w kadrze, złoto aż kapie.', zbyszek: 'Jedynka stoi, hol w kadrze. Ostrość taka, na jaką ten sprzęt pozwala.' },
      k2: { ewa: 'Dwójka patrzy prosto na wrota sali. Taśmę policyjną zostawiłam w spokoju.', tomek: 'Dwójka stoi, patrzy na wrota sali. Wolałbym, żeby patrzyła gdzie indziej.', magda: 'Dwójka patrzy prosto na wrota sali. Taśma policyjna gratis.', zbyszek: 'Dwójka stoi, patrzy prosto na wrota sali. Taśmy policyjnej nie ruszałem.' },
      k4: { ewa: 'Czwórka też stoi. Piwnica, kurz i nic więcej.', tomek: 'Czwórka też stoi. Piwnica jak piwnica. Powtarzam to sobie od schodów.', magda: 'Czwórka też stoi. Piwnica jak piwnica.', zbyszek: 'Czwórka też stoi. Kręciłem w gorszych piwnicach.' },
      k3: 'Trójka wisi. Pierwsze piętro, korytarz z pokojami.',
      visible: 'Sprawdź, czy mnie widać.',
      see: 'Widzę cię.', wave: 'Pomachaj.',
      good: { tomek: 'To dobrze. Głupio tu tak stać samemu.', magda: 'No i dobrze. Drugi raz się nie czeszę.', zbyszek: 'No. Całe życie za kamerą, a teraz przed.' },
      waving: { tomek: 'Macham. Jak na weselu u kuzyna.', magda: 'Macham. Pozdrawiam całą redakcję i pana kierownika.', zbyszek: 'Macham, macham. Trzydzieści jeden lat pracy i na co mi przyszło.' },
      sign: 'Znak wygląda jak prawdziwy.',
      watch: 'Czyli wszystkie cztery działają. Popatrz na nie chwilę, czy nic nie śnieży.',
    },
    first_unease: {
      again: 'Znowu przeciąg?',
      draught: '…Pewnie tak.',
      back: 'To przeciąg, wracaj.', stay: 'Zostań jeszcze chwilę, nagrywa się.', nothing: 'Nic nie widziałem.',
      coming: { tomek: 'Dobra. Idę na galerię, do mikrofonów.', magda: 'Już mnie tu nie ma. Idę na galerię, do mikrofonów.', zbyszek: 'Idę, szefie. Na galerię, do mikrofonów.' },
      staying: { tomek: 'Dobra. Chwilę. Tylko mów coś do mnie.', magda: 'Dobra, stoję. Ale jak mnie coś zje, to na twój rachunek.', zbyszek: 'Dobra, postoję. Ale chwilę, szefie. Nie dłużej.' },
      enough: { tomek: 'Wystarczy. Idę na galerię, do mikrofonów.', magda: 'Starczy tych atrakcji. Idę na galerię, do mikrofonów.', zbyszek: 'Starczy tego. Idę na galerię, do mikrofonów.' },
      ajar: { magda: 'Nie? To przetrzyj ekran, stoją otworem. Idę na galerię, do mikrofonów.', tomek: 'Nie? Przecież stoją otworem. Idę na galerię, do mikrofonów.', zbyszek: 'Nie? To przetrzyj ekran, bo stoją otworem. Idę na galerię, do mikrofonów.' },
    },
    // the cellar (AKT-1.md ch. 5–6)
    k4_snow: {
      snow: 'Piwnica śnieży. Ktoś musi ruszyć kabel.',
      turn: { ewa: 'Ja tam drugi raz nie schodzę. Twoja kolej.', magda: 'Ja tam drugi raz nie schodzę. Twoja kolej.', tomek: 'Ja tam drugi raz nie schodzę. Twoja kolej.', zbyszek: 'Ja tam drugi raz nie schodzę. Twoja kolej, szefie.' },
    },
    cable: { hand: 'Popraw kabel', picture: 'Jest obraz.' },
    wardrobe_open: { hand: 'Otwórz' },
    wardrobe_ask: {
      why: 'Po co otwierałeś tę szafę?',
      prints: 'Były tu ślady.', checking: 'Sprawdzam.',
      what_prints: 'Jakie ślady? Nic nie widzę.', faster: 'Sprawdzaj szybciej.',
      alone: 'Cały czas byłeś tam sam.',
    },
    // the tune behind the gates (AKT-1.md ch. 7)
    hall_song: {
      stop: 'Wyłącz to.', what: 'Co mam wyłączyć?', recorder: 'Magnetofon.', counter: 'To nie ja. Leży na ladzie.', damn: 'Co, kurwa…',
      too: { ewa: 'Ja też to słyszałam.', tomek: 'Ja też to słyszałem.' },
      pipes: 'Przesłyszeliście się. Stary budynek, rury.',
      insist: 'To było za tymi drzwiami.', doubt: 'Może i rury.',
    },
    tape_look: { hand: 'Magnetofon', off: 'Szpulki stoją. Lampka się nie świeci.' },
    // Everybody is afraid (AKT-1.md ch. 8–9)
    paper_seen: { what: 'Co tam leży? Pod wrotami.' },
    newspaper: { hand: 'Podnieś', put: 'Odłóż' },
    paper_call: { all: 'Wszyscy do holu. Natychmiast.', coming: 'Idę. Co się stało?' },
    whose_joke: {
      read: '„Najgorętsza noc karnawału”. Pierwszy stycznia.',
      joke: 'Czyj to głupi żart?',
      yours_zbyszek: 'Zbyszek, twój magnetofon. Twoja torba. Twoja gazeta?', yours_magda: 'Magda, twój magnetofon. Twoja torba. Twoja gazeta?',
      not_mine: { zbyszek: 'Torba moja. Gazeta nie. Z dzieci nie robię żartów.', magda: 'Torba moja. Gazeta nie. Z martwych dzieci nawet ja nie żartuję.' },
      you_sign: 'To ty, prawda? Znak na ścianie to też był twój pomysł.', you_plain: 'To ty, prawda? Nie chciałeś znaku, bo miałeś coś lepszego.',
      not_me: 'Nie ja.',
      insist: 'Mówiłeś, że śpiew szedł zza tych drzwi. A my ci wmawialiśmy rury.', doubt: 'Sam mówiłeś, że to rury. Rury nie roznoszą gazet.',
      burning: 'Patrzcie na zdjęcie. Tam już się pali.', who: 'Kto by zrobił zdjęcie w trakcie pożaru?',
      boss: 'To szef nas wkręca.', nobody: 'Nikt z nas tego nie zrobił.',
      fax: 'Szef faksu nie umie obsłużyć.', then_who: 'To kto?',
    },
    window_out: { out: 'Wychodzę. Oknem.' },
    boarded_window: {
      were_not: 'Tu nie było desek.', inside: 'Przybite. Od środka.', stuck: 'Ani drgną.', burnt: 'Osmalone. Jak z pożaru.',
      blood: 'Na klamce jest krew.',
      mine: { magda: 'Moja. Z płotu. Tylko że ja tej klamki nie dotykałam.', ewa: 'Moja. Z płotu. Tylko że ja tej klamki nie dotykałam.', tomek: 'Moja. Z płotu. Tylko że ja tej klamki nie dotykałem.' },
      wired: 'Przez szparę widać siatkę. Dziura jest zadrutowana.', our_hole: 'Przecież tamtędy weszliśmy.',
      delivery: 'Drzwi dostaw!', chain: 'Łańcuch. Od środka.',
    },
    embers: { hear: 'Słyszycie? Coś się pali.', below: 'Z dołu. Z piwnicy.', cams: 'Wracam do kamer. Ale nie w pojedynkę.', with_you: 'Idę z tobą. Na dół drugi raz nie zejdę.', behind: 'Idę za tobą.' },
    child_hands: { nothing: '…Mówiłeś, że nic tu nie ma.' },
    boiler_open: { hand: 'Otwórz' },
    cold_furnace: { cold: 'Zimny jak lód.', cold_me: 'Zimny jak lód.' },
    ballroom_open: {
      open: 'Drzwi od sali balowej są otwarte.', nobody: 'Nikt ich nie otwierał.',
    },
    gates_rewind: { rewind: 'Cofnij nagranie. Sam zobacz.' },
    gates_seen: { nobody: 'Otwierają się same. Nikogo przy nich nie ma.', paper_gone: 'Gazety też już nie ma.', exit: 'Sala ma z tyłu wyjście ewakuacyjne.' },
    ballroom_walk: { together: 'Idziemy razem. Nikt sam.', stay: 'Ja zostaję przy kamerach.' },
    ballroom_alone: { wait: 'Czekaj na nas. Z tyłu sali jest wyjście ewakuacyjne.' },
    ballroom_dolls: { what: 'Co tu się, kurwa, dzieje?', kids: 'To są te dzieci z gazety.', only: 'To lalki. To tylko lalki.' },
    fire_exit: { shoulder: 'Pchnij barkiem', kick: 'Kopnij', call: 'Zawołaj kogoś do pomocy', help: 'Pomóż mi.', welded: 'Zaspawane. Ktoś je zaspawał.' },
    balloon: { who: 'On go trzymał. Kto to zrobił?', react: REACT, react_too: REACT, noise: 'Co się tam dzieje? Na dwójce mam sam śnieg.' }, // everybody in their own way
    doll_turned: { she: 'Ta księżniczka… Wcześniej patrzyła w drugą stronę.' },
    guestbook: {
      hand: 'Księga gości',
      last: 'Ostatni wpis: 31 grudnia 1999. „Wycieczka szkolna, bal karnawałowy, 24 osoby”.',
      below: 'Pod spodem ktoś dopisał dziecięcym pismem: „Wrócimy”.',
    },
  },
  street: { phone: 'TELEFON' }, // painted on the phone box
  // The office of the prologue: ✋ on the things on the desk, and what is written on them (officemaker.js)
  office: {
    touch: { ash: 'Strzepnij popiół', papers: 'Przejrzyj papiery', note: 'Kartka od córki', screen: 'Popatrz na monitor' },
    note: ['Tato,', 'pamiętasz', 'o piątku?'], // drawn letter by letter: a new letter needs its strokes in handwriting.js
    month: 'STYCZEŃ 2000', folder: 'TECZKA',
    chart: { title: 'OGLĄDALNOŚĆ', sub: 'tydzień 2 · dane w %', pen: 'CO TO JEST?!', rows: [['Powtórka serialu', 19.4], ['Teleturniej', 17.8], ['Wiadomości TV.pl', 6.2, true], ['Pogoda', 11.3]] },
    screen: {
      plan: 'RAMÓWKA PT 14.01.2000', keys: 'F1 Pomoc   F10 Koniec',
      rows: [['17:00 Teleturniej', 'ok'], ['18:00 Serial', 'ok'], ['19:00 Reportaż', 'BRAK'], ['19:30 Pogoda', 'ok'], ['20:00 Film', 'ok']],
      staff: 'PRACOWNICY', duty: 'DYŻUR PIĄTEK', keys2: 'Enter Teczka   F10 Koniec',
      // close up, on the whole phone (computer.js)
      team: 'EKIPA', going: 'JEDZIE', full: 'Ekipa w komplecie', file: 'TECZKA', list: '◀\uFE0E LISTA', call: '☎\uFE0E ZADZWOŃ', up: 'ODSUŃ SIĘ',
    },
    // The files of the staff: post = on the list, job = in the file, facts = one line each, pencil = written by hand (pen: true = with a pen;
    // a new letter needs its strokes in handwriting.js), no = the word on the list when this person does not go
    files: {
      ewa: {
        post: 'montaż', job: 'montażystka', pencil: 'nie bierz jej tam',
        facts: ['Samotna matka.', 'Spóźnienia: 11', ...['06.09', '14.09', '29.09', '11.10', '19.10', '02.11', '15.11', '24.11', '03.12', '13.12', '21.12'].map((d) => `${d} dziecko`)],
      },
      magda: { post: 'asystentka', job: 'asystentka', pencil: 'druga szansa, ostatnia', pen: true, facts: ['1996–1998: sekretariat', '1998–1999: przerwa, bez wyjaśnienia', 'od 10.1999: znowu w TV.pl'] },
      tomek: { post: 'technik', job: 'technik', no: 'NIE JEDZIE', facts: ['Prośby o zaliczkę: 3', '03.1999 leczenie matki: ODMOWA', '08.1999 leczenie matki: ODMOWA', '12.1999 leczenie matki: ODMOWA'] },
      zbyszek: { post: 'operator', job: 'operator', facts: ['Staż pracy: 31 lat', 'Do emerytury: 1 rok', 'Nagana: alkohol'] },
      pawel: { post: 'dźwięk', job: 'dźwiękowiec', no: 'CHORY', facts: ['Oceny roczne: 5, 5, 5', 'Najlepsze w całym dziale.'] },
    },
  },
  lost: 'Obraz zgasł. Gra jest zapisana.\nDotknij, żeby wrócić',
  noWebgl: 'Ta przeglądarka nie uruchomi gry (brak WebGL 2). Spróbuj w nowszej przeglądarce albo na innym urządzeniu.',
  signs: { exit: 'WYJŚCIE', police: 'POLICJA', band: 'UKF', stereo: 'stereo', station: 'TV.pl' }, // painted on things (textures.js)
  menu: {
    title: 'NOC OTWARCIA',
    insert: 'WŁÓŻ KASETĘ',
    newTape: 'NOWA TAŚMA',
    settings: 'USTAWIENIA',
    dark: 'Zagraj w ciemnym pokoju, w słuchawkach.',
    calibrate: 'Ustaw jasność tak, żeby znak był ledwo widoczny.',
    brightness: 'Jasność',
    play: 'GRAJ', skip: 'POMIŃ PROLOG',
    back: 'WRÓĆ',
    load: 'WCZYTAJ KASETĘ',
    cont: (n, clock) => `KONTYNUUJ (KASETA ${n} · ${clock})`,
    chooseNew: 'WYBIERZ KASETĘ DO NAGRANIA',
    chooseLoad: 'WYBIERZ KASETĘ',
    slot: (n) => `KASETA ${n}`,
    empty: 'pusta',
    ended: 'koniec pierwszej połowy',
    overwrite: (n) => `KASETA ${n}: NAGRAĆ OD NOWA? STUKNIJ JESZCZE RAZ`,
    slotInfo: (clock, sights) => `${clock} · obejrzane ${sights}`,
  },
  // The monitor of the four cameras (monitor.js)
  monitor: {
    sit: 'Usiądź przed monitorem', up: 'WSTAŃ',
    cams: { k1: 'K1 HOL', k2: 'K2 WROTA', k3: 'K3 PIĘTRO 1', k4: 'K4 PIWNICA', k2_attic: 'K2 STRYCH' },
    dates: ['14.01.2000', '15.01.2000'], // before and after midnight
    off: 'BRAK SYGNAŁU', dead: 'BRAK OBRAZU',
    live: '● TERAZ', play: '▶ NAGRANIE', back: '◀◀ COFANIE', forward: '▶▶ DALEJ', now: 'TERAZ',
    rewind: 'Cofnij', ahead: 'Do przodu', // read aloud by phones, for the ◀◀ ▶▶ buttons
  },
  labels: { radio: 'Krótkofalówka', hint: 'Podpowiedź', pause: 'Pauza' },
  pause: { title: '❚❚ PAUZA', resume: '▶ WZNÓW', settings: 'USTAWIENIA', quit: '⏏ MENU GŁÓWNE (zapisuje)', quitSure: '⏏ NA PEWNO? STUKNIJ JESZCZE RAZ' },
  settings: { title: 'USTAWIENIA', sensitivity: 'Czułość rozglądania', brightness: 'Jasność', volume: 'Głośność', subs: 'Napisy', subsSizes: ['małe', 'średnie', 'duże'], back: 'WRÓĆ' },
  newspaper: { head: 'Najgorętsza noc karnawału', date: '1 stycznia 2000', caption: 'Dzieci bawiły się do samego końca.' }, // the front page (fearmaker.js)
  ending: { title: 'Ciąg dalszy nastąpi…', stay: '▶ ZOSTAŃ W HOTELU', menu: '⏏ MENU' },
  // Tasks (objectives.js): one sentence at the top; hint = what "?" says after 2 minutes without progress.
  // A scene sets one with { task: 'id', at: 'spot' } and ends it with { done: 'id' }: add its text here under the same id.
  // {pietro}, {pietro kogo}, {pietro kim} = the name of whoever has this role tonight (forms: crew above)
  tasks: {
    street: { text: 'Idź z ekipą do hotelu', hint: 'Idź drogą przed siebie. Za blokami skręca w lewo, w stronę hotelu.' }, // the prologue
    up: 'w górę', down: 'w dół', // next to the arrow, when the way leads over stairs
    enter: { text: 'Wejdź do holu', hint: 'Idź przed siebie, przez wiatrołap do holu. Ekipa jest już w środku.' },
    door: { text: 'Sprawdź drzwi wejściowe', hint: 'Wróć do wiatrołapu, stań przed drzwiami i stuknij ✋.' },
    window: { text: 'Podejdź do okna', hint: 'Okno jest w holu, obok wiatrołapu. Ekipa na nie świeci.' },
    bag: { text: 'Podejdź do torby na ladzie', hint: 'Torba ze sprzętem stoi na ladzie recepcji, w holu po prawej od wejścia.' },
    sign: { text: 'Idź z ekipą pod ścianę', hint: 'Ekipa stoi w holu pod zachodnią ścianą, obok okna i sof.' },
    gather: { text: 'Wróć do ekipy', hint: 'Ekipa czeka na środku holu, przed wielkimi wrotami.' },
    cellar: { text: 'Wybierz, kto rozstawi kamerę w piwnicy', hint: 'Stuknij jedno z trzech imion. Pozostali podzielą się resztą.' },
    computer: { text: 'Włącz komputer w bazie', hint: 'Komputer to mały ekran na stole w pokoju za recepcją. Stań przed nim i stuknij ✋.' },
    program: { text: 'Uruchom program', hint: 'Stań przed komputerem na stole w pokoju za recepcją i stuknij ✋ jeszcze raz.' },
    monitor: { text: 'Usiądź przed monitorem', hint: 'Duży monitor stoi na stole w pokoju za recepcją. Stań przed nim i stuknij ✋.' },
    watch: { text: 'Obserwuj kamery', hint: 'Usiądź przed monitorem w pokoju za recepcją i popatrz na wszystkie cztery obrazy.' },
    cable: { text: 'Popraw kabel kamery w piwnicy', hint: 'Wstań od monitora i przejdź przez hol do klatki służbowej. Zejdź na sam dół. Kamera wisi w rogu magazynu: stań pod nią i stuknij ✋.' },
    prints: { text: 'Zobacz, dokąd prowadzą ślady', hint: 'Mokre ślady na podłodze magazynu kończą się przy szafie. Stań przed nią i stuknij ✋.' },
    go_up: { text: 'Wróć na górę', hint: 'Wyjdź z magazynu na klatkę służbową i wejdź po schodach do holu.' },
    song: { text: 'Sprawdź, skąd ta melodia', hint: 'Słychać ją w holu, od strony wielkich wrót. Podejdź do nich.' },
    back_base: { text: 'Wróć do monitora', hint: 'Pokój z monitorem jest za ladą recepcji.' },
    paper: { text: 'Zobacz, co leży pod wrotami', hint: 'Wyjdź z pokoju za recepcją do holu i podejdź do wielkich wrót. Stań nad gazetą i stuknij ✋.' },
    crew: { text: 'Poczekaj na ekipę', hint: 'Ekipa idzie do holu, pod wielkie wrota.' },
    window2: { text: 'Idź z ekipą do okna', hint: 'Okno jest w holu, obok wiatrołapu. Ekipa już tam idzie.' },
    fire: { text: 'Sprawdź, co się pali w piwnicy', hint: 'Zejdź klatką służbową do piwnicy. Światło bije spod drzwi w głębi magazynu, po lewej od wejścia. Stań przed nimi i stuknij ✋.' },
    furnace: { text: 'Zajrzyj do kotłowni', hint: 'Drzwi są otwarte. Podejdź do pieca.' },
    ballroom: { text: 'Idź z ekipą do sali balowej', hint: 'Wielkie wrota są w holu, na wprost wejścia, między schodami. Teraz stoją otworem.' },
    exit: { text: 'Dojdź do wyjścia za kurtyną', hint: 'Na scenę wchodzi się schodkami z prawej strony. Drzwi są za kurtyną, na samym środku.' },
    leave: { text: 'Wyjdź z sali', hint: 'Wróć tą samą drogą: schodki, między lalkami, wrota.' },
    back_crew: { text: 'Wróć do reszty', hint: 'Reszta ekipy jest w pokoju za recepcją. Wyjdź na klatkę służbową i wejdź po schodach do holu.' },
    rewind: { text: 'Cofnij nagranie z kamery K2', hint: 'Usiądź przed monitorem, stuknij obraz K2 i przytrzymaj ◀◀. Puść, gdy wrota będą zamknięte, i patrz.' },
  },
  // Sights of Act I (sights.js): they come one by one as tasks; go up close and look for a second. title = shown after ✓
  sights: {
    base: { task: 'Rozstaw sprzęt w pokoju za recepcją', title: 'Pokój za recepcją', hint: 'Drzwi są za ladą recepcji. Wejdź i podejdź do stołu z monitorem.' },
  },
  // Radio messages (data in src/content/scenes.js, RADIO): PL.radio.<message id>.<key>. Player answers too.
  // Crew (POSTACIE.md): Ewa = {BAZA} rational, short; Magda = {PIWNICA} dark humour, nothing moves her;
  // Tomek = {PIĘTRO} quiet, polite, explains everything away, does not want to be here. Zbyszek = whoever is missing: slow, dry, no illusions.
  // Nobody believes in ghosts.
  radio: {
    listen: '▶ Posłuchaj',
    answer: '🎙 Odpowiedz',
    ballroomEnter: { clapping: 'Słyszysz? Ktoś na dole klaszcze. Jedna osoba, powoli. To ty?' },
    bell: {
      bell: 'Coś u ciebie dzwoniło. Taki dzwonek jak w recepcji. Powiedz, że to ty.',
      me: 'To ja. Zahaczyłem o ladę.',
      not_me: 'Nie ja. Byłem po drugiej stronie holu.',
      calm: { ewa: 'To dobrze. Mam dość wrażeń jak na jeden wieczór.', tomek: 'Aha. To dobrze. Tak tylko pytałem.', magda: 'No i super. Bo już miałam się zacząć bać.', zbyszek: 'No to dobrze. Bo już myślałem, że ktoś chce się zameldować.' },
      rat: { ewa: 'Aha. To przeciąg. Takie dzwonki są lekkie.', tomek: 'Nie ty? To pewnie przeciąg. Prawda?', magda: 'Aha. To pewnie szczur z talentem.', zbyszek: 'Aha. No to przeciąg. Dzwonki są lekkie.' },
    },
    footsteps: { steps: { magda: 'Pod podłogą coś chodzi. Ciężko. Albo rury, albo kierownik zmiany.', tomek: 'Pod podłogą coś chodzi. Ciężko. To pewnie rury, prawda? Stare hotele tak mają.', zbyszek: 'Pod podłogą coś chodzi. Ciężko. Rury. W takich budynkach to zawsze rury.' } },
    cut2339: { room214: 'Słuchaj… tu na górze, pod dwieście trzy, pali się światło. Ktoś tam jest. Słyszę telewiz' },
    after2340: { how: 'Jak idzie? Dużo ci zostało?' },
    midnight: { ten: 'Za dziesięć północ. Kończ i wracaj do recepcji.', midnight: { ewa: 'Zaraz północ. O tej porze normalni ludzie śpią.', tomek: 'Zaraz północ. Może już byśmy się zwijali?', magda: 'Zaraz północ. Wyskoczy facet z siekierą i będzie po oglądalności.', zbyszek: 'Zaraz północ. Porządni ludzie śpią, a my pilnujemy kabli.' } },
    wrapUp: { wrap: 'Na dziś mamy dość. Wracaj do holu, zwijamy się.' },
    idle1: { sober: 'Rok temu nie przesiedziałabym takiej nocy na trzeźwo. Patrz, jaki postęp.' },
    idle2: { daylight: 'Kto wymyślił robić to w nocy? W dzień ten hotel byłby po prostu brzydki.' },
    idle3: { mum: 'Mama pytała, czemu biorę nocki. Powiedziałem, że płacą podwójnie. Nie powiedziałem gdzie.' },
    idle4: { retire: 'Został mi rok do emerytury. Myślałem, że w tym ostatnim roku to już będą same teleturnieje.' },
  },
  hintTouch: 'Lewy kciuk: chodzenie · Prawy kciuk: rozglądanie',
  hintOffice: 'Przesuń palcem, żeby się rozejrzeć', hintOfficeDesktop: 'Kliknij, by sterować myszą · E: ręka · 1–3: odpowiedzi · P: pauza',
  hintDesktop: 'Kliknij, by sterować myszą · WASD: ruch · Shift: bieg · E: ręka · 1–3: odpowiedzi · R: radio · H: podpowiedź · P: pauza',
  debug: {
    fog: 'Mgła',
    flashlight: 'Latarka',
    bright: 'Jasno',
    close: 'Zamknij',
    office: { office_fire: 'P1 biuro', office_phone: 'P2 telefon', office_crew: 'P3 ekipa' }, street: { start: 'P5 ulica', corner: 'P5 zakręt', gate: 'P6 brama' }, hall: { entrance: 'A1 wejście', bag: 'A1 torba', split: 'A1 podział', cameras: 'A1 kamery', k3: 'A1 K3', snow: 'A1 śnieżenie', cable: 'A1 kabel', wardrobe: 'A1 szafa', smoke: 'A1 papieros', song: 'A1 śpiew', paper: 'A1 gazeta', joke: 'A1 kłótnia', window: 'A1 okno', fire: 'A1 ogień', boiler: 'A1 kotłownia', gates: 'A1 wrota', ballroom: 'A2 sala', exit: 'A2 drzwi', balloon: 'A2 balon', leave: 'A2 wyjście' }, crew: 'Skład', hotel: 'Hotel (początek)',
    tools: 'Narzędzia',
    log: 'Dziennik',
    copy: 'Kopiuj raport',
    copied: 'Skopiowano ✓',
    copyFail: 'Zaznacz i skopiuj ręcznie',
    tapMap: 'stuknij mapę = teleport',
    cooldown: 'Straszak teraz',
    scene: '▶ Scena',
    choose: (n) => `Wybór ${n}`,
    flag: 'Ustaw flagę',
    clock: 'Zegar +10 min',
    floors: ['Piwnica', 'Parter', 'Piętro 1', 'Piętro 2', 'Strych'], // in the order of FLOORS (legend.js)
    dollHead: 'Lalka: głowa', dollBalloon: 'Lalka: balon', dollHall: 'Lalka: do holu', dollBoard: 'Lalka: deska',
    gatesLook: (look) => `Wygląd wrót: ${look}`,
    doors: { gates: 'Wrota sali', balcony: 'Balkon', wardrobe: 'Szafa', front: 'Drzwi główne', room101: 'Pokój 101', boiler: 'Kotłownia' },
    monitor: 'Monitor', attic: 'K2 na strych', cam: (id, s) => `${id.toUpperCase()}: ${{ live: 'działa', snow: 'śnieży', dead: 'zgasła' }[s] || 'brak sygnału'}`,
  },
};
