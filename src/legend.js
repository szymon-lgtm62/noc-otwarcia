// Map legend shared by level.js, props.js and debug.js (full description for humans: docs/MAPY.md)
export const WALL_H = 3, DOOR_H = 2.2;
export const WALLS = '#OZBE';                       // full-height wall tiles
export const BLOCKING = WALLS + '=Rbkpcsfthg';       // tiles the player cannot enter
export const FLOOR_STYLE = { ',': 'hall', '.': 'corridor', ';': 'bar', '_': 'tiles', '-': 'plaster' };
export const OPEN = 'SDTP*0123456789';              // walkable non-floor markers
export const KNOWN = BLOCKING + OPEN + Object.keys(FLOOR_STYLE).join('');
