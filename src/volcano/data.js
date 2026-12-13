// The Volcán Watt: its map and where everyone stands. Pure data, so tests can read it.
// Rows are local; the game places the volcano below the lab, at the row it is given.
//  # rock wall   ~ lava   o obsidian   . ash   , hot ash (wild Magmis hide here)
//  = basalt path   s sign   X the way back to the portal
export const GRID = [
  '##########################',
  '#~~~~~~#..........#~~~~~~#',
  '#~~~~~#..o......o..#~~~~~#',
  '#~~~~#......==......#~~~~#',
  '#~~~#..,,,..==..,,,..#~~~#',
  '#~~#...,,,..==..,,,...#~~#',
  '#~#....,,o..==..o,,....#~#',
  '##..........==..........##',
  '#.o.........==.........o.#',
  '#.,,,,......==......,,,,.#',
  '#.,,,,~~~...==....~~~,,,.#',
  '#.,,,~~~~~..==...~~~~~,,.#',
  '#.,,,,~~~...==....~~~,,,.#',
  '#....o......==.......o...#',
  '#..,,,,.....==...,,,,,...#',
  '#..,,,,....s==...,,,,,...#',
  '####........==........####',
  '############X#############',
];
export const W = GRID[0].length;
export const H = GRID.length;
export const SOLID = ['#', '~', 'o', 's'];
export const ENCOUNTER = [','];
export const EXIT = 'X';
export const WALL = '#';
/** Local tiles: where you land from the portal, the heater at the top, the guide and the sign. */
export const ARRIVE = { x: 12, y: 16 };
export const HEATER = { x: 12, y: 2 };
export const GUIDE = { x: 9, y: 15 };
export const SIGN = { x: 11, y: 15 };
