// Map legend shared by level.js, props.js, clowns.js and debug.js (full description for humans: docs/MAPY.md)
export const WALL_H = 3, DOOR_H = 2.2, BALLROOM_H = 6;
export const WALLS = '#OZBE';                        // full-height wall tiles
export const DOORS = 'GW';                            // doors that block until opened (G = ballroom, W = entrance, never opens)
export const BLOCKING = WALLS + DOORS + '=Rbkpcsfthg^mnYM'; // tiles the player cannot enter
export const FLOOR_STYLE = { ',': 'hall', '.': 'corridor', ';': 'bar', '_': 'tiles', '-': 'plaster', '~': 'carpet', ':': 'ballroom' };
export const WALL_STYLE = { carpet: 'corridor', ballroom: 'hall' }; // floor styles that borrow another style's walls
export const OPEN = 'SDTP*+C0123456789';             // walkable non-floor markers (+ battery, C Bombel's spot)
export const KNOWN = BLOCKING + OPEN + Object.keys(FLOOR_STYLE).join('');
export const SEATS = 'mnY';                          // audience chairs: m = mannequin, n = empty, Y = "Bez tabliczki"
// Footstep sound per floor style
export const SURFACE = { hall: 'stone', corridor: 'wood', bar: 'wood', tiles: 'tile', plaster: 'concrete', carpet: 'carpet', ballroom: 'wood' };
export const ceilingOf = (style) => (style === 'ballroom' ? BALLROOM_H : WALL_H);
