import { WS } from './workshopText.js';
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
    zoneNames: { town: 'Pueblo Ohm', forest: 'Bosque Ánodo', meadow: 'Pradera Serie', lake: 'Lago Capacitor', hills: 'Cerro Tesla', cave: 'Cueva Tesla', lab: 'Laboratorio de Volta', volcano: 'Volcán Watt' },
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
      'Fuera de la batalla, arriba a la derecha bajo el mapa, están tus íconos: la Bitácora (tecla B), la Mochila (I), mis Clases (L), la Calculadora (C) para hacer tus cuentas y la música (M).',
      'Tu primera misión: atrapa una Lumi en la hierba alta, al sur del pueblo. Ahora te abro mi primera clase para que veas la ley de Ohm con dibujos.',
    ],
    voltaWaiting: ['La hierba alta está al sur del pueblo. ¡Busca una Lumi!', 'Recuerda la receta: R = (voltaje de la batería − voltaje del LED) ÷ 0,015 A. Y luego busca el valor más cercano con ◀ ▶.', 'Si quieres repasar, abre mis Clases (tecla L).'],
    voltaDone: (n, name, save = {}) => [
      `¡Bien hecho, ${name}! Atrapaste ${n === 1 ? 'tu primera Lumi' : n + ' Lumis'}. Ya entiendes la ley de Ohm mejor que muchos.`,
      'Tu Lumi favorita te sigue a todas partes. Puedes cambiarla en la Mochila.',
      'Cada color de LED pide un voltaje distinto: el rojo 2 V, el azul 3 V, el violeta 3,4 V.',
      'Y no solo hay Lumis. En cada zona vive una especie de Chispa distinta: seis en total. ¿Las atrapas todas?',
      'Al norte el Bosque Ánodo, al oeste la Pradera Serie, al este el Lago Capacitor y al sur el Cerro Tesla. Dicen que en el cerro hay una cueva.',
      'El minimapa de arriba te muestra el norte y lo que ya exploraste.',
      (save.bosses || []).includes('supercap')
        ? 'Y ya sé que venciste al Supercondensador del muelle: Tito me lo contó feliz. ¡Ni yo lo esperaba tan pronto!'
        : 'Ah, y dos problemas. En el muelle izquierdo del Lago Capacitor se instaló un Supercondensador gigante que no deja pescar a nadie.',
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
    // what Volta says the first time after a deed
    voltaNews: {
      burnt: 'Me contaron que se te quemó un LED. Tranquila, tranquilo: a mí se me quemaron cientos. Lo importante es entender por qué.',
      hat: '¡Ese sombrero te queda muy bien! Rosa debe estar feliz.',
      rocks: '¡Escuché la explosión desde aquí! Abriste la Cueva Tesla con un circuito en paralelo. Muy bien pensado.',
      supercap: '¡Tito me contó que venciste al Supercondensador! Controlaste la constante de tiempo como toda una ingeniera, todo un ingeniero.',
      gang: '¡Cayó toda la pandilla de mi laboratorio! El Diodo, el Condensador, el Transistor y el Potenciómetro.',
      esp32: '¡Venciste al ESP32! Mi laboratorio vuelve a ser mío. Gracias de verdad.',
      allSpecies: '¡Ya tienes las seis especies de Chispa en tu Bitácora!',
      logFull: '¡Tu Bitácora está completa: todas las especies y todos los colores!',
      heater: '¡Enfriaste al Calentador del Volcán Watt! Calcular la potencia, P = V² ÷ R, es lo que evita que las cosas se quemen.',
      volcanoDone: '¡Tienes todas las Magmi en tu Bitácora y el volcán está en calma! Eres la mejor exploradora, el mejor explorador que conozco.',
    },
    voltaCelebrate: (name, st) => [
      `¡${name}! ¡Lo lograste! Venciste a los seis jefes, abriste la cueva y llenaste la Bitácora entera.`,
      `Hiciste ${st.connects} conexiones y ganaste ${st.stars} estrellas. ${st.burnt ? `Quemaste ${st.burnt} ${st.burnt === 1 ? 'LED' : 'LEDs'} por el camino, y de cada uno aprendiste algo.` : 'Y no quemaste ni un solo LED. ¡Impresionante!'}`,
      'Cuando llegaste no sabías qué era una resistencia. Hoy calculas corrientes, constantes de tiempo y divisores de voltaje.',
      '¡Todo Voltlandia está de fiesta por ti! Gracias por cuidar a cada Chispa.',
      '¿Sentiste eso? Con tanta energía despertó el Volcán Watt. Se abrió un portal de lava al lado de mi casa. ¡Ve a verlo!',
    ],
    voltaAfterParty: (name) => [`¡Hola, ${name}! Todavía tengo confeti en el bigote.`, 'El portal de lava junto a mi casa lleva al Volcán Watt. Allá viven las Magmi, con tres LEDs en serie.', 'Puedes seguir atrapando Chispas y repasando en mis Clases cuando quieras.'],
    portalLoading: 'El portal está calentándose... Espera un momento.',
    portalFailed: 'El portal no encendió. Revisa tu conexión y vuelve a intentarlo.',
    portalEnter: ['Un portal de lava zumba con calor.', 'Del otro lado está el Volcán Watt.'],
    // when a talk line no longer holds
    npcAlt: {
      pescador: { 1: '¡Gracias a ti el muelle izquierdo vuelve a ser de todos! Desde que venciste al Supercondensador, los Gemelux pican otra vez.' },
      minera: { 0: 'Soy Marta, minera del Cerro Tesla. ¡Tú fuiste quien voló las rocas de la cueva!', 1: 'Con un buen circuito en paralelo pasó la corriente justa. Ahora la cueva está abierta para todos.' },
      amper: { 0: '¡Llegaste! Soy Ámper, el ayudante de Profe Volta.', 1: 'Ya venciste a toda la pandilla: el Diodo, el Condensador, el Transistor y el Potenciómetro.', 2: 'Solo queda su jefe, el ESP32, al fondo del laboratorio.' },
    },
    npcHello: {
      pila: '¡Hola otra vez!', tendera: '¡Qué gusto verte de nuevo!', faraday: 'Hola de nuevo, joven.', guarda: 'Ah, eres tú otra vez.',
      granjera: '¡Volviste!', pescador: 'Shhh... ah, eres tú. ¡Hola!', minera: '¡Hola de nuevo!', explorador: '¡Hola, colega explorador!', amper: '¡Hola otra vez!',
    },
    npcAgain: {
      pila: '¡Hola otra vez! Ya me sé de memoria lo de las pilas en serie: 1,5 V + 1,5 V = 3 V.',
      tendera: 'Vuelve cuando tengas más estrellas. Siempre tengo algo bonito para ti.',
      faraday: 'Recuerda mi consejo: primero la cuenta, después la conexión.',
      guarda: 'Las Chispérnagas siguen en los claros. Que no se te olvide: aquí las baterías son de 9 V.',
      granjera: 'Mis flores siguen en fila. Y las resistencias en serie se siguen sumando.',
      pescador: 'Shhh... sigo pescando. Ya me conoces.',
      minera: 'Sigo picando piedra. Si encuentras cristales, avísame.',
      explorador: 'Sigo buscando Cristalux en el musgo. ¡Este sitio es enorme!',
      amper: 'Las mesas del taller funcionan: en la de trabajo puedes programar un ESP32. ¡Pruébala!',
    },
    npcNews: (id, e) => ({
      pila: { firstCatch: '¡Vi tu Chispa! ¡Qué bonita! Algún día yo también voy a encender LEDs.', hat: '¡Qué sombrero tan elegante!' },
      tendera: { hat: '¡Gracias por comprar en mi tienda! Ese sombrero te queda como hecho a la medida.' },
      faraday: { burnt: 'Supe que se te quemó un LED. Ya ves: primero la cuenta. Pero no te desanimes, a todos nos pasó.', supercap: 'Así que venciste al Supercondensador. Esa sí que fue una buena cuenta.' },
      guarda: { 'caught:sparkfly': 'Vi que atrapaste una Chispérnaga. Cuídala bien: son de mi bosque.' },
      granjera: { 'caught:bloomled': '¡Atrapaste un Floreled! Ahora lleva una flor de mi pradera contigo.' },
      pescador: { supercap: '¡Venciste al Supercondensador! Ya puedo volver al muelle izquierdo. ¡Mil gracias!', 'caught:gemelux': 'Te vi con un Gemelux. Dos LEDs en serie: sus voltajes se suman, ¿no?' },
      minera: { rocks: '¡Tú volaste las rocas de la cueva! Te debo una.', 'caught:zaplet': '¡Una Centella! Solo salen con 12 V. Tienes buen ojo.' },
      explorador: { 'caught:crystalux': '¡Encontraste un Cristalux antes que yo! Me ganaste, colega.' },
      amper: { gang: '¡Venciste a toda la pandilla! Solo queda el ESP32, al fondo.', esp32: '¡Venciste al ESP32! El laboratorio vuelve a ser de Profe Volta.' },
    }[id] || {})[e] || (e === 'allDone' ? '¡Todo Voltlandia habla de ti! Venciste a todos y llenaste la Bitácora. ¡Felicidades!' : null),
    explainOk: 'Entendido',
    explainLed: (d, ohmsText) => {
      const n = (x) => String(x).replace('.', ',');
      const title = {
        burnt: '¿Por qué se quemó? Hagamos la cuenta juntos',
        hot: '¿Por qué se calentó? Hagamos la cuenta juntos',
        dim: '¿Por qué brilló tan poco? Hagamos la cuenta juntos',
        off: '¿Por qué no encendió? Hagamos la cuenta juntos',
      }[d.outcome];
      const lines = [
        `Pusiste una resistencia de ${ohmsText}.`,
        d.leds > 1
          ? `Tus ${d.leds} LEDs en serie se quedan con ${n(d.vfEach)} V cada uno: ${n(d.vfEach)} × ${d.leds} = ${n(d.vf)} V.`
          : `El LED siempre se queda con su voltaje: ${n(d.vf)} V.`,
        `A la resistencia le toca lo que sobra de la batería: ${d.volts} V − ${n(d.vf)} V = ${n(d.spare)} V.`,
        `Ley de Ohm: I = V ÷ R = ${n(d.spare)} V ÷ ${ohmsText} = ${n(d.ma)} mA.`,
        {
          burnt: `Un LED aguanta unos ${d.burn} mA como máximo. Con ${n(d.ma)} mA se quemó: la Chispa se llevó un buen susto.`,
          hot: `La Chispa se atrapa entre ${d.min} y ${d.max} mA. Con ${n(d.ma)} mA te pasaste: brilla de más y se calienta.`,
          dim: `La Chispa se atrapa entre ${d.min} y ${d.max} mA. Con ${n(d.ma)} mA no le alcanza para brillar bien.`,
          off: `Pasa tan poca corriente (${n(d.ma)} mA) que el LED ni se entera. Se atrapa entre ${d.min} y ${d.max} mA.`,
        }[d.outcome],
        d.dir === 'up'
          ? 'Más resistencia frena más la corriente. Sube la resistencia con ▶.'
          : 'Menos resistencia deja pasar más corriente. Baja la resistencia con ◀.',
      ];
      if (d.ideal) lines.push(`La cuenta exacta: R = ${n(d.spare)} V ÷ 0,015 A ≈ ${d.ideal} Ω. Busca el valor más cercano.`);
      return { title, lines };
    },
    explainBoss: (d, ohmsText, valueText, unit) => {
      const n = (x) => String(x).replace('.', ',');
      const lines = [`Pusiste una resistencia de ${ohmsText}.`];
      if (d.kind === 'tau') {
        lines.push(`Un condensador tarda en cargarse una constante de tiempo: τ = R × C.`);
        lines.push(`τ = ${ohmsText} × ${n(d.c)} F = ${valueText} s.`);
      } else if (d.kind === 'power') {
        lines.push('La resistencia convierte la energía en calor. Su potencia es P = V² ÷ R.');
        lines.push(`P = ${n(d.volts)} V × ${n(d.volts)} V ÷ ${ohmsText} = ${valueText} W.`);
      } else if (d.kind === 'divider') {
        lines.push(`En un divisor, la salida es: V × Rb ÷ (R + Rb).`);
        lines.push(`${d.volts} V × ${d.rb} Ω ÷ (${ohmsText} + ${d.rb} Ω) = ${valueText} V.`);
      } else if (d.vf > 0) {
        lines.push(`La pieza se queda con ${n(d.vf)} V. A la resistencia le toca ${n(d.volts)} V − ${n(d.vf)} V = ${n(+(d.volts - d.vf).toFixed(2))} V.`);
        lines.push(`I = V ÷ R = ${n(+(d.volts - d.vf).toFixed(2))} V ÷ ${ohmsText} = ${valueText} mA.`);
      } else {
        lines.push(`Ley de Ohm: I = V ÷ R = ${n(d.volts)} V ÷ ${ohmsText} = ${valueText} mA.`);
      }
      lines.push(`El reto pide entre ${n(d.lo)} y ${n(d.hi)} ${unit}. ${d.result === 'high' ? 'Te pasaste.' : 'Te quedaste corto.'}`);
      lines.push(d.kind === 'tau'
        ? (d.dir === 'up' ? 'Más resistencia = carga más lenta = τ más grande. Sube con ▶.' : 'Menos resistencia = carga más rápida = τ más pequeño. Baja con ◀.')
        : d.kind === 'divider'
          ? (d.dir === 'up' ? 'Más resistencia arriba = menos voltaje en la salida. Sube con ▶.' : 'Menos resistencia arriba = más voltaje en la salida. Baja con ◀.')
          : d.kind === 'power'
            ? (d.dir === 'up' ? 'Más resistencia = menos corriente = menos calor. Sube con ▶.' : 'Menos resistencia = más corriente = más calor. Baja con ◀.')
            : (d.dir === 'up' ? 'Más resistencia = menos corriente. Sube con ▶.' : 'Menos resistencia = más corriente. Baja con ◀.'));
      if (d.range) lines.push(`Sirve cualquier resistencia entre ${d.range[0]} Ω y ${d.range[1]} Ω.`);
      return { title: '¿Qué pasó? Repasemos la cuenta', lines };
    },
    sparkScared: ['¡AAAY! ¡Me quemé! ¡Eso era muchísima corriente!', '¡Uy, uy, uy! ¡Me ardió! Con más resistencia, por favor...', '¡Socorro! ¡Casi me fundo! No me hagas eso otra vez...'],
    review: (topic) => ({
      led: [
        'Oye, noté que las cuentas del LED se te están complicando. Es normal: a todos nos cuesta al empezar. Repasemos con calma.',
        'Paso 1: el LED siempre se queda con su voltaje. Rojo 2 V, amarillo 2,1 V, verde 2,2 V, azul 3 V, blanco 3,2 V, violeta 3,4 V. Si hay dos en serie, se suman.',
        'Paso 2: a la resistencia le toca lo que sobra: voltaje de la batería menos voltaje del LED.',
        'Paso 3: la Chispa quiere unos 15 mA, que son 0,015 A. Entonces R = lo que sobra ÷ 0,015.',
        'Ejemplo: batería de 9 V y LED rojo de 2 V. Sobran 7 V. 7 ÷ 0,015 ≈ 467 Ω, y el valor más cercano es 470 Ω.',
        'Y el truco: si la Chispa se quema o se calienta, sube la resistencia. Si brilla poco o no prende, bájala.',
        'Te abro mi clase con dibujos, con los números de tu última Chispa.',
      ],
      ohm: [
        'Veo que la ley de Ohm se te está resistiendo. ¡Juego de palabras! Repasémosla bien.',
        'La corriente es el empujón dividido entre el freno: I = V ÷ R.',
        'Si V está en voltios y R en ohmios, I sale en amperios. Para pasar a miliamperios, multiplica por 1000.',
        'Ejemplo: 5 V ÷ 100 Ω = 0,05 A = 50 mA. Si doblas la resistencia a 200 Ω, la corriente baja a la mitad: 25 mA.',
        'Te abro la clase de la ley de Ohm para que la veas con dibujos.',
      ],
      cap: [
        'Los condensadores te están costando. Tranquila, tranquilo: son de lo más raro al principio. Vamos despacio.',
        'Un condensador es como un tanque: se llena de carga poco a poco a través de la resistencia.',
        'Cuánto tarda lo dice la constante de tiempo: τ = R × C. R en ohmios, C en faradios, τ en segundos.',
        'Ejemplo: 100 Ω × 0,47 F = 47 s. Con 47 Ω serían unos 22 s. Más resistencia, carga más lenta.',
        'Te abro la clase de capacitores.',
      ],
      series: [
        'Noté que las conexiones en serie y en paralelo te están costando. Repasémoslas.',
        'En serie, una resistencia tras otra: se suman. 60 Ω + 60 Ω = 120 Ω, y pasa menos corriente.',
        'En paralelo, una al lado de la otra: la corriente tiene más caminos. Dos de 60 Ω en paralelo dan 30 Ω, y pasa más corriente.',
        'En un divisor de voltaje, la salida es V × Rb ÷ (R + Rb): más resistencia arriba, menos voltaje abajo.',
        'Te abro la clase de serie y paralelo.',
      ],
    }[topic] || []),
    hudTeam: (n, counts, total = 6) => `Chispas: ${n} · ${Object.values(counts || {}).filter(Boolean).length}/${total} especies`,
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
    speciesNames: { lumi: 'Lumi', sparkfly: 'Chispérnaga', bloomled: 'Floreled', gemelux: 'Gemelux', zaplet: 'Centella', crystalux: 'Cristalux', magmi: 'Magmi' },
    creatureName: (sp, c) => `${S.es.speciesNames[sp || 'lumi']} ${S.es.colorFor(sp || 'lumi', c)}`,
    twinNote: (n = 2) => `Tiene ${n === 3 ? 'tres' : 'dos'} LEDs en serie: suma sus voltajes.`,
    battery: 'Batería',
    ledVf: (vf, leds = 1, each = vf) => (leds > 1 ? `${leds} LEDs: ${Array(leds).fill(each).join(' V + ')} V = ${vf} V` : `LED: necesita ${vf} V`),
    current: (ma) => `Corriente: ${ma}`,
    pickR: 'Elige la resistencia',
    connect: 'Conectar',
    hint: 'Pista',
    flee: 'Huir',
    tries: (n) => `Intentos: ${n}`,
    keys: '← → cambia la resistencia · Enter conecta · H pista',
    hints: (h) => [
      h.leds > 1
        ? `Este tiene ${h.leds} LEDs en serie. Entre ${h.leds === 3 ? 'los tres' : 'los dos'} toman ${Array(h.leds).fill(h.vfEach).join(' + ')} = ${h.vf} V. ¿Cuánto le sobra a la resistencia?`
        : `¿Cuánto voltaje le sobra a la resistencia después de que el LED toma sus ${h.vf} V?`,
      `A la resistencia le quedan ${h.volts} − ${h.vf} = ${h.spare} V. Una Lumi feliz quiere unos ${h.ma} mA.`,
      `R = V / I = ${h.spare} V ÷ 0,015 A ≈ ${h.ideal} Ω. El valor comercial que mejor sirve es ${h.best} Ω.`,
    ],
    noMoreHints: 'Ya te di todas mis pistas. Si quieres la explicación completa, pulsa Teoría.',
    theory: 'Teoría',
    lab: 'Lab',
    calc: 'Calc',
    calcBtn: 'Calculadora',
    calcTitle: 'Calculadora',
    calcExample: 'Ejemplo: (9 − 2) ÷ 0,015. Es solo para tus cuentas: no cuenta como pista.',
    calcError: 'No se puede',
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
      amper: ['¡Llegaste! Soy Ámper, el ayudante de Profe Volta. Una pandilla de componentes rebeldes se tomó el laboratorio.', 'El Diodo, el Condensador, el Transistor y el Potenciómetro. Y al fondo, su jefe: el ESP32.', 'Cada uno te reta con un circuito distinto. Vence a los cuatro y el ESP32 tendrá que pelear contigo.', 'Y no te pierdas el taller: las mesas, el estante y los osciloscopios funcionan. Párate frente a uno y pulsa A.'],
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
    bossReading: (kind, v) => (kind === 'tau' ? `τ = ${v} s` : kind === 'divider' ? `Salida: ${v} V` : kind === 'power' ? `Potencia: ${v} W` : `Corriente: ${v} mA`),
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
    logLook: (zones) => `Pista: vive en ${zones}.`,
    logMissing: (c, zones) => `Falta el ${{ red: 'rojo', yellow: 'amarillo', green: 'verde', blue: 'azul', white: 'blanco', violet: 'violeta' }[c]}: ${zones}`,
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
    zoneNames: { town: 'Ohm Town', forest: 'Anode Forest', meadow: 'Series Meadow', lake: 'Capacitor Lake', hills: 'Tesla Hills', cave: 'Tesla Cave', lab: "Volta's Lab", volcano: 'Watt Volcano' },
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
      'Outside battle, at the top right under the map, are your icons: the Log (B key), the Bag (I), my Lessons (L), the Calculator (C) for your own sums and the music (M).',
      "Your first mission: catch a Lumi in the tall grass south of town. Now I'll open my first lesson so you can see Ohm's law with drawings.",
    ],
    voltaWaiting: ['The tall grass is south of town. Go find a Lumi!', 'Remember the recipe: R = (battery voltage − LED voltage) ÷ 0.015 A. Then find the closest value with ◀ ▶.', 'If you want to go over it, open my Lessons (L key).'],
    voltaDone: (n, name, save = {}) => [
      `Well done, ${name}! You caught ${n === 1 ? 'your first Lumi' : n + ' Lumis'}. You already get Ohm's law better than most.`,
      'Your favourite Lumi follows you everywhere. You can change it in your Bag.',
      'Each LED colour needs a different voltage: red 2 V, blue 3 V, violet 3.4 V.',
      "And there's more than Lumis. Each zone has its own kind of Spark: six in all. Can you catch them all?",
      'Anode Forest to the north, Series Meadow to the west, Capacitor Lake to the east and Tesla Hills to the south. They say there is a cave in the hills.',
      'The minimap at the top shows north and what you have explored.',
      (save.bosses || []).includes('supercap')
        ? 'And I already know you beat the Supercapacitor on the dock: Tito told me, all smiles. I did not expect it so soon!'
        : 'Oh, and two problems. A giant Supercapacitor has settled on the left dock of Capacitor Lake and nobody can fish.',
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
    voltaNews: {
      burnt: 'I heard an LED burnt out on you. Don\'t worry: I burnt hundreds. What matters is understanding why.',
      hat: 'That hat really suits you! Rosa must be happy.',
      rocks: 'I heard the blast from here! You opened Tesla Cave with a parallel circuit. Well thought out.',
      supercap: 'Tito told me you beat the Supercapacitor! You controlled the time constant like a real engineer.',
      gang: 'The whole gang in my lab is down! The Diode, the Capacitor, the Transistor and the Potentiometer.',
      esp32: 'You beat the ESP32! My lab is mine again. Thank you, truly.',
      allSpecies: 'You have all six kinds of Spark in your Log!',
      logFull: 'Your Log is complete: every kind and every colour!',
      heater: 'You cooled down the Watt Volcano Heater! Working out the power, P = V² ÷ R, is what keeps things from burning.',
      volcanoDone: 'You have every Magmi in your Log and the volcano is calm! You are the best explorer I know.',
    },
    voltaCelebrate: (name, st) => [
      `${name}! You did it! You beat all six bosses, opened the cave and filled the whole Log.`,
      `You made ${st.connects} connections and earned ${st.stars} stars. ${st.burnt ? `You burnt ${st.burnt} ${st.burnt === 1 ? 'LED' : 'LEDs'} along the way, and you learned something from each one.` : 'And you did not burn a single LED. Impressive!'}`,
      'When you arrived you did not know what a resistor was. Now you work out currents, time constants and voltage dividers.',
      'All of Voltlandia is celebrating you! Thank you for looking after every Spark.',
      'Did you feel that? All that energy woke up the Watt Volcano. A lava portal opened next to my house. Go and see it!',
    ],
    voltaAfterParty: (name) => [`Hi, ${name}! I still have confetti in my moustache.`, 'The lava portal next to my house leads to the Watt Volcano. Magmis live there, with three LEDs in series.', 'You can keep catching Sparks and going over my Lessons whenever you like.'],
    portalLoading: 'The portal is warming up... Wait a moment.',
    portalFailed: 'The portal did not light up. Check your connection and try again.',
    portalEnter: ['A lava portal hums with heat.', 'The Watt Volcano is on the other side.'],
    npcAlt: {
      pescador: { 1: 'Thanks to you the left dock belongs to everyone again! Since you beat the Supercapacitor, the Gemeluxes are biting again.' },
      minera: { 0: "I'm Marta, a Tesla Hills miner. You're the one who blew up the rocks at the cave!", 1: 'A good parallel circuit let the right current through. Now the cave is open to everyone.' },
      amper: { 0: "You made it! I'm Amper, Profe Volta's assistant.", 1: 'You already beat the whole gang: the Diode, the Capacitor, the Transistor and the Potentiometer.', 2: 'Only their boss is left, the ESP32, at the back of the lab.' },
    },
    npcHello: {
      pila: 'Hi again!', tendera: 'So good to see you again!', faraday: 'Hello again, young one.', guarda: "Ah, it's you again.",
      granjera: "You're back!", pescador: "Shhh... oh, it's you. Hi!", minera: 'Hello again!', explorador: 'Hi, fellow explorer!', amper: 'Hi again!',
    },
    npcAgain: {
      pila: 'Hi again! I know the series batteries thing by heart now: 1.5 V + 1.5 V = 3 V.',
      tendera: 'Come back when you have more stars. I always have something nice for you.',
      faraday: 'Remember my advice: do the math first, connect after.',
      guarda: "Sparkflies are still in the clearings. Don't forget: batteries here are 9 V.",
      granjera: 'My flowers are still in a row. And resistors in series still add up.',
      pescador: 'Shhh... still fishing. You know me.',
      minera: 'Still breaking rocks. If you find crystals, let me know.',
      explorador: 'Still looking for Crystaluxes in the moss. This place is huge!',
      amper: 'The workshop benches work: on the workbench you can program an ESP32. Give it a try!',
    },
    npcNews: (id, e) => ({
      pila: { firstCatch: 'I saw your Spark! So pretty! One day I will light LEDs too.', hat: 'What a stylish hat!' },
      tendera: { hat: 'Thanks for shopping at my store! That hat looks made for you.' },
      faraday: { burnt: 'I heard an LED burnt out on you. You see: math first. But don\'t lose heart, it happened to all of us.', supercap: 'So you beat the Supercapacitor. That was some good math.' },
      guarda: { 'caught:sparkfly': 'I saw you caught a Sparkfly. Look after it: they come from my forest.' },
      granjera: { 'caught:bloomled': 'You caught a Bloomled! Now you carry a flower from my meadow.' },
      pescador: { supercap: 'You beat the Supercapacitor! I can go back to the left dock. Thanks a million!', 'caught:gemelux': 'I saw you with a Gemelux. Two LEDs in series: their voltages add up, right?' },
      minera: { rocks: 'You blew up the rocks at the cave! I owe you one.', 'caught:zaplet': 'A Zaplet! They only come out at 12 V. You have a good eye.' },
      explorador: { 'caught:crystalux': 'You found a Crystalux before me! You beat me to it, friend.' },
      amper: { gang: 'You beat the whole gang! Only the ESP32 is left, at the back.', esp32: "You beat the ESP32! The lab is Profe Volta's again." },
    }[id] || {})[e] || (e === 'allDone' ? 'All of Voltlandia is talking about you! You beat everyone and filled the Log. Congratulations!' : null),
    explainOk: 'Got it',
    explainLed: (d, ohmsText) => {
      const title = {
        burnt: 'Why did it burn? Let us do the math together',
        hot: 'Why did it overheat? Let us do the math together',
        dim: 'Why was it so dim? Let us do the math together',
        off: 'Why did it not light up? Let us do the math together',
      }[d.outcome];
      const lines = [
        `You used a ${ohmsText} resistor.`,
        d.leds > 1
          ? `Your ${d.leds} LEDs in series keep ${d.vfEach} V each: ${d.vfEach} × ${d.leds} = ${d.vf} V.`
          : `The LED always keeps its own voltage: ${d.vf} V.`,
        `The resistor gets what is left of the battery: ${d.volts} V − ${d.vf} V = ${d.spare} V.`,
        `Ohm's law: I = V ÷ R = ${d.spare} V ÷ ${ohmsText} = ${d.ma} mA.`,
        {
          burnt: `An LED takes about ${d.burn} mA at most. At ${d.ma} mA it burnt: the Spark got quite a scare.`,
          hot: `A Spark is caught between ${d.min} and ${d.max} mA. At ${d.ma} mA you went over: it shines too hard and heats up.`,
          dim: `A Spark is caught between ${d.min} and ${d.max} mA. ${d.ma} mA is not enough for it to shine well.`,
          off: `So little current flows (${d.ma} mA) that the LED does not even notice. It is caught between ${d.min} and ${d.max} mA.`,
        }[d.outcome],
        d.dir === 'up'
          ? 'More resistance holds the current back more. Raise the resistance with ▶.'
          : 'Less resistance lets more current through. Lower the resistance with ◀.',
      ];
      if (d.ideal) lines.push(`The exact math: R = ${d.spare} V ÷ 0.015 A ≈ ${d.ideal} Ω. Find the closest value.`);
      return { title, lines };
    },
    explainBoss: (d, ohmsText, valueText, unit) => {
      const lines = [`You used a ${ohmsText} resistor.`];
      if (d.kind === 'tau') {
        lines.push('A capacitor takes one time constant to charge: τ = R × C.');
        lines.push(`τ = ${ohmsText} × ${d.c} F = ${valueText} s.`);
      } else if (d.kind === 'power') {
        lines.push('The resistor turns energy into heat. Its power is P = V² ÷ R.');
        lines.push(`P = ${d.volts} V × ${d.volts} V ÷ ${ohmsText} = ${valueText} W.`);
      } else if (d.kind === 'divider') {
        lines.push('In a divider, the output is: V × Rb ÷ (R + Rb).');
        lines.push(`${d.volts} V × ${d.rb} Ω ÷ (${ohmsText} + ${d.rb} Ω) = ${valueText} V.`);
      } else if (d.vf > 0) {
        lines.push(`The part keeps ${d.vf} V. The resistor gets ${d.volts} V − ${d.vf} V = ${+(d.volts - d.vf).toFixed(2)} V.`);
        lines.push(`I = V ÷ R = ${+(d.volts - d.vf).toFixed(2)} V ÷ ${ohmsText} = ${valueText} mA.`);
      } else {
        lines.push(`Ohm's law: I = V ÷ R = ${d.volts} V ÷ ${ohmsText} = ${valueText} mA.`);
      }
      lines.push(`The challenge asks for ${d.lo} to ${d.hi} ${unit}. ${d.result === 'high' ? 'You went over.' : 'You fell short.'}`);
      lines.push(d.kind === 'tau'
        ? (d.dir === 'up' ? 'More resistance = slower charge = bigger τ. Raise it with ▶.' : 'Less resistance = faster charge = smaller τ. Lower it with ◀.')
        : d.kind === 'divider'
          ? (d.dir === 'up' ? 'More resistance on top = less voltage at the output. Raise it with ▶.' : 'Less resistance on top = more voltage at the output. Lower it with ◀.')
          : d.kind === 'power'
            ? (d.dir === 'up' ? 'More resistance = less current = less heat. Raise it with ▶.' : 'Less resistance = more current = more heat. Lower it with ◀.')
            : (d.dir === 'up' ? 'More resistance = less current. Raise it with ▶.' : 'Less resistance = more current. Lower it with ◀.'));
      if (d.range) lines.push(`Any resistor between ${d.range[0]} Ω and ${d.range[1]} Ω works.`);
      return { title: 'What happened? Let us go over the math', lines };
    },
    sparkScared: ['OUCH! I got burnt! That was way too much current!', 'Ow, ow, ow! That stung! More resistance, please...', 'Help! I nearly melted! Please don\'t do that again...'],
    review: (topic) => ({
      led: [
        'Hey, I noticed the LED math is giving you trouble. That is normal: it is hard for everyone at first. Let us go over it calmly.',
        'Step 1: the LED always keeps its own voltage. Red 2 V, yellow 2.1 V, green 2.2 V, blue 3 V, white 3.2 V, violet 3.4 V. Two in series add up.',
        'Step 2: the resistor gets what is left: battery voltage minus LED voltage.',
        'Step 3: a Spark wants about 15 mA, which is 0.015 A. So R = what is left ÷ 0.015.',
        'Example: a 9 V battery and a 2 V red LED. 7 V are left. 7 ÷ 0.015 ≈ 467 Ω, and the closest value is 470 Ω.',
        'And the trick: if the Spark burns or heats up, raise the resistance. If it is dim or off, lower it.',
        'I am opening my lesson with drawings, using the numbers of your last Spark.',
      ],
      ohm: [
        "I see Ohm's law is putting up some resistance. Pun intended! Let us go over it properly.",
        'Current is the push divided by the brake: I = V ÷ R.',
        'With V in volts and R in ohms, I comes out in amps. To get milliamps, multiply by 1000.',
        'Example: 5 V ÷ 100 Ω = 0.05 A = 50 mA. Double the resistance to 200 Ω and the current halves: 25 mA.',
        "I am opening the Ohm's law lesson so you can see it with drawings.",
      ],
      cap: [
        'Capacitors are giving you trouble. Don\'t worry: they are the strangest part at first. Let us go slowly.',
        'A capacitor is like a tank: it fills with charge little by little through the resistor.',
        'How long it takes is the time constant: τ = R × C. R in ohms, C in farads, τ in seconds.',
        'Example: 100 Ω × 0.47 F = 47 s. With 47 Ω it would be about 22 s. More resistance, slower charge.',
        'I am opening the capacitors lesson.',
      ],
      series: [
        'I noticed series and parallel are giving you trouble. Let us go over them.',
        'In series, one resistor after another: they add up. 60 Ω + 60 Ω = 120 Ω, and less current flows.',
        'In parallel, side by side: the current has more paths. Two 60 Ω in parallel make 30 Ω, and more current flows.',
        'In a voltage divider, the output is V × Rb ÷ (R + Rb): more resistance on top, less voltage below.',
        'I am opening the series and parallel lesson.',
      ],
    }[topic] || []),
    hudTeam: (n, counts, total = 6) => `Sparks: ${n} · ${Object.values(counts || {}).filter(Boolean).length}/${total} kinds`,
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
    speciesNames: { lumi: 'Lumi', sparkfly: 'Sparkfly', bloomled: 'Bloomled', gemelux: 'Gemelux', zaplet: 'Zaplet', crystalux: 'Crystalux', magmi: 'Magmi' },
    creatureName: (sp, c) => `${S.en.colors[c]} ${S.en.speciesNames[sp || 'lumi']}`.replace(/^./, (l) => l.toUpperCase()),
    twinNote: (n = 2) => `It has ${n === 3 ? 'three' : 'two'} LEDs in series: add up their voltages.`,
    battery: 'Battery',
    ledVf: (vf, leds = 1, each = vf) => (leds > 1 ? `${leds} LEDs: ${Array(leds).fill(each).join(' V + ')} V = ${vf} V` : `LED: needs ${vf} V`),
    current: (ma) => `Current: ${ma}`,
    pickR: 'Pick the resistor',
    connect: 'Connect',
    hint: 'Hint',
    flee: 'Run',
    tries: (n) => `Tries: ${n}`,
    keys: '← → change resistor · Enter connects · H hint',
    hints: (h) => [
      h.leds > 1
        ? `This one has ${h.leds} LEDs in series. Together they take ${Array(h.leds).fill(h.vfEach).join(' + ')} = ${h.vf} V. How much is left for the resistor?`
        : `How much voltage is left for the resistor after the LED takes its ${h.vf} V?`,
      `The resistor gets ${h.volts} − ${h.vf} = ${h.spare} V. A happy Lumi wants about ${h.ma} mA.`,
      `R = V / I = ${h.spare} V ÷ 0.015 A ≈ ${h.ideal} Ω. The best standard value is ${h.best} Ω.`,
    ],
    noMoreHints: "That's all my hints. For the full explanation, press Theory.",
    theory: 'Theory',
    lab: 'Lab',
    calc: 'Calc',
    calcBtn: 'Calculator',
    calcTitle: 'Calculator',
    calcExample: "Example: (9 − 2) ÷ 0.015. It's just for your own sums: it doesn't count as a hint.",
    calcError: "Can't do that",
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
      amper: ["You made it! I'm Amper, Profe Volta's assistant. A gang of rebel components took over the lab.", 'The Diode, the Capacitor, the Transistor and the Potentiometer. And at the back, their boss: the ESP32.', 'Each one challenges you with a different circuit. Beat all four and the ESP32 will have to face you.', 'And do not miss the workshop: the benches, the rack and the oscilloscopes work. Stand in front of one and press A.'],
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
    bossReading: (kind, v) => (kind === 'tau' ? `τ = ${v} s` : kind === 'divider' ? `Output: ${v} V` : kind === 'power' ? `Power: ${v} W` : `Current: ${v} mA`),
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
    logLook: (zones) => `Hint: look in ${zones}.`,
    logMissing: (c, zones) => `Missing ${c}: ${zones}`,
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

Object.assign(S.es, WS.es);
Object.assign(S.en, WS.en);

/**
 * Add texts from a world that loads later (the Volcán Watt). Maps such as speciesNames are
 * merged; a function keyed by id first (like bossGoal) answers for the new ids and keeps the old ones.
 */
export function addTexts(more) {
  for (const [l, entries] of Object.entries(more)) {
    const base = S[l];
    if (!base) continue;
    for (const [k, v] of Object.entries(entries)) {
      const old = base[k];
      if (typeof old === 'function' && v && typeof v === 'object' && !Array.isArray(v)) {
        base[k] = (id, ...rest) => (id in v ? (typeof v[id] === 'function' ? v[id](...rest) : Array.isArray(v[id]) && rest.length ? v[id][rest[0]] : v[id]) : old(id, ...rest));
      } else if (old && typeof old === 'object' && !Array.isArray(old) && v && typeof v === 'object' && !Array.isArray(v)) {
        base[k] = { ...old, ...v };
      } else {
        base[k] = v;
      }
    }
  }
}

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
