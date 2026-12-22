// All in-game Polish text lives here.
export const PL = {
  rotate: 'Obróć telefon',
  // The crew: characters 1–3 from POSTACIE.md. Working names [propozycja, DO-DECYZJI.md nr 31]: change them only here.
  crew: { p1: 'Ewa', p2: 'Magda', p3: 'Tomek' },
  // Who speaks (subtitle "Name: text"): roles in the hotel, fixed 1–2–3 for now (DECYZJE.md): baza = 1, piwnica = 2, pietro = 3
  get names() { return { ty: 'Ty', boss: 'Szef', baza: this.crew.p1, piwnica: this.crew.p2, pietro: this.crew.p3 }; },
  // Scene texts: PL.scenes.<scene id>.<key> (src/content/scenes.js)
  scenes: {
    hear: { q: 'Też to słyszysz? Na dole. Jakby ktoś puścił muzykę.', yes: 'Słyszę. Za drzwiami sali.', no: 'Nic nie słyszę.' },
    hear_yes: { record: 'Postawimy pod wrotami kamerę. Jak coś tam gra, będzie na taśmie.' },
    hear_no: { still: '…Bo ja dalej słyszę. Teraz bliżej. Jakby przy moim uchu.' },
    // v0.7 demo: Tomek is tired, polite and explains everything away (POSTACIE.md); nothing supernatural in his mouth
    demo_meet: { down: 'Schodzę, jak mówiłeś. Idę do recepcji, tam się spotkamy.' },
    demo_bar: {
      power: 'W jadalni, za barem, buczy lodówka, czyli gdzieś jest prąd. Pójdę zobaczyć, ty rozglądaj się dalej.',
      glasses: 'Jestem przy barze. Na ladzie stoją dwie szklanki herbaty. Jeszcze letnie. Pewnie stróż tu nocuje. Wracać, czy przyjdziesz?',
      back: 'Wracaj do recepcji.',
      wait: 'Czekaj, idę do ciebie.',
      coming: 'Dobra, wracam. Szklanki zostawiam, niech stróż ma.',
      here: 'Jestem. Nikogo tam nie było. Tylko te szklanki.',
      knocking: 'Czekam. Będę pukał w ladę, idź na dźwięk.',
    },
    demo_follow: { see: 'Widzisz? Dwie szklanki. Ktoś tu siedział przed nami, pewnie stróż na obchodzie. Chodź, wracamy.' },
    demo_end: { stay: 'Zostanę przy recepcji. Jakby co, jestem na kanale.' },
    guestbook: {
      hand: 'Księga gości',
      last: 'Ostatni wpis: 31 grudnia 1999. „Wycieczka szkolna, bal karnawałowy, 24 osoby”.',
      below: 'Pod spodem ktoś dopisał dziecięcym pismem: „Wrócimy”.',
      again: 'Dalej nic nie słyszysz?',
    },
  },
  lost: 'Obraz zgasł. Gra jest zapisana.\nDotknij, żeby wrócić',
  noWebgl: 'Ta przeglądarka nie uruchomi gry (brak WebGL 2). Spróbuj w nowszej przeglądarce albo na innym urządzeniu.',
  signs: { exit: 'WYJŚCIE', police: 'POLICJA' }, // painted on things (textures.js)
  menu: {
    title: 'NOC OTWARCIA',
    insert: 'WŁÓŻ KASETĘ',
    newTape: 'NOWA TAŚMA',
    settings: 'USTAWIENIA',
    dark: 'Zagraj w ciemnym pokoju, w słuchawkach.',
    calibrate: 'Ustaw jasność tak, żeby znak był ledwo widoczny.',
    brightness: 'Jasność',
    play: 'GRAJ',
    back: 'WRÓĆ',
    load: 'WCZYTAJ KASETĘ',
    cont: (n, clock) => `KONTYNUUJ (KASETA ${n} · ${clock})`,
    chooseNew: 'WYBIERZ KASETĘ DO NAGRANIA',
    chooseLoad: 'WYBIERZ KASETĘ',
    slot: (n) => `KASETA ${n}`,
    empty: 'pusta',
    ended: 'koniec Aktu I',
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
  ending: { title: 'Ciąg dalszy nastąpi…', stats: (s) => `Obejrzane miejsca: ${s}`, menu: '⏏ MENU' },
  // Tasks (objectives.js): one sentence at the top; hint = what "?" says after 2 minutes without progress.
  // A scene sets one with { task: 'id', at: 'spot' } and ends it with { done: 'id' }: add its text here under the same id.
  tasks: {
    up: 'w górę', down: 'w dół', // next to the arrow, when the way leads over stairs
    demo_reception: { text: 'Podejdź do Tomka przy recepcji', hint: 'Recepcja to długa lada w holu, po prawej od wejścia. Tomek stoi przy niej z latarką.' },
    demo_wait: { text: 'Zaczekaj na Tomka przy recepcji', hint: 'Tomek wraca z jadalni. Stań przy recepcji, w holu po prawej od wejścia.' },
    demo_bar: { text: 'Idź do Tomka do baru', hint: 'Bar jest w jadalni. Do jadalni wchodzi się z holu, szerokim przejściem po prawej, za recepcją. Tomek puka w ladę.' },
    demo_back: { text: 'Wróć z Tomkiem do recepcji', hint: 'Recepcja jest w holu, po prawej od wejścia. Tomek idzie za tobą.' },
  },
  // Sights of Act I (sights.js): they come one by one as tasks; go up close and look for a second. title = shown after ✓
  sights: {
    door: { task: 'Obejrzyj drzwi wejściowe od środka', title: 'Drzwi wejściowe', hint: 'Wróć do wiatrołapu przy wejściu, podejdź do drzwi i chwilę na nie popatrz.' },
    reception: { task: 'Obejrzyj recepcję', title: 'Recepcja', hint: 'Recepcja to długa lada w holu, po prawej od wejścia. Podejdź i popatrz na dzwonek na ladzie.' },
    clock: { task: 'Obejrzyj zegar w holu', title: 'Zegar w holu', hint: 'Zegar stoi w holu przy lewej ścianie, za lewymi schodami. Podejdź i popatrz na tarczę.' },
    bar: { task: 'Obejrzyj bar w jadalni', title: 'Bar', hint: 'Do jadalni wchodzi się z holu, szerokim przejściem po prawej, za recepcją. Podejdź do lady baru i popatrz na nią.' },
    base: { task: 'Obejrzyj pokój za recepcją', title: 'Pokój za recepcją', hint: 'Drzwi są za ladą recepcji. Można też wejść od kuchni: z jadalni na prawo. Podejdź do stołu z monitorem.' },
    ballroom: { task: 'Zajrzyj do sali balowej', title: 'Sala balowa', hint: 'Wielkie wrota są w holu, na wprost wejścia, między schodami. Wejdź i popatrz na lalki na środku sali.' },
  },
  // Radio messages (data in src/content/scenes.js, RADIO): PL.radio.<message id>.<key>. Player answers too.
  // Crew (POSTACIE.md): Ewa = {BAZA} rational, short; Magda = {PIWNICA} dark humour, nothing moves her;
  // Tomek = {PIĘTRO} quiet, polite, explains everything away, does not want to be here. Nobody believes in ghosts.
  radio: {
    listen: '▶ Posłuchaj',
    answer: '🎙 Odpowiedz',
    afterEntrance: {
      inside: 'Jesteś w środku? Dobra. My jeszcze nosimy sprzęt z vana. Rozejrzyj się, na nas nie czekaj.',
      cables: 'Czterdzieści metrów kabla i ani jednego gniazdka. Uwielbiam tę robotę.',
      hello: 'Halo? Słychać mnie? Jestem na pierwszym piętrze, na galerii nad holem. Rozkładam mikrofony. Zimno tu jak w kościele.',
      come_down: 'Zejdź do holu. Nie łaź tam sam.',
      stay: 'Dobra. Rozkładaj dalej.',
      later: 'Dobra, tylko skończę tutaj. Dziesięć minut.',
      ok: 'Jasne. Jakby co, jestem na kanale.',
    },
    firstLook: { first: 'I jak tam na dole? Tylko bez biegania, mamy całą noc.' },
    ballroomEnter: { clapping: 'Słyszysz? Ktoś na dole klaszcze. Jedna osoba, powoli. To ty?' },
    bell: {
      bell: 'Coś u ciebie dzwoniło. Taki dzwonek jak w recepcji. Powiedz, że to ty.',
      me: 'To ja. Zahaczyłem o ladę.',
      not_me: 'Nie ja. Byłem po drugiej stronie holu.',
      calm: 'No i super. Bo już miałam się zacząć bać.',
      rat: 'Aha. To pewnie szczur z talentem.',
    },
    footsteps: { steps: 'Pod podłogą coś chodzi. Ciężko. To pewnie rury, prawda? Stare hotele tak mają.' },
    cut2339: { room214: 'Słuchaj… tu na górze, pod dwieście trzy, pali się światło. Ktoś tam jest. Słyszę telewiz' },
    after2340: { how: 'Jak idzie? Dużo ci zostało?' },
    midnight: { ten: 'Za dziesięć północ. Kończ i wracaj do recepcji.', midnight: 'Północ. Zaraz wyskoczy facet z siekierą i będzie po oglądalności.' },
    wrapUp: { wrap: 'Na dziś mamy dość. Wracaj do holu, zwijamy się.' },
    idle1: { sober: 'Rok temu nie przesiedziałabym takiej nocy na trzeźwo. Patrz, jaki postęp.' },
    idle2: { daylight: 'Kto wymyślił robić to w nocy? W dzień ten hotel byłby po prostu brzydki.' },
    idle3: { mum: 'Mama pytała, czemu biorę nocki. Powiedziałem, że płacą podwójnie. Nie powiedziałem gdzie.' },
  },
  hintTouch: 'Lewy kciuk: chodzenie · Prawy kciuk: rozglądanie',
  hintDesktop: 'Kliknij, by sterować myszą · WASD: ruch · Shift: bieg · E: ręka · 1–3: odpowiedzi · R: radio · H: podpowiedź · P: pauza',
  debug: {
    fog: 'Mgła',
    flashlight: 'Latarka',
    bright: 'Jasno',
    close: 'Zamknij',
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
    gatesLook: (look) => `Wygląd wrót: ${look}`,
    doors: { gates: 'Wrota sali', balcony: 'Balkon', wardrobe: 'Szafa', front: 'Drzwi główne', room101: 'Pokój 101' },
    monitor: 'Monitor', attic: 'K2 na strych', cam: (id, s) => `${id.toUpperCase()}: ${{ live: 'działa', snow: 'śnieży', dead: 'zgasła' }[s] || 'brak sygnału'}`,
  },
};
