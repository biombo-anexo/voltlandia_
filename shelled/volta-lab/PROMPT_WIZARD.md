# Prompt Wizard preflight

Completed before source generation. The original request is the acceptance authority; the enhancement only adds clarity and cannot remove source requirements.

Model: claude-sonnet-4-6

## Original request (verbatim)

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

## Additive Wizard enhancement

Key Requirements:
Preserve every explicit requirement and acceptance check in the source prompt. Build this application from scratch using the full specification below.
Goal:
Build Volta's Lab, a self-contained circuit sandbox companion for Voltlandia, delivered as one index.html plus co-located ES module files, using plain HTML, CSS, and vanilla JavaScript with no frameworks, no backend, and no network calls.
Execute these tasks exactly:
1. Create this file structure: index.html, style.css, main.js, solver.js, coach.js, missions.js, calculator.js, bench.js, ui.js, tests/solver.test.js, tests/coach.test.js, tests/missions.test.js, tests/calculator.test.js.
2. solver.js: implement DC modified nodal analysis with LED iteration (ideal diode model: off below Vf, fixed Vf drop when on, iterate until stable), potentiometer as variable resistor, capacitor time-stepped at 60 Hz using R*C, short detection under 1 ohm, dual-battery-in-parallel short, reversed LED detection. Export solve(parts, wires) returning per-part V, mA, mW, state. Zero DOM, runs in Node.
3. coach.js: export pure function coach(state) returning mood, text, highlight. Implement priority order: short, burnt, reversed, open, parallelHog, hotResistor, dim, ok, missionComplete. Implement hint escalation per mistake kind: question first, nudge with numbers second, formula filled in third, never reveal final value before third hint. Export separate battleCoach(battleState) for game battles. Zero DOM. All lines under 120 characters, warm teacher voice.
4. missions.js: export array of six mission objects each with id, goalText, and pure checker(parts, wires, readings) function. Implement the six missions exactly as specified. Zero DOM.
5. calculator.js: export ohmSolve, ledResistor (with nearest E12 above ideal R), seriesParallel, colourBands. E12 series: 10 12 15 18 22 27 33 39 47 56 68 82 and decades up to 10k. Zero DOM.
6. bench.js: render the 12x8 grid on a canvas element. Implement the full parts palette: battery (5V/9V/12V), resistor (E12 10ohm to 10kohm, left/right arrows), LED (six colours with Vf values as specified), switch, push button, potentiometer with draggable slider, buzzer (Web Audio, beeps above 5mA), capacitor (100uF or 470uF). Wire drawing: tap terminal A then terminal B. Tap wire to delete. Rotate with R key or button. Delete with Del key or trash button. Animated current dots along wires proportional to current. LED glow brightness proportional to current, full at 20mA. Show V/mA/mW on hover or tap. Render all six bench states visually distinct: OPEN (grey wires), SHORT (battery flashes red, simulation pauses, label shows), LED BURNT (grey X, smoke particles, permanent until replaced or reset), LED REVERSED (arrow indicator), LED DIM (dim glow), LED OK (full glow), RESISTOR HOT (red tint), PARALLEL HOG (lower-Vf LED lit, higher-Vf LED off). Undo/redo via Ctrl+Z/Ctrl+Y and buttons. Reset bench button. Save to localStorage key voltlab.bench.v1. Share via URL hash #b= with compact encoded bench string; on broken hash, open empty bench and have Volta say the link could not be read. Block adding a 41st part with a message.
7. ui.js: render three tabs (Bench, Calculator, Missions) in a 960x540 scaled container. Always-visible Profe Volta panel at bottom: pixel face drawn on canvas using Sweetie-16 palette, one line of coach text, Next button. Calculator tab implements Ohm's law, LED resistor, series/parallel, colour bands sub-tabs. Use on bench button copies chosen resistor value to selected bench resistor. Missions tab shows six missions with goal text, completion star, progress from localStorage key voltlab.missions.v1.
8. index.html: load all modules, expose window.VoltLab with open(container, options), openCalculator(container, preset), coach(state), solve(parts). openCalculator opens the calculator overlay on the LED resistor sub-tab with preset values filled in.
9. style.css: Sweetie-16 palette as CSS custom properties. Chunky bold monospace typography throughout. All touch targets minimum 44px. Responsive layout from 360px portrait up to desktop. Pixel-art rendering (image-rendering: pixelated). No external fonts or images.
10. Tests: in tests/ folder, write node --test compatible test files using only Node built-ins. Cover: solver series, parallel, divider, LED on/off, reversed LED, short circuit; coach priority order and hint escalation across three attempts; all six mission checkers with passing and failing fixture data; calculator ohmSolve, ledResistor nearest E12, seriesParallel, colourBands round-trip.

## Planned changes

1. **medium** Preserve and restructure all acceptance criteria into a prioritized build plan covering file architecture, then feature implementation order (solver core first, then UI, then coach, then missions, then calculator, then embedding API).
2. **high** Clarify the file separation requirement: pure logic files (solver.js, coach.js, missions.js, calculator.js) must have zero DOM references so node --test works without a browser environment.
3. **medium** Specify the canvas rendering requirements for the bench grid, wire drawing, LED glow, animated current dots, and Profe Volta face more concretely so the coder produces working canvas code rather than placeholder stubs.
4. **high** Enumerate the exact test cases that must pass under node --test to ensure the coder writes testable pure functions from the start rather than retrofitting them.