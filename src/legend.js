// Map legend shared by map.js, level.js, props.js, dolls.js and debug.js (full description for humans: docs/MAPY.md)
export const WALL_H = 3.5, DOOR_H = 2.2;              // metres; one floor of the hotel = WALL_H
// The maps, bottom to top: y = height of the floor, below = the map underneath. Floor 2 lies over the east wing
// and the attic over the west one, side by side at the same height.
export const FLOORS = [
  { id: 'cellar', y: -3.5, below: -1 },
  { id: 'ground', y: 0, below: 0 },
  { id: 'floor1', y: 3.5, below: 1 },
  { id: 'floor2', y: 7, below: 2 },
  { id: 'attic', y: 7, below: 2 },
];
export const GROUND = 1, ATTIC = 4;
export const WALLS = '#OFKZEXLw';                     // full-height wall tiles (w = the lift cabin: closed for now)
export const WINDOWS = 'OFK';
export const DOORS = 'GBNW';                          // doors opened by a flag: ballroom gates, balcony, wardrobe, front door
export const VOID = 'ov';                             // nothing to stand on: the hall and the ballroom seen from above, the stairwell shaft
export const RUNS = 'A/\\';                           // flights of stairs: main (up north), service up north, service up south
export const RISE = { '^': 1, z: 0.5, '%': WALL_H / 2 }; // floors higher than the rest of their map: stage, its steps, half-landing
export const FURNITURE = 'Rbkpcsfthglmn' + 'YMC';     // the player walks around these (m, Y, M, C: dolls)
export const BLOCKING = WALLS + DOORS + VOID + 'q' + FURNITURE; // tiles nobody can stand on (q = the shaft under boards)
export const FLOOR_STYLE = { ',': 'hall', '.': 'corridor', ';': 'bar', '_': 'tiles', '-': 'plaster', '~': 'carpet', ':': 'ballroom', d: 'bar', u: 'plaster', U: 'plaster', '^': 'ballroom', z: 'ballroom', '%': 'plaster', '/': 'plaster', '\\': 'plaster', A: 'hall', q: 'plaster' };
export const WALL_STYLE = { carpet: 'corridor', ballroom: 'hall' }; // floor styles that borrow another style's walls
export const OPEN = 'SDTP*0123456789';                // walkable markers: the floor under them is the one around them
export const KNOWN = BLOCKING + OPEN + Object.keys(FLOOR_STYLE).join('');
// Footstep sound per floor style
export const SURFACE = { hall: 'stone', corridor: 'wood', bar: 'wood', tiles: 'tile', plaster: 'concrete', carpet: 'carpet', ballroom: 'wood' };
