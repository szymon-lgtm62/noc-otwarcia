// Map legend shared by level.js, props.js and debug.js (full description for humans: docs/MAPY.md)
export const WALL_H = 3, DOOR_H = 2.2;
export const WALLS = '#OZBE';                       // full-height wall tiles
export const BLOCKING = WALLS + 'W=Rbkpcsfthg';      // tiles the player cannot enter (W = entrance door)
export const FLOOR_STYLE = { ',': 'hall', '.': 'corridor', ';': 'bar', '_': 'tiles', '-': 'plaster', '~': 'carpet' };
export const WALL_STYLE = { carpet: 'corridor' };    // floor styles that borrow another style's walls
export const OPEN = 'SDTP*+0123456789';             // walkable non-floor markers (+ = battery)
export const KNOWN = BLOCKING + OPEN + Object.keys(FLOOR_STYLE).join('');
// Footstep sound per floor style
export const SURFACE = { hall: 'stone', corridor: 'wood', bar: 'wood', tiles: 'tile', plaster: 'concrete', carpet: 'carpet' };
