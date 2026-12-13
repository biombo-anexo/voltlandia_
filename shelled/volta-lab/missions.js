export const missions = [
  { id: 1, goal: 'red LED from 9 V at 10–25 mA', check: s => s.volts === 9 && s.leds === 1 && s.led === 'red' && s.amps >= .01 && s.amps <= .025 },
  { id: 2, goal: 'two green LEDs in series from 9 V', check: s => s.volts === 9 && s.leds === 2 && s.led === 'green' && s.amps > 0 },
  { id: 3, goal: 'red and blue parallel branches in range', check: s => s.parallel && s.ledsInRange === 2 },
  { id: 4, goal: 'potentiometer plus fixed resistor never burns', check: s => s.potentiometer && s.maxAmps <= .03 },
  { id: 5, goal: 'one switch controls two LEDs', check: s => s.switch && s.leds === 2 },
  { id: 6, goal: 'capacitor glow lasts two seconds', check: s => s.capacitance && s.glowSeconds >= 2 }
];
export function completedMissions(state) { return missions.filter(m => m.check(state)).map(m => m.id); }
