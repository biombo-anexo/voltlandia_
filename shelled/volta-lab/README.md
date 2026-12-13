# Volta S Lab Companion Circuit

Build "Volta's Lab": a companion circuit sandbox for my game Voltlandia.

CONTEXT
Voltlandia is a pixel-art browser game (Phaser 3) where you catch "Sparks", LED creatures, by picking the right resistor. Profe Volta is the teacher character. I need a self-contained module that the game can open: a circuit bench, a calculator and a coach.

TECH
- Plain HTML + CSS + vanilla JavaScript (ES modules). No frameworks, no backend, no network calls, no external fonts or images: draw everything with canvas or CSS.
- Runs from one index.html. Works on desktop (mouse + keyboard) and phones (touch, 360 px wide, portrait and landscape). Touch targets at least 44 px.
- Pure logic (solver, coach, missions, calculator math) lives in separate files with no DOM, so it can be tested with `node --test` and no dependencies.
- Look: pixel art, Sweetie-16 palette: #1a1c2c #5d275d #b13e53 #ef7d57 #ffcd75 #a7f070 #38b764 #257179 #29366f #3b5dc9 #41a6f6 #73eff7 #f4f4f4 #94b0c2 #566c86 #333c57. Chunky bold monospace text.

LAYOUT
Three tabs: Bench, Calculator ("You might need this"), Missions. A Profe Volta panel is always at the bottom: a small pixel face drawn on canvas, his line of text, and a Next button.

1) BENCH
- A 12 x 8 grid. Parts palette:
  - Battery: 5 V, 9 V or 12 V.
  - Resistor: E12 values from 10 ohm to 10 kohm, changed with left/right arrows; max 0.25 W.
  - LED: red 2.0 V, yellow 2.1 V, green 2.2 V, blue 3.0 V, white 3.2 V, violet 3.4 V; max 30 mA.
  - Switch: tap to open or close.
  - Push button: closed only while held.
  - Potentiometer: 0 to 10 kohm, with a slider.
  - Buzzer: a 100 ohm load that beeps (Web Audio) when its current is above 5 mA.
  - Capacitor: 100 uF or 470 uF; charges and discharges with time constant R*C.
- Wiring: tap a terminal, then another terminal, to draw a wire. Tap a wire to delete it. Rotate a part with R or a button. Delete with Del or a trash button.
- Simulation: DC modified nodal analysis, re-solved on every change. LEDs are ideal: off below Vf, a fixed Vf drop when on, iterated until the on/off states are stable. The capacitor is stepped in time (about 60 steps a second) so it charges and discharges.
- Show readings on tap or hover: V, mA and mW for each part. Animated dots run along the wires at a speed proportional to the current. LED brightness grows with current (full at 20 mA).
- Each state must look different and must trigger Volta:
  - OPEN: no closed loop; wires stay grey.
  - SHORT: battery terminals joined by under 1 ohm. The battery flashes red, the simulation pauses and a "Short circuit!" label shows.
  - LED BURNT: over 30 mA. Smoke, the LED turns grey with an X and stays burnt until it is replaced or the bench is reset.
  - LED REVERSED: no current, with a small arrow showing the right direction.
  - LED DIM: under 10 mA.
  - LED OK: 10 to 25 mA; it glows.
  - RESISTOR HOT: over 0.25 W; red tint.
  - PARALLEL HOG: LEDs of different colours in parallel sharing one resistor. The lower-Vf LED takes the current and the other stays off.
  - Parts not connected to anything are ignored.
- Undo and redo (Ctrl+Z / Ctrl+Y and buttons) and a Reset bench button.
- Save the bench in localStorage under "voltlab.bench.v1" and restore it on load.
- Share: encode the bench as a compact string in the URL hash (#b=...) and rebuild it when the page opens with one.

2) CALCULATOR ("You might need this")
- Ohm's law: fill any two of V, I, R and get the third. Accept unit prefixes (mA, kohm). Show clear errors for empty, zero or negative inputs.
- LED resistor:
  - Inputs: battery volts, LED colour (sets Vf), number of LEDs in series, target mA (default 15).
  - Outputs: the ideal R, the nearest E12 value above it, the current with that value, and the resistor's power.
  - Warn when the LEDs need more volts than the battery gives.
- Series / parallel: up to 6 resistors; show the series total and the parallel total.
- Colour bands: pick 4 bands to get a value, or type a value to get its bands.
- A "Use on bench" button puts the chosen value on the selected resistor.
- The calculator must also open on its own as an overlay: VoltLab.openCalculator(container, { volts, vf, leds }) opens it on the LED resistor tab with those numbers filled in. The game will use this during battles.

3) PROFE VOLTA COACH
- A pure function coach(state) in its own file coach.js, with no DOM.
- It returns { mood: 'happy' | 'think' | 'warn', text, highlight: partId or null }.
- Priority order: short > burnt > reversed LED > open circuit > parallel hog > hot resistor > dim > ok > mission complete.
- Hints escalate per kind of mistake:
  - 1st time: a guiding question ("What limits the current here?").
  - 2nd time: a nudge with this circuit's numbers.
  - 3rd time: the formula filled in with this circuit's numbers.
  - Never give the final value before the 3rd hint.
- The same coach also guides BATTLES in the game:
  - Input: { battle: true, volts, vf, leds, ohms, outcome: 'burnt' | 'hot' | 'dim' | 'off' | 'capture', amps, triesLeft, attempt }.
  - Output: a line of guidance. Examples: "Too much current, 32 mA: go to a bigger resistor", "Almost! 8 mA is dim, try a slightly smaller one", "You have 1 try left, use the calculator".
- Lines are in English, at most 120 characters, in a warm teacher's voice, never sarcastic.

4) MISSIONS
Each mission has goal text, a pure checker function, and a star when done. Progress is saved in localStorage under "voltlab.missions.v1".
1. Light one red LED from 9 V at 10 to 25 mA.
2. Two green LEDs in series from 9 V.
3. A red LED and a blue LED in parallel from 5 V, both in range. This needs one resistor per branch.
4. Dimmer: a potentiometer plus a fixed resistor, so the LED never burns at any knob position.
5. One switch turns two LEDs on and off together.
6. Night light: a capacitor keeps an LED glowing for at least 2 seconds after the switch opens.

EMBEDDING API
window.VoltLab = {
  open(container, { onClose }),
  openCalculator(container, preset),
  coach(state),
  solve(parts),
}
- It fills whatever container it gets, scaled for 960 x 540.
- Everything works from the keyboard (Tab, arrows, Enter), and every button has an aria-label.

EDGE CASES TO HANDLE
- A wire from a terminal to itself.
- Two batteries of different voltages in parallel: treat it as a short and warn.
- A battery reversed against an LED.
- The potentiometer at 0 ohm.
- Separate sub-circuits on the same bench.
- More than 40 parts: block it with a message.
- A broken share link: ignore it, open an empty bench and have Volta say the link could not be read.

TESTS (node --test, no dependencies)
- Solver: series, parallel, divider, LED on/off, reversed LED, short.
- Coach: the priority order and the hint escalation.
- Mission checkers.
- Calculator math, including the nearest E12 value.
