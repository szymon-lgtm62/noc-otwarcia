// All in-game Polish text lives here.
export const PL = {
  rotate: 'Obróć telefon',
  poster: { title: 'CYRK NOCY', subtitle: 'WIELKIE OTWARCIE', date: '31.12.1989', place: 'GRAND HOTEL MEWA · SZTORMOWO' },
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
  },
  cam: {
    date: 'GRU 17 1999',
    empty: 'BATERIA WYCZERPANA',
    newBattery: 'NOWA BATERIA',
    pickedBattery: '+ BATERIA',
    camera: 'Kamera',
    rec: 'REC',
    nv: 'NV',
  },
  clowns: {
    names: { august: 'WESOŁY AUGUST', rudy: 'RUDY', pierrot: 'PAN PIERROT', luna: 'LUNA', maly: 'MAŁY', groszek: 'GROSZEK', bombel: 'BOMBEL' },
  },
  subs: {
    count: (n) => ({ 23: '…dwadzieścia trzy.', 24: '…dwadzieścia cztery?' })[n] || `…${n}.`,
  },
  end: { stop: '■ STOP', title: 'KONIEC TAŚMY', rewind: '◀◀ PRZEWIŃ TAŚMĘ' },
  hintTouch: 'Lewy kciuk: chodzenie · Prawy kciuk: rozglądanie',
  hintDesktop: 'Kliknij, by sterować myszą · WASD: ruch · Shift: bieg · C / prawy przycisk: kamera · lewy: REC · N: noktowizja',
  debug: {
    fog: 'Mgła',
    flashlight: 'Latarka',
    bright: 'Jasno',
    close: 'Zamknij',
    tapMap: 'stuknij mapę = teleport',
    act2: 'Akt II',
    hunt: 'Bombel: łowca',
    cooldown: 'Straszak teraz',
  },
};
