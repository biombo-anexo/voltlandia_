// Pueblo Ohm, 30 x 22 tiles. Legend in sprites.js (TILE_KEYS).
const RAW = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T............................T',
  'T..^^^^.......AAAAAA.....**..T',
  'T..hhhh.......LLLLLL.........T',
  'T..hDhh.......LLPLLL.....**..T',
  'T...=...........=............T',
  'T...=============............T',
  'T...............=.........~~~T',
  'T..**...........=........~~~~T',
  'T.......s.......=........~~~~T',
  'T...............=.........~~~T',
  'T..ffffff.......=............T',
  'T...............======.......T',
  'T....................=.......T',
  'T..,,,,,,,,,.........=...^^^^T',
  'T..,,,,,,,,,,,.......=...hhhhT',
  'T..,,,,,,,,,,,,......=...hDhhT',
  'T...,,,,,,,,,,,,======...=...T',
  'T....,,,,,,,,,..=.....====...T',
  'T......,,,,,....=............T',
  'T.....................T......T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];
export const MAP = RAW.map((r) => r.padEnd(30, '.').slice(0, 30));
export const MAP_W = 30;
export const MAP_H = MAP.length;
export const VOLTA_POS = { x: 17, y: 5 };
export const START_POS = { x: 16, y: 7 };
