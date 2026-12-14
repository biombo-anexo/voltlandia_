# Voltlandia

An original pixel-art creature-collecting game for learning electronics. Every battle is a real circuit.

- **Play:** https://voltlandia.vercel.app (free, in the browser, no login, phone or computer)
- **Demo video:** https://youtu.be/VQOLULcmyM8

## What it does

- **Catch Sparks**: living electronic parts. Lumis are LEDs: pick the resistor that gives them the right current, or they burn out or stay dark.
- **Real circuit math**: a small DC solver (modified nodal analysis) decides what happens. No hard-coded answers.
- **Profe Volta**: an old battery in a lab coat who gives three levels of hints using the numbers of your circuit, and explains each miss step by step.
- **Volta's Lab**: a calculator that shows the ideal resistor, the nearest E12 value and the current it gives.
- **Oscilloscope workshop**: RC charge and PWM, with Volta explaining why each curve looks the way it does.
- **Boss fights** that teach power (P = V² / R).
- **Worlds**: Pueblo Ohm and five zones around it, Tesla Cave and Watt Volcano.
- Spanish and English, keyboard and touch, progress saved in the browser.

## How it is built

- JavaScript, Phaser 3.90 and Vite, built into a single HTML file (Watt Volcano loads from its own file) and hosted on Vercel.
- All art is drawn in code (`src/sprites.js`) with a 16-colour palette. The chiptune music is written in code too (`src/music.js`).
- Automated tests with `node:test` (`npm test`) plus headless-browser checks.

## Run

```
npm install
npm run dev
npm test
```

## Versions

Built from December 12, 2026.

- **v1** (Dec 12): Pueblo Ohm, Profe Volta's first mission, Lumi capture puzzle, hints, save in the browser.
- **v1.2 to v1.4** (Dec 12): music and voices, lessons, the bag, five zones, minimap, touch controls for phones.
- **v3** (Dec 12): six kinds of Spark and Tesla Cave.
- **v4** (Dec 13): Volta guides each miss in battle, Volta's Lab, cave rocks puzzle, hat shop and Spark log.
- **v4.1** (Dec 13): bosses, hidden lab, calculator.
- **v6** (Dec 13): characters remember you, step-by-step explanations, Volta's workshop with an oscilloscope.
- **v8** (Dec 13): loading screen, boss fights fixed.
- **v9** (Dec 14): Watt Volcano and an oscilloscope that explains itself.

## Tools and credits

- Libraries: Phaser (MIT), Vite (MIT), vite-plugin-singlefile (MIT), Pixelify Sans and VT323 fonts (SIL Open Font License).
- AI tools: Claude (Anthropic) as a coding assistant for code, tests and the demo video, and Shelled AI to prototype Volta's Lab.
- Also entered in NERDCONF Merry Shipmas (December 2026).
