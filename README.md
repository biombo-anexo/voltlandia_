# Voltlandia

An original pixel-art creature-collecting game for learning electronics. Built for NERDCONF Merry Shipmas (Open build + Shelled AI).

- **Catch Sparks**: living electronic parts. Lumis are LEDs: pick the resistor that gives them the right current, or they burn out or stay dark.
- **Real circuit math**: a small DC solver (modified nodal analysis, LEDs as piecewise-linear) decides what happens. No hard-coded answers.
- **Profe Volta**: an old battery in a lab coat who gives three levels of hints using the numbers of your circuit.
- Spanish and English, keyboard and touch.

All art is drawn in code (`src/sprites.js`) with a 16-colour palette.

## Run

```
npm install
npm run dev
npm test
```

## Versions

- **v1** (Dec 12): Pueblo Ohm, Profe Volta's first mission, Lumi capture puzzle (3 colours, 3 battery voltages), hints, save in the browser.
- **v1.1** (Dec 12): Profe Volta teaches the circuit before the first capture (battery, LED, resistor, current) and the first try is free. LED model is now ideal so the game matches the hint math.
- **v1.2** (Dec 12): Original chiptune music made in code (town and wild-Lumi themes), a different babble voice for each character while they talk, capture and burnt-LED jingles, and a sound switch (M key).
