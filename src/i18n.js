// Spanish and English text. Spanish is the default unless the browser asks for another language.
const S = {
  es: {
    subtitle: 'Atrapa Chispas. Aprende electrónica.',
    newGame: 'Nueva partida',
    continue: 'Continuar',
    lang: 'Idioma: Español',
    pressStart: 'Pulsa Enter o toca para jugar',
    madeFor: 'Hecho para NERDCONF Merry Shipmas',
    signText: ['PUEBLO OHM', 'Al sur, la hierba alta. Ahí viven Chispas salvajes.'],
    doorClosed: ['Está cerrado. Parece que nadie está en casa.'],
    labClosed: ['El laboratorio de Profe Volta. Pronto abrirá sus puertas.'],
    grassBefore: ['Algo brilla entre la hierba...', 'Mejor habla primero con Profe Volta, frente al laboratorio.'],
    voltaIntro: [
      '¡Hola! Soy Profe Volta, la batería más vieja de Pueblo Ohm.',
      'Aquí las piezas electrónicas cobran vida. Las llamamos Chispas.',
      'Te presento a Ohmito, una resistencia. Él controla cuánta corriente pasa.',
      'Tu primera misión: atrapa una Lumi en la hierba alta del sur.',
      'Las Lumis son LEDs. Si les das demasiada corriente, se queman. Si les das muy poca, no encienden.',
      'Elige la resistencia justa para que brillen bien. Si te atascas, pídeme una pista.',
    ],
    voltaWaiting: ['La hierba alta está al sur del pueblo. ¡Busca una Lumi!'],
    voltaDone: (n) => [
      `¡Atrapaste ${n === 1 ? 'tu primera Lumi' : n + ' Lumis'}! Ya entiendes la ley de Ohm mejor que muchos.`,
      'Cada color de Lumi pide un voltaje distinto. Intenta atrapar los tres colores.',
      'Dicen que Amperia, una rival muy fuerte, ronda el Bosque Serie-Paralelo. Pronto abriremos el camino.',
    ],
    hudTeam: (n) => `Lumis: ${n}`,
    hudMission: 'Misión: atrapa una Lumi',
    hudMissionDone: 'Misión cumplida',
    wild: (c) => `¡Una Lumi ${c} salvaje apareció!`,
    colors: { red: 'roja', green: 'verde', blue: 'azul' },
    battery: 'Batería',
    ledVf: (vf) => `LED: necesita ${vf} V`,
    current: (ma) => `Corriente: ${ma}`,
    pickR: 'Elige la resistencia',
    connect: 'Conectar',
    hint: 'Pista',
    flee: 'Huir',
    tries: (n) => `Intentos: ${n}`,
    keys: '← → cambia la resistencia · Enter conecta · H pista',
    hints: (h) => [
      `¿Cuánto voltaje le sobra a la resistencia después de que el LED toma sus ${h.vf} V?`,
      `A la resistencia le quedan ${h.volts} − ${h.vf} = ${h.spare} V. Una Lumi feliz quiere unos ${h.ma} mA.`,
      `R = V / I = ${h.spare} V ÷ 0,015 A ≈ ${h.ideal} Ω. El valor comercial que mejor sirve es ${h.best} Ω.`,
    ],
    noMoreHints: 'Ya te di todas mis pistas. ¡Tú puedes!',
    out: {
      burnt: '¡Puf! Demasiada corriente: el LED se quemó. La Lumi se asustó.',
      hot: 'Brilla muchísimo y se calienta. A la Lumi no le gusta. Prueba con más resistencia.',
      dim: 'Apenas brilla. Necesita un poco más de corriente: prueba con menos resistencia.',
      off: 'No enciende. Hay tan poca corriente que el LED ni se entera.',
      capture: '¡Brilla perfecto! La Lumi se unió a tu equipo.',
    },
    perfect: '¡Sin pistas! Ganaste una estrella.',
    fled: 'La Lumi se cansó y se escondió en la hierba.',
    fledByChoice: 'Saliste corriendo. ¡Vuelve cuando quieras!',
  },
  en: {
    subtitle: 'Catch Sparks. Learn electronics.',
    newGame: 'New game',
    continue: 'Continue',
    lang: 'Language: English',
    pressStart: 'Press Enter or tap to play',
    madeFor: 'Made for NERDCONF Merry Shipmas',
    signText: ['OHM TOWN', 'Tall grass to the south. Wild Sparks live there.'],
    doorClosed: ["It's locked. Nobody seems to be home."],
    labClosed: ["Profe Volta's lab. It will open its doors soon."],
    grassBefore: ['Something glows in the grass...', 'Better talk to Profe Volta first, in front of the lab.'],
    voltaIntro: [
      "Hi! I'm Profe Volta, the oldest battery in Ohm Town.",
      'Here, electronic parts come alive. We call them Sparks.',
      'Meet Ohmito, a resistor. He controls how much current flows.',
      'Your first mission: catch a Lumi in the tall grass to the south.',
      "Lumis are LEDs. Too much current burns them. Too little and they won't light up.",
      "Pick the right resistor so they shine just right. If you get stuck, ask me for a hint.",
    ],
    voltaWaiting: ['The tall grass is south of town. Go find a Lumi!'],
    voltaDone: (n) => [
      `You caught ${n === 1 ? 'your first Lumi' : n + ' Lumis'}! You already get Ohm's law better than most.`,
      'Each Lumi colour needs a different voltage. Try to catch all three colours.',
      'They say Amperia, a tough rival, roams the Series-Parallel Forest. We will open the path soon.',
    ],
    hudTeam: (n) => `Lumis: ${n}`,
    hudMission: 'Mission: catch a Lumi',
    hudMissionDone: 'Mission complete',
    wild: (c) => `A wild ${c} Lumi appeared!`,
    colors: { red: 'red', green: 'green', blue: 'blue' },
    battery: 'Battery',
    ledVf: (vf) => `LED: needs ${vf} V`,
    current: (ma) => `Current: ${ma}`,
    pickR: 'Pick the resistor',
    connect: 'Connect',
    hint: 'Hint',
    flee: 'Run',
    tries: (n) => `Tries: ${n}`,
    keys: '← → change resistor · Enter connects · H hint',
    hints: (h) => [
      `How much voltage is left for the resistor after the LED takes its ${h.vf} V?`,
      `The resistor gets ${h.volts} − ${h.vf} = ${h.spare} V. A happy Lumi wants about ${h.ma} mA.`,
      `R = V / I = ${h.spare} V ÷ 0.015 A ≈ ${h.ideal} Ω. The best standard value is ${h.best} Ω.`,
    ],
    noMoreHints: "That's all my hints. You can do it!",
    out: {
      burnt: 'Poof! Too much current: the LED burnt out. The Lumi got scared.',
      hot: "Super bright and getting hot. The Lumi doesn't like it. Try more resistance.",
      dim: 'Barely glowing. It needs a bit more current: try less resistance.',
      off: "It won't light. So little current the LED doesn't even notice.",
      capture: 'Perfect glow! The Lumi joined your team.',
    },
    perfect: 'No hints! You earned a star.',
    fled: 'The Lumi got tired and hid in the grass.',
    fledByChoice: 'You ran away. Come back any time!',
  },
};

let lang = 'es';
export function initLang(saved) {
  if (saved && S[saved]) lang = saved;
  else lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  return lang;
}
export function setLang(l) { lang = l; }
export function getLang() { return lang; }
export function t(key, ...args) {
  const v = S[lang][key];
  return typeof v === 'function' ? v(...args) : v;
}
