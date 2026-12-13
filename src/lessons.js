// Profe Volta's lessons: the theory behind each puzzle (no Phaser here, so it can be tested).
import { TARGET_AMPS, bestResistor, LUMI_COLORS, TUTORIAL_ENCOUNTER, vfTotal } from './logic.js';
import { colorBands } from './solver.js';

export const TOPICS = ['ohm', 'led', 'bands', 'series', 'any', 'cap'];

/** Two resistors (or anything that adds like them) in series. */
export const seriesR = (a, b) => a + b;
/** Two resistors in parallel. */
export const parallelR = (a, b) => (a * b) / (a + b);
/** Time constant of an RC circuit, in seconds. */
export const tau = (ohms, farads) => ohms * farads;
/** Fraction of the battery voltage a capacitor reaches after t seconds. */
export const chargeFraction = (t, tauS) => 1 - Math.exp(-t / tauS);

/** The numbers for the worked LED example, from the player's own circuit. */
export function ledExample(enc = TUTORIAL_ENCOUNTER) {
  const leds = enc.leds || 1;
  const vf = +vfTotal(enc).toFixed(2);
  const spare = +(enc.volts - vf).toFixed(2);
  const ideal = Math.round(spare / TARGET_AMPS);
  const best = bestResistor(enc);
  const amps = spare / best;
  return { volts: enc.volts, vf, vfEach: enc.vf, leds, color: enc.color, spare, ideal, best, ma: +(amps * 1000).toFixed(1), watts: +(spare * amps).toFixed(3), bands: colorBands(best) };
}

const BAND_NAMES = {
  es: { black: 'negro', brown: 'marrón', red: 'rojo', orange: 'naranja', yellow: 'amarillo', green: 'verde', blue: 'azul', violet: 'violeta', grey: 'gris', white: 'blanco', gold: 'dorado', silver: 'plateado' },
  en: { black: 'black', brown: 'brown', red: 'red', orange: 'orange', yellow: 'yellow', green: 'green', blue: 'blue', violet: 'violet', grey: 'grey', white: 'white', gold: 'gold', silver: 'silver' },
};
const DIGIT = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
const COLOR_NAME = {
  es: { red: 'rojo', yellow: 'amarillo', green: 'verde', blue: 'azul', white: 'blanco', violet: 'violeta' },
  en: { red: 'red', yellow: 'yellow', green: 'green', blue: 'blue', white: 'white', violet: 'violet' },
};
const COLOR_PLURAL = {
  es: { red: 'rojos', yellow: 'amarillos', green: 'verdes', blue: 'azules', white: 'blancos', violet: 'violetas' },
  en: COLOR_NAME.en,
};

/** Decimal comma in Spanish, point in English. */
export function num(n, lang) {
  const s = String(n);
  return lang === 'es' ? s.replace('.', ',') : s;
}

/**
 * Every lesson for one language. enc: the Lumi the player is facing, if any,
 * so the worked example uses the player's own numbers.
 * Each page: { text, diagram } where diagram names a picture LessonScene draws.
 */
