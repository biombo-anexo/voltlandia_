// Spanish and English text. Spanish is the default unless the browser asks for another language.
const S = {
  es: {
    subtitle: 'Atrapa Chispas. Aprende electrónica.',
    newGame: 'Nueva partida',
    continue: 'Continuar',
    lang: 'Idioma: Español',
    pressStart: 'Pulsa Enter o toca para jugar',
    madeFor: 'Hecho para NERDCONF Merry Shipmas',
    signText: (zone) => ({
      town: ['PUEBLO OHM', 'Al norte, el Bosque Ánodo. Al oeste, la Pradera Serie. Al este, el Lago Capacitor. Al sur, el Cerro Tesla.', 'Cada zona tiene sus propias Chispas. Mira el minimapa.'],
      forest: ['BOSQUE ÁNODO', 'Un bosque viejo y oscuro. En los claros vuelan las Chispérnagas: LEDs amarillos y verdes.', 'Las baterías del bosque son de 9 V.'],
      meadow: ['PRADERA SERIE', 'Flores sembradas en fila, una tras otra, como piezas en serie.', 'Entre el trigo y las flores viven los Floreleds: rojos, amarillos y violetas. Baterías de 5 V y 9 V.'],
      lake: ['LAGO CAPACITOR', 'Dos muelles paralelos, como las placas de un capacitor. Cruza el puente a la isla.', 'En los juncos nadan los Gemelux: dos LEDs en serie en un solo cuerpo. Baterías de 9 V y 12 V.'],
      hills: ['CERRO TESLA', 'Cuidado con las bobinas Tesla: chispean todo el tiempo.', 'Las Centellas son LEDs blancos que piden 3,2 V. Baterías de 12 V.', 'Al sureste, en la montaña, hay una cueva.'],
      cave: ['CUEVA TESLA', 'Aquí no llega el sol. Solo brillan los cristales y el musgo.', 'En el musgo se esconden los Cristalux, LEDs violetas y blancos. Y quizá algún Gemelux.', 'La salida está arriba, por donde entraste.'],
    })[zone || 'town'],
    zoneNames: { town: 'Pueblo Ohm', forest: 'Bosque Ánodo', meadow: 'Pradera Serie', lake: 'Lago Capacitor', hills: 'Cerro Tesla', cave: 'Cueva Tesla' },
    discovered: (z) => `¡Descubriste ${z}!`,
    zonesCount: (n) => `${n}/6 zonas`,
    compass: ['N', 'S', 'E', 'O'],
    doorClosed: ['Está cerrado. Parece que nadie está en casa.'],
    labClosed: ['El laboratorio de Profe Volta. Pronto abrirá sus puertas.'],
    grassBefore: ['Algo brilla entre la hierba...', 'Mejor habla primero con Profe Volta, frente al laboratorio.'],
    voltaIntro: (name) => [
      `¡Hola, ${name}! Soy Profe Volta, la batería más vieja de Pueblo Ohm.`,
      'Aquí las piezas electrónicas cobran vida. Las llamamos Chispas.',
      'Te presento a Ohmito, una resistencia. Él controla cuánta corriente pasa.',
      'Tu primera misión: atrapa una Lumi en la hierba alta del sur.',
      'Las Lumis son LEDs. Si les das demasiada corriente, se queman. Si les das muy poca, no encienden.',
      'Elige la resistencia justa para que brillen bien. Si te atascas, pídeme una pista.',
      'Y cuando quieras la teoría completa, abre mis Clases (arriba a la derecha, o tecla L). Al lado está tu Mochila (tecla I).',
    ],
    voltaWaiting: ['La hierba alta está al sur del pueblo. ¡Busca una Lumi!', 'Si quieres repasar cómo se elige la resistencia, abre mis Clases.'],
    voltaDone: (n, name) => [
      `¡Bien hecho, ${name}! Atrapaste ${n === 1 ? 'tu primera Lumi' : n + ' Lumis'}. Ya entiendes la ley de Ohm mejor que muchos.`,
      'Tu Lumi favorita te sigue a todas partes. Puedes cambiarla en la Mochila.',
      'Cada color de LED pide un voltaje distinto: el rojo 2 V, el azul 3 V, el violeta 3,4 V.',
      'Y no solo hay Lumis. En cada zona vive una especie de Chispa distinta: seis en total. ¿Las atrapas todas?',
      'Al norte el Bosque Ánodo, al oeste la Pradera Serie, al este el Lago Capacitor y al sur el Cerro Tesla. Dicen que en el cerro hay una cueva.',
      'El minimapa de arriba te muestra el norte y lo que ya exploraste.',
    ],
    hudTeam: (n, counts) => `Chispas: ${n} · ${Object.values(counts || {}).filter(Boolean).length}/6 especies`,
    hudMission: 'Misión: atrapa una Lumi',
    hudMissionDone: 'Misión cumplida',
    wild: (sp, c) => `¡Apareció ${sp === 'gemelux' || sp === 'crystalux' || sp === 'bloomled' ? 'un' : 'una'} ${S.es.speciesNames[sp]} ${S.es.colorFor(sp, c)} salvaje!`,
    colors: { red: 'roja', yellow: 'amarilla', green: 'verde', blue: 'azul', white: 'blanca', violet: 'violeta' },
    // Lumi, Chispérnaga and Centella are "ella"; Floreled, Gemelux and Cristalux are "él"
    colorFor: (sp, c) => (['gemelux', 'crystalux', 'bloomled'].includes(sp)
      ? { red: 'rojo', yellow: 'amarillo', green: 'verde', blue: 'azul', white: 'blanco', violet: 'violeta' }[c]
      : S.es.colors[c]),
    speciesNames: { lumi: 'Lumi', sparkfly: 'Chispérnaga', bloomled: 'Floreled', gemelux: 'Gemelux', zaplet: 'Centella', crystalux: 'Cristalux' },
    creatureName: (sp, c) => `${S.es.speciesNames[sp || 'lumi']} ${S.es.colorFor(sp || 'lumi', c)}`,
    twinNote: 'Tiene dos LEDs en serie: suma sus voltajes.',
    battery: 'Batería',
    ledVf: (vf, leds = 1, each = vf) => (leds > 1 ? `${leds} LEDs: ${each} V + ${each} V = ${vf} V` : `LED: necesita ${vf} V`),
    current: (ma) => `Corriente: ${ma}`,
    pickR: 'Elige la resistencia',
    connect: 'Conectar',
    hint: 'Pista',
    flee: 'Huir',
    tries: (n) => `Intentos: ${n}`,
    keys: '← → cambia la resistencia · Enter conecta · H pista',
    hints: (h) => [
      h.leds > 1
        ? `Este tiene ${h.leds} LEDs en serie. Entre los dos toman ${h.vfEach} + ${h.vfEach} = ${h.vf} V. ¿Cuánto le sobra a la resistencia?`
        : `¿Cuánto voltaje le sobra a la resistencia después de que el LED toma sus ${h.vf} V?`,
      `A la resistencia le quedan ${h.volts} − ${h.vf} = ${h.spare} V. Una Lumi feliz quiere unos ${h.ma} mA.`,
      `R = V / I = ${h.spare} V ÷ 0,015 A ≈ ${h.ideal} Ω. El valor comercial que mejor sirve es ${h.best} Ω.`,
    ],
    noMoreHints: 'Ya te di todas mis pistas. Si quieres la explicación completa, pulsa Teoría.',
    theory: 'Teoría',
    askName: '¡Hola! Soy Profe Volta. ¿Cómo te llamas?',
    namePlaceholder: 'Tu nombre',
    nameEmpty: 'Escribe tu nombre para empezar.',
    ready: 'Listo',
    lessonsTitle: 'Clases de Profe Volta',
    close: 'Cerrar',
    lessonKeys: '← → página · ↑ ↓ tema · Esc cierra',
    lessonsBtn: 'Clases',
    bagBtn: 'Mochila',
    bagTitle: (n) => `Mochila de ${n}`,
    bagStats: (stars, connects, burnt) => `★ ${stars} ${stars === 1 ? 'estrella' : 'estrellas'}   ·   ${connects} ${connects === 1 ? 'conexión' : 'conexiones'}   ·   ${burnt} ${burnt === 1 ? 'LED quemado' : 'LEDs quemados'}`,
    colorsPlural: { red: 'Rojas', yellow: 'Amarillas', green: 'Verdes', blue: 'Azules', white: 'Blancas', violet: 'Violetas' },
    bagSpecies: 'Especies',
    bagTeam: 'Tu equipo',
    bagPick: 'Toca una Chispa para que te siga',
    bagEmpty: 'Aún no tienes Chispas. Búscalas en la hierba alta, al sur del pueblo.',
    bagItems: 'Objetos',
    itemKit: 'Kit de resistencias',
    itemKitDesc: 'Serie E12, de 10 Ω a 10 kΩ',
    itemBook: 'Libro de Profe Volta',
    itemBookDesc: 'Circuitos y capacitores',
    open: 'Abrir',
    lumiName: (c) => `Lumi ${c}`,
    follows: 'Te sigue',
    out: {
      burnt: '¡Puf! Demasiada corriente: el LED se quemó. La Chispa se asustó.',
      hot: 'Brilla muchísimo y se calienta. No le gusta nada. Prueba con más resistencia.',
      dim: 'Apenas brilla. Necesita un poco más de corriente: prueba con menos resistencia.',
      off: 'No enciende. Hay tan poca corriente que el LED ni se entera.',
      capture: '¡Brilla perfecto! Se unió a tu equipo.',
    },
    perfect: '¡Sin pistas! Ganaste una estrella.',
    fled: 'Se cansó y se escondió.',
    fledByChoice: 'Saliste corriendo. ¡Vuelve cuando quieras!',
    tut: (e) => [
      '¡Espera! Es tu primera Lumi. Antes de conectar, te enseño el circuito. (Enter o toca para seguir)',
      `Esta es la batería: da ${e.volts} V. Es la que empuja la corriente por el cable.`,
      `Este es el LED de la Lumi. Para encender se queda con ${e.vf} V.`,
      `Y esta es la resistencia. A ella le toca el voltaje que sobra: ${e.volts}\u00a0−\u00a0${e.vf}\u00a0=\u00a0${e.volts - e.vf}\u00a0V.`,
      'Aquí verás la corriente. Una Lumi brilla feliz entre 10 y 25 mA, idealmente unos 15 mA.',
      'Cambia la resistencia con ◀ ▶. Más ohmios, menos corriente. ¡Conecta! Este primer intento no gasta rayos.',
    ],
    tutAfter: 'Ese intento fue gratis. Desde ahora cada conexión gasta un rayo. Si te atascas, pulsa Pista.',
    // Profe Volta after a missed connection in a battle (see battleGuide in logic.js)
    guide: (g) => {
      const n = (x) => String(x).replace('.', ',');
      const head = g.lastTry ? '¡Último rayo! ' : '';
      const what = {
        burnt: `${n(g.ma)} mA la quemó. Más resistencia: ▶.`,
        hot: `${n(g.ma)} mA es demasiado. Más resistencia: ▶.`,
        dim: `${n(g.ma)} mA es poco. Menos resistencia: ◀.`,
        off: 'Casi no pasa corriente. Menos resistencia: ◀.',
      }[g.outcome];
      const near = g.far ? ' Estás lejos.' : ' ¡Estás cerca!';
      const more = g.level >= 3
        ? ` Calcula: ${n(g.spare)} V ÷ 0,015 A ≈ ${g.ideal} Ω.`
        : g.level === 2 ? ` A la resistencia le tocan ${g.volts} − ${n(g.vf)} = ${n(g.spare)} V.` : '';
      return head + what + near + more;
    },
  },
  en: {
    subtitle: 'Catch Sparks. Learn electronics.',
    newGame: 'New game',
    continue: 'Continue',
    lang: 'Language: English',
    pressStart: 'Press Enter or tap to play',
    madeFor: 'Made for NERDCONF Merry Shipmas',
    signText: (zone) => ({
      town: ['OHM TOWN', 'North, Anode Forest. West, Series Meadow. East, Capacitor Lake. South, Tesla Hills.', 'Each zone has its own Sparks. Check the minimap.'],
      forest: ['ANODE FOREST', 'An old, dark forest. Sparkflies buzz in the clearings: yellow and green LEDs.', 'Forest batteries are 9 V.'],
      meadow: ['SERIES MEADOW', 'Flowers planted in a row, one after another, like parts in series.', 'Bloomleds live among the wheat and flowers: red, yellow and violet. 5 V and 9 V batteries.'],
      lake: ['CAPACITOR LAKE', 'Two parallel docks, like the plates of a capacitor. Cross the bridge to the island.', 'Gemeluxes swim in the reeds: two LEDs in series in one body. 9 V and 12 V batteries.'],
      hills: ['TESLA HILLS', 'Watch out for the Tesla coils: they spark all the time.', 'Zaplets are white LEDs that need 3.2 V. 12 V batteries.', 'To the southeast, in the mountain, there is a cave.'],
      cave: ['TESLA CAVE', "The sun doesn't reach here. Only the crystals and the moss glow.", 'Crystaluxes hide in the moss: violet and white LEDs. Maybe a Gemelux too.', 'The way out is up, where you came in.'],
    })[zone || 'town'],
    zoneNames: { town: 'Ohm Town', forest: 'Anode Forest', meadow: 'Series Meadow', lake: 'Capacitor Lake', hills: 'Tesla Hills', cave: 'Tesla Cave' },
    discovered: (z) => `You found ${z}!`,
    zonesCount: (n) => `${n}/6 zones`,
    compass: ['N', 'S', 'E', 'W'],
    doorClosed: ["It's locked. Nobody seems to be home."],
    labClosed: ["Profe Volta's lab. It will open its doors soon."],
    grassBefore: ['Something glows in the grass...', 'Better talk to Profe Volta first, in front of the lab.'],
    voltaIntro: (name) => [
      `Hi, ${name}! I'm Profe Volta, the oldest battery in Ohm Town.`,
      'Here, electronic parts come alive. We call them Sparks.',
      'Meet Ohmito, a resistor. He controls how much current flows.',
      'Your first mission: catch a Lumi in the tall grass to the south.',
      "Lumis are LEDs. Too much current burns them. Too little and they won't light up.",
      "Pick the right resistor so they shine just right. If you get stuck, ask me for a hint.",
      'Whenever you want the full theory, open my Lessons (top right, or the L key). Your Bag is next to it (I key).',
    ],
    voltaWaiting: ['The tall grass is south of town. Go find a Lumi!', 'If you want to go over how to pick the resistor, open my Lessons.'],
    voltaDone: (n, name) => [
      `Well done, ${name}! You caught ${n === 1 ? 'your first Lumi' : n + ' Lumis'}. You already get Ohm's law better than most.`,
      'Your favourite Lumi follows you everywhere. You can change it in your Bag.',
      'Each LED colour needs a different voltage: red 2 V, blue 3 V, violet 3.4 V.',
      "And there's more than Lumis. Each zone has its own kind of Spark: six in all. Can you catch them all?",
      'Anode Forest to the north, Series Meadow to the west, Capacitor Lake to the east and Tesla Hills to the south. They say there is a cave in the hills.',
      'The minimap at the top shows north and what you have explored.',
    ],
    hudTeam: (n, counts) => `Sparks: ${n} · ${Object.values(counts || {}).filter(Boolean).length}/6 kinds`,
    hudMission: 'Mission: catch a Lumi',
    hudMissionDone: 'Mission complete',
    wild: (sp, c) => `A wild ${S.en.colors[c]} ${S.en.speciesNames[sp]} appeared!`,
    colors: { red: 'red', yellow: 'yellow', green: 'green', blue: 'blue', white: 'white', violet: 'violet' },
    colorFor: (sp, c) => S.en.colors[c],
    speciesNames: { lumi: 'Lumi', sparkfly: 'Sparkfly', bloomled: 'Bloomled', gemelux: 'Gemelux', zaplet: 'Zaplet', crystalux: 'Crystalux' },
    creatureName: (sp, c) => `${S.en.colors[c]} ${S.en.speciesNames[sp || 'lumi']}`.replace(/^./, (l) => l.toUpperCase()),
    twinNote: 'It has two LEDs in series: add up their voltages.',
    battery: 'Battery',
    ledVf: (vf, leds = 1, each = vf) => (leds > 1 ? `${leds} LEDs: ${each} V + ${each} V = ${vf} V` : `LED: needs ${vf} V`),
    current: (ma) => `Current: ${ma}`,
    pickR: 'Pick the resistor',
    connect: 'Connect',
    hint: 'Hint',
    flee: 'Run',
    tries: (n) => `Tries: ${n}`,
    keys: '← → change resistor · Enter connects · H hint',
    hints: (h) => [
      h.leds > 1
        ? `This one has ${h.leds} LEDs in series. Together they take ${h.vfEach} + ${h.vfEach} = ${h.vf} V. How much is left for the resistor?`
        : `How much voltage is left for the resistor after the LED takes its ${h.vf} V?`,
      `The resistor gets ${h.volts} − ${h.vf} = ${h.spare} V. A happy Lumi wants about ${h.ma} mA.`,
      `R = V / I = ${h.spare} V ÷ 0.015 A ≈ ${h.ideal} Ω. The best standard value is ${h.best} Ω.`,
    ],
    noMoreHints: "That's all my hints. For the full explanation, press Theory.",
    theory: 'Theory',
    askName: "Hi! I'm Profe Volta. What's your name?",
    namePlaceholder: 'Your name',
    nameEmpty: 'Type your name to start.',
    ready: 'Done',
    lessonsTitle: "Profe Volta's lessons",
    close: 'Close',
    lessonKeys: '← → page · ↑ ↓ topic · Esc closes',
    lessonsBtn: 'Lessons',
    bagBtn: 'Bag',
    bagTitle: (n) => `${n}'s bag`,
    bagStats: (stars, connects, burnt) => `★ ${stars} ${stars === 1 ? 'star' : 'stars'}   ·   ${connects} ${connects === 1 ? 'connection' : 'connections'}   ·   ${burnt} ${burnt === 1 ? 'LED burnt' : 'LEDs burnt'}`,
    colorsPlural: { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue', white: 'White', violet: 'Violet' },
    bagSpecies: 'Kinds',
    bagTeam: 'Your team',
    bagPick: 'Tap a Spark to have it follow you',
    bagEmpty: 'No Sparks yet. Look for them in the tall grass, south of town.',
    bagItems: 'Items',
    itemKit: 'Resistor kit',
    itemKitDesc: 'E12 series, 10 Ω to 10 kΩ',
    itemBook: "Profe Volta's book",
    itemBookDesc: 'Circuits and capacitors',
    open: 'Open',
    lumiName: (c) => `${c[0].toUpperCase() + c.slice(1)} Lumi`,
    follows: 'Follows you',
    out: {
      burnt: 'Poof! Too much current: the LED burnt out. The Spark got scared.',
      hot: "Super bright and getting hot. It doesn't like that. Try more resistance.",
      dim: 'Barely glowing. It needs a bit more current: try less resistance.',
      off: "It won't light. So little current the LED doesn't even notice.",
      capture: 'Perfect glow! It joined your team.',
    },
    perfect: 'No hints! You earned a star.',
    fled: 'It got tired and hid.',
    fledByChoice: 'You ran away. Come back any time!',
    tut: (e) => [
      "Wait! It's your first Lumi. Before you connect, let me show you the circuit. (Enter or tap to go on)",
      `This is the battery: it gives ${e.volts} V. It pushes the current through the wire.`,
      `This is the Lumi's LED. To light up it keeps ${e.vf} V for itself.`,
      `And this is the resistor. It gets the voltage that's left: ${e.volts}\u00a0−\u00a0${e.vf}\u00a0=\u00a0${e.volts - e.vf}\u00a0V.`,
      'Here you will see the current. A Lumi shines happily between 10 and 25 mA, ideally about 15 mA.',
      "Change the resistor with ◀ ▶. More ohms, less current. Connect! This first try doesn't cost a bolt.",
    ],
    tutAfter: 'That try was free. From now on every connection costs a bolt. If you get stuck, press Hint.',
    guide: (g) => {
      const head = g.lastTry ? 'Last bolt! ' : '';
      const what = {
        burnt: `${g.ma} mA burnt it. More resistance: ▶.`,
        hot: `${g.ma} mA is too much. More resistance: ▶.`,
        dim: `${g.ma} mA is too little. Less resistance: ◀.`,
        off: 'Hardly any current. Less resistance: ◀.',
      }[g.outcome];
      const near = g.far ? " You're far." : " You're close!";
      const more = g.level >= 3
        ? ` Work it out: ${g.spare} V ÷ 0.015 A ≈ ${g.ideal} Ω.`
        : g.level === 2 ? ` The resistor gets ${g.volts} − ${g.vf} = ${g.spare} V.` : '';
      return head + what + near + more;
    },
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
