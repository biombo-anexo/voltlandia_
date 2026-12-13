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
    zoneNames: { town: 'Pueblo Ohm', forest: 'Bosque Ánodo', meadow: 'Pradera Serie', lake: 'Lago Capacitor', hills: 'Cerro Tesla', cave: 'Cueva Tesla', lab: 'Laboratorio de Volta' },
    discovered: (z) => `¡Descubriste ${z}!`,
    zonesCount: (n) => `${n}/7 zonas`,
    compass: ['N', 'S', 'E', 'O'],
    doorClosed: ['Está cerrado. Parece que nadie está en casa.'],
    labClosed: ['La puerta del laboratorio de Profe Volta. Está cerrada con llave.', 'Adentro se oyen chispazos y risas raras...'],
    labEnter: ['La puerta del laboratorio se abre con un zumbido...'],
    dialogHint: 'Espacio, Enter o toca: seguir',
    grassBefore: ['Algo brilla entre la hierba...', 'Mejor habla primero con Profe Volta, frente al laboratorio.'],
    voltaIntro: (name) => [
      `¡Hola, ${name}! Soy Profe Volta, la batería más vieja de Pueblo Ohm.`,
      'En Voltlandia las piezas electrónicas cobran vida. Las llamamos Chispas, y tú vas a aprender a atraparlas.',
      'Antes, tres ideas que vas a usar todo el tiempo. Primera: el VOLTAJE (V, en voltios). Es el empuje de la batería, como la presión que mueve el agua por un tubo.',
      'Segunda: la CORRIENTE (I, en amperios). Es cuánta electricidad pasa por el cable. Para un LED usamos miliamperios: 1 mA es una milésima de amperio.',
      'Tercera: la RESISTENCIA (R, en ohmios, Ω). Frena la corriente, como un tubo más angosto. Más ohmios, menos corriente.',
      'Las tres se unen en la ley de Ohm: I = V ÷ R. Si sabes dos, sacas la tercera.',
      'Las Lumis son LEDs. Cada LED se queda con su propio voltaje: el rojo toma 2 V, el azul 3 V. A la resistencia le toca el resto.',
      'Si pasa demasiada corriente, el LED se quema. Si pasa muy poca, no enciende. Una Lumi brilla feliz con unos 15 mA.',
      'Te presento a Ohmito, una resistencia. Tu trabajo en cada batalla es elegir la resistencia justa.',
      'En la batalla tienes ayuda: Pista, si te atascas. Teoría, con la explicación completa. Y Lab, mi laboratorio, que hace la cuenta por ti, aunque cuenta como pista.',
      'Fuera de la batalla, arriba a la derecha bajo el mapa, hay cuatro íconos: el libro es la Bitácora (tecla B), la mochila es tu Mochila (I), la pizarra son mis Clases (L) y la nota apaga la música (M).',
      'Tu primera misión: atrapa una Lumi en la hierba alta, al sur del pueblo. Ahora te abro mi primera clase para que veas la ley de Ohm con dibujos.',
    ],
    voltaWaiting: ['La hierba alta está al sur del pueblo. ¡Busca una Lumi!', 'Recuerda la receta: R = (voltaje de la batería − voltaje del LED) ÷ 0,015 A. Y luego busca el valor más cercano con ◀ ▶.', 'Si quieres repasar, abre mis Clases (tecla L).'],
    voltaDone: (n, name) => [
      `¡Bien hecho, ${name}! Atrapaste ${n === 1 ? 'tu primera Lumi' : n + ' Lumis'}. Ya entiendes la ley de Ohm mejor que muchos.`,
      'Tu Lumi favorita te sigue a todas partes. Puedes cambiarla en la Mochila.',
      'Cada color de LED pide un voltaje distinto: el rojo 2 V, el azul 3 V, el violeta 3,4 V.',
      'Y no solo hay Lumis. En cada zona vive una especie de Chispa distinta: seis en total. ¿Las atrapas todas?',
      'Al norte el Bosque Ánodo, al oeste la Pradera Serie, al este el Lago Capacitor y al sur el Cerro Tesla. Dicen que en el cerro hay una cueva.',
      'El minimapa de arriba te muestra el norte y lo que ya exploraste.',
      'Ah, y dos problemas. En el muelle izquierdo del Lago Capacitor se instaló un Supercondensador gigante que no deja pescar a nadie.',
      'Y una pandilla de componentes rebeldes se metió en mi laboratorio, con un ESP32 de jefe. Te dejé la puerta abierta: está aquí detrás de mí.',
    ],
    voltaLater: (save, log = { kinds: 0, total: 6, missingColors: 0 }) => {
      const b = save.bosses || [];
      const gang = ['diode', 'cap', 'transistor', 'pot'].filter((g) => b.includes(g)).length;
      if (!b.includes('supercap') && gang < 4) return ['Dos retos te esperan: el Supercondensador del Lago Capacitor y la pandilla de mi laboratorio (la puerta detrás de mí).', 'Contra un condensador, piensa en el tiempo: τ = R × C. Contra los LEDs, en la corriente: I = V ÷ R.'];
      if (!b.includes('supercap')) return ['¡Recuperaste mi laboratorio! Falta el Supercondensador del muelle izquierdo, en el Lago Capacitor.', 'Un condensador tarda en cargarse una constante de tiempo: τ = R × C. Más resistencia, carga más lenta.'];
      if (!b.includes('esp32')) return [`Ya vas ${gang} de 4 en la pandilla de mi laboratorio. ${gang === 4 ? '¡Solo falta el ESP32!' : 'Cuando caigan los cuatro, el ESP32 tendrá que pelear.'}`, 'Ojo: un pin del ESP32 da solo 3,3 V y aguanta poca corriente. Cuida cada miliamperio.'];
      return [`¡${save.name}, venciste a todos los jefes! Eres oficialmente ingeniera o ingeniero de Voltlandia.`, log.kinds < log.total
        ? `Sigue atrapando Chispas: te ${log.total - log.kinds === 1 ? 'falta 1 especie' : `faltan ${log.total - log.kinds} especies`} en tu Bitácora.`
        : log.missingColors > 0
          ? `¡Ya tienes las ${log.total} especies! Si quieres, busca los colores que te faltan: ${log.missingColors === 1 ? 'queda 1' : `quedan ${log.missingColors}`}.`
          : '¡Y tu Bitácora está completa: todas las especies y todos los colores!'];
    },
    hudTeam: (n, counts) => `Chispas: ${n} · ${Object.values(counts || {}).filter(Boolean).length}/6 especies`,
    hudMission: 'Misión: atrapa una Lumi',
    hudMissionStart: 'Misión: habla con Profe Volta (el del !)',
    welcome: (touch) => [
      '¡Bienvenida, bienvenido a Voltlandia! Antes de empezar, los controles.',
      touch
        ? 'Camina con la cruz de flechas de abajo. Para hablar o seguir leyendo, toca el botón A o este cuadro.'
        : 'Camina con las flechas o WASD. Para hablar o seguir leyendo, pulsa Espacio o Enter. En el celular hay una cruz de flechas y un botón A.',
      'Si un texto va lento, pulsa una vez para verlo completo y otra para seguir. Arriba de este cuadro siempre lo recuerdo.',
      'Profe Volta te espera frente a su laboratorio, aquí arriba: es el del signo !. Camina hasta él y háblale.',
    ],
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
    lab: 'Lab',
    labTitle: 'LABORATORIO DE VOLTA',
    labSub: 'Te podría servir esto. Usarlo cuenta como pista.',
    labFacts: (v, vf, n, ma) => `Batería ${v} V · ${n > 1 ? n + ' LEDs de' : 'LED de'} ${String(vf).replace('.', ',')} V · meta ${ma} mA`,
    labIdeal: 'IDEAL',
    labUse: 'USA ESTA E12',
    labCurrent: 'CORRIENTE',
    labFormula: (v, vf, n, ma, ideal) => `R = (${v} − ${String(vf).replace('.', ',')} × ${n}) ÷ 0,0${ma} A ≈ ${ideal} Ω. La E12 que sigue hacia arriba deja la corriente un poco por debajo de la meta.`,
    labUseBtn: 'Usar en el circuito',
    labClose: 'Cerrar',
    labHello: 'Este es mi laboratorio. Mira cómo sale la cuenta antes de usarla.',
    labPlaced: (o) => `Listo, puse ${o} en el circuito. Ahora conéctalo.`,
    labNudge: 'Te queda un intento. Abre mi laboratorio y haz la cuenta.',
    decimal: ',',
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
      '¡Espera! Es tu primera Lumi. Antes de conectar, te explico este circuito paso a paso. (Enter o toca para seguir)',
      `Esta es la batería: da ${e.volts} V. El voltaje es el empuje que mueve la corriente por todo el circuito.`,
      `Este es el LED de la Lumi. Para encender siempre se queda con ${e.vf} V. Eso no cambia.`,
      `Y esta es la resistencia. Le toca el voltaje que sobra: ${e.volts}\u00a0−\u00a0${e.vf}\u00a0=\u00a0${e.volts - e.vf}\u00a0V. Su trabajo es frenar la corriente.`,
      'Aquí verás la corriente, en mA. La Lumi brilla feliz entre 10 y 25 mA. Con más se quema; con menos no enciende.',
      `Ley de Ohm: R = V ÷ I. Para 15 mA (0,015 A): R = ${e.volts - e.vf} V ÷ 0,015 A ≈ ${Math.round((e.volts - e.vf) / 0.015)} Ω.`,
      `Las resistencias vienen en valores fijos (serie E12). Con ◀ ▶ busca la más cercana a ${Math.round((e.volts - e.vf) / 0.015)} Ω. Más ohmios, menos corriente.`,
      '¿No quieres hacer la cuenta? Abre mi laboratorio con el botón Lab. Te da la resistencia, pero cuenta como pista.',
      'Pista te ayuda paso a paso y Teoría tiene la explicación completa con dibujos. Siempre están aquí.',
      'Tu turno: elige la resistencia y pulsa Conectar. Este primer intento es gratis.',
    ],
    tutAfter: 'Ese intento fue gratis. Desde ahora cada conexión gasta un rayo. Si te atascas, pulsa Pista.',
    // Profe Volta after a missed connection in a battle (see battleGuide in logic.js)
    // the rocks at Cueva Tesla
    rocksIntro: [
      'Unas rocas tapan la entrada de la Cueva Tesla. Al lado hay una carga de cristal conectada a una batería de 9 V.',
      'Si por el cristal pasa la corriente justa, se calienta y ¡las rocas vuelan! Armemos el circuito.',
    ],
    rocksGone: 'El camino a la Cueva Tesla está libre.',
    blastTitle: 'Carga de cristal',
    blastGoal: 'El cristal rompe las rocas con 250 a 400 mA. Con menos no hace nada y con más salta el fusible.',
    blastSeries: 'Resistencias por rama',
    blastBranches: 'Ramas en paralelo',
    blastTotal: (s, p, ohms) => `R total = 60 Ω × ${s} ÷ ${p} = ${String(ohms).replace('.', ',')} Ω`,
    blastFire: 'Detonar',
    blastKeys: '↑ ↓ elige · ← → cambia · Enter detona · Esc cierra',
    blastOut: {
      weak: (ma) => `Pasan ${ma} mA: el cristal apenas se calienta. Necesita 250 mA o más.`,
      fuse: (ma) => `Pasan ${ma} mA: ¡saltó el fusible! El cristal aguanta hasta 400 mA.`,
      boom: (ma) => `¡${ma} mA! El cristal estalla y las rocas vuelan. Ganaste 3 estrellas.`,
    },
    blastTips: [
      'Las resistencias en serie se suman: más resistencias en una rama, menos corriente.',
      'Las ramas en paralelo reparten la corriente: dos ramas iguales tienen la mitad de resistencia.',
      'Busca unos 30 Ω: 9 V ÷ 30 Ω = 0,3 A, o sea 300 mA.',
    ],
    // the hat shop
    shopDoor: ['¡Hola! Esta es la tienda de sombreros de Pueblo Ohm. Aquí se paga con estrellas.'],
    // people around Voltlandia
    npc: {
      pila: ['¡Hola! Me llamo Pila. Cuando sea grande quiero ser batería, como Profe Volta.', '¿Sabías que dos pilas de 1,5 V en serie dan 3 V? ¡Los voltajes en serie se suman!'],
      tendera: ['¡Bienvenida, bienvenido! Soy Rosa, la de la tienda de sombreros. ¿Viste mi letrero nuevo?', 'Cada estrella que ganas sirve aquí. Las ganas atrapando sin pistas, con especies nuevas y venciendo jefes.'],
      faraday: ['Buenas. Soy Don Faraday. Pesqué en este estanque cuando los LEDs todavía no existían.', 'Un consejo de viejo: antes de conectar, haz la cuenta. Quemar un LED es fácil; recuperar la confianza de una Chispa, no tanto.'],
      guarda: ['Alto ahí. Soy la guardabosques del Bosque Ánodo.', 'Las Chispérnagas parpadean en los claros. Las baterías del bosque son de 9 V: con un LED amarillo de 2,1 V, a la resistencia le tocan 6,9 V.'],
      granjera: ['Soy Doña Serie. Sembré estas flores en fila, una tras otra.', 'Igual que mis flores, las resistencias en serie se suman: 100 Ω + 220 Ω = 320 Ω.'],
      pescador: ['Shhh, que se espantan los Gemelux. Soy Tito, el pescador.', 'Ese Supercondensador gigante se adueñó del muelle izquierdo. Dicen que solo cede si controlas cuánto tarda en cargarse.'],
      minera: ['Soy Marta, minera del Cerro Tesla. La cueva está al sureste, pero unas rocas tapan la entrada.', 'Con 9 V y unos 30 Ω pasan 300 mA. Con eso, cualquier carga de cristal truena.'],
      explorador: ['¡Uf, qué oscuro! Soy Leo, explorador. Vine buscando Cristalux.', 'Viven en el musgo brillante. Son LEDs violetas de 3,4 V: necesitan baterías grandes.'],
      amper: ['¡Llegaste! Soy Ámper, el ayudante de Profe Volta. Una pandilla de componentes rebeldes se tomó el laboratorio.', 'El Diodo, el Condensador, el Transistor y el Potenciómetro. Y al fondo, su jefe: el ESP32.', 'Cada uno te reta con un circuito distinto. Vence a los cuatro y el ESP32 tendrá que pelear contigo.'],
    },
    // boss fights
    bossNames: { supercap: 'Supercondensador Gigante', esp32: 'ESP32, jefe de la pandilla', diode: 'Diodo Rebelde', cap: 'Condensador Gruñón', transistor: 'Transistor Matón', pot: 'Potenciómetro Tramposo' },
    bossIntro: {
      supercap: ['¡SOY EL SUPERCONDENSADOR! Guardo tanta carga que nadie me controla.', 'Un condensador es como un tanque de agua: se llena con corriente y guarda energía. Vamos a ver si sabes cargarme.'],
      esp32: ['¡Así que venciste a mi pandilla! Soy el ESP32: un microcontrolador con WiFi y Bluetooth.', 'Mis pines GPIO dan solo 3,3 V y aguantan poca corriente. Si me pides demasiado, me daño. ¡Demuestra que sabes cuidarme!'],
      diode: ['¡Soy el Diodo! La corriente solo pasa por mí en un sentido.', 'Igual que un LED, me quedo con mi voltaje: 0,7 V. ¿Sabrás limitar la corriente?'],
      cap: ['¡Soy un condensador electrolítico de 1000 µF! Me cargo y me descargo cuando quiero.', 'Mi tiempo de carga depende de la resistencia que me pongas. ¡A ver si lo controlas!'],
      transistor: ['¡Soy el Transistor! Con una corriente chiquita en mi base, controlo una corriente grande.', 'Pero si a mi base le das demasiada, me caliento. Y si le das poca, no despierto.'],
      pot: ['¡Soy el Potenciómetro! Con mi perilla reparto el voltaje como quiero.', 'Esto es un divisor de voltaje: dos resistencias en serie se reparten la batería.'],
    },
    bossLocked: ['El ESP32 no te hace caso. "Primero vence a mi pandilla", dice.', 'Faltan los cuatro: el Diodo, el Condensador, el Transistor y el Potenciómetro.'],
    bossFriend: {
      supercap: ['El Supercondensador ya no gruñe. Ahora guarda energía para el pueblo.'],
      esp32: ['El ESP32 parpadea feliz. "Ahora soy el cerebro del laboratorio de Volta", dice.'],
      diode: ['El Diodo te deja pasar. En un solo sentido, claro.'],
      cap: ['El Condensador se carga tranquilo. Ya no gruñe.'],
      transistor: ['El Transistor te saluda con sus tres patitas.'],
      pot: ['El Potenciómetro gira su perilla para saludarte.'],
    },
    bossGoal: (id, i) => ({
      supercap: [
        'Fase 1: al conectarlo vacío, el supercondensador se traga corriente: I = V ÷ R. Con 5 V, deja la corriente de arranque entre 50 y 150 mA.',
        'Fase 2: cargarse hasta el 63 % le toma una constante de tiempo: τ = R × C. Con C = 0,47 F, haz que τ quede entre 10 y 30 segundos.',
        'Fase 3: ¡cambió de tamaño! Ahora C = 0,1 F. Haz que τ = R × C quede entre 50 y 120 segundos.',
      ],
      esp32: [
        'Fase 1: un pin del ESP32 da 3,3 V. Enciende un LED rojo (2 V) con 5 a 12 mA sin dañar el pin. I = (3,3 − 2) ÷ R.',
        'Fase 2: ahora un LED azul de 3 V. Solo sobran 0,3 V para la resistencia. Mantén entre 5 y 12 mA.',
        'Fase 3: un botón con resistencia pull-up. Al pulsarlo pasa I = 3,3 V ÷ R. Gasta entre 0,3 y 1 mA, no más.',
      ],
      diode: ['Con 5 V, el diodo toma 0,7 V. Deja pasar entre 10 y 20 mA: I = (5 − 0,7) ÷ R.'],
      cap: ['Con C = 1000 µF = 0,001 F, haz que el tiempo de carga τ = R × C quede entre 0,5 y 1,5 segundos.'],
      transistor: ['La base toma 0,7 V. Con 5 V, dale a la base entre 0,5 y 2 mA: I = (5 − 0,7) ÷ R.'],
      pot: ['Divisor con 9 V: tu resistencia R arriba y 1 kΩ abajo. Haz que abajo queden entre 2,5 y 3,5 V: V = 9 × 1000 ÷ (R + 1000).'],
    })[id][i],
    bossReading: (kind, v) => (kind === 'tau' ? `τ = ${v} s` : kind === 'divider' ? `Salida: ${v} V` : `Corriente: ${v} mA`),
    bossTarget: (lo, hi, unit) => `Meta: ${String(lo).replace('.', ',')} a ${String(hi).replace('.', ',')} ${unit}`,
    bossHit: (last) => (last ? '¡Golpe final!' : '¡Le diste! Perdió un punto de energía.'),
    bossMiss: (dir, kind) => (dir === 'up'
      ? (kind === 'tau' ? 'Muy rápido. Necesitas más resistencia: ▶.' : 'Te pasaste. Necesitas más resistencia: ▶.')
      : (kind === 'tau' ? 'Muy lento. Necesitas menos resistencia: ◀.' : 'Te quedaste corto. Necesitas menos resistencia: ◀.')),
    bossHint: (a, b) => `Despeja R de la fórmula: sirve cualquier resistencia entre ${a} Ω y ${b} Ω.`,
    bossWin: (n, stars) => `¡Venciste a ${n}! Ganaste ${stars} ${stars === 1 ? 'estrella' : 'estrellas'}.`,
    bossLose: 'Te quedaste sin rayos. Respira, repasa la fórmula y vuelve a intentarlo.',
    bossHp: 'Energía',
    bossBoss: '¡JEFE!',
    shopTitle: 'Tienda de sombreros',
    shopWallet: (n) => `Tienes ★ ${n}`,
    shopHow: 'Ganas estrellas atrapando Chispas sin pistas, con cada especie nueva y rompiendo las rocas de la cueva.',
    hatNames: { beanie: 'Gorro de lana', santa: 'Gorro navideño', hardhat: 'Casco de obra', antenna: 'Antena LED', crown: 'Corona de LEDs' },
    buy: 'Comprar',
    wear: 'Ponerse',
    wearing: 'Puesto',
    takeOff: 'Quitarse el sombrero',
    poor: (n) => `Te faltan ${n} ${n === 1 ? 'estrella' : 'estrellas'}.`,
    bought: (h) => `¡Listo! Ya llevas el ${h}.`,
    // the Spark log
    logBtn: 'Bitácora',
    logTitle: 'Bitácora de Chispas',
    logCount: (seen, caught, total) => `Vistas ${seen}/${total}   ·   Atrapadas ${caught}/${total}`,
    logUnknown: 'Sin ver',
    logSeen: 'Vista, sin atrapar',
    logCaught: (n) => `Atrapadas: ${n}`,
    logLeds: (n, vf) => (n > 1 ? `${n} LEDs en serie` : `1 LED, ${String(vf).replace('.', ',')} V o más`),
    logHome: (zones) => `Vive en: ${zones}`,
    logFacts: {
      lumi: 'Un LED y su resistencia: el circuito más básico.',
      sparkfly: 'Vuela entre los pinos y parpadea al atardecer.',
      bloomled: 'Sus pétalos toman el color de su LED.',
      gemelux: 'Dos LEDs en serie: sus voltajes se suman.',
      zaplet: 'Solo sale con 12 V: su LED blanco pide mucho voltaje.',
      crystalux: 'Brilla en la oscuridad de la Cueva Tesla.',
    },
    newKind: '¡Especie nueva en tu bitácora! +1 estrella.',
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
    zoneNames: { town: 'Ohm Town', forest: 'Anode Forest', meadow: 'Series Meadow', lake: 'Capacitor Lake', hills: 'Tesla Hills', cave: 'Tesla Cave', lab: "Volta's Lab" },
    discovered: (z) => `You found ${z}!`,
    zonesCount: (n) => `${n}/7 zones`,
    compass: ['N', 'S', 'E', 'W'],
    doorClosed: ["It's locked. Nobody seems to be home."],
    labClosed: ["The door of Profe Volta's lab. It's locked.", 'You can hear zaps and odd laughter inside...'],
    labEnter: ['The lab door opens with a hum...'],
    dialogHint: 'Space, Enter or tap: go on',
    grassBefore: ['Something glows in the grass...', 'Better talk to Profe Volta first, in front of the lab.'],
    voltaIntro: (name) => [
      `Hi, ${name}! I'm Profe Volta, the oldest battery in Ohm Town.`,
      "In Voltlandia, electronic parts come alive. We call them Sparks, and you're going to learn to catch them.",
      "First, three ideas you'll use all the time. One: VOLTAGE (V, in volts). It's the battery's push, like the pressure that moves water through a pipe.",
      'Two: CURRENT (I, in amps). It is how much electricity flows through the wire. For an LED we use milliamps: 1 mA is a thousandth of an amp.',
      'Three: RESISTANCE (R, in ohms, Ω). It slows the current down, like a narrower pipe. More ohms, less current.',
      "All three meet in Ohm's law: I = V ÷ R. If you know two, you can work out the third.",
      'Lumis are LEDs. Each LED keeps its own voltage: red takes 2 V, blue 3 V. The resistor gets the rest.',
      "Too much current burns the LED. Too little and it won't light up. A Lumi shines happily at about 15 mA.",
      'Meet Ohmito, a resistor. Your job in every battle is to pick the right resistor.',
      'In battle you have help: Hint, when you get stuck. Theory, with the full explanation. And Lab, my lab, which does the math for you, though it counts as a hint.',
      'Outside battle, at the top right under the map, there are four icons: the book is your Log (B key), the backpack is your Bag (I), the board is my Lessons (L) and the note turns the music off (M).',
      "Your first mission: catch a Lumi in the tall grass south of town. Now I'll open my first lesson so you can see Ohm's law with drawings.",
    ],
    voltaWaiting: ['The tall grass is south of town. Go find a Lumi!', 'Remember the recipe: R = (battery voltage − LED voltage) ÷ 0.015 A. Then find the closest value with ◀ ▶.', 'If you want to go over it, open my Lessons (L key).'],
    voltaDone: (n, name) => [
      `Well done, ${name}! You caught ${n === 1 ? 'your first Lumi' : n + ' Lumis'}. You already get Ohm's law better than most.`,
      'Your favourite Lumi follows you everywhere. You can change it in your Bag.',
      'Each LED colour needs a different voltage: red 2 V, blue 3 V, violet 3.4 V.',
      "And there's more than Lumis. Each zone has its own kind of Spark: six in all. Can you catch them all?",
      'Anode Forest to the north, Series Meadow to the west, Capacitor Lake to the east and Tesla Hills to the south. They say there is a cave in the hills.',
      'The minimap at the top shows north and what you have explored.',
      'Oh, and two problems. A giant Supercapacitor has settled on the left dock of Capacitor Lake and nobody can fish.',
      "And a gang of rebel components took over my lab, with an ESP32 as their boss. I left the door open: it's right behind me.",
    ],
    voltaLater: (save, log = { kinds: 0, total: 6, missingColors: 0 }) => {
      const b = save.bosses || [];
      const gang = ['diode', 'cap', 'transistor', 'pot'].filter((g) => b.includes(g)).length;
      if (!b.includes('supercap') && gang < 4) return ['Two challenges are waiting: the Supercapacitor at Capacitor Lake and the gang in my lab (the door behind me).', 'Against a capacitor, think about time: τ = R × C. Against LEDs, think about current: I = V ÷ R.'];
      if (!b.includes('supercap')) return ['You got my lab back! The Supercapacitor on the left dock of Capacitor Lake is still there.', 'A capacitor takes one time constant to charge: τ = R × C. More resistance, slower charge.'];
      if (!b.includes('esp32')) return [`You've beaten ${gang} of the 4 in my lab's gang. ${gang === 4 ? 'Only the ESP32 is left!' : 'When all four fall, the ESP32 will have to fight.'}`, 'Careful: an ESP32 pin gives only 3.3 V and handles little current. Mind every milliamp.'];
      return [`${save.name}, you beat every boss! You're officially a Voltlandia engineer.`, log.kinds < log.total
        ? `Keep catching Sparks: your Log is missing ${log.total - log.kinds} ${log.total - log.kinds === 1 ? 'kind' : 'kinds'}.`
        : log.missingColors > 0
          ? `You have all ${log.total} kinds! If you like, look for the colours you're missing: ${log.missingColors} left.`
          : 'And your Log is complete: every kind and every colour!'];
    },
    hudTeam: (n, counts) => `Sparks: ${n} · ${Object.values(counts || {}).filter(Boolean).length}/6 kinds`,
    hudMission: 'Mission: catch a Lumi',
    hudMissionStart: 'Mission: talk to Profe Volta (the one with the !)',
    welcome: (touch) => [
      'Welcome to Voltlandia! Before you start, the controls.',
      touch
        ? 'Walk with the arrow pad at the bottom. To talk or keep reading, tap the A button or this box.'
        : 'Walk with the arrow keys or WASD. To talk or keep reading, press Space or Enter. On a phone there is an arrow pad and an A button.',
      'If a line types out slowly, press once to see all of it and again to go on. The reminder is always above this box.',
      'Profe Volta is waiting in front of his lab, just above you: the one with the ! sign. Walk up to him and talk to him.',
    ],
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
    lab: 'Lab',
    labTitle: "VOLTA'S LAB",
    labSub: 'You might need this. Using it counts as a hint.',
    labFacts: (v, vf, n, ma) => `Battery ${v} V · ${n > 1 ? n + ' LEDs of' : 'LED of'} ${vf} V · target ${ma} mA`,
    labIdeal: 'IDEAL',
    labUse: 'USE THIS E12',
    labCurrent: 'CURRENT',
    labFormula: (v, vf, n, ma, ideal) => `R = (${v} − ${vf} × ${n}) ÷ 0.0${ma} A ≈ ${ideal} Ω. The next E12 value up keeps the current just under the target.`,
    labUseBtn: 'Use on the circuit',
    labClose: 'Close',
    labHello: 'This is my lab. See how the numbers work before you use them.',
    labPlaced: (o) => `Done, I put ${o} on the circuit. Now connect it.`,
    labNudge: 'You have one try left. Open my lab and do the math.',
    decimal: '.',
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
      "Wait! It's your first Lumi. Before you connect, let me walk you through this circuit step by step. (Enter or tap to go on)",
      `This is the battery: it gives ${e.volts} V. Voltage is the push that moves current around the whole circuit.`,
      `This is the Lumi's LED. To light up it always keeps ${e.vf} V for itself. That never changes.`,
      `And this is the resistor. It gets the voltage that's left: ${e.volts}\u00a0−\u00a0${e.vf}\u00a0=\u00a0${e.volts - e.vf}\u00a0V. Its job is to slow the current down.`,
      "Here you'll see the current, in mA. A Lumi shines happily between 10 and 25 mA. More burns it; less and it won't light.",
      `Ohm's law: R = V ÷ I. For 15 mA (0.015 A): R = ${e.volts - e.vf} V ÷ 0.015 A ≈ ${Math.round((e.volts - e.vf) / 0.015)} Ω.`,
      `Resistors come in fixed values (the E12 series). Use ◀ ▶ to find the one closest to ${Math.round((e.volts - e.vf) / 0.015)} Ω. More ohms, less current.`,
      "Don't want to do the math? Open my lab with the Lab button. It gives you the resistor, but it counts as a hint.",
      'Hint helps you step by step and Theory has the full explanation with drawings. They are always here.',
      'Your turn: pick the resistor and press Connect. This first try is free.',
    ],
    tutAfter: 'That try was free. From now on every connection costs a bolt. If you get stuck, press Hint.',
    // the rocks at Tesla Cave
    rocksIntro: [
      'Rocks block the way into Tesla Cave. Next to them is a crystal charge wired to a 9 V battery.',
      'If just the right current goes through the crystal, it heats up and the rocks blow apart! Let\'s build the circuit.',
    ],
    rocksGone: 'The way into Tesla Cave is clear.',
    blastTitle: 'Crystal charge',
    blastGoal: 'The crystal cracks the rocks with 250 to 400 mA. With less it does nothing, with more the fuse blows.',
    blastSeries: 'Resistors per branch',
    blastBranches: 'Branches in parallel',
    blastTotal: (s, p, ohms) => `Total R = 60 Ω × ${s} ÷ ${p} = ${ohms} Ω`,
    blastFire: 'Fire',
    blastKeys: '↑ ↓ choose · ← → change · Enter fires · Esc closes',
    blastOut: {
      weak: (ma) => `${ma} mA flows: the crystal barely warms up. It needs 250 mA or more.`,
      fuse: (ma) => `${ma} mA flows: the fuse blew! The crystal takes up to 400 mA.`,
      boom: (ma) => `${ma} mA! The crystal bursts and the rocks fly apart. You earned 3 stars.`,
    },
    blastTips: [
      'Resistors in series add up: more resistors in a branch, less current.',
      'Branches in parallel share the current: two equal branches have half the resistance.',
      'Aim for about 30 Ω: 9 V ÷ 30 Ω = 0.3 A, that is 300 mA.',
    ],
    // the hat shop
    shopDoor: ['Hi! This is the Ohm Town hat shop. Here you pay with stars.'],
    npc: {
      pila: ["Hi! I'm Pila. When I grow up I want to be a battery, like Profe Volta.", 'Did you know two 1.5 V batteries in series give 3 V? Voltages in series add up!'],
      tendera: ["Welcome! I'm Rosa, from the hat shop. Did you see my new banner?", 'Every star you earn counts here. You get them by catching without hints, finding new kinds and beating bosses.'],
      faraday: ["Hello there. I'm Old Faraday. I fished in this pond before LEDs even existed.", "An old man's advice: do the math before you connect. Burning an LED is easy; winning back a Spark's trust is not."],
      guarda: ["Hold on. I'm the ranger of Anode Forest.", 'Sparkflies blink in the clearings. Forest batteries are 9 V: with a 2.1 V yellow LED, the resistor gets 6.9 V.'],
      granjera: ["I'm Mrs Series. I planted these flowers in a row, one after another.", 'Just like my flowers, resistors in series add up: 100 Ω + 220 Ω = 320 Ω.'],
      pescador: ["Shhh, you'll scare the Gemeluxes. I'm Tito, the fisher.", 'That giant Supercapacitor took the left dock. They say it only gives in if you control how long it takes to charge.'],
      minera: ["I'm Marta, a Tesla Hills miner. The cave is to the southeast, but rocks block the way in.", 'With 9 V and about 30 Ω you get 300 mA. That will crack any crystal charge.'],
      explorador: ["Phew, it's dark! I'm Leo, an explorer. I came looking for Crystaluxes.", 'They live in the glowing moss. They are 3.4 V violet LEDs: they need big batteries.'],
      amper: ["You made it! I'm Amper, Profe Volta's assistant. A gang of rebel components took over the lab.", 'The Diode, the Capacitor, the Transistor and the Potentiometer. And at the back, their boss: the ESP32.', 'Each one challenges you with a different circuit. Beat all four and the ESP32 will have to face you.'],
    },
    bossNames: { supercap: 'Giant Supercapacitor', esp32: 'ESP32, gang boss', diode: 'Rebel Diode', cap: 'Grumpy Capacitor', transistor: 'Bully Transistor', pot: 'Sneaky Potentiometer' },
    bossIntro: {
      supercap: ["I'M THE SUPERCAPACITOR! I store so much charge that nobody can control me.", "A capacitor is like a water tank: current fills it up and it stores energy. Let's see if you can charge me."],
      esp32: ["So you beat my gang! I'm the ESP32: a microcontroller with WiFi and Bluetooth.", "My GPIO pins give only 3.3 V and handle little current. Ask too much and I'm damaged. Prove you can take care of me!"],
      diode: ["I'm the Diode! Current only goes through me one way.", 'Like an LED, I keep my own voltage: 0.7 V. Can you limit the current?'],
      cap: ["I'm a 1000 µF electrolytic capacitor! I charge and discharge whenever I want.", "My charge time depends on the resistor you give me. Let's see you control it!"],
      transistor: ["I'm the Transistor! A tiny current into my base controls a big one.", "But give my base too much and I overheat. Too little and I won't wake up."],
      pot: ["I'm the Potentiometer! With my knob I split the voltage however I like.", 'This is a voltage divider: two resistors in series share the battery.'],
    },
    bossLocked: ['The ESP32 ignores you. "Beat my gang first," it says.', 'All four are left: the Diode, the Capacitor, the Transistor and the Potentiometer.'],
    bossFriend: {
      supercap: ['The Supercapacitor has stopped grumbling. Now it stores energy for the town.'],
      esp32: ['The ESP32 blinks happily. "Now I\'m the brain of Volta\'s lab," it says.'],
      diode: ['The Diode lets you through. One way only, of course.'],
      cap: ['The Capacitor charges calmly. No more grumbling.'],
      transistor: ['The Transistor waves at you with its three little legs.'],
      pot: ['The Potentiometer turns its knob to say hi.'],
    },
    bossGoal: (id, i) => ({
      supercap: [
        'Phase 1: when it is empty, the supercapacitor gulps current: I = V ÷ R. With 5 V, keep the starting current between 50 and 150 mA.',
        'Phase 2: charging to 63 % takes one time constant: τ = R × C. With C = 0.47 F, make τ between 10 and 30 seconds.',
        'Phase 3: it changed size! Now C = 0.1 F. Make τ = R × C between 50 and 120 seconds.',
      ],
      esp32: [
        'Phase 1: an ESP32 pin gives 3.3 V. Light a red LED (2 V) with 5 to 12 mA without hurting the pin. I = (3.3 − 2) ÷ R.',
        'Phase 2: now a 3 V blue LED. Only 0.3 V is left for the resistor. Keep it between 5 and 12 mA.',
        'Phase 3: a button with a pull-up resistor. Pressing it lets I = 3.3 V ÷ R flow. Use 0.3 to 1 mA, no more.',
      ],
      diode: ['With 5 V, the diode takes 0.7 V. Let 10 to 20 mA through: I = (5 − 0.7) ÷ R.'],
      cap: ['With C = 1000 µF = 0.001 F, make the charge time τ = R × C between 0.5 and 1.5 seconds.'],
      transistor: ['The base takes 0.7 V. With 5 V, give the base 0.5 to 2 mA: I = (5 − 0.7) ÷ R.'],
      pot: ['Divider on 9 V: your resistor R on top and 1 kΩ below. Leave 2.5 to 3.5 V across the bottom: V = 9 × 1000 ÷ (R + 1000).'],
    })[id][i],
    bossReading: (kind, v) => (kind === 'tau' ? `τ = ${v} s` : kind === 'divider' ? `Output: ${v} V` : `Current: ${v} mA`),
    bossTarget: (lo, hi, unit) => `Target: ${lo} to ${hi} ${unit}`,
    bossHit: (last) => (last ? 'Final blow!' : 'Hit! It lost one energy point.'),
    bossMiss: (dir, kind) => (dir === 'up'
      ? (kind === 'tau' ? 'Too fast. You need more resistance: ▶.' : 'Too much. You need more resistance: ▶.')
      : (kind === 'tau' ? 'Too slow. You need less resistance: ◀.' : 'Too little. You need less resistance: ◀.')),
    bossHint: (a, b) => `Solve the formula for R: any resistor between ${a} Ω and ${b} Ω works.`,
    bossWin: (n, stars) => `You beat the ${n}! You earned ${stars} ${stars === 1 ? 'star' : 'stars'}.`,
    bossLose: 'You ran out of bolts. Take a breath, go over the formula and try again.',
    bossHp: 'Energy',
    bossBoss: 'BOSS!',
    shopTitle: 'Hat shop',
    shopWallet: (n) => `You have ★ ${n}`,
    shopHow: 'You earn stars by catching Sparks without hints, with every new species and by cracking the rocks at the cave.',
    hatNames: { beanie: 'Wool beanie', santa: 'Santa hat', hardhat: 'Hard hat', antenna: 'LED antenna', crown: 'LED crown' },
    buy: 'Buy',
    wear: 'Wear',
    wearing: 'Wearing',
    takeOff: 'Take hat off',
    poor: (n) => `You need ${n} more ${n === 1 ? 'star' : 'stars'}.`,
    bought: (h) => `Done! You're wearing the ${h}.`,
    // the Spark log
    logBtn: 'Spark log',
    logTitle: 'Spark log',
    logCount: (seen, caught, total) => `Seen ${seen}/${total}   ·   Caught ${caught}/${total}`,
    logUnknown: 'Not seen yet',
    logSeen: 'Seen, not caught',
    logCaught: (n) => `Caught: ${n}`,
    logLeds: (n, vf) => (n > 1 ? `${n} LEDs in series` : `1 LED, ${vf} V or more`),
    logHome: (zones) => `Lives in: ${zones}`,
    logFacts: {
      lumi: 'One LED and its resistor: the most basic circuit.',
      sparkfly: 'Flies between the pines and blinks at dusk.',
      bloomled: 'Its petals take the colour of its LED.',
      gemelux: 'Two LEDs in series: their voltages add up.',
      zaplet: 'Only shows up at 12 V: its white LED needs a lot of voltage.',
      crystalux: 'Glows in the dark of Tesla Cave.',
    },
    newKind: 'New species in your log! +1 star.',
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
