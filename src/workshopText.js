// Texts for Volta's workshop (the bench, the rack and the oscilloscope), merged into i18n.
const es1 = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
const en1 = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
const ohmsEs = (o) => (o >= 1000 ? `${String(o / 1000).replace('.', ',')} kΩ` : `${o} Ω`);
const ohmsEn = (o) => (o >= 1000 ? `${o / 1000} kΩ` : `${o} Ω`);
const ufEs = (u) => `${u} µF`;

export const WS = {
  es: {
    wbTitle: 'Taller de Profe Volta',
    wbTabs: { rack: 'Estante', bench: 'Mesa', scope: 'Osciloscopio' },
    wbHelpBtn: '?',
    wbOhms: ohmsEs,
    wbUf: ufEs,
    // the first time you use each tool, Profe Volta explains it
    wbGuide: {
      rack: [
        'Este es el estante de piezas. Aquí guardo todo lo que vas a usar en la mesa.',
        'Toca una pieza de la lista y te cuento qué es, cómo se conecta y en qué fijarte.',
        'Empieza por el LED y la resistencia: son la pareja de casi todos los circuitos.',
      ],
      bench: [
        'Esta es la mesa de trabajo, con un ESP32: un microcontrolador, una pequeña computadora que enciende cosas según un programa.',
        'Arriba eliges la fuente, el color del LED, la resistencia y el programa. Abajo ves el código que corre el ESP32.',
        'Pulsa Probar para encender el circuito. El multímetro te muestra la corriente y los voltajes, y yo te explico el resultado.',
        'Cuidado: un pin del ESP32 da 3,3 V y aguanta unos 20 mA. Más que eso lo recalienta.',
      ],
      scope: [
        'Este es el osciloscopio: dibuja cómo cambia un voltaje con el tiempo.',
        'Arriba, en la fila Vista, cambias de modo con ◀ ▶: Carga RC o PWM. Cada reto te dice qué vista usar.',
        'En Carga RC eliges una resistencia y un condensador y ves cómo se carga. La constante de tiempo es τ = R × C.',
        'En PWM ves cómo el ESP32 enciende y apaga un pin muy rápido para dar medio brillo. Cambia el ciclo de trabajo con ◀ ▶.',
        'Pulsa Medir y te explico por qué la curva sale así. Si hay más, pulsa ? o toca mi recuadro para seguir.',
      ],
    },
    wbHelp: {
      rack: 'Toca una pieza para ver qué es y cómo se usa.',
      bench: 'Elige fuente, LED, resistencia y programa con ◀ ▶, y pulsa Probar.',
      scope: 'En la fila Vista cambias entre Carga RC y PWM con ◀ ▶. Ajusta los valores y pulsa Medir.',
    },
    wbParts: {
      led: { name: 'LED', what: 'Un diodo que da luz. Cada color necesita su propio voltaje: rojo unos 2 V, azul unos 3 V.', how: 'La pata larga (ánodo) va hacia el positivo. Siempre con una resistencia en serie.', tip: 'Le gustan de 5 a 20 mA. Por encima de 30 mA se quema.' },
      resistor: { name: 'Resistencia', what: 'Frena la corriente. Se mide en ohmios (Ω).', how: 'No tiene lado: va en serie con el LED. Calcula R = (V − Vf) ÷ I.', tip: 'Las bandas de colores dicen su valor. Más ohmios, menos corriente.' },
      esp32: { name: 'ESP32', what: 'Un microcontrolador con WiFi: lee botones y sensores y enciende LEDs según su programa.', how: 'Sus pines GPIO dan 3,3 V. El pin 5V y el GND sirven para alimentar otras piezas.', tip: 'Cada pin aguanta unos 20 mA. Para algo que gaste más, usa un transistor.' },
      button: { name: 'Pulsador', what: 'Un interruptor que solo conecta mientras lo presionas.', how: 'Un lado al pin GPIO 4 y el otro a GND. Con INPUT_PULLUP el pin lee LOW al pulsar.', tip: 'Sin la resistencia de pull-up, el pin "flota" y lee valores al azar.' },
      pot: { name: 'Potenciómetro', what: 'Una resistencia con perilla: es un divisor de voltaje que tú ajustas.', how: 'Extremos a 3,3 V y GND, pata del medio a un pin analógico, como el GPIO 34.', tip: 'El ESP32 lo lee de 0 a 4095 con analogRead.' },
      cap: { name: 'Condensador', what: 'Guarda carga eléctrica, como un tanque pequeño.', how: 'Con una resistencia en serie se carga poco a poco. Los electrolíticos tienen polo: la pata corta va a GND.', tip: 'En τ = R × C segundos llega al 63 % del voltaje.' },
      meter: { name: 'Multímetro', what: 'Mide voltaje, corriente y resistencia.', how: 'El voltaje se mide en paralelo con la pieza; la corriente, en serie con el circuito.', tip: 'En la mesa te muestra I, el voltaje de la resistencia y el del LED.' },
      scope: { name: 'Osciloscopio', what: 'Dibuja un voltaje a lo largo del tiempo.', how: 'La punta va al punto que quieres ver y la pinza a GND.', tip: 'Ideal para ver cargas de condensadores y señales PWM.' },
    },
    wbPartLabels: { what: 'Qué es', how: 'Cómo se usa', tip: 'Ojo' },
    wbRows: { source: 'Fuente', led: 'LED', res: 'Resistencia', prog: 'Programa', input: 'Entrada', r: 'Resistencia', c: 'Condensador', v: 'Fuente', duty: 'Ciclo', mode: 'Vista' },
    wbSources: { gpio: 'GPIO 2 · 3,3 V', v5: 'Pin 5V · 5 V', bat9: 'Batería · 9 V' },
    wbColors: { red: 'Rojo', yellow: 'Amarillo', green: 'Verde', blue: 'Azul', white: 'Blanco', violet: 'Violeta' },
    wbPrograms: { on: 'Encender', blink: 'Parpadear', button: 'Botón', pot: 'Potenciómetro' },
    wbProgramNote: {
      on: 'pinMode pone el pin como salida y digitalWrite(HIGH) le da 3,3 V.',
      blink: 'Prende, espera 500 ms, apaga, espera 500 ms, y repite para siempre.',
      button: 'Lee el pulsador en el GPIO 4 y copia su estado al LED.',
      pot: 'Lee la perilla (0 a 4095) y la pasa a brillo PWM (0 a 255).',
    },
    wbNoProgram: '// Este circuito no pasa por el ESP32:\n// el programa no lo controla.',
    wbRun: 'Probar',
    wbStop: 'Parar',
    wbPress: 'Pulsar',
    wbKnob: (p) => `Perilla ${Math.round(p * 100)} %`,
    wbAdc: (adc, duty) => `analogRead = ${adc} → ledcWrite = ${duty}`,
    wbMeter: (c, level) => [
      `I = ${c.state === 'tooLow' ? '0' : es1(c.mA * level)} mA${level > 0 && level < 1 ? ' (promedio)' : ''}`,
      `V resistencia = ${es1(c.vR, 2)} V`,
      `V LED = ${es1(c.vLed, 1)} V`,
    ],
    wbPin: { ok: 'Pin del ESP32: bien', hot: 'Pin del ESP32: ¡caliente!', damage: 'Pin del ESP32: ¡se daña!' },
    wbResult: (c, srcName) => {
      if (c.state === 'tooLow') return `${srcName} no alcanza: este LED necesita ${es1(c.vf)} V para encender. Prueba otro color o una fuente mayor.`;
      const calc = `I = (${es1(c.volts)} − ${es1(c.vf)}) ÷ ${c.ohms} = ${es1(c.mA)} mA.`;
      if (c.pin === 'damage') return `${calc} Eso daña el pin del ESP32 (máximo unos 40 mA) y quema el LED. Sube la resistencia con ▶.`;
      if (c.pin === 'hot') return `${calc} El LED aguanta, pero el pin del ESP32 se recalienta: pasa de 20 mA. Sube la resistencia.`;
      return `${calc} ${({
        burnt: 'Más de 30 mA: el LED se quemó. Sube la resistencia.',
        bright: 'Brilla demasiado: más de 20 mA le acorta la vida. Sube un poco la resistencia.',
        good: '¡Perfecto! Entre 5 y 20 mA el LED brilla bien y dura años.',
        dim: 'Muy poca corriente: se ve débil. Baja la resistencia con ◀.',
        faint: 'Casi nada de corriente: no se nota. Baja mucho la resistencia.',
      })[c.state]}`;
    },
    wbNeedsGpio: 'El programa solo controla el pin GPIO. Con esta fuente el LED queda siempre encendido.',
    wbPressHint: 'Mantén pulsado el botón Pulsar: el pin lee LOW y el LED se enciende.',
    wbPotHint: 'Gira la perilla con ◀ ▶ y mira cómo cambia el brillo.',
    wbChallengesBtn: (d, n) => `Retos ${d}/${n}`,
    wbChallenges: {
      safeLed: 'Enciende un LED desde el GPIO 2 con el programa Encender, entre 5 y 20 mA.',
      blink: 'Haz que el LED parpadee desde el GPIO 2 sin pasar de 20 mA.',
      button: 'Usa el programa Botón y enciende el LED pulsando, con buena corriente.',
      pot: 'Usa el programa Potenciómetro y cambia el brillo con la perilla.',
      tau1: 'En el osciloscopio, con la Vista en Carga RC, arma una carga con τ cercano a 1 segundo (τ = R × C) y pulsa Medir.',
      pwmHalf: 'En el osciloscopio, cambia la Vista a PWM con ◀ ▶, deja el Ciclo en 50 % y pulsa Medir.',
    },
    wbChallengeLine: (i, n, text) => `Reto ${i} de ${n}: ${text}`,
    wbChallengeWon: (text) => `¡Reto cumplido! ${text} Te ganaste 1 estrella.`,
    wbAllDone: '¡Completaste todos los retos del taller! Ya sabes programar un ESP32 y leer un osciloscopio.',
    wbScopeModes: { rc: 'Carga RC', pwm: 'PWM' },
    wbMeasure: 'Medir',
    wbTau: (r, c, tau) => `τ = R × C = ${ohmsEs(r)} × ${ufEs(c)} = ${es1(tau, 3)} s`,
    wbTauNote: (tau, v) => `En ${es1(tau, 2)} s llega al 63 % (${es1(v * 0.632, 2)} V). En 5τ ya está casi lleno.`,
    wbTauSlow: (w) => `Tan lento que no termina de cargar en los ${w} s de la pantalla: baja R o C.`,
    wbPwm: (d, avg) => `Encendido el ${Math.round(d * 100)} % del tiempo → promedio ${es1(avg, 2)}\u00a0V`,
    wbPwmNote: 'El LED parpadea miles de veces por segundo; tu ojo solo ve el promedio, y por eso brilla menos.',
    wbAxis: { t: 't (s)', v: 'V' },
    wbKeys: '← → cambia · ↑ ↓ fila · Enter prueba · H sigue · Esc cierra',
    wbMore: '▼ ? sigue',
    // why each thing happens on the oscilloscope, told by Profe Volta
    wbWhyMode: {
      rc: 'Vista en Carga RC: aquí ves cómo una resistencia llena un condensador. Elige R y C y pulsa Medir.',
      pwm: 'Vista en PWM: aquí ves cómo el ESP32 prende y apaga un pin muy rápido. Cambia el Ciclo y pulsa Medir.',
    },
    wbWhyR: (up, tau) => (up
      ? `Subiste la resistencia: frena más la corriente, la carga entra más despacio y el condensador tarda más en llenarse. Ahora τ = ${es1(tau, 3)} s.`
      : `Bajaste la resistencia: deja pasar más corriente, la carga entra más rápido y el condensador se llena antes. Ahora τ = ${es1(tau, 3)} s.`),
    wbWhyC: (up, tau) => (up
      ? `Un condensador más grande guarda más carga, como un tanque más grande: con la misma corriente tarda más en llenarse. Ahora τ = ${es1(tau, 3)} s.`
      : `Un condensador más pequeño guarda menos carga, así que con la misma corriente se llena antes. Ahora τ = ${es1(tau, 3)} s.`),
    wbWhyV: (v) => `Con ${es1(v, 1)} V la curva llega más arriba, pero no más rápido: el tiempo solo depende de R y C. En τ siempre llega al 63 % de la fuente.`,
    wbWhyDuty: (d, avg) => (d <= 0
      ? 'Con 0 % el pin nunca se prende: 0 V todo el tiempo y el LED apagado.'
      : d >= 1 ? 'Con 100 % el pin nunca se apaga: es igual que dejarlo en HIGH, 3,3 V fijos y brillo completo.'
        : `Ahora el pin pasa prendido el ${Math.round(d * 100)} % de cada periodo y apagado el resto, así que el promedio es ${es1(avg, 2)} V.`),
    wbWhyRc: (tau, v, slow, w) => [
      `¿Por qué la curva sube rápido y luego se aplana? Al empezar, el condensador está vacío: los ${es1(v, 1)} V de la fuente quedan sobre la resistencia y pasa mucha corriente.`,
      'Mientras se llena, el condensador sube su propio voltaje y "empuja de vuelta". A la resistencia le queda menos voltaje, pasa menos corriente y la carga entra cada vez más lento.',
      `τ = R × C = ${es1(tau, 3)} s es la constante de tiempo: en τ llega al 63 % (${es1(v * 0.632, 2)} V), en 3τ al 95 % y en 5τ al 99 %. El 63 % sale de 1 − 1/e ≈ 0,632.`,
      slow
        ? `Con τ = ${es1(tau, 3)} s la carga es tan lenta que no termina en los ${w} s de la pantalla. Baja R o C para verla completa.`
        : 'Para eso sirve un RC: hace retardos y temporizadores, suaviza señales y convierte un PWM en un voltaje casi fijo.',
    ],
    wbWhyPwm: (d, avg) => [
      '¿Por qué la señal tiene forma de escalones? Un pin digital del ESP32 solo sabe dar 0 V o 3,3 V: no puede dar "medio voltaje".',
      `Para imitarlo, lo prende y apaga cientos o miles de veces por segundo. El ciclo de trabajo es la parte de cada periodo que pasa prendido: aquí ${Math.round(d * 100)} %.`,
      `Promedio = 3,3 V × ${Math.round(d * 100)} % = ${es1(avg, 2)} V. La línea amarilla marca ese promedio.`,
      'Tu ojo no alcanza a ver parpadeos tan rápidos y promedia la luz, por eso el LED se ve más tenue. Igual se controla la velocidad de un motor: recibe la potencia promedio.',
    ],
    // Volta and Amper talk about the workshop
    voltaWorkshop: (d, n) => (d === 0
      ? '¿Ya probaste mi taller? En el laboratorio hay una mesa con un ESP32, un estante de piezas y un osciloscopio. ¡Te enseño a usar cada uno!'
      : d < n ? `En mi taller llevas ${d} de ${n} retos. Pásate cuando quieras: la mesa con el ESP32 te espera.` : null),
    labEnterWorkshop: 'Las mesas de trabajo zumban. Párate frente a una mesa, un estante o un osciloscopio y pulsa A.',
  },
  en: {
    wbTitle: "Profe Volta's Workshop",
    wbTabs: { rack: 'Rack', bench: 'Bench', scope: 'Scope' },
    wbHelpBtn: '?',
    wbOhms: ohmsEn,
    wbUf: ufEs,
    wbGuide: {
      rack: [
        'This is the parts rack. It holds everything you will use on the bench.',
        'Tap a part in the list and I will tell you what it is, how to wire it and what to watch out for.',
        'Start with the LED and the resistor: they are the pair in almost every circuit.',
      ],
      bench: [
        'This is the workbench, with an ESP32: a microcontroller, a tiny computer that switches things on following a program.',
        'At the top you pick the source, the LED colour, the resistor and the program. Below you see the code the ESP32 runs.',
        'Press Test to power the circuit. The multimeter shows the current and voltages, and I explain the result.',
        'Careful: an ESP32 pin gives 3.3 V and handles about 20 mA. More than that overheats it.',
      ],
      scope: [
        'This is the oscilloscope: it draws how a voltage changes over time.',
        'At the top, on the View row, you switch mode with ◀ ▶: RC charge or PWM. Each challenge tells you which view to use.',
        'In RC charge you pick a resistor and a capacitor and watch it charge. The time constant is τ = R × C.',
        'In PWM you see how the ESP32 switches a pin on and off very fast to give half brightness. Change the duty cycle with ◀ ▶.',
        'Press Measure and I will explain why the curve looks like that. If there is more, press ? or tap my box to go on.',
      ],
    },
    wbHelp: {
      rack: 'Tap a part to see what it is and how to use it.',
      bench: 'Pick source, LED, resistor and program with ◀ ▶, then press Test.',
      scope: 'On the View row you switch between RC charge and PWM with ◀ ▶. Set the values and press Measure.',
    },
    wbParts: {
      led: { name: 'LED', what: 'A diode that gives light. Each colour needs its own voltage: red about 2 V, blue about 3 V.', how: 'The long leg (anode) goes towards positive. Always with a resistor in series.', tip: 'It likes 5 to 20 mA. Above 30 mA it burns.' },
      resistor: { name: 'Resistor', what: 'It slows the current down. Measured in ohms (Ω).', how: 'It has no side: put it in series with the LED. Work out R = (V − Vf) ÷ I.', tip: 'The colour bands give its value. More ohms, less current.' },
      esp32: { name: 'ESP32', what: 'A microcontroller with WiFi: it reads buttons and sensors and lights LEDs following its program.', how: 'Its GPIO pins give 3.3 V. The 5V pin and GND power other parts.', tip: 'Each pin handles about 20 mA. For anything hungrier, use a transistor.' },
      button: { name: 'Push button', what: 'A switch that only connects while you press it.', how: 'One side to GPIO 4, the other to GND. With INPUT_PULLUP the pin reads LOW when pressed.', tip: 'Without the pull-up resistor the pin "floats" and reads random values.' },
      pot: { name: 'Potentiometer', what: 'A resistor with a knob: a voltage divider you adjust.', how: 'Ends to 3.3 V and GND, middle leg to an analog pin, like GPIO 34.', tip: 'The ESP32 reads it from 0 to 4095 with analogRead.' },
      cap: { name: 'Capacitor', what: 'It stores electric charge, like a small tank.', how: 'With a resistor in series it charges slowly. Electrolytics have polarity: the short leg goes to GND.', tip: 'In τ = R × C seconds it reaches 63 % of the voltage.' },
      meter: { name: 'Multimeter', what: 'It measures voltage, current and resistance.', how: 'Voltage is measured across the part; current, in series with the circuit.', tip: 'On the bench it shows I, the resistor voltage and the LED voltage.' },
      scope: { name: 'Oscilloscope', what: 'It draws a voltage over time.', how: 'The probe goes on the point you want to see and the clip on GND.', tip: 'Great for capacitor charges and PWM signals.' },
    },
    wbPartLabels: { what: 'What it is', how: 'How to use it', tip: 'Watch out' },
    wbRows: { source: 'Source', led: 'LED', res: 'Resistor', prog: 'Program', input: 'Input', r: 'Resistor', c: 'Capacitor', v: 'Source', duty: 'Duty', mode: 'View' },
    wbSources: { gpio: 'GPIO 2 · 3.3 V', v5: '5V pin · 5 V', bat9: 'Battery · 9 V' },
    wbColors: { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue', white: 'White', violet: 'Violet' },
    wbPrograms: { on: 'Switch on', blink: 'Blink', button: 'Button', pot: 'Potentiometer' },
    wbProgramNote: {
      on: 'pinMode makes the pin an output and digitalWrite(HIGH) gives it 3.3 V.',
      blink: 'On, wait 500 ms, off, wait 500 ms, and repeat forever.',
      button: 'Reads the button on GPIO 4 and copies its state to the LED.',
      pot: 'Reads the knob (0 to 4095) and turns it into PWM brightness (0 to 255).',
    },
    wbNoProgram: "// This circuit doesn't go through the ESP32:\n// the program doesn't control it.",
    wbRun: 'Test',
    wbStop: 'Stop',
    wbPress: 'Press',
    wbKnob: (p) => `Knob ${Math.round(p * 100)} %`,
    wbAdc: (adc, duty) => `analogRead = ${adc} → ledcWrite = ${duty}`,
    wbMeter: (c, level) => [
      `I = ${c.state === 'tooLow' ? '0' : en1(c.mA * level)} mA${level > 0 && level < 1 ? ' (average)' : ''}`,
      `V resistor = ${en1(c.vR, 2)} V`,
      `V LED = ${en1(c.vLed, 1)} V`,
    ],
    wbPin: { ok: 'ESP32 pin: fine', hot: 'ESP32 pin: hot!', damage: 'ESP32 pin: damaged!' },
    wbResult: (c, srcName) => {
      if (c.state === 'tooLow') return `${srcName} is not enough: this LED needs ${en1(c.vf)} V to light. Try another colour or a bigger source.`;
      const calc = `I = (${en1(c.volts)} − ${en1(c.vf)}) ÷ ${c.ohms} = ${en1(c.mA)} mA.`;
      if (c.pin === 'damage') return `${calc} That damages the ESP32 pin (about 40 mA max) and burns the LED. Raise the resistor with ▶.`;
      if (c.pin === 'hot') return `${calc} The LED survives, but the ESP32 pin overheats: it is over 20 mA. Raise the resistor.`;
      return `${calc} ${({
        burnt: 'Over 30 mA: the LED burnt. Raise the resistor.',
        bright: 'Too bright: over 20 mA shortens its life. Raise the resistor a little.',
        good: 'Perfect! Between 5 and 20 mA the LED glows well and lasts for years.',
        dim: 'Very little current: it looks weak. Lower the resistor with ◀.',
        faint: 'Hardly any current: you cannot see it. Lower the resistor a lot.',
      })[c.state]}`;
    },
    wbNeedsGpio: 'The program only drives the GPIO pin. With this source the LED just stays on.',
    wbPressHint: 'Hold the Press button: the pin reads LOW and the LED lights up.',
    wbPotHint: 'Turn the knob with ◀ ▶ and watch the brightness change.',
    wbChallengesBtn: (d, n) => `Challenges ${d}/${n}`,
    wbChallenges: {
      safeLed: 'Light an LED from GPIO 2 with the Switch on program, between 5 and 20 mA.',
      blink: 'Make the LED blink from GPIO 2 without going over 20 mA.',
      button: 'Use the Button program and light the LED by pressing, with a good current.',
      pot: 'Use the Potentiometer program and change the brightness with the knob.',
      tau1: 'On the oscilloscope, with View on RC charge, build a charge with τ close to 1 second (τ = R × C) and press Measure.',
      pwmHalf: 'On the oscilloscope, switch View to PWM with ◀ ▶, set Duty to 50 % and press Measure.',
    },
    wbChallengeLine: (i, n, text) => `Challenge ${i} of ${n}: ${text}`,
    wbChallengeWon: (text) => `Challenge done! ${text} You earned 1 star.`,
    wbAllDone: 'You finished every workshop challenge! You can now program an ESP32 and read an oscilloscope.',
    wbScopeModes: { rc: 'RC charge', pwm: 'PWM' },
    wbMeasure: 'Measure',
    wbTau: (r, c, tau) => `τ = R × C = ${ohmsEn(r)} × ${c} µF = ${en1(tau, 3)} s`,
    wbTauNote: (tau, v) => `At ${en1(tau, 2)} s it reaches 63 % (${en1(v * 0.632, 2)} V). By 5τ it is almost full.`,
    wbTauSlow: (w) => `So slow it does not finish charging in the ${w} s on screen: lower R or C.`,
    wbPwm: (d, avg) => `On ${Math.round(d * 100)} % of the time → average ${en1(avg, 2)}\u00a0V`,
    wbPwmNote: 'The LED flickers thousands of times a second; your eye only sees the average, so it glows dimmer.',
    wbAxis: { t: 't (s)', v: 'V' },
    wbKeys: '← → change · ↑ ↓ row · Enter test · H more · Esc close',
    wbMore: '▼ ? more',
    wbWhyMode: {
      rc: 'View on RC charge: here you see a resistor filling a capacitor. Pick R and C and press Measure.',
      pwm: 'View on PWM: here you see the ESP32 switching a pin on and off very fast. Change the Duty and press Measure.',
    },
    wbWhyR: (up, tau) => (up
      ? `You raised the resistor: it holds back more current, charge flows in slower and the capacitor takes longer to fill. Now τ = ${en1(tau, 3)} s.`
      : `You lowered the resistor: more current gets through, charge flows in faster and the capacitor fills sooner. Now τ = ${en1(tau, 3)} s.`),
    wbWhyC: (up, tau) => (up
      ? `A bigger capacitor holds more charge, like a bigger tank: with the same current it takes longer to fill. Now τ = ${en1(tau, 3)} s.`
      : `A smaller capacitor holds less charge, so with the same current it fills sooner. Now τ = ${en1(tau, 3)} s.`),
    wbWhyV: (v) => `With ${en1(v, 1)} V the curve climbs higher, but not faster: the timing only depends on R and C. At τ it always reaches 63 % of the source.`,
    wbWhyDuty: (d, avg) => (d <= 0
      ? 'At 0 % the pin never turns on: 0 V all the time and the LED stays off.'
      : d >= 1 ? 'At 100 % the pin never turns off: same as leaving it HIGH, a steady 3.3 V and full brightness.'
        : `Now the pin is on for ${Math.round(d * 100)} % of every period and off the rest, so the average is ${en1(avg, 2)} V.`),
    wbWhyRc: (tau, v, slow, w) => [
      `Why does the curve rise fast and then flatten? At first the capacitor is empty: the source's ${en1(v, 1)} V all sit across the resistor and a lot of current flows.`,
      'As it fills, the capacitor builds up its own voltage and "pushes back". The resistor is left with less voltage, less current flows and the charge comes in slower and slower.',
      `τ = R × C = ${en1(tau, 3)} s is the time constant: at τ it reaches 63 % (${en1(v * 0.632, 2)} V), at 3τ 95 % and at 5τ 99 %. The 63 % comes from 1 − 1/e ≈ 0.632.`,
      slow
        ? `With τ = ${en1(tau, 3)} s the charge is so slow it does not finish in the ${w} s on screen. Lower R or C to see all of it.`
        : 'That is what an RC is for: delays and timers, smoothing signals, and turning PWM into an almost steady voltage.',
    ],
    wbWhyPwm: (d, avg) => [
      'Why is the signal made of steps? A digital ESP32 pin can only give 0 V or 3.3 V: it cannot give "half a voltage".',
      `To fake it, it switches on and off hundreds or thousands of times a second. The duty cycle is the part of each period it stays on: here ${Math.round(d * 100)} %.`,
      `Average = 3.3 V × ${Math.round(d * 100)} % = ${en1(avg, 2)} V. The yellow line marks that average.`,
      'Your eye cannot follow such fast blinking and averages the light, so the LED looks dimmer. A motor speed is controlled the same way: it gets the average power.',
    ],
    voltaWorkshop: (d, n) => (d === 0
      ? 'Have you tried my workshop? In the lab there is a bench with an ESP32, a parts rack and an oscilloscope. I will teach you to use each one!'
      : d < n ? `You have done ${d} of ${n} challenges in my workshop. Drop by any time: the ESP32 bench is waiting.` : null),
    labEnterWorkshop: 'The workbenches hum. Stand in front of a bench, a rack or an oscilloscope and press A.',
  },
};