export function lessons(lang = 'es', enc) {
  const e = ledExample(enc || TUTORIAL_ENCOUNTER);
  const n = (x) => num(x, lang);
  const bn = BAND_NAMES[lang];
  const [b1, b2, b3, b4] = e.bands;
  const zeros = DIGIT.indexOf(b3);
  const d12 = `${DIGIT.indexOf(b1)}${DIGIT.indexOf(b2)}`;
  const power = e.watts <= 0.2;
  const vfList = Object.entries(LUMI_COLORS).map(([c, v]) => `• ${COLOR_NAME[lang][c]} ≈ ${n(v.vf.toFixed(1))} V`).join('\n');
  // the worked example, for one LED or for two in series
  const sum = Array(e.leds || 1).fill(n(e.vfEach)).join(' + ');
  const ledsEs = e.leds > 1 ? `${e.leds === 3 ? 'tres' : 'dos'} LEDs ${COLOR_PLURAL.es[e.color]} de ${n(e.vfEach)} V en serie (${sum} = ${n(e.vf)} V)` : `LED ${COLOR_NAME.es[e.color]} de ${n(e.vf)} V`;
  const ledsEn = e.leds > 1 ? `${e.leds === 3 ? 'three' : 'two'} ${COLOR_NAME.en[e.color]} ${n(e.vfEach)} V LEDs in series (${sum} = ${n(e.vf)} V)` : `a ${COLOR_NAME.en[e.color]} ${n(e.vfEach)} V LED`;

  if (lang === 'es') return [
    { id: 'ohm', title: 'Ley de Ohm', pages: [
      { diagram: 'ohm', text: 'Tres ideas que lo explican todo:\n\n• Voltaje (V, en voltios): el empujón que da la batería.\n• Corriente (I, en amperios): cuánta carga pasa por segundo.\n• Resistencia (R, en ohmios Ω): cuánto frena el paso.\n\nMás empujón, más corriente. Más freno, menos corriente.' },
      { diagram: 'ohm', text: 'La ley de Ohm las une:\n\nV = I × R\n\nTapa en el triángulo lo que buscas y queda la fórmula:\nI = V ÷ R      R = V ÷ I\n\nAntes de dividir, pasa todo a voltios, amperios y ohmios: 15 mA = 0,015 A y 1 kΩ = 1000 Ω.' },
      { diagram: 'ohm', text: 'Ejemplo: batería de 9 V y resistencia de 450 Ω.\n\nI = 9 ÷ 450 = 0,02 A = 20 mA\n\nSi pones 900 Ω (el doble de freno), la corriente baja a la mitad: 10 mA.\n\nDoble resistencia, mitad de corriente.' },
    ] },
    { id: 'led', title: 'Resistencia para un LED', pages: [
      { diagram: 'led', text: `Un LED no frena la corriente por sí solo. Pasado su voltaje de encendido (Vf), la corriente se dispara y se quema.\n\nPor eso siempre va con una resistencia en serie que limita la corriente.\n\nEl Vf depende del color: más energía tiene la luz, más voltaje pide.` },
      { diagram: 'led', text: `Vf típicos por color:\n\n${vfList}\n\nEn la vida real míralos en la hoja de datos.` },
      { diagram: 'led', text: 'La receta en 3 pasos:\n\n1. Voltaje que le queda a la resistencia:\n   V_R = V_batería − Vf\n2. Elige la corriente: entre 10 y 20 mA.\n   Aquí usamos 15 mA.\n3. Calcula: R = V_R ÷ I' },
      { diagram: 'led', text: `Con ${enc ? 'tu circuito' : 'un ejemplo'}: batería de ${e.volts} V y ${ledsEs}.\n\n1. V_R = ${e.volts} − ${n(e.vf)} = ${n(e.spare)} V\n2. I = 15 mA = 0,015 A\n3. R = ${n(e.spare)} ÷ 0,015 ≈ ${e.ideal} Ω\n\n${e.ideal} Ω no se vende. El valor comercial más cercano es ${e.best} Ω, y con él pasan ${n(e.ma)} mA.` },
      { diagram: 'led', text: `Si dudas entre dos valores comerciales, elige el más alto: pasa un poco menos de corriente y el LED dura más.\n\nRevisa también la potencia que calienta la resistencia:\nP = V_R × I = ${n(e.spare)} × ${n(+(e.ma / 1000).toFixed(4))} ≈ ${n(e.watts)} W\n\n${power ? 'Una resistencia común de 1/4 W (0,25 W) aguanta de sobra.' : 'Pasa de 0,2 W: usa una de 1/2 W.'}` },
    ] },
    { id: 'bands', title: 'Código de colores', pages: [
      { diagram: 'bands', text: 'Las resistencias no traen el número escrito: traen bandas de colores.\n\n• Bandas 1 y 2: los dos dígitos.\n• Banda 3: cuántos ceros agregar.\n• Banda 4: tolerancia. Dorado = ±5 %.\n\nLee con la banda dorada a la derecha.' },
      { diagram: 'palette', text: 'Cada color es un número:\n\nnegro 0 · marrón 1 · rojo 2\nnaranja 3 · amarillo 4 · verde 5\nazul 6 · violeta 7 · gris 8\nblanco 9\n\nSigue el orden del arcoíris, de rojo a violeta, entre el marrón y el gris.' },
      { diagram: 'bands', text: `Tu resistencia de ${e.best} Ω:\n${bn[b1]}, ${bn[b2]}, ${bn[b3]}, ${bn[b4]}.\n\n${bn[b1]} = ${d12[0]}, ${bn[b2]} = ${d12[1]} → ${d12}\n${bn[b3]} = ${zeros} ${zeros === 1 ? 'cero' : 'ceros'} → ${e.best} Ω\n${bn[b4]} = ±5 %` },
      { diagram: 'bands', text: 'Los valores comerciales (serie E12) repiten estos números en cada década:\n\n10 12 15 18 22 27\n33 39 47 56 68 82\n\nPor ejemplo: 47 Ω, 470 Ω, 4,7 kΩ y 47 kΩ.\n\nPor eso calculas el valor ideal y escoges el más cercano de la serie.' },
    ] },
    { id: 'series', title: 'Serie y paralelo', pages: [
      { diagram: 'series', text: 'En serie (una detrás de otra) pasa la misma corriente por todas, y las resistencias se suman:\n\nRt = R1 + R2\n\nEjemplo: 100 Ω + 220 Ω = 320 Ω.\n\nEl voltaje se reparte: la más grande se queda con más.' },
      { diagram: 'parallel', text: 'En paralelo (lado a lado) todas tienen el mismo voltaje, y la corriente se reparte:\n\n1/Rt = 1/R1 + 1/R2\nCon dos: Rt = (R1 × R2) ÷ (R1 + R2)\n\nEjemplo: 100 Ω con 100 Ω = 50 Ω.\n\nEl total siempre es menor que la más pequeña.' },
      { diagram: 'series', text: 'Dos resistencias en serie forman un divisor de voltaje:\n\nV_salida = V_entrada × R2 ÷ (R1 + R2)\n\nEjemplo: 9 V con R1 = R2 = 1 kΩ dan 4,5 V en el punto del medio.\n\nAsí se leen muchos sensores con un Arduino.' },
      { diagram: 'series', text: 'LEDs en serie, como un Gemelux: la misma corriente pasa por los dos y sus voltajes se suman.\n\nVf total = Vf1 + Vf2\n\nEjemplo: dos LEDs azules de 3 V con 12 V.\nV_R = 12 − 6 = 6 V\nR = 6 ÷ 0,015 = 400 Ω → 390 Ω\n\nUna sola resistencia basta para los dos.' },
    ] },
    { id: 'any', title: 'Cualquier circuito', pages: [
      { diagram: 'mixed', text: 'Dos reglas de Kirchhoff sirven para cualquier circuito:\n\n• Nodos: la corriente que entra a un punto es igual a la que sale.\n• Mallas: en una vuelta cerrada, lo que sube la batería es lo que bajan las resistencias y los LEDs.' },
      { diagram: 'mixed', text: 'Método para resolverlo:\n\n1. Junta las resistencias en serie y en paralelo hasta que quede una sola.\n2. Corriente total: I = V ÷ Rt.\n3. Devuélvete: con V = I × R saca el voltaje y la corriente de cada parte.\n4. Revisa que todo cuadre con Kirchhoff.' },
      { diagram: 'mixed', text: 'Ejemplo: 12 V, una de 1 kΩ en serie con dos de 1 kΩ en paralelo.\n\n1. Paralelo: 500 Ω. Total: 1000 + 500 = 1500 Ω\n2. I = 12 ÷ 1500 = 8 mA\n3. La de arriba toma 8 V; el paralelo, 4 V; cada rama lleva 4 mA.\n4. 8 V + 4 V = 12 V ✓' },
    ] },
    { id: 'cap', title: 'Capacitores', pages: [
      { diagram: 'cap', text: 'Un capacitor guarda carga eléctrica, como un tanque pequeño: dos placas separadas por un aislante.\n\nSu tamaño es la capacitancia C, en faradios (F). Lo normal son µF (millonésimas), nF y pF.\n\nQ = C × V: más voltaje, más carga guardada.' },
      { diagram: 'rc', text: 'Cuando se carga a través de una resistencia, el tiempo lo marca τ (tau):\n\nτ = R × C\n\nEn 1 τ llega al 63 % del voltaje. En 5 τ ya está casi lleno (99 %).\n\nEjemplo: 10 kΩ × 100 µF = 1 s.' },
      { diagram: 'rc', text: 'Ya cargado, en corriente continua no deja pasar más corriente: se porta como un circuito abierto.\n\nPor eso sirve para temporizar (con τ), para suavizar el voltaje de una fuente y para filtrar ruido.' },
      { diagram: 'cap', text: 'Ojo: se combinan al revés que las resistencias.\n\n• Paralelo: se suman. Ct = C1 + C2\n• Serie: 1/Ct = 1/C1 + 1/C2\n\nLos electrolíticos tienen polaridad: la franja marca el (−). Nunca pases de su voltaje máximo.' },
    ] },
  ];

  return [
    { id: 'ohm', title: "Ohm's law", pages: [
      { diagram: 'ohm', text: 'Three ideas explain it all:\n\n• Voltage (V, volts): the push the battery gives.\n• Current (I, amps): how much charge flows each second.\n• Resistance (R, ohms Ω): how much it slows the flow.\n\nMore push, more current. More resistance, less current.' },
      { diagram: 'ohm', text: "Ohm's law ties them together:\n\nV = I × R\n\nCover what you need in the triangle and the formula is left:\nI = V ÷ R      R = V ÷ I\n\nBefore dividing, convert to volts, amps and ohms: 15 mA = 0.015 A and 1 kΩ = 1000 Ω." },
      { diagram: 'ohm', text: 'Example: a 9 V battery and a 450 Ω resistor.\n\nI = 9 ÷ 450 = 0.02 A = 20 mA\n\nWith 900 Ω (twice the resistance), the current drops by half: 10 mA.\n\nDouble the resistance, half the current.' },
    ] },
    { id: 'led', title: 'Resistor for an LED', pages: [
      { diagram: 'led', text: `An LED doesn't limit its own current. Past its turn-on voltage (Vf), the current shoots up and it burns.\n\nThat's why it always goes with a resistor in series that limits the current.\n\nVf depends on the colour: the more energy the light has, the more voltage it needs.` },
      { diagram: 'led', text: `Typical Vf by colour:\n\n${vfList}\n\nFor real parts, check the datasheet.` },
      { diagram: 'led', text: 'The recipe in 3 steps:\n\n1. Voltage left for the resistor:\n   V_R = V_battery − Vf\n2. Pick the current: between 10 and 20 mA.\n   Here we use 15 mA.\n3. Work it out: R = V_R ÷ I' },
      { diagram: 'led', text: `With ${enc ? 'your circuit' : 'an example'}: a ${e.volts} V battery and ${ledsEn}.\n\n1. V_R = ${e.volts} − ${n(e.vf)} = ${n(e.spare)} V\n2. I = 15 mA = 0.015 A\n3. R = ${n(e.spare)} ÷ 0.015 ≈ ${e.ideal} Ω\n\nNobody sells ${e.ideal} Ω. The closest standard value is ${e.best} Ω, which lets ${n(e.ma)} mA through.` },
      { diagram: 'led', text: `If you're torn between two standard values, take the higher one: a bit less current and the LED lasts longer.\n\nAlso check the power that heats the resistor:\nP = V_R × I = ${n(e.spare)} × ${n(+(e.ma / 1000).toFixed(4))} ≈ ${n(e.watts)} W\n\n${power ? 'A common 1/4 W (0.25 W) resistor handles it easily.' : "That's over 0.2 W: use a 1/2 W resistor."}` },
    ] },
    { id: 'bands', title: 'Colour code', pages: [
      { diagram: 'bands', text: "Resistors don't have the number printed: they have colour bands.\n\n• Bands 1 and 2: the two digits.\n• Band 3: how many zeros to add.\n• Band 4: tolerance. Gold = ±5 %.\n\nRead with the gold band on the right." },
      { diagram: 'palette', text: 'Each colour is a number:\n\nblack 0 · brown 1 · red 2\norange 3 · yellow 4 · green 5\nblue 6 · violet 7 · grey 8\nwhite 9\n\nIt follows the rainbow, red to violet, between brown and grey.' },
      { diagram: 'bands', text: `Your ${e.best} Ω resistor:\n${bn[b1]}, ${bn[b2]}, ${bn[b3]}, ${bn[b4]}.\n\n${bn[b1]} = ${d12[0]}, ${bn[b2]} = ${d12[1]} → ${d12}\n${bn[b3]} = ${zeros} ${zeros === 1 ? 'zero' : 'zeros'} → ${e.best} Ω\n${bn[b4]} = ±5 %` },
      { diagram: 'bands', text: 'Standard values (the E12 series) repeat these numbers in every decade:\n\n10 12 15 18 22 27\n33 39 47 56 68 82\n\nFor example: 47 Ω, 470 Ω, 4.7 kΩ and 47 kΩ.\n\nThat\'s why you work out the ideal value and pick the closest one in the series.' },
    ] },
    { id: 'series', title: 'Series and parallel', pages: [
      { diagram: 'series', text: 'In series (one after another) the same current flows through all of them, and the resistances add up:\n\nRt = R1 + R2\n\nExample: 100 Ω + 220 Ω = 320 Ω.\n\nThe voltage is shared: the bigger one takes more.' },
      { diagram: 'parallel', text: 'In parallel (side by side) they all get the same voltage, and the current is shared:\n\n1/Rt = 1/R1 + 1/R2\nWith two: Rt = (R1 × R2) ÷ (R1 + R2)\n\nExample: 100 Ω with 100 Ω = 50 Ω.\n\nThe total is always smaller than the smallest one.' },
      { diagram: 'series', text: 'Two resistors in series make a voltage divider:\n\nV_out = V_in × R2 ÷ (R1 + R2)\n\nExample: 9 V with R1 = R2 = 1 kΩ gives 4.5 V at the middle point.\n\nThat\'s how many sensors are read with an Arduino.' },
      { diagram: 'series', text: 'LEDs in series, like a Gemelux: the same current flows through both and their voltages add up.\n\nTotal Vf = Vf1 + Vf2\n\nExample: two 3 V blue LEDs on 12 V.\nV_R = 12 − 6 = 6 V\nR = 6 ÷ 0.015 = 400 Ω → 390 Ω\n\nOne resistor is enough for both.' },
    ] },
    { id: 'any', title: 'Any circuit', pages: [
      { diagram: 'mixed', text: "Two Kirchhoff rules work for any circuit:\n\n• Nodes: the current flowing into a point equals the current flowing out.\n• Loops: around any closed loop, what the battery raises is what the resistors and LEDs drop." },
      { diagram: 'mixed', text: 'How to solve it:\n\n1. Combine series and parallel resistors until only one is left.\n2. Total current: I = V ÷ Rt.\n3. Work back: use V = I × R to get the voltage and current of each part.\n4. Check that it all adds up with Kirchhoff.' },
      { diagram: 'mixed', text: 'Example: 12 V, one 1 kΩ in series with two 1 kΩ in parallel.\n\n1. Parallel: 500 Ω. Total: 1000 + 500 = 1500 Ω\n2. I = 12 ÷ 1500 = 8 mA\n3. The top one takes 8 V; the parallel pair, 4 V; each branch carries 4 mA.\n4. 8 V + 4 V = 12 V ✓' },
    ] },
    { id: 'cap', title: 'Capacitors', pages: [
      { diagram: 'cap', text: 'A capacitor stores electric charge, like a small tank: two plates with an insulator between them.\n\nIts size is the capacitance C, in farads (F). Usual values are µF (millionths), nF and pF.\n\nQ = C × V: more voltage, more stored charge.' },
      { diagram: 'rc', text: 'When it charges through a resistor, τ (tau) sets the pace:\n\nτ = R × C\n\nAfter 1 τ it reaches 63 % of the voltage. After 5 τ it is almost full (99 %).\n\nExample: 10 kΩ × 100 µF = 1 s.' },
      { diagram: 'rc', text: 'Once charged, in DC it lets no more current through: it acts like an open circuit.\n\nThat makes it useful for timing (with τ), smoothing a power supply and filtering noise.' },
      { diagram: 'cap', text: 'Careful: they combine the opposite way to resistors.\n\n• Parallel: they add. Ct = C1 + C2\n• Series: 1/Ct = 1/C1 + 1/C2\n\nElectrolytic ones have polarity: the stripe marks (−). Never go over their maximum voltage.' },
    ] },
  ];
}
