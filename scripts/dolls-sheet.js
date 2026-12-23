// All the dolls on one picture: node scripts/dolls-sheet.js <folder of views.js> <target.jpg> [columns] [name filter]
import { chromium } from 'playwright-core';
import { readdirSync, readFileSync } from 'node:fs';

const [dir, target, columns = '4', filter = '60-'] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.startsWith(filter) && f.endsWith('-game.png'));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: +columns * 424, height: Math.ceil(files.length / +columns) * 216 } });
await page.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${columns},420px);gap:4px;font:14px sans-serif;color:#ccc">${files.map((f) => `<div style="height:212px;position:relative"><img style="width:420px;height:194px" src="data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(`${dir}/${f}`, 'base64')}"><div>${f.slice(filter.length, -9)}</div></div>`).join('')}</body>`);
await page.screenshot({ path: target, type: 'jpeg', quality: 85 });
await browser.close();
