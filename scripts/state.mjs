// node scripts/state.mjs "text" : the line „Stan” of docs/KOLEJKA-NOC.md
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'docs/KOLEJKA-NOC.md', s = readFileSync(f, 'utf8');
writeFileSync(f, s.replace(/\*\*Stan:\*\*.*/, () => `**Stan:** ${process.argv[2]}`));
