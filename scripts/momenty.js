// node scripts/momenty.js: writes the table of docs/MOMENTY.md from src/content/moments.js
import { readFileSync, writeFileSync } from 'node:fs';
import { MOMENTS, CHAPTERS } from '../src/content/moments.js';
const f = 'docs/MOMENTY.md', mark = '<!-- lista -->', head = readFileSync(f, 'utf8').split(mark)[0];
writeFileSync(f, head + mark + '\n' + CHAPTERS.map((c) => `\n## ${c}\n\n| Nr | Moment | Słowa, po których też go znajdziesz |\n|---|---|---|\n${MOMENTS.filter((m) => m.chapter === c).map((m) => `| ${m.n} | ${m.name} | ${m.words} |`).join('\n')}\n`).join(''));
