// Map legend shared by level.js, props.js, dolls.js and debug.js (full description for humans: docs/MAPY.md)
export const WALL_H = 3, DOOR_H = 2.2, BALLROOM_H = 6;
export const WALLS = '#OZBE';                        // full-height wall tiles
export const DOORS = 'GW';                            // doors that block until opened (G = ballroom, W = entrance, never opens)
export const BLOCKING = WALLS + DOORS + '=Rbkpcsfthg^mnYMC'; // tiles the player cannot enter (m, Y, M, C: dolls)
export const FLOOR_STYLE = { ',': 'hall', '.': 'corridor', ';': 'bar', '_': 'tiles', '-': 'plaster', '~': 'carpet', ':': 'ballroom' };
export const WALL_STYLE = { carpet: 'corridor', ballroom: 'hall' }; // floor styles that borrow another style's walls
export const OPEN = 'SDTP*0123456789';               // walkable non-floor markers
export const KNOWN = BLOCKING + OPEN + Object.keys(FLOOR_STYLE).join('');
export const SEATS = 'mnY';                          // audience chairs: m = doll, n = empty, Y = doll (old "Bez tabliczki" seat)
// Footstep sound per floor style
export const SURFACE = { hall: 'stone', corridor: 'wood', bar: 'wood', tiles: 'tile', plaster: 'concrete', carpet: 'carpet', ballroom: 'wood' };
export const ceilingOf = (style) => (style === 'ballroom' ? BALLROOM_H : WALL_H);
